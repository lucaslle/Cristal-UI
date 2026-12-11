import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Produit par le build (sortie docs-json de Stencil) : le test ne s'applique qu'après un build.
const file = join(__dirname, '../../../docs/generated/components.json');
const components: { tag: string; styles: { name: string; docs: string }[] }[] = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).components : [];

/** Réglages des composants : chacun est documenté (@prop) avec sa valeur par défaut. */
const settable = [
  '--cr-accordion-padding',
  '--cr-carousel-indicator-size',
  '--cr-color-picker-area-size',
  '--cr-panel-separator-color',
  '--cr-panel-separator-size',
  '--cr-pagination-height',
  '--cr-palette-option-height',
  '--cr-option-height',
  '--cr-sidebar-background',
  '--cr-sidebar-collapsed-width',
  '--cr-sidebar-width',
  '--cr-topbar-background',
  '--cr-topbar-height',
  '--cr-alert-accent',
  '--cr-alert-background',
  '--cr-alert-border',
  '--cr-alert-padding',
  '--cr-alert-radius',
  '--cr-background-base',
  '--cr-background-color-1',
  '--cr-background-color-2',
  '--cr-background-color-3',
  '--cr-badge-background',
  '--cr-badge-padding',
  '--cr-badge-radius',
  '--cr-button-background',
  '--cr-button-background-hover',
  '--cr-button-border',
  '--cr-button-color',
  '--cr-button-height',
  '--cr-button-icon-size',
  '--cr-button-padding',
  '--cr-button-radius',
  '--cr-card-background',
  '--cr-card-border',
  '--cr-card-padding',
  '--cr-card-radius',
  '--cr-chart-height',
  '--cr-dialog-background',
  '--cr-dialog-padding',
  '--cr-dialog-radius',
  '--cr-drawer-background',
  '--cr-drawer-gap',
  '--cr-drawer-padding',
  '--cr-drawer-radius',
  '--cr-drawer-width',
  '--cr-field-background',
  '--cr-field-border',
  '--cr-field-height',
  '--cr-field-padding',
  '--cr-field-radius',
  '--cr-popup-background',
  '--cr-popup-border',
  '--cr-popup-padding',
  '--cr-popup-radius',
  '--cr-slider-thumb',
  '--cr-table-background',
  '--cr-table-border',
  '--cr-table-head',
  '--cr-table-hover',
  '--cr-table-max-height',
  '--cr-table-radius',
  '--cr-table-row-padding',
  '--cr-theme-toggle-day',
  '--cr-theme-toggle-moon',
  '--cr-theme-toggle-night',
  '--cr-theme-toggle-sun',
  '--cr-tooltip-background',
  '--cr-tooltip-padding',
  '--cr-tooltip-radius',
  '--cr-weather-glass',
  '--cr-weather-tint',
  '--cr-weather-warm',
];

/** Variables du fonctionnement interne (animations, mesures) : jamais présentées comme des réglages. */
const internal = [
  '--cr-accordion-fold',
  '--cr-accordion-height',
  '--cr-avatar-group-spring',
  '--cr-avatar-shift',
  '--cr-badge-from',
  '--cr-date-from',
  '--cr-date-spring',
  '--cr-drawer-from',
  '--cr-field-end',
  '--cr-field-start',
  '--cr-pagination-spring',
  '--cr-palette-spring',
  '--cr-radio-flow',
  '--cr-search-ease',
  '--cr-segmented-from',
  '--cr-segmented-spring',
  '--cr-switch-ease',
  '--cr-theme-toggle-ease',
];

const documented = new Map(components.flatMap((component) => component.styles.map((style) => [style.name, style.docs] as const)));

describe.skipIf(!components.length)('CSS variables in the API reference', () => {
  it('documents every settable variable with its default value', () => {
    const missing = settable.filter((name) => !documented.get(name)?.includes('défaut'));
    expect(missing).toEqual([]);
  });

  it('never presents an internal variable as a setting', () => {
    expect(internal.filter((name) => documented.has(name))).toEqual([]);
  });

  it('documents nothing outside the two lists', () => {
    expect([...documented.keys()].filter((name) => !settable.includes(name))).toEqual([]);
  });
});
