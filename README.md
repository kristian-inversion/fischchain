# Fischchain

Avalanche L1 (Subnet) blockchain for on-chain business value accrual.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Avalanche](https://img.shields.io/badge/Avalanche-Subnet--EVM-E84142)](https://www.avax.network/)
[![Solidity](https://img.shields.io/badge/Solidity-%5E0.8.20-363636)](https://soliditylang.org/)

## Overview

Fischchain is an Avalanche Subnet-EVM L1 with runtime-configurable parameters for business integration. It enables on-chain value accrual without requiring end-user blockchain interaction.

**Key Specifications:**
- Total Supply: 1,000,000,000 FSH (fixed)
- Block Time: 2 seconds
- Gas Limit: 20M per block
- Consensus: Snowman (Avalanche)
- Fee Model: Deflationary burn at launch, programmable via Reward Manager
- Chain ID: 129000 (mainnet), 129001 (local)

**Features:**
- Runtime-upgradeable parameters (no hard forks)
- Programmable fee routing (burn, treasury, validators)
- DeFi-compatible infrastructure
- Multisig governance with timelock
- Permissioned validators at launch

## Repository Structure

```
fischchain/
├── contracts/         # Solidity contracts
│   ├── core/         # WrappedFSH
│   ├── governance/   # TimelockController
│   ├── treasury/     # Treasury, TokenVesting, FeeSplitter
│   ├── interfaces/   # Precompile interfaces
│   └── precompiles/  # Helper contracts
├── scripts/          # Deployment and management
│   ├── deployment/   # deploy-all.ts
│   ├── management/   # Precompile management
│   └── governance/   # Governance operations
├── test/             # Test suites
│   ├── foundry/      # Foundry tests
│   └── hardhat/      # Hardhat tests
├── genesis/          # Network configurations
│   ├── mainnet/
│   ├── testnet/
│   └── devnet/
├── docs/             # Technical documentation
└── frontend/         # NextJS web interface
```

## Quick Start

### Prerequisites

- Node.js 18+
- Foundry
- Avalanche CLI 1.4.0+

### Installation

```bash
git clone https://github.com/fischchain/fischchain.git
cd fischchain
npm install
```

### Local Development

```bash
# Deploy subnet
avalanche subnet deploy fischchain-chain --local

# Compile and test
npm run compile
npm test

# Deploy contracts
npm run deploy:local

# Manage precompiles
npm run manage:fees -- show
npm run manage:rewards -- status
```

See [Quick Start Guide](./docs/QUICK_START.md) for detailed instructions.

## Token Distribution

| Allocation | Amount | Vesting |
|------------|--------|---------|
| Treasury | 400M FSH (40%) | Multisig controlled |
| Strategic Investors | 250M FSH (25%) | 12mo cliff, 24mo linear |
| Team | 200M FSH (20%) | 12mo cliff, 36mo linear |
| Ecosystem | 150M FSH (15%) | Grant-based |

## Core Contracts

**WrappedFSH** - ERC20 wrapper for native FSH token, enables DeFi integrations

**Treasury** - Main treasury contract with access control

**TokenVesting** - Linear vesting with cliff for team/investor allocations

**FeeSplitter** - Proportional fee distribution among multiple payees

**TimelockController** - Governance timelock for critical parameter changes

## Precompiles

Runtime-configurable blockchain features:

- **Fee Manager** (`0x0200...0003`) - Gas price and limit configuration
- **Reward Manager** (`0x0200...0004`) - Fee routing (burn/treasury/validators)
- **Native Minter** (`0x0200...0001`) - Emergency token minting
- **Warp Messenger** (`0x0200...0005`) - Cross-subnet messaging

See [Precompile Reference](./docs/architecture/precompiles.md) for details.

## Development

### Compile and Test

```bash
# Foundry
forge build
forge test -vvv

# Hardhat
npx hardhat compile
npx hardhat test

# Coverage
make coverage
```

### Deploy

```bash
# Local
npm run deploy:local

# Testnet
npm run deploy:testnet

# Mainnet
npm run deploy:mainnet
```

### Precompile Management

```bash
# Fee configuration
npm run manage:fees -- show
npm run manage:fees -- update --minBaseFee 30

# Reward routing
npm run manage:rewards -- status
npm run manage:rewards -- set-address 0xTreasuryAddress

# Native minting
npm run manage:minter -- check 0xAddress
npm run manage:minter -- mint 0xRecipient 1000
```

## Documentation

- [Architecture Overview](./docs/architecture/README.md) - System design and components
- [Precompile Reference](./docs/architecture/precompiles.md) - Detailed precompile documentation
- [Deployment Guide](./docs/operations/deployment.md) - Local, testnet, and mainnet deployment
- [Security Guide](./docs/security/README.md) - Security model and practices

## Security

- Multisig governance (Gnosis Safe 3/5)
- Timelock for parameter changes (2 days minimum)
- OpenZeppelin contract base implementations
- Comprehensive test coverage (>90%)
- External audits before mainnet launch

Security issues: security@fischchain.xyz

## Governance

**Phase 1 (Current):** Core team multisig with timelock

**Phase 2:** Expanded multisig with strategic partners

**Phase 3:** DAO governance with token voting

## License

MIT License - see [LICENSE](./LICENSE)

## Contact

- Technical: dev@fischchain.xyz
- Security: security@fischchain.xyz
- Documentation: [docs/](./docs/)
