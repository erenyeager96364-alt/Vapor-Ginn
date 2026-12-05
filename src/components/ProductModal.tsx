import React, { useState, useEffect } from 'react';
import { X, Minus, Plus, Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FINISHES } from '../data/products';
import { ACCENT_PRESETS } from '../data/storeConfig';
import { AccentPresetId, Product, ProductFinish } from '../types/store';
import { soundEngine } from '../utils/soundEngine';
import { ProductIllustration } from './ProductIllustration';

interface ProductModalProps {
  product: Product | null;
  accentPreset: AccentPresetId;
  onClose: () => void;
  onAddToCart: (product: Product, finish: ProductFinish, quantity: number) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  accentPreset,
  onClose,
  onAddToCart,
}) => {
  const [selectedFinish, setSelectedFinish] = useState<ProductFinish | null>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedFinish(product.finishes[0] ?? FINISHES.obsidian);
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (product) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [product, onClose]);

  const accent = ACCENT_PRESETS[accentPreset];

  const handleAdd = () => {
    if (!product || !selectedFinish) return;
    onAddToCart(product, selectedFinish, quantity);
    onClose();
  };

  return (
    <AnimatePresence>
      {product && selectedFinish && (
        <motion.div
          key="pdp-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0B0D11]/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-modal-title"
          onClick={onClose}
        >
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#14171F] rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className={`absolute top-4 right-4 z-10 p-2 text-slate-500 dark:text-slate-400 hover:text-[#0B0D11] dark:hover:text-white bg-white/90 dark:bg-slate-800/90 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass}`}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Left Column: Studio Hardware Preview */}
              <div className="md:col-span-6 bg-[#F4F5F7] dark:bg-[#0B0D11] p-6 sm:p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800">
                <div
                  className={`w-full flex items-center justify-center rounded-xl overflow-hidden ${
                    product.customImageUrl
                      ? 'aspect-[4/5] bg-[#0B0D11] p-2'
                      : 'aspect-[4/3]'
                  }`}
                >
                  {product.customImageUrl ? (
                    <img
                      src={product.customImageUrl}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <ProductIllustration
                      illustrationKey={product.illustrationKey}
                      finish={selectedFinish.id}
                      className="w-full h-full"
                    />
                  )}
                </div>

                {/* Technical Spec Sheet */}
                <div className="mt-6 pt-5 border-t border-slate-200/80 dark:border-slate-800">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                    Hardware Specifications
                  </p>
                  <dl className="divide-y divide-slate-200/70 dark:divide-slate-800 text-xs">
                    {product.specs.map((spec, idx) => (
                      <div key={`${spec.label}-${idx}`} className="py-2 flex items-center justify-between gap-4">
                        <dt className="text-slate-500 dark:text-slate-400">{spec.label}</dt>
                        <dd className="font-mono tabular-nums font-medium text-[#0B0D11] dark:text-white">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>

              {/* Right Column: Contiguous Purchase Module */}
              <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    <span>{product.category}</span>
                    {product.tag && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className={`${accent.textClass} ${accent.darkTextClass} font-medium`}>
                          {product.tag}
                        </span>
                      </>
                    )}
                  </div>

                  <h2
                    id="pdp-modal-title"
                    className="mt-2 text-2xl font-bold text-[#0B0D11] dark:text-white"
                  >
                    {product.name}
                  </h2>

                  <div className="mt-3 flex items-baseline gap-3">
                    <span className="font-mono tabular-nums text-2xl font-semibold text-[#0B0D11] dark:text-white">
                      ${product.price.toLocaleString()}
                    </span>
                    {product.inStock ? (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium ${accent.textClass} ${accent.darkTextClass}`}
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>In Stock — Ships in 24h</span>
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-slate-500">
                        Currently Out of Stock
                      </span>
                    )}
                  </div>

                  <p className="mt-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {product.description}
                  </p>

                  {/* Finish Selector */}
                  <div className="mt-6">
                    <div className="flex items-center justify-between text-xs mb-2.5">
                      <span className="font-medium text-slate-700 dark:text-slate-300">Finish</span>
                      <span className="text-slate-500 dark:text-slate-400">{selectedFinish.label}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {product.finishes.map((finish) => {
                        const isSelected = finish.id === selectedFinish.id;
                        return (
                          <button
                            key={finish.id}
                            type="button"
                            onClick={() => {
                              soundEngine.playTap();
                              setSelectedFinish(finish);
                            }}
                            className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass} ${
                              isSelected
                                ? 'border-[#0B0D11] dark:border-white bg-slate-50 dark:bg-slate-800 text-[#0B0D11] dark:text-white'
                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B0D11] text-slate-600 dark:text-slate-300 hover:border-slate-300'
                            }`}
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: finish.swatchHex }}
                            />
                            <span>{finish.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Quantity & Primary Purchase CTA */}
                <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3">
                  <div className="inline-flex items-center border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-[#0B0D11]">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => {
                        soundEngine.playTap();
                        setQuantity((q) => Math.max(1, q - 1));
                      }}
                      className="p-2.5 text-slate-600 dark:text-slate-300 hover:text-[#0B0D11] dark:hover:text-white cursor-pointer rounded-l-lg"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-9 text-center font-mono tabular-nums text-sm font-medium text-[#0B0D11] dark:text-white">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => {
                        soundEngine.playTap();
                        setQuantity((q) => Math.min(10, q + 1));
                      }}
                      className="p-2.5 text-slate-600 dark:text-slate-300 hover:text-[#0B0D11] dark:hover:text-white cursor-pointer rounded-r-lg"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    disabled={!product.inStock}
                    onClick={handleAdd}
                    className={`flex-1 py-3 px-5 text-sm font-medium text-white ${accent.bgClass} ${accent.hoverBgClass} rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass} focus-visible:ring-offset-2`}
                  >
                    {product.inStock
                      ? `Add to Bag · $${(product.price * quantity).toLocaleString()}`
                      : 'Out of Stock'}
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
