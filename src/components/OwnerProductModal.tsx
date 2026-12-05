import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Upload } from 'lucide-react';
import { FINISHES } from '../data/products';
import {
  FinishId,
  IllustrationKey,
  Product,
  ProductCategory,
  ProductSpec,
} from '../types/store';
import { ProductIllustration } from './ProductIllustration';

interface OwnerProductModalProps {
  isOpen: boolean;
  editingProduct: Product | null;
  onClose: () => void;
  onSave: (product: Product) => void;
  onDelete?: (productId: string) => void;
}

const CATEGORY_OPTIONS: Exclude<ProductCategory, 'All'>[] = [
  'Laptops',
  'Phones',
  'Keyboards',
  'Mice',
  'Audio',
  'Displays',
  'Accessories',
];

const ILLUSTRATION_OPTIONS: { key: IllustrationKey; label: string }[] = [
  { key: 'laptop-pro', label: 'Studio / Ultrabook Laptop' },
  { key: 'phone-flagship', label: 'Flagship Smartphone' },
  { key: 'keyboard-75', label: '75% Mechanical Keyboard' },
  { key: 'keyboard-65', label: '65% Compact Keyboard' },
  { key: 'mouse-magnesium', label: 'Magnesium Mouse' },
  { key: 'headset-planar', label: 'Planar Headset' },
  { key: 'dac-amp', label: 'Desktop DAC / Amp' },
  { key: 'monitor-oled', label: '4K OLED Monitor' },
  { key: 'dock-tb5', label: 'Thunderbolt Hub' },
  { key: 'mic-studio', label: 'Cardioid Studio Mic' },
  { key: 'deskmat-alu', label: 'Micro-Etched Desk Mat' },
];

