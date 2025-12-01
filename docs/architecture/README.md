# Architecture

Technical architecture of Fischchain L1.

## System Overview

Fischchain is an Avalanche L1 (Subnet) running Subnet-EVM with custom precompiles for runtime configuration.

```
┌─────────────────────────────────────────┐
│  EVM Layer (Subnet-EVM)                 │
│  - Smart Contracts                      │
│  - Precompiles (Fee, Reward, Minter)   │
│  - EIP-1559 Gas Mechanism               │
├─────────────────────────────────────────┤
│  P-Chain Layer                          │
│  - Validator Management                 │
│  - Staking (2k-10k FSH)                 │
│  - Snowman Consensus                    │
└─────────────────────────────────────────┘
```

## Network Configuration

| Parameter | Value |
|-----------|-------|
| Chain ID | 129000 (mainnet), 129001 (devnet) |
| Block Time | 2 seconds |
| Gas Limit | 20M per block |
| Consensus | Snowman (linear) |
| Finality | ~1 second (Avalanche consensus) |
| Throughput | 200-500 TPS (practical) |

## Smart Contracts

### Core Contracts

**WrappedFSH** (`contracts/core/WrappedFSH.sol`)
- ERC20 wrapper for native FSH token
- Required for DeFi integrations (Uniswap, Aave, etc.)
- 1:1 backing with native token

**TimelockController** (`contracts/governance/TimelockController.sol`)
- OpenZeppelin-based timelock for governance
- Enforces delay on critical parameter changes
- Configurable proposer/executor roles

### Treasury Contracts

**Treasury** (`contracts/treasury/Treasury.sol`)
- Simple treasury with owner control
- Receives fees when Reward Manager configured
- Access-controlled withdrawals

**TokenVesting** (`contracts/treasury/TokenVesting.sol`)
- Linear vesting with cliff
- Revocable by owner
- Used for team and investor allocations

**FeeSplitter** (`contracts/treasury/FeeSplitter.sol`)
- Proportional fee distribution among multiple payees
- Immutable shares after deployment
- Pull-based payment model

### Precompile Helpers

**FeeManagerHelper** (`contracts/precompiles/FeeManagerHelper.sol`)
- Wrapper for Fee Manager precompile interaction
- Simplifies common fee configuration operations

**RewardManagerHelper** (`contracts/precompiles/RewardManagerHelper.sol`)
- Wrapper for Reward Manager precompile
- Abstracts reward routing logic

## Precompiles

Native blockchain features accessible via Solidity interfaces. See [Precompile Reference](./precompiles.md) for details.

| Precompile | Address | Purpose |
|------------|---------|---------|
| Fee Manager | `0x0200...0003` | Runtime fee configuration |
| Reward Manager | `0x0200...0004` | Fee routing (burn/treasury/validators) |
| Native Minter | `0x0200...0001` | Emergency token minting |
| Contract Deployer AllowList | `0x0200...0000` | Deploy permissioning (disabled) |
| Transaction AllowList | `0x0200...0002` | TX permissioning (disabled) |
| Warp Messenger | `0x0200...0005` | Cross-subnet messaging |

### Precompile Access Control

Three roles for each precompile:
- **Admin**: Full control, can manage all roles
- **Manager**: Can manage Enabled role only
- **Enabled**: Can use precompile features

Configured in genesis file and managed via multisig.

## Token Economics

### Supply

Total supply: 1,000,000,000 FSH (fixed at genesis)

| Allocation | Amount | Vesting |
|------------|--------|---------|
| Treasury | 400M FSH (40%) | Multisig controlled |
| Strategic Investors | 250M FSH (25%) | 12mo cliff, 24mo linear |
| Team | 200M FSH (20%) | 12mo cliff, 36mo linear |
| Ecosystem | 150M FSH (15%) | Grant-based |

### Fee Mechanism

EIP-1559 style with configurable parameters:
- Base fee adjusts based on block utilization
- Minimum base fee: 25 gwei (launch config)
- Gas limit: 20M per block

Fee routing controlled by Reward Manager:
1. **Burn Mode** (launch): All fees burned
2. **Treasury Mode**: All fees to treasury address
3. **Validator Mode**: Validators collect via `feeRecipient`

### Staking

Validator requirements:
- Minimum stake: 2,000 FSH
- Maximum stake: No limit
- Lockup period: 2-4 weeks
- Expected APY: 6-8%

## Governance

### Phase 1: Controlled Launch (Current)

- Gnosis Safe multisig (3/5 threshold)
- 2-day timelock for critical changes
- Permissioned validator set
- Core team control

### Phase 2: Expanded Governance

- Increased multisig (5/9)
- Strategic partner participation
- Begin validator decentralization
- Longer timelock periods

### Phase 3: Full Decentralization

- DAO contract with token voting
- Permissionless validators
- Community-driven parameter updates

## Upgrade Path

### Precompile Upgrades
Require coordinated network upgrade:
1. Test on devnet
2. Deploy to testnet
3. Coordinate validators
4. Activate at specific block height

### Contract Upgrades
Most contracts are immutable. To upgrade:
1. Deploy new version
2. Migrate state via governance
3. Update dependencies
4. Deprecate old contract

### Network Upgrades
Follow Avalanche upgrade process:
1. New Subnet-EVM release
2. Validator coordination
3. Activation timestamp
4. Monitor for issues

## Security Model

### Consensus Security
- Avalanche Snowman consensus
- Economic security via validator staking
- 51% attack requires majority stake

### Contract Security
- OpenZeppelin base implementations
- >90% test coverage
- External audits before mainnet
- Timelock for critical changes

### Operational Security
- Multisig for all admin functions
- Hardware wallet signing required
- Geographic distribution of signers
- Incident response procedures

See [Security Guide](../security/README.md) for details.

## Related Documentation

- [Precompile Reference](./precompiles.md)
- [Deployment Guide](../operations/deployment.md)
- [Security Guide](../security/README.md)
