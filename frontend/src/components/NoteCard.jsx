import { useState } from "react";
import { eth, hue, same, short, toUrl } from "../lib/util";

export function Unlock({ getLink, onError, label = "Reveal file link" }) {
  const [link, setLink] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const reveal = async () => {
    setLoading(true);
    try { setLink(await getLink()); } catch (e) { onError(e); } finally { setLoading(false); }
  };
  if (!link) return <button className="btn unlock" onClick={reveal} disabled={loading}>{loading ? "Fetching…" : label}</button>;
  return (
    <div className="linkbox">
      <a href={toUrl(link)} target="_blank" rel="noreferrer noopener" className="btn open">Open notes ↗</a>
      <button className="btn ghost sm" onClick={() => { navigator.clipboard?.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? "Copied" : "Copy"}</button>
      <code className="mono link" title={link}>{link}</code>
    </div>
  );
}

export default function NoteCard({ note, account, owned, busy, onBuy, getLink, onError }) {
  const h = hue(note.subject || note.title);
  const mine = same(note.seller, account);
  return (
    <article className="card note" style={{ "--h": h }}>
      <div className="thumb"><span>{(note.subject || "Notes").slice(0, 22)}</span><em>#{note.id}</em></div>
      <h3>{note.title}</h3>
      <div className="meta"><span>Seller</span><span className="mono">{mine ? "You" : short(note.seller)}</span></div>
      <div className="foot">
        <div className="price"><b>{eth(note.price)}</b> ETH</div>
        {mine ? <span className="tag">Your listing</span>
          : owned ? <span className="tag ok">Owned</span>
          : <button className="btn primary sm" onClick={onBuy} disabled={busy}>{busy ? "Buying…" : account ? "Buy" : "Connect to buy"}</button>}
      </div>
      {(owned || mine) && <Unlock getLink={getLink} onError={onError} />}
    </article>
  );
}
