"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  GitBranch,
  Star,
} from "lucide-react";
import type { GitHubProject } from "@/lib/github";

interface ProjectsSectionProps {
  projects: GitHubProject[];
  source: "github" | "fallback";
}

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

const LANGUAGE_DOT: Record<string, string> = {
  TypeScript: "var(--dot-ts)",
  JavaScript: "var(--dot-js)",
  Python: "var(--dot-py)",
  "C++": "var(--dot-cpp)",
  C: "var(--dot-c)",
  Rust: "var(--dot-rust)",
  Hardware: "var(--accent)",
};

export function ProjectsSection({ projects, source }: ProjectsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [expandedId, setExpandedId] = useState<number | null>(
    projects[0]?.id ?? null
  );
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return unique.length > 1 ? ["All", ...unique] : ["All"];
  }, [projects]);

  const visibleProjects = useMemo(() => {
    if (selectedCategory === "All") return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  async function copyCloneCommand(project: GitHubProject) {
    const cmd = `git clone ${project.url}.git`;
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedId(project.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <section aria-labelledby="projects-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="projects-heading"
            className="text-xl font-semibold tracking-[-0.02em] text-[var(--ink)]"
          >
            Running on GitHub
          </h2>
          <p className="mt-0.5 text-sm text-[var(--muted)]">
            {source === "github"
              ? "Synced from github.com/aviAsinga"
              : "Active repositories from aviAsinga"}
          </p>
        </div>

        {categories.length > 1 && (
          <div
            role="tablist"
            aria-label="Filter projects"
            className="inline-flex items-center gap-1 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-1"
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  id={`project-filter-${cat.toLowerCase()}`}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-[6px] px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[var(--surface-raised)] text-[var(--ink)] shadow-xs"
                      : "text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {visibleProjects.map((project, idx) => {
          const isExpanded = expandedId === project.id;
          const langLabel = project.language ?? project.category;
          const dotColor = LANGUAGE_DOT[langLabel] ?? "var(--accent)";

          return (
            <article
              key={project.id}
              className="hub-card hub-card-interactive flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="tnum font-mono text-xs text-[var(--muted)]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-1 truncate text-lg font-semibold tracking-[-0.02em] text-[var(--ink)]">
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 hover:text-[var(--accent)] transition-colors"
                      >
                        <span>{project.name}</span>
                        <ArrowUpRight
                          className="h-4 w-4 shrink-0 opacity-65"
                          strokeWidth={1.6}
                        />
                      </a>
                    </h3>
                  </div>

                  <button
                    type="button"
                    id={`project-inspect-${project.name}`}
                    onClick={() =>
                      setExpandedId(isExpanded ? null : project.id)
                    }
                    aria-expanded={isExpanded}
                    className="inline-flex shrink-0 items-center gap-1 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs text-[var(--muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
                  >
                    <span>{isExpanded ? "Hide" : "Inspect"}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-150 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                      strokeWidth={1.6}
                    />
                  </button>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {project.description}
                </p>
              </div>

              <div className="mt-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3.5 text-xs text-[var(--muted)]">
                  <div className="flex items-center gap-3.5">
                    <span className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)]">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: dotColor }}
                      />
                      {langLabel}
                    </span>
                    <span className="tnum inline-flex items-center gap-1 font-mono">
                      <Star className="h-3.5 w-3.5" strokeWidth={1.6} />
                      {project.stars}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1">
                    <span>Updated</span>
                    <span className="tnum font-mono">
                      {formatShortDate(project.pushedAt)}
                    </span>
                  </span>
                </div>

                {isExpanded && (
                  <div className="mt-3.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[var(--muted)]">
                      <span className="inline-flex items-center gap-1.5 font-mono">
                        <GitBranch className="h-3.5 w-3.5" strokeWidth={1.6} />
                        {project.defaultBranch}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => copyCloneCommand(project)}
                          className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--surface-raised)] px-2 py-1 text-[var(--ink)] transition-colors hover:border-[var(--border-strong)]"
                        >
                          {copiedId === project.id ? (
                            <>
                              <Check
                                className="h-3 w-3 text-[var(--ok)]"
                                strokeWidth={1.8}
                              />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" strokeWidth={1.6} />
                              <span>Clone</span>
                            </>
                          )}
                        </button>

                        {project.homepage && (
                          <a
                            href={project.homepage}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-[6px] bg-[var(--accent)] px-2 py-1 text-white transition-opacity hover:opacity-90"
                          >
                            <span>Live</span>
                            <ArrowUpRight
                              className="h-3 w-3"
                              strokeWidth={1.8}
                            />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
