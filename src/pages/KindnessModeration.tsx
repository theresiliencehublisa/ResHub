import { useState } from "react";
import { ArrowLeft, Check, LockKeyhole, LogOut, X } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function KindnessModeration() {
  const utils = trpc.useUtils();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const session = trpc.moderator.me.useQuery(undefined, { retry: false });
  const pending = trpc.kindness.pending.useQuery(undefined, {
    enabled: session.data?.authenticated === true,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const login = trpc.moderator.login.useMutation({
    onSuccess: async () => {
      setPassword("");
      setNotice("");
      await utils.moderator.me.invalidate();
    },
    onError: error => setNotice(error.message || "That password was not accepted."),
  });
  const logout = trpc.moderator.logout.useMutation({
    onSuccess: () => {
      utils.moderator.me.setData(undefined, { authenticated: false });
      setNotice("");
    },
  });
  const moderate = trpc.kindness.moderate.useMutation({
    onSuccess: async (_, variables) => {
      await pending.refetch();
      setNotice(`Message ${variables.status}.`);
    },
    onError: error => setNotice(error.message || "The moderation action could not be completed."),
  });

  return (
    <div className="moderation-page">
      <header>
        <a href="/kindness"><ArrowLeft size={16} /> Back to Kindness Wall</a>
        <div className="moderation-heading-row">
          <div><h1>Kindness Wall moderation</h1><p>Review submissions before they appear publicly.</p></div>
          {session.data?.authenticated && <button className="moderation-logout" onClick={() => logout.mutate()} disabled={logout.isPending}><LogOut size={16} /> Sign out</button>}
        </div>
      </header>
      <main>
        {notice && <p className="moderation-notice" role="status">{notice}</p>}
        {session.isLoading && <p>Checking moderator access…</p>}
        {!session.isLoading && !session.data?.authenticated && (
          <form className="moderation-empty moderation-login" onSubmit={event => { event.preventDefault(); login.mutate({ password }); }}>
            <LockKeyhole size={28} aria-hidden="true" />
            <h2>Private moderator sign-in</h2>
            <p>Enter the password for the Kindness Wall review page.</p>
            <label htmlFor="moderator-password">Moderator password</label>
            <div className="moderation-password-row"><input id="moderator-password" type={showPassword ? "text" : "password"} value={password} onChange={event => { setPassword(event.target.value); setNotice(""); }} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} required /><button type="button" className="moderation-show-password" onClick={() => setShowPassword(current => !current)} aria-pressed={showPassword}>{showPassword ? "Hide" : "Show"}</button></div>
            <button className="moderation-submit" type="submit" disabled={login.isPending || !password}>{login.isPending ? "Signing in…" : "Open review queue"}</button>
          </form>
        )}
        {session.data?.authenticated && (
          <>
            {pending.isError && <div className="moderation-empty"><h2>Unable to load submissions.</h2><p>The review queue is temporarily unavailable.</p><button onClick={() => pending.refetch()}>Try again</button></div>}
            {!pending.isError && pending.isLoading && <p>Loading pending submissions…</p>}
            {!pending.isError && !pending.isLoading && pending.data?.length === 0 && <div className="moderation-empty"><h2>Nothing waiting for review.</h2><p>New submissions will appear here after they are sent from the wall.</p></div>}
            {!pending.isError && <div className="moderation-list">{pending.data?.map(item => <article key={item.id}><div><span className="moderation-meta">Submitted {new Date(item.createdAt).toLocaleString()}</span><blockquote>“{item.message}”</blockquote><p>{item.displayName || "Anonymous"}{item.location ? ` · ${item.location}` : ""}</p></div><div className="moderation-actions"><button onClick={() => moderate.mutate({ id: item.id, status: "approved" })} disabled={moderate.isPending}><Check size={16} /> Approve</button><button onClick={() => moderate.mutate({ id: item.id, status: "rejected" })} disabled={moderate.isPending}><X size={16} /> Reject</button></div></article>)}</div>}
          </>
        )}
      </main>
    </div>
  );
}
