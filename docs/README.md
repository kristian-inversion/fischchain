# Fischchain Documentation

Technical documentation for the Fischchain L1 blockchain.

## Overview

Fischchain is an Avalanche L1 (Subnet) running Subnet-EVM. It enables on-chain value accrual for real-world businesses through runtime-configurable parameters and professional governance.

**Key Specs:**
- Chain ID: 129000 (mainnet), 129001 (local)
- Block time: 2 seconds
- Gas limit: 20M per block
- Total supply: 1B FSH (fixed)
- Consensus: Snowman (Avalanche)

## Documentation

### Getting Started
- [Quick Start](./QUICK_START.md) - Local deployment and testing
- [Main README](../README.md) - Repository overview

### Architecture
- [Architecture Overview](./architecture/README.md) - System design
- [Precompile Reference](./architecture/precompiles.md) - Fee Manager, Reward Manager, Native Minter, etc.

### Operations
- [Deployment Guide](./operations/deployment.md) - Local, testnet, and mainnet deployment
- [Security Guide](./security/README.md) - Security model and practices

## Token Distribution

| Allocation | Amount | Percentage |
|------------|--------|------------|
| Treasury | 400M FSH | 40% |
| Strategic Investors | 250M FSH | 25% |
| Team | 200M FSH | 20% |
| Ecosystem | 150M FSH | 15% |

## Fee Model

Launch configuration: All fees burned (deflationary). Future options include routing to treasury or enabling validator fee collection via Reward Manager precompile.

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
│   └── management/   # Precompile management scripts
├── test/             # Hardhat and Foundry tests
├── genesis/          # Network configurations
│   ├── mainnet/
│   ├── testnet/
│   └── devnet/
└── docs/             # This directory
```

## Quick Commands

```bash
# Local deployment
make subnet-deploy-local
npm run deploy:local

# Run tests
npm test

# Manage precompiles
npm run manage:fees -- show
npm run manage:rewards -- status
npm run manage:minter -- check <address>
```

## Support

- GitHub Issues: [fischchain/fischchain](https://github.com/fischchain/fischchain)
- Technical: dev@fischchain.xyz
- Security: security@fischchain.xyz

