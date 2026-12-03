import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const fields = ['Input', 'Textarea', 'Select', 'Checkbox', 'Switch', 'RadioGroup', 'Slider', 'Rating', 'Quantity', 'Otp', 'DatePicker', 'FileUpload', 'TagInput', 'CardInput', 'Search', 'Segmented'];
const common = ['name', 'hint', 'error', 'required', 'disabled', 'readonly', 'size', 'errorAnimation'];

// Les types générés par Stencil (components.d.ts) reflètent ce que la doc et les composants React exposent.
const types = readFileSync(new URL('../src/components.d.ts', import.meta.url), 'utf8');
const propsOf = (name: string) => {
  const body = types.match(new RegExp(`interface Cr${name} \\{([\\s\\S]*?)\\n    \\}`))?.[1] ?? '';
  return [...body.matchAll(/^\s+"(\w+)"\??:/gm)].map((match) => match[1]);
};

describe('common field props', () => {
  it.each(fields)('cr-%s exposes every common prop', (name) => {
    expect(propsOf(name)).toEqual(expect.arrayContaining(common));
  });
});
