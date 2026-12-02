import { useState } from "react";
import { parseEther } from "ethers";
import { toUrl } from "../lib/util";

const SUBJECTS = ["Operating Systems", "DBMS", "Data Structures", "Computer Networks", "Cyber Security", "Mathematics", "Other"];

export default function ListForm({ account, connect, busy, onSubmit, done }) {
  const [f, setF] = useState({ title: "", subject: SUBJECTS[0], link: "", price: "" });
  const [touched, setTouched] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const errs = {};
  if (!f.title.trim()) errs.title = "Give your notes a title";
  if (!f.link.trim()) errs.link = "Add the file link (Drive, IPFS, etc.)";
  else if (!/^(https?:\/\/|ipfs:\/\/|Qm|bafy)/i.test(f.link.trim())) errs.link = "Use a full https:// or ipfs:// link";
  try { if (!(parseEther(f.price || "0") > 0n)) errs.price = "Price must be above 0"; } catch { errs.price = "Enter a valid ETH amount"; }
  const ok = Object.keys(errs).length === 0;

  const submit = async (e) => {
    e.preventDefault(); setTouched(true);
    if (!ok) return;
    const good = await onSubmit({ ...f, title: f.title.trim(), link: f.link.trim() });
    if (good) { setF({ title: "", subject: SUBJECTS[0], link: "", price: "" }); setTouched(false); done(); }
  };
  if (!account) return <Gate text="Connect your wallet to list notes for sale." connect={connect} />;
  return (
    <section className="split">
      <div>
        <span className="eyebrow">Sell</span>
        <h2 className="h2">List your notes</h2>
        <p className="muted">Your file link stays hidden in the UI until someone pays. Pick a price in test ETH; buyers must send exactly this amount.</p>
        <p className="warnbox">Heads up: anything stored on-chain is technically readable by anyone who queries the contract. Share links you are fine with buyers having.</p>
      </div>
      <form className="card form" onSubmit={submit} noValidate>
        <label>Title<input value={f.title} onChange={set("title")} placeholder="e.g. OS Unit 3: Memory Management" maxLength={90} />{touched && errs.title && <small>{errs.title}</small>}</label>
        <label>Subject<select value={f.subject} onChange={set("subject")}>{SUBJECTS.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label>File link<input value={f.link} onChange={set("link")} placeholder="https://drive.google.com/… or ipfs://…" inputMode="url" />{touched && errs.link && <small>{errs.link}</small>}</label>
        <label>Price (ETH)<div className="suffix"><input value={f.price} onChange={set("price")} placeholder="0.01" inputMode="decimal" /><span>ETH</span></div>{touched && errs.price && <small>{errs.price}</small>}</label>
        {f.link && !errs.link && <p className="muted tiny mono">Preview: {toUrl(f.link.trim())}</p>}
        <button className="btn primary" disabled={busy}>{busy ? "Confirm in wallet…" : "List note"}</button>
      </form>
    </section>
  );
}

export function Gate({ text, connect }) {
  return (
    <div className="empty"><h3>Wallet not connected</h3><p>{text}</p><button className="btn primary" onClick={connect}>Connect wallet</button></div>
  );
}
