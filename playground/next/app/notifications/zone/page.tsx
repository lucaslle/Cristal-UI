import { CrAlert, CrToaster } from '@cristal-ui/react';
import { Hydrated } from '../../hydrated';
import { NotificationsDemo } from '../../notifications-demo';

export const metadata = { title: 'Cristal — zone posée à la main' };

/** La page pose déjà une zone avec un bandeau : toast() doit s'en servir. */
export default function ZonePage() {
  return (
    <main>
      <h1>Zone de notifications posée par la page</h1>
      <NotificationsDemo />
      <CrToaster data-testid="page-toaster">
        <CrAlert heading="Bienvenue" duration={0}>
          Bandeau posé par la page.
        </CrAlert>
      </CrToaster>
      <Hydrated />
    </main>
  );
}
