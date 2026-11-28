import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { cacheLife } from "next/cache";

export interface PortfolioUpdateMeta {
  slug: string;
  title: string;
  date: string;
  summary: string;
  project?: string;
}

export interface PortfolioUpdate extends PortfolioUpdateMeta {
  content: string;
}

const UPDATES_DIR = path.resolve(process.cwd(), "content", "updates");
const VALID_SLUG = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$/;

export async function getUpdates(): Promise<PortfolioUpdateMeta[]> {
  "use cache";
  cacheLife("hours");

  try {
    const entries = await fs.readdir(UPDATES_DIR);
    const mdxFiles = entries.filter(
      (file) => file.endsWith(".mdx") || file.endsWith(".md")
    );

    const updates = await Promise.all(
      mdxFiles.map(async (filename): Promise<PortfolioUpdateMeta> => {
        const slug = filename.replace(/\.mdx?$/, "");
        const fullPath = path.join(UPDATES_DIR, filename);
        const raw = await fs.readFile(fullPath, "utf8");
        const { data } = matter(raw);

        return {
          slug,
          title: String(data.title || slug),
          date: String(data.date || "2026-01-01"),
          summary: String(data.summary || ""),
          project: data.project ? String(data.project) : undefined,
        };
      })
    );

    return updates.sort((a, b) => (a.date < b.date ? 1 : -1));
  } catch {
    return [];
  }
}

export async function getUpdateBySlug(
  slug: string
): Promise<PortfolioUpdate | null> {
  "use cache";
  cacheLife("hours");

  if (!VALID_SLUG.test(slug)) {
    return null;
  }

  for (const ext of [".mdx", ".md"]) {
    const resolved = path.resolve(UPDATES_DIR, `${slug}${ext}`);
    if (!resolved.startsWith(`${UPDATES_DIR}${path.sep}`)) {
      return null;
    }
    try {
      const raw = await fs.readFile(resolved, "utf8");
      const { data, content } = matter(raw);
      return {
        slug,
        title: String(data.title || slug),
        date: String(data.date || "2026-01-01"),
        summary: String(data.summary || ""),
        project: data.project ? String(data.project) : undefined,
        content,
      };
    } catch {
      // Try next extension
    }
  }
  return null;
}
