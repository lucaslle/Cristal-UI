'use client';

import { useState } from 'react';
import { CrButton, CrStat } from '@cristal-ui/react';

const SALES = [31, 34, 33, 38, 36, 41, 40, 44, 43, 48];
const row = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 };

/** Chiffres clés (spec 016, US1) : tests stat, data-a11y. */
export function Stats() {
  const [sales, setSales] = useState(48230);
  const [ready, setReady] = useState(false);
  return (
    <section style={{ display: 'grid', gap: 16 }}>
      <div data-testid="stats" style={row}>
        <CrStat data-testid="stat-sales" label="Chiffre d'affaires" value={sales} unit="€" change={12} period="par rapport au mois dernier" values={SALES} />
        <CrStat data-testid="stat-returns" label="Retours" value={37} change={12} period="par rapport au mois dernier" values={SALES} inverse />
        <CrStat data-testid="stat-baskets" label="Paniers" value={1204} change={0} period="par rapport au mois dernier" values={SALES} />
        <CrStat data-testid="stat-visits" label="Visites" value={8410} change={-3.5} period="par rapport au mois dernier" />
      </div>
      <CrButton data-testid="stat-bump" variant="secondary" onClick={() => setSales((value) => value + 1250)}>
        Nouvelle vente
      </CrButton>
      <div style={row}>
        <CrStat data-testid="stat-loading" label="Panier moyen" value={86} unit="€" change={4} period="par rapport au mois dernier" values={SALES} loading={!ready} />
        <CrStat data-testid="stat-error" label="Abonnés" error="Chiffres indisponibles. Rechargez la page." />
        <CrStat data-testid="stat-en" lang="en" label="Revenue" value={48230} unit="€" change={12} period="compared to last month" values={SALES} />
      </div>
      <CrButton data-testid="stat-ready" variant="secondary" onClick={() => setReady(true)}>
        Données arrivées
      </CrButton>
      {/* @ts-expect-error label manquant exprès : la carte doit avertir en console. */}
      <CrStat data-testid="stat-unnamed" value={3} />
      <div data-testid="stat-narrow" style={{ width: 200 }}>
        <CrStat label="Commandes en attente de validation par le service client" value={123456789012} unit="unités vendues" change={150} />
      </div>
    </section>
  );
}
