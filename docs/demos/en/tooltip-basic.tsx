import { CrButton, CrLink, CrTooltip } from '@cristal-ui/react';

export default function TooltipBasic() {
  return (
    <>
      <CrTooltip text="Copies the page address">
        <CrButton variant="outline">Copy link</CrButton>
      </CrTooltip>
      <CrTooltip text="From the delivery date" placement="bottom">
        <CrLink href="#accessibility">30-day returns</CrLink>
      </CrTooltip>
    </>
  );
}
