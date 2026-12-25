
import { useEffect, useState } from 'react';

import {
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  Download,
  CalendarDays,
  Target,
  Flame,
  ListTodo,
  CircleCheck,
  Clock,
  Sparkles,
  TrendingUp,
  ArrowUpRight,
  Activity,
  Sprout,
  CalendarCheck,
  RefreshCw
} from 'lucide-react';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';

import { api, msg } from './api';
import Celebrate from './Celebrate';
import Progress from './Progress';
import Tree from './Tree';

// ---------------- HELPERS ----------------

const iso = d =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const shift = (d, n) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

const tint = {
  Study: 'bg-sky-500',
  Fitness: 'bg-orange-500',
  Personal: 'bg-fuchsia-500',
  Work: 'bg-indigo-500'
};

const next = {
  unmarked: 'completed',
  completed: 'missed',
  missed: 'unmarked'
};

const color = {
  completed:
    'bg-emerald-500 text-white shadow-sm shadow-emerald-500/20 hover:bg-emerald-600',
  missed:
    'bg-rose-500 text-white shadow-sm shadow-rose-500/20 hover:bg-rose-600',
  unmarked:
    'bg-slate-100 text-slate-400 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
};

// ---------------- STAT CARD ----------------

function StatCard({
  icon: Icon,
  label,
  value,
  subtitle,
  iconColor,
  accent
}) {
  return (
    <div className="
      group relative overflow-hidden
      rounded-2xl border border-slate-200/70
      bg-white p-5 shadow-sm
      transition-all duration-300
      hover:-translate-y-1 hover:shadow-lg
      dark:border-slate-800 dark:bg-slate-900
    ">
      <div className={`
        absolute -right-8 -top-8 h-28 w-28
        rounded-full opacity-[0.06]
        transition-transform duration-500
        group-hover:scale-150 ${accent}
      `} />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {label}
          </p>

          <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white">
            {value}
          </h3>
        </div>

        <div className={`rounded-2xl p-3 ${iconColor}`}>
          <Icon size={21} />
        </div>
      </div>

      <div className="relative mt-4 flex items-center justify-between">
        <p className="text-xs text-slate-400 dark:text-slate-500">
          {subtitle}
        </p>

        <ArrowUpRight
          size={16}
          className="text-slate-300 transition group-hover:text-emerald-500"
        />
      </div>
    </div>
  );
}

// ---------------- SECTION TITLE ----------------

