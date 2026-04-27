"use client";

import {
  FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { supabase } from "@/lib/supabase";

type Priority = "low" | "medium" | "high";
type Status = "not started" | "in progress" | "completed";

type Assignment = {
  id: string;
  title: string;
  course: string;
  dueDate: string;
  priority: Priority;
  status: Status;
};

/** Row shape returned by Supabase (Postgres uses snake_case column names). */
type AssignmentRow = {
  id: string;
  title: string;
  course: string;
  due_date: string;
  priority: string;
  status: string;
};

function mapRowToAssignment(row: AssignmentRow): Assignment {
  const raw = row.due_date;
  const dueDate =
    typeof raw === "string" && raw.length >= 10 ? raw.slice(0, 10) : raw;

  return {
    id: row.id,
    title: row.title,
    course: row.course,
    dueDate,
    priority: row.priority as Priority,
    status: row.status as Status,
  };
}

const emptyForm = {
  title: "",
  course: "",
  dueDate: "",
  priority: "medium" as Priority,
  status: "not started" as Status,
};

function priorityStyles(priority: Priority) {
  switch (priority) {
    case "low":
      return "bg-emerald-50 text-emerald-800 ring-emerald-600/15 dark:bg-emerald-950/40 dark:text-emerald-200 dark:ring-emerald-500/20";
    case "medium":
      return "bg-amber-50 text-amber-900 ring-amber-600/15 dark:bg-amber-950/40 dark:text-amber-100 dark:ring-amber-500/20";
    case "high":
      return "bg-rose-50 text-rose-900 ring-rose-600/15 dark:bg-rose-950/40 dark:text-rose-100 dark:ring-rose-500/20";
  }
}

function statusStyles(status: Status) {
  switch (status) {
    case "not started":
      return "bg-zinc-100 text-zinc-700 ring-zinc-500/15 dark:bg-zinc-800/80 dark:text-zinc-200 dark:ring-zinc-500/20";
    case "in progress":
      return "bg-sky-50 text-sky-900 ring-sky-600/15 dark:bg-sky-950/40 dark:text-sky-100 dark:ring-sky-500/20";
    case "completed":
      return "bg-violet-50 text-violet-900 ring-violet-600/15 dark:bg-violet-950/40 dark:text-violet-100 dark:ring-violet-500/20";
  }
}

function formatDueDate(isoDate: string) {
  const d = new Date(isoDate + "T12:00:00");
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const isFirstLoad = useRef(true);

  const refreshAssignments = useCallback(async () => {
    const showInitialSpinner = isFirstLoad.current;
    if (showInitialSpinner) {
      setIsLoading(true);
    }

    const { data, error } = await supabase
      .from("assignments")
      .select("*")
      .order("due_date", { ascending: true });

    if (showInitialSpinner) {
      setIsLoading(false);
      isFirstLoad.current = false;
    }

    if (error) {
      setLoadError(error.message);
      setAssignments([]);
      return;
    }

    setLoadError(null);
    setAssignments((data as AssignmentRow[] | null)?.map(mapRowToAssignment) ?? []);
  }, []);

  useEffect(() => {
    void refreshAssignments();
  }, [refreshAssignments]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.course.trim() || !form.dueDate) return;

    const { error } = await supabase.from("assignments").insert({
      title: form.title.trim(),
      course: form.course.trim(),
      due_date: form.dueDate,
      priority: form.priority,
      status: form.status,
    });

    if (error) {
      console.error(error);
      return;
    }

    setForm(emptyForm);
    await refreshAssignments();
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from("assignments").delete().eq("id", id);

    if (error) {
      console.error(error);
      return;
    }

    await refreshAssignments();
  }

  return (
    <div className="min-h-full flex-1 bg-zinc-50 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <header className="mb-10">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Assignments
          </h1>
          <p className="mt-2 max-w-xl text-sm text-zinc-600 dark:text-zinc-400">
            Add what you need to finish. Your list is saved in Supabase and loads
            whenever you open this page.
          </p>
        </header>

        <section
          aria-labelledby="add-heading"
          className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-6"
        >
          <h2 id="add-heading" className="text-base font-medium">
            New assignment
          </h2>
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Title
                <input
                  required
                  type="text"
                  value={form.title}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, title: e.target.value }))
                  }
                  placeholder="e.g. Problem set 4"
                  className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none ring-zinc-400/0 transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-400/30 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-500 dark:focus:ring-zinc-500/30"
                />
              </label>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Course
                <input
                  required
                  type="text"
                  value={form.course}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, course: e.target.value }))
                  }
                  placeholder="e.g. CS 101"
                  className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-400/30 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-500 dark:focus:ring-zinc-500/30"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 sm:col-span-1">
                Due date
                <input
                  required
                  type="date"
                  value={form.dueDate}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, dueDate: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-400/30 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:[color-scheme:dark] dark:focus:border-zinc-500 dark:focus:ring-zinc-500/30"
                />
              </label>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Priority
                <select
                  value={form.priority}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      priority: e.target.value as Priority,
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-400/30 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-500 dark:focus:ring-zinc-500/30"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </label>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Status
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      status: e.target.value as Status,
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-400/30 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-500 dark:focus:ring-zinc-500/30"
                >
                  <option value="not started">Not started</option>
                  <option value="in progress">In progress</option>
                  <option value="completed">Completed</option>
                </select>
              </label>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white dark:focus-visible:outline-zinc-100"
              >
                Add assignment
              </button>
            </div>
          </form>
        </section>

        <section aria-labelledby="list-heading" className="mt-10">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 id="list-heading" className="text-base font-medium">
              Your list
            </h2>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {assignments.length}{" "}
              {assignments.length === 1 ? "assignment" : "assignments"}
            </span>
          </div>

          {loadError ? (
            <p className="rounded-2xl border border-dashed border-red-300 bg-red-50/80 px-4 py-12 text-center text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
              Could not load assignments: {loadError}
            </p>
          ) : isLoading ? (
            <p className="rounded-2xl border border-dashed border-zinc-300 bg-white/60 px-4 py-12 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/40 dark:text-zinc-400">
              Loading assignments…
            </p>
          ) : assignments.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-zinc-300 bg-white/60 px-4 py-12 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/40 dark:text-zinc-400">
              No assignments yet. Fill out the form above to get started.
            </p>
          ) : (
            <ul className="space-y-3">
              {assignments.map((a) => (
                <li key={a.id}>
                  <article className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-sm transition hover:border-zinc-300/90 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700 sm:p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-semibold leading-snug text-zinc-900 dark:text-zinc-50">
                          {a.title}
                        </h3>
                        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                          {a.course}
                        </p>
                        <p className="mt-3 text-sm text-zinc-700 dark:text-zinc-300">
                          <span className="text-zinc-500 dark:text-zinc-500">
                            Due{" "}
                          </span>
                          {formatDueDate(a.dueDate)}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${priorityStyles(a.priority)}`}
                        >
                          {a.priority}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${statusStyles(a.status)}`}
                        >
                          {a.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDelete(a.id)}
                          aria-label={`Delete ${a.title}`}
                          className="inline-flex h-8 items-center justify-center rounded-lg border border-zinc-200 bg-transparent px-3 text-xs font-medium text-zinc-600 transition hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:outline-zinc-500"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
