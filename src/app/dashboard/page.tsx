"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { supabase } from "@/lib/supabase";

type Assignment = {
  id: string;
  status: string;
  priority: string;
  [key: string]: unknown;
};

function tallyAssignments(rows: Assignment[]) {
  let completed = 0;
  let inProgress = 0;
  let notStarted = 0;
  let low = 0;
  let medium = 0;
  let high = 0;

  for (const row of rows) {
    if (row.status === "completed") completed++;
    else if (row.status === "in progress") inProgress++;
    else if (row.status === "not started") notStarted++;

    if (row.priority === "low") low++;
    else if (row.priority === "medium") medium++;
    else if (row.priority === "high") high++;
  }

  return {
    total: rows.length,
    completed,
    inProgress,
    notStarted,
    low,
    medium,
    high,
  };
}

function tooltipDisplay(value: unknown, unit: string): [number | string, string] {
  if (value == null) return [0, unit];
  if (Array.isArray(value)) return [value[0] ?? 0, unit];
  if (typeof value === "number" || typeof value === "string") return [value, unit];
  return [0, unit];
}

type WeeklyPlanSection = {
  day: string;
  focus: string;
  tasks: string[];
};

function splitWeeklyPlan(plan: string): WeeklyPlanSection[] {
  const cleaned = plan
    .replace(/-+/g, "") // removes ----
    .replace(/\*\*/g, "")
    .replace(/###/g, "")
    .replace(/#/g, "")
    .replace(/\[/g, "")
    .replace(/\]/g, "")
    .replace(/{/g, "")
    .replace(/}/g, "")
    .trim();

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

  const sections = days
    .map((day, index) => {
      const start = cleaned.indexOf(day);
      if (start === -1) return null;

      const nextDay = days[index + 1];
      const end = nextDay ? cleaned.indexOf(nextDay) : cleaned.length;

      const sectionText = cleaned
        .slice(start, end === -1 ? cleaned.length : end)
        .trim();

      const parsedTasks =
        sectionText
          .split("Tasks:")[1]
          ?.split("\n")
          .map((t) => t.replace(/\d+\./g, "").replace(/•/g, "").trim())
          .filter((t) => t.length > 0) ?? [];

      return {
        day,
        focus: sectionText.match(/Focus:\s*(.*)/)?.[1] || "",
        tasks: parsedTasks,
      };
    })
    .filter((section): section is WeeklyPlanSection => section !== null);

  return sections.length > 0
    ? sections
    : [
        {
          day: "Weekly Plan",
          focus: cleaned,
          tasks: [],
        },
      ];
}

export default function DashboardPage() {
  const [rows, setRows] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [insightText, setInsightText] = useState<string | null>(null);
  const [insightLoading, setInsightLoading] = useState(false);
  const [insightError, setInsightError] = useState<string | null>(null);

  const [weeklyPlanText, setWeeklyPlanText] = useState<string | null>(null);
  const [weeklyPlanLoading, setWeeklyPlanLoading] = useState(false);
  const [weeklyPlanError, setWeeklyPlanError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAssignments() {
      setLoading(true);

      const { data, error: fetchError } = await supabase
        .from("assignments")
        .select("*");

      setLoading(false);

      if (fetchError) {
        setError(fetchError.message);
        setRows([]);
        return;
      }

      setError(null);
      setRows((data as Assignment[] | null) ?? []);
    }

    void fetchAssignments();
  }, []);

  const stats = tallyAssignments(rows);

  async function handleGenerateInsights() {
    setInsightError(null);
    setInsightLoading(true);

    try {
      const res = await fetch("/api/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          totalAssignments: stats.total,
          completed: stats.completed,
          inProgress: stats.inProgress,
          notStarted: stats.notStarted,
          byPriority: {
            low: stats.low,
            medium: stats.medium,
            high: stats.high,
          },
        }),
      });

      const data = (await res.json()) as { insight?: string; error?: string };

      if (!res.ok) {
        setInsightError(data.error ?? "Could not generate insights.");
        return;
      }

      setInsightText(data.insight ?? "");
    } catch {
      setInsightError("Something went wrong. Check your connection and try again.");
    } finally {
      setInsightLoading(false);
    }
  }

  async function handleGenerateWeeklyPlan() {
    setWeeklyPlanError(null);
    setWeeklyPlanLoading(true);

    try {
      const res = await fetch("/api/weekly-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignments: rows }),
      });

      const data = (await res.json()) as { plan?: string; error?: string };

      if (!res.ok) {
        setWeeklyPlanError(data.error ?? "Could not generate weekly plan.");
        return;
      }

      setWeeklyPlanText(data.plan ?? "");
    } catch {
      setWeeklyPlanError("Something went wrong. Check your connection and try again.");
    } finally {
      setWeeklyPlanLoading(false);
    }
  }

  const statusBars = [
    { name: "Not started", count: stats.notStarted, fill: "#a1a1aa" },
    { name: "In progress", count: stats.inProgress, fill: "#0ea5e9" },
    { name: "Completed", count: stats.completed, fill: "#8b5cf6" },
  ];

  const prioritySlices = [
    { name: "Low", value: stats.low, fill: "#10b981" },
    { name: "Medium", value: stats.medium, fill: "#f59e0b" },
    { name: "High", value: stats.high, fill: "#f43f5e" },
  ];

  const weeklyPlanSections: WeeklyPlanSection[] = weeklyPlanText
    ? splitWeeklyPlan(weeklyPlanText)
    : [];
  return (
    <div className="min-h-full flex-1 bg-zinc-50 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <header className="mb-10">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Analytics
          </h1>
          <p className="mt-2 max-w-lg text-sm text-zinc-600 dark:text-zinc-400">
            Overview of your assignments by status and priority.
          </p>
        </header>

        {error ? (
          <div
            role="alert"
            className="rounded-2xl border border-dashed border-red-300 bg-red-50/90 px-6 py-12 text-center text-sm text-red-900 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-100"
          >
            <p className="font-medium">Something went wrong</p>
            <p className="mt-2 text-red-800/90 dark:text-red-200/90">{error}</p>
          </div>
        ) : loading ? (
          <p className="rounded-2xl border border-dashed border-zinc-300 bg-white/70 px-6 py-14 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/50 dark:text-zinc-400">
            Loading…
          </p>
        ) : (
          <>
            <section
              aria-labelledby="ai-insights-heading"
              className="mb-10 rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-6"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2
                    id="ai-insights-heading"
                    className="text-base font-semibold tracking-tight"
                  >
                    AI Insights
                  </h2>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    Get a short coaching note based on your current assignment stats.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void handleGenerateInsights()}
                  disabled={insightLoading}
                  className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
                >
                  {insightLoading ? "Generating…" : "Generate Insights"}
                </button>
              </div>

              <div className="mt-5 space-y-3">
                {insightLoading && (
                  <div
                    className="rounded-xl border border-zinc-200/90 bg-zinc-50/80 px-4 py-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950/50 dark:text-zinc-400"
                    role="status"
                    aria-live="polite"
                  >
                    Generating your insights…
                  </div>
                )}

                {insightError && !insightLoading && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50/90 px-4 py-3 text-sm text-red-900 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-100"
                  >
                    {insightError}
                  </div>
                )}

                {insightText != null && insightText !== "" && !insightLoading && (
                  <div className="rounded-2xl border border-violet-200/80 bg-gradient-to-b from-violet-50/90 to-white px-5 py-5 text-sm leading-relaxed text-zinc-800 shadow-sm dark:border-violet-900/40 dark:from-violet-950/40 dark:to-zinc-900 dark:text-zinc-200">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-violet-700 dark:text-violet-300">
                      Personalized Insight
                    </p>
                    <p className="whitespace-pre-line leading-7">{insightText}</p>
                  </div>
                )}

                {insightText === "" && !insightLoading && !insightError && (
                  <p className="rounded-xl border border-zinc-200 bg-zinc-50/80 px-4 py-4 text-center text-sm text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900/40 dark:text-zinc-400">
                    No insight text came back. Try generating again.
                  </p>
                )}

                {insightText === null && !insightLoading && !insightError && (
                  <p className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50 px-4 py-6 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/30 dark:text-zinc-400">
                    Press{" "}
                    <span className="font-medium text-zinc-700 dark:text-zinc-300">
                      Generate Insights
                    </span>{" "}
                    to see suggestions tailored to your workload.
                  </p>
                )}
              </div>
            </section>

            <section
              aria-labelledby="ai-weekly-plan-heading"
              className="mb-10 rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-6"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2
                    id="ai-weekly-plan-heading"
                    className="text-base font-semibold tracking-tight"
                  >
                    AI Weekly Plan
                  </h2>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    Build a focused Monday to Friday plan from your current assignments.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void handleGenerateWeeklyPlan()}
                  disabled={weeklyPlanLoading}
                  className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
                >
                  {weeklyPlanLoading ? "Planning…" : "Plan My Week"}
                </button>
              </div>

              <div className="mt-5 space-y-3">
                {weeklyPlanLoading && (
                  <div
                    className="rounded-xl border border-zinc-200/90 bg-zinc-50/80 px-4 py-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950/50 dark:text-zinc-400"
                    role="status"
                    aria-live="polite"
                  >
                    Generating your weekly plan…
                  </div>
                )}

                {weeklyPlanError && !weeklyPlanLoading && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50/90 px-4 py-3 text-sm text-red-900 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-100"
                  >
                    {weeklyPlanError}
                  </div>
                )}

                {weeklyPlanText != null &&
                  weeklyPlanText !== "" &&
                  !weeklyPlanLoading && (
                    <div className="rounded-2xl border border-sky-200/80 bg-gradient-to-b from-sky-50/90 to-white p-5 shadow-sm dark:border-sky-900/40 dark:from-sky-950/40 dark:to-zinc-900">
                      <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-sky-700 dark:text-sky-300">
                        AI Weekly Plan
                      </p>

                      <div className="grid gap-4 md:grid-cols-2">
                        {weeklyPlanSections.map((section) => (
                          <article
                            key={section.day}
                            className="rounded-xl border border-zinc-200/70 bg-white/80 p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/70"
                          >
                            <h3 className="mb-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                              {section.day}
                            </h3>
                            <p className="whitespace-pre-line text-sm leading-7 text-zinc-600 dark:text-zinc-300">
                              {section.focus}
                            </p>
                          </article>
                        ))}
                      </div>
                    </div>
                  )}

                {weeklyPlanText === "" && !weeklyPlanLoading && !weeklyPlanError && (
                  <p className="rounded-xl border border-zinc-200 bg-zinc-50/80 px-4 py-4 text-center text-sm text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900/40 dark:text-zinc-400">
                    No weekly plan text came back. Try generating again.
                  </p>
                )}

                {weeklyPlanText === null && !weeklyPlanLoading && !weeklyPlanError && (
                  <p className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50 px-4 py-6 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/30 dark:text-zinc-400">
                    Press{" "}
                    <span className="font-medium text-zinc-700 dark:text-zinc-300">
                      Plan My Week
                    </span>{" "}
                    to get an actionable weekly schedule.
                  </p>
                )}
              </div>
            </section>

            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <SummaryCard label="Total" value={stats.total} tone="neutral" />
              <SummaryCard label="Completed" value={stats.completed} tone="violet" />
              <SummaryCard label="In progress" value={stats.inProgress} tone="sky" />
              <SummaryCard label="Not started" value={stats.notStarted} tone="zinc" />
            </section>

            {stats.total === 0 ? (
              <div className="mt-10 rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center shadow-sm dark:border-zinc-700 dark:bg-zinc-900/60">
                <p className="text-lg font-medium text-zinc-800 dark:text-zinc-100">
                  Nothing here yet
                </p>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  When you add assignments, this dashboard will show counts and charts so you can see how you are doing at a glance.
                </p>
              </div>
            ) : (
              <div className="mt-8 grid gap-6 lg:grid-cols-2">
                <ChartCard title="By status" subtitle="How tasks are spread across stages.">
                  <div className="h-72 w-full min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={statusBars} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          className="stroke-zinc-200 dark:stroke-zinc-700"
                        />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 12 }}
                          className="text-zinc-600 dark:text-zinc-400"
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fontSize: 12 }}
                          className="text-zinc-600 dark:text-zinc-400"
                        />
                        <Tooltip
                          formatter={(v) => tooltipDisplay(v, "Count")}
                          contentStyle={{
                            borderRadius: "0.5rem",
                            border: "1px solid rgb(228 228 231)",
                            fontSize: "0.875rem",
                          }}
                        />
                        <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                          {statusBars.map((d) => (
                            <Cell key={d.name} fill={d.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </ChartCard>

                <ChartCard title="By priority" subtitle="Low, medium, and high.">
                  <div className="h-72 w-full min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={prioritySlices}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={48}
                          outerRadius={86}
                          paddingAngle={2}
                          label={({ name, value }) =>
                            Number(value) > 0 ? `${name}: ${value}` : ""
                          }
                        >
                          {prioritySlices.map((s) => (
                            <Cell key={s.name} fill={s.fill} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(v) => tooltipDisplay(v, "Count")}
                          contentStyle={{
                            borderRadius: "0.5rem",
                            border: "1px solid rgb(228 228 231)",
                            fontSize: "0.875rem",
                          }}
                        />
                        <Legend
                          verticalAlign="bottom"
                          formatter={(name) => (
                            <span className="text-sm text-zinc-700 dark:text-zinc-300">
                              {name}
                            </span>
                          )}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </ChartCard>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "neutral" | "violet" | "sky" | "zinc";
}) {
  const valueClass =
    tone === "violet"
      ? "text-violet-700 dark:text-violet-300"
      : tone === "sky"
        ? "text-sky-700 dark:text-sky-300"
        : tone === "zinc"
          ? "text-zinc-700 dark:text-zinc-200"
          : "text-zinc-900 dark:text-zinc-50";

  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        {label}
      </p>
      <p className={`mt-2 text-3xl font-semibold tabular-nums ${valueClass}`}>
        {value}
      </p>
    </div>
  );
}

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
      <h2 className="text-base font-medium">{title}</h2>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}