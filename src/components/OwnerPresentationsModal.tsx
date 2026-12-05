import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  FileUp,
  ImagePlus,
  Layers,
  Pencil,
  Plus,
  Presentation,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { PRESENTATION_THEMES } from '../data/presentations';
import {
  PresentationDeck,
  PresentationSlide,
  PresentationSlideLayout,
  PresentationThemeId,
} from '../types/store';
import {
  compressImageFileToDataUrl,
  importSlidesFromImages,
  parsePptxFile,
} from '../utils/pptxImporter';
import { soundEngine } from '../utils/soundEngine';
import { SlideCanvas } from './SlideCanvas';

interface OwnerPresentationsModalProps {
  isOpen: boolean;
  presentations: PresentationDeck[];
  defaultAuthorName?: string;
  onClose: () => void;
  onSavePresentation: (deck: PresentationDeck) => void;
  onDeletePresentation: (id: string) => void;
  onPreviewPresentation: (deck: PresentationDeck) => void;
}

const CATEGORY_OPTIONS = [
  'Keynote Deck',
  'Product Launch',
  'Technical Brief',
  'Roadmap',
  'Customer Guide',
];

const LAYOUT_OPTIONS: { id: PresentationSlideLayout; label: string }[] = [
  { id: 'title-cover', label: 'Title Cover' },
  { id: 'split-showcase', label: 'Split Visual + Points' },
  { id: 'metrics-grid', label: 'Metrics Grid' },
  { id: 'bullet-agenda', label: 'Bullet Agenda' },
  { id: 'image-full', label: 'Full Slide Visual' },
];

const BUILTIN_VISUALS: { label: string; url: string }[] = [
  { label: 'VG Logo', url: '/assets/aistudio/VG_logo_2x_334e486e.png' },
  { label: 'VG-K90', url: '/assets/aistudio/vg_k90_poster_fe1f9959.png' },
  { label: 'VG-C90', url: '/assets/aistudio/vg_c90_poster_c2d7c222.png' },
  { label: 'VG-A90', url: '/assets/aistudio/vg_a90_poster_5c5556e3.png' },
];

function makeBlankSlide(index: number): PresentationSlide {
  return {
    id: `slide_${Date.now().toString(36)}_${index}_${Math.random().toString(36).slice(2, 5)}`,
    layout: index === 1 ? 'title-cover' : 'split-showcase',
    eyebrow: index === 1 ? 'Keynote Deck' : `Slide ${index}`,
    title: index === 1 ? 'Presentation Title' : `Section ${index} Overview`,
    body: 'Summarize the key takeaway for customers on this slide.',
    bullets: index === 1 ? [] : ['First key point', 'Second key point'],
    metrics:
      index === 1
        ? []
        : [
            { label: 'Metric One', value: '100%' },
            { label: 'Metric Two', value: '240 Hz' },
          ],
    speakerNotes: '',
  };
}

function makeFreshDeck(authorName: string): PresentationDeck {
  return {
    id: `deck_${Date.now().toString(36)}`,
    title: '',
    subtitle: '',
    category: 'Keynote Deck',
    authorName: authorName || 'Vapor Ginn Team',
    theme: 'obsidian-teal',
    published: true,
    featured: false,
    publishedAt: new Date().toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    }),
    updatedAtIso: new Date().toISOString(),
    slides: [makeBlankSlide(1), makeBlankSlide(2)],
  };
}

