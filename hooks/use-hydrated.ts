'use client';

import { useState, useEffect } from 'react';

/**
 * Returns false on the server and during the first client render (hydration),
 * then true on subsequent renders once the client has mounted.
 * Use this to guard any UI that depends on client-only state (e.g. Zustand persist).
 */
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  return hydrated;
}
