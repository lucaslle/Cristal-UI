import { CrButton, CrCard, CrHeading, CrText } from '@cristal-ui/react';

export default function CardBasic() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 'var(--cr-spacing-lg)', width: '100%' }}>
      <CrCard>
        <CrHeading level={3} slot="header">Mechanical keyboard</CrHeading>
        <CrText>Silent switches, white backlight.</CrText>
        <CrButton slot="footer" size="s" variant="outline">
          View product
        </CrButton>
      </CrCard>
      <CrCard>
        <CrText>A card can hold content only, with no header or footer.</CrText>
      </CrCard>
    </div>
  );
}
