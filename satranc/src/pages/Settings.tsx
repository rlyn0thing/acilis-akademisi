import { useState, type ReactNode } from 'react';
import { ACCENTS, BOARDS, PIECE_SETS, THEMES, type Prefs } from '../lib/prefs';
import { resetProgress, setPrefs, useStore } from '../lib/store';
import { play, type SoundName } from '../lib/sound';
import { currentUser, deleteUser, nameError, updateUser, useRegistry } from '../lib/users';
import { Board } from '../components/Board';
import { AvatarPicker } from '../components/Avatar';
import { PIECES } from '../components/pieces';
import { PageTitle } from '../components/ui';

const PREVIEW = 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 6 5';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="card flex flex-col gap-4 p-4"><h2 className="font-display font-semibold">{title}</h2>{children}</section>;
}
function Options<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, ReactNode][]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label}>
      <p className="label mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map(([v, content]) => <button key={v} className={`btn ${value === v ? 'border-accent bg-accent/15' : ''}`} aria-pressed={value === v} onClick={() => onChange(v)} data-option={v}>{content}</button>)}
      </div>
    </div>
  );
}
function Toggle({ label, checked, onChange, disabled }: { label: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <label className={`flex items-center justify-between gap-3 text-sm ${disabled ? 'opacity-40' : ''}`}>
      {label}
      <input type="checkbox" className="h-5 w-5 accent-(--color-accent)" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}
const swatch = (...colors: string[]) => <span className="flex overflow-hidden rounded border border-line">{colors.map((c, i) => <span key={i} className="h-4 w-4" style={{ background: c }} />)}</span>;
const entries = <K extends string, V>(o: Record<K, V>) => Object.entries(o) as [K, V][];

export function Settings() {
  const { prefs } = useStore();
  const user = currentUser(useRegistry())!;
  const [name, setName] = useState(user.name);
  const [nameMsg, setNameMsg] = useState('');
  const [confirm, setConfirm] = useState<'reset' | 'delete' | null>(null);
  const sound = (patch: Partial<Prefs['sound']>) => setPrefs({ sound: { ...prefs.sound, ...patch } });
  const SOUNDS: [SoundName, string][] = [['move', 'Hamle'], ['capture', 'Taş alma'], ['check', 'Şah'], ['castle', 'Rok'], ['promote', 'Terfi'], ['correct', 'Doğru'], ['wrong', 'Yanlış'], ['complete', 'Tamamlama'], ['levelup', 'Seviye'], ['ui', 'Arayüz']];

  return (
    <>
      <PageTitle title="Ayarlar" sub="Değişiklikler anında uygulanır ve yalnızca bu profile kaydedilir." />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-4">
          <Section title="Tema ve görünüm">
            <Options label="Ana tema" value={prefs.theme} onChange={(theme) => setPrefs({ theme })}
              options={entries(THEMES).map(([id, t]) => [id, <>{swatch(t.bg, t.card2)}{t.name}</>])} />
            <Options label="Vurgu rengi" value={prefs.accent} onChange={(accent) => setPrefs({ accent })}
              options={entries(ACCENTS).map(([id, a]) => [id, <>{swatch(a[THEMES[prefs.theme].light ? 'light' : 'dark'])}{a.name}</>])} />
            <Options label="Yazı boyutu" value={prefs.font} onChange={(font) => setPrefs({ font })}
              options={[['sm', 'Küçük'], ['md', 'Normal'], ['lg', 'Büyük'], ['xl', 'Çok büyük']]} />
            <Options label="Animasyon yoğunluğu" value={prefs.anim} onChange={(anim) => setPrefs({ anim })}
              options={[['full', 'Tam'], ['low', 'Az'], ['off', 'Kapalı']]} />
          </Section>
          <Section title="Satranç tahtası">
            <Options label="Tahta renkleri" value={prefs.board} onChange={(board) => setPrefs({ board })}
              options={entries(BOARDS).map(([id, b]) => [id, <>{swatch(b.light, b.dark)}{b.name}</>])} />
            <Options label="Taş tasarımı" value={prefs.pieces} onChange={(pieces) => setPrefs({ pieces })}
              options={entries(PIECE_SETS).map(([id, n]) => { const Knight = PIECES[id].wN; return [id, <><span className="h-6 w-6 rounded bg-[#6b7280]"><Knight /></span>{n}</>]; })} />
            <div className="mx-auto w-full max-w-xs"><Board fen={PREVIEW} /></div>
          </Section>
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <Section title="Ses">
            <Toggle label="Ana ses" checked={prefs.sound.master} onChange={(master) => sound({ master })} />
            <label className="flex items-center gap-3 text-sm">Ses seviyesi
              <input type="range" min={0} max={100} value={Math.round(prefs.sound.volume * 100)} disabled={!prefs.sound.master}
                onChange={(e) => sound({ volume: Number(e.target.value) / 100 })} onPointerUp={() => play('move')} className="min-w-0 flex-1 accent-(--color-accent)" />
              <span className="w-10 text-right tabular-nums">%{Math.round(prefs.sound.volume * 100)}</span>
            </label>
            <Toggle label="Hamle sesleri" checked={prefs.sound.move} disabled={!prefs.sound.master} onChange={(move) => sound({ move })} />
            <Toggle label="Başarı ve geri bildirim sesleri" checked={prefs.sound.success} disabled={!prefs.sound.master} onChange={(success) => sound({ success })} />
            <Toggle label="Arayüz sesleri" checked={prefs.sound.ui} disabled={!prefs.sound.master} onChange={(ui) => sound({ ui })} />
            <div>
              <p className="label mb-2">Sesleri dinle</p>
              <div className="flex flex-wrap gap-2">{SOUNDS.map(([id, n]) => <button key={id} className="btn" data-nosound onClick={() => play(id)}>▶ {n}</button>)}</div>
            </div>
          </Section>
          <Section title="Çalışma">
            <Toggle label="Açılış kilidi sistemi (seviye atladıkça aç)" checked={prefs.locks} onChange={(locks) => setPrefs({ locks })} />
          </Section>
          <Section title="Profil">
            <form className="flex flex-wrap gap-2" onSubmit={(e) => {
              e.preventDefault();
              const problem = nameError(name, user.id);
              if (!problem) updateUser(user.id, { name: name.trim() });
              setNameMsg(problem ?? 'Ad güncellendi.');
            }}>
              <input className="field min-w-0 flex-1" aria-label="Kullanıcı adı" value={name} maxLength={20} onChange={(e) => { setName(e.target.value); setNameMsg(''); }} />
              <button className="btn" type="submit">Adı kaydet</button>
              {nameMsg && <p className="w-full text-sm text-muted">{nameMsg}</p>}
            </form>
            <AvatarPicker value={user.avatar} onChange={(avatar) => updateUser(user.id, { avatar })} />
            {confirm ? (
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span>{confirm === 'reset' ? 'Bu profilin tüm ilerlemesi silinsin mi?' : `"${user.name}" profili ve verileri silinsin mi?`}</span>
                <button className="btn border-danger text-danger" onClick={() => { if (confirm === 'reset') resetProgress(); else deleteUser(user.id); setConfirm(null); }}>Evet, sil</button>
                <button className="btn" onClick={() => setConfirm(null)}>Vazgeç</button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button className="btn" onClick={() => setConfirm('reset')}>İlerlemeyi sıfırla</button>
                <button className="btn text-danger" onClick={() => setConfirm('delete')}>Profili sil</button>
              </div>
            )}
          </Section>
        </div>
      </div>
    </>
  );
}
