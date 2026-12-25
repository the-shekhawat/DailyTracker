import { useEffect, useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid
} from 'recharts';
import {
  Trophy, Lock, TrendingUp, Target, Award, Flame, CalendarDays,
  ChartNoAxesCombined, CheckCircle2, Medal, Crown, ShieldCheck,
  Eye, EyeOff, KeyRound, UserRound, Mail, Sparkles, ArrowUpRight,
  Activity, Zap, CircleCheck, Clock3, Shield, ChevronRight
} from 'lucide-react';
import { api, msg } from './api';

const DAY = 864e5;
const num = d => Date.parse(d) / DAY;
const today = () => new Date().toLocaleDateString('en-CA');
const rate = list => list.length
  ? Math.round(100 * list.filter(s => s.status === 'completed').length / list.length)
  : 0;

const card = 'rounded-[26px] border border-slate-200/80 bg-white shadow-[0_8px_30px_-18px_rgba(15,23,42,0.18)] dark:border-slate-800 dark:bg-slate-900';
const muted = 'text-sm text-slate-500 dark:text-slate-400';

function useData() {
  const [data, setData] = useState();
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/tasks'), api.get('/status')])
      .then(([t, s]) => setData({
        tasks: t.data,
        records: s.data.filter(r => r.status !== 'unmarked')
      }))
      .catch(e => setError(msg(e)));
  }, []);

  return [data, error];
}

