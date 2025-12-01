// Precompile addresses and ABIs

export const PRECOMPILE_ADDRESSES = {
  feeManager: '0x0200000000000000000000000000000000000003' as `0x${string}`,
  rewardManager: '0x0200000000000000000000000000000000000004' as `0x${string}`,
  nativeMinter: '0x0200000000000000000000000000000000000001' as `0x${string}`,
}

export const FEE_MANAGER_ABI = [
  {
    inputs: [],
    name: "getFeeConfig",
    outputs: [
      {
        components: [
          { name: "gasLimit", type: "uint256" },
          { name: "targetBlockRate", type: "uint256" },
          { name: "minBaseFee", type: "uint256" },
          { name: "targetGas", type: "uint256" },
          { name: "baseFeeChangeDenominator", type: "uint256" },
          { name: "minBlockGasCost", type: "uint256" },
          { name: "maxBlockGasCost", type: "uint256" },
          { name: "blockGasCostStep", type: "uint256" }
        ],
        type: "tuple"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [
      { name: "gasLimit", type: "uint256" },
      { name: "targetBlockRate", type: "uint256" },
      { name: "minBaseFee", type: "uint256" },
      { name: "targetGas", type: "uint256" },
      { name: "baseFeeChangeDenominator", type: "uint256" },
      { name: "minBlockGasCost", type: "uint256" },
      { name: "maxBlockGasCost", type: "uint256" },
      { name: "blockGasCostStep", type: "uint256" }
    ],
    name: "setFeeConfig",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  }
] as const

export const REWARD_MANAGER_ABI = [
  {
    inputs: [],
    name: "currentRewardAddress",
    outputs: [{ type: "address" }],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [],
    name: "areFeeRecipientsAllowed",
    outputs: [{ type: "bool" }],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [{ name: "addr", type: "address" }],
    name: "setRewardAddress",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [],
    name: "allowFeeRecipients",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [],
    name: "disableRewards",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  }
] as const

export const NATIVE_MINTER_ABI = [
  {
    inputs: [{ name: "addr", type: "address" }],
    name: "readAllowList",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [
      { name: "addr", type: "address" },
      { name: "amount", type: "uint256" }
    ],
    name: "mintNativeCoin",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [{ name: "addr", type: "address" }],
    name: "setAdmin",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [{ name: "addr", type: "address" }],
    name: "setEnabled",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [{ name: "addr", type: "address" }],
    name: "setNone",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  }
] as const

export function getRoleName(role: bigint): string {
  if (role >= 3n) return "ADMIN (3)"
  if (role >= 2n) return "MANAGER (2)"
  if (role >= 1n) return "ENABLED (1)"
  return "NONE (0)"
}

