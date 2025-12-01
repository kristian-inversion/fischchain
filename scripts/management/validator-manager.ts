import { ethers } from "hardhat";
import { program } from "commander";

const POA_VALIDATOR_MANAGER_ADDRESS = "0x0feedc0de0000000000000000000000000000000";

// Role constants
const ROLES = {
  NONE: 0n,
  ENABLED: 1n,
  MANAGER: 2n,
  ADMIN: 3n,
};

async function getValidators() {
  console.log("👥 Proof of Authority Validators");
  console.log("================================\n");

  // Note: This is a simplified version since the actual PoA Validator Manager
  // has complex on-chain state. In production, you'd query specific validator info.
  
  const [signer] = await ethers.getSigners();
  console.log("Checking from account:", signer.address);
  
  try {
    // Basic interface to check if validator manager is accessible
    const validatorManager = await ethers.getContractAt(
      ["function readAllowList(address) view returns (uint256)"],
      POA_VALIDATOR_MANAGER_ADDRESS
    );
    
    const role = await validatorManager.readAllowList(signer.address);
    console.log("Your role on Validator Manager:", getRoleName(role));
    
    console.log("\n💡 Validator management is typically done through:");
    console.log("  1. Avalanche CLI: avalanche blockchain addValidator");
    console.log("  2. Core Wallet");
    console.log("  3. Direct blockchain RPC calls");
    console.log("\nThis script provides basic admin functions only.");
  } catch (error: any) {
    console.error("⚠️  Could not connect to Validator Manager");
    console.log("This might be normal for local development networks.");
  }
}

async function checkRole(address: string) {
  console.log("🔍 Checking Validator Manager Role...\n");

  if (!ethers.isAddress(address)) {
    console.error("❌ Invalid address format");
    process.exit(1);
  }

  console.log("Address:", address);
  console.log("Validator Manager:", POA_VALIDATOR_MANAGER_ADDRESS);

  try {
    const validatorManager = await ethers.getContractAt(
      ["function readAllowList(address) view returns (uint256)"],
      POA_VALIDATOR_MANAGER_ADDRESS
    );

    const role = await validatorManager.readAllowList(address);
    console.log("\nRole:", getRoleName(role));
    console.log("\nPermissions:");
    
    if (role >= ROLES.ADMIN) {
      console.log("  ✅ Full admin access");
      console.log("  ✅ Can manage validator set");
      console.log("  ✅ Can grant/revoke roles");
    } else if (role >= ROLES.MANAGER) {
      console.log("  ✅ Manager access");
      console.log("  ✅ Can manage some validator operations");
    } else if (role >= ROLES.ENABLED) {
      console.log("  ✅ Enabled for validator operations");
    } else {
      console.log("  ❌ No permissions");
    }
  } catch (error: any) {
    console.error("❌ Failed to check role:", error.message);
    process.exit(1);
  }
}

async function setRole(address: string, role: string) {
  console.log("🔧 Setting Validator Manager Role...\n");

  if (!ethers.isAddress(address)) {
    console.error("❌ Invalid address format");
    process.exit(1);
  }

  const [signer] = await ethers.getSigners();
  console.log("Using account:", signer.address);
  console.log("Target address:", address);
  console.log("New role:", role.toUpperCase());

  try {
    const validatorManager = await ethers.getContractAt(
      [
        "function setAdmin(address) external",
        "function setManager(address) external",
        "function setEnabled(address) external",
        "function setNone(address) external"
      ],
      POA_VALIDATOR_MANAGER_ADDRESS
    );

    let tx;
    switch (role.toLowerCase()) {
      case "admin":
        tx = await validatorManager.setAdmin(address);
        break;
      case "manager":
        tx = await validatorManager.setManager(address);
        break;
      case "enabled":
        tx = await validatorManager.setEnabled(address);
        break;
      case "none":
        tx = await validatorManager.setNone(address);
        break;
      default:
        console.error("❌ Invalid role. Use: admin, manager, enabled, or none");
        process.exit(1);
    }

    console.log("\nTransaction hash:", tx.hash);
    console.log("Waiting for confirmation...");

    await tx.wait();
    console.log("✅ Role updated successfully!");
  } catch (error: any) {
    console.error("\n❌ Failed to set role:", error.message);
    if (error.message.includes("not authorized")) {
      console.log("\n💡 Tip: You need ADMIN role to change validator manager roles");
    }
    process.exit(1);
  }
}

async function getInfo() {
  console.log("ℹ️  Validator Manager Information");
  console.log("=================================\n");

  console.log("Validator Manager Address:", POA_VALIDATOR_MANAGER_ADDRESS);
  console.log("\nAbout PoA Validator Manager:");
  console.log("  - Controls who can validate blocks");
  console.log("  - Uses Proof of Authority (not PoS)");
  console.log("  - Validators are explicitly added/removed by admins");
  console.log("  - No staking required (unlike PoS)");
  
  console.log("\n⚠️  Important Notes:");
  console.log("  - Validator changes affect network security");
  console.log("  - Only trusted admins should have access");
  console.log("  - Local networks typically use single validator");
  console.log("  - Production networks should have multiple validators");

  console.log("\n📖 For more advanced operations, see:");
  console.log("  https://docs.avax.network/subnets");
}

function getRoleName(role: bigint): string {
  if (role >= ROLES.ADMIN) return "ADMIN (3)";
  if (role >= ROLES.MANAGER) return "MANAGER (2)";
  if (role >= ROLES.ENABLED) return "ENABLED (1)";
  return "NONE (0)";
}

// CLI
program
  .name("validator-manager")
  .description("Manage PoA Validator Manager on FischChain")
  .version("1.0.0");

program
  .command("list")
  .description("List validator information")
  .action(getValidators);

program
  .command("check-role")
  .description("Check validator manager role for an address")
  .argument("<address>", "Address to check")
  .action(checkRole);

program
  .command("set-role")
  .description("Set validator manager role for an address")
  .argument("<address>", "Target address")
  .argument("<role>", "Role: admin, manager, enabled, or none")
  .action(setRole);

program
  .command("info")
  .description("Show validator manager information")
  .action(getInfo);

program.parse();

