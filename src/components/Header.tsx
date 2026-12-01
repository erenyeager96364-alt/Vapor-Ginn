import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { ACCENT_PRESETS } from '../data/storeConfig';
import { AccentPresetId } from '../types/store';

interface HeaderProps {
  brandName: string;
  accentPreset: AccentPresetId;
  cartCount: number;
  onOpenCart: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  brandName,
  accentPreset,
  cartCount,
  onOpenCart,
}) => {
  const accent = ACCENT_PRESETS[accentPreset];

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0B0D11]/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className={`flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#0B0D11] dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass} rounded-md`}
        >
          <img
            src="/assets/aistudio/VG_logo_2x_334e486e.png"
            alt={`${brandName} logo`}
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-md bg-[#0B0D11] object-cover object-[50%_28%] shrink-0"
          />
          <span>{brandName}</span>
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          <a
            href="#catalog"
            className="hover:text-[#0B0D11] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Catalog
          </a>
          <a
            href="#flagship"
            className="hover:text-[#0B0D11] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Flagship
          </a>
          <a
            href="#engineering"
            className="hover:text-[#0B0D11] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Engineering
          </a>
          <a
            href="#support"
            className="hover:text-[#0B0D11] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Warranty
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0B0D11] dark:bg-white dark:text-[#0B0D11] hover:bg-slate-800 dark:hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass} focus-visible:ring-offset-2`}
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Bag</span>
            <span className="font-mono tabular-nums text-xs text-slate-300 dark:text-slate-600">
              ({cartCount})
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
