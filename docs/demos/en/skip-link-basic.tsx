import { CrSkipLink, CrText } from '@cristal-ui/react';

export default function SkipLinkBasic() {
  return (
    <div>
      <CrText tabIndex={-1}>Click here, then press Tab: the "Skip to content" link shows at the top of the screen.</CrText>
      <CrSkipLink target="contenu-exemple" />
      <div id="contenu-exemple">Main content of the example.</div>
    </div>
  );
}
