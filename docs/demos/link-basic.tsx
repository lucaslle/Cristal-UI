'use client';

import { CrLink, CrText } from '@cristal-ui/react';

export default function LinkBasic() {
  return (
    <CrText>
      Lisez <CrLink href="#conditions">les conditions de vente</CrLink> avant de commander, ou{' '}
      <CrLink href="https://developer.mozilla.org/fr/" external>
        la documentation MDN
      </CrLink>{' '}
      pour aller plus loin.
    </CrText>
  );
}
