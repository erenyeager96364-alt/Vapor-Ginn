import React, { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { ACCENT_PRESETS } from '../data/storeConfig';
import { AccentPresetId, Product, ProductFinish } from '../types/store';
import { ProductIllustration } from './ProductIllustration';

interface ProductCardProps {
  product: Product;
  accentPreset: AccentPresetId;
  isOwnerMode: boolean;
  onInspect: (product: Product) => void;
  onQuickAdd: (product: Product, finish: ProductFinish) => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  accentPreset,
  isOwnerMode,
  onInspect,
  onQuickAdd,
  onEditProduct,
  onDeleteProduct,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const defaultFinish = product.finishes[0];
  const accent = ACCENT_PRESETS[accentPreset];

  return (
    <article className="group flex flex-col bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Studio Image Area */}
      <button
        type="button"
        onClick={() => onInspect(product)}
        className={`relative aspect-[4/3] w-full bg-[#F4F5F7] dark:bg-[#0B0D11] p-6 flex items-center justify-center text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset ${accent.ringClass}`}
        aria-label={`Inspect ${product.name}`}
      >
        {product.tag && (
          <span
            className={`absolute top-3.5 left-4 text-[11px] font-medium uppercase tracking-wider ${accent.textClass} ${accent.darkTextClass}`}
          >
            {product.tag}
          </span>
        )}
        {product.customImageUrl ? (
          <img
            src={product.customImageUrl}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
          />
        ) : (
          <ProductIllustration
            illustrationKey={product.illustrationKey}
            finish={defaultFinish.id}
            className="w-full h-full transition-transform duration-200 group-hover:scale-[1.03]"
          />
        )}
      </button>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {product.category}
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
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <span className="font-mono tabular-nums text-[15px] font-medium text-[#0B0D11] dark:text-white">
              ${product.price.toLocaleString()}
            </span>

            {!isOwnerMode ? (
              <button
                type="button"
                onClick={() => onQuickAdd(product, defaultFinish)}
                disabled={!product.inStock}
                className={`px-3.5 py-2 text-xs font-medium text-[#0B0D11] dark:text-white bg-slate-100 dark:bg-slate-800 hover:bg-[#0B0D11] hover:text-white dark:hover:bg-white dark:hover:text-[#0B0D11] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass}`}
              >
                {product.inStock ? 'Add to Bag' : 'Out of Stock'}
              </button>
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
    </article>
  );
};
