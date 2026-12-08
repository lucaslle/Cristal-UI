import { CrButton, CrLink, CrTooltip } from '@cristal-ui/react';

export default function TooltipBasic() {
  return (
    <>
      <CrTooltip text="Copie l'adresse de la page">
        <CrButton variant="outline">Copier le lien</CrButton>
      </CrTooltip>
      <CrTooltip text="À compter de la date de livraison" placement="bottom">
        <CrLink href="#accessibilite">Retours sous 30 jours</CrLink>
      </CrTooltip>
    </>
  );
}
