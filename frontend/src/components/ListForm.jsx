import { useState } from "react";
import { parseEther } from "ethers";
import { toUrl } from "../lib/util";

const SUBJECTS = ["Operating Systems", "DBMS", "Data Structures", "Computer Networks", "Cyber Security", "Mathematics", "Other"];

async function uploadToIpfs(file) {
  const s = await fetch("/api/sign");
  const sj = await s.json();
  if (!s.ok || !sj.url) throw new Error("Could not get an upload URL");
  const fd = new FormData();
  fd.append("file", file);
  fd.append("network", "public");
  const u = await fetch(sj.url, { method: "POST", body: fd });
  const uj = await u.json();
  const cid = uj?.data?.cid || uj?.cid;
  if (!u.ok || !cid) throw new Error("IPFS upload failed");
  return "ipfs://" + cid;
}

export default function ListForm({ account, connect, busy, onSubmit, done }) {
  const [f, setF] = useState({ title: "", subject: SUBJECTS[0], link: "", price: "" });
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [upErr, setUpErr] = useState("");
  const [touched, setTouched] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const errs = {};
  if (!f.title.trim()) errs.title = "Give your notes a title";
  if (!file && !f.link.trim()) errs.link = "Pick a file to upload, or paste a link";
  else if (!file && !/^(https?:\/\/|ipfs:\/\/|Qm|bafy)/i.test(f.link.trim())) errs.link = "Use a full https:// or ipfs:// link";
  try { if (!(parseEther(f.price || "0") > 0n)) errs.price = "Price must be above 0"; } catch { errs.price = "Enter a valid ETH amount"; }
  const ok = Object.keys(errs).length === 0;

  const submit = async (e) => {
    e.preventDefault(); setTouched(true); setUpErr("");
    if (!ok) return;
    let link = f.link.trim();
    if (file) {
      setUploading(true);
      try { link = await uploadToIpfs(file); }
      catch (err) { setUpErr(err.message || "Upload failed"); setUploading(false); return; }
      setUploading(false);
    }
    const good = await onSubmit({ ...f, title: f.title.trim(), link });
    if (good) { setF({ title: "", subject: SUBJECTS[0], link: "", price: "" }); setFile(null); setTouched(false); done(); }
  };
  if (!account) return <Gate text="Connect your wallet to list notes for sale." connect={connect} />;
  return (
    <section className="split">
      <div>
        <span className="eyebrow">Sell</span>
        <h2 className="h2">List your notes</h2>
        <p className="muted">Upload your file to IPFS. Its link stays hidden in the UI until someone pays. Pick a price in test ETH; buyers must send exactly this amount.</p>
        <p className="warnbox">Heads up: anything stored on-chain or on IPFS is technically readable by anyone who finds the link. Only upload files you are fine with buyers having.</p>
      </div>
      <form className="card form" onSubmit={submit} noValidate>
        <label>Title<input value={f.title} onChange={set("title")} placeholder="e.g. OS Unit 3: Memory Management" maxLength={90} />{touched && errs.title && <small>{errs.title}</small>}</label>
        <label>Subject<select value={f.subject} onChange={set("subject")}>{SUBJECTS.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label>File (PDF, up to 10 MB)<input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} />{touched && errs.link && !file && <small>{errs.link}</small>}</label>
        {!file && <label>Or paste a link<input value={f.link} onChange={set("link")} placeholder="https://… or ipfs://…" inputMode="url" /></label>}
        <label>Price (ETH)<div className="suffix"><input value={f.price} onChange={set("price")} placeholder="0.01" inputMode="decimal" /><span>ETH</span></div>{touched && errs.price && <small>{errs.price}</small>}</label>
        {!file && f.link && !errs.link && <p className="muted tiny mono">Preview: {toUrl(f.link.trim())}</p>}
        {upErr && <small>{upErr}</small>}
        <button className="btn primary" disabled={busy || uploading}>{uploading ? "Uploading to IPFS…" : busy ? "Confirm in wallet…" : "List note"}</button>
      </form>
    </section>
  );
}

export function Gate({ text, connect }) {
  return (
    <div className="empty"><h3>Wallet not connected</h3><p>{text}</p><button className="btn primary" onClick={connect}>Connect wallet</button></div>
  );
}
