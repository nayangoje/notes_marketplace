# NoteChain frontend

Vite + React + ethers v6 UI for the NotesMarketplace contract.

## Run
```
cd frontend
npm install
npm run dev
```
The app talks to the contract on Sepolia (chain 11155111). The address is read from `contractInfo.js`; chain and RPC live in `src/config.js`. MetaMask will be asked to switch to Sepolia. You need Sepolia test ETH.

## Demo mode (no node needed)
Open `http://localhost:5173/?mock=1` for an in-memory fake contract. Add `&connect=1` to auto-connect and `&tab=sell|mine` to jump to a tab.

## Config
`src/config.js` holds the contract address, chain id and RPC URL. ABI is in `src/lib/abi.js`.
