import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sprout, User, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { api, msg } from './api';
import Tree from './Tree';

const Field = ({ icon: Icon, label, children, ...props }) => (
  <label className="block text-sm font-semibold">{label}
    <span className="relative block mt-1">
      <Icon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
      <input {...props} required className="w-full !pl-10 !pr-11 !py-3 !rounded-xl font-normal" />
      {children}
    </span>
  </label>
);

export default function Auth({ register, onUser }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    setBusy(true); setError('');
    try { onUser((await api.post(`/auth/${register ? 'register' : 'login'}`, { ...data, remember: !!data.remember })).data); }
    catch (err) { setError(msg(err)); setBusy(false); }
  }
  const tab = active => `flex-1 text-center rounded-full py-2 font-semibold transition ${active ? 'bg-blue-950 text-white' : ''}`;
  return (
    <main className="min-h-screen grid place-items-center p-4">
      <div className="card !p-0 overflow-hidden w-full max-w-4xl grid md:grid-cols-2 shadow-2xl">
        <aside className="hidden md:flex flex-col items-center justify-center gap-6 p-8 text-white text-center bg-gradient-to-br from-emerald-900 to-teal-700">
          <h2 className="text-3xl font-extrabold !text-white">{register ? 'Plant your first seed' : 'Your tree missed you'}</h2>
          <Tree water={register ? 1 : 60} />
        </aside>
        <form key={String(register)} onSubmit={submit} className="p-6 md:p-10 space-y-4">
          <Link to="/" className="flex items-center gap-2 font-extrabold text-indigo-600"><Sprout />DailyTrack</Link>
          <div className="flex rounded-full bg-slate-500/10 p-1">
            <Link to="/login" className={tab(!register)}>Log in</Link>
            <Link to="/register" className={tab(register)}>Sign up</Link>
          </div>
          <h1 className="text-2xl font-extrabold">{register ? 'Create your account' : 'Welcome back'}</h1>
          {register && <Field icon={User} label="Name" name="name" autoComplete="name" />}
          <Field icon={Mail} label="Email" name="email" type="email" autoComplete="email" />
          <Field icon={Lock} label={register ? 'Password (8+ characters)' : 'Password'} name="password" type={show ? 'text' : 'password'} minLength={8} autoComplete={register ? 'new-password' : 'current-password'}>
            <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </Field>
          {!register && <div className="flex justify-between text-sm"><label className="flex gap-2"><input type="checkbox" name="remember" />Remember me</label><Link className="underline" to="/forgot">Forgot password?</Link></div>}
          {error && <p role="alert" className="rounded-xl bg-red-500/10 text-red-600 p-3 text-sm">{error}</p>}
          <button className="btn w-full !py-3 !rounded-xl" disabled={busy}>{busy ? 'Please wait…' : register ? 'Sign up' : 'Log in'}</button>
        </form>
      </div>
    </main>
  );
}
