'use client';

import { useEffect, useState } from 'react';
import { CrButton, CrDialog, ask, toast, type ToastHandle, type ToastOptions } from '@cristal-ui/react';

declare global {
  interface Window {
    toasts: ToastHandle[];
    answers: boolean[];
    cristalAsk: typeof ask;
    cristalToast: typeof keep;
  }
}

/** Garde chaque poignée pour que les tests lisent la raison de fermeture. */
const keep = (options: ToastOptions) => {
  const handle = toast(options);
  (window.toasts ??= []).push(handle);
  return handle;
};

/** Notifications et confirmation appelées depuis le code, sans zone ni état dans la page. */
export function NotificationsDemo() {
  const [answer, setAnswer] = useState('');
  const [undone, setUndone] = useState(0);
  const [modal, setModal] = useState(false);
  const [sending, setSending] = useState<ToastHandle>();
  // Les tests appellent ask() et toast() directement, comme le ferait un raccourci clavier ou un service.
  useEffect(() => void ((window.cristalAsk = ask), (window.cristalToast = keep)), []);

  const confirm = async () => {
    const yes = await ask({ question: 'Vider le panier ?', description: 'Les 3 articles seront retirés.', confirmLabel: 'Vider' });
    (window.answers ??= []).push(yes);
    setAnswer(yes ? 'oui' : 'non');
  };

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--cr-spacing-sm)' }}>
      <CrButton data-testid="toast-success" onClick={() => keep({ heading: 'Article ajouté au panier', variant: 'success' })}>Réussite</CrButton>
      <CrButton data-testid="toast-info" onClick={() => keep({ message: 'Nouvelle version disponible.' })}>Information</CrButton>
      <CrButton data-testid="toast-warning" onClick={() => keep({ heading: 'Stock faible', message: 'Plus que 2 articles.', variant: 'warning' })}>Avertissement</CrButton>
      <CrButton data-testid="toast-danger" onClick={() => keep({ heading: 'Paiement refusé', message: 'Essayez une autre carte.', variant: 'danger' })}>Erreur</CrButton>
      <CrButton data-testid="toast-five" onClick={() => [1, 2, 3, 4, 5].forEach((n) => keep({ heading: `Notification ${n}`, duration: 0 }))}>Cinq d'un coup</CrButton>
      <CrButton data-testid="toast-trap" onClick={() => keep({ message: '<img src=x onerror="window.pwned=1">', duration: 0 })}>Message piège</CrButton>
      <CrButton
        data-testid="toast-action"
        onClick={() => keep({ heading: 'Adresse supprimée', variant: 'success', action: { label: 'Annuler', onAction: () => setUndone((n) => n + 1) } })}
      >
        Avec action
      </CrButton>
      <output data-testid="undone">{undone}</output>
      <CrButton data-testid="toast-sending" onClick={() => setSending(keep({ message: 'Envoi en cours…', duration: 0 }))}>Envoi</CrButton>
      <CrButton data-testid="toast-close" variant="secondary" onClick={() => sending?.close()}>Fermer par le code</CrButton>
      <CrButton data-testid="ask" onClick={confirm}>Vider le panier</CrButton>
      <output data-testid="answer">{answer}</output>
      <CrButton data-testid="modal-open" variant="secondary" onClick={() => setModal(true)}>Modale puis notification</CrButton>
      <CrDialog label="Commande" open={modal} onCrClose={() => setModal(false)}>
        <p>Une notification arrive pendant que la modale est ouverte.</p>
        <CrButton data-testid="toast-in-modal" onClick={() => keep({ heading: 'Commande enregistrée', variant: 'success', duration: 0 })}>Notifier</CrButton>
      </CrDialog>
    </div>
  );
}
