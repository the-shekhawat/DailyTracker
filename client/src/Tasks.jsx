
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Check,
  ListTodo,
  Clock,
  Target,
  BriefcaseBusiness,
  BookOpen,
  Dumbbell,
  UserRound,
  CalendarDays,
  Flag,
  Sparkles,
  Bell,
  RotateCcw,
} from "lucide-react";

import { api, msg } from "./api";

const options = {
  category: ["Study", "Fitness", "Personal", "Work"],
  priority: ["Low", "Medium", "High"],
  frequency: ["Daily", "Weekly", "Custom"],
};

const blank = {
  title: "",
  description: "",
  category: "Personal",
  priority: "Medium",
  frequency: "Daily",
  reminder: "",
};

const categoryStyles = {
  Study: {
    icon: BookOpen,
    color: "text-blue-600 bg-blue-100 dark:bg-blue-500/10 dark:text-blue-400",
    dot: "bg-blue-500",
  },
  Fitness: {
    icon: Dumbbell,
    color: "text-orange-600 bg-orange-100 dark:bg-orange-500/10 dark:text-orange-400",
    dot: "bg-orange-500",
  },
  Personal: {
    icon: UserRound,
    color: "text-pink-600 bg-pink-100 dark:bg-pink-500/10 dark:text-pink-400",
    dot: "bg-pink-500",
  },
  Work: {
    icon: BriefcaseBusiness,
    color: "text-violet-600 bg-violet-100 dark:bg-violet-500/10 dark:text-violet-400",
    dot: "bg-violet-500",
  },
};

