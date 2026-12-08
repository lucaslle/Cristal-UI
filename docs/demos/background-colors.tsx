import type { CSSProperties } from 'react';
import { CrBackground, CrBox, CrText } from '@cristal-ui/react';

const block: CSSProperties = { padding: '32px 24px 56px', borderRadius: 'var(--cr-radius-l)' };

export default function BackgroundColors() {
  return (
    <CrBox display="grid" columns="260px" gap="lg">
      <div className="cr-theme" style={{ '--cr-color-primary': '#e11d48' } as CSSProperties}>
        <CrBackground variant="aurora" style={block}>
          <strong>Thème rose</strong>
          <CrText>Les couleurs suivent la couleur principale du thème.</CrText>
        </CrBackground>
      </div>
      {/* Fond clair choisi à la main : cr-theme garde le texte du thème clair, même quand la page est sombre. */}
      <CrBackground
        className="cr-theme"
        variant="waves"
        style={
          {
            ...block,
            '--cr-background-base': '#f0fdfa',
            '--cr-background-color-1': '#0284c7',
            '--cr-background-color-2': '#059669',
            '--cr-background-color-3': '#0d9488',
          } as CSSProperties
        }
      >
        <strong>Couleurs choisies</strong>
        <CrText>Les trois couleurs sont données en CSS.</CrText>
      </CrBackground>
    </CrBox>
  );
}
