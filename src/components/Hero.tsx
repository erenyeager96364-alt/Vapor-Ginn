import React from 'react';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { ACCENT_PRESETS } from '../data/storeConfig';
import { Product, StoreConfig } from '../types/store';
import { ProductIllustration } from './ProductIllustration';

interface HeroProps {
  config: StoreConfig;
  flagshipProduct: Product | null;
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
      className="relative bg-white/85 dark:bg-transparent border-b border-slate-200 dark:border-white/10 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Clean Editorial Storefront Intro */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className={`text-xs font-medium uppercase tracking-widest ${accent.textClass} ${accent.darkTextClass} mb-3`}
            >
              {config.heroEyebrow}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="text-[clamp(2.25rem,4vw,3.5rem)] font-bold tracking-tight text-[#0B0D11] dark:text-white leading-[1.1] text-balance max-w-xl"
            >
              {config.heroHeadline}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg"
            >
              {config.heroSubtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <motion.a
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                href="#catalog"
                className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white ${accent.bgClass} ${accent.hoverBgClass} rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass} focus-visible:ring-offset-2`}
              >
                <span>Shop All Hardware</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </motion.a>
              {flagshipProduct && (
                <motion.button
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => onSelectProduct(flagshipProduct)}
                  className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#0B0D11] dark:text-white bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/18 border border-transparent dark:border-white/15 rounded-lg backdrop-blur-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass}`}
                >
                  <span>Inspect {flagshipProduct.name}</span>
                </motion.button>
              )}
            </motion.div>
          </div>

          {/* Right Column: Flagship Showcase on Translucent Cyber-Obsidian Glass */}
          <motion.div
            id="flagship"
            initial={{ opacity: 0, scale: 0.97, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="relative lg:col-span-6 bg-[#080C14]/88 dark:bg-[#080C14]/65 backdrop-blur-md border border-white/12 rounded-xl p-6 lg:p-8 flex flex-col justify-between text-white overflow-hidden shadow-[0_0_50px_-16px_rgba(44,246,220,0.22)]"
          >
            {/* Dual Cyan & Magenta Circuit Halo matching background */}
            <motion.div
              aria-hidden="true"
              animate={{ opacity: [0.14, 0.24, 0.14], scale: [0.96, 1.04, 0.96] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -top-16 -right-16 w-72 h-72 rounded-full bg-[#2CF6DC] blur-3xl opacity-15"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-16 w-64 h-64 rounded-full bg-fuchsia-500/20 blur-3xl opacity-45"
            />

            {flagshipProduct ? (
              <>
                <div className="relative z-10 flex items-start justify-between gap-4">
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

                <motion.div
                  animate={{ y: [0, -7, 0] }}
                  transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative z-10 my-4 h-72 sm:h-80 flex items-center justify-center"
                >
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
                </motion.div>

                <div className="relative z-10 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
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

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => onSelectProduct(flagshipProduct)}
                    className="px-4 py-2 text-xs font-medium text-[#0B0D11] bg-[#2CF6DC] hover:bg-[#57f8e3] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2CF6DC]"
                  >
                    Configure &amp; Buy
                  </motion.button>
                </div>
              </>
            ) : (
              <div className="relative z-10 my-auto py-12 flex flex-col items-center text-center gap-4">
                <img
                  src="/assets/aistudio/VG_logo_2x_334e486e.png"
                  alt={`${config.brandName} brand emblem`}
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 rounded-xl object-contain"
                />
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    {config.brandName} Catalog Empty
                  </h2>
                  <p className="mt-1 text-xs text-slate-400 max-w-xs">
                    Add products in Owner Mode or reset to restore the flagship showcase.
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </div>

        {/* Full-Width 4-Column Storefront Guarantee Strip */}
        {config.showGuaranteeStrip && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mt-12 pt-8 border-t border-slate-200 dark:border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-6"
          >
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
          </motion.div>
        )}
      </div>
    </section>
  );
};
