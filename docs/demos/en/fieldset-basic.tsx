'use client';

import { CrFieldset, CrInput } from '@cristal-ui/react';

export default function FieldsetBasic() {
  return (
    <CrFieldset label="Date of birth" hint="In numbers, for example 14 07 1990." error="The date of birth is incomplete." required>
      <CrInput label="Day" name="day" value="14" />
      <CrInput label="Month" name="month" value="07" />
      <CrInput label="Year" name="year" />
    </CrFieldset>
  );
}
