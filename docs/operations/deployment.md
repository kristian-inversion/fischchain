# Deployment Guide

Deployment procedures for Fischchain from local to production.

## Prerequisites

Required tools:
- Node.js 18+ and npm
- Foundry (forge, cast)
- Avalanche CLI 1.4.0+
- Git

```bash
# Verify installations
node --version
forge --version
avalanche --version

# Install dependencies
npm install

# Configure environment
cp .env.example .env
```

## Local Development

### 1. Deploy Subnet

```bash
# Create and deploy subnet
avalanche subnet create fischchain-chain \
  --genesis ./genesis/devnet/genesis.json \
  --evm

avalanche subnet deploy fischchain-chain --local

# Note the RPC URL and Chain ID
```

### 2. Update Configuration

Update `hardhat.config.ts` with the local RPC URL:

```typescript
networks: {
  local: {
    url: "http://127.0.0.1:9654/ext/bc/<blockchain-id>/rpc",
    chainId: 129001,
    accounts: [process.env.PRIVATE_KEY]
  }
}
```

### 3. Deploy Contracts

```bash
# Compile
make compile

# Test
make test

# Deploy
npm run deploy:local

# Addresses saved to deployments/local-<timestamp>.json
```

### 4. Verify Deployment

```bash
# Check precompiles
npm run manage:fees -- show
npm run manage:rewards -- status

# Test WFSH
npx hardhat console --network local
> const WFSH = await ethers.getContractFactory("WrappedFSH")
> const wfsh = await WFSH.attach("0x...")
> await wfsh.name()
```

## Testnet Deployment (Fuji)

### 1. Prepare Genesis

Review and update `genesis/testnet/genesis.json`:
- Replace placeholder admin addresses with testnet multisig
- Verify precompile configurations
- Check initial allocations

### 2. Create Subnet

```bash
# Create subnet on Fuji
avalanche subnet create fischchain-chain \
  --genesis ./genesis/testnet/genesis.json \
  --fuji

# Save Subnet ID
```

### 3. Add Validators

```bash
# Add validators (requires P-Chain funds)
avalanche subnet addValidator fischchain-chain \
  --nodeID <validator-node-id> \
  --stake-amount 2000 \
  --staking-period 2weeks \
  --fuji

# Repeat for all validators
```

### 4. Deploy Subnet

```bash
avalanche subnet deploy fischchain-chain --fuji

# Note RPC URL and Blockchain ID
```

### 5. Deploy Contracts

Update `.env`:
```
FUJI_RPC_URL=https://api.avax-test.network/ext/bc/<blockchain-id>/rpc
PRIVATE_KEY=<your-testnet-key>
```

Deploy:
```bash
npm run deploy:testnet

# Verify
npm run manage:fees -- show --network testnet
npm run manage:rewards -- status --network testnet
```

### 6. Test Critical Functions

```bash
# Test precompile access
npx hardhat test --network testnet

# Test fee updates (via multisig)
npm run manage:fees -- update --minBaseFee 20 --network testnet

# Test WFSH deposit/withdraw
npx hardhat console --network testnet
```

## Mainnet Deployment

### Pre-Deployment Checklist

- [ ] All contracts audited by reputable firm
- [ ] Testnet running successfully for 2+ weeks
- [ ] Multisig deployed and tested
- [ ] All signers have hardware wallets
- [ ] Vesting contracts deployed
- [ ] Emergency procedures documented
- [ ] Monitoring infrastructure ready
- [ ] Team trained on operations

### 1. Deploy Governance First

Deploy governance infrastructure before subnet:

```bash
# Deploy Gnosis Safe (use UI: https://gnosis-safe.io)
# Record multisig address: 0x...

# Deploy Timelock
npx hardhat run scripts/deployment/deploy-timelock.ts --network mainnet

# Deploy Vesting
npx hardhat run scripts/deployment/deploy-vesting.ts --network mainnet
```

### 2. Prepare Genesis

Update `genesis/mainnet/genesis.json`:
- Replace ALL placeholder addresses
- Use deployed multisig as admin
- Verify token allocations (total: 1B FSH)
- Double-check all parameters

