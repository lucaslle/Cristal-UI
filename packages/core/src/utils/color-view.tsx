import { h } from '@stencil/core';
import { colorWords } from './color';
import { followPointer } from './drawer-move';
import type { AdvancedMessages } from './i18n-advanced';

interface BoxProps {
  inputRef: (el: HTMLInputElement) => void;
  toggleRef: (el: HTMLButtonElement) => void;
  text: string;
  value: string;
  required: boolean;
  readonly: boolean;
  disabled: boolean;
  open: boolean;
  error: string;
  describedBy?: string;
  m: AdvancedMessages;
  onInput: (event: Event) => void;
  onChange: () => void;
  onToggle: () => void;
}

/** Champ texte de la valeur hexadécimale, et bouton aperçu qui ouvre le panneau. */
export const ColorBox = (p: BoxProps) => (
  <div class="box error-frame">
    <input
      ref={p.inputRef}
      id="control"
      class="control"
      part="control"
      type="text"
      autocomplete="off"
      spellcheck={false}
      value={p.text}
      required={p.required}
      readOnly={p.readonly}
      disabled={p.disabled}
      aria-invalid={p.error ? 'true' : undefined}
      aria-describedby={p.describedBy}
      onInput={p.onInput}
      onChange={p.onChange}
    />
    <button
      ref={p.toggleRef}
      type="button"
      class="toggle"
      part="button"
      aria-label={p.value ? `${p.m.chooseColor}, ${p.m.colorText(colorWords(p.value, p.m), p.value)}` : p.m.chooseColor}
      aria-haspopup="dialog"
      aria-expanded={p.open ? 'true' : 'false'}
      aria-controls="colors"
      disabled={p.disabled || p.readonly}
      onClick={p.onToggle}
    >
      <span class="preview" style={{ background: p.value || 'transparent' }} />
    </button>
  </div>
);

interface PanelProps {
  panelRef: (el: HTMLElement) => void;
  areaRef: (el: HTMLElement) => void;
  hsv: { h: number; s: number; v: number };
  value: string;
  swatches: string[];
  m: AdvancedMessages;
  onClose: () => void;
  onAreaKey: (event: KeyboardEvent) => void;
  onAreaPointer: (event: PointerEvent) => void;
  onHue: (hue: number, commit: boolean) => void;
  onSwatch: (hex: string) => void;
}

/** Panneau non modal : zone de nuances (un curseur à deux axes), barre de teintes native, palette ; Échap ou un focus parti ailleurs le ferme. */
export const ColorPanel = (p: PanelProps) => {
  let panel: HTMLElement;
  const shown = p.value || '#000000';
  const words = colorWords(shown, p.m);
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    p.onClose();
  };
  const onFocusout = (event: FocusEvent) => {
    const next = event.relatedTarget as Node | null;
    // Fermé une fois le focus arrivé ailleurs : fermer pendant focusout le ramènerait au bouton aperçu.
    if (next && !panel.contains(next) && !(panel.getRootNode() as ShadowRoot).host.contains(next)) setTimeout(p.onClose);
  };
  return (
    <div ref={(el) => p.panelRef((panel = el!))} id="colors" class="popup colors" part="panel" popover="manual" role="dialog" aria-label={p.m.chooseColor} onKeyDown={onKeyDown} onFocusout={onFocusout}>
      <div
        ref={p.areaRef}
        class="area"
        part="area"
        role="slider"
        tabindex="0"
        aria-label={p.m.colorArea}
        aria-valuenow={Math.round(p.hsv.s)}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuetext={p.m.areaText(words, Math.round(p.hsv.s), Math.round(p.hsv.v), shown)}
        style={{ '--hue': `${p.hsv.h}`, '--x': `${p.hsv.s}%`, '--y': `${100 - p.hsv.v}%` }}
        onKeyDown={p.onAreaKey}
        onPointerDown={p.onAreaPointer}
      >
        <span class="thumb" />
      </div>
      <input
        class="hue"
        part="hue"
        type="range"
        min="0"
        max="359"
        value={Math.round(p.hsv.h)}
        aria-label={p.m.hue}
        aria-valuetext={words}
        onInput={(event) => p.onHue(Number((event.target as HTMLInputElement).value), false)}
        onChange={(event) => p.onHue(Number((event.target as HTMLInputElement).value), true)}
      />
      {p.swatches.length > 0 && (
        <div class="swatches" role="group" aria-label={p.m.swatches}>
          {p.swatches.map((hex) => (
            <button type="button" class="swatch" part="swatch" style={{ background: hex }} aria-label={p.m.colorText(colorWords(hex, p.m), hex)} aria-pressed={hex === p.value ? 'true' : 'false'} onClick={() => p.onSwatch(hex)} />
          ))}
        </div>
      )}
    </div>
  );
};

const percent = (value: number) => Math.min(Math.max(value, 0), 100);

/** Suit le pointeur dans la zone de nuances depuis un appui : onMove reçoit saturation et luminosité, onEnd part au relâchement. */
export const trackArea = (event: PointerEvent, onMove: (s: number, v: number) => void, onEnd: () => void) => {
  const area = event.currentTarget as HTMLElement;
  const box = area.getBoundingClientRect();
  let [x, y] = [event.clientX, event.clientY];
  const move = () => onMove(percent(((x - box.left) / box.width) * 100), percent(100 - ((y - box.top) / box.height) * 100));
  move();
  area.addEventListener('lostpointercapture', onEnd, { once: true });
  followPointer(area, event, (dx, dy) => {
    [x, y] = [x + dx, y + dy];
    move();
  });
};

/** Contraste affiché ; la région annoncée ne reçoit le texte qu'après une pause dans la saisie. */
export const Contrast = ({ text, announced }: { text: string; announced: string }) => [
  text && (
    <p class="contrast" part="contrast">
      {text}
    </p>
  ),
  <span class="sr-only" aria-live="polite">
    {announced}
  </span>,
];
