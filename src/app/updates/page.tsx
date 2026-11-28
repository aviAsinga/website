import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StatusBar } from "@/components/StatusBar";
import { getLiveStatus } from "@/lib/github";
import { getUpdates } from "@/lib/updates";

export const metadata: Metadata = {
  title: "Updates",
  description:
    "Chronological build notes, project logs, and portfolio updates by Avi Singa.",
};

export default async function UpdatesIndexPage() {
  const [status, updates] = await Promise.all([getLiveStatus(), getUpdates()]);

  return (
    <>
      <StatusBar initialStatus={status} />

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-6 sm:py-14">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.7} />
          <span>Back to hub</span>
        </Link>

        <header className="mt-6">
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)]">
            Portfolio updates
          </h1>
          <p className="mt-2 text-base text-[var(--muted)]">
            Short write-ups on hardware builds, software experiments, and what
            is shipping next.
          </p>
        </header>

        <div className="mt-8 space-y-3">
          {updates.map((update) => (
            <Link
              key={update.slug}
              href={`/updates/${update.slug}`}
              className="hub-card hub-card-interactive block p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--ink)]">
                  {update.title}
                </h2>
                <time className="tnum font-mono text-xs text-[var(--muted)]">
                  {update.date}
                </time>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {update.summary}
              </p>
              {update.project && (
                <p className="mt-3 text-xs text-[var(--accent)]">
                  <span className="font-mono">/{update.project}</span>
                </p>
              )}
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