function PageHeading({ eyebrow, icon: Icon, title, subtitle }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex items-start gap-3.5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20">
          <Icon size={22} />
        </div>
        <div>
          <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">{eyebrow}</p>
          <h1 className="text-2xl font-black tracking-tight text-slate-950 dark:text-white sm:text-3xl">{title}</h1>
          <p className={`mt-1 ${muted}`}>{subtitle}</p>
        </div>
      </div>
      <div className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
        Your data is up to date
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, description, tone = 'indigo' }) {
  const tones = {
    indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
    rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400',
    violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400'
  };
  return (
    <article className={`${card} group relative overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl`}>
      <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-slate-100/70 transition-transform duration-500 group-hover:scale-150 dark:bg-slate-800/50" />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>
          <p className="mt-3 text-3xl font-black tracking-tight text-slate-950 dark:text-white">{value ?? '—'}</p>
          <p className="mt-2 truncate text-xs text-slate-500 dark:text-slate-400" title={description}>{description}</p>
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${tones[tone]}`}>
          <Icon size={21} />
        </div>
      </div>
    </article>
  );
}

function Loading({ error }) {
  return (
    <div className={`${card} flex min-h-64 flex-col items-center justify-center p-8 text-center`}>
      {error ? (
        <>
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400"><ChartNoAxesCombined size={26} /></div>
          <p className="mt-4 font-bold text-slate-900 dark:text-white">Unable to load your data</p>
          <p className={`mt-1 max-w-md ${muted}`}>{error}</p>
        </>
      ) : (
        <>
          <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-indigo-100 border-t-indigo-600 dark:border-slate-700 dark:border-t-indigo-400" />
          <p className={`mt-4 ${muted}`}>Preparing your dashboard...</p>
        </>
      )}
    </div>
  );
}

function EmptyState({ title, description }) {
  return (
    <div className={`${card} flex flex-col items-center justify-center px-6 py-20 text-center`}>
      <div className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400"><Activity size={30} /></div>
      <h2 className="mt-5 text-xl font-extrabold text-slate-900 dark:text-white">{title}</h2>
      <p className={`mt-2 max-w-sm ${muted}`}>{description}</p>
    </div>
  );
}

function SectionCard({ title, subtitle, action, children, className = '' }) {
  return (
    <section className={`${card} min-w-0 p-5 sm:p-6 ${className}`}>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-extrabold tracking-tight text-slate-900 dark:text-white">{title}</h2>
          <p className={`mt-1 text-xs ${muted}`}>{subtitle}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

const tooltipStyle = {
  backgroundColor: 'var(--chart-tooltip-bg, #ffffff)',
  border: '1px solid var(--chart-tooltip-border, #e2e8f0)',
  borderRadius: '14px',
  color: 'var(--chart-tooltip-text, #1e293b)',
  padding: '10px 14px',
  boxShadow: '0 12px 30px -12px rgba(15,23,42,.25)'
};

// ======================================
// ANALYTICS
// ======================================

export function Analytics() {
  const [data, error] = useData();
  if (!data) return <Loading error={error} />;

  const { tasks, records } = data;
  if (!records.length) {
    return (
      <div className="space-y-7">
        <PageHeading eyebrow="INSIGHTS" icon={ChartNoAxesCombined} title="Analytics" subtitle="See the story behind your daily consistency." />
        <EmptyState title="Your progress story starts here" description="Complete or mark a few habits in your tracker. Your daily trends, monthly performance and habit insights will appear here." />
      </div>
    );
  }

  const currentDay = num(today());
  const trend = Array.from({ length: 30 }, (_, i) => {
    const n = currentDay - 29 + i;
    return {
      date: new Date(n * DAY).toISOString().slice(5, 10),
      percent: rate(records.filter(r => num(r.date) === n))
    };
  });

  const months = [...new Set(records.map(r => r.date.slice(0, 7)))]
    .sort().slice(-6)
    .map(m => ({ month: m, percent: rate(records.filter(r => r.date.startsWith(m))) }));

  const perTask = tasks.map(t => {
    const list = records.filter(r => r.taskId === t._id);
    return { name: t.title, percent: rate(list), count: list.length };
  }).filter(t => t.count).sort((a, b) => b.percent - a.percent);

  const completed = records.filter(r => r.status === 'completed').length;
  const overall = rate(records);
  const best = perTask[0];
  const worst = perTask.at(-1);

  return (
    <main className="space-y-7">
      <PageHeading eyebrow="YOUR PERFORMANCE" icon={ChartNoAxesCombined} title="Analytics" subtitle="Turn everyday actions into measurable progress." />

      <section className="relative isolate overflow-hidden rounded-[30px] bg-slate-950 p-6 text-white shadow-2xl shadow-indigo-950/10 sm:p-8">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-600/60 via-violet-900/20 to-transparent" />
        <div className="absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full border-[35px] border-white/[0.04]" />
        <div className="absolute -bottom-28 right-1/3 -z-10 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />
        <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-extrabold tracking-[0.18em] text-indigo-100"><Sparkles size={13} /> MONTHLY MOMENTUM</span>
            <h2 className="mt-5 max-w-xl text-3xl font-black leading-tight tracking-tight sm:text-4xl">Small steps. <span className="text-indigo-300">Real progress.</span></h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-slate-300">You have completed <strong className="text-white">{completed}</strong> of <strong className="text-white">{records.length}</strong> marked habit-days. Keep showing up and let consistency do the work.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Completed</p>
                <p className="mt-1 text-xl font-black">{completed}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Marked days</p>
                <p className="mt-1 text-xl font-black">{records.length}</p>
              </div>
            </div>
          </div>
          <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-full bg-[conic-gradient(#a5b4fc_0%,#818cf8_65%,rgba(255,255,255,.12)_65%,rgba(255,255,255,.12)_100%)] p-[9px] md:mx-0">
            <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-slate-950">
              <span className="text-4xl font-black tracking-tight">{overall}%</span>
              <span className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">Success rate</span>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={CheckCircle2} label="Overall completion" value={`${overall}%`} description="Across all marked habit-days" tone="emerald" />
        <StatCard icon={Trophy} label="Top performing habit" value={best ? `${best.percent}%` : '—'} description={best?.name || 'No habit data yet'} tone="amber" />
        <StatCard icon={Target} label="Room to improve" value={worst ? `${worst.percent}%` : '—'} description={worst?.name || 'No habit data yet'} tone="rose" />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <SectionCard title="Daily performance" subtitle="Completion rate over the last 30 days." action={<span className="rounded-full bg-indigo-50 px-3 py-1 text-[10px] font-bold text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">30 DAYS</span>}>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <defs><linearGradient id="analyticsAreaFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#818cf8" stopOpacity={0.34} /><stop offset="100%" stopColor="#818cf8" stopOpacity={0.015} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="var(--chart-grid, #e2e8f0)" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} minTickGap={22} tick={{ fill: 'var(--chart-text, #64748b)', fontSize: 10 }} />
                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} tick={{ fill: 'var(--chart-text, #64748b)', fontSize: 10 }} />
                <Tooltip contentStyle={tooltipStyle} formatter={v => [`${v}%`, 'Completion']} />
                <Area type="monotone" dataKey="percent" stroke="#818cf8" strokeWidth={3} fill="url(#analyticsAreaFill)" activeDot={{ r: 5, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Monthly performance" subtitle="Compare completion rates month by month." action={<span className="rounded-full bg-violet-50 px-3 py-1 text-[10px] font-bold text-violet-600 dark:bg-violet-500/10 dark:text-violet-400">BY MONTH</span>}>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={months} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="var(--chart-grid, #e2e8f0)" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--chart-text, #64748b)', fontSize: 10 }} />
                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} tick={{ fill: 'var(--chart-text, #64748b)', fontSize: 10 }} />
                <Tooltip contentStyle={tooltipStyle} formatter={v => [`${v}%`, 'Completion']} />
                <Bar dataKey="percent" fill="#8b5cf6" radius={[9, 9, 3, 3]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Habit-by-habit breakdown" subtitle="Find the habits where you are building momentum and the ones that need attention." action={<span className="text-xs font-semibold text-slate-400">{perTask.length} habits tracked</span>}>
        {perTask.length ? (
          <div className="space-y-5">
            {perTask.map((item, index) => (
              <div key={item.name} className="group">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-black ${index === 0 ? 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>{index + 1}</span>
                    <div className="min-w-0"><p className="truncate text-sm font-bold text-slate-800 dark:text-slate-200">{item.name}</p><p className="text-[11px] text-slate-400">{item.count} marked days</p></div>
                  </div>
                  <span className="text-sm font-black tabular-nums text-slate-800 dark:text-white">{item.percent}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div className={`h-full rounded-full transition-all duration-700 ${index === 0 ? 'bg-gradient-to-r from-amber-400 to-orange-400' : 'bg-gradient-to-r from-indigo-500 to-violet-500'}`} style={{ width: `${item.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
        ) : <p className={muted}>No habit performance data yet.</p>}
      </SectionCard>
    </main>
  );
}

