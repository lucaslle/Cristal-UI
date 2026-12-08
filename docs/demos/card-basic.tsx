import { CrButton, CrCard, CrHeading, CrText } from '@cristal-ui/react';

export default function CardBasic() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 'var(--cr-spacing-lg)', width: '100%' }}>
      <CrCard>
        <CrHeading level={3} slot="header">Clavier mécanique</CrHeading>
        <CrText>Switches silencieux, rétroéclairage blanc.</CrText>
        <CrButton slot="footer" size="s" variant="outline">
          Voir le produit
        </CrButton>
      </CrCard>
      <CrCard>
        <CrText>Une carte peut ne contenir que du contenu, sans en-tête ni pied.</CrText>
      </CrCard>
    </div>
  );
}
