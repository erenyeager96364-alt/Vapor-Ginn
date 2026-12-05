import React, { useEffect, useRef, useState } from 'react';

export const INTRO_TO_BG_VIDEO_SRC =
  '/assets/aistudio/VG_logo_to_background_crisp_2b6ae8b9.mp4';
export const BG_LITE_VIDEO_SRC =
  '/assets/aistudio/VG_background_lite_4b957a51.mp4';

interface AmbientVideoLayerProps {
  variant?: 'loop-only' | 'intro-to-loop';
  paused?: boolean;
  className?: string;
  videoClassName?: string;
  overlayClassName?: string;
  posterUrl?: string;
  onIntroComplete?: () => void;
}

export const AmbientVideoLayer: React.FC<AmbientVideoLayerProps> = ({
  variant = 'loop-only',
  paused = false,
  className = '',
  videoClassName = 'object-cover',
  overlayClassName = 'bg-gradient-to-b from-[#0B0D11]/35 via-transparent to-[#0B0D11]/65',
  posterUrl,
  onIntroComplete,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const introVideoRef = useRef<HTMLVideoElement>(null);
  const loopVideoRef = useRef<HTMLVideoElement>(null);

  const [phase, setPhase] = useState<'intro' | 'loop'>(
    variant === 'intro-to-loop' ? 'intro' : 'loop'
  );
  const [introReleased, setIntroReleased] = useState(variant !== 'intro-to-loop');
  const [introError, setIntroError] = useState(false);
  const [loopError, setLoopError] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [isPageVisible, setIsPageVisible] = useState(() =>
    typeof document !== 'undefined' ? !document.hidden : true
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Reset phase cleanly if variant changes
  useEffect(() => {
    if (variant === 'intro-to-loop') {
      setPhase('intro');
      setIntroReleased(false);
      setIntroError(false);
    } else {
      setPhase('loop');
      setIntroReleased(true);
    }
  }, [variant]);

  // Respect user reduced-motion preference dynamically
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Pause playback when tab is backgrounded
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibility = () => {
      setIsPageVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Pause playback when scrolled off-screen to conserve GPU/battery
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Release heavier intro video decoder after crossfade to loop completes
  useEffect(() => {
    if (variant !== 'intro-to-loop' || phase !== 'loop' || introReleased) return;
    const timer = window.setTimeout(() => {
      setIntroReleased(true);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [variant, phase, introReleased]);

  const shouldPlay = !prefersReducedMotion && !paused && isInView && isPageVisible;

  // Synchronize video playback state safely without unhandled autoplay promises
  useEffect(() => {
    const introEl = introVideoRef.current;
    const loopEl = loopVideoRef.current;

    const safePlay = (video: HTMLVideoElement | null) => {
      if (!video) return;
      video.defaultMuted = true;
      video.muted = true;
      const promise = video.play();
      if (promise && typeof promise.catch === 'function') {
        promise.catch(() => {
          // Ignore browser autoplay / abort race errors cleanly
        });
      }
    };

    const safePause = (video: HTMLVideoElement | null) => {
      if (!video || video.paused) return;
      try {
        video.pause();
      } catch {
        // Ignore pause errors
      }
    };

    if (!shouldPlay) {
      safePause(introEl);
      safePause(loopEl);
      return;
    }

    if (variant === 'intro-to-loop' && phase === 'intro' && !introError) {
      safePlay(introEl);
      // Pre-warm or pause loop until crossfade nears completion
      safePause(loopEl);
    } else if (!loopError) {
      safePlay(loopEl);
      safePause(introEl);
    }
  }, [shouldPlay, phase, variant, introError, loopError]);

  const handleIntroEnd = () => {
    setPhase('loop');
    onIntroComplete?.();
  };

  const handleIntroError = () => {
    setIntroError(true);
    setPhase('loop');
    onIntroComplete?.();
  };

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden bg-[#0B0D11] ${className}`}
    >
      {/* Clean static fallback for reduced-motion or offline codec miss */}
      <div
        className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(44,246,220,0.14),transparent_52%),radial-gradient(circle_at_20%_80%,rgba(168,85,247,0.12),transparent_55%)]"
      />
      {posterUrl && (prefersReducedMotion || (introError && loopError)) && (
        <img
          src={posterUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-contain opacity-30"
        />
      )}

      {!prefersReducedMotion && !loopError && (
        <video
          ref={loopVideoRef}
          src={BG_LITE_VIDEO_SRC}
          muted
          loop
          playsInline
          autoPlay={variant === 'loop-only'}
          preload="auto"
          tabIndex={-1}
          disablePictureInPicture
          disableRemotePlayback
          onError={() => setLoopError(true)}
          className={`absolute inset-0 w-full h-full transform-gpu will-change-opacity transition-opacity duration-700 ${videoClassName} ${
            phase === 'loop' || introError ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {!prefersReducedMotion &&
        variant === 'intro-to-loop' &&
        !introReleased &&
        !introError && (
          <video
            ref={introVideoRef}
            src={INTRO_TO_BG_VIDEO_SRC}
            muted
            playsInline
            autoPlay
            preload="auto"
            tabIndex={-1}
            disablePictureInPicture
            disableRemotePlayback
            onEnded={handleIntroEnd}
            onError={handleIntroError}
            className={`absolute inset-0 w-full h-full transform-gpu will-change-opacity transition-opacity duration-500 ${videoClassName} ${
              phase === 'intro' ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

      {overlayClassName && <div className={`absolute inset-0 ${overlayClassName}`} />}
    </div>
  );
};
