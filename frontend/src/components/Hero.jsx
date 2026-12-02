export default function Hero({ count, account, connect, connecting, goSell }) {
  return (
    <section className="hero">
      <span className="eyebrow"><i className="pulse" /> Live on-chain · test ETH only</span>
      <h1>Notes worth <span className="grad">paying for.</span></h1>
      <p>Buy class notes from classmates with test ETH, unlock the file instantly, and sellers keep every wei. No middleman.</p>
      <div className="cta">
        {account ? <button className="btn primary" onClick={goSell}>List your notes</button>
          : <button className="btn primary" onClick={connect} disabled={connecting}>{connecting ? "Connecting…" : "Connect MetaMask"}</button>}
        <a className="btn ghost" href="#browse">Browse {count} note{count === 1 ? "" : "s"}</a>
      </div>
      <ul className="steps">
        <li><b>1</b> List with a price</li><li><b>2</b> Buyer pays exact amount</li><li><b>3</b> Link unlocks, seller withdraws</li>
      </ul>
    </section>
  );
}
