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

export type LiveState = "building" | "studying" | "shipping" | "idle";

export interface LiveStatus {
  state: LiveState;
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
const VALID_STATES = new Set<LiveState>([
  "building",
  "studying",
  "shipping",
  "idle",
]);

// Short in-process TTL cache to prevent unauthenticated /api/status hits from exhausting GITHUB_TOKEN quota
const STATUS_TTL_MS = 15_000;
let cachedFreshStatus: { value: LiveStatus; expiresAt: number } | null = null;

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
    description:
      "Personal live-hub for running projects, status, and portfolio updates.",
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

function sanitizeHttpUrl(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function clampString(value: unknown, fallback: string, maxLen = 140): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.length > maxLen ? `${trimmed.slice(0, maxLen - 1)}…` : trimmed;
}

function sanitizeStatus(
  raw: Record<string, unknown>,
  source: "gist" | "local",
  fallbackUpdatedAt?: string
): LiveStatus {
  const candidateState =
    typeof raw.state === "string" && VALID_STATES.has(raw.state as LiveState)
      ? (raw.state as LiveState)
      : "building";

  return {
    state: candidateState,
    activity: clampString(raw.activity, "Working on new projects", 140),
    focus: clampString(raw.focus, "Science Fair & Competitive Programming", 120),
    location: clampString(raw.location, "Texas", 60),
    updatedAt: clampString(
      raw.updatedAt,
      fallbackUpdatedAt ?? new Date().toISOString(),
      40
    ),
    source,
  };
}

function inferCategory(repo: RawGitHubRepo): "Hardware" | "Web" | "Code" {
  const haystack =
    `${repo.name} ${repo.description ?? ""} ${(repo.topics ?? []).join(" ")}`.toLowerCase();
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
      .map((repo): GitHubProject | null => {
        const safeUrl = sanitizeHttpUrl(repo.html_url);
        if (!safeUrl) return null;
        return {
          id: repo.id,
          name: clampString(repo.name, "repo", 80),
          description: clampString(
            repo.description,
            "Active repository on GitHub.",
            200
          ),
          url: safeUrl,
          homepage: sanitizeHttpUrl(repo.homepage),
          language: repo.language ? clampString(repo.language, "", 40) : null,
          category: inferCategory(repo),
          stars: Number.isFinite(repo.stargazers_count)
            ? repo.stargazers_count
            : 0,
          forks: Number.isFinite(repo.forks_count) ? repo.forks_count : 0,
          pushedAt: repo.pushed_at || repo.updated_at,
          topics: Array.isArray(repo.topics)
            ? repo.topics.slice(0, 8).map((t) => clampString(t, "", 32))
            : [],
          defaultBranch: clampString(repo.default_branch, "main", 60),
        };
      })
      .filter((item): item is GitHubProject => item !== null);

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
  const parsed = JSON.parse(raw) as Record<string, unknown>;
  return sanitizeStatus(parsed, "local");
}

export async function fetchFreshStatus(): Promise<LiveStatus> {
  const now = Date.now();
  if (cachedFreshStatus && cachedFreshStatus.expiresAt > now) {
    return cachedFreshStatus.value;
  }

  let result: LiveStatus | null = null;
  const gistId = process.env.STATUS_GIST_ID;

  if (gistId && /^[a-fA-F0-9]{10,64}$/.test(gistId)) {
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
          const parsed = JSON.parse(statusFile.content) as Record<
            string,
            unknown
          >;
          result = sanitizeStatus(parsed, "gist", gist.updated_at);
        }
      }
    } catch {
      // Fall back cleanly to local status.json
    }
  }

  if (!result) {
    result = await readLocalStatus();
  }

  cachedFreshStatus = {
    value: result,
    expiresAt: now + STATUS_TTL_MS,
  };
  return result;
}

export async function getLiveStatus(): Promise<LiveStatus> {
  "use cache";
  cacheLife("minutes");
  return fetchFreshStatus();
}
