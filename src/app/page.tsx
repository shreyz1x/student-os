import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-full flex-1 bg-zinc-50 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <header className="border-b border-zinc-200/80 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/85">
        <nav className="mx-auto flex h-16 w-full max-w-3xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
          >
            StudentOS
          </Link>

          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/"
              className="rounded-lg px-3 py-2 text-sm text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
            >
              Home
            </Link>
            <Link
              href="/assignments"
              className="rounded-lg px-3 py-2 text-sm text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
            >
              Assignments
            </Link>
            <Link
              href="/dashboard"
              className="rounded-lg px-3 py-2 text-sm text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
            >
              Dashboard
            </Link>
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <header className="mb-10">
          <span className="inline-flex rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700 dark:border-violet-900/40 dark:bg-violet-950/30 dark:text-violet-300">
            AI-powered student productivity
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
            StudentOS
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-600 dark:text-zinc-400 sm:text-base">
            StudentOS helps you track assignments, monitor progress, visualize
            trends, and generate AI insights from your real academic data.
          </p>
        </header>

        <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
          <h2 className="text-base font-medium">Quick access</h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Jump directly into the main parts of StudentOS.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/assignments"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white dark:focus-visible:outline-zinc-100"
            >
              Go to Assignments
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-900 transition hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:bg-zinc-800 dark:focus-visible:outline-zinc-500"
            >
              Go to Dashboard
            </Link>
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-base font-medium">What you can do</h2>
          <div className="mt-4 grid gap-3">
            {[
              [
                "Assignment Tracking",
                "Organize coursework, due dates, priorities, and completion status in one place.",
              ],
              [
                "Analytics Dashboard",
                "Visualize status breakdowns and priority distribution with clean charts.",
              ],
              [
                "AI Insights",
                "Generate focused recommendations based on your current assignment data.",
              ],
            ].map(([title, description]) => (
              <article
                key={title}
                className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
              >
                <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {title}
                </h3>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-zinc-200/80 bg-white p-5 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
          <h2 className="text-base font-medium">Built for consistent progress</h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Keep your workflow simple: add assignments, review analytics, and use
            AI guidance to plan your week.
          </p>
        </section>
      </main>
    </div>
  );
}