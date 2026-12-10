'use client';

import { useState } from 'react';
import { CrButton, CrStat } from '@cristal-ui/react';

const SALES = [31, 34, 33, 38, 36, 41, 40, 44, 43, 48];

export default function StatDashboard() {
  const [loading, setLoading] = useState(true);
  return (
    <div style={{ display: 'grid', gap: 'var(--cr-spacing-lg)', width: '100%' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--cr-spacing-lg)' }}>
        <CrStat label="Chiffre d'affaires" value={48230} unit="€" change={12} period="par rapport au mois dernier" values={SALES} />
        <CrStat label="Retours" value={37} change={8} period="par rapport au mois dernier" values={[12, 18, 15, 22, 25, 31, 37]} inverse />
        <CrStat label="Panier moyen" value={86} unit="€" change={0} period="par rapport au mois dernier" values={SALES} loading={loading} />
      </div>
      <CrButton variant="secondary" onClick={() => setLoading((value) => !value)}>
        {loading ? 'Charger les données' : 'Revenir au chargement'}
      </CrButton>
    </div>
  );
}