const priorityStyles = {
  Low: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  Medium: "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  High: "bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400",
};

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {label}
        </p>
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={20} />
        </div>
      </div>
      <h3 className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">
        {value}
      </h3>
    </div>
  );
}

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(blank);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState("");

  const editing = Boolean(form._id);

  const load = async () => {
    try {
      const response = await api.get("/tasks");
      setTasks(response.data.filter((t) => t.isActive));
      setError("");
    } catch (e) {
      setError(msg(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const shown = useMemo(() => {
    const query = q.trim().toLowerCase();

    return tasks.filter((t) =>
      `${t.title} ${t.category} ${t.priority} ${t.description || ""}`
        .toLowerCase()
        .includes(query)
    );
  }, [tasks, q]);

  const highPriority = tasks.filter(
    (t) => t.priority === "High"
  ).length;

  const today = new Date().toLocaleDateString('en-CA'); // local date, not UTC

  async function save(e) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      if (editing) {
        await api.put(`/tasks/${form._id}`, form);
      } else {
        await api.post("/tasks", form);
      }

      setForm(blank);
      await load();
    } catch (err) {
      setError(msg(err));
    } finally {
      setSaving(false);
    }
  }

  async function remove(t) {
    if (!confirm(`Delete "${t.title}"? Past records are kept.`)) {
      return;
    }

    setDeleting(t._id);
    setError("");

    try {
      await api.delete(`/tasks/${t._id}`);

      if (editing && form._id === t._id) {
        setForm(blank);
      }

      await load();
    } catch (e) {
      setError(msg(e));
    } finally {
      setDeleting("");
    }
  }

  const updateField = (key) => (e) => {
    setForm((old) => ({
      ...old,
      [key]: e.target.value,
    }));
  };

  function editTask(task) {
    setForm({
      ...blank,
      ...task,
      reminder: task.reminder || "",
    });

    setError("");

    document.getElementById("task-form")?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }

  function cancelEdit() {
    setForm(blank);
    setError("");
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#080d19] text-slate-900 dark:text-slate-100 transition-colors duration-300">

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">

        {/* Page heading */}
        <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 text-sm font-semibold">
              <Sparkles size={16} />
              YOUR PRODUCTIVITY SPACE
            </div>

            <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight">
              My Tasks
            </h1>

            <p className="mt-2 text-slate-500 dark:text-slate-400">
              Organize your work, manage priorities and stay productive.
            </p>
          </div>

          <button
            onClick={() => {
              cancelEdit();
              document.getElementById("task-form")?.scrollIntoView({
                behavior: "smooth",
              });
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-700"
          >
            <Plus size={19} />
            Create new task
          </button>
        </section>

        {/* Stats */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            icon={ListTodo}
            label="Total active tasks"
            value={tasks.length}
            color="bg-indigo-100 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400"
          />

          <StatCard
            icon={Flag}
            label="High priority"
            value={highPriority}
            color="bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400"
          />

          <StatCard
            icon={Target}
            label="Categories"
            value={new Set(tasks.map((t) => t.category)).size}
            color="bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
          />
        </section>

        {/* Form */}
        <section
          id="task-form"
          className="overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 sm:px-7 py-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-100 dark:bg-indigo-500/10 p-3 text-indigo-600 dark:text-indigo-400">
                {editing ? <Pencil size={21} /> : <Plus size={21} />}
              </div>

              <div>
                <h2 className="font-bold text-lg">
                  {editing ? "Edit task" : "Create a new task"}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {editing
                    ? "Update your task details."
                    : "Add something meaningful to your day."}
                </p>
              </div>
            </div>

            {editing && (
              <button
                onClick={cancelEdit}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Cancel editing"
              >
                <X size={20} />
              </button>
            )}
          </div>

          <form onSubmit={save} className="p-5 sm:p-7 space-y-5">

            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-semibold">
                  Task title <span className="text-rose-500">*</span>
                </label>
                <input
                  placeholder="e.g. Complete DSA practice"
                  value={form.title}
                  onChange={updateField("title")}
                  required
                  maxLength={100}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 placeholder:text-slate-400"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">
                  Description
                </label>
                <input
                  placeholder="What do you want to accomplish?"
                  value={form.description}
                  onChange={updateField("description")}
                  maxLength={500}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Object.entries(options).map(([key, list]) => (
                <div key={key} className="space-y-2">
                  <label className="text-sm font-semibold capitalize">
                    {key}
                  </label>

                  <select
                    aria-label={key}
                    value={form[key]}
                    onChange={updateField(key)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  >
                    {list.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              ))}

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <Bell size={15} className="text-indigo-500" />
                  Reminder
                </label>

                <input
                  type="time"
                  value={form.reminder || ""}
                  onChange={updateField("reminder")}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {saving ? (
                  <RotateCcw size={17} className="animate-spin" />
                ) : (
                  <Check size={18} />
                )}
                {saving
                  ? "Saving..."
                  : editing
                  ? "Save changes"
                  : "Add task"}
              </button>

              {editing && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 px-6 py-3 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Task list */}
        <section className="space-y-5">

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">All tasks</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {shown.length} tasks found
              </p>
            </div>

            <div className="relative w-full sm:w-80">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                placeholder="Search your tasks..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 py-3 pl-11 pr-4 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>
          </div>

          {loading ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-10 text-center text-slate-500">
              Loading your tasks...
            </div>
          ) : shown.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-14 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500">
                <ListTodo size={30} />
              </div>

              <h3 className="text-lg font-bold">
                {q ? "No matching tasks" : "No tasks yet"}
              </h3>

              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                {q
                  ? "Try another search term."
                  : "Create your first task and start organizing your day."}
              </p>

              {q && (
                <button
                  onClick={() => setQ("")}
                  className="mt-4 text-sm font-semibold text-indigo-600 dark:text-indigo-400"
                >
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {shown.map((task) => {
                const category =
                  categoryStyles[task.category] ||
                  categoryStyles.Personal;

                const CategoryIcon = category.icon;

                return (
                  <article
                    key={task._id}
                    className="group relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/5"
                  >
                    <div className={`absolute left-0 top-0 h-full w-1 ${category.dot}`} />

                    <div className="flex items-start gap-4">
                      <div className={`shrink-0 rounded-xl p-3 ${category.color}`}>
                        <CategoryIcon size={22} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="break-words text-base font-bold text-slate-900 dark:text-white">
                          {task.title}
                        </h3>

                        <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-2">
                          {task.description || "No description added."}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${category.color}`}>
                            {task.category}
                          </span>

                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityStyles[task.priority] || priorityStyles.Medium}`}>
                            {task.priority} priority
                          </span>

                          <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                            {task.frequency}
                          </span>
                        </div>

                        {task.reminder && (
                          <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <Clock size={14} className="text-indigo-500" />
                            Reminder at {task.reminder}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800 pt-4">
                      <button
                        onClick={() => editTask(task)}
                        className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 transition hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-400"
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      <button
                        onClick={() => remove(task)}
                        disabled={deleting === task._id}
                        className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-rose-500 transition hover:bg-rose-50 dark:hover:bg-rose-500/10 disabled:opacity-50"
                      >
                        <Trash2 size={15} />
                        {deleting === task._id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer className="border-t border-slate-200 dark:border-slate-800 pt-6 text-center text-xs text-slate-400">
          DailyTrack · Plan better. Focus more. Achieve more.
        </footer>

      </main>
    </div>
  );
}
