import { useState } from "react";
import { ArrowLeft, Check, LogIn, X } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";

function moderationErrorMessage(error: { message?: string; data?: { code?: string } } | null | undefined) {
  if (error?.data?.code === "FORBIDDEN" || error?.message?.includes("required permission")) {
    return "This account is signed in, but it does not have Kindness Wall moderator access. Sign in with the website owner account.";
  }
  if (error?.data?.code === "UNAUTHORIZED" || error?.message?.includes("login")) {
    return "Please sign in with the website owner account to review submissions.";
  }
  return "The moderation queue is temporarily unavailable. Please try again shortly.";
}

export default function KindnessModeration() {
  const auth = useAuth({ redirectOnUnauthenticated: true });
  const [notice, setNotice] = useState("");
  const pending = trpc.kindness.pending.useQuery(undefined, {
    enabled: auth.isAuthenticated,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const moderate = trpc.kindness.moderate.useMutation({
    onSuccess: (_, variables) => {
      pending.refetch();
      setNotice(`Message ${variables.status}.`);
    },
    onError: error => setNotice(moderationErrorMessage(error)),
  });
  if (auth.loading || (!auth.isAuthenticated && !auth.error)) {
    return (
      <div className="moderation-page">
        <header><a href="/kindness"><ArrowLeft size={16} /> Back to Kindness Wall</a><h1>Kindness Wall moderation</h1><p>Review submissions before they appear publicly.</p></header>
        <main><p>Opening secure moderator sign-in…</p></main>
      </div>
    );
  }

  if (!auth.isAuthenticated) {
    return (
      <div className="moderation-page">
        <header><a href="/kindness"><ArrowLeft size={16} /> Back to Kindness Wall</a><h1>Kindness Wall moderation</h1><p>Review submissions before they appear publicly.</p></header>
        <main><div className="moderation-empty"><h2>Moderator sign-in required.</h2><p>Please sign in with the website owner account to review submissions.</p><button onClick={() => startLogin()}><LogIn size={16} /> Sign in</button></div></main>
      </div>
    );
  }

  return (
    <div className="moderation-page">
      <header><a href="/kindness"><ArrowLeft size={16} /> Back to Kindness Wall</a><h1>Kindness Wall moderation</h1><p>Review submissions before they appear publicly.</p></header>
      <main>
        {notice && <p className="moderation-notice" role="status">{notice}</p>}
        {pending.isError && <div className="moderation-empty"><h2>Unable to load submissions.</h2><p>{moderationErrorMessage(pending.error)}</p><button onClick={() => pending.refetch()}>Try again</button></div>}
        {!pending.isError && pending.isLoading && <p>Loading pending submissions…</p>}
        {!pending.isError && pending.data?.length === 0 && <div className="moderation-empty"><h2>Nothing waiting for review.</h2><p>New submissions will appear here after they are sent from the wall.</p></div>}
        {!pending.isError && <div className="moderation-list">{pending.data?.map(item => <article key={item.id}><div><span className="moderation-meta">Submitted {new Date(item.createdAt).toLocaleString()}</span><blockquote>“{item.message}”</blockquote><p>{item.displayName || "Anonymous"}{item.location ? ` · ${item.location}` : ""}</p></div><div className="moderation-actions"><button onClick={() => moderate.mutate({ id: item.id, status: "approved" })} disabled={moderate.isPending}><Check size={16} /> Approve</button><button onClick={() => moderate.mutate({ id: item.id, status: "rejected" })} disabled={moderate.isPending}><X size={16} /> Reject</button></div></article>)}</div>}
      </main>
    </div>
  );
}
