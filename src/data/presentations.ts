import { PresentationDeck, PresentationThemeId } from '../types/store';

export interface PresentationThemeTokens {
  id: PresentationThemeId;
  label: string;
  stageBgClass: string;
  cardBgClass: string;
  textPrimaryClass: string;
  textMutedClass: string;
  accentTextClass: string;
  accentBgClass: string;
  borderClass: string;
  metricSurfaceClass: string;
}

export const PRESENTATION_THEMES: Record<PresentationThemeId, PresentationThemeTokens> = {
  'obsidian-teal': {
    id: 'obsidian-teal',
    label: 'Obsidian Teal',
    stageBgClass: 'bg-gradient-to-br from-[#070B12] via-[#0B121D] to-[#06181A]',
    cardBgClass: 'bg-[#091019]',
    textPrimaryClass: 'text-white',
    textMutedClass: 'text-slate-300',
    accentTextClass: 'text-[#2CF6DC]',
    accentBgClass: 'bg-[#2CF6DC] text-[#06090F]',
    borderClass: 'border-white/12',
    metricSurfaceClass: 'bg-white/[0.06] border-white/12',
  },
  'arctic-light': {
    id: 'arctic-light',
    label: 'Arctic Studio',
    stageBgClass: 'bg-gradient-to-br from-[#FFFFFF] via-[#F4F7FA] to-[#E6F4F3]',
    cardBgClass: 'bg-[#F8FAFC]',
    textPrimaryClass: 'text-[#0B0D11]',
    textMutedClass: 'text-slate-600',
    accentTextClass: 'text-[#0D9488]',
    accentBgClass: 'bg-[#0D9488] text-white',
    borderClass: 'border-slate-200',
    metricSurfaceClass: 'bg-white border-slate-200 shadow-xs',
  },
  'midnight-violet': {
    id: 'midnight-violet',
    label: 'Midnight Pulse',
    stageBgClass: 'bg-gradient-to-br from-[#090814] via-[#131029] to-[#091820]',
    cardBgClass: 'bg-[#100D22]',
    textPrimaryClass: 'text-white',
    textMutedClass: 'text-slate-300',
    accentTextClass: 'text-[#2CF6DC]',
    accentBgClass: 'bg-[#2CF6DC] text-[#06090F]',
    borderClass: 'border-white/14',
    metricSurfaceClass: 'bg-white/[0.06] border-white/14',
  },
  'carbon-slate': {
    id: 'carbon-slate',
    label: 'Carbon Precision',
    stageBgClass: 'bg-gradient-to-br from-[#101319] via-[#171C26] to-[#0D1016]',
    cardBgClass: 'bg-[#141821]',
    textPrimaryClass: 'text-white',
    textMutedClass: 'text-slate-300',
    accentTextClass: 'text-[#38BDF8]',
    accentBgClass: 'bg-[#38BDF8] text-[#06090F]',
    borderClass: 'border-white/12',
    metricSurfaceClass: 'bg-white/[0.06] border-white/12',
  },
};

