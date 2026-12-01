import React, { useState, useEffect } from 'react';
import { X, RotateCcw } from 'lucide-react';
import { ACCENT_PRESETS } from '../data/storeConfig';
import { AccentPresetId, Product, StoreConfig } from '../types/store';

interface OwnerCustomizeDrawerProps {
  isOpen: boolean;
  config: StoreConfig;
  products: Product[];
  onClose: () => void;
  onUpdateConfig: (next: StoreConfig) => void;
  onResetAll: () => void;
}

export const OwnerCustomizeDrawer: React.FC<OwnerCustomizeDrawerProps> = ({
  isOpen,
  config,
  products,
  onClose,
  onUpdateConfig,
  onResetAll,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!isOpen) setConfirmReset(false);
  }, [isOpen]);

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

  const updateField = <K extends keyof StoreConfig>(key: K, value: StoreConfig[K]) => {
    onUpdateConfig({ ...config, [key]: value });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0B0D11]/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Customize Storefront"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#14171F] h-full flex flex-col border-l border-slate-200 dark:border-slate-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#0B0D11] dark:text-white">
              Customize Storefront
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Changes preview and save automatically
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customizer"
            className="p-1.5 text-slate-400 hover:text-[#0B0D11] dark:hover:text-white rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Theme Mode */}
          <div>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Storefront Surface Theme
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => updateField('themeMode', 'light')}
                className={`py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  config.themeMode === 'light'
                    ? 'border-[#0B0D11] bg-slate-50 text-[#0B0D11]'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                }`}
              >
                Gallery Light
              </button>
              <button
                type="button"
                onClick={() => updateField('themeMode', 'dark')}
                className={`py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  config.themeMode === 'dark'
                    ? 'border-[#2CF6DC] bg-[#0B0D11] text-white'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                }`}
              >
                Obsidian Dark
              </button>
            </div>
          </div>

          {/* Accent Color */}
          <div>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Accent Color
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {(Object.keys(ACCENT_PRESETS) as AccentPresetId[]).map((presetId) => {
                const preset = ACCENT_PRESETS[presetId];
                const isSelected = config.accentPreset === presetId;
                return (
                  <button
                    key={presetId}
                    type="button"
                    onClick={() => updateField('accentPreset', presetId)}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#0B0D11] dark:border-white bg-slate-50 dark:bg-slate-800 text-[#0B0D11] dark:text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15"
                      style={{ backgroundColor: preset.swatchHex }}
                    />
                    <span className="truncate">{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Brand & Hero Copy */}
          <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Store Brand Name
              </label>
              <input
                type="text"
                value={config.brandName}
                onChange={(e) => updateField('brandName', e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Hero Eyebrow
              </label>
              <input
                type="text"
                value={config.heroEyebrow}
                onChange={(e) => updateField('heroEyebrow', e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Hero Headline
              </label>
              <textarea
                rows={2}
                value={config.heroHeadline}
                onChange={(e) => updateField('heroHeadline', e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Hero Subheadline
              </label>
              <textarea
                rows={3}
                value={config.heroSubtitle}
                onChange={(e) => updateField('heroSubtitle', e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>
          </div>

          {/* Flagship Product & Layout Toggles */}
          <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Featured Hero Product
              </label>
              <select
                value={config.flagshipProductId}
                onChange={(e) => updateField('flagshipProductId', e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
              >
                {products.map((prod) => (
                  <option key={prod.id} value={prod.id}>
                    {prod.name} (${prod.price})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Support Contact Email
              </label>
              <input
                type="email"
                value={config.supportEmail}
                onChange={(e) => updateField('supportEmail', e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#0B0D11] text-[#0B0D11] dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg"
              />
            </div>

            <label className="flex items-center justify-between py-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
              <span>Show Storefront Guarantee Strip</span>
              <input
                type="checkbox"
                checked={config.showGuaranteeStrip}
                onChange={(e) => updateField('showGuaranteeStrip', e.target.checked)}
                className="w-4 h-4 rounded accent-[#0D9488]"
              />
            </label>
          </div>
        </div>

        {/* Reset Defaults Footer */}
        <div className="p-6 border-t border-slate-200 dark:border-slate-800 space-y-3">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Restore Factory Defaults</span>
            </button>
          ) : (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 space-y-2.5">
              <p className="text-xs text-red-700 dark:text-red-300">
                Reset all products and storefront customizations to defaults?
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-[#0B0D11] border border-slate-200 dark:border-slate-700 rounded-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setConfirmReset(false);
                  }}
                  className="flex-1 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-md cursor-pointer"
                >
                  Confirm Reset
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
