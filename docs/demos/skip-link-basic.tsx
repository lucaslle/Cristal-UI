import { CrSkipLink, CrText } from '@cristal-ui/react';

export default function SkipLinkBasic() {
  return (
    <div>
      <CrText tabIndex={-1}>Cliquez ici, puis appuyez sur Tab : le lien « Aller au contenu » apparaît en haut de l’écran.</CrText>
      <CrSkipLink target="contenu-exemple" />
      <div id="contenu-exemple">Contenu principal de l’exemple.</div>
    </div>
  );
}
