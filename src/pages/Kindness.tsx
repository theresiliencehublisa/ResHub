import { FormEvent, useState } from "react";
import { ArrowLeft, ArrowRight, Heart, ShieldCheck } from "lucide-react";
import { trpc } from "@/lib/trpc";
import Head from "@/components/Head";

export function formatKindnessError(message: string) {
  if (message.includes("Unexpected token") || message.includes("The page could not be found")) {
    return "The Kindness Wall is temporarily unavailable. Please try again shortly.";
  }
  return message;
}

export default function Kindness() {
  const [liked, setLiked] = useState<number[]>([]);
  const [message, setMessage] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [location, setLocation] = useState("");
  const [attributed, setAttributed] = useState(false);
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const approved = trpc.kindness.approved.useQuery();
  const submit = trpc.kindness.submit.useMutation({
    onSuccess: () => { setSubmitted(true); setMessage(""); setDisplayName(""); setLocation(""); setConsent(false); setAttributed(false); },
    onError: error => setError(formatKindnessError(error.message)),
  });
  const messages = approved.data || [];
  const toggleLike = (id: number) => setLiked(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!consent) { setError("Please confirm that your message contains no personal or contact details."); return; }
    submit.mutate({ message, displayName: attributed ? displayName || null : null, location: attributed ? location || null : null });
  };

  const approvedError = approved.isError ? "The Kindness Wall is temporarily unavailable. Please try again shortly." : "";

  return (
    <div className="kindness-page">
      <Head title="The Kindness Wall — The Resilience Hub" />
      <header className="kindness-header"><a href="/" className="kindness-back"><ArrowLeft size={16} /> Back to The Resilience Hub</a><span className="kindness-brand">The Kindness Wall</span></header>
      <main>
        <section className="kindness-hero"><div><span className="new-kicker">A little good, passed on</span><h1>Read a kind message, or leave one.</h1><p>A small reminder from someone nearby can make a difficult day feel a little less alone.</p><div className="kindness-actions"><a className="new-button new-button-dark" href="#messages">Read a message <ArrowRight size={16} /></a><a className="new-button kindness-outline" href="#leave-message">Leave a message <ArrowRight size={16} /></a></div></div><div className="kindness-note"><span>“</span><blockquote>You don’t have to have it all figured out today. Just take the next small step.</blockquote><small>A community message</small></div></section>
        <section id="messages" className="kindness-messages"><div className="kindness-heading"><div><span className="new-kicker">Words worth passing on</span><h2>Keep what helps.</h2></div><p>{approved.isLoading ? "Loading approved messages…" : approvedError || (messages.length ? "Messages shared by the community and approved by the Hub team." : "The first approved messages will appear here soon.")}</p></div>{approvedError ? <p className="kindness-error" role="alert">{approvedError}</p> : <div className="kindness-grid">{messages.map(item => <article className="kindness-card" key={item.id}><blockquote>“{item.message}”</blockquote><div><span>{item.displayName || "Anonymous"}{item.location ? ` · ${item.location}` : ""}</span><button onClick={() => toggleLike(item.id)} aria-pressed={liked.includes(item.id)} aria-label="Send a heart"><Heart size={15} fill={liked.includes(item.id) ? "currentColor" : "none"} /> {liked.includes(item.id) ? "Thank you" : "Send a heart"}</button></div></article>)}</div>}</section>
        <section id="leave-message" className="kindness-form"><div><span className="new-kicker">Leave something kind behind</span><h2>A few words can travel further than you think.</h2><p>Every message is reviewed by the Hub team before it appears publicly. Please keep it short and leave out contact details or identifying information.</p></div><form onSubmit={handleSubmit}><label>Message<textarea value={message} onChange={event => setMessage(event.target.value)} maxLength={400} required placeholder="What would you want someone nearby to hear today?" /></label><div className="kindness-count">{message.length} / 400</div><fieldset><legend>How would you like to be shown?</legend><label><input type="radio" checked={!attributed} onChange={() => setAttributed(false)} /> Anonymous</label><label><input type="radio" checked={attributed} onChange={() => setAttributed(true)} /> Add my first name and broad location</label>{attributed && <div className="kindness-attribution"><input value={displayName} onChange={event => setDisplayName(event.target.value)} maxLength={40} placeholder="First name (optional)" /><input value={location} onChange={event => setLocation(event.target.value)} maxLength={60} placeholder="City or region (optional)" /></div>}</fieldset><label className="kindness-consent"><input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} /> <span>I understand my message may be published after review, and I have not included contact details or anyone else’s personal information.</span></label>{error && <p className="kindness-error" role="alert">{error}</p>}{submitted && <p className="kindness-success" role="status"><strong>Thanks for adding a little good.</strong> Your message has been received for review. It will not appear publicly until approved.</p>}<button className="new-button new-button-dark" type="submit" disabled={submit.isPending}>{submit.isPending ? "Sending for review…" : "Send for review"}</button></form></section>
        <section className="kindness-safety"><ShieldCheck size={18} /><span><strong>This wall is for positive notes, not support requests.</strong> It is not monitored as a crisis service. If you or someone else is in immediate danger, call <a href="tel:000">000</a>. For crisis support, call <a href="tel:131114">Lifeline 13 11 14</a> or <a href="tel:1300659467">Suicide Call Back Service 1300 659 467</a>.</span></section>
      </main>
      <footer className="kindness-footer"><span>The Resilience Hub · You never have to walk it alone.</span><a href="/">Return to the Hub <ArrowRight size={14} /></a></footer>
    </div>
  );
}
