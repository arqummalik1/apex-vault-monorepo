"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bot,
  Gift,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Radar,
  Sun,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { DEMO_COOKIE, isSupabaseConfigured } from "@/lib/admin";
import { createClient } from "@/lib/supabase/client";
import { useAdmin } from "@/components/admin-provider";
import { useTheme } from "@/components/theme";
import { Badge } from "@/components/ui";

const NAV = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/perks", label: "Perks", icon: Gift },
  { href: "/users", label: "Users", icon: Users },
  { href: "/feed", label: "Feed", icon: MessageSquare },
  { href: "/scraping", label: "Scraping", icon: Radar },
  { href: "/controls", label: "Controls", icon: Bot },
  { href: "/settings", label: "Settings", icon: KeyRound },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { mode } = useAdmin();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);

  async function signOut() {
    document.cookie = `${DEMO_COOKIE}=; path=/; max-age=0`;
    if (isSupabaseConfigured()) {
      try {
        await createClient().auth.signOut();
      } catch {
        // Ignore sign-out errors and still leave the console.
      }
    }
    router.replace("/login");
    router.refresh();
  }

  const nav = (
    <nav className="flex flex-1 flex-col gap-1 px-3">
      {NAV.map((item) => {
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm ${
              active ? "bg-[var(--hover)] font-medium text-[var(--fg)]" : "text-[var(--muted)] hover:bg-[var(--hover)] hover:text-[var(--fg)]"
            }`}
          >
            <Icon className="size-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-[var(--border)] bg-[var(--surface)] lg:flex">
        <div className="px-5 py-5">
          <p className="text-sm font-semibold tracking-tight text-[var(--accent)]">Founderloot</p>
          <p className="text-xs text-[var(--muted)]">Admin console</p>
        </div>
        {nav}
        <div className="space-y-2 border-t border-[var(--border)] p-3">
          {mode === "demo" ? <Badge tone="warn">Demo Preview — sample data</Badge> : <Badge tone="good">Live Supabase</Badge>}
          <button
            type="button"
            onClick={toggle}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-sm text-[var(--muted)] hover:bg-[var(--hover)] hover:text-[var(--fg)]"
          >
            {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
          <button
            type="button"
            onClick={() => void signOut()}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-sm text-[var(--muted)] hover:bg-[var(--hover)] hover:text-[var(--fg)]"
          >
            <LogOut className="size-4" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 lg:hidden">
          <div>
            <p className="text-sm font-semibold">Founderloot Admin</p>
            {mode === "demo" ? <p className="text-[11px] text-[var(--muted)]">Demo Preview — sample data</p> : null}
          </div>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="rounded-md p-2 hover:bg-[var(--hover)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </header>
        {open ? (
          <div className="border-b border-[var(--border)] bg-[var(--surface)] py-3 lg:hidden">
            {nav}
            <div className="mt-2 flex gap-2 px-3">
              <button type="button" onClick={toggle} className="rounded-md border border-[var(--border)] px-3 py-2 text-sm">
                {theme === "dark" ? "Light" : "Dark"}
              </button>
              <button type="button" onClick={() => void signOut()} className="rounded-md border border-[var(--border)] px-3 py-2 text-sm">
                Sign out
              </button>
            </div>
          </div>
        ) : null}
        <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
