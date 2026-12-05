/** Yerel profil sistemi. Gerçek kimlik doğrulama DEĞİLDİR: parola yoktur, veriler bu tarayıcıdadır. */
import { useSyncExternalStore } from 'react';
import { activate, dataKey, LEGACY_KEY } from './store';

export interface User { id: string; name: string; avatar: string; createdAt: number }
export interface Registry { users: User[]; current: string | null }

const KEY = 'acilis-akademisi-users';
export const AVATARS = ['♔', '♕', '♖', '♗', '♘', '♙', '★', '⚡'];

function read(): Registry {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* depolama kapalı */ }
  return { users: [], current: null };
}

let registry = read();
const listeners = new Set<() => void>();
function commit(next: Registry) {
  registry = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* oturum yalnızca bellekte */ }
  listeners.forEach((l) => l());
}
export const useRegistry = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => registry);
export const currentUser = (r: Registry) => r.users.find((u) => u.id === r.current) ?? null;

const norm = (s: string) => s.trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr');
export const findUser = (name: string) => registry.users.find((u) => norm(u.name) === norm(name));

export function nameError(name: string, exceptId?: string): string | null {
  const n = name.trim();
  if (n.length < 2 || n.length > 20) return 'Kullanıcı adı 2–20 karakter olmalı.';
  const other = findUser(n);
  if (other && other.id !== exceptId) return 'Bu kullanıcı adı zaten var. Giriş yapmayı dene.';
  return null;
}

export function login(id: string) {
  activate(id);
  commit({ ...registry, current: id });
}
export function logout() {
  activate(null);
  commit({ ...registry, current: null });
}
export function createUser(name: string, avatar: string) {
  const id = `u${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  // Profil sistemi öncesindeki ilerleme ilk profile aktarılır
  try {
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy && !registry.users.length) { localStorage.setItem(dataKey(id), legacy); localStorage.removeItem(LEGACY_KEY); }
  } catch { /* yoksay */ }
  commit({ ...registry, users: [...registry.users, { id, name: name.trim(), avatar, createdAt: Date.now() }] });
  login(id);
}
export const updateUser = (id: string, patch: Partial<Pick<User, 'name' | 'avatar'>>) =>
  commit({ ...registry, users: registry.users.map((u) => (u.id === id ? { ...u, ...patch } : u)) });
export function deleteUser(id: string) {
  if (registry.current === id) activate(null);
  try { localStorage.removeItem(dataKey(id)); } catch { /* yoksay */ }
  commit({ users: registry.users.filter((u) => u.id !== id), current: registry.current === id ? null : registry.current });
}

/** Yüklenen fotoğrafı kare kırpıp küçültür (depolama kotasını korumak için) */
export async function resizePhoto(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  canvas.getContext('2d')!.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 128, 128);
  return canvas.toDataURL('image/jpeg', 0.85);
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    const next = read();
    if (next.current !== registry.current) activate(next.current);
    registry = next;
    listeners.forEach((l) => l());
  });
}
activate(currentUser(registry)?.id ?? null);
