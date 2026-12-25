import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, msg } from './api';
import Tree from './Tree';

export function Landing() {
  return (
    <main className="max-w-5xl mx-auto p-6 grid md:grid-cols-2 gap-10 items-center min-h-screen">
      <div className="space-y-5">
        <b className="text-indigo-600">DailyTrack</b>
        <h1 className="text-5xl font-extrabold leading-tight">Water your habits and watch them grow</h1>
        <p className="text-lg opacity-70">Mark each habit once a day and each finished task waters your tree.</p>
        <div className="flex gap-4 items-center"><Link className="btn" to="/register">Plant your tree</Link><Link className="underline" to="/login">Log in</Link></div>
      </div>
      <div className="justify-self-center"><Tree water={60} /></div>
    </main>
  );
}

function SimpleForm({ title, field, type, label, send }) {
  const [note, setNote] = useState('');
  async function submit(e) {
    e.preventDefault();
    try { setNote((await send(new FormData(e.target).get(field))).data.message); }
    catch (err) { setNote(msg(err)); }
  }
  return (
    <form onSubmit={submit} className="card max-w-sm mx-auto mt-16 flex flex-col gap-3">
      <h1 className="text-2xl font-bold">{title}</h1>
      <input name={field} type={type} placeholder={label} minLength={type === 'password' ? 8 : undefined} required />
      <button className="btn">{title}</button>
      <p role="status">{note}</p>
      <Link className="underline text-sm" to="/login">Back to login</Link>
    </form>
  );
}
export const Forgot = () => <SimpleForm title="Send reset link" field="email" type="email" label="Email" send={email => api.post('/auth/forgot-password', { email })} />;
export function Reset() {
  const { token } = useParams();
  return <SimpleForm title="Reset password" field="password" type="password" label="New password" send={password => api.post('/auth/reset-password', { token, password })} />;
}

export function Profile({ user, onUser }) {
  const [name, setName] = useState(user.name);
  const [picture, setPicture] = useState(user.profilePicture || '');
  const [note, setNote] = useState('');
  async function choose(e) {
    try {
      const img = await createImageBitmap(e.target.files[0]);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 96;
      const side = Math.min(img.width, img.height);
      canvas.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 96, 96);
      setPicture(canvas.toDataURL('image/jpeg', 0.8));
    } catch { setNote('Choose a valid image file.'); }
  }
  async function save(e) {
    e.preventDefault();
    try { onUser((await api.put('/users/profile', { name, profilePicture: picture })).data); setNote('Profile saved'); }
    catch (err) { setNote(msg(err)); }
  }
  async function logout() {
    try { await api.post('/auth/logout'); onUser(null); }
    catch (err) { setNote(msg(err)); }
  }
  return (
    <form onSubmit={save} className="card mb-7 flex flex-col gap-3">
      <h2 className="text-lg font-extrabold">Profile</h2>
      <div className="flex items-center gap-4">
        {picture && <img src={picture} alt="Your profile picture" className="h-16 w-16 rounded-full object-cover" />}
        <label className="text-sm font-semibold">Picture<input type="file" accept="image/*" onChange={choose} className="mt-1 block w-full font-normal" /></label>
      </div>
      <label className="text-sm font-semibold">Name<input value={name} onChange={e => setName(e.target.value)} maxLength={60} required className="mt-1 block w-full font-normal" /></label>
      {note && <p role="status" className="text-sm">{note}</p>}
      <div className="flex gap-3">
        <button className="btn">Save profile</button>
        <button type="button" onClick={logout} className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 font-semibold dark:border-slate-700">Log out</button>
      </div>
    </form>
  );
}

export function useReminders(user) {
  useEffect(() => {
    if (!user || !('Notification' in window)) return;
    const sent = new Set();
    const id = setInterval(async () => {
      if (Notification.permission !== 'granted') return;
      const now = new Date(), time = now.toTimeString().slice(0, 5);
      try {
        const { data } = await api.get('/tasks');
        data.filter(t => t.isActive && t.reminder === time).forEach(t => {
          const key = t._id + now.toDateString();
          if (!sent.has(key)) { sent.add(key); new Notification('DailyTrack', { body: t.title }); }
        });
      } catch { /* retry on next tick */ }
    }, 30000);
    return () => clearInterval(id);
  }, [user]);
}
