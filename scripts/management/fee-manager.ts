import { ethers } from "hardhat";
import { program } from "commander";

const FEE_MANAGER_ADDRESS = "0x0200000000000000000000000000000000000003";

interface FeeConfig {
  gasLimit: bigint;
  targetBlockRate: bigint;
  minBaseFee: bigint;
  targetGas: bigint;
  baseFeeChangeDenominator: bigint;
  minBlockGasCost: bigint;
  maxBlockGasCost: bigint;
  blockGasCostStep: bigint;
}

async function getCurrentConfig(): Promise<FeeConfig> {
  const feeManager = await ethers.getContractAt("IFeeManager", FEE_MANAGER_ADDRESS);
  return await feeManager.getFeeConfig();
}

async function displayCurrentConfig() {
  console.log("📊 Current Fee Configuration");
  console.log("============================\n");

  const config = await getCurrentConfig();
  
  console.log("Gas Limit:", config.gasLimit.toString());
  console.log("Target Block Rate:", config.targetBlockRate.toString(), "seconds");
  console.log("Min Base Fee:", ethers.formatUnits(config.minBaseFee, "gwei"), "gwei");
  console.log("Target Gas:", config.targetGas.toString());
  console.log("Base Fee Change Denominator:", config.baseFeeChangeDenominator.toString());
  console.log("Min Block Gas Cost:", config.minBlockGasCost.toString());
  console.log("Max Block Gas Cost:", config.maxBlockGasCost.toString());
  console.log("Block Gas Cost Step:", config.blockGasCostStep.toString());
  
  const lastChanged = await (await ethers.getContractAt("IFeeManager", FEE_MANAGER_ADDRESS)).getFeeConfigLastChangedAt();
  console.log("\nLast changed at block:", lastChanged.toString());
}

async function updateFeeConfig(options: any) {
  console.log("🔧 Updating Fee Configuration...\n");

  const [signer] = await ethers.getSigners();
  console.log("Using account:", signer.address);

  const feeManager = await ethers.getContractAt("IFeeManager", FEE_MANAGER_ADDRESS);
  const currentConfig = await getCurrentConfig();

  const newConfig = {
    gasLimit: options.gasLimit ? BigInt(options.gasLimit) : currentConfig.gasLimit,
    targetBlockRate: options.targetBlockRate ? BigInt(options.targetBlockRate) : currentConfig.targetBlockRate,
    minBaseFee: options.minBaseFee ? ethers.parseUnits(options.minBaseFee, "gwei") : currentConfig.minBaseFee,
    targetGas: options.targetGas ? BigInt(options.targetGas) : currentConfig.targetGas,
    baseFeeChangeDenominator: options.baseFeeChangeDenominator ? BigInt(options.baseFeeChangeDenominator) : currentConfig.baseFeeChangeDenominator,
    minBlockGasCost: options.minBlockGasCost ? BigInt(options.minBlockGasCost) : currentConfig.minBlockGasCost,
    maxBlockGasCost: options.maxBlockGasCost ? BigInt(options.maxBlockGasCost) : currentConfig.maxBlockGasCost,
    blockGasCostStep: options.blockGasCostStep ? BigInt(options.blockGasCostStep) : currentConfig.blockGasCostStep,
  };

  console.log("New configuration:");
  console.log("Gas Limit:", newConfig.gasLimit.toString());
  console.log("Min Base Fee:", ethers.formatUnits(newConfig.minBaseFee, "gwei"), "gwei");
  console.log();

  const tx = await feeManager.setFeeConfig(
    newConfig.gasLimit,
    newConfig.targetBlockRate,
    newConfig.minBaseFee,
    newConfig.targetGas,
    newConfig.baseFeeChangeDenominator,
    newConfig.minBlockGasCost,
    newConfig.maxBlockGasCost,
    newConfig.blockGasCostStep
  );

  console.log("Transaction hash:", tx.hash);
  console.log("Waiting for confirmation...");

  await tx.wait();
  console.log("✅ Fee configuration updated successfully!");
}

program
  .name("fee-manager")
  .description("Manage Fischchain fee configuration")
  .version("1.0.0");

program
  .command("show")
  .description("Display current fee configuration")
  .action(async () => {
    await displayCurrentConfig();
  });

program
  .command("update")
  .description("Update fee configuration")
  .option("--gasLimit <number>", "Gas limit per block")
  .option("--targetBlockRate <number>", "Target block rate in seconds")
  .option("--minBaseFee <number>", "Minimum base fee in gwei")
  .option("--targetGas <number>", "Target gas per period")
  .option("--baseFeeChangeDenominator <number>", "Base fee change denominator")
  .option("--minBlockGasCost <number>", "Minimum block gas cost")
  .option("--maxBlockGasCost <number>", "Maximum block gas cost")
  .option("--blockGasCostStep <number>", "Block gas cost step")
  .action(async (options) => {
    await updateFeeConfig(options);
  });

program.parse();

