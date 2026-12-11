import { h } from '@stencil/core';
import { carouselStep } from './carousel';
import type { AdvancedMessages } from './i18n-advanced';
import { iconChevronLeft, iconChevronRight } from '../icons/paths';

const Chevron = ({ paths }: { paths: string[] }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-dir-icon>
    {paths.map((d) => (
      <path d={d} />
    ))}
  </svg>
);

interface ControlsProps {
  m: AdvancedMessages;
  index: number;
  count: number;
  loop: boolean;
  indicators: boolean;
  onGo: (index: number) => void;
}

/** Boutons précédente et suivante (indisponibles aux bouts sans boucle), et indicateurs de position. */
export const CarouselControls = ({ m, index, count, loop, indicators, onGo }: ControlsProps) => (
  <div class="controls" part="controls">
    <button type="button" class="nav" part="previous" aria-label={m.previousSlide} disabled={!loop && index === 0} onClick={() => onGo(carouselStep(index, count, -1, loop))}>
      <Chevron paths={iconChevronLeft} />
    </button>
    {indicators && (
      <div class="indicators" part="indicators" role="group" aria-label={m.slides}>
        {Array.from({ length: count }, (_, i) => (
          <button type="button" class="indicator" part="indicator" aria-label={m.goToSlide(i + 1)} aria-current={i === index ? 'true' : undefined} onClick={() => onGo(i)} />
        ))}
      </div>
    )}
    <button type="button" class="nav" part="next" aria-label={m.nextSlide} disabled={!loop && index === count - 1} onClick={() => onGo(carouselStep(index, count, 1, loop))}>
      <Chevron paths={iconChevronRight} />
    </button>
  </div>
);
