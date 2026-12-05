import { useState } from 'react';
import { createUser, findUser, login, nameError, useRegistry, AVATARS } from '../lib/users';
import { Avatar, AvatarPicker } from '../components/Avatar';
import { go } from '../lib/router';

/** İlk açılışta kullanıcı oluşturma, sonrasında giriş ekranı */
export function Welcome() {
  const { users } = useRegistry();
  const [creating, setCreating] = useState(users.length === 0);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(AVATARS[4]);
  const [error, setError] = useState('');
  const isNew = creating || users.length === 0;

  const enter = (id: string) => { login(id); go('ana'); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isNew) {
      const problem = nameError(name);
      if (problem) return setError(problem);
      createUser(name, avatar);
      go('ana');
    } else {
      const user = findUser(name);
      if (!user) return setError('Bu adla bir profil yok. Yeni profil oluşturabilirsin.');
      enter(user.id);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-5 px-4 py-8">
      <div className="text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-accent text-4xl leading-none text-ink" aria-hidden>♞</span>
        <h1 className="mt-3 font-display text-3xl font-bold">Açılış Akademisi</h1>
        <p className="mt-1 text-muted">{isNew ? 'Bir kullanıcı adı belirle ve çalışmaya başla.' : 'Profilini seç veya kullanıcı adınla gir.'}</p>
      </div>

      {!isNew && (
        <div className="grid gap-2">
          {users.map((u) => (
            <button key={u.id} className="card flex items-center gap-3 p-3 text-left hover:border-accent/60" onClick={() => enter(u.id)}>
              <Avatar value={u.avatar} className="h-10 w-10 text-2xl" /><span className="font-semibold">{u.name}</span>
            </button>
          ))}
        </div>
      )}

      <form className="card flex flex-col gap-4 p-5" onSubmit={submit}>
        <label className="flex flex-col gap-1">
          <span className="label">Kullanıcı adı</span>
          <input className="field" value={name} maxLength={20} autoComplete="off" autoFocus={isNew} onChange={(e) => { setName(e.target.value); setError(''); }} />
        </label>
        {isNew && <AvatarPicker value={avatar} onChange={setAvatar} />}
        {error && <p className="text-sm text-danger" role="alert">{error}</p>}
        <button className="btn btn-primary py-3" type="submit" disabled={!name.trim()}>{isNew ? 'Profil oluştur' : 'Giriş yap'}</button>
        {users.length > 0 && (
          <button type="button" className="btn" onClick={() => { setCreating(!creating); setName(''); setError(''); }}>
            {isNew ? 'Mevcut profille giriş yap' : 'Yeni profil oluştur'}
          </button>
        )}
      </form>
      <p className="text-center text-xs text-muted">Bu güvenli bir hesap sistemi değildir: parola yoktur ve veriler yalnızca bu tarayıcıda saklanır.</p>
    </main>
  );
}
