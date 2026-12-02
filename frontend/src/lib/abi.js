export const ABI = [
  "function noteCount() view returns (uint256)",
  "function notes(uint256) view returns (uint256 id, address seller, string title, string subject, string ipfsHash, uint256 price, bool active)",
  "function hasAccess(uint256, address) view returns (bool)",
  "function pendingWithdrawals(address) view returns (uint256)",
  "function listNote(string _title, string _subject, string _ipfsHash, uint256 _price)",
  "function buyNote(uint256 _id) payable",
  "function withdraw()",
  "function getFileHash(uint256 _id) view returns (string)",
  "function delistNote(uint256 _id)",
  "event NoteListed(uint256 indexed id, address indexed seller, string title, uint256 price)",
  "event NotePurchased(uint256 indexed id, address indexed buyer, uint256 price)",
  "event Withdrawal(address indexed seller, uint256 amount)",
];
