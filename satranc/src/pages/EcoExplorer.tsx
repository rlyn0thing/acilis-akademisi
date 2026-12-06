import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { Board } from '../components/Board';
import { PageTitle } from '../components/ui';

interface EcoOpening { eco: string; name: string; pgn: string; fen: string; plies: number }
const ECO_FILES = ['a', 'b', 'c', 'd', 'e'] as const;
const CACHE_KEY = 'acilis-akademisi-eco-v1';
const CACHE_MAX_AGE = 14 * 24 * 60 * 60 * 1000;

function parseEcoFiles(texts: string[]): EcoOpening[] {
  const rows = new Map<string, EcoOpening>();
  for (const text of texts) {
    for (const line of text.split(/\r?\n/)) {
      if (!line.trim()) continue;
      const [eco, name, pgn] = line.split('\t');
      if (!eco || !name || !pgn) continue;
      try {
        const chess = new Chess();
        chess.loadPgn(pgn);
        rows.set(`${eco}-${name}-${pgn}`, { eco, name, pgn, fen: chess.fen(), plies: chess.history().length });
      } catch { /* Skip malformed rows rather than failing the whole ECO import. */ }
    }
  }
  return [...rows.values()].sort((a, b) => a.eco.localeCompare(b.eco) || a.name.localeCompare(b.name));
}

function loadCached(): EcoOpening[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null') as { savedAt: number; rows: EcoOpening[] } | null;
    return parsed && Date.now() - parsed.savedAt < CACHE_MAX_AGE && Array.isArray(parsed.rows) ? parsed.rows : [];
  } catch { return []; }
}

export function EcoExplorer() {
  const [openings, setOpenings] = useState<EcoOpening[]>(loadCached);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [status, setStatus] = useState(openings.length ? 'Önbellekten yüklendi' : 'Lichess ECO kataloğu yükleniyor…');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (openings.length) return;
    let cancelled = false;
    Promise.all(ECO_FILES.map(async (letter) => {
      const response = await fetch(`https://raw.githubusercontent.com/lichess-org/chess-openings/master/${letter}.tsv`);
      if (!response.ok) throw new Error(`ECO ${letter} verisi alınamadı (${response.status})`);
      return response.text();
    })).then((texts) => {
      if (cancelled) return;
      const rows = parseEcoFiles(texts);
      setOpenings(rows);
      setStatus(`${rows.length.toLocaleString('tr-TR')} açılış yüklendi`);
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), rows })); } catch { /* Storage may be disabled or full. */ }
    }).catch((error: unknown) => { if (!cancelled) setStatus(error instanceof Error ? error.message : 'Açılış kataloğu yüklenemedi.'); });
    return () => { cancelled = true; };
  }, [openings.length]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase('tr-TR');
    const matches = needle ? openings.filter((item) => `${item.eco} ${item.name} ${item.pgn}`.toLocaleLowerCase('tr-TR').includes(needle)) : openings;
    return matches.slice(0, 100);
  }, [openings, query]);
  const selected = openings.find((item) => `${item.eco}-${item.name}-${item.pgn}` === selectedId) ?? filtered[0];

  async function copyPgn() {
    if (!selected) return;
    try { await navigator.clipboard.writeText(selected.pgn); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    catch { setStatus('Panoya kopyalanamadı; PGN metnini seçip kopyalayabilirsin.'); }
  }

  return (
    <div className="space-y-5">
      <PageTitle title="ECO Açılış Keşfi" sub="A–E sınıflarındaki Lichess açılış kataloğunda ECO kodu, ad veya hamleyle ara. Seçilen hattı tahtada incele." />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(350px,.85fr)]">
        <section className="card min-w-0 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2"><label htmlFor="eco-search" className="label">AÇILIŞ KATALOĞU</label><span className="text-xs text-muted" role="status">{status}</span></div>
          <input id="eco-search" className="field mt-3 w-full" value={query} onChange={(e) => { setQuery(e.target.value); setSelectedId(''); }} placeholder="Örn. B20, Sicilya, e4 c5" type="search" />
          <div className="mt-3 max-h-[60vh] overflow-y-auto" role="listbox" aria-label="Açılış sonuçları">
            {filtered.map((item) => {
              const id = `${item.eco}-${item.name}-${item.pgn}`;
              return <button key={id} type="button" role="option" aria-selected={selected?.pgn === item.pgn && selected?.name === item.name} onClick={() => setSelectedId(id)} className={`mb-1 flex w-full items-start gap-3 rounded-xl p-3 text-left transition-colors ${selected?.pgn === item.pgn && selected?.name === item.name ? 'bg-accent/15 text-text' : 'hover:bg-text/5'}`}><span className="rounded-md border border-line px-2 py-1 font-mono text-xs text-accent">{item.eco}</span><span className="min-w-0 flex-1"><span className="block font-medium">{item.name}</span><span className="text-xs text-muted">{item.plies} yarım hamle</span></span><span aria-hidden className="text-muted">›</span></button>;
            })}
            {!filtered.length && <p className="p-4 text-sm text-muted">{openings.length ? 'Eşleşen açılış bulunamadı.' : 'Katalog verileri yüklenirken bekleyin.'}</p>}
            {query && filtered.length === 100 && <p className="px-3 py-2 text-xs text-muted">İlk 100 eşleşme gösteriliyor; aramanı daralt.</p>}
          </div>
        </section>
        <section className="card p-4 sm:p-5">
          {selected ? <>
            <div className="flex items-start justify-between gap-3"><div><p className="font-mono text-sm font-semibold text-accent">{selected.eco}</p><h2 className="mt-1 font-display text-xl font-bold">{selected.name}</h2></div><button className="btn shrink-0" onClick={copyPgn}>{copied ? 'Kopyalandı ✓' : 'PGN kopyala'}</button></div>
            <p className="mt-2 text-sm text-muted">{selected.plies} yarım hamle · Lichess CC0 açılış kataloğu</p>
            <div className="mx-auto mt-5 w-full max-w-[480px]"><Board fen={selected.fen} /></div>
            <div className="mt-4"><p className="label mb-2">PGN</p><pre className="max-h-36 overflow-auto rounded-xl bg-bg p-3 font-mono text-xs leading-6 text-muted">{selected.pgn}</pre></div>
          </> : <div className="grid min-h-72 place-items-center text-center text-sm text-muted">Katalogdan bir açılış seç.</div>}
        </section>
      </div>
      <p className="text-xs text-muted">Veri kaynağı: <a className="underline hover:text-accent" href="https://github.com/lichess-org/chess-openings" target="_blank" rel="noreferrer">lichess-org/chess-openings (CC0)</a>. Katalog tarayıcıda 14 gün önbelleğe alınır.</p>
    </div>
  );
}
