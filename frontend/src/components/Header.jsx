import { eth, short } from "../lib/util";
const tabs = [["browse", "Browse"], ["sell", "Sell"], ["mine", "My notes"]];
export default function Header({ tab, setTab, account, balance, connect, connecting, mock, pending }) {
  return (
    <header className="header">
      <div className="bar">
        <button className="logo" onClick={() => setTab("browse")} aria-label="NoteChain home">
          <svg viewBox="0 0 32 32" width="30" height="30"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#39ff9c" /><stop offset="1" stopColor="#a66bff" /></linearGradient></defs><rect width="32" height="32" rx="9" fill="#0b0a18" stroke="url(#lg)" /><path d="M9 22V10l14 12V10" fill="none" stroke="url(#lg)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span>Note<b>Chain</b></span>
          {mock && <em className="demo">demo</em>}
        </button>
        <nav className="tabs desktop-tabs" aria-label="Main">
          {tabs.map(([k, l]) => (
            <button key={k} className={"tab" + (tab === k ? " on" : "")} onClick={() => setTab(k)}>{l}{k === "mine" && pending > 0n ? <i className="dot" /> : null}</button>
          ))}
        </nav>
        {account ? (
          <div className="wallet" title={account}>
            <span className="pulse" />
            <span className="mono">{short(account)}</span>
            {balance != null && <span className="bal">{Number(eth(balance)).toLocaleString(undefined, { maximumFractionDigits: 3 })} ETH</span>}
          </div>
        ) : (
          <button className="btn primary sm" onClick={connect} disabled={connecting}>{connecting ? "Connecting…" : "Connect wallet"}</button>
        )}
      </div>
      <nav className="tabs mobile-tabs" aria-label="Main">
        {tabs.map(([k, l]) => (
          <button key={k} className={"tab" + (tab === k ? " on" : "")} onClick={() => setTab(k)}>{l}{k === "mine" && pending > 0n ? <i className="dot" /> : null}</button>
        ))}
      </nav>
    </header>
  );
}
