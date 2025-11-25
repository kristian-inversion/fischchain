# Fischchain - Architecture Overview

Comprehensive technical architecture documentation for the Fischchain L1.

## Table of Contents

1. [System Architecture](#system-architecture)
2. [Network Layers](#network-layers)
3. [Smart Contract Architecture](#smart-contract-architecture)
4. [Precompiles](#precompiles)
5. [Governance Model](#governance-model)
6. [Token Economics](#token-economics)

---

## System Architecture

### High-Level Design

```
┌─────────────────────────────────────────────────────────────┐
│                      Fischchain L1                      │
├─────────────────────────────────────────────────────────────┤
│  EVM Layer (Subnet-EVM)                                     │
│  ├─ Smart Contracts (Treasury, Vesting, DeFi)              │
│  ├─ Precompiles (Fee, Reward, Minter, Warp)                │
│  └─ Gas Mechanism (EIP-1559 style)                          │
├─────────────────────────────────────────────────────────────┤
│  P-Chain Layer (Platform Chain)                             │
│  ├─ Validator Set Management                                │
│  ├─ Subnet Ownership                                        │
│  └─ Staking & Rewards                                        │
├─────────────────────────────────────────────────────────────┤
│  Infrastructure                                             │
│  ├─ RPC Nodes                                               │
│  ├─ Block Explorer                                          │
│  ├─ Indexers                                                │
│  └─ Monitoring & Alerting                                   │
└─────────────────────────────────────────────────────────────┘
```

### Key Components

1. **Subnet-EVM Layer**: Ethereum-compatible execution environment
2. **P-Chain Layer**: Avalanche consensus and validator management
3. **Precompiles**: Native blockchain features accessible via smart contracts
4. **Infrastructure**: Supporting services for usability and observability

---

## Network Layers

### Layer 1: Subnet-EVM (Execution Layer)

**Responsibilities:**
- Execute smart contracts
- Process transactions
- Manage gas and fees
- Provide EVM compatibility

**Configuration:**
- Block time: 2 seconds
- Gas limit: 20M per block
- Consensus: Snowman (linear chain)
- VM: Subnet-EVM (Ethereum-compatible)

### Layer 2: P-Chain (Consensus Layer)

**Responsibilities:**
- Validator set management
- Staking and rewards
- Subnet ownership
- Network security

**Configuration:**
- Minimum stake: 2,000 FSH
- Staking period: 2-4 weeks
- Validator rewards: 6-8% APY

---

## Smart Contract Architecture

### Core Contracts

```
contracts/
├── core/
│   └── WrappedFSH.sol           # ERC20 wrapper for native token
├── governance/
│   └── TimelockController.sol   # Governance timelock
├── treasury/
│   ├── Treasury.sol             # Main treasury contract
│   ├── TokenVesting.sol         # Vesting for team/investors
│   └── FeeSplitter.sol          # Fee distribution
├── interfaces/
│   ├── IFeeManager.sol          # Fee management interface
│   ├── IRewardManager.sol       # Reward routing interface
│   ├── INativeMinter.sol        # Token minting interface
│   ├── IAllowList.sol           # Permissioning interface
│   └── IWarpMessenger.sol       # Cross-subnet messaging
└── precompiles/
    ├── PrecompileAddresses.sol  # Address registry
    ├── FeeManagerHelper.sol     # Fee management wrapper
    └── RewardManagerHelper.sol  # Reward management wrapper
```

### Contract Interactions

```
┌──────────────┐
│   Multisig   │
└──────┬───────┘
       │
       v
┌──────────────────┐       ┌─────────────────┐
│    Timelock      │──────>│   Precompiles   │
│   Controller     │       │  Fee, Reward    │
└──────┬───────────┘       └─────────────────┘
       │
       v
┌──────────────────┐       ┌─────────────────┐
│    Treasury      │<──────│  Fee Splitter   │
└──────────────────┘       └─────────────────┘
```

---

## Precompiles

### Available Precompiles

| Precompile | Address | Purpose |
|------------|---------|---------|
| Fee Manager | `0x0200...0003` | Runtime fee configuration |
| Reward Manager | `0x0200...0004` | Fee routing (burn/treasury/validators) |
| Native Minter | `0x0200...0001` | Emergency token minting |
| Contract Deployer AllowList | `0x0200...0000` | Deploy permissioning (disabled) |
| Transaction AllowList | `0x0200...0002` | TX permissioning (disabled) |
| Warp Messenger | `0x0200...0005` | Cross-subnet messaging |

### Precompile Access Control

**Admin Addresses:**
- Full control over precompile configuration
- Can add/remove Enabled and Manager roles
- Set via genesis configuration
- Should be multisig address

**Manager Addresses:**
- Can add/remove Enabled addresses
- Limited administrative control
- Useful for delegation

**Enabled Addresses:**
- Can use precompile features
- Cannot modify roles
- Example: Can mint native tokens (if Native Minter)

---

## Governance Model

### Phase 1: Controlled Launch (Current)

```
┌─────────────────────┐
│  Gnosis Safe 3/5    │
│     Multisig        │
└──────────┬──────────┘
           │
    ┌──────┴──────┐
    │             │
    v             v
┌─────────┐  ┌─────────────┐
│  Fee    │  │   Reward    │
│ Manager │  │   Manager   │
└─────────┘  └─────────────┘
```

**Control:**
- Core team multisig (3/5 threshold)
- 2-day timelock for critical changes
- Permissioned validator set

### Phase 2: Expanded Governance

```
┌──────────────────────────────┐
│  Expanded Multisig (5/9)     │
│  Core + Strategic Partners   │
└──────────────┬───────────────┘
               │
        ┌──────┴──────┐
        │             │
        v             v
┌──────────────┐  ┌──────────────┐
│  Precompiles │  │  Treasury    │
└──────────────┘  └──────────────┘
```

**Evolution:**
- Add strategic partners to multisig
- Increase timelock duration
- Begin validator decentralization
- Introduce treasury governance

### Phase 3: Full Decentralization

```
┌─────────────────┐
│   DAO Contract  │
│ (Token Voting)  │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
    v         v
┌────────┐ ┌──────────────┐
│ Params │ │  Validators  │
│ Updates│ │ (Permissionless)│
└────────┘ └──────────────┘
```

---

## Token Economics

### Total Supply

**1,000,000,000 FSH** (Fixed supply at genesis)

### Distribution

| Allocation | Amount | Percentage | Vesting |
|------------|--------|------------|---------|
| Treasury | 400M FSH | 40% | Multisig controlled |
| Strategic Investors | 250M FSH | 25% | 12mo cliff, 24mo linear |
| Team | 200M FSH | 20% | 12mo cliff, 36mo linear |
| Ecosystem | 150M FSH | 15% | Grant-based distribution |

### Fee Model

**Launch Configuration:**
- All fees burned (deflationary)
- Base fee: 25 gwei minimum
- EIP-1559 style fee mechanism
- No validator fee collection

**Future Options:**
1. Route fees to treasury
2. Enable validator fee collection
3. Split fees (burn + treasury + validators)

### Staking Economics

- **Minimum stake**: 2,000 FSH
- **Lockup period**: 2-4 weeks
- **Validator APY**: 6-8%
- **Rewards source**: Emissions (not fees initially)

---

## Performance Characteristics

### Throughput

- **Block time**: 2 seconds
- **Gas limit**: 20M per block
- **Theoretical TPS**: ~1,000 simple transfers
- **Practical TPS**: 200-500 (complex transactions)

### Finality

- **Probabilistic finality**: 1 block (~2 seconds)
- **Economic finality**: ~1 second (Avalanche consensus)
- **Reorg resistance**: Very high (Snowman consensus)

---

## Security Model

### Consensus Security

- Based on Avalanche consensus (Snowman)
- Validator staking provides economic security
- 51% attack requires controlling validator stake

### Smart Contract Security

- All contracts use OpenZeppelin base implementations
- Comprehensive test coverage (>90%)
- External audits before mainnet launch
- Timelock for critical parameter changes

### Operational Security

- Multisig for all admin functions
- Hardware wallet signing for production
- Monitoring and alerting infrastructure
- Incident response procedures

---

## Upgrade Path

### Precompile Upgrades

Precompiles can be upgraded via network upgrade:
1. Test upgrade on devnet
2. Deploy to testnet
3. Validator coordination
4. Mainnet activation at specific block

### Contract Upgrades

Most contracts are **immutable** by design. To upgrade:
1. Deploy new contract version
2. Migrate state/funds via governance
3. Update dependencies
4. Deprecate old contract

### Network Upgrades

Subnet-EVM upgrades follow Avalanche upgrade process:
1. New Subnet-EVM release
2. Validator upgrade coordination
3. Activation at agreed timestamp
4. Monitor for issues

---

## Related Documentation

- [Genesis Configuration](./genesis.md)
- [Precompile Guide](./precompiles.md)
- [Deployment Guide](../operations/deployment.md)
- [Security Best Practices](../security/README.md)

