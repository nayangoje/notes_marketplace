import { useEffect } from "react";
import { eth, short } from "../lib/util";
export default function BuyModal({ note, busy, onClose, onConfirm }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && !busy && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [busy, onClose]);
  return (
    <div className="overlay" onClick={() => !busy && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Confirm purchase" onClick={(e) => e.stopPropagation()}>
        <span className="eyebrow">Confirm purchase</span>
        <h2>{note.title}</h2>
        <dl>
          <div><dt>Subject</dt><dd>{note.subject || "-"}</dd></div>
          <div><dt>Seller</dt><dd className="mono">{short(note.seller)}</dd></div>
          <div><dt>You pay</dt><dd className="big">{eth(note.price)} ETH</dd></div>
        </dl>
        <p className="muted">MetaMask will ask you to approve exactly this amount. The file link unlocks right after the transaction confirms.</p>
        <div className="row">
          <button className="btn ghost" onClick={onClose} disabled={busy}>Cancel</button>
          <button className="btn primary" onClick={onConfirm} disabled={busy}>{busy ? "Waiting for confirmation…" : "Pay & unlock"}</button>
        </div>
      </div>
    </div>
  );
}
