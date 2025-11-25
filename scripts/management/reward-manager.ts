import { ethers } from "hardhat";
import { program } from "commander";

const REWARD_MANAGER_ADDRESS = "0x0200000000000000000000000000000000000004";

async function getRewardStatus() {
  console.log("💰 Current Reward Configuration");
  console.log("================================\n");

  const rewardManager = await ethers.getContractAt("IRewardManager", REWARD_MANAGER_ADDRESS);
  
  const currentAddress = await rewardManager.currentRewardAddress();
  const feeRecipientsAllowed = await rewardManager.areFeeRecipientsAllowed();

  console.log("Reward Address:", currentAddress);
  console.log("Fee Recipients Allowed:", feeRecipientsAllowed);

  if (currentAddress !== ethers.ZeroAddress) {
    console.log("\n📍 Mode: TREASURY");
    console.log("All fees are sent to:", currentAddress);
  } else if (feeRecipientsAllowed) {
    console.log("\n📍 Mode: VALIDATORS");
    console.log("Validators collect fees via feeRecipient");
  } else {
    console.log("\n📍 Mode: BURN");
    console.log("All fees are burned (deflationary)");
  }
}

async function setRewardAddress(address: string) {
  console.log("🔧 Setting Reward Address...\n");

  if (!ethers.isAddress(address)) {
    console.error("❌ Invalid address format");
    process.exit(1);
  }

  const [signer] = await ethers.getSigners();
  console.log("Using account:", signer.address);

  const rewardManager = await ethers.getContractAt("IRewardManager", REWARD_MANAGER_ADDRESS);

  const tx = await rewardManager.setRewardAddress(address);
  console.log("Transaction hash:", tx.hash);
  console.log("Waiting for confirmation...");

  await tx.wait();
  console.log("✅ Reward address set to:", address);
  console.log("All transaction fees will now be sent to this address.");
}

async function allowFeeRecipients() {
  console.log("🔧 Enabling Validator Fee Recipients...\n");

  const [signer] = await ethers.getSigners();
  console.log("Using account:", signer.address);

  const rewardManager = await ethers.getContractAt("IRewardManager", REWARD_MANAGER_ADDRESS);

  const tx = await rewardManager.allowFeeRecipients();
  console.log("Transaction hash:", tx.hash);
  console.log("Waiting for confirmation...");

  await tx.wait();
  console.log("✅ Fee recipients enabled!");
  console.log("Validators can now collect fees via their feeRecipient address.");
}

async function disableRewards() {
  console.log("🔧 Disabling Rewards (Enabling Fee Burn)...\n");

  const [signer] = await ethers.getSigners();
  console.log("Using account:", signer.address);

  const rewardManager = await ethers.getContractAt("IRewardManager", REWARD_MANAGER_ADDRESS);

  const tx = await rewardManager.disableRewards();
  console.log("Transaction hash:", tx.hash);
  console.log("Waiting for confirmation...");

  await tx.wait();
  console.log("✅ Rewards disabled!");
  console.log("All transaction fees will now be burned.");
}

program
  .name("reward-manager")
  .description("Manage Fischchain reward distribution")
  .version("1.0.0");

program
  .command("status")
  .description("Show current reward configuration")
  .action(async () => {
    await getRewardStatus();
  });

program
  .command("set-address <address>")
  .description("Route all fees to a specific address (e.g., treasury)")
  .action(async (address) => {
    await setRewardAddress(address);
  });

program
  .command("allow-validators")
  .description("Allow validators to collect fees")
  .action(async () => {
    await allowFeeRecipients();
  });

program
  .command("enable-burn")
  .description("Disable rewards and burn all fees")
  .action(async () => {
    await disableRewards();
  });

program.parse();

