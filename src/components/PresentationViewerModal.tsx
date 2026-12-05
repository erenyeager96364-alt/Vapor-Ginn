import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PresentationDeck } from '../types/store';
import { soundEngine } from '../utils/soundEngine';
import { SlideCanvas } from './SlideCanvas';

interface PresentationViewerModalProps {
  deck: PresentationDeck | null;
  onClose: () => void;
}

export const PresentationViewerModal: React.FC<PresentationViewerModalProps> = ({
  deck,
  onClose,
}) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSlideIndex(0);
    setIsAutoPlay(false);
    setShowNotes(false);
  }, [deck?.id]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (!deck) return;
    const total = deck.slides.length;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.fullscreenElement) {
          void document.exitFullscreen().catch(() => {});
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setIsAutoPlay(false);
        setSlideIndex((prev) => (prev + 1) % total);
        soundEngine.playSlide();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIsAutoPlay(false);
        setSlideIndex((prev) => (prev - 1 + total) % total);
        soundEngine.playSlide();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [deck, onClose]);

  useEffect(() => {
    if (!deck || !isAutoPlay || deck.slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % deck.slides.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [deck, isAutoPlay]);

  const toggleFullscreen = async () => {
    soundEngine.playTap();
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen permissions errors inside iframes
    }
  };

  if (!deck) return null;

  const totalSlides = deck.slides.length;
  const safeIndex = Math.min(slideIndex, Math.max(0, totalSlides - 1));
  const currentSlide = deck.slides[safeIndex];

  const handlePrev = () => {
    setIsAutoPlay(false);
    setSlideIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
    soundEngine.playSlide();
  };

  const handleNext = () => {
    setIsAutoPlay(false);
    setSlideIndex((prev) => (prev + 1) % totalSlides);
    soundEngine.playSlide();
  };

  return (
    <AnimatePresence>
      <motion.div
        key="presentation-viewer-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#06090F]/85 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="presentation-viewer-title"
        onClick={onClose}
      >
        <motion.div
          ref={containerRef}
          initial={{ opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-6xl max-h-[95vh] flex flex-col bg-[#0B0D11] border border-white/15 rounded-2xl shadow-2xl overflow-hidden text-white"
        >
          {/* Top Viewer Toolbar */}
          <div className="px-4 sm:px-6 py-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#090D15]">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="text-[#2CF6DC] font-medium">{deck.category}</span>
                <span aria-hidden="true">·</span>
                <span>{deck.authorName}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{deck.publishedAt}</span>
              </div>
              <h2
                id="presentation-viewer-title"
                className="text-sm sm:text-base font-bold text-white truncate"
              >
                {deck.title}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {totalSlides > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTap();
                    setIsAutoPlay((prev) => !prev);
                  }}
                  aria-pressed={isAutoPlay}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    isAutoPlay
                      ? 'bg-[#2CF6DC]/15 border-[#2CF6DC]/50 text-[#2CF6DC]'
                      : 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {isAutoPlay ? (
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">
                    {isAutoPlay ? 'Pause' : 'Auto Play'}
                  </span>
                </button>
              )}

              {currentSlide?.speakerNotes && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTap();
                    setShowNotes((prev) => !prev);
                  }}
                  aria-pressed={showNotes}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    showNotes
                      ? 'bg-white/15 border-white/30 text-white'
                      : 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Notes</span>
                </button>
              )}

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                className="p-2 rounded-lg bg-white/5 border border-white/15 text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close presentation viewer"
                className="p-2 rounded-lg bg-white/5 border border-white/15 text-slate-200 hover:bg-white/15 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Slide Stage + Side Navigation */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#06090F] flex flex-col gap-4">
            <div className="relative">
              <AnimatePresence mode="wait">
                {currentSlide && (
                  <motion.div
                    key={currentSlide.id}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <SlideCanvas
                      slide={currentSlide}
                      themeId={deck.theme}
                      slideNumber={safeIndex + 1}
                      totalSlides={totalSlides}
                      deckTitle={deck.title}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {totalSlides > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous slide"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-[#06090F]/75 hover:bg-[#06090F] border border-white/15 flex items-center justify-center text-white backdrop-blur-md transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next slide"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-[#06090F]/75 hover:bg-[#06090F] border border-white/15 flex items-center justify-center text-white backdrop-blur-md transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Optional Speaker Notes */}
            {showNotes && currentSlide?.speakerNotes && (
              <div className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs sm:text-sm text-slate-300 leading-relaxed">
                <span className="font-semibold text-[#2CF6DC] mr-2">Presenter Notes:</span>
                {currentSlide.speakerNotes}
              </div>
            )}

            {/* Slide Progress Bar */}
            {totalSlides > 1 && (
              <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#2CF6DC] transition-all duration-200"
                  style={{ width: `${((safeIndex + 1) / totalSlides) * 100}%` }}
                />
              </div>
            )}
          </div>

          {/* Bottom Filmstrip / Slide Selector */}
          <div className="px-4 sm:px-6 py-3 border-t border-white/10 bg-[#090D15] flex items-center gap-2.5 overflow-x-auto">
            {deck.slides.map((slide, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => {
                    setIsAutoPlay(false);
                    setSlideIndex(idx);
                    soundEngine.playSlide();
                  }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-left text-xs transition-colors shrink-0 max-w-[200px] cursor-pointer ${
                    active
                      ? 'bg-[#2CF6DC]/15 border-[#2CF6DC]/60 text-white'
                      : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:border-white/25'
                  }`}
                >
                  <span className="font-mono tabular-nums text-[11px] text-[#2CF6DC] shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="truncate font-medium">{slide.title}</span>
                </button>
              );
            })}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
