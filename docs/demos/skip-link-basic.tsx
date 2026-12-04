import { CrSkipLink } from '@cristal-ui/react';

export default function SkipLinkBasic() {
  return (
    <div>
      <p tabIndex={-1}>Cliquez ici, puis appuyez sur Tab : le lien « Aller au contenu » apparaît en haut de l’écran.</p>
      <CrSkipLink target="contenu-exemple" />
      <div id="contenu-exemple">Contenu principal de l’exemple.</div>
    </div>
  );
}
