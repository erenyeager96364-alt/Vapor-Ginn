import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ACCENT_PRESETS } from '../data/storeConfig';
import { Product, StoreConfig } from '../types/store';
import { ProductIllustration } from './ProductIllustration';

interface HeroProps {
  config: StoreConfig;
  flagshipProduct: Product;
  onSelectProduct: (product: Product) => void;
}

export const Hero: React.FC<HeroProps> = ({
  config,
  flagshipProduct,
  onSelectProduct,
}) => {
  const accent = ACCENT_PRESETS[config.accentPreset];

  return (
    <section
      id="top"
      className="bg-white dark:bg-[#0B0D11] border-b border-slate-200 dark:border-slate-800"
    >
      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Clean Editorial Storefront Intro */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p
              className={`text-xs font-medium uppercase tracking-widest ${accent.textClass} ${accent.darkTextClass} mb-3`}
            >
              {config.heroEyebrow}
            </p>
            <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-bold tracking-tight text-[#0B0D11] dark:text-white leading-[1.1] text-balance max-w-xl">
              {config.heroHeadline}
            </h1>
            <p className="mt-5 text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg">
              {config.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#catalog"
                className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white ${accent.bgClass} ${accent.hoverBgClass} rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass} focus-visible:ring-offset-2`}
              >
                <span>Shop All Hardware</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => onSelectProduct(flagshipProduct)}
                className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#0B0D11] dark:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass}`}
              >
                <span>Inspect {flagshipProduct.name}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Flagship Showcase on Native Obsidian Canvas */}
          <div
            id="flagship"
            className="lg:col-span-6 bg-[#0B0D11] dark:bg-[#14171F] border border-transparent dark:border-slate-800 rounded-xl p-6 lg:p-8 flex flex-col justify-between text-white"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-400">
                  Flagship Release · {flagshipProduct.category}
                </p>
                <h2 className="mt-1 text-xl font-semibold text-white">
                  {flagshipProduct.name}
                </h2>
              </div>
              <img
                src="/assets/aistudio/VG_logo_2x_334e486e.png"
                alt={`${config.brandName} brand emblem`}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-lg object-cover shrink-0"
              />
            </div>

            <div className="my-4 h-52 sm:h-60 flex items-center justify-center">
              {flagshipProduct.customImageUrl ? (
                <img
                  src={flagshipProduct.customImageUrl}
                  alt={flagshipProduct.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full max-w-md object-contain rounded-lg"
                />
              ) : (
                <ProductIllustration
                  illustrationKey={flagshipProduct.illustrationKey}
                  finish="obsidian"
                  className="w-full h-full max-w-md"
                />
              )}
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-6 text-xs text-slate-300">
                {flagshipProduct.specs.slice(0, 2).map((spec) => (
                  <div key={spec.label}>
                    <span className="block text-slate-500">{spec.label}</span>
                    <span className="font-mono tabular-nums text-white">{spec.value}</span>
                  </div>
                ))}
                <div>
                  <span className="block text-slate-500">Price</span>
                  <span className="font-mono tabular-nums text-[#2CF6DC] font-medium">
                    ${flagshipProduct.price.toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectProduct(flagshipProduct)}
                className="px-4 py-2 text-xs font-medium text-[#0B0D11] bg-[#2CF6DC] hover:bg-[#57f8e3] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2CF6DC]"
              >
                Configure & Buy
              </button>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Storefront Guarantee Strip */}
        {config.showGuaranteeStrip && (
          <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-sm font-semibold text-[#0B0D11] dark:text-white">
                2-Year Warranty
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Direct hardware replacement coverage.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0B0D11] dark:text-white">
                Free Express Shipping
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Complimentary on orders over $150.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0B0D11] dark:text-white">
                24-Hour Dispatch
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                In-stock gear ships next business day.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0B0D11] dark:text-white">
                30-Day Desk Trial
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Return in original condition for full refund.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
