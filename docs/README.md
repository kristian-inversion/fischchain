# Fischchain Documentation

Complete documentation for the Fischchain L1 blockchain.

## 📖 Documentation Index

### Getting Started
- **[Quick Start Guide](./QUICK_START.md)** - Get running in 15 minutes
- **[Main README](../README.md)** - Project overview and setup

### Architecture
- **[Architecture Overview](./architecture/README.md)** - System design and components
- **[Precompile Guide](./architecture/precompiles.md)** - Subnet-EVM precompiles reference
- **[Genesis Configuration](../genesis/mainnet/README.md)** - Genesis setup and parameters

### Operations
- **[Deployment Guide](./operations/deployment.md)** - Deploy from dev to production
- **[Governance Procedures](./operations/governance.md)** - How to manage the chain *(Coming Soon)*
- **[Monitoring & Maintenance](./operations/monitoring.md)** - Keep the chain healthy *(Coming Soon)*

### Security
- **[Security Guide](./security/README.md)** - Security practices and threat model
- **[Audit Reports](./security/audits/)** - Security audit findings *(Coming Soon)*
- **[Incident Response](./security/README.md#incident-response)** - Emergency procedures

### Smart Contracts
- **[Contract Reference](./contracts/README.md)** - All contract documentation *(Coming Soon)*
- **[Testing Guide](./contracts/testing.md)** - How to test contracts *(Coming Soon)*

### Developer Resources
- **[Contributing Guide](../CONTRIBUTING.md)** - How to contribute
- **[API Reference](./api/README.md)** - RPC and API docs *(Coming Soon)*

---

## 🏗️ Architecture at a Glance

```
┌─────────────────────────────────────────────────────────┐
│                    Fischchain                       │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  EVM Layer (Subnet-EVM)                        │    │
│  │  • Smart Contracts                             │    │
│  │  • Precompiles (Fee, Reward, Minter, Warp)    │    │
│  │  • Gas Mechanism (EIP-1559)                    │    │
│  └────────────────────────────────────────────────┘    │
│                        ↕                                 │
│  ┌────────────────────────────────────────────────┐    │
│  │  P-Chain Layer                                 │    │
│  │  • Validator Management                        │    │
│  │  • Staking (2k-10k FSH)                       │    │
│  │  • Consensus (Snowman)                         │    │
│  └────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

### Key Specifications

| Parameter | Value |
|-----------|-------|
| **Chain ID** | 129000 (mainnet), 129001 (devnet) |
| **Block Time** | 2 seconds |
| **Gas Limit** | 20M per block |
| **Total Supply** | 1,000,000,000 FSH (fixed) |
| **Min Validator Stake** | 2,000 FSH |
| **Staking Period** | 2-4 weeks |
| **Validator APY** | 6-8% |

---

## 🎯 Core Concepts

### What is Fischchain?

Fischchain is an Avalanche Subnet-EVM L1 blockchain designed to enable **on-chain value accrual for real-world businesses** without requiring end users to interact with blockchain systems.

### Key Features

1. **🔧 Runtime Configurable**
   - Adjust fees without hard forks
   - Route rewards dynamically
   - Upgrade parameters on-the-fly

2. **🏦 Business-Ready**
   - Predictable gas costs
   - Professional governance
   - Seamless integration points

3. **🔒 Secure by Design**
   - Multisig governance
   - Timelock controls
   - Comprehensive audits

4. **⚡ High Performance**
   - 2-second block time
   - ~10M gas/second throughput
   - Sub-second finality

### Token Economics

**Total Supply:** 1,000,000,000 FSH

| Allocation | Amount | Purpose |
|------------|--------|---------|
| Treasury | 400M (40%) | Ecosystem growth, partnerships |
| Strategic Investors | 250M (25%) | Capital, strategic alignment |
| Team | 200M (20%) | Long-term contributor retention |
| Ecosystem | 150M (15%) | Grants, developer incentives |

**Fee Model:**
- Launch: All fees burned (deflationary)
- Future: Configurable (treasury, validators, or burn)

---

## 🚀 Quick Links

### For Developers
- [Quick Start](./QUICK_START.md) - Get started in 15 minutes
- [Smart Contracts](../contracts/) - Browse contract code
- [Tests](../test/) - Example tests

### For Validators
- [Deployment Guide](./operations/deployment.md#testnet-deployment-fuji) - Join the network
- [Staking Requirements](./architecture/README.md#staking-economics) - Validator specs

### For Researchers
- [Architecture Deep Dive](./architecture/README.md) - Technical details
- [Precompile Reference](./architecture/precompiles.md) - Precompile docs
- [Security Model](./security/README.md#security-model) - Threat analysis

### For Integrators
- [RPC Endpoints](./api/README.md) - Connect to the network *(Coming Soon)*
- [Contract ABIs](../artifacts/) - Integration interfaces
- [Wrapped FSH](../contracts/core/WrappedFSH.sol) - ERC20 wrapper

---

## 📊 Repository Structure

```
fischchain/
├── contracts/          # Smart contracts
│   ├── core/          # Core protocol (WFSH, etc)
│   ├── governance/    # Multisig, timelock
│   ├── treasury/      # Vesting, fee splitter
│   ├── interfaces/    # Precompile interfaces
│   └── precompiles/   # Precompile helpers
├── scripts/           # Deployment & management
│   ├── deployment/    # Deploy contracts
│   ├── management/    # Manage precompiles
│   └── governance/    # Governance scripts
├── test/              # Test suites
│   ├── foundry/       # Foundry tests
│   └── hardhat/       # Hardhat tests
├── genesis/           # Genesis configurations
│   ├── mainnet/       # Production genesis
│   ├── testnet/       # Fuji testnet
│   └── devnet/        # Local development
├── docs/              # Documentation (you are here!)
│   ├── architecture/  # Technical architecture
│   ├── operations/    # Deployment & ops
│   └── security/      # Security practices
└── config/            # Configuration files
```

---

## 🎓 Learning Path

### Beginner (0-2 hours)
1. Read [Quick Start](./QUICK_START.md)
2. Deploy local network
3. Interact with contracts
4. Run tests

### Intermediate (2-8 hours)
1. Study [Architecture Overview](./architecture/README.md)
2. Understand [Precompiles](./architecture/precompiles.md)
3. Review [Smart Contracts](../contracts/)
4. Deploy to testnet

### Advanced (8+ hours)
1. Deep dive into [Security](./security/README.md)
2. Review [Deployment Procedures](./operations/deployment.md)
3. Understand governance model
4. Contribute to codebase

---

## 🤝 Community

### Get Involved
- **GitHub**: [Submit issues and PRs](https://github.com/fischchain/fischchain)
- **Discord**: [Join discussions](https://discord.gg/fischchain)
- **Twitter**: [@fischchain](https://twitter.com/fischchain)

### Contribution Opportunities
- Smart contract development
- Documentation improvements
- Testing and QA
- Security research
- Developer tooling
- Community support

See [CONTRIBUTING.md](../CONTRIBUTING.md) for guidelines.

---

## 📞 Support

### Getting Help
- **Documentation Issues**: [GitHub Issues](https://github.com/fischchain/fischchain/issues)
- **Technical Support**: dev@fischchain.xyz
- **Security Issues**: security@fischchain.xyz (PGP key available)

### Response Times
- General inquiries: 24-48 hours
- Technical issues: 48-72 hours
- Security issues: Immediate

---

## 📄 License

This project is licensed under the MIT License - see [LICENSE](../LICENSE) for details.

---

## 🙏 Acknowledgments

Built with:
- [Avalanche](https://www.avax.network/) - Subnet infrastructure
- [OpenZeppelin](https://www.openzeppelin.com/) - Smart contract libraries
- [Foundry](https://getfoundry.sh/) - Development framework
- [Hardhat](https://hardhat.org/) - Testing framework

---

**Ready to dive in?** Start with the [Quick Start Guide](./QUICK_START.md)! 🚀