// ======================================
// ACHIEVEMENTS
// ======================================

export function Achievements() {
  const [data, error] = useData();
  if (!data) return <Loading error={error} />;

  const done = data.records.filter(r => r.status === 'completed');
  let best = 0, run = 0, prev;
  [...new Set(done.map(r => num(r.date)))].sort((a, b) => a - b).forEach(n => {
    run = n - prev === 1 ? run + 1 : 1;
    prev = n;
    best = Math.max(best, run);
  });

  const monday = num(today()) - ((new Date().getDay() + 6) % 7);
  const week = done.filter(r => num(r.date) >= monday).length;

  const badges = [
    { name: 'First step', description: 'Complete your first habit.', have: done.length, need: 1, icon: CheckCircle2, tone: 'emerald' },
    { name: '7-day streak', description: 'Stay consistent for seven days.', have: best, need: 7, icon: Flame, tone: 'orange' },
    { name: '15-day streak', description: 'Build a strong 15-day streak.', have: best, need: 15, icon: TrendingUp, tone: 'indigo' },
    { name: '30-day streak', description: 'A whole month of consistency.', have: best, need: 30, icon: CalendarDays, tone: 'violet' },
    { name: '100-day streak', description: 'Reach the ultimate consistency milestone.', have: best, need: 100, icon: Crown, tone: 'amber' },
    { name: '50 completions', description: 'Complete 50 habit-days.', have: done.length, need: 50, icon: Medal, tone: 'pink' },
    { name: 'Weekly challenge', description: 'Complete 20 habits this week.', have: week, need: 20, icon: Trophy, tone: 'yellow' }
  ];

  const unlocked = badges.filter(b => b.have >= b.need).length;
  const consistency = rate(data.records);
  const badgeTone = {
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
    orange: 'bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400',
    indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400',
    violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
    pink: 'bg-pink-50 text-pink-600 dark:bg-pink-500/10 dark:text-pink-400',
    yellow: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400'
  };

  return (
    <main className="space-y-7">
      <PageHeading eyebrow="MILESTONES & REWARDS" icon={Trophy} title="Achievements" subtitle="Every small win is proof that you are moving forward." />

      <section className="relative isolate overflow-hidden rounded-[30px] bg-slate-950 p-6 text-white shadow-2xl shadow-orange-950/10 sm:p-8">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-orange-500/40 via-rose-900/20 to-transparent" />
        <div className="absolute -right-12 -top-16 -z-10 h-64 w-64 rounded-full border-[30px] border-white/[0.05]" />
        <div className="grid items-center gap-7 sm:grid-cols-[1fr_auto]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-extrabold tracking-[0.18em] text-orange-100"><Sparkles size={13} /> YOUR JOURNEY</span>
            <h2 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">Keep showing up.</h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-slate-300">You have unlocked <strong className="text-white">{unlocked}</strong> out of <strong className="text-white">{badges.length}</strong> milestones. Your next achievement is waiting for you.</p>
          </div>
          <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.07] p-4 sm:min-w-48">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-400/15 text-orange-300"><Award size={28} /></div>
            <div><p className="text-3xl font-black">{unlocked}<span className="text-lg text-slate-400">/{badges.length}</span></p><p className="text-xs font-semibold text-slate-400">Badges unlocked</p></div>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Award} label="Badges unlocked" value={`${unlocked}/${badges.length}`} description="Milestones achieved" tone="amber" />
        <StatCard icon={Flame} label="Best streak" value={`${best} days`} description="Longest consecutive completion streak" tone="rose" />
        <StatCard icon={CheckCircle2} label="Total completions" value={done.length} description="All completed habit-days" tone="emerald" />
      </div>

      <SectionCard title="Consistency score" subtitle="Your overall completion rate across marked habit-days." action={<span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{consistency}%</span>}>
        <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-400 transition-all duration-1000" style={{ width: `${consistency}%` }} />
        </div>
        <div className="mt-2 flex justify-between text-[10px] font-semibold text-slate-400"><span>Keep building your routine</span><span>100% goal</span></div>
      </SectionCard>

      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div><h2 className="text-xl font-black tracking-tight text-slate-900 dark:text-white">Your badge collection</h2><p className={`mt-1 ${muted}`}>Unlock each milestone by staying consistent.</p></div>
          <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">{badges.length - unlocked} remaining</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {badges.map(b => {
            const won = b.have >= b.need;
            const Icon = b.icon;
            const progress = Math.min(100, Math.round(b.have / b.need * 100));
            return (
              <article key={b.name} className={`${card} group relative overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl ${won ? 'border-emerald-200/80 dark:border-emerald-900/70' : ''}`}>
                {won && <div className="absolute right-0 top-0 h-20 w-20 overflow-hidden"><div className="absolute right-[-28px] top-[12px] rotate-45 bg-emerald-500 px-8 py-1 text-[9px] font-black uppercase tracking-wider text-white shadow">Earned</div></div>}
                <div className="flex items-center justify-between">
                  <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${badgeTone[b.tone]} transition-transform duration-300 group-hover:scale-105`}><Icon size={26} /></div>
                  {won ? <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"><CircleCheck size={12} /> UNLOCKED</span> : <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-extrabold text-slate-500 dark:bg-slate-800 dark:text-slate-400"><Lock size={11} /> LOCKED</span>}
                </div>
                <h3 className="mt-5 font-extrabold text-slate-900 dark:text-white">{b.name}</h3>
                <p className={`mt-1 min-h-10 text-xs leading-5 ${muted}`}>{b.description}</p>
                <div className="mt-5">
                  <div className="mb-2 flex justify-between text-[11px]"><span className="font-semibold text-slate-400">Progress</span><span className="font-black text-slate-700 dark:text-slate-200">{b.have}/{b.need}</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className={`h-full rounded-full transition-all duration-700 ${won ? 'bg-emerald-500' : 'bg-gradient-to-r from-indigo-500 to-violet-500'}`} style={{ width: `${progress}%` }} /></div>
                  <p className="mt-2 text-[10px] font-semibold text-slate-400">{won ? 'Milestone achieved. Great work!' : `${Math.max(0, b.need - b.have)} more to unlock`}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}

// ======================================
// SETTINGS
// ======================================

export function Settings({ user }) {
  const [note, setNote] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const form = e.target;
    setLoading(true);
    setNote('');
    setSuccess(false);
    try {
      await api.put('/users/change-password', Object.fromEntries(new FormData(form)));
      form.reset();
      setShowCurrent(false);
      setShowNew(false);
      setSuccess(true);
      setNote('Your password has been updated successfully.');
    } catch (err) {
      setNote(msg(err));
    } finally {
      setLoading(false);
    }
  }

  const inputClass = 'w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3.5 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800';

  return (
    <main className="space-y-7">
      <PageHeading eyebrow="PREFERENCES & SECURITY" icon={ShieldCheck} title="Settings" subtitle="Manage your account details and keep your account protected." />

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_1.15fr]">
        <section className={`${card} overflow-hidden`}>
          <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-6 text-white">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10"><UserRound size={23} /></div>
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-indigo-100">Account</span>
            </div>
            <h2 className="mt-6 text-xl font-black">{user?.name || 'Your account'}</h2>
            <p className="mt-1 break-all text-sm text-indigo-100">{user?.email || 'Email not available'}</p>
            <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-indigo-100"><Shield size={14} /> Your account information</div>
          </div>
          <div className="space-y-3 p-5">
            <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/70">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400"><UserRound size={18} /></div>
              <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Full name</p><p className="mt-1 truncate text-sm font-bold text-slate-800 dark:text-slate-200">{user?.name || 'Not available'}</p></div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/70">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400"><Mail size={18} /></div>
              <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Email address</p><p className="mt-1 break-all text-sm font-bold text-slate-800 dark:text-slate-200">{user?.email || 'Not available'}</p></div>
            </div>
          </div>
        </section>

        <section className={`${card} overflow-hidden`}>
          <div className="flex items-center gap-3 border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"><KeyRound size={21} /></div>
            <div><h2 className="font-extrabold text-slate-900 dark:text-white">Change password</h2><p className={`mt-1 text-xs ${muted}`}>Use a strong password you do not use elsewhere.</p></div>
          </div>

          <form onSubmit={submit} className="space-y-5 p-5 sm:p-6">
            <div>
              <label className="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-300">CURRENT PASSWORD</label>
              <div className="relative">
                <input name="current" type={showCurrent ? 'text' : 'password'} placeholder="Enter current password" required autoComplete="current-password" className={inputClass} />
                <button type="button" onClick={() => setShowCurrent(v => !v)} aria-label={showCurrent ? 'Hide current password' : 'Show current password'} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xl p-2 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-white">{showCurrent ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </div>
            </div>
            <div>
              <label className="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-300">NEW PASSWORD</label>
              <div className="relative">
                <input name="newPassword" type={showNew ? 'text' : 'password'} placeholder="Create a new password" minLength={8} required autoComplete="new-password" className={inputClass} />
                <button type="button" onClick={() => setShowNew(v => !v)} aria-label={showNew ? 'Hide new password' : 'Show new password'} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xl p-2 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-white">{showNew ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400"><Shield size={12} /> Minimum 8 characters.</p>
            </div>

            {note && <div role="status" className={`flex items-start gap-2 rounded-2xl px-4 py-3 text-sm font-semibold ${success ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400'}`}><CircleCheck size={17} className="mt-0.5 shrink-0" />{note}</div>}

            <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60">
              <KeyRound size={17} />{loading ? 'Updating password...' : 'Update password'}<ArrowUpRight size={16} className="ml-auto" />
            </button>
          </form>
        </section>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"><ShieldCheck size={18} /></div>
        <div><p className="text-sm font-bold text-slate-800 dark:text-slate-200">Security tip</p><p className={`mt-1 text-xs leading-5 ${muted}`}>Never share your password. A unique password helps protect your DailyTrack account.</p></div>
      </div>
    </main>
  );
}
