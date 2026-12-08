'use client';

import { CrLink, CrText } from '@cristal-ui/react';

export default function LinkBasic() {
  return (
    <CrText>
      Read <CrLink href="#terms">the terms of sale</CrLink> before ordering, or{' '}
      <CrLink href="https://developer.mozilla.org/en-US/" external>
        the MDN documentation
      </CrLink>{' '}
      to go further.
    </CrText>
  );
}
