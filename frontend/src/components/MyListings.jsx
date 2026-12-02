import { eth } from "../lib/util";
import { Gate } from "./ListForm";
import { Unlock } from "./NoteCard";

export default function MyListings({ account, connect, mine, purchased, pending, busy, onWithdraw, onDelist, getLink, onError, goSell }) {
  if (!account) return <Gate text="Connect your wallet to see your listings, purchases and earnings." connect={connect} />;
  return (
    <>
      <section className="earn card">
        <div>
          <span className="eyebrow">Earnings</span>
          <div className="big"><b>{eth(pending)}</b> ETH</div>
          <p className="muted tiny">Available to withdraw to your wallet</p>
        </div>
        <button className="btn primary" disabled={pending === 0n || busy.withdraw} onClick={onWithdraw}>{busy.withdraw ? "Withdrawing…" : pending === 0n ? "Nothing to withdraw" : "Withdraw"}</button>
      </section>

      <h2 className="h2">My listings</h2>
      {mine.length === 0 ? (
        <div className="empty small"><p>You have not listed any notes yet.</p><button className="btn primary" onClick={goSell}>List a note</button></div>
      ) : (
        <div className="rows">
          {mine.map((n) => (
            <div key={n.id} className="card row-item">
              <div className="grow">
                <h3>{n.title}</h3>
                <div className="meta-line"><span className="mono">#{n.id}</span><span>{n.subject}</span><span>{eth(n.price)} ETH</span><span className={"tag " + (n.active ? "ok" : "")}>{n.active ? "Active" : "Delisted"}</span></div>
                <Unlock getLink={() => getLink(n.id)} onError={onError} label="Show my link" />
              </div>
              {n.active && <button className="btn danger sm" disabled={busy["delist" + n.id]} onClick={() => onDelist(n)}>{busy["delist" + n.id] ? "Delisting…" : "Delist"}</button>}
            </div>
          ))}
        </div>
      )}

      <h2 className="h2">Purchased</h2>
      {purchased.length === 0 ? <div className="empty small"><p>Notes you buy will show up here.</p></div> : (
        <div className="rows">
          {purchased.map((n) => (
            <div key={n.id} className="card row-item">
              <div className="grow"><h3>{n.title}</h3><div className="meta-line"><span>{n.subject}</span><span>{eth(n.price)} ETH</span></div>
                <Unlock getLink={() => getLink(n.id)} onError={onError} /></div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
