
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Target,
  Trophy,
  CalendarDays,
  ChartNoAxesCombined,
  CheckCircle2,
  Sparkles,
  ArrowUpRight,
  CircleDashed,
} from "lucide-react";

const day = (d) => new Date(d).toLocaleDateString("en-CA");

function ProgressBar({ percent }) {
  return (
    <div
      className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-400 transition-all duration-700 ease-out"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

function CircularProgress({ percent }) {
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="9"
          className="text-white/15"
        />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="url(#progressGradient)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
        <defs>
          <linearGradient id="progressGradient">
            <stop offset="0%" stopColor="#a5b4fc" />
            <stop offset="100%" stopColor="#6ee7b7" />
          </linearGradient>
        </defs>
      </svg>

      <div className="absolute text-center text-white">
        <p className="text-3xl font-bold">{percent}%</p>
        <p className="text-xs text-indigo-100">Completed</p>
      </div>
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value, color, description }) {
  return (
    <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {value}
          </p>
        </div>

        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${color}`}>
          <Icon size={21} />
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
        {description}
      </p>
    </div>
  );
}

export default function Progress({
  tasks = [],
  days = [],
  map = {},
  today,
  records = [],
}) {
  const past = days.filter((d) => d <= today);

  const rows = tasks.map((t) => {
    const first = past.find(
      (d) => map[t._id + d] && map[t._id + d] !== "unmarked"
    );

    const created = day(t.createdAt);
    const start = first && first < created ? first : created;

    const possible = past.filter(
      (d) =>
        d >= start &&
        (t.isActive || (map[t._id + d] || "unmarked") !== "unmarked")
    ).length;

    const done = past.filter(
      (d) => map[t._id + d] === "completed"
    ).length;

    return {
      id: t._id,
      title: t.title,
      done,
      possible,
      percent: possible ? Math.round((100 * done) / possible) : 0,
    };
  });

  const done = rows.reduce((n, r) => n + r.done, 0);
  const possible = rows.reduce((n, r) => n + r.possible, 0);
  const total = possible ? Math.round((100 * done) / possible) : 0;

  // Previous month comparison
  const [y, m] = days[0]
    ? days[0].split("-").map(Number)
    : [new Date().getFullYear(), new Date().getMonth() + 1];

  const prevKey = day(new Date(y, m - 2, 1)).slice(0, 7);

  const before = records.filter(
    (r) =>
      r.status === "completed" &&
      r.date.startsWith(prevKey) &&
      +r.date.slice(8) <= past.length
  ).length;

  const diff = done - before;

  const differenceText =
    diff === 0
      ? "Same completions as"
      : `${Math.abs(diff)} ${diff > 0 ? "more" : "fewer"} completions than`;

  const comparisonColor =
    diff > 0
      ? "text-emerald-600 dark:text-emerald-400"
      : diff < 0
      ? "text-rose-600 dark:text-rose-400"
      : "text-slate-500 dark:text-slate-400";

  const ComparisonIcon =
    diff > 0 ? TrendingUp : diff < 0 ? TrendingDown : Minus;

  if (!possible) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
          <ChartNoAxesCombined size={30} />
        </div>

        <h2 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
          Your progress starts here
        </h2>

        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
          Complete your habits consistently and your achievements will appear here.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-7">

      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
              <ChartNoAxesCombined size={21} />
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Your Progress
            </h2>
          </div>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Every small step creates a better version of you.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <CalendarDays size={15} className="text-indigo-500" />
          This month
        </span>
      </div>

      {/* Main achievement */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-6 shadow-xl shadow-indigo-500/10 sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-emerald-300/10 blur-3xl" />

        <div className="relative grid items-center gap-8 sm:grid-cols-[1fr_auto]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-indigo-100">
              <Sparkles size={15} />
              MONTHLY ACHIEVEMENT
            </div>

            <h3 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Keep growing!
            </h3>

            <p className="mt-3 max-w-md text-sm leading-6 text-indigo-100">
              You have completed {done} out of {possible} possible habit-days.
              Stay consistent and keep moving towards your goals.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <div className="min-w-28 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-emerald-200">
                  <CheckCircle2 size={16} />
                  <span className="text-xs">Completed</span>
                </div>
                <p className="mt-2 text-2xl font-bold text-white">{done}</p>
              </div>

              <div className="min-w-28 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-indigo-200">
                  <CircleDashed size={16} />
                  <span className="text-xs">Remaining</span>
                </div>
                <p className="mt-2 text-2xl font-bold text-white">
                  {possible - done}
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-center sm:pr-5">
            <CircularProgress percent={total} />
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard
          icon={CheckCircle2}
          label="Total completed"
          value={done}
          description="Successfully completed habit-days"
          color="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
        />

        <SummaryCard
          icon={Target}
          label="Possible habit-days"
          value={possible}
          description="Total available habit-days"
          color="bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400"
        />

        <SummaryCard
          icon={Trophy}
          label="Overall achievement"
          value={`${total}%`}
          description="Your monthly completion rate"
          color="bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400"
        />
      </div>

      {/* Monthly comparison */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 ${comparisonColor}`}>
              <ComparisonIcon size={23} />
            </div>

            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">
                Monthly comparison
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Compared with the same days last month
              </p>
            </div>
          </div>

          <div className={`rounded-xl px-4 py-2 text-sm font-bold ${
            diff > 0
              ? "bg-emerald-50 dark:bg-emerald-500/10"
              : diff < 0
              ? "bg-rose-50 dark:bg-rose-500/10"
              : "bg-slate-100 dark:bg-slate-800"
          } ${comparisonColor}`}>
            {diff > 0 ? "+" : ""}{diff} completions
          </div>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {differenceText} the same days last month.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Previous month completions: {before}
          </p>
        </div>
      </div>

      {/* Individual habits */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
        <div className="mb-7 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Habit performance
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Your consistency, habit by habit.
            </p>
          </div>

          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
            <Target size={21} />
          </div>
        </div>

        <div className="space-y-5">
          {rows.filter((r) => r.possible > 0).map((r) => (
            <div
              key={r.id}
              className="rounded-2xl border border-slate-100 p-4 transition-colors hover:border-indigo-200 dark:border-slate-800 dark:hover:border-indigo-500/30 sm:p-5"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                    <CheckCircle2 size={19} />
                  </div>

                  <div className="min-w-0">
                    <h4 className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {r.title}
                    </h4>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {r.done} of {r.possible} days completed
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`text-lg font-bold ${
                    r.percent >= 75
                      ? "text-emerald-600 dark:text-emerald-400"
                      : r.percent >= 40
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-slate-500 dark:text-slate-400"
                  }`}>
                    {r.percent}%
                  </span>
                  <ArrowUpRight size={16} className="text-slate-400" />
                </div>
              </div>

              <ProgressBar percent={r.percent} />

              <div className="mt-3 flex justify-between text-xs text-slate-400 dark:text-slate-500">
                <span>Consistency</span>
                <span>
                  {r.percent >= 75
                    ? "Excellent work!"
                    : r.percent >= 40
                    ? "Good progress"
                    : "Keep improving"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </section>
  );
}
