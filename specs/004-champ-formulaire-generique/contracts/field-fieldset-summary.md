# Contrat : `cr-field`, `cr-fieldset`, `cr-error-summary`

## Usage

```tsx
<form>
  <CrErrorSummary />

  <CrField label="Couleur principale" hint="Utilisée sur la fiche produit." required>
    <input type="color" name="color" />
  </CrField>

  <CrFieldset label="Date de naissance" hint="Jour, mois, année." error={birthError}>
    <CrInput label="Jour" name="day" required />
    <CrInput label="Mois" name="month" required />
    <CrInput label="Année" name="year" required />
  </CrFieldset>

  <CrButton type="submit">Créer le compte</CrButton>
</form>
```

## `cr-field`

| Garantie | Exigence |
|---|---|
| Libellé, aide, erreur et marque obligatoire du contrôle placé à l'intérieur, sous les noms de la spec 001. | FR-001 |
| Nom, description et état invalide reliés au contrôle, sans lien écrit par le développeur. | FR-002 |
| Même aspect, même place et mêmes zones (`label`, `hint`, `error`) que les 16 champs. | FR-003 |
| Validation de Cristal pour un contrôle natif : message dans la langue de la page, envoi bloqué, `error` prioritaire. | FR-004 |
| `required`, `disabled` et `readonly` appliqués au contrôle natif, annoncés pour un contrôle tiers. | FR-005 |
| Un clic sur le libellé met le focus sur le contrôle. | FR-006 |

**Ce que doit accepter un contrôle tiers** : être le premier enfant direct, et prendre le focus. Si c'est un composant à shadow DOM, il doit relayer `aria-labelledby` et `aria-describedby`, ou déléguer le focus avec un rôle sur son hôte.

## `cr-fieldset`

| Garantie | Exigence |
|---|---|
| Groupe nommé par son titre, annoncé à l'entrée. | FR-007 |
| Aide, erreur commune et marque obligatoire sous le titre, avec l'aspect des champs, et annoncées. | FR-008 |
| `disabled` désactive tous les champs contenus (Cristal, natifs, habillés), qui ne sont pas envoyés. Il n'enlève jamais un `disabled` posé par la page. | FR-009 |

## `cr-error-summary`

| Garantie | Exigence |
|---|---|
| Masqué tant qu'il n'y a rien à récapituler. | FR-010 |
| À chaque envoi refusé : liste tous les invalides et les groupes en erreur, dans l'ordre du formulaire, puis prend le focus. | FR-011 |
| Titre avec le nombre d'erreurs, accordé, en français ou en anglais. | FR-012 |
| Liens « libellé : message » qui font défiler jusqu'au champ et lui donnent le focus. | FR-013 |
| `show()` présente les erreurs posées par le code, avec le même focus. | FR-014 |
| Disparaît quand l'envoi aboutit ou au `reset`. Ne change qu'à un nouvel envoi ou un nouveau `show()`. | FR-015 |
| Sans récapitulatif dans le formulaire, focus sur le premier champ en erreur, comme aujourd'hui. | FR-016 |

## Ajouts sans rupture

- `validity` et `validationMessage` en lecture sur les 16 champs.
- `handleInvalid` laisse le focus au récapitulatif s'il y en a un.
