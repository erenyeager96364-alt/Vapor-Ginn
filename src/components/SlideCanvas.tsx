import React from 'react';
import { PRESENTATION_THEMES } from '../data/presentations';
import { PresentationSlide, PresentationThemeId } from '../types/store';

interface SlideCanvasProps {
  slide: PresentationSlide;
  themeId: PresentationThemeId;
  slideNumber: number;
  totalSlides: number;
  deckTitle: string;
  compact?: boolean;
}

export const SlideCanvas: React.FC<SlideCanvasProps> = ({
  slide,
  themeId,
  slideNumber,
  totalSlides,
  deckTitle,
  compact = false,
}) => {
  const theme = PRESENTATION_THEMES[themeId] ?? PRESENTATION_THEMES['obsidian-teal'];
  const padClass = compact ? 'p-4 sm:p-5' : 'p-6 sm:p-10 lg:p-12';

  return (
    <div
      className={`relative w-full aspect-[16/9] overflow-hidden rounded-xl border ${theme.borderClass} ${theme.stageBgClass} ${theme.textPrimaryClass} flex flex-col justify-between select-none`}
    >
      {/* Subtle decorative radial accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#2CF6DC]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-20 w-64 h-64 rounded-full bg-fuchsia-500/10 blur-3xl"
      />

      {/* Top Slide Chrome Bar */}
      <div
        className={`relative z-10 flex items-center justify-between gap-4 border-b ${theme.borderClass} ${
          compact ? 'px-4 py-2 text-[10px]' : 'px-6 sm:px-10 py-3.5 text-xs'
        }`}
      >
        <span className={`font-medium truncate ${theme.accentTextClass}`}>
          {slide.eyebrow || deckTitle}
        </span>
        <span className={`font-mono tabular-nums shrink-0 ${theme.textMutedClass}`}>
          {String(slideNumber).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
        </span>
      </div>

      {/* Slide Content Body by Layout */}
      <div className={`relative z-10 flex-1 min-h-0 flex ${padClass}`}>
        {slide.layout === 'title-cover' && (
          <div className="w-full h-full grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className={slide.imageUrl ? 'md:col-span-7 space-y-3' : 'md:col-span-12 max-w-3xl space-y-4'}>
              <h3
                className={`font-bold tracking-tight text-balance leading-[1.12] ${
                  compact ? 'text-base sm:text-xl' : 'text-2xl sm:text-4xl lg:text-[2.6rem]'
                }`}
              >
                {slide.title}
              </h3>
              {slide.body && (
                <p
                  className={`${theme.textMutedClass} leading-relaxed ${
                    compact ? 'text-xs line-clamp-2' : 'text-sm sm:text-base lg:text-lg max-w-2xl'
                  }`}
                >
                  {slide.body}
                </p>
              )}
            </div>

            {slide.imageUrl && (
              <div className="md:col-span-5 h-full max-h-full flex items-center justify-center">
                <img
                  src={slide.imageUrl}
                  alt={slide.title}
                  referrerPolicy="no-referrer"
                  className="max-h-full max-w-full object-contain rounded-lg"
                />
              </div>
            )}
          </div>
        )}

        {slide.layout === 'split-showcase' && (
          <div className="w-full h-full grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 items-center">
            <div className="md:col-span-6 space-y-3 min-w-0">
              <h3
                className={`font-bold tracking-tight text-balance leading-tight ${
                  compact ? 'text-sm sm:text-lg' : 'text-xl sm:text-3xl'
                }`}
              >
                {slide.title}
              </h3>
              {slide.body && (
                <p
                  className={`${theme.textMutedClass} leading-relaxed ${
                    compact ? 'text-[11px] line-clamp-2' : 'text-xs sm:text-sm lg:text-base'
                  }`}
                >
                  {slide.body}
                </p>
              )}
              {slide.bullets.length > 0 && !compact && (
                <ul className="pt-2 space-y-2">
                  {slide.bullets.map((bullet, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed"
                    >
                      <span
                        className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${theme.accentBgClass}`}
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="md:col-span-6 h-full max-h-full flex items-center justify-center">
              {slide.imageUrl ? (
                <img
                  src={slide.imageUrl}
                  alt={slide.title}
                  referrerPolicy="no-referrer"
                  className="max-h-full max-w-full object-contain rounded-xl"
                />
              ) : (
                <div
                  className={`w-full h-full min-h-[120px] rounded-xl border ${theme.metricSurfaceClass} p-6 flex items-center justify-center text-center`}
                >
                  <p className={`text-sm font-medium ${theme.textMutedClass}`}>
                    {deckTitle}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {slide.layout === 'metrics-grid' && (
          <div className="w-full h-full flex flex-col justify-between gap-4">
            <div className="max-w-3xl space-y-2">
              <h3
                className={`font-bold tracking-tight text-balance leading-tight ${
                  compact ? 'text-sm sm:text-lg' : 'text-xl sm:text-3xl'
                }`}
              >
                {slide.title}
              </h3>
              {slide.body && (
                <p
                  className={`${theme.textMutedClass} ${
                    compact ? 'text-[11px] line-clamp-2' : 'text-xs sm:text-sm lg:text-base'
                  }`}
                >
                  {slide.body}
                </p>
              )}
            </div>

            {slide.metrics.length > 0 && (
              <dl
                className={`grid gap-3 ${
                  slide.metrics.length <= 2
                    ? 'grid-cols-2'
                    : slide.metrics.length === 3
                    ? 'grid-cols-3'
                    : 'grid-cols-2 sm:grid-cols-4'
                }`}
              >
                {slide.metrics.map((metric, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl border ${theme.metricSurfaceClass} ${
                      compact ? 'p-2.5' : 'p-4 sm:p-5'
                    }`}
                  >
                    <dt
                      className={`${theme.textMutedClass} ${
                        compact ? 'text-[10px]' : 'text-xs'
                      }`}
                    >
                      {metric.label}
                    </dt>
                    <dd
                      className={`mt-1 font-mono tabular-nums font-bold ${theme.accentTextClass} ${
                        compact ? 'text-sm' : 'text-xl sm:text-2xl lg:text-3xl'
                      }`}
                    >
                      {metric.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            {slide.bullets.length > 0 && !compact && (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
                {slide.bullets.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span
                      className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${theme.accentBgClass}`}
                    />
                    <span className={theme.textMutedClass}>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {slide.layout === 'bullet-agenda' && (
          <div className="w-full h-full flex flex-col justify-center max-w-4xl space-y-4">
            <div className="space-y-2">
              <h3
                className={`font-bold tracking-tight text-balance leading-tight ${
                  compact ? 'text-sm sm:text-lg' : 'text-xl sm:text-3xl'
                }`}
              >
                {slide.title}
              </h3>
              {slide.body && (
                <p
                  className={`${theme.textMutedClass} ${
                    compact ? 'text-[11px] line-clamp-2' : 'text-xs sm:text-sm lg:text-base'
                  }`}
                >
                  {slide.body}
                </p>
              )}
            </div>

            {slide.bullets.length > 0 && !compact && (
              <ul className="space-y-2.5 pt-1">
                {slide.bullets.map((bullet, idx) => (
                  <li
                    key={idx}
                    className={`flex items-start gap-3 rounded-lg border ${theme.metricSurfaceClass} px-4 py-2.5 text-xs sm:text-sm`}
                  >
                    <span className={`font-mono tabular-nums font-semibold ${theme.accentTextClass}`}>
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {slide.layout === 'image-full' && (
          <div className="w-full h-full flex flex-col justify-between gap-3">
            <div className="flex items-baseline justify-between gap-4">
              <h3
                className={`font-bold tracking-tight truncate ${
                  compact ? 'text-sm' : 'text-lg sm:text-2xl'
                }`}
              >
                {slide.title}
              </h3>
              {slide.body && !compact && (
                <p className={`text-xs ${theme.textMutedClass} truncate max-w-md`}>
                  {slide.body}
                </p>
              )}
            </div>
            <div className="flex-1 min-h-0 flex items-center justify-center rounded-xl overflow-hidden bg-black/20">
              {slide.imageUrl ? (
                <img
                  src={slide.imageUrl}
                  alt={slide.title}
                  referrerPolicy="no-referrer"
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <p className={`text-xs ${theme.textMutedClass}`}>Slide Visual</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Slide Footer */}
      {!compact && (
        <div
          className={`relative z-10 px-6 sm:px-10 py-2.5 border-t ${theme.borderClass} flex items-center justify-between text-[11px] ${theme.textMutedClass}`}
        >
          <span className="truncate">{deckTitle}</span>
          <span>Vapor Ginn Presentation</span>
        </div>
      )}
    </div>
  );
};
