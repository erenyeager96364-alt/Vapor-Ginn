import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { INTRO_TO_BG_VIDEO_SRC } from './AmbientVideoLayer';
import { soundEngine } from '../utils/soundEngine';

interface LogoIntroSplashProps {
  isOpen: boolean;
  brandName: string;
  onComplete: () => void;
}

export const LogoIntroSplash: React.FC<LogoIntroSplashProps> = ({
  isOpen,
  brandName,
  onComplete,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const completedRef = useRef(false);
  const [prefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const finish = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    soundEngine.playBootReveal();
    onComplete();
  };

  useEffect(() => {
    if (!isOpen) {
      completedRef.current = false;
      return;
    }

    if (prefersReducedMotion) {
      const t = window.setTimeout(finish, 260);
      return () => window.clearTimeout(t);
    }

    // Safety ceiling in case video stalls on slow connections
    const fallbackTimer = window.setTimeout(finish, 11000);

    const videoEl = videoRef.current;
    if (videoEl) {
      videoEl.defaultMuted = true;
      videoEl.muted = true;
      videoEl.currentTime = 0;
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // If autoplay is blocked, fall back smoothly after brief logo beat
          window.setTimeout(finish, 900);
        });
      }
    }

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      window.clearTimeout(fallbackTimer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, prefersReducedMotion]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="vg-logo-intro-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          onClick={finish}
          role="dialog"
          aria-modal="true"
          aria-label={`${brandName} animated logo intro`}
          className="fixed inset-0 z-[65] flex flex-col items-center justify-center bg-[#06090F] overflow-hidden cursor-pointer select-none"
        >
          {/* Ambient radial glow matching the cyan & magenta circuit palette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(44,246,220,0.12),transparent_55%),radial-gradient(circle_at_30%_75%,rgba(236,72,153,0.1),transparent_55%)]"
          />

          {prefersReducedMotion ? (
            <img
              src="/assets/aistudio/VG_logo_2x_334e486e.png"
              alt={`${brandName} logo`}
              referrerPolicy="no-referrer"
              className="relative z-10 w-44 h-44 object-contain"
            />
          ) : (
            <div className="relative z-10 h-full w-full flex items-center justify-center">
              <video
                ref={videoRef}
                src={INTRO_TO_BG_VIDEO_SRC}
                muted
                playsInline
                autoPlay
                preload="auto"
                tabIndex={-1}
                disablePictureInPicture
                disableRemotePlayback
                onEnded={finish}
                onError={finish}
                className="h-full max-h-[100dvh] w-auto max-w-full object-contain transform-gpu sm:[mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
              />
            </div>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              finish();
            }}
            className="absolute bottom-6 right-6 z-20 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-200 bg-white/10 hover:bg-white/18 border border-white/15 rounded-lg backdrop-blur-md transition-colors cursor-pointer"
          >
            <span>Enter Store</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#2CF6DC]" aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
