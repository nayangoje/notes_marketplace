import { parseEther } from "ethers";

// In-memory fake of the contract so the UI can be run and tested without a node.
// Enable with ?mock=1 (or VITE_MOCK=true).
const ME = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
const OTHER = "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC";
const OTHER2 = "0x90F79bf6EB2c4f870365E785982E1f101E93b906";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function createMockApi() {
  let connected = false;
  const notes = [
    { id: 1, seller: OTHER, title: "Operating Systems: Complete Unit 1-5", subject: "Operating Systems", fileLink: "https://ipfs.io/ipfs/QmOSnotes111", price: parseEther("0.02"), active: true },
    { id: 2, seller: ME, title: "DBMS Normalisation Cheat Sheet", subject: "DBMS", fileLink: "https://ipfs.io/ipfs/QmDBMS222", price: parseEther("0.005"), active: true },
    { id: 3, seller: OTHER2, title: "Cyber Security Lab Revision Guide", subject: "Cyber Security", fileLink: "https://ipfs.io/ipfs/QmCyber333", price: parseEther("0.01"), active: true },
    { id: 4, seller: OTHER, title: "Data Structures: Trees and Graphs", subject: "DSA", fileLink: "https://ipfs.io/ipfs/QmDSA444", price: parseEther("0.015"), active: true },
    { id: 5, seller: OTHER2, title: "Engineering Maths III Formula Sheet", subject: "Mathematics", fileLink: "https://ipfs.io/ipfs/QmMath555", price: parseEther("0.003"), active: true },
    { id: 6, seller: OTHER, title: "Old Computer Networks Notes", subject: "Networks", fileLink: "https://ipfs.io/ipfs/QmCN666", price: parseEther("0.008"), active: false },
  ];
  const access = new Set(["2:" + ME.toLowerCase()]);
  const pending = { [ME.toLowerCase()]: parseEther("0.045") };
  let balance = parseEther("9999.87");
  const lc = (a) => a.toLowerCase();
  return {
    mock: true,
    hasWallet: () => true,
    async connect() { await sleep(400); connected = true; return { address: ME, chainId: 11155111 }; },
    async ensureChain() {},
    onWalletChange: () => () => {},
    currentChainId: async () => 11155111,
    getNotes: async () => { await sleep(500); return notes.map((n) => ({ ...n })); },
    hasAccess: async (id, a) => access.has(id + ":" + lc(a)),
    pendingWithdrawals: async (a) => pending[lc(a)] ?? 0n,
    balance: async () => balance,
    async listNote(title, subject, link, price) {
      await sleep(900);
      if (!title) throw new Error("Title required");
      notes.push({ id: notes.length + 1, seller: ME, title, subject, fileLink: link, price, active: true });
      access.add(notes.length + ":" + lc(ME));
    },
    async buyNote(id, price) {
      await sleep(1100);
      const n = notes.find((x) => x.id === id);
      if (!n.active) throw new Error("Note not available");
      if (price !== n.price) throw new Error("Send exact price");
      access.add(id + ":" + lc(ME));
      pending[lc(n.seller)] = (pending[lc(n.seller)] ?? 0n) + price;
      balance -= price;
    },
    async withdraw() {
      await sleep(900);
      balance += pending[lc(ME)] ?? 0n;
      pending[lc(ME)] = 0n;
    },
    async delistNote(id) { await sleep(700); notes.find((x) => x.id === id).active = false; },
    async getFileHash(id) {
      if (!access.has(id + ":" + lc(ME))) throw new Error("Buy the note first");
      return notes.find((x) => x.id === id).fileLink;
    },
  };
}
