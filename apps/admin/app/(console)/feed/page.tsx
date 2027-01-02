"use client";

import { useEffect, useMemo, useState } from "react";
import { useAdmin } from "@/components/admin-provider";
import { Badge, Button, Drawer, EmptyState, Favicon, Field, Input, Modal, PageHeader, Select, Textarea } from "@/components/ui";
import { faviconUrl, formatDateTime, isSafeHttpUrl } from "@/lib/format";
import { FEED_CATEGORIES, type CommunityReferral, type FeedCategory } from "@/lib/types";

export default function FeedPage() {
  const { data, loading, error, saveFeedPost, deleteFeedPost, reviewSubmission, resolveReport } = useAdmin();
  const [tab, setTab] = useState<"posts" | "submissions" | "reports">("posts");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<CommunityReferral | null>(null);
  const [deleting, setDeleting] = useState<CommunityReferral | null>(null);

  const posts = useMemo(() => {
    return data.community_referrals.filter((post) =>
      `${post.platform} ${post.headline} ${post.author_label}`.toLowerCase().includes(query.toLowerCase()),
    );
  }, [data.community_referrals, query]);

  if (loading) return <p className="text-sm text-[var(--muted)]">Loading moderation queues…</p>;
  if (error) return <EmptyState title="Could not load feed" body={error} />;

  return (
    <div>
      <PageHeader title="Community feed and moderation" description="Edit posts, review founder submissions, and resolve abuse reports." />
      <div className="mb-4 flex flex-wrap gap-2">
        <Button variant={tab === "posts" ? "primary" : "secondary"} onClick={() => setTab("posts")}>
          Feed posts
        </Button>
        <Button variant={tab === "submissions" ? "primary" : "secondary"} onClick={() => setTab("submissions")}>
          Submissions
        </Button>
        <Button variant={tab === "reports" ? "primary" : "secondary"} onClick={() => setTab("reports")}>
          Abuse reports
        </Button>
      </div>

      {tab === "posts" ? (
        <>
          <div className="mb-4">
            <Input placeholder="Search posts" value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
          <div className="space-y-3">
            {posts.length === 0 ? (
              <EmptyState title="No feed posts" body="Community posts appear here after founders share a code or link." />
            ) : null}
            {posts.map((post) => {
              const good = post.seed_upvote_count + post.upvote_count;
              const bad = post.seed_downvote_count + post.downvote_count;
              return (
                <article key={post.id} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <Favicon url={faviconUrl(post.url)} alt="" />
                      <div>
                        <p className="font-medium">{post.headline}</p>
                        <p className="text-xs text-[var(--muted)]">
                          {post.platform} · {post.author_label} · {formatDateTime(post.created_at)}
                        </p>
                        {isSafeHttpUrl(post.url) ? (
                          <a href={post.url!} className="text-xs underline" target="_blank" rel="noreferrer">
                            {post.url}
                          </a>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex flex-wrap justify-end gap-1">
                      {post.is_hidden ? <Badge tone="warn">Hidden</Badge> : <Badge tone="good">Visible</Badge>}
                      {post.is_example ? <Badge>Example</Badge> : null}
                    </div>
                  </div>
                  <p className="tabular mt-3 text-sm text-[var(--muted)]">
                    Good {good} · Bad {bad}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button variant="secondary" onClick={() => setEditing(post)}>
                      Edit
                    </Button>
                      <Button
                        variant="secondary"
                        onClick={() => {
                          void saveFeedPost({ ...post, is_hidden: !post.is_hidden }).catch(() => {});
                        }}
                      >
                      {post.is_hidden ? "Restore" : "Hide"}
                    </Button>
                    <Button variant="danger" onClick={() => setDeleting(post)}>
                      Delete
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      ) : null}

      {tab === "submissions" ? (
        <div className="space-y-3">
          {data.perk_submissions.length === 0 ? (
            <EmptyState title="No submissions" body="Founder perk submissions will land in this queue." />
          ) : null}
          {data.perk_submissions.map((row) => (
            <article key={row.id} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">
                    {row.provider} · {row.title}
                  </p>
                  <p className="text-sm text-[var(--muted)]">{row.notes || "No notes"}</p>
                  {isSafeHttpUrl(row.url) ? (
                    <a href={row.url} className="text-xs underline" target="_blank" rel="noreferrer">
                      {row.url}
                    </a>
                  ) : null}
                </div>
                <Badge tone={row.status === "pending" ? "warn" : row.status === "approved" ? "good" : "bad"}>{row.status}</Badge>
              </div>
              {row.status === "pending" ? (
                <div className="mt-3 flex gap-2">
                  <Button onClick={() => void reviewSubmission(row, "approved").catch(() => {})}>Approve and publish</Button>
                  <Button variant="secondary" onClick={() => void reviewSubmission(row, "rejected").catch(() => {})}>
                    Reject
                  </Button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      ) : null}

      {tab === "reports" ? (
        <div className="space-y-3">
          {data.referral_reports.length === 0 ? (
            <EmptyState title="No abuse reports" body="Reported community posts will show up here for review." />
          ) : null}
          {data.referral_reports.map((report) => {
            const post = data.community_referrals.find((item) => item.id === report.referral_id);
            return (
              <article key={report.id} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{post?.headline || "Removed post"}</p>
                    <p className="text-sm text-[var(--muted)]">
                      {report.reason} · {report.details || "No details"}
                    </p>
                  </div>
                  <Badge tone={report.resolved_at ? "good" : "warn"}>{report.resolved_at ? "resolved" : "open"}</Badge>
                </div>
                {!report.resolved_at ? (
                  <div className="mt-3 flex gap-2">
                    <Button variant="secondary" onClick={() => void resolveReport(report.id, false).catch(() => {})}>
                      Resolve
                    </Button>
                    <Button variant="danger" onClick={() => void resolveReport(report.id, true).catch(() => {})}>
                      Resolve and hide post
                    </Button>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : null}

      <FeedDrawer post={editing} onClose={() => setEditing(null)} onSave={saveFeedPost} />
      <Modal
        open={Boolean(deleting)}
        title="Delete feed post"
        onClose={() => setDeleting(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (deleting) void deleteFeedPost(deleting.id);
                setDeleting(null);
              }}
            >
              Delete permanently
            </Button>
          </>
        }
      >
        This removes the post, its votes, and related reports.
      </Modal>
    </div>
  );
}

function FeedDrawer({
  post,
  onClose,
  onSave,
}: {
  post: CommunityReferral | null;
  onClose: () => void;
  onSave: (post: CommunityReferral) => Promise<void>;
}) {
  const [headline, setHeadline] = useState(post?.headline ?? "");
  const [note, setNote] = useState(post?.note ?? "");
  const [category, setCategory] = useState<FeedCategory>(post?.category ?? "Other");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!post) return;
    setHeadline(post.headline);
    setNote(post.note ?? "");
    setCategory(post.category);
  }, [post]);

  if (!post) return null;

  return (
    <Drawer
      open
      title="Edit feed post"
      onClose={onClose}
      footer={
        <div className="flex justify-end">
          <Button
            disabled={saving}
            onClick={() => {
              if (!headline.trim()) {
                setError("Headline is required.");
                return;
              }
              setSaving(true);
              setError("");
              void onSave({ ...post, headline: headline.trim(), note, category })
                .then(onClose)
                .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not save post."))
                .finally(() => setSaving(false));
            }}
          >
            {saving ? "Saving…" : "Save post"}
          </Button>
        </div>
      }
    >
      <div className="space-y-3" key={post.id}>
        <Field label="Headline" error={error}>
          <Input value={headline} onChange={(event) => setHeadline(event.target.value)} />
        </Field>
        <Field label="Category">
          <Select defaultValue={post.category} onChange={(event) => setCategory(event.target.value as FeedCategory)}>
            {FEED_CATEGORIES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Select>
        </Field>
        <Field label="Note">
          <Textarea defaultValue={post.note ?? ""} onChange={(event) => setNote(event.target.value)} />
        </Field>
      </div>
    </Drawer>
  );
}
