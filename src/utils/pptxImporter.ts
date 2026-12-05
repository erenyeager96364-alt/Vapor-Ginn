import JSZip from 'jszip';
import { PresentationSlide, PresentationSlideLayout } from '../types/store';

function createSlideId(index: number): string {
  return `slide_${Date.now().toString(36)}_${index}_${Math.random().toString(36).slice(2, 6)}`;
}

async function blobToCompressedDataUrl(
  blob: Blob,
  maxWidth = 1280,
  quality = 0.78
): Promise<string | undefined> {
  if (typeof document === 'undefined' || typeof createImageBitmap === 'undefined') {
    return undefined;
  }
  try {
    const bitmap = await createImageBitmap(blob);
    const scale = bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      return undefined;
    }
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    // Prefer webp when supported, fallback to jpeg
    const webp = canvas.toDataURL('image/webp', quality);
    if (webp.startsWith('data:image/webp') && webp.length < 180_000) {
      return webp;
    }
    const jpeg = canvas.toDataURL('image/jpeg', Math.max(0.6, quality - 0.08));
    return jpeg.length < 220_000 ? jpeg : undefined;
  } catch {
    return undefined;
  }
}

export async function compressImageFileToDataUrl(
  file: File,
  maxWidth = 1280,
  quality = 0.78
): Promise<string> {
  const compressed = await blobToCompressedDataUrl(file, maxWidth, quality);
  if (compressed) return compressed;

  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(file);
  });
}

function extractTextFromElement(el: Element): string {
  const nodes = el.getElementsByTagNameNS('*', 't');
  let text = '';
  for (let i = 0; i < nodes.length; i += 1) {
    text += nodes[i].textContent ?? '';
  }
  return text.replace(/\s+/g, ' ').trim();
}

function getParagraphsFromShape(sp: Element): string[] {
  const paragraphs = sp.getElementsByTagNameNS('*', 'p');
  const lines: string[] = [];
  for (let i = 0; i < paragraphs.length; i += 1) {
    const line = extractTextFromElement(paragraphs[i]);
    if (line) lines.push(line);
  }
  return lines;
}

function getMimeTypeFromPath(path: string): string {
  const lower = path.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.gif')) return 'image/gif';
  return 'image/jpeg';
}

function resolvePptxTargetPath(baseSlidePath: string, target: string): string {
  if (target.startsWith('/')) {
    return target.slice(1);
  }
  const baseParts = baseSlidePath.split('/').slice(0, -1);
  const relParts = target.split('/');
  for (const part of relParts) {
    if (part === '..') {
      baseParts.pop();
    } else if (part !== '.' && part !== '') {
      baseParts.push(part);
    }
  }
  return baseParts.join('/');
}

export interface PptxImportResult {
  deckTitle: string;
  slides: PresentationSlide[];
}