export const DEFAULT_PRESENTATIONS: PresentationDeck[] = [
  {
    id: 'vg-keynote-2026',
    title: '2026 Mobile Hardware Keynote',
    subtitle: 'Active thermal architecture, 240Hz AMOLED clarity, and zero-lag ergonomics across VG-K90, VG-C90, and VG-A90.',
    category: 'Keynote Deck',
    authorName: 'Vapor Ginn Engineering',
    theme: 'obsidian-teal',
    published: true,
    featured: true,
    publishedAt: 'Mar 2026',
    updatedAtIso: '2026-03-18T10:00:00.000Z',
    slides: [
      {
        id: 'vg-k26-s1',
        layout: 'title-cover',
        eyebrow: 'Vapor Ginn Keynote',
        title: 'Sustained Frame Rates Without Thermal Throttling',
        body: 'Introducing the 2026 Vapor Ginn mobile lineup — engineered from the silicon up for marathon competitive play.',
        bullets: [],
        metrics: [],
        imageUrl: '/assets/aistudio/VG_logo_2x_334e486e.png',
        speakerNotes: 'Opening keynote slide introducing the three-tier 2026 Vapor Ginn phone lineup.',
      },
      {
        id: 'vg-k26-s2',
        layout: 'split-showcase',
        eyebrow: 'Flagship Reveal',
        title: 'VG-K90 — Small Body. No Limits.',
        body: 'Built with an active internal micro-fan, full-coverage copper vapor chamber, and shoulder-trigger chassis for tournament stability.',
        bullets: [
          '6.67-inch 240Hz LTPO AMOLED low-persistence panel',
          'Side-edge USB-C bypass charging keeps heat off the battery',
          'Direct 3.5mm studio jack with dual front-firing speakers',
        ],
        metrics: [],
        imageUrl: '/assets/aistudio/vg_k90_poster_fe1f9959.png',
        speakerNotes: 'Highlight the compact ergonomic footprint paired with desktop-grade active cooling.',
      },
      {
        id: 'vg-k26-s3',
        layout: 'metrics-grid',
        eyebrow: 'Thermal Benchmark',
        title: 'Measured Stability Over 90-Minute Sessions',
        body: 'By routing power directly to the motherboard during play and exhausting heat through dual side vents, frame times stay flat.',
        bullets: [
          'Zero battery trickle heat while plugged into 80W GaN power',
          'Consistent touch sampling rate even at peak GPU load',
        ],
        metrics: [
          { label: 'Refresh Rate', value: '240 Hz' },
          { label: 'Peak Cooling Delta', value: '-8.4 °C' },
          { label: 'Touch Sampling', value: '960 Hz' },
          { label: 'Direct Warranty', value: '2 Years' },
        ],
        speakerNotes: 'Walk through the thermal drop compared to passive glass-back phones.',
      },
      {
        id: 'vg-k26-s4',
        layout: 'split-showcase',
        eyebrow: 'Complete Three-Tier Lineup',
        title: 'VG-C90 & VG-A90 — Built For Every Player',
        body: 'From the 144Hz VG-C90 all-rounder to the durable 120Hz VG-A90 entry flagship, every model keeps direct audio and cool grip ergonomics.',
        bullets: [
          'VG-C90: 144Hz AMOLED, multi-layer graphite + copper dissipation',
          'VG-A90: 120Hz crisp display with all-day 5,500 mAh endurance',
          'Unified Vapor Ginn UI with zero bloatware and instant frame overlay',
        ],
        metrics: [],
        imageUrl: '/assets/aistudio/vg_c90_poster_c2d7c222.png',
        speakerNotes: 'Summarize how the three devices fit different budgets while sharing core design DNA.',
      },
    ],
  },
  {
    id: 'vg-ergonomics-brief',
    title: 'Hardware Craft & Side-Charge Architecture',
    subtitle: 'Why chassis geometry, matte anodized finishes, and direct audio define every Vapor Ginn device.',
    category: 'Design Brief',
    authorName: 'Vapor Ginn Industrial Design',
    theme: 'carbon-slate',
    published: true,
    featured: false,
    publishedAt: 'Feb 2026',
    updatedAtIso: '2026-02-24T09:00:00.000Z',
    slides: [
      {
        id: 'vg-ergo-s1',
        layout: 'title-cover',
        eyebrow: 'Industrial Design Brief',
        title: 'Every Port Positioned For Two-Handed Play',
        body: 'How our industrial design team eliminated cable interference, wrist fatigue, and wireless audio latency.',
        bullets: [],
        metrics: [],
        imageUrl: '/assets/aistudio/vg_a90_poster_5c5556e3.png',
        speakerNotes: 'Introduce industrial design philosophy.',
      },
      {
        id: 'vg-ergo-s2',
        layout: 'bullet-agenda',
        eyebrow: 'Core Principles',
        title: 'Three Hardware Standards Across All Series',
        body: 'Every device shipping under the Vapor Ginn crest adheres to three non-negotiable engineering benchmarks.',
        bullets: [
          'Side-mount power delivery route leaves palm zones unobstructed',
          'Micro-blasted aluminum and ceramic coats resist fingerprint glare',
          'Native 3.5mm monitoring jack delivers uncompressed sub-1ms audio',
          'Modular repairability backed by 2-year direct hardware replacement',
        ],
        metrics: [],
        speakerNotes: 'Recap core hardware invariants.',
      },
    ],
  },
];
