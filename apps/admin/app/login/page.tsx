"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { KeyRound, Link2, Moon, Shield, Sun } from "lucide-react";
import {
  ADMIN_REJECT_MESSAGE,
  DEMO_COOKIE,
  isAdminEmail,
  isDemoModeAllowed,
  isSupabaseConfigured,
  normalizeEmail,
} from "@/lib/admin";
import { createClient } from "@/lib/supabase/client";
import { Button, Field, Input } from "@/components/ui";
import { useTheme } from "@/components/theme";
import { Suspense } from "react";

type LoginMessage = { tone: "error" | "success"; text: string };

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { theme, toggle } = useTheme();
  const demoAllowed = isDemoModeAllowed();
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<LoginMessage | null>(() => {
    const error = params.get("error");
    if (error === "allowlist") return { tone: "error", text: ADMIN_REJECT_MESSAGE };
    if (error === "callback") return { tone: "error", text: "Sign-in could not be completed. Request a new magic link and try again." };
    return null;
  });

  const helper = useMemo(() => {
    if (!configured) return "Supabase keys are not set. Use Demo Preview to inspect every CRUD flow.";
    return "Sign in with the allowlisted admin email. Consumer Google and Apple login is not used here.";
  }, [configured]);

  async function assertAllowlist(value: string) {
    if (!isAdminEmail(value)) {
      setMessage({ tone: "error", text: ADMIN_REJECT_MESSAGE });
      return false;
    }
    const response = await fetch("/api/admin/login-check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: value }),
    });
    if (!response.ok) {
      const payload = (await response.json()) as { error?: string };
      setMessage({ tone: "error", text: payload.error || ADMIN_REJECT_MESSAGE });
      return false;
    }
    return true;
  }

  async function onPassword(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const allowed = await assertAllowlist(email);
      if (!allowed) return;
      if (!password.trim()) {
        setMessage({ tone: "error", text: "Enter the admin password." });
        return;
      }
      if (!configured) {
        setMessage({ tone: "error", text: "Supabase is not configured. Use Admin Demo Mode." });
        return;
      }
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: normalizeEmail(email),
        password,
      });
      if (error) {
        setMessage({ tone: "error", text: error.message });
        return;
      }
      router.replace("/");
      router.refresh();
    } catch (error) {
      setMessage({ tone: "error", text: error instanceof Error ? error.message : "Sign-in failed." });
    } finally {
      setBusy(false);
    }
  }

  async function onMagicLink() {
    setBusy(true);
    setMessage(null);
    try {
      const allowed = await assertAllowlist(email);
      if (!allowed) return;
      if (!configured) {
        setMessage({ tone: "error", text: "Supabase is not configured. Use Admin Demo Mode." });
        return;
      }
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email: normalizeEmail(email),
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) {
        setMessage({ tone: "error", text: error.message });
        return;
      }
      setMessage({ tone: "success", text: "Magic link sent. Check the admin inbox to finish signing in." });
    } catch (error) {
      setMessage({ tone: "error", text: error instanceof Error ? error.message : "Could not send magic link." });
    } finally {
      setBusy(false);
    }
  }

  function enterDemo() {
    document.cookie = `${DEMO_COOKIE}=1; path=/; max-age=86400; samesite=lax`;
    router.replace("/");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4 text-[var(--fg)]">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="mb-6 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="rounded-lg border border-[var(--accent)] p-2 text-[var(--accent)]">
              <Shield className="size-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">Founderloot Admin</h1>
              <p className="mt-1 text-sm text-[var(--muted)]">{helper}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={toggle}
            className="rounded-md p-2 text-[var(--muted)] hover:bg-[var(--hover)] hover:text-[var(--fg)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
        </div>

        <form className="space-y-4" onSubmit={(event) => void onPassword(event)}>
          <Field label="Admin email">
            <Input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Admin email"
            />
          </Field>
          <Field label="Password">
            <Input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Admin password"
            />
          </Field>
          {message ? (
            <p className={`text-sm ${message.tone === "success" ? "text-emerald-700 dark:text-emerald-300" : "text-red-600"}`}>
              {message.text}
            </p>
          ) : null}
          <Button type="submit" className="w-full" disabled={busy}>
            <KeyRound className="size-4" />
            Sign in
          </Button>
          <Button type="button" variant="secondary" className="w-full" disabled={busy} onClick={() => void onMagicLink()}>
            <Link2 className="size-4" />
            Send magic link
          </Button>
        </form>

        {demoAllowed ? (
          <div className="mt-6 border-t border-[var(--border)] pt-5">
            <p className="mb-3 text-xs font-medium tracking-wide text-[var(--muted)] uppercase">
              Demo Preview — sample data
            </p>
            <Button type="button" variant="secondary" className="w-full" onClick={enterDemo}>
              Open Admin Demo Mode
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
