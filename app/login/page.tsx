"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { KeyRound, Link2, Shield } from "lucide-react";
import {
  ADMIN_EMAIL,
  ADMIN_REJECT_MESSAGE,
  DEMO_COOKIE,
  isAdminEmail,
  isDemoModeAllowed,
  isSupabaseConfigured,
  normalizeEmail,
} from "@/lib/admin";
import { createClient } from "@/lib/supabase/client";
import { Button, Field, Input } from "@/components/ui";
import { Suspense } from "react";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const demoAllowed = isDemoModeAllowed();
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(
    params.get("error") === "allowlist" ? ADMIN_REJECT_MESSAGE : null,
  );

  const helper = useMemo(() => {
    if (!configured) return "Supabase keys are not set. Use Demo Preview to inspect every CRUD flow.";
    return "Sign in with the allowlisted admin email. Consumer Google and Apple login is not used here.";
  }, [configured]);

  async function assertAllowlist(value: string) {
    if (!isAdminEmail(value)) {
      setMessage(ADMIN_REJECT_MESSAGE);
      return false;
    }
    const response = await fetch("/api/admin/login-check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: value }),
    });
    if (!response.ok) {
      const payload = (await response.json()) as { error?: string };
      setMessage(payload.error || ADMIN_REJECT_MESSAGE);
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
      if (!configured) {
        setMessage("Supabase is not configured. Use Admin Demo Mode.");
        return;
      }
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: normalizeEmail(email),
        password,
      });
      if (error) {
        setMessage(error.message);
        return;
      }
      router.replace("/");
      router.refresh();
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
        setMessage("Supabase is not configured. Use Admin Demo Mode.");
        return;
      }
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email: normalizeEmail(email),
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) {
        setMessage(error.message);
        return;
      }
      setMessage("Magic link sent to admin@audentix.com.");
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
        <div className="mb-6 flex items-start gap-3">
          <div className="rounded-lg border border-[var(--border)] p-2">
            <Shield className="size-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Apex Vault Admin</h1>
            <p className="mt-1 text-sm text-[var(--muted)]">{helper}</p>
          </div>
        </div>

        <form className="space-y-4" onSubmit={(event) => void onPassword(event)}>
          <Field label="Admin email">
            <Input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@audentix.com"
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
          {message ? <p className="text-sm text-red-600">{message}</p> : null}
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
