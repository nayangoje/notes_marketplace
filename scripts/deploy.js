const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const Factory = await hre.ethers.getContractFactory("NotesMarketplace");
  const market = await Factory.deploy();
  await market.waitForDeployment();

  const address = await market.getAddress();
  console.log("NotesMarketplace deployed to:", address);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
