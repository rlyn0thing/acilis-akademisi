import { useSyncExternalStore } from 'react';

/** Basit hash yönlendirici: #sayfa--parametre1--parametre2 */
const subscribe = (l: () => void) => { window.addEventListener('hashchange', l); return () => window.removeEventListener('hashchange', l); };
export function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  const [page = '', ...params] = hash.replace(/^#/, '').split('--');
  return { page: page || 'ana', params };
}
export const href = (...parts: string[]) => `#${parts.join('--')}`;
export const go = (...parts: string[]) => { window.location.hash = href(...parts); };
