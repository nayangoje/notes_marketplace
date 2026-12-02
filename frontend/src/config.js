import { CONTRACT_ADDRESS } from "../contractInfo.js";

// Contract address comes from contractInfo.js (single source of truth).
export const CONFIG = {
  contractAddress: CONTRACT_ADDRESS,
  chainId: 11155111,
  chainIdHex: "0xaa36a7",
  chainName: "Sepolia",
  rpcUrl: "https://ethereum-sepolia-rpc.publicnode.com/",
  currency: { name: "Ether", symbol: "ETH", decimals: 18 },
};
