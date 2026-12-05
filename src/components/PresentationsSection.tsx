import React from 'react';
import { ArrowUpRight, Pencil, Play, Plus, Presentation } from 'lucide-react';
import { motion } from 'motion/react';
import { ACCENT_PRESETS } from '../data/storeConfig';
import { AccentPresetId, PresentationDeck } from '../types/store';
import { soundEngine } from '../utils/soundEngine';
import { SlideCanvas } from './SlideCanvas';

interface PresentationsSectionProps {
  presentations: PresentationDeck[];
  accentPreset: AccentPresetId;
  isOwnerMode: boolean;
  onOpenViewer: (deck: PresentationDeck) => void;
  onOpenStudio: () => void;
}

export const PresentationsSection: React.FC<PresentationsSectionProps> = ({
  presentations,
  accentPreset,
  isOwnerMode,
  onOpenViewer,
  onOpenStudio,
}) => {
  const accent = ACCENT_PRESETS[accentPreset];
  const visibleDecks = isOwnerMode
    ? presentations
    : presentations.filter((deck) => deck.published);

  if (visibleDecks.length === 0 && !isOwnerMode) {
    return null;
  }

  const leadDeck = visibleDecks.find((d) => d.featured) ?? visibleDecks[0] ?? null;
  const secondaryDecks = leadDeck
    ? visibleDecks.filter((d) => d.id !== leadDeck.id)
    : [];

  return (
    <section
      id="presentations"
      className="max-w-7xl mx-auto px-6 py-14 lg:py-16"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/10">
        <div>
          <p
            className={`text-xs font-medium uppercase tracking-widest ${accent.textClass} ${accent.darkTextClass}`}
          >
            Keynotes &amp; Slide Decks
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0D11] dark:text-white">
            Product Briefs &amp; Presentations
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Interactive slide presentations published by the Vapor Ginn team for customers to explore full-screen.
          </p>
        </div>

        {isOwnerMode && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playModalOpen();
              onOpenStudio();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0B0D11] bg-[#2CF6DC] hover:bg-[#57f8e3] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Post Presentation</span>
          </button>
        )}
      </div>

      {visibleDecks.length === 0 ? (
        <div className="mt-8 py-14 px-6 text-center bg-white/90 dark:bg-[#0A0F18]/75 border border-slate-200 dark:border-white/10 rounded-xl">
          <Presentation className="w-7 h-7 mx-auto text-slate-400 mb-3" aria-hidden="true" />
          <p className="text-sm font-semibold text-[#0B0D11] dark:text-white">
            No presentations posted yet
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Upload a .pptx PowerPoint deck or build interactive slides in Presentation Studio.
          </p>
          {isOwnerMode && (
            <button
              type="button"
              onClick={onOpenStudio}
              className="mt-4 px-4 py-2 text-xs font-semibold text-[#06090F] bg-[#2CF6DC] hover:bg-[#57f8e3] rounded-lg transition-colors cursor-pointer"
            >
              Open Presentation Studio
            </button>
          )}
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {/* Lead Featured Deck */}
          {leadDeck && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center p-5 sm:p-7 rounded-2xl bg-white/92 dark:bg-[#080C14]/78 dark:backdrop-blur-md border border-slate-200 dark:border-white/12 shadow-sm">
              <div
                onClick={() => onOpenViewer(leadDeck)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenViewer(leadDeck);
                  }
                }}
                aria-label={`Open ${leadDeck.title} presentation`}
                className="lg:col-span-7 group relative cursor-pointer rounded-xl overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2CF6DC]"
              >
                {leadDeck.slides[0] && (
                  <SlideCanvas
                    slide={leadDeck.slides[0]}
                    themeId={leadDeck.theme}
                    slideNumber={1}
                    totalSlides={leadDeck.slides.length}
                    deckTitle={leadDeck.title}
                    compact
                  />
                )}
                <div className="absolute inset-0 bg-[#06090F]/0 group-hover:bg-[#06090F]/30 transition-colors flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#06090F]/85 text-white text-xs font-semibold border border-white/20">
                    <Play className="w-3.5 h-3.5 text-[#2CF6DC]" aria-hidden="true" />
                    <span>Open Slideshow</span>
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className={`font-medium ${accent.textClass} ${accent.darkTextClass}`}>
                    {leadDeck.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {leadDeck.slides.length} slides
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{leadDeck.publishedAt}</span>
                  {!leadDeck.published && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-500 font-medium">Draft</span>
                    </>
                  )}
                </div>

                <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0B0D11] dark:text-white text-balance">
                  {leadDeck.title}
                </h3>

                {leadDeck.subtitle && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {leadDeck.subtitle}
                  </p>
                )}

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Presented by {leadDeck.authorName}
                  {leadDeck.sourceFileName ? ` · Source: ${leadDeck.sourceFileName}` : ''}
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <motion.button
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={() => onOpenViewer(leadDeck)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#06090F] bg-[#2CF6DC] hover:bg-[#57f8e3] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>View Presentation</span>
                  </motion.button>

                  {isOwnerMode && (
                    <button
                      type="button"
                      onClick={onOpenStudio}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/18 rounded-lg transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Manage Decks</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Secondary Presentation Cards */}
          {secondaryDecks.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {secondaryDecks.map((deck) => (
                <motion.article
                  key={deck.id}
                  whileHover={{ y: -2 }}
                  onClick={() => onOpenViewer(deck)}
                  className="group p-4 rounded-xl bg-white/92 dark:bg-[#080C14]/75 dark:backdrop-blur-md border border-slate-200 dark:border-white/12 hover:border-slate-300 dark:hover:border-[#2CF6DC]/50 transition-colors cursor-pointer flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3.5">
                    {deck.slides[0] && (
                      <SlideCanvas
                        slide={deck.slides[0]}
                        themeId={deck.theme}
                        slideNumber={1}
                        totalSlides={deck.slides.length}
                        deckTitle={deck.title}
                        compact
                      />
                    )}

                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className={`font-medium ${accent.textClass} ${accent.darkTextClass}`}>
                          {deck.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {deck.slides.length} slides
                        </span>
                        {!deck.published && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-amber-500 font-medium">Draft</span>
                          </>
                        )}
                      </div>

                      <h3 className="mt-1.5 text-base font-bold text-[#0B0D11] dark:text-white group-hover:text-[#0D9488] dark:group-hover:text-[#2CF6DC] transition-colors">
                        {deck.title}
                      </h3>

                      {deck.subtitle && (
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                          {deck.subtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">
                      {deck.publishedAt}
                    </span>
                    <span className={`inline-flex items-center gap-1 font-medium ${accent.textClass} ${accent.darkTextClass}`}>
                      <span>View Slides</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
