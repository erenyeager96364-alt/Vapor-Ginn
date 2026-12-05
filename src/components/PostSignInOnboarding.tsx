import React from 'react';
import {
  ArrowRight,
  Cable,
  Headphones,
  Keyboard,
  Laptop,
  Monitor,
  Mouse,
  Smartphone,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ACCENT_PRESETS } from '../data/storeConfig';
import { AccentPresetId, Product, ProductCategory } from '../types/store';
import { AmbientVideoLayer } from './AmbientVideoLayer';

export type OnboardingStep = 'welcome' | 'category';

interface PostSignInOnboardingProps {
  step: OnboardingStep | null;
  brandName: string;
  userLabel: string;
  accentPreset: AccentPresetId;
  products: Product[];
  onAdvanceToCategories: () => void;
  onSelectCategory: (category: ProductCategory) => void;
}

const ELECTRONICS_CATEGORIES: {
  id: Exclude<ProductCategory, 'All'>;
  subtitle: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}[] = [
  {
    id: 'Phones',
    subtitle: 'VG-K90, VG-C90 & VG-A90 performance smartphones',
    icon: Smartphone,
  },
  {
    id: 'Laptops',
    subtitle: 'Workstations and ultralight portable systems',
    icon: Laptop,
  },
  {
    id: 'Keyboards',
    subtitle: 'Hall-effect and low-profile mechanical boards',
    icon: Keyboard,
  },
  {
    id: 'Mice',
    subtitle: 'Ultralight precision gaming mice',
    icon: Mouse,
  },
  {
    id: 'Audio',
    subtitle: 'Planar headsets, studio mics & desktop DACs',
    icon: Headphones,
  },
  {
    id: 'Displays',
    subtitle: 'High-refresh OLED monitors',
    icon: Monitor,
  },
  {
    id: 'Accessories',
    subtitle: 'Thunderbolt hubs, cables & desk gear',
    icon: Cable,
  },
];

export const PostSignInOnboarding: React.FC<PostSignInOnboardingProps> = ({
  step,
  brandName,
  userLabel,
  accentPreset,
  products,
  onAdvanceToCategories,
  onSelectCategory,
}) => {
  const accent = ACCENT_PRESETS[accentPreset];

  return (
    <AnimatePresence mode="wait">
      {step === 'welcome' && (
        <motion.div
          key="onboarding-welcome"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.28 }}
          role="button"
          tabIndex={0}
          aria-label={`Welcome to ${brandName} Store. Tap anywhere to continue.`}
          onClick={onAdvanceToCategories}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onAdvanceToCategories();
            }
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 sm:p-10 bg-[#0B0D11] text-white cursor-pointer select-none focus-visible:outline-none overflow-hidden"
        >
          {/* Ambient looping circuit grid backdrop */}
          <AmbientVideoLayer
            variant="loop-only"
            className="absolute inset-0 z-0 opacity-45"
            overlayClassName="bg-[radial-gradient(circle_at_center,transparent_25%,rgba(11,13,17,0.85)_100%)]"
          />

          <div className="relative z-10 w-full max-w-xl text-center flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className="relative w-36 sm:w-44 aspect-[9/16] rounded-2xl bg-[#0B0D11] overflow-hidden mb-7 border border-white/15 shadow-2xl"
            >
              <AmbientVideoLayer
                variant="intro-to-loop"
                className="absolute inset-0"
                overlayClassName="bg-gradient-to-t from-[#0B0D11]/30 via-transparent to-transparent"
                posterUrl="/assets/aistudio/VG_logo_2x_334e486e.png"
              />
            </motion.div>

            {userLabel && (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 }}
                className="text-xs font-medium uppercase tracking-widest text-[#2CF6DC] mb-2.5"
              >
                Signed in · {userLabel}
              </motion.p>
            )}

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.14, duration: 0.4 }}
              className="text-3xl sm:text-5xl font-bold tracking-tight text-balance leading-[1.12] text-white"
            >
              Welcome to {brandName} Store.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22, duration: 0.4 }}
              className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-md text-balance"
            >
              This is where we craft and sell our flagship electronics—built for
              sustained performance, thermal precision, and clean everyday design.
            </motion.p>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.34 }}
              className="mt-9 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-xs sm:text-sm font-medium text-slate-200 backdrop-blur-xs"
            >
              <span>Tap anywhere to continue</span>
              <motion.span
                animate={{ x: [0, 4, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ArrowRight className="w-4 h-4 text-[#2CF6DC]" aria-hidden="true" />
              </motion.span>
            </motion.div>
          </div>
        </motion.div>
      )}

      {step === 'category' && (
        <motion.div
          key="onboarding-category"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="onboarding-category-title"
          className="fixed inset-0 z-50 overflow-y-auto bg-[#FAFAFA]/95 dark:bg-[#06090F]/82 dark:backdrop-blur-md text-[#0B0D11] dark:text-white p-6 sm:p-10 flex items-center justify-center"
        >
          <div className="w-full max-w-3xl my-auto py-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
              <div>
                <p
                  className={`text-xs font-medium uppercase tracking-widest ${accent.textClass} ${accent.darkTextClass}`}
                >
                  {brandName} Store
                </p>
                <h1
                  id="onboarding-category-title"
                  className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-balance"
                >
                  What electronics are you buying?
                </h1>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  Pick a category to jump straight to what you need, or browse the full store.
                </p>
              </div>

              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => onSelectCategory('All')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#0B0D11] dark:text-white bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass}`}
              >
                <span>Browse All Electronics</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </motion.button>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {ELECTRONICS_CATEGORIES.map((item, idx) => {
                const Icon = item.icon;
                const count = products.filter((p) => p.category === item.id).length;
                return (
                  <motion.button
                    key={item.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.25 }}
                    whileHover={{ y: -2, scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => onSelectCategory(item.id)}
                    className={`group text-left p-4 sm:p-5 bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-800 hover:border-[#0B0D11] dark:hover:border-[#2CF6DC] rounded-xl transition-colors duration-150 flex items-center justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass}`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-[#F4F5F7] dark:bg-[#0B0D11] flex items-center justify-center text-[#0B0D11] dark:text-[#2CF6DC] shrink-0">
                        <Icon className="w-5 h-5" aria-hidden={true} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-base text-[#0B0D11] dark:text-white">
                            {item.id}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums whitespace-nowrap">
                            {count > 0 ? `${count} available` : 'Catalog'}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    <ArrowRight
                      className="w-4 h-4 text-slate-400 group-hover:text-[#0B0D11] dark:group-hover:text-[#2CF6DC] transition-colors shrink-0"
                      aria-hidden="true"
                    />
                  </motion.button>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
