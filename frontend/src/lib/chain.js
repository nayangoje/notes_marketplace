import { BrowserProvider, Contract, JsonRpcProvider } from "ethers";
import { CONFIG } from "../config";
import { ABI } from "./abi";

const toNote = (n) => ({
  id: Number(n.id),
  seller: n.seller,
  title: n.title,
  subject: n.subject,
  fileLink: n.ipfsHash, // only returned to buyers/seller via getFileHash in the UI
  price: n.price,
  active: n.active,
});

// Real implementation backed by MetaMask + the deployed contract.
export function createChainApi() {
  const read = new Contract(CONFIG.contractAddress, ABI, new JsonRpcProvider(CONFIG.rpcUrl, CONFIG.chainId, { staticNetwork: true }));
  let browser = null;
  let signer = null;
  const write = () => new Contract(CONFIG.contractAddress, ABI, signer);

  return {
    mock: false,
    hasWallet: () => typeof window !== "undefined" && !!window.ethereum,
    async connect() {
      if (!window.ethereum) throw new Error("MetaMask not found. Install it to continue.");
      browser = new BrowserProvider(window.ethereum);
      await browser.send("eth_requestAccounts", []);
      await this.ensureChain();
      browser = new BrowserProvider(window.ethereum);
      signer = await browser.getSigner();
      return { address: await signer.getAddress(), chainId: CONFIG.chainId };
    },
    async ensureChain() {
      const current = await window.ethereum.request({ method: "eth_chainId" });
      if (current?.toLowerCase() === CONFIG.chainIdHex) return;
      try {
        await window.ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: CONFIG.chainIdHex }] });
      } catch (e) {
        if (e?.code === 4902 || e?.code === -32603) {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [{ chainId: CONFIG.chainIdHex, chainName: CONFIG.chainName, rpcUrls: [CONFIG.rpcUrl], nativeCurrency: CONFIG.currency }],
          });
        } else throw e;
      }
    },
    onWalletChange(cb) {
      if (!window.ethereum) return () => {};
      const a = () => cb();
      window.ethereum.on?.("accountsChanged", a);
      window.ethereum.on?.("chainChanged", a);
      return () => {
        window.ethereum.removeListener?.("accountsChanged", a);
        window.ethereum.removeListener?.("chainChanged", a);
      };
    },
    async currentChainId() {
      return window.ethereum ? parseInt(await window.ethereum.request({ method: "eth_chainId" }), 16) : null;
    },
    async getNotes() {
      const count = Number(await read.noteCount());
      const out = [];
      for (let i = 1; i <= count; i++) out.push(toNote(await read.notes(i)));
      return out;
    },
    hasAccess: (id, addr) => read.hasAccess(id, addr),
    pendingWithdrawals: (addr) => read.pendingWithdrawals(addr),
    async balance(addr) { return read.runner.provider.getBalance(addr); },
    async listNote(title, subject, link, priceWei) {
      const tx = await write().listNote(title, subject, link, priceWei);
      await tx.wait();
    },
    async buyNote(id, priceWei) {
      const tx = await write().buyNote(id, { value: priceWei });
      await tx.wait();
    },
    async withdraw() { const tx = await write().withdraw(); await tx.wait(); },
    async delistNote(id) { const tx = await write().delistNote(id); await tx.wait(); },
    getFileHash: (id) => write().getFileHash(id),
  };
}
