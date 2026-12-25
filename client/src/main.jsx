
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Navigate
} from 'react-router-dom';

import { api } from './api';
import Auth from './Auth';
import Tracker from './Tracker';
import Tasks from './Tasks';

import {
  Analytics,
  Achievements,
  Settings
} from './Pages';

import {
  CalendarCheck,
  ListTodo,
  BarChart3,
  Trophy,
  Settings as Cog,
  Sprout,
  LayoutDashboard,
  Menu,
  X,
  Sparkles,
  ChevronRight
} from 'lucide-react';

import {
  Landing,
  Forgot,
  Reset,
  Profile,
  useReminders
} from './More';

import './index.css';


const navigation = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tasks', label: 'My Tasks', icon: ListTodo },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/achievements', label: 'Achievements', icon: Trophy },
  { to: '/settings', label: 'Settings', icon: Cog }
];


function App() {
  const [user, setUser] = useState();
  const [dark] = useState(
    () => localStorage.getItem('theme') === 'dark'
  );
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    api.get('/auth/me')
      .then(r => setUser(r.data))
      .catch(() => setUser(null));
  }, []);

  useReminders(user);

  if (user === undefined) {
    return (
      <div className="min-h-screen grid place-items-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
            <Sprout size={28} />
          </div>
          <p className="font-semibold text-slate-700 dark:text-slate-200">
            Loading DailyTrack...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Auth onUser={setUser} />} />
        <Route path="/register" element={<Auth register onUser={setUser} />} />
        <Route path="/" element={<Landing />} />
        <Route path="/forgot" element={<Forgot />} />
        <Route path="/reset/:token" element={<Reset />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  return (
    <Dashboard
      user={user}
      setUser={setUser}
      mobileMenu={mobileMenu}
      setMobileMenu={setMobileMenu}
    />
  );
}


function Dashboard({
  user,
  setUser,
  mobileMenu,
  setMobileMenu,
}) {
  const closeMenu = () => setMobileMenu(false);

  const initials = user.name
    ? user.name.charAt(0).toUpperCase()
    : 'U';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 transition-colors duration-300 dark:bg-[#0b1220] dark:text-slate-100">

      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-slate-200 bg-white px-5 py-6 dark:border-slate-800 dark:bg-[#111c2e] md:flex">

        {/* Logo */}
        <div className="mb-10 flex items-center gap-3 px-2">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/20">
            <Sprout size={25} />
          </div>

          <div>
            <h1 className="text-xl font-extrabold tracking-tight">
              Daily<span className="text-emerald-500">Track</span>
            </h1>
            <p className="text-[11px] font-medium tracking-wider text-slate-400">
              BUILD BETTER HABITS
            </p>
          </div>
        </div>

        {/* Navigation */}
        <div className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[2px] text-slate-400">
          Workspace
        </div>

        <nav className="flex flex-col gap-2">
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                    : 'text-slate-500 hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-emerald-400'
                }`
              }
            >
              <Icon size={19} />
              <span>{label}</span>
              <ChevronRight
                size={16}
                className="ml-auto opacity-0 transition group-[.active]:opacity-100"
              />
            </NavLink>
          ))}
        </nav>

        {/* Motivation Card */}
 

        {/* User Profile */}
        <div className="mt-auto border-t border-slate-200 pt-5 dark:border-slate-800">
          <div className="mb-4 flex items-center gap-3 px-1">
            {user.profilePicture ? (
              <img
                src={user.profilePicture}
                alt="Profile"
                className="h-10 w-10 rounded-full object-cover"
              />
            ) : (
              <div className="grid h-10 w-10 place-items-center rounded-full bg-emerald-100 font-bold text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                {initials}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">
                {user.name || 'User'}
              </p>
              <p className="text-xs text-slate-400">Personal workspace</p>
            </div>
          </div>

        </div>
      </aside>


      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-xl dark:border-slate-800 dark:bg-[#111c2e]/90 md:hidden">

        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-500 text-white">
            <Sprout size={21} />
          </div>

          <span className="text-lg font-extrabold">
            Daily<span className="text-emerald-500">Track</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Open menu"
            className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-600 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-white"
          >
            {mobileMenu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>


      {/* Mobile Menu */}
      {mobileMenu && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 md:hidden">
          <div className="absolute right-0 top-0 h-full w-[82%] max-w-sm bg-white p-5 shadow-2xl dark:bg-[#111c2e]">

            <div className="mb-8 flex items-center justify-between">
              <div className="flex items-center gap-2 font-extrabold">
                <Sprout className="text-emerald-500" />
                DailyTrack
              </div>

              <button
                onClick={closeMenu}
                aria-label="Close menu"
                className="rounded-xl bg-slate-100 p-2 dark:bg-slate-800"
              >
                <X size={19} />
              </button>
            </div>

            <div className="mb-6 flex items-center gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
              {user.profilePicture ? (
                <img
                  src={user.profilePicture}
                  alt="Profile"
                  className="h-11 w-11 rounded-full object-cover"
                />
              ) : (
                <div className="grid h-11 w-11 place-items-center rounded-full bg-emerald-100 font-bold text-emerald-700">
                  {initials}
                </div>
              )}

              <div className="min-w-0">
                <p className="truncate font-bold">{user.name || 'User'}</p>
                <p className="text-xs text-slate-400">Personal workspace</p>
              </div>
            </div>

            <nav className="flex flex-col gap-2">
              {navigation.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-emerald-500 text-white'
                        : 'text-slate-500 hover:bg-emerald-50 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`
                  }
                >
                  <Icon size={19} />
                  {label}
                </NavLink>
              ))}
            </nav>

          </div>
        </div>
      )}


      {/* Main Content */}
      <main className="min-h-screen pb-24 md:ml-64 md:pb-8">

        {/* Desktop Top Header */}
        <div className="hidden items-center justify-between border-b border-slate-200 bg-white px-8 py-5 dark:border-slate-800 dark:bg-[#111c2e] md:flex">
          <div>
            <h2 className="text-xl font-bold">
              Welcome back, {user.name?.split(' ')[0] || 'User'}!
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Keep building your best habits, one day at a time.
            </p>
          </div>

          <div className="flex items-center gap-4">
       

            {user.profilePicture ? (
              <img
                src={user.profilePicture}
                alt="Profile"
                className="h-10 w-10 rounded-full border-2 border-emerald-400 object-cover"
              />
            ) : (
              <div className="grid h-10 w-10 place-items-center rounded-full bg-emerald-100 font-bold text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                {initials}
              </div>
            )}
          </div>
        </div>

        {/* Page Content */}
        <div className="mx-auto max-w-[1600px] p-4 sm:p-6 md:p-8">
          <Routes>
            <Route path="/" element={<Tracker user={user} />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/achievements" element={<Achievements />} />
            <Route
              path="/settings"
              element={
                <>
                  <Profile user={user} onUser={setUser} />
                  <Settings user={user} />
                </>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>


      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white/95 px-1 py-2 backdrop-blur-xl dark:border-slate-800 dark:bg-[#111c2e]/95 md:hidden">
        {navigation.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={closeMenu}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[10px] font-semibold transition ${
                isActive
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-400 hover:text-emerald-500'
              }`
            }
          >
            <Icon size={20} />
            <span>{label === 'Achievements' ? 'Awards' : label === 'Dashboard' ? 'Home' : label === 'My Tasks' ? 'Tasks' : label}</span>
          </NavLink>
        ))}
      </nav>

    </div>
  );
}


createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
