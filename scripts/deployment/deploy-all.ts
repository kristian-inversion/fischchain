import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

interface DeployedContracts {
  wrappedFSH: string;
  feeManagerHelper: string;
  rewardManagerHelper: string;
  treasury: string;
  feeSplitter: string;
  timelockController: string;
  network: string;
  chainId: number;
  deployedAt: string;
}

async function main() {
  console.log("🚀 Starting Fischchain contract deployment...\n");

  const [deployer] = await ethers.getSigners();
  const network = await ethers.provider.getNetwork();
  
  console.log("📍 Network:", network.name);
  console.log("🔗 Chain ID:", network.chainId);
  console.log("👤 Deployer:", deployer.address);
  console.log("💰 Balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "FSH\n");

  const deployedContracts: DeployedContracts = {
    network: network.name,
    chainId: Number(network.chainId),
    deployedAt: new Date().toISOString(),
    wrappedFSH: "",
    feeManagerHelper: "",
    rewardManagerHelper: "",
    treasury: "",
    feeSplitter: "",
    timelockController: "",
  };

  // 1. Deploy WrappedFSH (WFSH)
  console.log("📦 Deploying WrappedFSH...");
  const WrappedFSH = await ethers.getContractFactory("WrappedFSH");
  const wrappedFSH = await WrappedFSH.deploy();
  await wrappedFSH.waitForDeployment();
  deployedContracts.wrappedFSH = await wrappedFSH.getAddress();
  console.log("✅ WrappedFSH deployed at:", deployedContracts.wrappedFSH, "\n");

  // 2. Deploy FeeManagerHelper
  console.log("📦 Deploying FeeManagerHelper...");
  const FeeManagerHelper = await ethers.getContractFactory("FeeManagerHelper");
  const feeManagerHelper = await FeeManagerHelper.deploy();
  await feeManagerHelper.waitForDeployment();
  deployedContracts.feeManagerHelper = await feeManagerHelper.getAddress();
  console.log("✅ FeeManagerHelper deployed at:", deployedContracts.feeManagerHelper, "\n");

  // 3. Deploy RewardManagerHelper
  console.log("📦 Deploying RewardManagerHelper...");
  const RewardManagerHelper = await ethers.getContractFactory("RewardManagerHelper");
  const rewardManagerHelper = await RewardManagerHelper.deploy();
  await rewardManagerHelper.waitForDeployment();
  deployedContracts.rewardManagerHelper = await rewardManagerHelper.getAddress();
  console.log("✅ RewardManagerHelper deployed at:", deployedContracts.rewardManagerHelper, "\n");

  // 4. Deploy Treasury
  console.log("📦 Deploying Treasury...");
  const dailyLimit = ethers.parseEther("100000"); // 100k FSH daily limit
  const Treasury = await ethers.getContractFactory("Treasury");
  const treasury = await Treasury.deploy(deployer.address, dailyLimit);
  await treasury.waitForDeployment();
  deployedContracts.treasury = await treasury.getAddress();
  console.log("✅ Treasury deployed at:", deployedContracts.treasury, "\n");

  // 5. Deploy FeeSplitter (25% each to Treasury, Team, Investors, Ecosystem)
  console.log("📦 Deploying FeeSplitter...");
  const payees = [
    "0x92a7e205d3b5812d5f6208bd89a60d71b3d37b5e", // Treasury - 25%
    "0x824f69a81fe0ccc097ad6122e6ec9d1569360604", // Team - 25%
    "0xc365fd31bb1d23a16f1f0790ffb5cb01c34743e8", // Investors - 25%
    "0x5d1783e3355e0ba91da9940f42187eba7f99057d", // Ecosystem - 25%
  ];
  const shares = [25, 25, 25, 25];
  const FeeSplitter = await ethers.getContractFactory("FeeSplitter");
  const feeSplitter = await FeeSplitter.deploy(payees, shares);
  await feeSplitter.waitForDeployment();
  deployedContracts.feeSplitter = await feeSplitter.getAddress();
  console.log("✅ FeeSplitter deployed at:", deployedContracts.feeSplitter, "\n");

  // 6. Deploy TimelockController
  console.log("📦 Deploying TimelockController...");
  const minDelay = 2 * 24 * 60 * 60; // 2 days
  const proposers = [deployer.address]; // Replace with multisig
  const executors = [ethers.ZeroAddress]; // Anyone can execute after delay
  const TimelockController = await ethers.getContractFactory("FischchainTimelockController");
  const timelockController = await TimelockController.deploy(
    minDelay,
    proposers,
    executors,
    ethers.ZeroAddress // No admin
  );
  await timelockController.waitForDeployment();
  deployedContracts.timelockController = await timelockController.getAddress();
  console.log("✅ TimelockController deployed at:", deployedContracts.timelockController, "\n");

  // Save deployment information
  const deploymentDir = path.join(__dirname, "../../deployments");
  if (!fs.existsSync(deploymentDir)) {
    fs.mkdirSync(deploymentDir, { recursive: true });
  }

  const filename = `${network.name}-${Date.now()}.json`;
  const filepath = path.join(deploymentDir, filename);
  fs.writeFileSync(filepath, JSON.stringify(deployedContracts, null, 2));

  console.log("📄 Deployment info saved to:", filepath);
  console.log("\n✨ Deployment complete!\n");

  // Print summary
  console.log("📊 Deployment Summary:");
  console.log("========================");
  for (const [name, address] of Object.entries(deployedContracts)) {
    if (address && typeof address === "string" && address.startsWith("0x")) {
      console.log(`${name}: ${address}`);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

