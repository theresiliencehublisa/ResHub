import { useState } from "react";
import { ArrowLeft, Check, X } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function KindnessModeration() {
  const [notice, setNotice] = useState("");
  const pending = trpc.kindness.pending.useQuery();
  const moderate = trpc.kindness.moderate.useMutation({
    onSuccess: (_, variables) => { setNotice(`Message ${variables.status}.`); pending.refetch(); },
    onError: error => setNotice(error.message),
  });
  return <div className="moderation-page"><header><a href="/kindness"><ArrowLeft size={16} /> Back to Kindness Wall</a><h1>Kindness Wall moderation</h1><p>Review submissions before they appear publicly.</p></header><main>{notice && <p className="moderation-notice" role="status">{notice}</p>}{pending.isLoading && <p>Loading pending submissions…</p>}{pending.data?.length === 0 && <div className="moderation-empty"><h2>Nothing waiting for review.</h2><p>New submissions will appear here after they are sent from the wall.</p></div>}<div className="moderation-list">{pending.data?.map(item => <article key={item.id}><div><span className="moderation-meta">Submitted {new Date(item.createdAt).toLocaleString()}</span><blockquote>“{item.message}”</blockquote><p>{item.displayName || "Anonymous"}{item.location ? ` · ${item.location}` : ""}</p></div><div className="moderation-actions"><button onClick={() => moderate.mutate({ id: item.id, status: "approved" })} disabled={moderate.isPending}><Check size={16} /> Approve</button><button onClick={() => moderate.mutate({ id: item.id, status: "rejected" })} disabled={moderate.isPending}><X size={16} /> Reject</button></div></article>)}</div></main></div>;
}
