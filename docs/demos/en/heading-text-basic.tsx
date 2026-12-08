'use client';

import { CrHeading, CrText } from '@cristal-ui/react';

export default function HeadingTextBasic() {
  return (
    <div>
      <CrHeading level={2}>Your order</CrHeading>
      <CrText>Three items, delivered within 48 hours to the billing address.</CrText>
      <CrHeading level={3} size={5}>
        Payment
      </CrHeading>
      <CrText>Card ending in 4242.</CrText>
      <CrText size="s" muted>
        The amount is charged on shipping.
      </CrText>
    </div>
  );
}