```json
{
  "alloc": {
    "0xMultisigAddress": { "balance": "0x0" },
    "0xTreasuryAddress": { "balance": "400000000000000000000000000" },
    "0xVestingContract1": { "balance": "..." },
    "0xVestingContract2": { "balance": "..." }
  },
  "config": {
    "feeManagerConfig": {
      "adminAddresses": ["0xMultisigAddress"]
    }
  }
}
```

Verify:
```bash
node scripts/verify-genesis.js
```

### 3. Create Mainnet Subnet

```bash
# Create subnet
avalanche subnet create fischchain-chain \
  --genesis ./genesis/mainnet/genesis.json \
  --mainnet

# SAVE SUBNET ID AND BLOCKCHAIN ID SECURELY
```

### 4. Add Validators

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

### 5. Deploy Subnet

```bash
# Final confirmation
echo "Deploying to MAINNET. This is IRREVERSIBLE."
read -p "Continue? (yes/no): " confirmation

if [ "$confirmation" = "yes" ]; then
  avalanche subnet deploy fischchain-chain --mainnet
fi
```

### 6. Deploy Contracts

```bash
# Via multisig (use Gnosis Safe UI)
npm run deploy:mainnet

# Verify
npm run verify:mainnet

# Transfer ownership to multisig
# Revoke deployer permissions
```

### 7. Configure Precompiles

All changes via multisig + timelock:

```bash
# Verify fee config
npm run manage:fees -- show --network mainnet

# Verify reward config (should be BURN mode)
npm run manage:rewards -- status --network mainnet

# Any changes require multisig approval
```

## Post-Deployment

### First Hour

```bash
# Verify block production
cast block-number --rpc-url $MAINNET_RPC

# Check validator participation
avalanche subnet describe fischchain-chain --mainnet

# Send test transaction
cast send 0xRecipient \
  --value 0.1ether \
  --rpc-url $MAINNET_RPC \
  --private-key $TEST_KEY

# Test WFSH
npx hardhat console --network mainnet
```

### First Day

- Monitor block times (~2 seconds)
- Check validator performance (>95% uptime)
- Verify fees are burned (if configured)
- Check all genesis allocations match

```bash
# Verify allocations
cast balance 0xTreasuryAddress --rpc-url $MAINNET_RPC
cast balance 0xVestingContract1 --rpc-url $MAINNET_RPC
```

### First Week

- Performance monitoring (block time, TPS)
- Security monitoring (unusual patterns)
- Validator monitoring (uptime >99%)

### Ongoing

- Daily: Block production, validator health, RPC availability
- Weekly: Gas trends, transaction volume, user feedback
- Monthly: Security review, performance analysis, governance activities

## Troubleshooting

### Subnet Won't Start

```bash
# Check logs
avalanche subnet logs fischchain-chain

# Verify genesis
avalanche subnet describe fischchain-chain

# Common issues: invalid JSON, conflicting chain ID
```

### Deployment Fails

```bash
# Check balance
cast balance $DEPLOYER --rpc-url $RPC_URL

# Check gas price
cast gas-price --rpc-url $RPC_URL

# Check nonce
cast nonce $DEPLOYER --rpc-url $RPC_URL
```

### Precompile Access Denied

```bash
# Verify admin address
npm run manage:fees -- show

# Check genesis config
grep -A5 "adminAddresses" genesis/mainnet/genesis.json

# Solution: Use correct admin address (multisig)
```

### Validators Not Producing Blocks

```bash
# Check validator status
avalanche subnet describe fischchain-chain

# Verify stake is sufficient
# Check validator node logs
# Add more validators if needed
```

## Emergency Procedures

### Network Halt

1. Contact all validators immediately
2. Identify root cause
3. Coordinate restart if needed
4. Document incident

### Security Incident

1. DO NOT panic deploy fixes
2. Assess severity and scope
3. Contact security team
4. Pause contracts if possible
5. Coordinate response with validators

### Governance Emergency

1. Convene emergency multisig signing
2. Use timelock override if configured
3. Document all actions
4. Communicate with community

## Related Documentation

- [Architecture Overview](../architecture/README.md)
- [Precompile Reference](../architecture/precompiles.md)
- [Security Guide](../security/README.md)
