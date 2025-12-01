// Contract addresses from deployment
export const CONTRACTS = {
  wrappedFSH: '0x4Ac1d98D9cEF99EC6546dEd4Bd550b0b287aaD6D' as `0x${string}`,
  treasury: '0xe336d36FacA76840407e6836d26119E1EcE0A2b4' as `0x${string}`,
  feeSplitter: '0x95CA0a568236fC7413Cd2b794A7da24422c2BBb6' as `0x${string}`,
}

// WrappedFSH ABI (only the functions we need)
export const WFSH_ABI = [
  {
    inputs: [],
    name: "name",
    outputs: [{ type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "symbol",
    outputs: [{ type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "account", type: "address" }],
    name: "balanceOf",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "deposit",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
  {
    inputs: [{ name: "amount", type: "uint256" }],
    name: "withdraw",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "account", type: "address" },
      { indexed: false, name: "amount", type: "uint256" }
    ],
    name: "Deposit",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "account", type: "address" },
      { indexed: false, name: "amount", type: "uint256" }
    ],
    name: "Withdrawal",
    type: "event",
  }
] as const