export const OwnerPresentationsModal: React.FC<OwnerPresentationsModalProps> = ({
  isOpen,
  presentations,
  defaultAuthorName = 'Vapor Ginn Team',
  onClose,
  onSavePresentation,
  onDeletePresentation,
  onPreviewPresentation,
}) => {
  const [draft, setDraft] = useState<PresentationDeck>(() =>
    makeFreshDeck(defaultAuthorName)
  );
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [isImporting, setIsImporting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const pptxInputRef = useRef<HTMLInputElement>(null);
  const batchImagesInputRef = useRef<HTMLInputElement>(null);
  const slideImageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setDraft(makeFreshDeck(defaultAuthorName));
      setIsEditingExisting(false);
      setActiveSlideIdx(0);
      setIsImporting(false);
      setStatusMsg('');
      setErrorMsg('');
    }
  }, [isOpen, defaultAuthorName]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKey);
      return () => window.removeEventListener('keydown', handleKey);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const safeSlideIdx = Math.min(activeSlideIdx, Math.max(0, draft.slides.length - 1));
  const activeSlide = draft.slides[safeSlideIdx] ?? draft.slides[0];

  const loadDeckIntoEditor = (deck: PresentationDeck) => {
    soundEngine.playTap();
    setDraft(JSON.parse(JSON.stringify(deck)) as PresentationDeck);
    setIsEditingExisting(true);
    setActiveSlideIdx(0);
    setErrorMsg('');
    setStatusMsg('');
  };

  const resetToNewDeck = () => {
    soundEngine.playTap();
    setDraft(makeFreshDeck(defaultAuthorName));
    setIsEditingExisting(false);
    setActiveSlideIdx(0);
    setErrorMsg('');
    setStatusMsg('');
  };

  const updateActiveSlide = (patch: Partial<PresentationSlide>) => {
    setDraft((prev) => {
      const nextSlides = [...prev.slides];
      if (!nextSlides[safeSlideIdx]) return prev;
      nextSlides[safeSlideIdx] = { ...nextSlides[safeSlideIdx], ...patch };
      return { ...prev, slides: nextSlides };
    });
  };

  const handleAddSlide = () => {
    soundEngine.playTap();
    setDraft((prev) => {
      if (prev.slides.length >= 40) {
        setErrorMsg('Maximum 40 slides per presentation deck.');
        return prev;
      }
      const next = [...prev.slides, makeBlankSlide(prev.slides.length + 1)];
      setActiveSlideIdx(next.length - 1);
      return { ...prev, slides: next };
    });
  };

  const handleDuplicateSlide = () => {
    if (!activeSlide) return;
    soundEngine.playTap();
    setDraft((prev) => {
      if (prev.slides.length >= 40) return prev;
      const clone: PresentationSlide = {
        ...activeSlide,
        id: `slide_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        title: `${activeSlide.title} (Copy)`.slice(0, 140),
      };
      const next = [...prev.slides];
      next.splice(safeSlideIdx + 1, 0, clone);
      setActiveSlideIdx(safeSlideIdx + 1);
      return { ...prev, slides: next };
    });
  };

  const handleMoveSlide = (dir: -1 | 1) => {
    const targetIdx = safeSlideIdx + dir;
    if (targetIdx < 0 || targetIdx >= draft.slides.length) return;
    soundEngine.playTap();
    setDraft((prev) => {
      const next = [...prev.slides];
      const [moved] = next.splice(safeSlideIdx, 1);
      next.splice(targetIdx, 0, moved);
      return { ...prev, slides: next };
    });
    setActiveSlideIdx(targetIdx);
  };

  const handleDeleteSlide = () => {
    if (draft.slides.length <= 1) {
      setErrorMsg('A presentation needs at least 1 slide.');
      return;
    }
    soundEngine.playTap();
    setDraft((prev) => {
      const next = prev.slides.filter((_, i) => i !== safeSlideIdx);
      setActiveSlideIdx((cur) => Math.max(0, Math.min(cur, next.length - 1)));
      return { ...prev, slides: next };
    });
  };

  const handlePptxUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsImporting(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const parsed = await parsePptxFile(file);
      soundEngine.playSuccess();
      setDraft((prev) => ({
        ...prev,
        title: parsed.deckTitle,
        subtitle:
          parsed.slides[0]?.body ||
          `Imported ${parsed.slides.length} slides from ${file.name}`,
        sourceFileName: file.name,
        slides: parsed.slides,
      }));
      setActiveSlideIdx(0);
      setStatusMsg(
        `Imported ${parsed.slides.length} slides from "${file.name}". Review and click Publish Presentation.`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not read that .pptx PowerPoint file. Try exporting slides as PNG/JPG images if needed.'
      );
    } finally {
      setIsImporting(false);
    }
  };

  const handleBatchSlideImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const list = Array.from(files);
    e.target.value = '';

    setIsImporting(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const importedSlides = await importSlidesFromImages(list);
      if (importedSlides.length === 0) {
        setErrorMsg('No supported image files found.');
        return;
      }
      soundEngine.playSuccess();
      setDraft((prev) => ({
        ...prev,
        title: prev.title || 'Slide Image Presentation',
        subtitle:
          prev.subtitle ||
          `Visual slide deck with ${importedSlides.length} uploaded slide frames.`,
        slides: importedSlides,
      }));
      setActiveSlideIdx(0);
      setStatusMsg(
        `Loaded ${importedSlides.length} slide images. Add a deck title and click Publish Presentation.`
      );
    } catch {
      setErrorMsg('Could not process the selected slide images.');
    } finally {
      setIsImporting(false);
    }
  };

  const handleSingleSlideImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 1280, 0.78);
      soundEngine.playTap();
      updateActiveSlide({ imageUrl: dataUrl });
    } catch {
      setErrorMsg('Could not read that image file.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = draft.title.trim();
    if (!trimmedTitle) {
      setErrorMsg('Presentation title is required before publishing.');
      return;
    }

    const finalDeck: PresentationDeck = {
      ...draft,
      title: trimmedTitle,
      subtitle: draft.subtitle.trim(),
      authorName: draft.authorName.trim() || defaultAuthorName || 'Vapor Ginn Team',
      updatedAtIso: new Date().toISOString(),
    };

    soundEngine.playSuccess();
    onSavePresentation(finalDeck);
    if (!isEditingExisting) {
      resetToNewDeck();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0B0D11]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-presentations-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl max-h-[92vh] overflow-hidden flex flex-col bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#0B0D11] dark:bg-[#2CF6DC] text-white dark:text-[#0B0D11] flex items-center justify-center shrink-0">
              <Presentation className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="owner-presentations-title"
                className="text-base font-semibold text-[#0B0D11] dark:text-white"
              >
                Presentation Studio
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Upload a PowerPoint (.pptx), slide images, or build an interactive keynote for customers
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Presentation Studio"
            className="p-1.5 text-slate-400 hover:text-[#0B0D11] dark:hover:text-white rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Studio Split */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* Left Column: Import Actions + Existing Decks */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 p-5 overflow-y-auto space-y-5 bg-slate-50/70 dark:bg-[#0B0D11]/60">
            <div className="space-y-2">
              <button
                type="button"
                onClick={resetToNewDeck}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3.5 text-xs font-semibold text-white bg-[#0B0D11] dark:bg-[#2CF6DC] dark:text-[#0B0D11] hover:bg-slate-800 dark:hover:bg-[#57f8e3] rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Create Blank Presentation</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={isImporting}
                  onClick={() => pptxInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-[#0B0D11] dark:text-white bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-700 hover:border-slate-400 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                >
                  <FileUp className="w-3.5 h-3.5 text-[#0D9488] dark:text-[#2CF6DC]" aria-hidden="true" />
                  <span>Upload .pptx</span>
                </button>
                <button
                  type="button"
                  disabled={isImporting}
                  onClick={() => batchImagesInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-[#0B0D11] dark:text-white bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-700 hover:border-slate-400 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                >
                  <ImagePlus className="w-3.5 h-3.5 text-[#0D9488] dark:text-[#2CF6DC]" aria-hidden="true" />
                  <span>Slide Images</span>
                </button>
              </div>

              <input
                ref={pptxInputRef}
                type="file"
                accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                onChange={handlePptxUpload}
                className="hidden"
              />
              <input
                ref={batchImagesInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                onChange={handleBatchSlideImages}
                className="hidden"
              />
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                Posted Presentations ({presentations.length})
              </p>

              {presentations.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
                  No presentations created yet.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {presentations.map((deck) => {
                    const isCurrent = isEditingExisting && draft.id === deck.id;
                    return (
                      <li
                        key={deck.id}
                        className={`p-3 rounded-lg border transition-colors ${
                          isCurrent
                            ? 'bg-white dark:bg-[#14171F] border-[#0D9488] dark:border-[#2CF6DC]'
                            : 'bg-white dark:bg-[#14171F] border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#0B0D11] dark:text-white truncate">
                              {deck.title}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                              {deck.slides.length} slides · {deck.published ? 'Published' : 'Draft'}
                              {deck.featured ? ' · Lead' : ''}
                            </p>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => onPreviewPresentation(deck)}
                              aria-label={`View ${deck.title}`}
                              title="Present fullscreen"
                              className="p-1.5 text-slate-400 hover:text-[#0D9488] dark:hover:text-[#2CF6DC] rounded cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => loadDeckIntoEditor(deck)}
                              aria-label={`Edit ${deck.title}`}
                              title="Edit presentation"
                              className="p-1.5 text-slate-400 hover:text-[#0B0D11] dark:hover:text-white rounded cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playTap();
                                onDeletePresentation(deck.id);
                                if (isCurrent) resetToNewDeck();
                              }}
                              aria-label={`Delete ${deck.title}`}
                              title="Delete presentation"
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Right Column: Deck Settings + Live Slide Editor */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-8 flex flex-col min-h-0 overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
              {errorMsg && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300"
                >
                  {errorMsg}
                </div>
              )}

              {statusMsg && (
                <div
                  role="status"
                  className="p-3 rounded-lg bg-teal-50 dark:bg-[#2CF6DC]/10 border border-teal-200 dark:border-[#2CF6DC]/35 text-xs text-teal-800 dark:text-[#2CF6DC]"
                >
                  {statusMsg}
                </div>
              )}

              {/* Deck Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                <div className="sm:col-span-7">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Presentation Title
                  </label>
                  <input
                    type="text"
                    value={draft.title}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder="Vapor Ginn Fall Hardware Keynote"
                    className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                  />
                </div>

                <div className="sm:col-span-5">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Deck Theme
                  </label>
                  <select
                    value={draft.theme}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        theme: e.target.value as PresentationThemeId,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                  >
                    {Object.values(PRESENTATION_THEMES).map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-8">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Deck Subtitle / Summary
                  </label>
                  <input
                    type="text"
                    value={draft.subtitle}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, subtitle: e.target.value }))
                    }
                    placeholder="Concise overview of what viewers will learn in this deck..."
                    className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={draft.category}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, category: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 text-xs">
                <label className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.published}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, published: e.target.checked }))
                    }
                    className="w-4 h-4 rounded accent-[#0D9488]"
                  />
                  <span>Published for users to view</span>
                </label>

                <label className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.featured}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, featured: e.target.checked }))
                    }
                    className="w-4 h-4 rounded accent-[#0D9488]"
                  />
                  <span className="inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-[#0D9488] dark:text-[#2CF6DC]" aria-hidden="true" />
                    Feature as lead presentation
                  </span>
                </label>
              </div>

              {/* Live Slide Preview */}
              {activeSlide && (
                <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        Live Slide Preview ({safeSlideIdx + 1} / {draft.slides.length})
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() => onPreviewPresentation(draft)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#0D9488] dark:text-[#2CF6DC] hover:underline cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Preview Fullscreen</span>
                    </button>
                  </div>

                  <SlideCanvas
                    slide={activeSlide}
                    themeId={draft.theme}
                    slideNumber={safeSlideIdx + 1}
                    totalSlides={draft.slides.length}
                    deckTitle={draft.title || 'Presentation Preview'}
                  />
                </div>
              )}

              {/* Slide Selector Filmstrip & Reorder Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1">
                  {draft.slides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playTap();
                        setActiveSlideIdx(idx);
                      }}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-mono tabular-nums border transition-colors shrink-0 cursor-pointer ${
                        idx === safeSlideIdx
                          ? 'bg-[#0B0D11] dark:bg-[#2CF6DC] text-white dark:text-[#0B0D11] border-transparent font-semibold'
                          : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-slate-400'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleAddSlide}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#0D9488] dark:text-[#2CF6DC] border border-dashed border-[#0D9488]/40 dark:border-[#2CF6DC]/40 hover:bg-[#0D9488]/5 shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Slide</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleMoveSlide(-1)}
                    disabled={safeSlideIdx === 0}
                    title="Move slide earlier"
                    aria-label="Move slide earlier"
                    className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveSlide(1)}
                    disabled={safeSlideIdx >= draft.slides.length - 1}
                    title="Move slide later"
                    aria-label="Move slide later"
                    className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDuplicateSlide}
                    title="Duplicate slide"
                    aria-label="Duplicate slide"
                    className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteSlide}
                    disabled={draft.slides.length <= 1}
                    title="Delete slide"
                    aria-label="Delete slide"
                    className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-red-600 disabled:opacity-35 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Active Slide Form Fields */}
              {activeSlide && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B0D11] border border-slate-200 dark:border-slate-800 space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-4">
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Slide Layout
                      </label>
                      <select
                        value={activeSlide.layout}
                        onChange={(e) =>
                          updateActiveSlide({
                            layout: e.target.value as PresentationSlideLayout,
                          })
                        }
                        className="w-full px-3 py-2 text-xs bg-white dark:bg-[#14171F] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                      >
                        {LAYOUT_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-4">
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Slide Kicker
                      </label>
                      <input
                        type="text"
                        value={activeSlide.eyebrow}
                        onChange={(e) =>
                          updateActiveSlide({ eyebrow: e.target.value })
                        }
                        placeholder="Hardware Highlight"
                        className="w-full px-3 py-2 text-xs bg-white dark:bg-[#14171F] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                      />
                    </div>

                    <div className="sm:col-span-4">
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Slide Title
                      </label>
                      <input
                        type="text"
                        value={activeSlide.title}
                        onChange={(e) =>
                          updateActiveSlide({ title: e.target.value })
                        }
                        placeholder="Headline"
                        className="w-full px-3 py-2 text-xs bg-white dark:bg-[#14171F] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Slide Narrative / Body Copy
                    </label>
                    <textarea
                      rows={2}
                      value={activeSlide.body}
                      onChange={(e) =>
                        updateActiveSlide({ body: e.target.value })
                      }
                      placeholder="Concise statement supporting this slide..."
                      className="w-full px-3 py-2 text-xs bg-white dark:bg-[#14171F] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Bullet Points (one per line)
                      </label>
                      <textarea
                        rows={3}
                        value={activeSlide.bullets.join('\n')}
                        onChange={(e) =>
                          updateActiveSlide({
                            bullets: e.target.value.split('\n'),
                          })
                        }
                        placeholder={'240Hz LTPO AMOLED\nBypass charging support'}
                        className="w-full px-3 py-2 text-xs bg-white dark:bg-[#14171F] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Speaker Notes (optional)
                      </label>
                      <textarea
                        rows={3}
                        value={activeSlide.speakerNotes ?? ''}
                        onChange={(e) =>
                          updateActiveSlide({ speakerNotes: e.target.value })
                        }
                        placeholder="Presenter talking points visible when viewers open Notes..."
                        className="w-full px-3 py-2 text-xs bg-white dark:bg-[#14171F] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                      />
                    </div>
                  </div>

                  {activeSlide.layout === 'metrics-grid' && (
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Metrics (Label: Value, one per line)
                      </label>
                      <textarea
                        rows={2}
                        value={activeSlide.metrics
                          .map((m) => `${m.label}: ${m.value}`)
                          .join('\n')}
                        onChange={(e) =>
                          updateActiveSlide({
                            metrics: e.target.value
                              .split('\n')
                              .map((line) => {
                                const [label, ...rest] = line.split(':');
                                return {
                                  label: (label ?? '').trim(),
                                  value: rest.join(':').trim(),
                                };
                              }),
                          })
                        }
                        placeholder={'Refresh Rate: 240 Hz\nCooling Delta: -8.4 °C'}
                        className="w-full px-3 py-2 text-xs font-mono bg-white dark:bg-[#14171F] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                      />
                    </div>
                  )}

                  {/* Slide Image Picker */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Slide Visual (optional)
                      </label>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => slideImageInputRef.current?.click()}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-700 rounded-md hover:border-slate-400 cursor-pointer"
                        >
                          <Upload className="w-3 h-3" />
                          <span>Upload Image</span>
                        </button>
                        {BUILTIN_VISUALS.map((asset) => (
                          <button
                            key={asset.label}
                            type="button"
                            onClick={() => {
                              soundEngine.playTap();
                              updateActiveSlide({ imageUrl: asset.url });
                            }}
                            className="px-2 py-1 text-[11px] font-medium bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-700 rounded-md hover:border-[#0D9488] cursor-pointer"
                          >
                            {asset.label}
                          </button>
                        ))}
                        {activeSlide.imageUrl && (
                          <button
                            type="button"
                            onClick={() => updateActiveSlide({ imageUrl: undefined })}
                            className="px-2 py-1 text-[11px] font-medium text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                    <input
                      ref={slideImageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleSingleSlideImageUpload}
                      className="hidden"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Action Bar */}
            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#14171F] flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {draft.slides.length} slide{draft.slides.length === 1 ? '' : 's'} ready
                {draft.sourceFileName ? ` · Imported from ${draft.sourceFileName}` : ''}
              </p>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B0D11] dark:hover:text-white rounded-lg cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#0D9488] hover:bg-[#0f766e] rounded-lg transition-colors cursor-pointer"
                >
                  <Presentation className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {isEditingExisting
                      ? 'Save Presentation'
                      : 'Publish Presentation'}
                  </span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
