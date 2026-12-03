export type ToastVariant = 'info' | 'success' | 'warning' | 'danger';
export type ToastCloseReason = 'timeout' | 'dismiss' | 'action' | 'code';

export interface ToastOptions {
  /** Titre, en gras. Le titre ou le message est obligatoire. */
  heading?: string;
  /** Message, toujours affiché comme du texte. */
  message?: string;
  /** info (par défaut), success, warning ou danger (annoncée aussitôt). */
  variant?: ToastVariant;
  /** Durée d'affichage en millisecondes ; 0 : reste jusqu'à sa fermeture. */
  duration?: number;
  /** Un bouton d'action : son libellé et ce qu'il fait. La notification se ferme ensuite. */
  action?: { label: string; onAction: () => void };
}

/** Au plus trois notifications visibles : au-delà, elles couvriraient l'écran d'un téléphone. */
export const MAX_VISIBLE = 3;

/** 5 s, sauf une erreur ou une notification avec action, qui restent jusqu'à leur fermeture (WCAG 2.2.1). */
export const defaultDuration = ({ variant, duration, action }: ToastOptions) => duration ?? (variant === 'danger' || action ? 0 : 5000);

/** Les plus anciennes en attente entrent tant qu'il reste de la place ; les autres attendent, dans l'ordre des appels. */
export const admit = <T>(visible: number, waiting: T[], max = MAX_VISIBLE) => {
  const room = Math.max(0, max - visible);
  return { enter: waiting.slice(0, room), wait: waiting.slice(room) };
};
