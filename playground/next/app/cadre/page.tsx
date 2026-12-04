import { Suspense } from 'react';
import { Frame } from './frame';

type Params = Promise<{ page?: string; replie?: string }>;

/** Cadre d'application (spec 005) : ?page= choisit la page courante, ?replie=1 replie la barre latérale dès le rendu serveur. */
export default function FramePage({ searchParams }: { searchParams: Params }) {
  return (
    <Suspense>
      <Current params={searchParams} />
    </Suspense>
  );
}

async function Current({ params }: { params: Params }) {
  const { page = 'tableau', replie } = await params;
  return <Frame page={page} collapsed={replie === '1'} />;
}
