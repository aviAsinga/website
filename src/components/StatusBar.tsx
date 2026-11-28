"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, RefreshCw, Sun } from "lucide-react";
import type { LiveStatus } from "@/lib/github";

interface StatusBarProps {
  initialStatus: LiveStatus;
}

function formatTexasTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function subscribeTheme(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function getThemeSnapshot(): "light" | "dark" {
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";
}

function getThemeServerSnapshot(): "light" | "dark" {
  return "light";
}

function subscribeClock(callback: () => void) {
  const id = window.setInterval(callback, 15000);
  return () => window.clearInterval(id);
}

function getClockSnapshot(): string {
  return formatTexasTime(new Date());
}

function getClockServerSnapshot(): string {
  return "--:--";
}

export function StatusBar({ initialStatus }: StatusBarProps) {
  const pathname = usePathname();
  const [status, setStatus] = useState<LiveStatus>(initialStatus);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [justSynced, setJustSynced] = useState(false);

  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );
  const clock = useSyncExternalStore(
    subscribeClock,
    getClockSnapshot,
    getClockServerSnapshot
  );

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("avi-theme", next);
    } catch {
      // Ignore storage errors in private browsing
    }
  }

  async function refreshStatus() {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/status", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { status: LiveStatus };
        setStatus(data.status);
        setJustSynced(true);
        window.setTimeout(() => setJustSynced(false), 1800);
      }
    } finally {
      setIsRefreshing(false);
    }
  }

  const stateColor = status.state === "idle" ? "var(--muted)" : "var(--ok)";

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            id="nav-home-brand"
            className="shrink-0 font-semibold tracking-[-0.02em] text-[var(--ink)] hover:text-[var(--accent)] transition-colors"
          >
            avi.singa
          </Link>

          <span className="hidden h-3.5 w-px bg-[var(--border-strong)] sm:inline-block" />

          <button
            type="button"
            id="status-refresh-btn"
            disabled={isRefreshing}
            onClick={refreshStatus}
            title="Refresh live status"
            className="group hidden min-w-0 items-center gap-2 rounded-[6px] px-2 py-1 text-left text-xs text-[var(--muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--ink)] disabled:opacity-60 sm:flex"
          >
            <span
              className="status-dot h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: stateColor }}
            />
            <span className="shrink-0 font-medium text-[var(--ink)]">
              {status.state}
            </span>
            <span className="truncate max-w-[260px] lg:max-w-[380px]">
              {status.activity}
            </span>
            <RefreshCw
              className={`h-3 w-3 shrink-0 transition-transform ${
                isRefreshing
                  ? "animate-spin text-[var(--accent)]"
                  : "opacity-50 group-hover:opacity-100"
              }`}
              strokeWidth={1.75}
            />
            {justSynced && (
              <span className="shrink-0 text-[11px] text-[var(--ok)]">
                synced
              </span>
            )}
          </button>
        </div>

        <nav
          aria-label="Primary"
          className="flex shrink-0 items-center gap-1.5 sm:gap-2"
        >
          <Link
            href="/"
            id="nav-link-hub"
            className={`rounded-[6px] px-2.5 py-1 text-sm transition-colors ${
              pathname === "/"
                ? "bg-[var(--surface)] font-medium text-[var(--ink)]"
                : "text-[var(--muted)] hover:text-[var(--ink)]"
            }`}
          >
            Hub
          </Link>
          <Link
            href="/updates"
            id="nav-link-updates"
            className={`rounded-[6px] px-2.5 py-1 text-sm transition-colors ${
              pathname.startsWith("/updates")
                ? "bg-[var(--surface)] font-medium text-[var(--ink)]"
                : "text-[var(--muted)] hover:text-[var(--ink)]"
            }`}
          >
            Updates
          </Link>

          <span
            className="hidden items-center gap-1 pl-2 text-xs text-[var(--muted)] md:inline-flex"
            title="Local time in Texas (CT)"
          >
            <span>TX</span>
            <span className="tnum font-mono">{clock}</span>
          </span>

          <button
            type="button"
            id="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--surface-raised)] text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface)]"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" strokeWidth={1.6} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.6} />
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
