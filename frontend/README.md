# NoteChain frontend

Vite + React + ethers v6 UI for the NotesMarketplace contract.

## Run
```
cd frontend
npm install
npm run dev
```
Make sure the Hardhat node is running (`npx hardhat node`) and the contract is deployed at the address in `src/config.js`. MetaMask will be asked to add/switch to Hardhat Local (chain 31337).

## Demo mode (no node needed)
Open `http://localhost:5173/?mock=1` for an in-memory fake contract. Add `&connect=1` to auto-connect and `&tab=sell|mine` to jump to a tab.

## Config
`src/config.js` holds the contract address, chain id and RPC URL. ABI is in `src/lib/abi.js`.
