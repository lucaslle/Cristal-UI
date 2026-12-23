/**
 * États stylables (`:state(nom)`) de chaque composant, pour la référence d'API. Une seule liste, par famille :
 * les commentaires des composants n'ont pas la place de les porter, et les 19 champs partagent les mêmes.
 */
type State = { name: string; docs: string };

const fieldStates: State[] = [
  { name: 'invalid', docs: "Le champ n'est pas valide : erreur posée par le code, ou contrainte non respectée." },
  { name: 'user-invalid', docs: "Invalide après une interaction : modification validée, sortie du champ modifié, ou envoi refusé. Retiré au reset." },
  { name: 'required', docs: 'Saisie obligatoire.' },
  { name: 'disabled', docs: 'Désactivé, par sa propriété ou par son groupe.' },
  { name: 'readonly', docs: 'En lecture seule (jamais invalide).' },
  { name: 'empty', docs: 'Sans valeur : rien de saisi, coché, choisi ni déposé.' },
];
const open: State = { name: 'open', docs: 'Le panneau est ouvert, par la personne ou par le code.' };
const fields = ['cr-input', 'cr-textarea', 'cr-select', 'cr-search', 'cr-checkbox', 'cr-switch', 'cr-radio-group', 'cr-segmented', 'cr-slider', 'cr-rating', 'cr-quantity', 'cr-otp', 'cr-date-picker', 'cr-date-range', 'cr-time-picker', 'cr-date-time', 'cr-file-upload', 'cr-tag-input', 'cr-card-input'];

const own: Record<string, State[]> = {
  'cr-checkbox': [
    { name: 'checked', docs: 'Cochée.' },
    { name: 'indeterminate', docs: 'Indéterminée (jamais cochée en même temps).' },
  ],
  'cr-switch': [{ name: 'checked', docs: 'Activé.' }],
  'cr-select': [open],
  'cr-date-picker': [open],
  'cr-date-range': [open],
  'cr-time-picker': [open],
  'cr-date-time': [open],
  'cr-menu': [open],
  'cr-popover': [open],
  'cr-hover-card': [open],
  'cr-dialog': [open],
  'cr-drawer': [open],
  'cr-command-palette': [open],
  'cr-accordion-item': [open],
  'cr-button': [
    { name: 'disabled', docs: 'Désactivé.' },
    { name: 'loading', docs: 'En chargement.' },
  ],
  'cr-icon-button': [
    { name: 'disabled', docs: 'Désactivé.' },
    { name: 'loading', docs: 'En chargement.' },
    { name: 'pressed', docs: 'Enfoncé (bouton à bascule).' },
  ],
  'cr-file-upload': [{ name: 'drag-over', docs: 'Un fichier est glissé au-dessus de la zone.' }],
  'cr-grid-layout': [{ name: 'dragging', docs: 'Un élément est en cours de déplacement ou de redimensionnement.' }],
};

export const statesOf = (tag: string): State[] => [...(fields.includes(tag) ? fieldStates : []), ...(own[tag] ?? [])];
