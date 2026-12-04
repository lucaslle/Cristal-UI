import { describe, expect, it } from 'vitest';
import { inlineIcons } from '../scripts/inline-icons';

const transform = (code: string, id = '/src/components/cr-a/cr-a.tsx') => inlineIcons().transform(code, id)?.code;

describe('inlineIcons', () => {
  it('writes the joined path in place of iconX.join(""), and drops the import', () => {
    const out = transform(`import { h } from '@stencil/core';\nimport { iconClose } from '../../icons/paths';\nconst a = <path d={iconClose.join('')} />;`);
    expect(out).toBe(`import { h } from '@stencil/core';\n\nconst a = <path d={"M6 6l12 12M18 6L6 18"} />;`);
  });

  it('writes the array for any other use, with an import on several lines', () => {
    const out = transform(`import {\n  iconCheck,\n  iconClose,\n} from '../icons/paths';\nconst a = iconCheck.map(f);\nconst b = iconClose.join('');`);
    expect(out).toBe(`\nconst a = ["M5 12l5 5 9-10"].map(f);\nconst b = "M6 6l12 12M18 6L6 18";`);
  });

  it('leaves the icon set itself and modules without the import alone', () => {
    expect(transform(`import { iconClose } from './paths';`, '/src/icons/define.ts')).toBeUndefined();
    expect(transform(`const iconClose = 1;`)).toBeUndefined();
  });
});
