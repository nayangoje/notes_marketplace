const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("NotesMarketplace", function () {
  async function deploy() {
    const [seller, buyer, other] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("NotesMarketplace");
    const market = await Factory.deploy();
    return { market, seller, buyer, other };
  }

  it("lets a seller list a note", async () => {
    const { market, seller } = await deploy();
    await market.listNote("OSDS Unit 1", "OSDS", "QmHash123", ethers.parseEther("0.01"));
    const note = await market.notes(1);
    expect(note.title).to.equal("OSDS Unit 1");
    expect(note.seller).to.equal(seller.address);
  });

  it("lets a buyer purchase and unlock the file hash", async () => {
    const { market, buyer } = await deploy();
    await market.listNote("OSDS Unit 1", "OSDS", "QmHash123", ethers.parseEther("0.01"));
    await market.connect(buyer).buyNote(1, { value: ethers.parseEther("0.01") });
    expect(await market.hasAccess(1, buyer.address)).to.equal(true);
    expect(await market.connect(buyer).getFileHash(1)).to.equal("QmHash123");
  });

  it("rejects wrong payment amounts", async () => {
    const { market, buyer } = await deploy();
    await market.listNote("OSDS Unit 1", "OSDS", "QmHash123", ethers.parseEther("0.01"));
    await expect(
      market.connect(buyer).buyNote(1, { value: ethers.parseEther("0.005") })
    ).to.be.revertedWith("Send exact price");
  });

  it("lets the seller withdraw earnings", async () => {
    const { market, seller, buyer } = await deploy();
    await market.listNote("OSDS Unit 1", "OSDS", "QmHash123", ethers.parseEther("0.01"));
    await market.connect(buyer).buyNote(1, { value: ethers.parseEther("0.01") });
    await expect(market.withdraw()).to.changeEtherBalance(seller, ethers.parseEther("0.01"));
  });

  it("blocks non-buyers from the file hash", async () => {
    const { market, other } = await deploy();
    await market.listNote("OSDS Unit 1", "OSDS", "QmHash123", ethers.parseEther("0.01"));
    await expect(market.connect(other).getFileHash(1)).to.be.revertedWith("Buy the note first");
  });
});
