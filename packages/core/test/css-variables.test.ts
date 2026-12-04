import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Produit par le build (sortie docs-json de Stencil) : le test ne s'applique qu'après un build.
const file = join(__dirname, '../../../docs/generated/components.json');
const components: { tag: string; styles: { name: string; docs: string }[] }[] = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).components : [];

/** Réglages des composants : chacun est documenté (@prop) avec sa valeur par défaut. */
const settable = [
  '--cr-alert-accent',
  '--cr-background-base',
  '--cr-background-color-1',
  '--cr-background-color-2',
  '--cr-background-color-3',
  '--cr-button-background',
  '--cr-button-background-hover',
  '--cr-button-border',
  '--cr-button-color',
  '--cr-button-height',
  '--cr-button-icon-size',
  '--cr-chart-height',
  '--cr-drawer-gap',
  '--cr-drawer-width',
  '--cr-field-height',
  '--cr-slider-thumb',
  '--cr-table-head',
  '--cr-table-hover',
  '--cr-table-max-height',
  '--cr-table-row-padding',
  '--cr-theme-toggle-day',
  '--cr-theme-toggle-moon',
  '--cr-theme-toggle-night',
  '--cr-theme-toggle-sun',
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