function SectionTitle({ title, subtitle, icon: Icon }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      {Icon && (
        <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
          <Icon size={20} />
        </div>
      )}

      <div>
        <h2 className="text-lg font-bold tracking-tight text-slate-800 dark:text-white md:text-xl">
          {title}
        </h2>

        {subtitle && (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 md:text-sm">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

// ---------------- MAIN COMPONENT ----------------

export default function Tracker({ user }) {
  const today = new Date();

  const [month, setMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const [tasks, setTasks] = useState([]);
  const [all, setAll] = useState(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState('');
  const [party, setParty] = useState(null);

  // ---------------- FETCH DATA ----------------

  useEffect(() => {
    let mounted = true;

    Promise.all([
      api.get('/tasks'),
      api.get('/status')
    ])
      .then(([t, s]) => {
        if (!mounted) return;
        setTasks(t.data);
        setAll(s.data);
      })
      .catch(e => {
        if (mounted) {
          setNote(msg(e));
          setAll([]);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  // ---------------- LOADING ----------------

  if (!all) {
    return (
      <div className="grid min-h-96 place-items-center rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-emerald-50 dark:bg-emerald-500/10">
            <RefreshCw className="animate-spin text-emerald-600 dark:text-emerald-400" size={27} />
          </div>

          <h3 className="mt-5 font-bold text-slate-800 dark:text-white">
            Preparing your dashboard
          </h3>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {note || 'Loading your daily progress...'}
          </p>
        </div>
      </div>
    );
  }

  // ---------------- CALCULATIONS ----------------

  const key = iso(month).slice(0, 7);

  const days = Array.from(
    {
      length: new Date(
        month.getFullYear(),
        month.getMonth() + 1,
        0
      ).getDate()
    },
    (_, i) => `${key}-${String(i + 1).padStart(2, '0')}`
  );

  const map = Object.fromEntries(
    all.map(s => [s.taskId + s.date, s.status])
  );

  const rows = tasks.filter(t =>
    t.isActive ||
    all.some(s =>
      s.taskId === t._id &&
      s.date.startsWith(key) &&
      s.status !== 'unmarked'
    )
  );

  const active = tasks.filter(t => t.isActive);

  const done = new Set(
    all.filter(s => s.status === 'completed').map(s => s.date)
  );

  const doneToday = active.filter(
    t => map[t._id + iso(today)] === 'completed'
  ).length;

  // Longest streak

  let longest = 0;
  let run = 0;
  let prev = '';

  [...done].sort().forEach(d => {
    run = prev && iso(shift(new Date(prev + 'T00:00'), 1)) === d
      ? run + 1
      : 1;

    longest = Math.max(longest, run);
    prev = d;
  });

  // Current streak

  let streak = 0;

  for (
    let d = done.has(iso(today)) ? today : shift(today, -1);
    done.has(iso(d));
    d = shift(d, -1)
  ) {
    streak++;
  }

  // Monthly completion

  const marked = all.filter(
    s => s.date.startsWith(key) && s.status !== 'unmarked'
  );

  const percent = marked.length
    ? Math.round(
        100 * marked.filter(s => s.status === 'completed').length / marked.length
      )
    : 0;

  // Weekly activity

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = shift(today, i - 6);

    return {
      day: d.toLocaleDateString(undefined, { weekday: 'short' }),
      completed: all.filter(
        s => s.date === iso(d) && s.status === 'completed'
      ).length
    };
  });

  // ---------------- TOGGLE TASK ----------------

  async function toggle(taskId, date) {
    const current = map[taskId + date] || 'unmarked';

    setSaving(taskId + date);
    setNote('');

    try {
      const { data } = await api.post('/status', {
        taskId,
        date,
        status: next[current]
      });

      setAll(a => [
        ...a.filter(s => !(s.taskId === taskId && s.date === date)),
        data
      ]);

      setNote('Changes saved successfully');

      if (data.status === 'completed') {
        const total =
          all.filter(s => s.status === 'completed').length + 1;

        const dayDone =
          date === iso(today) &&
          active.every(
            t => t._id === taskId ||
            map[t._id + date] === 'completed'
          );

        const grew = [1, 10, 30, 60, 100].includes(total);

        const name = tasks.find(t => t._id === taskId)?.title;

        setParty({
          id: Date.now(),
          big: dayDone || grew,
          title: dayDone
            ? 'All done for today!'
            : grew
              ? 'Your tree grew!'
              : 'Well done!',
          text: dayDone
            ? 'Your tree is happy and fully watered.'
            : grew
              ? `${total} completed tasks so far.`
              : `You watered your tree with "${name}".`
        });
      } else {
        setParty(null);
      }
    } catch (e) {
      setNote(msg(e));
    } finally {
      setSaving('');
    }
  }

  // ---------------- EXPORT CSV ----------------

  function exportCsv() {
    const safe = v =>
      `"${String(v)
        .replace(/^[=+\-@]/, "'$&")
        .replace(/"/g, '""')}"`;

    const csv = [
      ['Task', ...days],
      ...rows.map(t => [
        t.title,
        ...days.map(d => map[t._id + d] || 'unmarked')
      ])
    ]
      .map(r => r.map(safe).join(','))
      .join('\n');

    const a = document.createElement('a');
    const url = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    );

    a.href = url;
    a.download = `dailytrack-${key}.csv`;
    a.click();

    URL.revokeObjectURL(url);
  }

  const move = n => setMonth(
    new Date(month.getFullYear(), month.getMonth() + n, 1)
  );

  const isCurrentMonth =
    month.getFullYear() === today.getFullYear() &&
    month.getMonth() === today.getMonth();

  // ---------------- UI ----------------

  return (
    <div className="space-y-8 pb-10 text-slate-800 dark:text-slate-100">

      {party && (
        <Celebrate
          party={party}
          onEnd={() => setParty(null)}
        />
      )}

      {/* HERO */}

      <section className="
        relative isolate overflow-hidden
        rounded-[28px] bg-gradient-to-br
        from-emerald-950 via-emerald-900 to-teal-800
        p-6 text-white shadow-xl shadow-emerald-950/10
        md:p-9
      ">
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border-[45px] border-white/[0.04]" />
        <div className="pointer-events-none absolute -bottom-40 right-28 h-72 w-72 rounded-full bg-teal-300/10 blur-2xl" />
        <div className="pointer-events-none absolute left-1/3 top-0 h-40 w-40 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="relative z-10 flex flex-col items-center justify-between gap-8 md:flex-row">
          <div className="w-full flex-1">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-[11px] font-bold tracking-wider text-emerald-100">
              <Sparkles size={14} />
              YOUR PERSONAL PRODUCTIVITY SPACE
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
              Hello, {user?.name?.split(' ')[0] || 'there'} 👋
            </h1>

            <p className="mt-3 text-sm text-emerald-100/80 md:text-base">
              {today.toLocaleDateString(undefined, {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
            </p>

            <p className="mt-5 max-w-lg text-sm leading-relaxed text-emerald-50/90 md:text-base">
              {!active.length
                ? 'Start your journey by adding your first task.'
                : doneToday === active.length
                  ? 'Amazing! You completed all your tasks today. Keep up the great work!'
                  : `You have ${active.length - doneToday} tasks remaining today. Every small step counts!`
              }
            </p>

            <div className="mt-7 max-w-sm">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-emerald-100">
                <span>Today's progress</span>
                <span>
                  {active.length
                    ? Math.round(doneToday / active.length * 100)
                    : 0}%
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-lime-300 transition-all duration-700"
                  style={{
                    width: `${active.length ? doneToday / active.length * 100 : 0}%`
                  }}
                />
              </div>
            </div>
          </div>

          <div className="relative shrink-0 rounded-[28px] border border-white/10 bg-white/10 p-4 shadow-2xl backdrop-blur-md">
            <Tree water={all.filter(s => s.status === 'completed').length} />
          </div>
        </div>
      </section>

      {/* OVERVIEW */}

      <section>
        <SectionTitle
          title="Your Overview"
          subtitle="A snapshot of your daily performance."
          icon={Activity}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            icon={ListTodo}
            label="Active Tasks"
            value={active.length}
            subtitle="Tasks in your routine"
            iconColor="bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400"
            accent="bg-indigo-500"
          />

          <StatCard
            icon={CircleCheck}
            label="Completed Today"
            value={doneToday}
            subtitle="Successfully completed"
            iconColor="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
            accent="bg-emerald-500"
          />

          <StatCard
            icon={Clock}
            label="Pending Today"
            value={active.length - doneToday}
            subtitle="Tasks still remaining"
            iconColor="bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400"
            accent="bg-orange-500"
          />

          <StatCard
            icon={Target}
            label="Monthly Completion"
            value={`${percent}%`}
            subtitle="Your monthly performance"
            iconColor="bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400"
            accent="bg-sky-500"
          />

          <StatCard
            icon={Flame}
            label="Current Streak"
            value={`${streak} days`}
            subtitle="Consecutive productive days"
            iconColor="bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400"
            accent="bg-rose-500"
          />

          <StatCard
            icon={TrendingUp}
            label="Longest Streak"
            value={`${longest} days`}
            subtitle="Your personal best"
            iconColor="bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400"
            accent="bg-violet-500"
          />
        </div>
      </section>

      {/* HABIT CALENDAR */}

      <section className="
        overflow-hidden rounded-3xl
        border border-slate-200/70 bg-white
        p-5 shadow-sm dark:border-slate-800
        dark:bg-slate-900 md:p-7
      ">
        <div className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <SectionTitle
            title="Habit Calendar"
            subtitle="Build consistency, one day at a time."
            icon={CalendarDays}
          />

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={() => move(-1)}
              aria-label="Previous month"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ChevronLeft size={19} />
            </button>

            <div className="min-w-36 rounded-xl bg-slate-50 px-4 py-2.5 text-center text-sm font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              {month.toLocaleDateString(undefined, {
                month: 'long',
                year: 'numeric'
              })}
            </div>

            <button
              onClick={() => move(1)}
              aria-label="Next month"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ChevronRight size={19} />
            </button>

            {!isCurrentMonth && (
              <button
                onClick={() => setMonth(new Date(today.getFullYear(), today.getMonth(), 1))}
                className="ml-1 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400"
              >
                Today
              </button>
            )}
          </div>
        </div>

        {/* LEGEND + EXPORT */}

        <div className="mb-5 flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 dark:border-slate-800 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-x-5 gap-y-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-2">
              <span className="grid h-5 w-5 place-items-center rounded-md bg-emerald-500 text-white">
                <Check size={12} />
              </span>
              Completed
            </span>

            <span className="flex items-center gap-2">
              <span className="grid h-5 w-5 place-items-center rounded-md bg-rose-500 text-white">
                <X size={12} />
              </span>
              Missed
            </span>

            <span className="flex items-center gap-2">
              <span className="h-5 w-5 rounded-md bg-slate-200 dark:bg-slate-700" />
              Unmarked
            </span>
          </div>

          <button
            onClick={exportCsv}
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/15 transition hover:-translate-y-0.5 hover:bg-emerald-700"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>

        <p
          role="status"
          aria-live="polite"
          className={`mb-3 min-h-5 text-xs ${
            note && note !== 'Changes saved successfully'
              ? 'text-rose-500'
              : 'text-emerald-600 dark:text-emerald-400'
          }`}
        >
          {saving ? 'Saving your changes...' : note}
        </p>

        {!rows.length ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-16 text-center dark:border-slate-700 dark:bg-slate-800/50">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-white text-emerald-500 shadow-sm dark:bg-slate-800">
              <CalendarDays size={29} />
            </div>

            <h3 className="mt-5 font-bold text-slate-800 dark:text-white">
              No tasks to display
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Add your first habit or task to start building your daily tracking history.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-100 dark:border-slate-800">
            <table className="w-full min-w-max border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/80">
                  <th className="sticky left-0 z-20 min-w-48 border-b border-slate-100 bg-slate-50 px-4 py-4 text-left text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:border-slate-700 dark:bg-slate-800">
                    Task / Habit
                  </th>

                  {days.map(d => (
                    <th
                      key={d}
                      className={`min-w-11 border-b border-slate-100 px-1 py-4 text-center text-xs font-bold dark:border-slate-700 ${
                        d === iso(today)
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      <div>{+d.slice(8)}</div>
                      {d === iso(today) && (
                        <div className="mx-auto mt-1 h-1 w-1 rounded-full bg-emerald-500" />
                      )}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {rows.map(t => (
                  <tr
                    key={t._id}
                    className="group transition hover:bg-slate-50/80 dark:hover:bg-slate-800/50"
                  >
                    <th className="sticky left-0 z-10 border-b border-slate-100 bg-white px-4 py-3 text-left dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-center gap-3">
                        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${tint[t.category] || 'bg-slate-400'}`} />

                        <span className="max-w-40 truncate text-sm font-semibold text-slate-700 dark:text-slate-200">
                          {t.title}
                        </span>
                      </div>
                    </th>

                    {days.map(d => {
                      const s = map[t._id + d] || 'unmarked';

                      return (
                        <td
                          key={d}
                          className="border-b border-slate-100 px-1 py-2 text-center dark:border-slate-800"
                        >
                          <button
                            aria-label={`${t.title}, ${d}: ${s}`}
                            disabled={!!saving || !t.isActive || d > iso(today)}
                            onClick={() => toggle(t._id, d)}
                            className={`
                              mx-auto grid h-8 w-8 place-items-center
                              rounded-lg transition-all duration-200
                              hover:scale-110 active:scale-90
                              focus:outline-none focus:ring-2 focus:ring-emerald-400
                              disabled:cursor-not-allowed disabled:opacity-35
                              ${color[s]}
                              ${d === iso(today) ? 'ring-1 ring-emerald-300 ring-offset-1 dark:ring-offset-slate-900' : ''}
                            `}
                          >
                            {s === 'completed' && <Check size={15} strokeWidth={3} />}
                            {s === 'missed' && <X size={15} strokeWidth={3} />}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
          Tip: Click a date cell to cycle between completed, missed, and unmarked.
        </p>
      </section>

      {/* PROGRESS */}

      <section>
        <SectionTitle
          title="Your Progress"
          subtitle="See how consistently you complete your habits."
          icon={Target}
        />

        <Progress
          tasks={rows}
          days={days}
          map={map}
          today={iso(today)}
          records={all}
        />
      </section>

      {/* WEEKLY ACTIVITY */}

      <section className="
        rounded-3xl border border-slate-200/70
        bg-white p-5 shadow-sm
        dark:border-slate-800 dark:bg-slate-900
        md:p-7
      ">
        <div className="mb-7 flex items-center justify-between">
          <SectionTitle
            title="Weekly Activity"
            subtitle="Your completed tasks over the last seven days."
            icon={TrendingUp}
          />

          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
            <Activity size={21} />
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={week}
              barSize={32}
              margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="4 4"
                vertical={false}
                stroke="#94a3b8"
                opacity={0.15}
              />

              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--chart-text)', fontSize: 12 }}
                dy={10}
              />

              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--chart-text)', fontSize: 12 }}
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--chart-tooltip-bg)',
                  border: '1px solid var(--chart-tooltip-border)',
                  borderRadius: '14px',
                  color: 'var(--chart-tooltip-text)',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.08)'
                }}
                cursor={{ fill: '#64748b', opacity: 0.07 }}
              />

              <Bar
                dataKey="completed"
                name="Completed tasks"
                fill="#10b981"
                radius={[8, 8, 3, 3]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* BOTTOM MESSAGE */}

      <div className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 dark:border-emerald-500/10 dark:bg-emerald-500/5">
        <div className="rounded-xl bg-emerald-100 p-2 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
          <Sprout size={20} />
        </div>

        <div>
          <p className="text-sm font-bold text-emerald-900 dark:text-emerald-300">
            Progress, not perfection.
          </p>
          <p className="mt-0.5 text-xs text-emerald-700/80 dark:text-emerald-400/70">
            Every small action you take today builds a better tomorrow.
          </p>
        </div>
      </div>

    </div>
  );
}
