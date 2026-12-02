import { formatEther } from "ethers";
export const short = (a) => (a ? a.slice(0, 6) + "…" + a.slice(-4) : "");
export const eth = (wei) => {
  const s = formatEther(wei);
  const [i, d = ""] = s.split(".");
  const t = d.replace(/0+$/, "").slice(0, 6);
  return t ? `${i}.${t}` : i;
};
export const same = (a, b) => !!a && !!b && a.toLowerCase() === b.toLowerCase();
export const errMsg = (e) => {
  const m = e?.reason || e?.shortMessage || e?.info?.error?.message || e?.message || "Something went wrong";
  if (e?.code === "ACTION_REJECTED" || e?.code === 4001) return "Transaction rejected in wallet.";
  return m.replace(/^execution reverted: /, "").replace(/^Error: /, "");
};
export const hue = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
export const toUrl = (v) => {
  if (/^https?:\/\//i.test(v)) return v;
  if (/^ipfs:\/\//i.test(v)) return "https://ipfs.io/ipfs/" + v.slice(7);
  if (/^(Qm[1-9A-HJ-NP-Za-km-z]{44}|bafy[a-z0-9]+)/.test(v)) return "https://ipfs.io/ipfs/" + v;
  return "https://" + v;
};
