# Quick Start Guide

Get up and running with Fischchain in 15 minutes.

## 🚀 Prerequisites

```bash
# Check if you have required tools
node --version    # Should be 18+
forge --version   # Foundry
avalanche --version  # Avalanche CLI
```

If missing, install from:
- Node.js: https://nodejs.org/
- Foundry: https://getfoundry.sh/
- Avalanche-CLI: https://docs.avax.network/tooling/cli-guides/install-avalanche-cli

## 📥 Installation

```bash
# Clone repository
git clone https://github.com/fischchain/fischchain.git
cd fischchain

# Install dependencies
npm install

# Set up environment
cp .env.example .env
```

## 🏃 Running Local Network

```bash
# Start local Avalanche network
make subnet-deploy-local

# Expected output:
# ✓ Subnet deployed successfully
# RPC URL: http://127.0.0.1:9650/ext/bc/fischchain/rpc
# Chain ID: 129001
```

## 📦 Deploy Contracts

```bash
# Compile contracts
make compile

# Run tests
make test

# Deploy to local network
make deploy-local

# You should see:
# ✅ WrappedFSH deployed at: 0x...
# ✅ FeeManagerHelper deployed at: 0x...
# ✅ RewardManagerHelper deployed at: 0x...
# ✅ Treasury deployed at: 0x...
```

## 🔧 Interact with Contracts

### Check Fee Configuration

```bash
npm run manage:fees -- show

# Output:
# 📊 Current Fee Configuration
# Gas Limit: 20000000
# Min Base Fee: 1 gwei
# Target Block Rate: 2 seconds
```

### Check Reward Configuration

```bash
npm run manage:rewards -- status

# Output:
# 💰 Current Reward Configuration
# Reward Address: 0x0000000000000000000000000000000000000000
# Fee Recipients Allowed: false
# 📍 Mode: BURN
```

### Test WFSH (Wrapped FSH)

```bash
npx hardhat console --network local

> const WFSH = await ethers.getContractFactory("WrappedFSH")
> const wfsh = await WFSH.attach("0xYOUR_WFSH_ADDRESS")

# Wrap 10 FSH
> await wfsh.deposit({value: ethers.parseEther("10")})

# Check balance
> await wfsh.balanceOf("YOUR_ADDRESS")
// Returns: 10000000000000000000 (10 FSH)

# Unwrap 5 FSH
> await wfsh.withdraw(ethers.parseEther("5"))
```

## 🧪 Run Tests

```bash
# Run all tests
npm run test

# Run specific test suite
forge test --match-contract WrappedFSHTest -vvv

# Generate coverage report
make coverage
```

## 📚 Next Steps

### Learn About Architecture
- [Architecture Overview](./architecture/README.md)
- [Precompile Guide](./architecture/precompiles.md)

### Deploy to Testnet
- [Deployment Guide](./operations/deployment.md)

### Understand Security
- [Security Guide](./security/README.md)

### Explore Smart Contracts

```bash
# Check out the contracts
ls contracts/

# Key contracts:
# - core/WrappedFSH.sol - Wrapped native token
# - governance/TimelockController.sol - Governance timelock
# - treasury/Treasury.sol - Main treasury
# - treasury/TokenVesting.sol - Vesting contracts
# - interfaces/ - Precompile interfaces
```

## 🎯 Common Tasks

### Update Fee Configuration

```bash
# Show current fees
npm run manage:fees -- show

# Update minimum base fee to 30 gwei
npm run manage:fees -- update --minBaseFee 30
```

### Route Fees to Treasury

```bash
# Enable treasury routing
npm run manage:rewards -- set-address 0xTREASURY_ADDRESS

# Check status
npm run manage:rewards -- status
```

### Deploy Vesting Contract

```bash
npx hardhat console --network local

> const Vesting = await ethers.getContractFactory("TokenVesting")
> const vesting = await Vesting.deploy(
    "0xBENEFICIARY_ADDRESS",  // beneficiary
    Math.floor(Date.now() / 1000),  // start
    365 * 24 * 60 * 60,  // 1 year cliff
    4 * 365 * 24 * 60 * 60,  // 4 year duration
    true,  // revocable
    { value: ethers.parseEther("1000") }  // 1000 FSH to vest
  )
```

## ❓ Troubleshooting

### Subnet won't start

```bash
# Check logs
avalanche subnet logs fischchain-chain

# Restart
avalanche subnet stop fischchain-chain
avalanche subnet deploy fischchain-chain --local
```

### Contract deployment fails

```bash
# Check your balance
cast balance 0xYOUR_ADDRESS --rpc-url http://127.0.0.1:9650/ext/bc/fischchain/rpc

# Get test tokens (local network has pre-funded accounts)
# Check .env for PRIVATE_KEY of funded account
```

### Can't access precompiles

```bash
# Verify you're using an admin address
# Local network admin: 0x8db97C7cEcE249c2b98bDC0226Cc4C2A57BF52FC

# Check genesis configuration
cat genesis/devnet/genesis.json | grep adminAddresses
```

## 💡 Pro Tips

1. **Use Makefile commands** for common tasks
   ```bash
   make help  # See all available commands
   ```

2. **Check deployment artifacts**
   ```bash
   cat deployments/local-*.json
   # Contains all deployed contract addresses
   ```

3. **Monitor transactions**
   ```bash
   # Install cast (part of Foundry)
   cast logs --rpc-url http://127.0.0.1:9650/ext/bc/fischchain/rpc
   ```

4. **Use Hardhat console for experimentation**
   ```bash
   npx hardhat console --network local
   # Interactive JavaScript environment with ethers.js
   ```

## 📞 Get Help

- **Documentation**: [Full docs](./README.md)
- **Issues**: [GitHub Issues](https://github.com/fischchain/fischchain/issues)
- **Discord**: [Join our Discord](https://discord.gg/fischchain)
- **Email**: dev@fischchain.xyz

---

**Ready to build?** Let's go! 🚀

