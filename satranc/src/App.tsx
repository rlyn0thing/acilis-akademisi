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

const NAV = [
  ['ana', 'Ana Sayfa'], ['acilislar', 'Açılışlar'], ['test', 'Test'],
  ['tekrar', 'Tekrar'], ['tahta', 'Tahta'], ['ilerleme', 'İlerleme'], ['basarilar', 'Başarılar'],
] as const;

export function App() {
  const registry = useRegistry();
  const user = currentUser(registry);
  const [help, setHelp] = useState(false);
  const [menu, setMenu] = useState(false);
  const { page, params } = useRoute();
  const state = useStore();
  const due = dueCards(state).length;
  const active = page === 'acilis' || page === 'ogren' ? 'acilislar' : page === 'gunluk' ? 'ana' : page;
  useEffect(() => { window.scrollTo(0, 0); setMenu(false); }, [page, params.join()]);
  useEffect(() => {
    // Ses yalnızca kullanıcı etkileşiminden sonra açılır
    const click = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest('button, a, input[type="checkbox"]');
      if (el && !el.closest('[data-testid="board"], [data-nosound]')) play('ui', 15);
    };
    const key = (e: KeyboardEvent) => {
      unlockAudio();
      if (e.key === '?' && !isTyping(e.target)) setHelp(true);
    };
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
      <header className="sticky top-[env(safe-area-inset-top,0px)] z-30 border-b border-line bg-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <a href={href('ana')} className="flex items-center gap-2 font-display text-lg font-bold">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-xl leading-none text-ink" aria-hidden>♞</span>
            Açılış Akademisi
          </a>
          <div className="ml-auto flex items-center gap-2 lg:order-3">
            <a href={href('basarilar')} className="hidden text-sm text-muted sm:inline" data-testid="header-stats">🔥 {streak(state)} · Sv {levelOf(state.xp)} · {state.xp} XP</a>
            <button className="btn px-2.5 py-1.5" onClick={() => setHelp(true)} aria-label="Klavye kısayolları" title="Klavye kısayolları (?)">⌨</button>
            <div className="relative">
              <button className="flex items-center gap-2 rounded-full border border-line p-0.5 pr-2 text-sm" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="Profil menüsü">
                <Avatar value={user.avatar} className="h-7 w-7 text-lg" /><span className="max-w-24 truncate">{user.name}</span>▾
              </button>
              {menu && (
                <div className="card fade absolute right-0 top-full z-40 mt-2 flex w-52 flex-col p-1 shadow-xl">
                  <a className="rounded-lg px-3 py-2 text-sm hover:bg-text/8" href={href('ayarlar')}>⚙ Ayarlar</a>
                  <button className="rounded-lg px-3 py-2 text-left text-sm hover:bg-text/8" onClick={() => { setMenu(false); logout(); }}>⇄ Kullanıcı değiştir</button>
                  <button className="rounded-lg px-3 py-2 text-left text-sm hover:bg-text/8" onClick={() => { setMenu(false); logout(); }}>⏻ Çıkış yap</button>
                </div>
              )}
            </div>
          </div>
          <nav className="flex w-full flex-wrap gap-1 lg:w-auto" aria-label="Ana menü">
            {NAV.map(([id, label]) => (
              <a key={id} href={href(id)} aria-current={active === id ? 'page' : undefined}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${active === id ? 'bg-accent/15 text-accent' : 'text-muted hover:text-text'}`}>
                {label}{id === 'tekrar' && due > 0 && <span className="ml-1.5 rounded-full bg-accent px-1.5 text-xs font-bold text-ink">{due}</span>}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main className="fade mx-auto max-w-6xl px-4 py-6" key={`${user.id}-${page}-${params.join('-')}`}>
        {page === 'acilislar' ? <Library />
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
