'use client';

import { CrFieldset, CrInput } from '@cristal-ui/react';

export default function FieldsetBasic() {
  return (
    <CrFieldset label="Date de naissance" hint="En chiffres, par exemple 14 07 1990." error="La date de naissance est incomplète." required>
      <CrInput label="Jour" name="day" value="14" />
      <CrInput label="Mois" name="month" value="07" />
      <CrInput label="Année" name="year" />
    </CrFieldset>
  );
}
