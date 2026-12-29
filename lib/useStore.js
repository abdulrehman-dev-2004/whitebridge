'use client';
// React hook that re-renders a component whenever the demo store changes.
import { useSyncExternalStore } from 'react';
import { subscribe, getVersion, getServerVersion } from './store';

export function useStore() {
  return useSyncExternalStore(subscribe, getVersion, getServerVersion);
}