export const OwnerProductModal: React.FC<OwnerProductModalProps> = ({
  isOpen,
  editingProduct,
  onClose,
  onSave,
  onDelete,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Exclude<ProductCategory, 'All'>>('Keyboards');
  const [price, setPrice] = useState('199');
  const [tag, setTag] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [description, setDescription] = useState('');
  const [illustrationKey, setIllustrationKey] = useState<IllustrationKey>('keyboard-75');
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [selectedFinishIds, setSelectedFinishIds] = useState<FinishId[]>(['obsidian', 'silver']);
  const [specs, setSpecs] = useState<ProductSpec[]>([
    { label: 'Chassis', value: 'CNC Aluminum' },
    { label: 'Connectivity', value: 'USB-C / Wireless' },
  ]);
  const [inStock, setInStock] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmRemove, setConfirmRemove] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    setConfirmRemove(false);
    if (editingProduct) {
      setName(editingProduct.name);
      setCategory(editingProduct.category);
      setPrice(String(editingProduct.price));
      setTag(editingProduct.tag ?? '');
      setShortDesc(editingProduct.shortDesc);
      setDescription(editingProduct.description);
      setIllustrationKey(editingProduct.illustrationKey);
      setCustomImageUrl(editingProduct.customImageUrl ?? '');
      const finishIds = editingProduct.finishes.map((f) => f.id);
      setSelectedFinishIds(finishIds.length > 0 ? finishIds : ['obsidian']);
      setSpecs(editingProduct.specs.length > 0 ? editingProduct.specs : [{ label: '', value: '' }]);
      setInStock(editingProduct.inStock);
    } else {
      setName('');
      setCategory('Phones');
      setPrice('499');
      setTag('New Release');
      setShortDesc('');
      setDescription('');
      setIllustrationKey('phone-flagship');
      setCustomImageUrl('');
      setSelectedFinishIds(['obsidian', 'teal', 'silver']);
      setSpecs([
        { label: 'Display', value: '6.7" 144Hz AMOLED' },
        { label: 'Battery', value: '6,000mAh' },
      ]);
      setInStock(true);
    }
  }, [isOpen, editingProduct]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleFinish = (id: FinishId) => {
    setSelectedFinishIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== id);
      }
      return [...prev, id];
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const dataUrl = reader.result;
      const img = new Image();
      img.onload = () => {
        const maxDim = 960;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setCustomImageUrl(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        try {
          setCustomImageUrl(canvas.toDataURL('image/webp', 0.86));
        } catch {
          setCustomImageUrl(dataUrl);
        }
      };
      img.onerror = () => setCustomImageUrl(dataUrl);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleSpecChange = (index: number, field: 'label' | 'value', val: string) => {
    setSpecs((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: val } : row))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    if (!name.trim() || !shortDesc.trim()) {
      setErrorMsg('Product name and short summary are required.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setErrorMsg('Enter a valid price greater than zero.');
      return;
    }

    const cleanedSpecs = specs
      .filter((s) => s.label.trim() && s.value.trim())
      .map((s) => ({ label: s.label.trim(), value: s.value.trim() }));

    const slug =
      name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || 'product';

    const product: Product = {
      id: editingProduct?.id ?? `${slug}-${Date.now().toString(36)}`,
      name: name.trim(),
      category,
      price: Math.round(numericPrice),
      shortDesc: shortDesc.trim(),
      description: description.trim() || shortDesc.trim(),
      tag: tag.trim() || undefined,
      inStock,
      illustrationKey,
      customImageUrl: customImageUrl.trim() || undefined,
      finishes: selectedFinishIds.map((id) => FINISHES[id]),
      specs:
        cleanedSpecs.length > 0
          ? cleanedSpecs
          : [{ label: 'Warranty', value: '2 Years' }],
    };

    onSave(product);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0B0D11]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-product-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2
            id="owner-product-title"
            className="text-base font-semibold text-[#0B0D11] dark:text-white"
          >
            {editingProduct ? `Edit Product — ${editingProduct.name}` : 'Add New Product'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product editor"
            className="p-1.5 text-slate-400 hover:text-[#0B0D11] dark:hover:text-white rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300"
            >
              {errorMsg}
            </div>
          )}

          {/* Top Grid: Basic Info & Live Visual Preview */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-7 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Product Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="VG-80 Studio Keyboard"
                  className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as Exclude<ProductCategory, 'All'>)
                    }
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                  >
                    {CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Price (USD)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 items-end">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Label Tag (Optional)
                  </label>
                  <input
                    type="text"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    placeholder="New Release"
                    className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                  />
                </div>

                <label className="inline-flex items-center gap-2 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStock}
                    onChange={(e) => setInStock(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#0D9488]"
                  />
                  <span>In Stock & Ready to Ship</span>
                </label>
              </div>
            </div>

            {/* Visual Preview */}
            <div className="md:col-span-5 space-y-3">
              <div
                className={`${
                  customImageUrl ? 'aspect-[4/5] bg-[#0B0D11] p-2' : 'aspect-[4/3] bg-[#F4F5F7] dark:bg-[#0B0D11] p-4'
                } w-full rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-center overflow-hidden`}
              >
                {customImageUrl ? (
                  <img
                    src={customImageUrl}
                    alt="Custom product preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain rounded-lg"
                  />
                ) : (
                  <ProductIllustration
                    illustrationKey={illustrationKey}
                    finish={selectedFinishIds[0] ?? 'obsidian'}
                    className="w-full h-full"
                  />
                )}
              </div>

              <div className="flex items-center justify-between gap-2">
                <select
                  value={illustrationKey}
                  onChange={(e) => {
                    setIllustrationKey(e.target.value as IllustrationKey);
                    setCustomImageUrl('');
                  }}
                  aria-label="Hardware graphic preset"
                  className="flex-1 px-2.5 py-1.5 text-xs bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                >
                  {ILLUSTRATION_OPTIONS.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-slate-100 dark:bg-slate-800 text-[#0B0D11] dark:text-white hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg cursor-pointer shrink-0">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              {customImageUrl && (
                <button
                  type="button"
                  onClick={() => setCustomImageUrl('')}
                  className="text-[11px] text-slate-500 hover:text-red-600 cursor-pointer"
                >
                  Remove custom photo (use hardware graphic)
                </button>
              )}
            </div>
          </div>

          {/* Descriptions */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Short Summary (1 line shown on catalog card)
              </label>
              <input
                type="text"
                value={shortDesc}
                onChange={(e) => setShortDesc(e.target.value)}
                placeholder="CNC aluminum body with hot-swappable magnetic switches."
                className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Full Product Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detailed engineering overview shown inside the product configuration modal..."
                className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>
          </div>

          {/* Finishes */}
          <div>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Available Finishes
            </p>
            <div className="flex flex-wrap gap-2.5">
              {(['obsidian', 'silver', 'teal'] as FinishId[]).map((id) => {
                const finish = FINISHES[id];
                const active = selectedFinishIds.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleFinish(id)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#0B0D11] dark:border-[#2CF6DC] bg-slate-50 dark:bg-slate-800 text-[#0B0D11] dark:text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-500'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-black/15"
                      style={{ backgroundColor: finish.swatchHex }}
                    />
                    <span>{finish.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Technical Specs */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Technical Specifications
              </p>
              <button
                type="button"
                onClick={() => setSpecs((prev) => [...prev, { label: '', value: '' }])}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0D9488] dark:text-[#2CF6DC] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Spec</span>
              </button>
            </div>
            <div className="space-y-2">
              {specs.map((spec, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={spec.label}
                    onChange={(e) => handleSpecChange(idx, 'label', e.target.value)}
                    placeholder="Spec name (e.g. Weight)"
                    className="flex-1 px-3 py-1.5 text-xs bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                  <input
                    type="text"
                    value={spec.value}
                    onChange={(e) => handleSpecChange(idx, 'value', e.target.value)}
                    placeholder="Value (e.g. 840 g)"
                    className="flex-1 px-3 py-1.5 text-xs font-mono bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                  {specs.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setSpecs((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="Remove spec row"
                      className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              {editingProduct && onDelete && (
                !confirmRemove ? (
                  <button
                    type="button"
                    onClick={() => setConfirmRemove(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Remove Product</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onDelete(editingProduct.id);
                        onClose();
                      }}
                      className="px-3 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                    >
                      Confirm Remove
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmRemove(false)}
                      className="px-2.5 py-2 text-xs text-slate-500 hover:text-[#0B0D11] dark:hover:text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B0D11] dark:hover:text-white rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-medium text-white bg-[#0B0D11] dark:bg-[#2CF6DC] dark:text-[#0B0D11] hover:bg-slate-800 dark:hover:bg-[#57f8e3] rounded-lg transition-colors cursor-pointer"
              >
                {editingProduct ? 'Save Changes' : 'Publish Product'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
