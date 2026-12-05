import React from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { Headset, MessageSquareText, ShoppingBag, User as UserIcon, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'motion/react';
import { ACCENT_PRESETS } from '../data/storeConfig';
import { AccentPresetId } from '../types/store';

interface HeaderProps {
  brandName: string;
  accentPreset: AccentPresetId;
  cartCount: number;
  currentUser: FirebaseUser | null;
  isOwnerMode: boolean;
  unreadSupportCount?: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenCart: () => void;
  onOpenAccount: () => void;
  onOpenSupport: () => void;
  onOpenOwnerMessages: () => void;
  onOpenWebsite?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  brandName,
  accentPreset,
  cartCount,
  currentUser,
  isOwnerMode,
  unreadSupportCount = 0,
  soundEnabled,
  onToggleSound,
  onOpenCart,
  onOpenAccount,
  onOpenSupport,
  onOpenOwnerMessages,
  onOpenWebsite,
}) => {
  const accent = ACCENT_PRESETS[accentPreset];

  return (
    <header className="sticky top-0 z-40 bg-white/85 dark:bg-[#060A10]/70 backdrop-blur-md border-b border-slate-200 dark:border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className={`flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#0B0D11] dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass} rounded-md`}
        >
          <img
            src="/assets/aistudio/VG_logo_2x_334e486e.png"
            alt={`${brandName} logo`}
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-md bg-[#0B0D11] object-cover object-[50%_28%] border border-white/10 shrink-0"
          />
          <span>{brandName}</span>
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          <a
            href="#new-phones"
            className="hover:text-[#0B0D11] dark:hover:text-[#2CF6DC] transition-colors whitespace-nowrap shrink-0"
          >
            New Phones
          </a>
          <a
            href="#catalog"
            className="hover:text-[#0B0D11] dark:hover:text-[#2CF6DC] transition-colors whitespace-nowrap shrink-0"
          >
            Catalog
          </a>
          <a
            href="#presentations"
            className="hover:text-[#0B0D11] dark:hover:text-[#2CF6DC] transition-colors whitespace-nowrap shrink-0"
          >
            Presentations
          </a>
          <a
            href="#engineering"
            className="hover:text-[#0B0D11] dark:hover:text-[#2CF6DC] transition-colors whitespace-nowrap shrink-0"
          >
            Engineering
          </a>
          <a
            href="#support"
            className="hover:text-[#0B0D11] dark:hover:text-[#2CF6DC] transition-colors whitespace-nowrap shrink-0"
          >
            Warranty
          </a>
          {onOpenWebsite && (
            <button
              type="button"
              onClick={onOpenWebsite}
              className="hover:text-[#0B0D11] dark:hover:text-[#2CF6DC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Website
            </button>
          )}
        </nav>

        {/* Zone 3: Sound, Support / Customer Messages, Account & Bag actions */}
        <div className="flex items-center gap-2 shrink-0">
          <motion.button
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute app sounds' : 'Enable app sounds'}
            title={soundEnabled ? 'App Sounds: On' : 'App Sounds: Muted'}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 text-[#0B0D11] dark:text-white hover:bg-slate-100 dark:hover:bg-white/12 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass}`}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[#0D9488] dark:text-[#2CF6DC]" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-400" aria-hidden="true" />
            )}
          </motion.button>

          {isOwnerMode ? (
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={onOpenOwnerMessages}
              aria-label="Customer Messages"
              title="Customer Messages"
              className={`relative inline-flex items-center gap-1.5 px-3 h-9 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 text-[#0B0D11] dark:text-white hover:bg-slate-100 dark:hover:bg-white/12 transition-colors text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass}`}
            >
              <MessageSquareText className="w-4 h-4 text-[#0D9488] dark:text-[#2CF6DC]" aria-hidden="true" />
              <span className="hidden sm:inline">Customer Messages</span>
              {unreadSupportCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 text-[10px] font-mono tabular-nums font-bold rounded bg-[#0D9488] text-white dark:bg-[#2CF6DC] dark:text-[#0B0D11]">
                  {unreadSupportCount}
                </span>
              )}
            </motion.button>
          ) : (
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={onOpenSupport}
              aria-label="Customer Support"
              title="Customer Support"
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-9 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 text-[#0B0D11] dark:text-white hover:bg-slate-100 dark:hover:bg-white/12 transition-colors text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass}`}
            >
              <Headset className="w-4 h-4 text-[#0D9488] dark:text-[#2CF6DC]" aria-hidden="true" />
              <span className="hidden sm:inline">Support</span>
            </motion.button>
          )}

          <motion.button
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={onOpenAccount}
            aria-label="Account details"
            title={
              currentUser
                ? `Account (${currentUser.displayName || currentUser.email || 'Signed in'})`
                : 'Account details'
            }
            className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 text-[#0B0D11] dark:text-white hover:bg-slate-100 dark:hover:bg-white/12 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass}`}
          >
            {currentUser?.photoURL ? (
              <img
                src={currentUser.photoURL}
                alt={currentUser.displayName || 'Account avatar'}
                referrerPolicy="no-referrer"
                className="w-6 h-6 rounded-full object-cover"
              />
            ) : (
              <UserIcon className="w-4 h-4" aria-hidden="true" />
            )}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={onOpenCart}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0B0D11] dark:bg-[#2CF6DC] dark:text-[#0B0D11] hover:bg-slate-800 dark:hover:bg-[#57f8e3] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${accent.ringClass} focus-visible:ring-offset-2`}
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Bag</span>
            <span className="font-mono tabular-nums text-xs text-slate-300 dark:text-slate-600">
              ({cartCount})
            </span>
          </motion.button>
        </div>
      </div>
    </header>
  );
};
