import fs from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";

export interface GitHubProject {
  id: number;
  name: string;
  description: string;
  url: string;
  homepage: string | null;
  language: string | null;
  category: "Hardware" | "Web" | "Code";
  stars: number;
  forks: number;
  pushedAt: string;
  topics: string[];
  defaultBranch: string;
}

export interface LiveStatus {
  state: "building" | "studying" | "shipping" | "idle";
  activity: string;
  focus: string;
  location: string;
  updatedAt: string;
  source: "gist" | "local";
}

interface RawGitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  updated_at: string;
  fork: boolean;
  archived: boolean;
  topics?: string[];
  default_branch: string;
}

const GITHUB_USERNAME = process.env.GITHUB_USERNAME || "aviAsinga";

const FALLBACK_PROJECTS: GitHubProject[] = [
  {
    id: 1,
    name: "custom-keyboard",
    description: "Custom mechanical keyboard built for Hack Club.",
    url: "https://github.com/aviAsinga/custom-keyboard",
    homepage: null,
    language: "Hardware",
    category: "Hardware",
    stars: 0,
    forks: 0,
    pushedAt: "2026-06-24T17:42:20Z",
    topics: ["hardware", "pcb", "hackclub"],
    defaultBranch: "main",
  },
  {
    id: 2,
    name: "website",
    description: "Personal live-hub for running projects, status, and portfolio updates.",
    url: "https://github.com/aviAsinga/website",
    homepage: null,
    language: "TypeScript",
    category: "Web",
    stars: 0,
    forks: 0,
    pushedAt: "2026-11-27T17:30:00Z",
    topics: ["nextjs", "typescript"],
    defaultBranch: "main",
  },
];

function inferCategory(repo: RawGitHubRepo): "Hardware" | "Web" | "Code" {
  const haystack = `${repo.name} ${repo.description ?? ""} ${(repo.topics ?? []).join(" ")}`.toLowerCase();
  if (
    haystack.includes("keyboard") ||
    haystack.includes("pcb") ||
    haystack.includes("hardware") ||
    haystack.includes("arduino") ||
    haystack.includes("cad")
  ) {
    return "Hardware";
  }
  if (
    haystack.includes("web") ||
    haystack.includes("site") ||
    haystack.includes("next") ||
    repo.language === "TypeScript" ||
    repo.language === "JavaScript" ||
    repo.language === "CSS" ||
    repo.language === "HTML"
  ) {
    return "Web";
  }
  return "Code";
}

function githubHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "aviAsinga-website",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

export async function getRunningProjects(): Promise<{
  projects: GitHubProject[];
  source: "github" | "fallback";
}> {
  "use cache";
  cacheLife("minutes");

  try {
    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?sort=pushed&per_page=12&type=owner`,
      {
        headers: githubHeaders(),
        signal: AbortSignal.timeout(5000),
      }
    );

    if (!res.ok) {
      return { projects: FALLBACK_PROJECTS, source: "fallback" };
    }

    const rawRepos = (await res.json()) as RawGitHubRepo[];
    const filtered = rawRepos
      .filter((repo) => !repo.fork && !repo.archived)
      .map((repo): GitHubProject => ({
        id: repo.id,
        name: repo.name,
        description: repo.description || "Active repository on GitHub.",
        url: repo.html_url,
        homepage: repo.homepage || null,
        language: repo.language,
        category: inferCategory(repo),
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        pushedAt: repo.pushed_at || repo.updated_at,
        topics: repo.topics ?? [],
        defaultBranch: repo.default_branch,
      }));

    if (filtered.length === 0) {
      return { projects: FALLBACK_PROJECTS, source: "fallback" };
    }

    return { projects: filtered, source: "github" };
  } catch {
    return { projects: FALLBACK_PROJECTS, source: "fallback" };
  }
}

async function readLocalStatus(): Promise<LiveStatus> {
  const filePath = path.join(process.cwd(), "content", "status.json");
  const raw = await fs.readFile(filePath, "utf8");
  const parsed = JSON.parse(raw) as Partial<LiveStatus>;
  return {
    state: parsed.state ?? "building",
    activity: parsed.activity ?? "Working on new projects",
    focus: parsed.focus ?? "Science Fair & Competitive Programming",
    location: parsed.location ?? "Texas",
    updatedAt: parsed.updatedAt ?? new Date().toISOString(),
    source: "local",
  };
}

export async function fetchFreshStatus(): Promise<LiveStatus> {
  const gistId = process.env.STATUS_GIST_ID;
  if (gistId) {
    try {
      const res = await fetch(
        `https://api.github.com/gists/${encodeURIComponent(gistId)}`,
        {
          headers: githubHeaders(),
          cache: "no-store",
          signal: AbortSignal.timeout(5000),
        }
      );
      if (res.ok) {
        const gist = (await res.json()) as {
          updated_at?: string;
          files?: Record<string, { content?: string }>;
        };
        const statusFile =
          gist.files?.["status.json"] ?? Object.values(gist.files ?? {})[0];
        if (statusFile?.content) {
          const parsed = JSON.parse(statusFile.content) as Partial<LiveStatus>;
          return {
            state: parsed.state ?? "building",
            activity: parsed.activity ?? "Working on new projects",
            focus: parsed.focus ?? "Science Fair & Competitive Programming",
            location: parsed.location ?? "Texas",
            updatedAt: parsed.updatedAt ?? gist.updated_at ?? new Date().toISOString(),
            source: "gist",
          };
        }
      }
    } catch {
      // Fall back cleanly to local status.json
    }
  }

  return readLocalStatus();
}

export async function getLiveStatus(): Promise<LiveStatus> {
  "use cache";
  cacheLife("minutes");
  return fetchFreshStatus();
}
