// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract NotesMarketplace {
    struct Note {
        uint256 id;
        address payable seller;
        string title;
        string subject;
        string ipfsHash;
        uint256 price;
        bool active;
    }

    uint256 public noteCount;
    mapping(uint256 => Note) public notes;
    mapping(uint256 => mapping(address => bool)) public hasAccess;
    mapping(address => uint256) public pendingWithdrawals;

    event NoteListed(uint256 indexed id, address indexed seller, string title, uint256 price);
    event NotePurchased(uint256 indexed id, address indexed buyer, uint256 price);
    event Withdrawal(address indexed seller, uint256 amount);

    function listNote(string memory _title, string memory _subject, string memory _ipfsHash, uint256 _price) public {
        require(bytes(_title).length > 0, "Title required");
        require(bytes(_ipfsHash).length > 0, "File hash required");
        require(_price > 0, "Price must be > 0");

        noteCount++;
        notes[noteCount] = Note(noteCount, payable(msg.sender), _title, _subject, _ipfsHash, _price, true);
        hasAccess[noteCount][msg.sender] = true;
        emit NoteListed(noteCount, msg.sender, _title, _price);
    }

    function buyNote(uint256 _id) public payable {
        Note storage note = notes[_id];
        require(note.active, "Note not available");
        require(!hasAccess[_id][msg.sender], "Already have access");
        require(msg.value == note.price, "Send exact price");

        hasAccess[_id][msg.sender] = true;
        pendingWithdrawals[note.seller] += msg.value;
        emit NotePurchased(_id, msg.sender, msg.value);
    }

    function withdraw() public {
        uint256 amount = pendingWithdrawals[msg.sender];
        require(amount > 0, "Nothing to withdraw");
        pendingWithdrawals[msg.sender] = 0;
        (bool sent, ) = payable(msg.sender).call{value: amount}("");
        require(sent, "Transfer failed");
        emit Withdrawal(msg.sender, amount);
    }

    function getFileHash(uint256 _id) public view returns (string memory) {
        require(hasAccess[_id][msg.sender], "Buy the note first");
        return notes[_id].ipfsHash;
    }

    function delistNote(uint256 _id) public {
        require(notes[_id].seller == msg.sender, "Not your note");
        notes[_id].active = false;
    }
}
