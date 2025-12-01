import { ethers } from "hardhat";
import { program } from "commander";

// Precompile addresses
const PRECOMPILES = {
  "contract-deployer-allowlist": "0x0200000000000000000000000000000000000000",
  "native-minter": "0x0200000000000000000000000000000000000001",
  "tx-allowlist": "0x0200000000000000000000000000000000000002",
  "fee-manager": "0x0200000000000000000000000000000000000003",
  "reward-manager": "0x0200000000000000000000000000000000000004",
};

// Role constants
const ROLES = {
  NONE: 0n,
  ENABLED: 1n,
  MANAGER: 2n,
  ADMIN: 3n,
};

function getPrecompileAddress(name: string): string {
  const address = PRECOMPILES[name as keyof typeof PRECOMPILES];
  if (!address) {
    console.error(`❌ Unknown precompile: ${name}`);
    console.log("\nAvailable precompiles:");
    Object.keys(PRECOMPILES).forEach(key => console.log(`  - ${key}`));
    process.exit(1);
  }
  return address;
}

async function checkRole(address: string, precompile: string) {
  console.log("🔍 Checking AllowList Role...\n");

  if (!ethers.isAddress(address)) {
    console.error("❌ Invalid address format");
    process.exit(1);
  }

  const precompileAddress = getPrecompileAddress(precompile);
  console.log("Precompile:", precompile);
  console.log("Precompile address:", precompileAddress);
  console.log("Checking address:", address);

  const allowList = await ethers.getContractAt("IAllowList", precompileAddress);

  try {
    const role = await allowList.readAllowList(address);
    console.log("\nRole:", getRoleName(role));
    console.log("\nPermissions:");
    
    if (role >= ROLES.ADMIN) {
      console.log("  ✅ Full admin access");
      console.log("  ✅ Can grant/revoke all roles");
      console.log("  ✅ Can use all precompile functions");
    } else if (role >= ROLES.MANAGER) {
      console.log("  ✅ Manager access");
      console.log("  ✅ Can grant/revoke ENABLED role");
      console.log("  ✅ Can use precompile functions");
    } else if (role >= ROLES.ENABLED) {
      console.log("  ✅ Enabled");
      console.log("  ✅ Can use precompile functions");
    } else {
      console.log("  ❌ No permissions");
    }
  } catch (error: any) {
    console.error("❌ Failed to check role:", error.message);
    process.exit(1);
  }
}

async function setRole(address: string, role: string, precompile: string) {
  console.log("🔧 Setting AllowList Role...\n");

  if (!ethers.isAddress(address)) {
    console.error("❌ Invalid address format");
    process.exit(1);
  }

  const precompileAddress = getPrecompileAddress(precompile);
  const [signer] = await ethers.getSigners();

  console.log("Precompile:", precompile);
  console.log("Precompile address:", precompileAddress);
  console.log("Using account:", signer.address);
  console.log("Target address:", address);
  console.log("New role:", role.toUpperCase());

  const allowList = await ethers.getContractAt("IAllowList", precompileAddress);

  try {
    let tx;
    switch (role.toLowerCase()) {
      case "admin":
        tx = await allowList.setAdmin(address);
        break;
      case "manager":
        tx = await allowList.setManager(address);
        break;
      case "enabled":
        tx = await allowList.setEnabled(address);
        break;
      case "none":
        tx = await allowList.setNone(address);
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
    const newRole = await allowList.readAllowList(address);
    console.log("New role:", getRoleName(newRole));
  } catch (error: any) {
    console.error("\n❌ Failed to set role:", error.message);
    if (error.message.includes("not authorized")) {
      console.log("\n💡 Tip: You need ADMIN or MANAGER role to change roles");
    }
    process.exit(1);
  }
}

async function listRoles(precompile: string) {
  console.log("📋 AllowList Role Summary\n");

  const precompileAddress = getPrecompileAddress(precompile);
  console.log("Precompile:", precompile);
  console.log("Address:", precompileAddress);
  console.log("\nRole Hierarchy:");
  console.log("  ADMIN (3) - Full control, can grant/revoke all roles");
  console.log("  MANAGER (2) - Can grant/revoke ENABLED role");
  console.log("  ENABLED (1) - Can use precompile functions");
  console.log("  NONE (0) - No permissions");
  
  const [signer] = await ethers.getSigners();
  const allowList = await ethers.getContractAt("IAllowList", precompileAddress);

  try {
    const yourRole = await allowList.readAllowList(signer.address);
    console.log("\nYour address:", signer.address);
    console.log("Your role:", getRoleName(yourRole));
  } catch (error: any) {
    console.log("\n⚠️  Could not read your role");
  }
}

async function batchSetRole(addresses: string[], role: string, precompile: string) {
  console.log("🔧 Batch Setting Roles...\n");

  const precompileAddress = getPrecompileAddress(precompile);
  const [signer] = await ethers.getSigners();

  console.log("Precompile:", precompile);
  console.log("Using account:", signer.address);
  console.log("Setting role:", role.toUpperCase());
  console.log("Number of addresses:", addresses.length);

  const allowList = await ethers.getContractAt("IAllowList", precompileAddress);

  let successCount = 0;
  let failCount = 0;

  for (const address of addresses) {
    if (!ethers.isAddress(address)) {
      console.log(`❌ Invalid address: ${address}`);
      failCount++;
      continue;
    }

    try {
      let tx;
      switch (role.toLowerCase()) {
        case "admin":
          tx = await allowList.setAdmin(address);
          break;
        case "manager":
          tx = await allowList.setManager(address);
          break;
        case "enabled":
          tx = await allowList.setEnabled(address);
          break;
        case "none":
          tx = await allowList.setNone(address);
          break;
        default:
          console.error("❌ Invalid role. Use: admin, manager, enabled, or none");
          process.exit(1);
      }

      await tx.wait();
      console.log(`✅ ${address} - Success`);
      successCount++;
    } catch (error: any) {
      console.log(`❌ ${address} - Failed: ${error.message}`);
      failCount++;
    }
  }

  console.log(`\n📊 Results: ${successCount} successful, ${failCount} failed`);
}

function getRoleName(role: bigint): string {
  if (role >= ROLES.ADMIN) return "ADMIN (3)";
  if (role >= ROLES.MANAGER) return "MANAGER (2)";
  if (role >= ROLES.ENABLED) return "ENABLED (1)";
  return "NONE (0)";
}

// CLI
program
  .name("allowlist-manager")
  .description("Manage AllowList permissions for FischChain precompiles")
  .version("1.0.0");

program
  .command("check")
  .description("Check role for an address on a precompile")
  .argument("<address>", "Address to check")
  .requiredOption("-p, --precompile <name>", "Precompile name")
  .action((address, options) => checkRole(address, options.precompile));

program
  .command("set")
  .description("Set role for an address on a precompile")
  .argument("<address>", "Target address")
  .argument("<role>", "Role: admin, manager, enabled, or none")
  .requiredOption("-p, --precompile <name>", "Precompile name")
  .action((address, role, options) => setRole(address, role, options.precompile));

program
  .command("list")
  .description("List role information for a precompile")
  .requiredOption("-p, --precompile <name>", "Precompile name")
  .action((options) => listRoles(options.precompile));

program
  .command("batch-set")
  .description("Set role for multiple addresses")
  .argument("<addresses...>", "Addresses (space-separated)")
  .argument("<role>", "Role: admin, manager, enabled, or none")
  .requiredOption("-p, --precompile <name>", "Precompile name")
  .action((addresses, role, options) => batchSetRole(addresses, role, options.precompile));

program.parse();

