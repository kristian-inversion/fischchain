# Fischchain (FSH)

> A production-ready Avalanche Subnet-EVM L1 blockchain for seamless business integration and on-chain value accrual.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Avalanche](https://img.shields.io/badge/Avalanche-Subnet--EVM-E84142)](https://www.avax.network/)
[![Solidity](https://img.shields.io/badge/Solidity-%5E0.8.19-363636)](https://soliditylang.org/)

## 🎯 Mission

Enable on-chain value accrual for real-world businesses without requiring end users to consciously interact with blockchain systems. Fischchain acquires businesses, integrates their financial rails, and routes activity through a programmable L1 to generate transparent, verifiable value.

## 🏗️ Architecture

**Fischchain** is an Avalanche Subnet-EVM blockchain with:
- **Total Supply**: 1,000,000,000 FSH
- **Block Time**: 2 seconds
- **Gas Limit**: 20M per block (~10M gas/sec throughput)
- **Fee Model**: Deflationary burn at launch, programmable routing via RewardManager
- **Validator Model**: Permissioned at launch, path to permissionless via P-Chain elastic configuration

### Key Features
- ✅ Invisible user onboarding (no wallet setup required)
- ✅ Programmable fee economics (burn, route, split)
- ✅ DeFi-ready infrastructure
- ✅ Runtime-upgradeable parameters (no hard forks)
- ✅ Professional governance with multisig control

## 📦 Repository Structure

```
fischchain/
├── contracts/          # Smart contracts
│   ├── core/          # Core protocol contracts
│   ├── governance/    # Multisig, timelock, DAO contracts
│   ├── treasury/      # Vesting, fee splitters, treasury management
│   ├── interfaces/    # Precompile interfaces
│   └── precompiles/   # Precompile interaction contracts
├── scripts/           # Deployment and management scripts
│   ├── deployment/    # Contract deployment
│   ├── management/    # Precompile management
│   └── governance/    # Governance operations
├── test/              # Comprehensive test suites
│   ├── foundry/       # Foundry tests
│   └── hardhat/       # Hardhat tests
├── genesis/           # Genesis configurations
│   ├── mainnet/       # Production genesis
│   ├── testnet/       # Fuji testnet genesis
│   └── devnet/        # Local development genesis
├── docs/              # Documentation
│   ├── architecture/  # Technical architecture docs
│   ├── operations/    # Operational guides
│   └── security/      # Security considerations
└── config/            # Tool configurations
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- [Foundry](https://book.getfoundry.sh/getting-started/installation)
- [Avalanche-CLI](https://github.com/ava-labs/avalanche-cli)
- Docker (optional, for local network)

### Installation

```bash
# Clone the repository
git clone https://github.com/fischchain/fischchain.git
cd fischchain

# Install dependencies
npm install

# Compile contracts
npm run compile

# Run tests
npm run test
```

### Local Development Network

```bash
# Start local Avalanche network with Fischchain
avalanche subnet deploy fischchain-chain --local

# Deploy core contracts
npm run deploy:local

# Interact with precompiles
npm run manage:fees -- --network local
```

## 📊 Token Distribution

| Allocation | Percentage | Amount | Vesting |
|------------|------------|---------|---------|
| Treasury | 40% | 400M FSH | Controlled by multisig |
| Strategic Investors | 25% | 250M FSH | 12-month cliff, 24-month linear |
| Team | 20% | 200M FSH | 12-month cliff, 36-month linear |
| Ecosystem | 15% | 150M FSH | Community grants and incentives |

## 🔐 Security

- **Audits**: [Pending - Schedule with top firms]
- **Multisig**: Gnosis Safe with 3/5 threshold
- **Governance**: Timelock for parameter changes
- **Emergency Controls**: Admin precompile access for critical updates

## 🛠️ Development

### Smart Contract Development

```bash
# Compile contracts (Foundry)
forge build

# Run tests
forge test -vvv

# Deploy to testnet
npm run deploy:testnet

# Verify contracts
npm run verify:testnet
```

### Precompile Management

```bash
# Set fee configuration
npm run manage:fees -- --set --minBaseFee 25000000000

# Configure reward distribution
npm run manage:rewards -- --address 0x... --enable

# Manage allowlists
npm run manage:allowlist -- --type deployer --add 0x...
```

## 📚 Documentation

- [Architecture Overview](./docs/architecture/README.md)
- [Genesis Configuration](./docs/architecture/genesis.md)
- [Precompile Guide](./docs/architecture/precompiles.md)
- [Deployment Guide](./docs/operations/deployment.md)
- [Governance Procedures](./docs/operations/governance.md)
- [Security Best Practices](./docs/security/README.md)

## 🗺️ Roadmap

### Phase 1: Launch (Current)
- ✅ Genesis configuration
- ✅ Core contract suite
- ✅ Local testnet validation
- 🔄 Fuji testnet deployment
- 🔄 Security audits
- 🔄 Mainnet launch preparation

### Phase 2: Growth
- 🔜 External validator onboarding
- 🔜 DeFi protocol integrations
- 🔜 Bridge to C-Chain
- 🔜 Expanded multisig governance

### Phase 3: Decentralization
- 🔜 Permissionless validators (P-Chain elastic)
- 🔜 DAO governance implementation
- 🔜 Community treasury control
- 🔜 Protocol fee optimization

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

## 📄 License

MIT License - see [LICENSE](./LICENSE) for details.

## 🔗 Links

- [Website](https://fischchain.xyz) *(placeholder)*
- [Documentation](https://docs.fischchain.xyz) *(placeholder)*
- [Discord](https://discord.gg/fischchain) *(placeholder)*
- [Twitter](https://twitter.com/fischchain) *(placeholder)*

## 📞 Contact

For security issues, please email: security@fischchain.xyz *(placeholder)*

---

Built with ❤️ by the Fischchain team

