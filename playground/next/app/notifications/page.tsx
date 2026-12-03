import { Hydrated } from '../hydrated';
import { NotificationsDemo } from '../notifications-demo';

export const metadata = { title: 'Cristal — notifications par code' };

/** Page sans zone de notifications : toast() doit la créer. */
export default function NotificationsPage() {
  return (
    <main>
      <h1>Notifications et confirmation par code</h1>
      <NotificationsDemo />
      <Hydrated />
    </main>
  );
}
