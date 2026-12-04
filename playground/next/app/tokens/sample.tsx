'use client';

import {
  CrAlert,
  CrBadge,
  CrButton,
  CrCard,
  CrCardInput,
  CrCheckbox,
  CrDatePicker,
  CrDialog,
  CrDrawer,
  CrFileUpload,
  CrIconButton,
  CrInput,
  CrMenu,
  CrOtp,
  CrPopover,
  CrQuantity,
  CrRadioGroup,
  CrRating,
  CrSearch,
  CrSegmented,
  CrSelect,
  CrSlider,
  CrSwitch,
  CrTable,
  CrTagInput,
  CrTextarea,
  CrTooltip,
} from '@cristal-ui/react';

/** Un exemplaire de chacun des 27 composants qui exposent fond, bordure, rayon et marge intérieure. */
export function Sample({ id }: { id: string }) {
  return (
    <div data-testid={id} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16, padding: 16 }}>
      <CrInput label="Ville" />
      <CrTextarea label="Message" />
      <CrSelect label="Pays">
        <option value="fr">France</option>
      </CrSelect>
      <CrSearch label="Rechercher" />
      <CrCheckbox label="Case" />
      <CrSwitch label="Interrupteur" />
      <CrRadioGroup label="Livraison" value="a">
        <option value="a">Standard</option>
      </CrRadioGroup>
      <CrSegmented label="Période" value="j">
        <option value="j">Jour</option>
        <option value="s">Semaine</option>
      </CrSegmented>
      <CrSlider label="Volume" value={40} />
      <CrRating label="Avis" value={3} />
      <CrQuantity label="Quantité" value={2} />
      <CrOtp label="Code" />
      <CrDatePicker label="Date" />
      <CrFileUpload label="Fichiers" />
      <CrTagInput label="Étiquettes" />
      <CrCardInput label="Carte bancaire" />
      <CrButton>Bouton</CrButton>
      <CrIconButton label="Réglages">⚙</CrIconButton>
      <CrCard>Carte</CrCard>
      <CrDialog label="Modale">Contenu</CrDialog>
      <CrDrawer label="Tiroir">Contenu</CrDrawer>
      <CrMenu label="Actions">
        <option value="a">Modifier</option>
      </CrMenu>
      <CrPopover label="Partager">Lien</CrPopover>
      <CrTooltip text="Aide">
        <span>Infobulle</span>
      </CrTooltip>
      <CrAlert>Alerte</CrAlert>
      <CrBadge>Pastille</CrBadge>
      <CrTable label="Commandes" columns={[{ key: 'a', label: 'Produit' }]} rows={[{ a: 'Lampe' }]} />
    </div>
  );
}
