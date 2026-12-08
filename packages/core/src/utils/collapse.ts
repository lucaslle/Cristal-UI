import { EASE } from './accordion';
import { reducedMotion } from './popup';

/**
 * Glissement d'un panneau qui s'ouvre ou se ferme : hauteur et opacité, 300 ms.
 * onEnd est appelé à la fin, ou tout de suite avec « réduire les animations ».
 */
export const slide = (panel: HTMLElement, open: boolean, onEnd: () => void): Animation | undefined => {
  if (reducedMotion()) {
    onEnd();
    return undefined;
  }
  const height = `${panel.scrollHeight}px`;
  panel.style.overflow = 'hidden';
  const running = panel.animate({ height: open ? ['0px', height] : [height, '0px'], opacity: open ? [0, 1] : [1, 0] }, { duration: 300, easing: EASE });
  running.oncancel = () => (panel.style.overflow = '');
  running.onfinish = () => {
    panel.style.overflow = '';
    onEnd();
  };
  return running;
};
