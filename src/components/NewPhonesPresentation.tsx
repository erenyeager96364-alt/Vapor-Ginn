import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Pause,
  Play,
  ShoppingBag,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FINISHES } from '../data/products';
import { ACCENT_PRESETS } from '../data/storeConfig';
import { AccentPresetId, Product, ProductFinish } from '../types/store';
import { soundEngine } from '../utils/soundEngine';
import { ProductIllustration } from './ProductIllustration';

interface NewPhonesPresentationProps {
  products: Product[];
  accentPreset: AccentPresetId;
  onInspectProduct: (product: Product) => void;
  onAddToCart: (product: Product, finish: ProductFinish) => void;
}

const KEYNOTE_HEADLINES: Record<string, string> = {
  'vg-k90': 'Small body. No limits.',
  'vg-c90': 'Level up with 144Hz precision.',
  'vg-a90': 'Your first level, built right.',
};

export const NewPhonesPresentation: React.FC<NewPhonesPresentationProps> = ({
  products,
  accentPreset,
  onInspectProduct,
  onAddToCart,
}) => {
  const phoneLineup = useMemo(() => {
    const phones = products.filter((p) => p.category === 'Phones');
    const source = phones.length > 0 ? phones : products;
    const priorityOrder = ['vg-k90', 'vg-c90', 'vg-a90'];
    return [...source].sort((a, b) => {
      const ia = priorityOrder.indexOf(a.id);
      const ib = priorityOrder.indexOf(b.id);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return b.price - a.price;
    });
  }, [products]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedFinishId, setSelectedFinishId] = useState<string>(FINISHES.obsidian.id);
  const [isAutoTour, setIsAutoTour] = useState(false);

  const safeIndex = phoneLineup.length > 0 ? activeIndex % phoneLineup.length : 0;
  const activePhone = phoneLineup[safeIndex] ?? null;
  const accent = ACCENT_PRESETS[accentPreset];

  useEffect(() => {
    if (!activePhone) return;
    const hasCurrentFinish = activePhone.finishes.some((f) => f.id === selectedFinishId);
    if (!hasCurrentFinish && activePhone.finishes[0]) {
      setSelectedFinishId(activePhone.finishes[0].id);
    }
  }, [activePhone, selectedFinishId]);

  useEffect(() => {
    if (!isAutoTour || phoneLineup.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % phoneLineup.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [isAutoTour, phoneLineup.length]);

  if (!activePhone) return null;

  const activeFinish =
    activePhone.finishes.find((f) => f.id === selectedFinishId) ??
    activePhone.finishes[0] ??
    FINISHES.obsidian;

  const keynoteLine = KEYNOTE_HEADLINES[activePhone.id] ?? activePhone.name;

  const handleSelectModel = (nextIndex: number) => {
    setIsAutoTour(false);
    setActiveIndex(nextIndex);
    soundEngine.playSlide();
  };

  const handlePrev = () => {
    setIsAutoTour(false);
    setActiveIndex((prev) => (prev - 1 + phoneLineup.length) % phoneLineup.length);
    soundEngine.playSlide();
  };

  const handleNext = () => {
    setIsAutoTour(false);
    setActiveIndex((prev) => (prev + 1) % phoneLineup.length);
    soundEngine.playSlide();
  };

  return (
    <section
      id="new-phones"
      className="bg-white/90 dark:bg-[#070B12]/66 dark:backdrop-blur-md border-b border-slate-200 dark:border-white/10"
    >
      <div className="max-w-7xl mx-auto px-6 py-14 lg:py-18">
        {/* Section Header + Model Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200 dark:border-white/10">
          <div>
            <p
              className={`text-xs font-medium uppercase tracking-widest ${accent.textClass} ${accent.darkTextClass}`}
            >
              2026 New Phones Presentation
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0D11] dark:text-white">
              Meet the new Vapor Ginn lineup
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {phoneLineup.length > 1 && (
              <div
                role="tablist"
                aria-label="New phone lineup presentation"
                className="inline-flex items-center gap-1 p-1 bg-slate-200/75 dark:bg-[#0A0F18]/80 border border-transparent dark:border-white/12 rounded-lg overflow-x-auto"
              >
                {phoneLineup.map((phone, idx) => {
                  const isSelected = idx === safeIndex;
                  return (
                    <button
                      key={phone.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => handleSelectModel(idx)}
                      className={`relative px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass} ${
                        isSelected
                          ? 'text-[#0B0D11] dark:text-[#2CF6DC]'
                          : 'text-slate-600 dark:text-slate-300 hover:text-[#0B0D11] dark:hover:text-white'
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="presentation-model-tab"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          className="absolute inset-0 bg-white dark:bg-white/12 dark:border dark:border-[#2CF6DC]/35 rounded-md shadow-xs"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{phone.name}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {phoneLineup.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setIsAutoTour((prev) => !prev);
                }}
                aria-pressed={isAutoTour}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isAutoTour
                    ? 'bg-[#2CF6DC]/15 border-[#2CF6DC]/50 text-[#0D9488] dark:text-[#2CF6DC]'
                    : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10'
                }`}
              >
                {isAutoTour ? (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{isAutoTour ? 'Pause Tour' : 'Auto Tour'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Main Presentation Stage */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Interactive Visual Theater */}
          <div className="lg:col-span-6 relative bg-[#080C14]/92 dark:bg-[#080C14]/75 border border-white/12 rounded-2xl p-6 sm:p-8 text-white overflow-hidden min-h-[380px] sm:min-h-[430px] flex flex-col justify-between shadow-[0_0_50px_-18px_rgba(44,246,220,0.22)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-[#2CF6DC]/14 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-fuchsia-500/16 blur-3xl"
            />

            <div className="relative z-10 flex items-center justify-between gap-4 text-xs text-slate-400">
              <span className="font-mono tabular-nums text-[#2CF6DC]">
                {String(safeIndex + 1).padStart(2, '0')} /{' '}
                {String(phoneLineup.length).padStart(2, '0')}
              </span>
              <span>
                {activePhone.category}
                {activePhone.tag ? ` · ${activePhone.tag}` : ''}
              </span>
            </div>

            <div className="relative z-10 my-4 h-72 sm:h-80 flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePhone.id}
                  initial={{ opacity: 0, x: 18, scale: 0.96 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -18, scale: 0.96 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full h-full flex items-center justify-center"
                >
                  {activePhone.customImageUrl ? (
                    <img
                      src={activePhone.customImageUrl}
                      alt={`${activePhone.name} presentation poster`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full max-w-md object-contain rounded-xl"
                    />
                  ) : (
                    <ProductIllustration
                      illustrationKey={activePhone.illustrationKey}
                      finish={activeFinish.id}
                      className="w-full h-full max-w-md"
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom Stage Bar: Finish Selector + Next/Prev */}
            <div className="relative z-10 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span className="text-xs text-slate-400">{activeFinish.label}</span>
                <div className="flex items-center gap-1.5">
                  {activePhone.finishes.map((fin) => {
                    const selected = fin.id === activeFinish.id;
                    return (
                      <button
                        key={fin.id}
                        type="button"
                        onClick={() => {
                          setSelectedFinishId(fin.id);
                          soundEngine.playTap();
                        }}
                        aria-label={`Select ${fin.label} finish`}
                        title={fin.label}
                        className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                          selected
                            ? 'border-[#2CF6DC] scale-110 ring-2 ring-[#2CF6DC]/40'
                            : 'border-white/30 hover:scale-105'
                        }`}
                        style={{ backgroundColor: fin.swatchHex }}
                      />
                    );
                  })}
                </div>
              </div>

              {phoneLineup.length > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous new phone"
                    className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 border border-white/12 flex items-center justify-center text-white transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next new phone"
                    className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 border border-white/12 flex items-center justify-center text-white transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right: Keynote Highlights & Direct Actions */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={`details-${activePhone.id}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.24 }}
              >
                <div className="flex items-baseline justify-between gap-4">
                  <p
                    className={`text-xs font-medium uppercase tracking-widest ${accent.textClass} ${accent.darkTextClass}`}
                  >
                    {activePhone.name} · {activePhone.tag || 'New Release'}
                  </p>
                  <span className="font-mono tabular-nums text-xl font-bold text-[#0B0D11] dark:text-[#2CF6DC]">
                    ${activePhone.price.toLocaleString()}
                  </span>
                </div>

                <h3 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0D11] dark:text-white text-balance">
                  {keynoteLine}
                </h3>

                <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activePhone.description}
                </p>

                <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activePhone.specs.slice(0, 4).map((spec) => (
                    <div
                      key={`${activePhone.id}-${spec.label}`}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0A0F18]/78 border border-slate-200 dark:border-white/10"
                    >
                      <dt className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <Cpu className="w-3 h-3 text-[#0D9488] dark:text-[#2CF6DC]" aria-hidden="true" />
                        <span>{spec.label}</span>
                      </dt>
                      <dd className="mt-1 text-xs font-mono tabular-nums font-medium text-[#0B0D11] dark:text-white">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <motion.button
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={() => onAddToCart(activePhone, activeFinish)}
                    disabled={!activePhone.inStock}
                    className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-[#06090F] bg-[#2CF6DC] hover:bg-[#57f8e3] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45"
                  >
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {activePhone.inStock
                        ? `Add ${activePhone.name} to Bag`
                        : 'Out of Stock'}
                    </span>
                  </motion.button>

                  <motion.button
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={() => onInspectProduct(activePhone)}
                    className={`inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-medium text-[#0B0D11] dark:text-white bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/18 border border-transparent dark:border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass}`}
                  >
                    <span>Inspect Full Specs</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </motion.button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
