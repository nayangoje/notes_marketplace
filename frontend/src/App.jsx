import { useCallback, useEffect, useMemo, useState } from "react";
import { parseEther } from "ethers";
import { CONFIG } from "./config";
import { createChainApi } from "./lib/chain";
import { createMockApi } from "./lib/mock";
import { eth, errMsg, same, short } from "./lib/util";
import Header from "./components/Header";
import Hero from "./components/Hero";
import NoteCard from "./components/NoteCard";
import ListForm from "./components/ListForm";
import MyListings from "./components/MyListings";
import Toasts from "./components/Toasts";
import BuyModal from "./components/BuyModal";

const useMock = import.meta.env.VITE_MOCK === "true" || new URLSearchParams(location.search).has("mock");
const api = useMock ? createMockApi() : createChainApi();

export default function App() {
  const [tab, setTab] = useState(useMock ? new URLSearchParams(location.search).get("tab") || "browse" : "browse");
  const [account, setAccount] = useState(null);
  const [chainOk, setChainOk] = useState(true);
  const [notes, setNotes] = useState([]);
  const [owned, setOwned] = useState({});
  const [pending, setPending] = useState(0n);
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [busy, setBusy] = useState({});
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("All");
  const [buying, setBuying] = useState(null);
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((kind, text) => {
    const id = Math.random();
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5200);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const list = await api.getNotes();
      setNotes(list);
      setLoadError("");
      if (account) {
        const acc = {};
        await Promise.all(list.map(async (n) => { acc[n.id] = await api.hasAccess(n.id, account); }));
        setOwned(acc);
        setPending(await api.pendingWithdrawals(account));
        setBalance(await api.balance(account));
      } else { setOwned({}); setPending(0n); setBalance(null); }
    } catch (e) {
      setLoadError(`Could not reach the contract at ${CONFIG.rpcUrl}. Check your connection and that the contract is deployed on Sepolia.`);
    } finally { setLoading(false); }
  }, [account]);

  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => { if (useMock && new URLSearchParams(location.search).has("connect")) connect(); }, []); // demo helper

  useEffect(() => api.onWalletChange(async () => {
    const id = await api.currentChainId();
    setChainOk(id === CONFIG.chainId);
    setAccount(null);
    toast("info", "Wallet changed. Reconnect to continue.");
  }), [toast]);

  const connect = async () => {
    setConnecting(true);
    try {
      const { address } = await api.connect();
      setChainOk(true);
      setAccount(address);
      toast("ok", `Connected ${short(address)}`);
    } catch (e) { toast("err", errMsg(e)); }
    finally { setConnecting(false); }
  };

  const run = async (key, label, fn) => {
    setBusy((b) => ({ ...b, [key]: true }));
    try { await fn(); toast("ok", label); await refresh(); return true; }
    catch (e) { toast("err", errMsg(e)); return false; }
    finally { setBusy((b) => ({ ...b, [key]: false })); }
  };

  const buy = (n) => run("buy" + n.id, `Unlocked “${n.title}”`, () => api.buyNote(n.id, n.price));
  const list = (f) => run("list", "Note listed on-chain", () => api.listNote(f.title, f.subject, f.link, parseEther(f.price)));
  const withdraw = () => run("withdraw", `Withdrew ${eth(pending)} ETH`, () => api.withdraw());
  const delist = (n) => run("delist" + n.id, "Listing removed", () => api.delistNote(n.id));

  const subjects = useMemo(() => ["All", ...new Set(notes.filter((n) => n.active).map((n) => n.subject).filter(Boolean))], [notes]);
  const visible = notes.filter((n) => n.active)
    .filter((n) => subject === "All" || n.subject === subject)
    .filter((n) => (n.title + " " + n.subject).toLowerCase().includes(query.toLowerCase()))
    .reverse();
  const mine = notes.filter((n) => same(n.seller, account));
  const purchased = notes.filter((n) => owned[n.id] && !same(n.seller, account));

  return (
    <div className="app">
      <div className="bg" aria-hidden="true"><i className="orb o1" /><i className="orb o2" /><i className="orb o3" /><i className="grid" /></div>
      <Header tab={tab} setTab={setTab} account={account} balance={balance} connect={connect} connecting={connecting} mock={api.mock} pending={pending} />
      <main>
        {!chainOk && account === null && (
          <div className="banner warn">Wrong network. Connect to switch to {CONFIG.chainName} (chain {CONFIG.chainId}).</div>
        )}
        {tab === "browse" && (
          <>
            <Hero count={notes.filter((n) => n.active).length} account={account} connect={connect} connecting={connecting} goSell={() => setTab("sell")} />
            <section className="toolbar" id="browse">
              <div className="search">
                <svg viewBox="0 0 24 24" width="18" height="18"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search notes or subjects" aria-label="Search notes" />
              </div>
              <div className="chips" role="tablist" aria-label="Filter by subject">
                {subjects.map((s) => (
                  <button key={s} className={"chip" + (s === subject ? " on" : "")} onClick={() => setSubject(s)}>{s}</button>
                ))}
              </div>
            </section>
            {loadError && <div className="banner err">{loadError} <button className="link" onClick={refresh}>Retry</button></div>}
            {loading ? (
              <div className="grid-notes">{[0, 1, 2, 3].map((i) => <div key={i} className="card skeleton" />)}</div>
            ) : visible.length === 0 && !loadError ? (
              <div className="empty"><h3>No notes found</h3><p>{notes.length === 0 ? "Nobody has listed notes yet. Be the first." : "Try a different search or subject."}</p><button className="btn primary" onClick={() => setTab("sell")}>List a note</button></div>
            ) : (
              <div className="grid-notes">
                {visible.map((n) => (
                  <NoteCard key={n.id} note={n} account={account} owned={!!owned[n.id]} busy={!!busy["buy" + n.id]}
                    onBuy={() => (account ? setBuying(n) : connect())}
                    getLink={() => api.getFileHash(n.id)} onError={(e) => toast("err", errMsg(e))} />
                ))}
              </div>
            )}
          </>
        )}
        {tab === "sell" && <ListForm account={account} connect={connect} busy={!!busy.list} onSubmit={list} done={() => setTab("mine")} />}
        {tab === "mine" && (
          <MyListings account={account} connect={connect} mine={mine} purchased={purchased} pending={pending}
            busy={busy} onWithdraw={withdraw} onDelist={delist} getLink={(id) => api.getFileHash(id)} onError={(e) => toast("err", errMsg(e))} goSell={() => setTab("sell")} />
        )}
      </main>
      <footer>
        <span>NoteChain · {CONFIG.chainName} · chain {CONFIG.chainId}</span>
        <span className="mono">{short(CONFIG.contractAddress)}</span>
      </footer>
      {buying && (
        <BuyModal note={buying} busy={!!busy["buy" + buying.id]} onClose={() => setBuying(null)}
          onConfirm={async () => { if (await buy(buying)) setBuying(null); }} />
      )}
      <Toasts toasts={toasts} />
    </div>
  );
}
