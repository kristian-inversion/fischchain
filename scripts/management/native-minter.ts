import { ethers } from "hardhat";
import { program } from "commander";

const NATIVE_MINTER_ADDRESS = "0x0200000000000000000000000000000000000001";

// Role constants
const ROLES = {
  NONE: 0n,
  ENABLED: 1n,
  MANAGER: 2n,
  ADMIN: 3n,
};

async function getStatus() {
  console.log("🪙 Native Minter Status");
  console.log("======================\n");

  const [signer] = await ethers.getSigners();
  const nativeMinter = await ethers.getContractAt("INativeMinter", NATIVE_MINTER_ADDRESS);

  try {
    const role = await nativeMinter.readAllowList(signer.address);
    console.log("Your address:", signer.address);
    console.log("Your role:", getRoleName(role));
    console.log("\nRole Hierarchy:");
    console.log("  ADMIN (3) - Can grant/revoke roles and mint");
    console.log("  MANAGER (2) - Can grant/revoke ENABLED role and mint");
    console.log("  ENABLED (1) - Can mint tokens");
    console.log("  NONE (0) - No permissions");
  } catch (error: any) {
    console.log("⚠️  Could not read role (you might not be an admin)");
  }
}

async function mintTokens(address: string, amount: string) {
  console.log("🪙 Minting Native FSH Tokens...\n");

  if (!ethers.isAddress(address)) {
    console.error("❌ Invalid address format");
    process.exit(1);
  }

  const [signer] = await ethers.getSigners();
  console.log("Using account:", signer.address);

  const amountWei = ethers.parseEther(amount);
  console.log("Minting", amount, "FSH to", address);
  console.log("Amount in wei:", amountWei.toString());

  const nativeMinter = await ethers.getContractAt("INativeMinter", NATIVE_MINTER_ADDRESS);

  // Check balance before
  const balanceBefore = await ethers.provider.getBalance(address);
  console.log("\nBalance before:", ethers.formatEther(balanceBefore), "FSH");

  try {
    const tx = await nativeMinter.mintNativeCoin(address, amountWei);
    console.log("\nTransaction hash:", tx.hash);
    console.log("Waiting for confirmation...");

    await tx.wait();

    // Check balance after
    const balanceAfter = await ethers.provider.getBalance(address);
    console.log("\n✅ Minting successful!");
    console.log("Balance after:", ethers.formatEther(balanceAfter), "FSH");
    console.log("Increase:", ethers.formatEther(balanceAfter - balanceBefore), "FSH");
  } catch (error: any) {
    console.error("\n❌ Minting failed:", error.message);
    if (error.message.includes("not authorized")) {
      console.log("\n💡 Tip: You need ENABLED, MANAGER, or ADMIN role to mint");
    }
    process.exit(1);
  }
}

async function setRole(address: string, role: string) {
  console.log("🔧 Setting Native Minter Role...\n");

  if (!ethers.isAddress(address)) {
    console.error("❌ Invalid address format");
    process.exit(1);
  }

  const [signer] = await ethers.getSigners();
  console.log("Using account:", signer.address);
  console.log("Target address:", address);
  console.log("New role:", role.toUpperCase());

  const nativeMinter = await ethers.getContractAt("INativeMinter", NATIVE_MINTER_ADDRESS);

  try {
    let tx;
    switch (role.toLowerCase()) {
      case "admin":
        tx = await nativeMinter.setAdmin(address);
        break;
      case "manager":
        tx = await nativeMinter.setManager(address);
        break;
      case "enabled":
        tx = await nativeMinter.setEnabled(address);
        break;
      case "none":
        tx = await nativeMinter.setNone(address);
        break;
      default:
        console.error("❌ Invalid role. Use: admin, manager, enabled, or none");
        process.exit(1);
    }

    console.log("\nTransaction hash:", tx.hash);
    console.log("Waiting for confirmation...");

    await tx.wait();
    console.log("✅ Role updated successfully!");

    // Verify new role
    const newRole = await nativeMinter.readAllowList(address);
    console.log("New role:", getRoleName(newRole));
  } catch (error: any) {
    console.error("\n❌ Failed to set role:", error.message);
    if (error.message.includes("not authorized")) {
      console.log("\n💡 Tip: You need ADMIN or MANAGER role to change roles");
    }
    process.exit(1);
  }
}

async function checkRole(address: string) {
  console.log("🔍 Checking Native Minter Role...\n");

  if (!ethers.isAddress(address)) {
    console.error("❌ Invalid address format");
    process.exit(1);
  }

  const nativeMinter = await ethers.getContractAt("INativeMinter", NATIVE_MINTER_ADDRESS);

  try {
    const role = await nativeMinter.readAllowList(address);
    console.log("Address:", address);
    console.log("Role:", getRoleName(role));
    console.log("\nPermissions:");
    if (role >= ROLES.ADMIN) {
      console.log("  ✅ Can mint tokens");
      console.log("  ✅ Can grant/revoke all roles");
    } else if (role >= ROLES.MANAGER) {
      console.log("  ✅ Can mint tokens");
      console.log("  ✅ Can grant/revoke ENABLED role");
    } else if (role >= ROLES.ENABLED) {
      console.log("  ✅ Can mint tokens");
    } else {
      console.log("  ❌ No permissions");
    }
  } catch (error: any) {
    console.error("❌ Failed to check role:", error.message);
    process.exit(1);
  }
}

function getRoleName(role: bigint): string {
  if (role >= ROLES.ADMIN) return "ADMIN (3)";
  if (role >= ROLES.MANAGER) return "MANAGER (2)";
  if (role >= ROLES.ENABLED) return "ENABLED (1)";
  return "NONE (0)";
}

// CLI
program
  .name("native-minter")
  .description("Manage Native Token Minting on FischChain")
  .version("1.0.0");

program
  .command("status")
  .description("Show your minting permissions")
  .action(getStatus);

program
  .command("mint")
  .description("Mint native FSH tokens")
  .argument("<address>", "Recipient address")
  .argument("<amount>", "Amount of FSH to mint")
  .action(mintTokens);

program
  .command("set-role")
  .description("Set minting role for an address")
  .argument("<address>", "Target address")
  .argument("<role>", "Role: admin, manager, enabled, or none")
  .action(setRole);

program
  .command("check-role")
  .description("Check minting role of an address")
  .argument("<address>", "Address to check")
  .action(checkRole);

program.parse();

