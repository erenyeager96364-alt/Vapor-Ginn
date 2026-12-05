import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { LogOut, User as UserIcon, X } from 'lucide-react';
import { ACCENT_PRESETS } from '../data/storeConfig';
import { AccentPresetId } from '../types/store';

interface AccountModalProps {
  isOpen: boolean;
  user: User | null;
  brandName: string;
  accentPreset: AccentPresetId;
  isOwnerMode: boolean;
  onClose: () => void;
  onLogOut: () => Promise<void>;
  onOpenSignIn: () => void;
  onExitOwnerMode?: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  user,
  brandName,
  accentPreset,
  isOwnerMode,
  onClose,
  onLogOut,
  onOpenSignIn,
  onExitOwnerMode,
}) => {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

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

  const accent = ACCENT_PRESETS[accentPreset];

  const providerLabel = user?.providerData.some(
    (p) => p.providerId === 'google.com'
  )
    ? 'Google Account'
    : 'Email & Password';

  const memberSince = user?.metadata?.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Recent';

  const displayName =
    user?.displayName || user?.email?.split('@')[0] || 'Customer';

  const handleLogOutClick = async () => {
    setIsLoggingOut(true);
    try {
      await onLogOut();
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B0D11]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#14171F] border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <p
              className={`text-xs font-medium uppercase tracking-widest ${accent.textClass} ${accent.darkTextClass}`}
            >
              {brandName} Account
            </p>
            <h2
              id="account-modal-title"
              className="mt-1 text-lg font-bold text-[#0B0D11] dark:text-white"
            >
              Account Details
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close account details"
            className="p-1.5 text-slate-400 hover:text-[#0B0D11] dark:hover:text-white rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {user ? (
          <>
            <div className="mt-5 flex items-center gap-3.5">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-[#0B0D11] border border-slate-200 dark:border-slate-800 flex items-center justify-center text-[#0B0D11] dark:text-[#2CF6DC] font-semibold text-base shrink-0">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-base font-semibold text-[#0B0D11] dark:text-white truncate">
                  {displayName}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {user.email || 'No email on file'}
                </p>
              </div>
            </div>

            <dl className="mt-5 divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800 text-xs">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Sign-In Method</dt>
                <dd className="font-medium text-[#0B0D11] dark:text-white">
                  {providerLabel}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Email Status</dt>
                <dd className="font-medium text-[#0B0D11] dark:text-white">
                  {user.emailVerified ? 'Verified' : 'Unverified'}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Member Since</dt>
                <dd className="font-mono tabular-nums font-medium text-[#0B0D11] dark:text-white">
                  {memberSince}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Account ID</dt>
                <dd className="font-mono tabular-nums text-slate-600 dark:text-slate-300 truncate max-w-[180px]">
                  {user.uid}
                </dd>
              </div>
              {isOwnerMode && (
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Store Role</dt>
                  <dd className={`font-medium ${accent.textClass} ${accent.darkTextClass}`}>
                    Owner Mode Active
                  </dd>
                </div>
              )}
            </dl>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B0D11] dark:hover:text-white rounded-lg cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleLogOutClick}
                disabled={isLoggingOut}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isLoggingOut ? 'Logging out...' : 'Log Out'}</span>
              </button>
            </div>
          </>
        ) : (
          <div className="mt-5">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-slate-100 dark:bg-[#0B0D11] border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-[#2CF6DC] shrink-0">
                <UserIcon className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#0B0D11] dark:text-white">
                  {isOwnerMode ? 'Owner Mode Session' : 'Sign In Required'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isOwnerMode
                    ? 'You bypassed customer login using Owner Mode.'
                    : 'Sign in with a customer account to view profile details.'}
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B0D11] dark:hover:text-white rounded-lg cursor-pointer"
              >
                Close
              </button>
              {isOwnerMode && onExitOwnerMode && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onExitOwnerMode();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Exit Owner Mode</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSignIn();
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white ${accent.bgClass} ${accent.hoverBgClass} rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer`}
              >
                <UserIcon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign In / Sign Up</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
