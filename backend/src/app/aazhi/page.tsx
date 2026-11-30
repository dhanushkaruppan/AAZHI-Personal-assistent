'use client';

import { useEffect } from 'react';

/** Preserve the hash when redirecting /aazhi -> the static app entry. */
export default function AazhiRoot() {
  useEffect(() => {
    const hash = window.location.hash || '';
    window.location.replace('/aazhi/index.html' + hash);
  }, []);
  return (
    <main style={{ fontFamily: 'Inter, sans-serif', padding: 40 }}>
      Loading AAZHI…
    </main>
  );
}
