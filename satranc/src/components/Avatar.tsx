import { useState } from 'react';
import { AVATARS, resizePhoto } from '../lib/users';

export function Avatar({ value, className = 'h-8 w-8 text-xl' }: { value: string; className?: string }) {
  return value.startsWith('data:image/')
    ? <img src={value} alt="" className={`shrink-0 rounded-full object-cover ${className}`} />
    : <span className={`grid shrink-0 place-items-center rounded-full bg-accent/15 leading-none text-accent ${className}`} aria-hidden>{value}</span>;
}

export function AvatarPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [error, setError] = useState('');
  const upload = async (file?: File) => {
    if (!file) return;
    try { onChange(await resizePhoto(file)); setError(''); }
    catch { setError('Fotoğraf okunamadı. JPG veya PNG dene.'); }
  };
  return (
    <fieldset>
      <legend className="label mb-2">Avatar (isteğe bağlı)</legend>
      <div className="flex flex-wrap items-center gap-2">
        {AVATARS.map((a) => (
          <button type="button" key={a} onClick={() => onChange(a)} aria-pressed={value === a} aria-label={`Avatar ${a}`}
            className={`rounded-full border-2 p-0.5 ${value === a ? 'border-accent' : 'border-transparent'}`}><Avatar value={a} /></button>
        ))}
        {value.startsWith('data:') && <span className="rounded-full border-2 border-accent p-0.5"><Avatar value={value} /></span>}
      </div>
      <label className="btn mt-2 cursor-pointer">
        Fotoğraf yükle
        <input type="file" accept="image/*" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} />
      </label>
      {error && <p className="mt-1 text-sm text-danger">{error}</p>}
    </fieldset>
  );
}
