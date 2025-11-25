# Deployment Guide

Step-by-step guide for deploying Fischchain from development to production.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Local Development](#local-development)
3. [Testnet Deployment](#testnet-deployment)
4. [Mainnet Deployment](#mainnet-deployment)
5. [Post-Deployment](#post-deployment)
6. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software

- **Node.js** 18+ and npm
- **Foundry** (latest version)
- **Avalanche-CLI** 1.4.0+
- **Git**
- **Docker** (optional, for local network)

### Installation

```bash
# Install Node.js dependencies
npm install

# Install Foundry
curl -L https://foundry.paradigm.xyz | bash
foundryup

# Install Avalanche-CLI
curl -sSfL https://raw.githubusercontent.com/ava-labs/avalanche-cli/main/scripts/install.sh | sh -s

# Verify installations
node --version
forge --version
avalanche --version
```

### Environment Setup

```bash
# Copy environment template
cp .env.example .env

# Edit .env with your configuration
# NEVER commit real private keys!
```

---

## Local Development

### 1. Start Local Avalanche Network

```bash
# Create subnet with devnet genesis
avalanche subnet create fischchain-chain \
  --genesis ./genesis/devnet/genesis.json \
  --evm

# Deploy locally
avalanche subnet deploy fischchain-chain --local
```

Expected output:
```
✓ Subnet deployed successfully
RPC URL: http://127.0.0.1:9650/ext/bc/fischchain/rpc
Chain ID: 129001
```

### 2. Deploy Smart Contracts

```bash
# Set local network in .env
echo "PRIVATE_KEY=0x56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027" >> .env

# Deploy all contracts
npm run deploy:local
```

### 3. Verify Deployment

```bash
# Check fee configuration
npm run manage:fees -- show

# Check reward configuration
npm run manage:rewards -- status

# Test WFSH wrapper
npx hardhat console --network local
> const WFSH = await ethers.getContractFactory("WrappedFSH")
> const wfsh = await WFSH.attach("0x...")
> await wfsh.name()
'Wrapped FSH'
```

### 4. Run Tests

```bash
# Run all tests
npm run test

# Run specific test suite
forge test --match-contract WrappedFSHTest -vvv
```

---

## Testnet Deployment (Fuji)

### 1. Prepare Genesis Configuration

```bash
# Review testnet genesis
cat genesis/testnet/genesis.json

# Update admin addresses with your testnet multisig
# NEVER use placeholder addresses on testnet/mainnet!
```

### 2. Create Subnet on Fuji

```bash
# Create subnet
avalanche subnet create fischchain-chain \
  --genesis ./genesis/testnet/genesis.json \
  --fuji

# This will output Subnet ID - save it!
```

### 3. Add Validators

```bash
# Add validators to subnet (requires P-Chain funds)
avalanche subnet addValidator fischchain-chain \
  --nodeID <validator-node-id> \
  --stake-amount 2000 \
  --staking-period 2weeks \
  --fuji
```

### 4. Deploy Subnet to Fuji

```bash
avalanche subnet deploy fischchain-chain --fuji
```

### 5. Deploy Smart Contracts

```bash
# Set testnet RPC in .env
FUJI_RPC_URL=https://api.avax-test.network/ext/bc/YOUR_BLOCKCHAIN_ID/rpc

# Deploy contracts
npm run deploy:testnet

# Save deployment addresses
# They will be in deployments/fuji-<timestamp>.json
```

### 6. Verify Contracts

```bash
# Verify on block explorer (if available)
npm run verify:testnet

# Or manually verify key addresses
npm run manage:fees -- show --network fuji
npm run manage:rewards -- status --network fuji
```

### 7. Test Critical Functions

```bash
# Test precompile access
npm run test:precompiles -- --network fuji

# Test contract interactions
npx hardhat test --network fuji

# Test fee updates (with multisig)
npm run manage:fees -- update --minBaseFee 20 --network fuji
```

---

## Mainnet Deployment

### ⚠️ Pre-Deployment Checklist

- [ ] All contracts audited by reputable firm
- [ ] Testnet running successfully for 2+ weeks
- [ ] Multisig deployed and tested
- [ ] All signers have hardware wallets
- [ ] Vesting contracts deployed and verified
- [ ] Emergency procedures documented
- [ ] Monitoring infrastructure ready
- [ ] Team trained on operations

### 1. Prepare Production Genesis

```bash
cd genesis/mainnet

# Review genesis.json carefully
cat genesis.json

# Verify token distribution
# Treasury: 400M FSH
# Investors: 250M FSH
# Team: 200M FSH
# Ecosystem: 150M FSH
# Total: 1B FSH
```

**CRITICAL**: Update placeholder addresses:
```json
{
  "alloc": {
    "0xYOUR_MULTISIG_ADDRESS": {...},
    "0xYOUR_TREASURY_ADDRESS": {...},
    "0xVESTING_CONTRACT_1": {...},
    "0xVESTING_CONTRACT_2": {...},
    "0xECOSYSTEM_ADDRESS": {...}
  }
}
```

### 2. Deploy Governance Infrastructure First

```bash
# Deploy multisig (use Gnosis Safe UI)
# https://gnosis-safe.io/app/

# Deploy timelock
npx hardhat run scripts/deployment/deploy-timelock.ts --network mainnet

# Deploy vesting contracts
npx hardhat run scripts/deployment/deploy-vesting.ts --network mainnet

# Save all addresses - you'll need them for genesis
```

### 3. Update Genesis with Real Addresses

```bash
# Edit genesis/mainnet/genesis.json
# Replace ALL placeholder addresses with real deployed addresses

# Verify calculations
node scripts/verify-genesis.js
```

### 4. Create Mainnet Subnet

```bash
# Create subnet with production genesis
avalanche subnet create fischchain-chain \
  --genesis ./genesis/mainnet/genesis.json \
  --mainnet

# Save Subnet ID and Blockchain ID securely
```

### 5. Add Initial Validators

```bash
# Add trusted validators (5-10 initially)
for validator in $VALIDATOR_LIST; do
  avalanche subnet addValidator fischchain-chain \
    --nodeID $validator \
    --stake-amount 10000 \
    --staking-period 4weeks \
    --mainnet
done
```

### 6. Deploy to Mainnet

```bash
# Final confirmation
echo "About to deploy Fischchain to MAINNET"
echo "This is IRREVERSIBLE. Continue? (yes/no)"
read confirmation

if [ "$confirmation" = "yes" ]; then
  avalanche subnet deploy fischchain-chain --mainnet
fi
```

### 7. Deploy Smart Contracts

```bash
# Use multisig for deployment (via Gnosis Safe)
# Or use Defender if preferred

npm run deploy:mainnet

# Verify all deployments
npm run verify:mainnet
```

### 8. Configure Precompiles

```bash
# All precompile changes should go through multisig + timelock

# Verify fee configuration
npm run manage:fees -- show --network mainnet

# Verify reward configuration (should be BURN mode)
npm run manage:rewards -- status --network mainnet
```

---

## Post-Deployment

### Immediate Verification (First Hour)

1. **Block Production**
   ```bash
   # Verify blocks are being produced
   cast block-number --rpc-url $MAINNET_RPC
   # Run every minute, should increase
   ```

2. **Validator Participation**
   ```bash
   # Check validator uptime
   avalanche subnet describe fischchain-chain --mainnet
   ```

3. **Transaction Processing**
   ```bash
   # Send test transaction
   cast send 0xRecipient \
     --value 0.1ether \
     --rpc-url $MAINNET_RPC \
     --private-key $TEST_KEY
   ```

4. **Contract Functionality**
   ```bash
   # Test WFSH deposit/withdraw
   # Test precompile access
   # Verify multisig control
   ```

### First Day

1. **Monitor Block Times**
   - Should be consistent ~2 seconds
   - Alert if deviation >10%

2. **Check Validator Performance**
   - All validators online
   - No missed blocks
   - Network participation >95%

3. **Test Fee Mechanism**
   - Base fee adjusting correctly
   - Fees being burned (if configured)

4. **Verify Allocations**
   ```bash
   # Check all genesis allocations
   cast balance 0xTreasuryAddress --rpc-url $MAINNET_RPC
   cast balance 0xVestingContract1 --rpc-url $MAINNET_RPC
   # Should match genesis.json exactly
   ```

### First Week

1. **Performance Monitoring**
   - Average block time
   - Transaction throughput
   - Gas usage patterns

2. **Security Monitoring**
   - No unusual transaction patterns
   - Multisig activity logged
   - No unauthorized precompile access

3. **Validator Monitoring**
   - Uptime >99%
   - No validator issues
   - Stake distribution

### Ongoing

1. **Daily Checks**
   - Block production normal
   - Validator health
   - RPC node availability

2. **Weekly Reviews**
   - Gas price trends
   - Transaction volume
   - User feedback

3. **Monthly Audits**
   - Security review
   - Performance analysis
   - Governance activities

---

## Troubleshooting

### Subnet Not Starting

```bash
# Check logs
avalanche subnet logs fischchain-chain

# Verify genesis configuration
avalanche subnet describe fischchain-chain

# Common issues:
# - Invalid genesis JSON
# - Conflicting chain ID
# - Insufficient validator stake
```

### Contract Deployment Fails

```bash
# Check gas price
cast gas-price --rpc-url $RPC_URL

# Verify balance
cast balance $DEPLOYER_ADDRESS --rpc-url $RPC_URL

# Check nonce
cast nonce $DEPLOYER_ADDRESS --rpc-url $RPC_URL

# Try with higher gas limit
npx hardhat run scripts/deploy.ts --network mainnet --gas-limit 8000000
```

### Precompile Access Denied

```bash
# Verify admin address
npm run manage:fees -- show

# Check if address is admin in genesis
grep -A5 "adminAddresses" genesis/mainnet/genesis.json

# Solution: Use correct admin address (multisig)
```

### Validators Not Producing Blocks

```bash
# Check validator status
avalanche subnet describe fischchain-chain

# Verify validator is in active set
# Check validator node logs
# Ensure stake is sufficient

# If needed, add more validators
avalanche subnet addValidator fischchain-chain \
  --nodeID <new-validator> \
  --stake-amount 10000
```

---

## Emergency Procedures

### Network Halt

1. Contact all validators immediately
2. Identify root cause
3. Coordinate restart if needed
4. Document incident

### Security Incident

1. **DO NOT** panic deploy fixes
2. Assess severity and scope
3. Contact security team
4. Pause contracts if possible
5. Coordinate response with validators

### Governance Emergency

1. Convene emergency multisig signing
2. Use timelock override if configured
3. Document all actions
4. Communicate with community

---

## Related Documentation

- [Architecture Overview](../architecture/README.md)
- [Precompile Guide](../architecture/precompiles.md)
- [Security Guide](../security/README.md)
- [Governance Procedures](./governance.md)

