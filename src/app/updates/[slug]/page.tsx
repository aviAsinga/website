import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { MDXRemote } from "next-mdx-remote/rsc";
import { StatusBar } from "@/components/StatusBar";
import { getLiveStatus } from "@/lib/github";
import { getUpdateBySlug, getUpdates } from "@/lib/updates";

interface UpdatePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const updates = await getUpdates();
  return updates.map((u) => ({ slug: u.slug }));
}

export async function generateMetadata({
  params,
}: UpdatePageProps): Promise<Metadata> {
  const { slug } = await params;
  const update = await getUpdateBySlug(slug);
  if (!update) {
    return { title: "Update not found" };
  }
  return {
    title: update.title,
    description: update.summary,
  };
}

export default async function UpdateDetailPage({ params }: UpdatePageProps) {
  const { slug } = await params;
  const [status, update] = await Promise.all([
    getLiveStatus(),
    getUpdateBySlug(slug),
  ]);

  if (!update) {
    notFound();
  }

  return (
    <>
      <StatusBar initialStatus={status} />

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-6 sm:py-14">
        <Link
          href="/updates"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.7} />
          <span>All updates</span>
        </Link>

        <article className="mt-6">
          <header className="border-b border-[var(--border)] pb-6">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[var(--muted)]">
              <time className="tnum">{update.date}</time>
              {update.project && (
                <>
                  <span>·</span>
                  <span className="text-[var(--accent)]">{update.project}</span>
                </>
              )}
            </div>

            <h1 className="mt-3 text-balance text-3xl font-semibold leading-tight tracking-[-0.03em] text-[var(--ink)]">
              {update.title}
            </h1>

            {update.summary && (
              <p className="mt-3 text-base leading-relaxed text-[var(--muted)]">
                {update.summary}
              </p>
            )}
          </header>

          <div className="update-prose mt-8">
            <MDXRemote source={update.content} />
          </div>
        </article>
      </main>
    </>
  );
}
