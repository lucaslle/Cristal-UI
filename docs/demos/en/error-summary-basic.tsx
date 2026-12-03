'use client';

import { CrButton, CrCheckbox, CrErrorSummary, CrInput } from '@cristal-ui/react';

export default function ErrorSummaryBasic() {
  return (
    <form onSubmit={(event) => event.preventDefault()} style={{ display: 'grid', gap: 16 }}>
      <CrErrorSummary />
      <CrInput label="Name" name="name" required />
      <CrInput label="Email address" name="email" type="email" required />
      <CrCheckbox label="I accept the terms" name="terms" required />
      <CrButton type="submit">Create the account</CrButton>
    </form>
  );
}
