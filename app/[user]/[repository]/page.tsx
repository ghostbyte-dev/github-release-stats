import { connection } from 'next/server';
import { Suspense } from 'react';
import RepositoryDetails from './repositoryDetails';

// The metadata depends on the URL, so it can't be prerendered. This tells Next.js
// that's intentional, while the rest of the page is still prerendered.
// See: https://nextjs.org/docs/messages/blocking-prerender-metadata-runtime
async function DynamicMarker() {
  await connection();
  return null;
}

export default function RepositoryPage() {
  return (
    <>
      <RepositoryDetails />
      <Suspense fallback={null}>
        <DynamicMarker />
      </Suspense>
    </>
  );
}
