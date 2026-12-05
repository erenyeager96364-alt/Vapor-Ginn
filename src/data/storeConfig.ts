import { AccentPresetId, StoreConfig } from '../types/store';

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  brandName: 'Vapor Ginn',
  heroEyebrow: 'Vapor Ginn Mobile Hardware',
  heroHeadline: 'Small body. No limits. Built to level up.',
  heroSubtitle:
    'Discover the VG-K90 Cyber Edition, VG-C90, and VG-A90—engineered with high-refresh displays, active and vapor chamber cooling, side charging ports, and bypass power.',
  accentPreset: 'teal',
  themeMode: 'dark',
  flagshipProductId: 'vg-k90',
  showGuaranteeStrip: true,
  supportEmail: 'support@vaporginn.com',
};

export const ACCENT_PRESETS: Record<
  AccentPresetId,
  {
    label: string;
    swatchHex: string;
    textClass: string;
    bgClass: string;
    hoverBgClass: string;
    ringClass: string;
    darkTextClass: string;
  }
> = {
  teal: {
    label: 'Vapor Teal',
    swatchHex: '#0D9488',
    textClass: 'text-[#0D9488]',
    bgClass: 'bg-[#0D9488]',
    hoverBgClass: 'hover:bg-[#0F766E]',
    ringClass: 'focus-visible:ring-[#0D9488]',
    darkTextClass: 'dark:text-[#2CF6DC]',
  },
  cobalt: {
    label: 'Studio Cobalt',
    swatchHex: '#2563EB',
    textClass: 'text-blue-600',
    bgClass: 'bg-blue-600',
    hoverBgClass: 'hover:bg-blue-700',
    ringClass: 'focus-visible:ring-blue-600',
    darkTextClass: 'dark:text-blue-400',
  },
  crimson: {
    label: 'Racing Crimson',
    swatchHex: '#DC2626',
    textClass: 'text-red-600',
    bgClass: 'bg-red-600',
    hoverBgClass: 'hover:bg-red-700',
    ringClass: 'focus-visible:ring-red-600',
    darkTextClass: 'dark:text-red-400',
  },
  obsidian: {
    label: 'Monochrome Ink',
    swatchHex: '#0B0D11',
    textClass: 'text-[#0B0D11]',
    bgClass: 'bg-[#0B0D11]',
    hoverBgClass: 'hover:bg-slate-800',
    ringClass: 'focus-visible:ring-slate-700',
    darkTextClass: 'dark:text-slate-100',
  },
};