export async function parsePptxFile(file: File): Promise<PptxImportResult> {
  const buffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buffer);
  const parser = new DOMParser();

  const slidePaths = Object.keys(zip.files)
    .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
    .sort((a, b) => {
      const na = Number(a.match(/slide(\d+)\.xml/i)?.[1] ?? 0);
      const nb = Number(b.match(/slide(\d+)\.xml/i)?.[1] ?? 0);
      return na - nb;
    });

  if (slidePaths.length === 0) {
    throw new Error('No slides were found inside this .pptx PowerPoint file.');
  }

  const maxSlides = Math.min(40, slidePaths.length);
  const slides: PresentationSlide[] = [];

  for (let i = 0; i < maxSlides; i += 1) {
    const slidePath = slidePaths[i];
    const slideNum = slidePath.match(/slide(\d+)\.xml/i)?.[1] ?? String(i + 1);
    const xmlStr = await zip.file(slidePath)?.async('string');
    if (!xmlStr) continue;

    const doc = parser.parseFromString(xmlStr, 'application/xml');
    const shapes = doc.getElementsByTagNameNS('*', 'sp');

    let slideTitle = '';
    let eyebrow = i === 0 ? 'Presentation Deck' : `Slide ${i + 1}`;
    const bodyParagraphs: string[] = [];

    for (let s = 0; s < shapes.length; s += 1) {
      const sp = shapes[s];
      const phNodes = sp.getElementsByTagNameNS('*', 'ph');
      const phType = phNodes[0]?.getAttribute('type') ?? '';
      const lines = getParagraphsFromShape(sp);
      if (lines.length === 0) continue;

      if ((phType === 'title' || phType === 'ctrTitle') && !slideTitle) {
        slideTitle = lines[0];
        if (lines.length > 1) {
          bodyParagraphs.push(...lines.slice(1));
        }
      } else if (phType === 'subTitle' && i === 0) {
        bodyParagraphs.unshift(lines.join(' '));
      } else {
        bodyParagraphs.push(...lines);
      }
    }

    if (!slideTitle && bodyParagraphs.length > 0) {
      slideTitle = bodyParagraphs.shift() ?? `Slide ${i + 1}`;
    }
    if (!slideTitle) {
      slideTitle = `Slide ${i + 1}`;
    }

    // Check slide relationships for embedded image & notes
    let imageUrl: string | undefined;
    let speakerNotes: string | undefined;
    const relsPath = `ppt/slides/_rels/slide${slideNum}.xml.rels`;
    const relsStr = await zip.file(relsPath)?.async('string');
    if (relsStr) {
      const relsDoc = parser.parseFromString(relsStr, 'application/xml');
      const rels = relsDoc.getElementsByTagName('Relationship');
      for (let r = 0; r < rels.length; r += 1) {
        const rel = rels[r];
        const typeAttr = rel.getAttribute('Type') ?? '';
        const target = rel.getAttribute('Target') ?? '';
        if (!imageUrl && typeAttr.endsWith('/image')) {
          const mediaPath = resolvePptxTargetPath(slidePath, target);
          const mediaFile = zip.file(mediaPath);
          if (mediaFile && /\.(png|jpe?g|webp|gif)$/i.test(mediaPath)) {
            const bytes = await mediaFile.async('arraybuffer');
            const blob = new Blob([bytes], { type: getMimeTypeFromPath(mediaPath) });
            imageUrl = await blobToCompressedDataUrl(blob, 1100, 0.74);
          }
        }
        if (!speakerNotes && typeAttr.endsWith('/notesSlide')) {
          const notesPath = resolvePptxTargetPath(slidePath, target);
          const notesStr = await zip.file(notesPath)?.async('string');
          if (notesStr) {
            const notesDoc = parser.parseFromString(notesStr, 'application/xml');
            const noteShapes = notesDoc.getElementsByTagNameNS('*', 'sp');
            const collected: string[] = [];
            for (let ns = 0; ns < noteShapes.length; ns += 1) {
              const ph = noteShapes[ns].getElementsByTagNameNS('*', 'ph')[0];
              if (ph?.getAttribute('type') === 'body') {
                collected.push(...getParagraphsFromShape(noteShapes[ns]));
              }
            }
            const joinedNotes = collected.join(' ').trim();
            if (joinedNotes) {
              speakerNotes = joinedNotes.slice(0, 600);
            }
          }
        }
      }
    }

    const summaryBody = bodyParagraphs[0] ?? '';
    const bullets = bodyParagraphs
      .slice(summaryBody ? 1 : 0, 6)
      .map((b) => b.slice(0, 200));

    let layout: PresentationSlideLayout = 'bullet-agenda';
    if (i === 0) {
      layout = 'title-cover';
    } else if (imageUrl && !summaryBody && bullets.length === 0) {
      layout = 'image-full';
    } else if (imageUrl) {
      layout = 'split-showcase';
    }

    slides.push({
      id: createSlideId(i + 1),
      layout,
      eyebrow: eyebrow.slice(0, 60),
      title: slideTitle.slice(0, 140),
      body: summaryBody.slice(0, 420),
      bullets,
      metrics: [],
      ...(imageUrl ? { imageUrl } : {}),
      ...(speakerNotes ? { speakerNotes } : {}),
    });
  }

  const baseName = file.name.replace(/\.pptx$/i, '').replace(/[_-]+/g, ' ').trim();
  return {
    deckTitle: (slides[0]?.title || baseName || 'PowerPoint Presentation').slice(0, 160),
    slides,
  };
}

export async function importSlidesFromImages(
  files: FileList | File[]
): Promise<PresentationSlide[]> {
  const list = Array.from(files).slice(0, 40);
  const slides: PresentationSlide[] = [];

  for (let i = 0; i < list.length; i += 1) {
    const file = list[i];
    if (!file.type.startsWith('image/')) continue;
    const dataUrl = await compressImageFileToDataUrl(file, 1280, 0.8);
    const cleanTitle =
      file.name
        .replace(/\.[^.]+$/, '')
        .replace(/[_-]+/g, ' ')
        .trim() || `Slide ${i + 1}`;
    slides.push({
      id: createSlideId(i + 1),
      layout: 'image-full',
      eyebrow: `Slide ${i + 1}`,
      title: cleanTitle.slice(0, 140),
      body: '',
      bullets: [],
      metrics: [],
      imageUrl: dataUrl,
    });
  }

  return slides;
}
