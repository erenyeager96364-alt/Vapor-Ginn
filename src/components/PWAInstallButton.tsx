import React, { useState, useEffect } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuideModal(false);
    };
    if (showGuideModal) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [showGuideModal]);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0B0D11] dark:text-white bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        {isInstallable ? (
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
        ) : (
          <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
        )}
        <span>{isInstallable ? 'Install App' : 'Get Android App'}</span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B0D11]/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
          onClick={() => setShowGuideModal(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[#0B0D11] dark:text-white">
                  <Smartphone className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="pwa-install-guide-title"
                    className="text-base font-semibold text-[#0B0D11] dark:text-white"
                  >
                    {isIOS ? 'Install on iPhone / iPad' : 'Install as Android App'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Standalone mobile app & APK options
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Close install guide"
                className="p-1.5 text-slate-400 hover:text-[#0B0D11] dark:hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="mt-5 space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <p>
                  1. Open this page in <strong>Safari</strong> and tap the{' '}
                  <strong>Share</strong> button in the toolbar.
                </p>
                <p>
                  2. Scroll down and select <strong>Add to Home Screen</strong>.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#0B0D11] border border-slate-200 dark:border-slate-800">
                  <p className="font-semibold text-[#0B0D11] dark:text-white mb-1">
                    Option 1: Direct Android Install (No Address Bar)
                  </p>
                  <p>
                    Open the live URL directly in <strong>Chrome on Android</strong> while online, tap the <strong>⋮</strong> menu, and choose{' '}
                    <strong>Add to Home screen → Install app</strong> (not &ldquo;Create shortcut&rdquo;) to launch in standalone mode with no address bar.
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#0B0D11] border border-slate-200 dark:border-slate-800">
                  <p className="font-semibold text-[#0B0D11] dark:text-white mb-1">
                    Option 2: Export an APK File (PWABuilder)
                  </p>
                  <p>
                    Package your live URL with <strong>PWABuilder</strong> (pwabuilder.com) and upload its generated{' '}
                    <code>assetlinks.json</code> to <code>/.well-known/assetlinks.json</code> on your host so Android hides the Custom Tab URL bar.
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="mt-5 w-full py-2.5 px-4 text-xs font-medium text-white bg-[#0B0D11] dark:bg-white dark:text-[#0B0D11] hover:bg-slate-800 dark:hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
};
