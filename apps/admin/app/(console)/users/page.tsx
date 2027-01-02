"use client";

import { useEffect, useMemo, useState } from "react";
import { useAdmin } from "@/components/admin-provider";
import { Badge, Button, Drawer, EmptyState, Field, Input, PageHeader, Select } from "@/components/ui";
import { formatDate, formatNumber } from "@/lib/format";
import { TIERS, type Profile, type UnlockedTier } from "@/lib/types";

export default function UsersPage() {
  const { data, loading, error, saveProfile } = useAdmin();
  const [tab, setTab] = useState<"users" | "referrals">("users");
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState("all");
  const [selected, setSelected] = useState<Profile | null>(null);

  const users = useMemo(() => {
    return data.profiles.filter((profile) => {
      const hay = `${profile.display_name ?? ""} ${profile.email ?? ""} ${profile.company_name ?? ""} ${profile.invite_code ?? ""}`.toLowerCase();
      if (query && !hay.includes(query.toLowerCase())) return false;
      if (tier !== "all" && profile.unlocked_tier !== tier) return false;
      return true;
    });
  }, [data.profiles, query, tier]);

  if (loading) return <p className="text-sm text-[var(--muted)]">Loading users…</p>;
  if (error) return <EmptyState title="Could not load users" body={error} />;

  const savedCount = (id: string) => data.user_perks.filter((row) => row.user_id === id).length;
  const nameFor = (id: string) => {
    const profile = data.profiles.find((item) => item.id === id);
    return profile?.display_name || profile?.email || id.slice(0, 8);
  };

  return (
    <div>
      <PageHeader
        title="Users, invites, and referrals"
        description="Inspect every founder, their invite graph, saved perks, and referral abuse signals."
      />

      <div className="mb-4 flex gap-2">
        <Button variant={tab === "users" ? "primary" : "secondary"} onClick={() => setTab("users")}>
          Users
        </Button>
        <Button variant={tab === "referrals" ? "primary" : "secondary"} onClick={() => setTab("referrals")}>
          Referrals ledger
        </Button>
      </div>

      {tab === "users" ? (
        <>
          <div className="mb-4 grid gap-2 md:grid-cols-2">
            <Input placeholder="Search name, email, company, invite code" value={query} onChange={(event) => setQuery(event.target.value)} />
            <Select value={tier} onChange={(event) => setTier(event.target.value)}>
              <option value="all">All tiers</option>
              {TIERS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </div>
          {users.length === 0 ? (
            <EmptyState title="No users yet" body="Founders appear here after they create an Founderloot account." />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-[var(--border)] text-xs text-[var(--muted)]">
                  <tr>
                    <th className="px-4 py-3 font-medium">User</th>
                    <th className="px-4 py-3 font-medium">Invite</th>
                    <th className="px-4 py-3 font-medium">Referrals</th>
                    <th className="px-4 py-3 font-medium">Karma</th>
                    <th className="px-4 py-3 font-medium">Tier</th>
                    <th className="px-4 py-3 font-medium">Saved</th>
                    <th className="px-4 py-3 font-medium">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((profile) => (
                    <tr
                      key={profile.id}
                      tabIndex={0}
                      role="button"
                      aria-label={`Open ${profile.display_name || "user"} details`}
                      className="cursor-pointer border-b border-[var(--border)] last:border-0 hover:bg-[var(--hover)] focus-visible:bg-[var(--hover)]"
                      onClick={() => setSelected(profile)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setSelected(profile);
                        }
                      }}
                    >
                      <td className="px-4 py-3">
                        <p className="font-medium">{profile.display_name || "Unnamed founder"}</p>
                        <p className="text-xs text-[var(--muted)]">{profile.email || profile.company_name || profile.id}</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">{profile.invite_code || "—"}</td>
                      <td className="tabular px-4 py-3">{formatNumber(profile.referral_count)}</td>
                      <td className="tabular px-4 py-3">{formatNumber(profile.vault_karma)}</td>
                      <td className="px-4 py-3">
                        <Badge>{profile.unlocked_tier}</Badge>
                      </td>
                      <td className="tabular px-4 py-3">{savedCount(profile.id)}</td>
                      <td className="px-4 py-3 text-[var(--muted)]">{formatDate(profile.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        data.user_referrals.length === 0 ? (
          <EmptyState title="No referrals yet" body="Invite claims appear here after a founder qualifies a referral." />
        ) : (
        <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-[var(--border)] text-xs text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3 font-medium">Referrer</th>
                <th className="px-4 py-3 font-medium">Invitee</th>
                <th className="px-4 py-3 font-medium">Code</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Created</th>
              </tr>
            </thead>
            <tbody>
              {data.user_referrals.map((row) => (
                <tr key={row.id} className="border-b border-[var(--border)] last:border-0">
                  <td className="px-4 py-3">{nameFor(row.referrer_id)}</td>
                  <td className="px-4 py-3">{nameFor(row.referred_id)}</td>
                  <td className="px-4 py-3 font-mono text-xs">{row.invite_code}</td>
                  <td className="px-4 py-3">
                    <Badge tone={row.qualified_at ? "good" : "warn"}>{row.qualified_at ? "qualified" : "pending"}</Badge>
                  </td>
                  <td className="px-4 py-3 text-[var(--muted)]">{formatDate(row.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )
      )}

      <UserDrawer profile={selected} onClose={() => setSelected(null)} onSave={saveProfile} />
    </div>
  );
}

function UserDrawer({
  profile,
  onClose,
  onSave,
}: {
  profile: Profile | null;
  onClose: () => void;
  onSave: (profile: Profile) => Promise<void>;
}) {
  const { data } = useAdmin();
  const [tier, setTier] = useState<UnlockedTier>(profile?.unlocked_tier ?? "none");
  const [karma, setKarma] = useState(profile?.vault_karma ?? 0);
  const [company, setCompany] = useState(profile?.company_name ?? "");
  const [pitch, setPitch] = useState(profile?.pitch ?? "");

  useEffect(() => {
    if (!profile) return;
    setTier(profile.unlocked_tier);
    setKarma(profile.vault_karma);
    setCompany(profile.company_name ?? "");
    setPitch(profile.pitch ?? "");
  }, [profile]);

  if (!profile) return null;

  const invited = data.user_referrals.filter((row) => row.referrer_id === profile.id);
  const saved = data.user_perks.filter((row) => row.user_id === profile.id);
  const posts = data.community_referrals.filter((row) => row.author_id === profile.id);
  const tokens = data.push_tokens.filter((row) => row.user_id === profile.id);

  return (
    <Drawer
      open
      title={profile.display_name || "User detail"}
      onClose={onClose}
      footer={
        <div className="flex justify-end">
          <Button
            onClick={() =>
              void onSave({
                ...profile,
                unlocked_tier: tier,
                vault_karma: karma,
                company_name: company,
                pitch,
              })
                .then(onClose)
                .catch(() => {})
            }
          >
            Save admin changes
          </Button>
        </div>
      }
    >
      <div className="space-y-5" key={profile.id}>
        <div>
          <p className="text-sm font-medium">{profile.email || "Email available after service role is configured"}</p>
          <p className="text-xs text-[var(--muted)]">{profile.company_name || "No company"} · {profile.stage || "No stage"}</p>
          <p className="mt-2 text-sm text-[var(--muted)]">{profile.pitch || "No pitch yet."}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Unlocked tier">
            <Select defaultValue={profile.unlocked_tier} onChange={(event) => setTier(event.target.value as UnlockedTier)}>
              {TIERS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </Select>
          </Field>
          <Field label="Vault karma">
            <Input type="number" defaultValue={profile.vault_karma} onChange={(event) => setKarma(Number(event.target.value))} />
          </Field>
        </div>
        <Field label="Company">
          <Input defaultValue={profile.company_name ?? ""} onChange={(event) => setCompany(event.target.value)} />
        </Field>
        <Field label="Pitch">
          <Input defaultValue={profile.pitch ?? ""} onChange={(event) => setPitch(event.target.value)} />
        </Field>
        <section>
          <h3 className="text-sm font-semibold">Eligibility profile</h3>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {profile.building_type || "Unknown build"} · {profile.top_need || "No top need"} · {profile.setup_flags.join(", ") || "No setup flags"}
          </p>
        </section>
        <section>
          <h3 className="text-sm font-semibold">Invited users</h3>
          <ul className="mt-2 space-y-1 text-sm">
            {invited.length === 0 ? <li className="text-[var(--muted)]">No invites yet.</li> : null}
            {invited.map((row) => {
              const invitee = data.profiles.find((item) => item.id === row.referred_id);
              return (
                <li key={row.id}>
                  {invitee?.display_name || invitee?.email || row.referred_id.slice(0, 8)} · {row.qualified_at ? "qualified" : "pending"}
                </li>
              );
            })}
          </ul>
        </section>
        <section>
          <h3 className="text-sm font-semibold">Saved and claimed perks</h3>
          <ul className="mt-2 space-y-1 text-sm">
            {saved.length === 0 ? <li className="text-[var(--muted)]">No saved perks.</li> : null}
            {saved.map((row) => (
              <li key={`${row.user_id}-${row.perk_id}`}>
                {row.perk_id} · {row.status}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h3 className="text-sm font-semibold">Feed posts</h3>
          <ul className="mt-2 space-y-1 text-sm">
            {posts.length === 0 ? <li className="text-[var(--muted)]">No feed posts.</li> : null}
            {posts.map((row) => (
              <li key={row.id}>{row.headline}</li>
            ))}
          </ul>
        </section>
        <section>
          <h3 className="text-sm font-semibold">Push tokens</h3>
          <ul className="mt-2 space-y-1 text-sm">
            {tokens.length === 0 ? <li className="text-[var(--muted)]">No devices registered.</li> : null}
            {tokens.map((row) => (
              <li key={row.token} className="break-all font-mono text-xs">
                {row.platform} · {row.token}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Drawer>
  );
}
