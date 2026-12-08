import { CrBox, CrLoader, CrText } from '@cristal-ui/react';

export default function LoadingLoader() {
  return (
    <CrBox display="flex" gap="2xl" align="end">
      <CrLoader />
      <CrText size="l">
        <CrBox display="flex" gap="2xl" align="end">
          <CrLoader variant="bounce" label="Loading messages…" />
          <CrLoader variant="search" label="Searching…" />
        </CrBox>
      </CrText>
    </CrBox>
  );
}
