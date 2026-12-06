import { useEffect, useState } from 'react';
import { href, useRoute } from './lib/router';
import { currentUser, logout, useRegistry } from './lib/users';
import { levelOf } from './lib/game';
import { play, unlockAudio } from './lib/sound';
import { isTyping } from './lib/keys';
import { Avatar } from './components/Avatar';
import { ShortcutHelp, Toasts } from './components/Overlays';
import { Welcome } from './pages/Welcome';
import { Settings } from './pages/Settings';
import { Achievements } from './pages/Achievements';
import { dueCards, streak, useStore } from './lib/store';
import { Home } from './pages/Home';
import { Library } from './pages/Library';
import { OpeningPage } from './pages/OpeningPage';
import { Learn } from './pages/Learn';
import { Daily, Review, Test } from './pages/Training';
import { ProgressPage } from './pages/ProgressPage';
import { Analysis } from './pages/Analysis';
import { EcoExplorer } from './pages/EcoExplorer';

const NAV = [
  { id: 'ana', label: 'Ana sayfa', icon: '⌂' },
  { id: 'acilislar', label: 'Açılış kütüphanesi', icon: '▤' },
  { id: 'eco', label: 'ECO keşfi', icon: '⌕' },
  { id: 'gunluk', label: 'Günlük antrenman', icon: '◉' },
  { id: 'test', label: 'Hamle testi', icon: '✓' },
  { id: 'tekrar', label: 'Tekrar', icon: '↻' },
  { id: 'tahta', label: 'Analiz tahtası', icon: '♟' },
  { id: 'ilerleme', label: 'İlerleme', icon: '▥' },
  { id: 'basarilar', label: 'Başarılar', icon: '✦' },
] as const;

function Sidebar({ active, due, user, onNavigate }: { active: string; due: number; user: NonNullable<ReturnType<typeof currentUser>>; onNavigate?: () => void }) {
  const state = useStore();
  return (
    <aside className="flex h-full flex-col border-r border-line bg-card px-4 py-5" aria-label="Yan menü">
      <a href={href('ana')} onClick={onNavigate} className="mb-8 flex items-center gap-3 px-2 font-display text-lg font-bold">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-2xl text-ink" aria-hidden>♞</span>
        <span className="leading-tight">Açılış<br />Akademisi</span>
      </a>
      <p className="label mb-2 px-3">ÇALIŞMA ALANI</p>
      <nav className="flex flex-col gap-1" aria-label="Ana menü">
        {NAV.map(({ id, label, icon }) => (
          <a key={id} href={href(id)} onClick={onNavigate} aria-current={active === id ? 'page' : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${active === id ? 'bg-accent/15 text-accent' : 'text-muted hover:bg-text/5 hover:text-text'}`}>
            <span className="grid w-5 place-items-center text-base" aria-hidden>{icon}</span>
            <span className="flex-1">{label}</span>
            {id === 'tekrar' && due > 0 && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-ink">{due}</span>}
          </a>
        ))}
      </nav>
      <div className="mt-auto rounded-2xl border border-line bg-bg p-3">
        <p className="label">BUGÜNKÜ SERİ</p>
        <p className="mt-1 font-display text-xl font-bold">🔥 {streak(state)} gün</p>
        <p className="text-xs text-muted">Sv {levelOf(state.xp)} · {state.xp} XP</p>
      </div>
      <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
        <Avatar value={user.avatar} className="h-9 w-9 text-xl" />
        <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{user.name}</p><a className="text-xs text-muted hover:text-accent" href={href('ayarlar')} onClick={onNavigate}>Ayarlar</a></div>
        <button className="btn px-2 py-1.5" onClick={logout} aria-label="Kullanıcı değiştir" title="Kullanıcı değiştir">⇄</button>
      </div>
    </aside>
  );
}

export function App() {
  const registry = useRegistry();
  const user = currentUser(registry);
  const [help, setHelp] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { page, params } = useRoute();
  const state = useStore();
  const due = dueCards(state).length;
  const active = page === 'acilis' || page === 'ogren' ? 'acilislar' : page === 'gunluk' ? 'gunluk' : page;
  useEffect(() => { window.scrollTo(0, 0); setMobileOpen(false); }, [page, params.join()]);
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest('button, a, input[type="checkbox"]');
      if (el && !el.closest('[data-testid="board"], [data-nosound]')) play('ui', 15);
    };
    const key = (e: KeyboardEvent) => { unlockAudio(); if (e.key === '?' && !isTyping(e.target)) setHelp(true); };
    window.addEventListener('pointerdown', unlockAudio, true);
    window.addEventListener('keydown', key);
    window.addEventListener('click', click, true);
    return () => {
      window.removeEventListener('pointerdown', unlockAudio, true);
      window.removeEventListener('keydown', key);
      window.removeEventListener('click', click, true);
    };
  }, []);

  if (!user) return <Welcome />;

  return (
    <div className="min-h-screen">
      <div className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block"><Sidebar active={active} due={due} user={user} /></div>
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-bg/95 px-4 backdrop-blur lg:hidden">
        <a href={href('ana')} className="flex items-center gap-2 font-display font-bold"><span className="grid h-9 w-9 place-items-center rounded-lg bg-accent text-xl text-ink">♞</span>Açılış Akademisi</a>
        <div className="flex gap-2"><button className="btn px-2.5" onClick={() => setHelp(true)} aria-label="Klavye kısayolları">⌨</button><button className="btn px-3" onClick={() => setMobileOpen(!mobileOpen)} aria-expanded={mobileOpen} aria-label="Menüyü aç/kapat">☰</button></div>
      </header>
      {mobileOpen && <div className="fixed inset-0 z-40 lg:hidden"><button className="absolute inset-0 bg-black/60" aria-label="Menüyü kapat" onClick={() => setMobileOpen(false)} /><div className="absolute inset-y-0 left-0 w-72 max-w-[85vw]"><Sidebar active={active} due={due} user={user} onNavigate={() => setMobileOpen(false)} /></div></div>}
      <main className="fade mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:ml-64 lg:px-8" key={`${user.id}-${page}-${params.join('-')}`}>
        {page === 'acilislar' ? <Library />
          : page === 'eco' ? <EcoExplorer />
          : page === 'acilis' ? <OpeningPage id={params[0]} />
          : page === 'ogren' ? <Learn openingId={params[0]} lineId={params[1]} />
          : page === 'test' ? <Test />
          : page === 'tekrar' ? <Review />
          : page === 'gunluk' ? <Daily />
          : page === 'tahta' ? <Analysis />
          : page === 'ilerleme' ? <ProgressPage />
          : page === 'basarilar' ? <Achievements />
          : page === 'ayarlar' ? <Settings />
          : <Home />}
      </main>
      <Toasts />
      {help && <ShortcutHelp onClose={() => setHelp(false)} />}
    </div>
  );
}
