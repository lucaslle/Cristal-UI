import type { advancedEn } from './messages-advanced-en';

/** Textes intégrés des composants avancés (carrousel, couleur, texte riche), lus par tAdvanced. */
export const advancedFr: typeof advancedEn = {
  slide: 'diapositive',
  carousel: 'carrousel',
  slideOf: (position, count) => `${position} sur ${count}`,
  previousSlide: 'Diapositive précédente',
  nextSlide: 'Diapositive suivante',
  goToSlide: (position) => `Diapositive ${position}`,
  slides: 'Diapositives',
  stopRotation: 'Arrêter le défilement',
};
