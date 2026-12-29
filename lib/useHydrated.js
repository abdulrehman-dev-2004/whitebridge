'use client';
import { useEffect, useState } from 'react';

/** True only after client hydration — use to gate localStorage-backed UI and avoid hydration mismatches. */
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => { setHydrated(true); }, []);
  return hydrated;
}
