import React, { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import { FINISHES } from '../data/products';
import { ACCENT_PRESETS } from '../data/storeConfig';
import { AccentPresetId, Product, ProductFinish } from '../types/store';
import { ProductIllustration } from './ProductIllustration';

interface ProductCardProps {
  product: Product;
  index?: number;
  accentPreset: AccentPresetId;
  isOwnerMode: boolean;
  onInspect: (product: Product) => void;
  onQuickAdd: (product: Product, finish: ProductFinish) => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  index = 0,
  accentPreset,
  isOwnerMode,
  onInspect,
  onQuickAdd,
  onEditProduct,
  onDeleteProduct,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const defaultFinish = product.finishes[0] ?? FINISHES.obsidian;
  const accent = ACCENT_PRESETS[accentPreset];

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.32,
        delay: Math.min(index * 0.05, 0.3),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -4 }}
      className="group flex flex-col bg-white/95 dark:bg-[#0A0F18]/72 dark:backdrop-blur-md border border-slate-200 dark:border-white/12 hover:dark:border-[#2CF6DC]/50 rounded-xl overflow-hidden transition-all duration-200 hover:shadow-lg hover:dark:shadow-[0_12px_36px_-12px_rgba(44,246,220,0.22)]"
    >
      {/* Studio Image Area */}
      <button
        type="button"
        onClick={() => onInspect(product)}
        className={`relative aspect-[4/5] w-full ${
          product.customImageUrl ? 'bg-[#070B12]/90 p-2' : 'bg-[#F4F5F7] dark:bg-[#070B12]/80 p-6'
        } flex items-center justify-center text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset ${accent.ringClass} overflow-hidden`}
        aria-label={`Inspect ${product.name}`}
      >
        {product.customImageUrl ? (
          <img
            src={product.customImageUrl}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.035]"
          />
        ) : (
          <ProductIllustration
            illustrationKey={product.illustrationKey}
            finish={defaultFinish.id}
            className="w-full h-full transition-transform duration-300 ease-out group-hover:scale-[1.04]"
          />
        )}
      </button>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {product.category}
            {product.tag && (
              <>
                <span className="mx-1.5" aria-hidden="true">
                  ·
                </span>
                <span className={`${accent.textClass} ${accent.darkTextClass}`}>
                  {product.tag}
                </span>
              </>
            )}
          </p>
          <button
            type="button"
            onClick={() => onInspect(product)}
            className="mt-1 text-left block w-full cursor-pointer focus-visible:outline-none focus-visible:underline"
          >
            <h3 className="text-base font-semibold text-[#0B0D11] dark:text-white group-hover:opacity-80 transition-opacity">
              {product.name}
            </h3>
          </button>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-snug line-clamp-2">
            {product.shortDesc}
          </p>
        </div>

        {/* Baseline-Aligned Price & Actions */}
        <div className="space-y-3">
          <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between gap-3">
            <span className="font-mono tabular-nums text-[15px] font-medium text-[#0B0D11] dark:text-[#2CF6DC]">
              ${product.price.toLocaleString()}
            </span>

            {!isOwnerMode ? (
              <motion.button
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={() => onQuickAdd(product, defaultFinish)}
                disabled={!product.inStock}
                className={`px-3.5 py-2 text-xs font-medium text-[#0B0D11] dark:text-white bg-slate-100 dark:bg-white/10 hover:bg-[#0B0D11] hover:text-white dark:hover:bg-[#2CF6DC] dark:hover:text-[#0B0D11] border border-transparent dark:border-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass}`}
              >
                {product.inStock ? 'Add to Bag' : 'Out of Stock'}
              </motion.button>
            ) : !confirmDelete ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onEditProduct(product)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0B0D11] dark:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Pencil className="w-3 h-3" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  aria-label={`Remove ${product.name}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-950/70 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-2.5 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:text-[#0B0D11] dark:hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteProduct(product.id)}
                  className="px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                >
                  Confirm Remove
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
};
