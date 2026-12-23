import { MixedInCtor, Prop, State } from '@stencil/core';
import { goTo, openAt, stepMonth, type CalendarView } from './calendar-state';
import { type DayTest, dateForKey, today, unavailableDays } from './date';
import { calendarPopup } from './date-field';
import { t } from './i18n';
import { placeBelowOrAbove } from './listbox';
import type { Popup } from './popup';

interface CalendarHost {
  el: HTMLElement;
  bounds: () => readonly [Date | undefined, Date | undefined];
  pick: (day: Date) => void;
}

/** Place de deux mois et de leurs marges ; en dessous, un seul. Une requête média ne lit pas les variables CSS. */
const TWO_MONTHS = '(min-width: 660px)';

/** Ce que le champ déclare lui-même. */
const host = (field: unknown) => field as CalendarHost;

/** Calendrier des champs de date : ouverture, déplacements et focus, déclarés une seule fois : `Mixin(fieldProps, calendarField)`. */
export const calendarField = <B extends MixedInCtor>(Base: B) => {
  class CalendarField extends Base {
    /**
     * Jours indisponibles, séparés par des espaces : jours de la semaine en anglais (monday à sunday) et dates ISO AAAA-MM-JJ,
     * par exemple « saturday sunday 2026-12-25 ». Barrés dans le calendrier, refusés à la saisie.
     */
    @Prop() unavailable?: string;
    /** Nombre de mois affichés côte à côte dans le calendrier : 1 ou 2 ; toujours un seul sur un écran étroit. */
    @Prop() months: 1 | 2 = 1;

    @State() open = false;
    @State() calendar = openAt(today(), {});
    /** L'écran a la place de deux mois. */
    @State() wide = false;

    toggle?: HTMLButtonElement;
    panel?: HTMLElement;
    popup?: Popup;
    /** Le prochain rendu met le focus sur le jour du calendrier. */
    focusDay = false;
    media?: MediaQueryList;
    resized = false;

    calendarView = (): CalendarView => {
      const [min, max] = host(this).bounds();
      return { min, max, months: this.months === 2 && this.wide ? 2 : 1 };
    };

    /** Jours que la personne ne peut pas choisir ; un champ peut en ajouter. */
    unavailableTest(): DayTest {
      return unavailableDays(this.unavailable);
    }

    /** À appeler au premier rendu : la fenêtre du calendrier, ancrée au champ. */
    createCalendar(onClosed?: () => void) {
      this.popup = calendarPopup(host(this).el, this.panel!, this.toggle, () => {
        this.open = false;
        this.media!.onchange = null;
        onClosed?.();
      });
    }

    destroyCalendar() {
      this.popup?.destroy();
      if (this.media) this.media.onchange = null;
    }

    /** L'écran s'élargit ou se resserre, calendrier ouvert : un ou deux mois, le même jour garde le focus. */
    onResize = () => {
      this.wide = this.media!.matches;
      this.calendar = { ...goTo(this.calendar, this.calendar.focused, this.calendarView()), direction: undefined };
      this.focusDay = this.resized = true;
    };

    /** Bouton du calendrier : ferme, ou ouvre sur la date donnée, sinon sur aujourd'hui. */
    toggleCalendar(date?: Date) {
      if (this.popup?.isOpen()) return void this.popup.close();
      this.media ??= window.matchMedia(TWO_MONTHS);
      this.media.onchange = this.onResize;
      this.wide = this.media.matches;
      this.calendar = openAt(date ?? today(), this.calendarView());
      this.open = true;
    }

    /** À appeler après chaque rendu : ouvre la fenêtre et pose le focus une fois les jours à jour. */
    calendarRendered() {
      if (this.open && !this.popup?.isOpen()) {
        delete this.panel!.dataset.picked;
        this.popup?.open();
        this.focusDay = true;
      }
      // Le nombre de mois a changé la taille de la fenêtre après son placement.
      if (this.resized) placeBelowOrAbove(this.panel!, host(this).el.shadowRoot!.querySelector('.box')!);
      this.resized = false;
      if (this.focusDay) this.panel?.querySelector<HTMLElement>('.day[tabindex="0"]')?.focus();
      this.focusDay = false;
    }

    onMonth = (step: 1 | -1) => (this.calendar = stepMonth(this.calendar, step, this.calendarView()));

    onGridKeyDown = (event: KeyboardEvent) => {
      const { el, pick } = host(this);
      const { focused } = this.calendar;
      // Entrée et Espace choisissent le jour focalisé de l'état, même si le rendu qui déplace le focus n'a pas encore eu lieu.
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (!this.unavailableTest()(focused)) pick(focused);
        return;
      }
      const target = dateForKey(event.key, focused, event.shiftKey, t(el).firstDay, el);
      if (!target) return;
      event.preventDefault();
      this.calendar = goTo(this.calendar, target, this.calendarView());
      this.focusDay = true;
    };
  }
  return CalendarField;
};
