import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { StatusBar } from "@/components/StatusBar";
import { ProjectsSection } from "@/components/ProjectsSection";
import { getLiveStatus, getRunningProjects } from "@/lib/github";
import { getUpdates } from "@/lib/updates";

function formatUpdatedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export default async function HomePage() {
  const [status, { projects, source }, updates] = await Promise.all([
    getLiveStatus(),
    getRunningProjects(),
    getUpdates(),
  ]);

  return (
    <>
      <StatusBar initialStatus={status} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 sm:px-6 sm:py-14">
        {/* Top Live-Hub Bento: Identity + Current Status */}
        <section
          aria-label="Introduction and current status"
          className="grid grid-cols-1 gap-4 lg:grid-cols-12"
        >
          <div className="hub-card flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div>
              <h1 className="text-balance text-3xl font-semibold leading-[1.15] tracking-[-0.03em] text-[var(--ink)] sm:text-[2.25rem]">
                Avi Singa builds hardware, web tools, and competition code.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--ink-secondary)]">
                Student at AST &apos;28 in Texas. I work on science fair
                engineering, custom keyboards, competitive programming, and
                small web apps—logging progress here as projects ship.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="https://github.com/aviAsinga"
                target="_blank"
                rel="noreferrer"
                id="hero-github-link"
                className="inline-flex items-center gap-1.5 rounded-[8px] bg-[var(--ink)] px-4 py-2 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-85"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.7} />
              </a>
              <Link
                href="/updates"
                id="hero-updates-link"
                className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)]"
              >
                <span>Read updates</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
              </Link>
            </div>
          </div>

          <aside
            aria-label="Current status"
            className="hub-card flex flex-col justify-between p-6 lg:col-span-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border)]">
                <h2 className="text-sm font-semibold tracking-[-0.01em] text-[var(--ink)]">
                  Right now
                </h2>
                <span className="inline-flex items-center gap-2 font-mono text-xs text-[var(--ink)]">
                  <span
                    className="status-dot h-2 w-2 rounded-full"
                    style={{
                      backgroundColor:
                        status.state === "idle" ? "var(--muted)" : "var(--ok)",
                    }}
                  />
                  {status.state}
                </span>
              </div>

              <dl className="mt-4 space-y-3.5 text-sm">
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--muted)]">
                    Activity
                  </dt>
                  <dd className="mt-0.5 text-[var(--ink)]">
                    {status.activity}
                  </dd>
                </div>

                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--muted)]">
                    Focus
                  </dt>
                  <dd className="mt-0.5 text-[var(--ink-secondary)]">
                    {status.focus}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-3.5 font-mono text-xs text-[var(--muted)]">
              <span>{status.location}</span>
              <span className="tnum">
                {status.source === "gist" ? "gist" : "local"} ·{" "}
                {formatUpdatedDate(status.updatedAt)}
              </span>
            </div>
          </aside>
        </section>

        {/* Main Feature: Running GitHub Projects */}
        <div className="mt-14">
          <ProjectsSection projects={projects} source={source} />
        </div>

        {/* Portfolio Updates Feed */}
        <section
          aria-labelledby="updates-heading"
          className="mt-14 space-y-4"
        >
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2
                id="updates-heading"
                className="text-xl font-semibold tracking-[-0.02em] text-[var(--ink)]"
              >
                Portfolio updates
              </h2>
              <p className="mt-0.5 text-sm text-[var(--muted)]">
                Build notes, milestones, and project write-ups.
              </p>
            </div>

            <Link
              href="/updates"
              className="inline-flex items-center gap-1 font-mono text-xs text-[var(--accent)] hover:underline underline-offset-4"
            >
              <span>All {updates.length} entries</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
            </Link>
          </div>

          <div className="hub-card divide-y divide-[var(--border)] overflow-hidden">
            {updates.map((update) => (
              <Link
                key={update.slug}
                href={`/updates/${update.slug}`}
                className="group flex flex-col gap-1.5 px-5 py-4 transition-colors hover:bg-[var(--surface)] sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <h3 className="text-base font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                      {update.title}
                    </h3>
                    {update.project && (
                      <span className="font-mono text-xs text-[var(--muted)]">
                        /{update.project}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-[var(--muted)] line-clamp-1">
                    {update.summary}
                  </p>
                </div>

                <span className="tnum shrink-0 font-mono text-xs text-[var(--muted)]">
                  {update.date}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border)]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-6 font-mono text-xs text-[var(--muted)] sm:px-6">
          <span>Avi Singa · Texas</span>
          <a
            href="https://github.com/aviAsinga/website"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[var(--ink)] transition-colors"
          >
            source on github
          </a>
        </div>
      </footer>
    </>
  );
}
