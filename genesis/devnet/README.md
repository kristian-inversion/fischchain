# Fischchain - Genesis Configuration

This genesis configuration is designed for **local deployment**.

## Key Parameters

### Chain Configuration
- **Chain ID**: 129000
- **Block Time**: 2 seconds
- **Gas Limit**: 20,000,000 per block
- **Min Base Fee**: 25 gwei
- **Target Gas**: 50,000,000

### Token Distribution (1,000,000,000 FSH Total)
- **Treasury**: 400M FSH (40%) - `0xTreasuryAddressGoesHere...`
- **Strategic Investors**: 250M FSH (25%) - `0xStrategicInvestorVesting...`
- **Team**: 200M FSH (20%) - `0xTeamVestingContract...`
- **Ecosystem**: 150M FSH (15%) - `0xEcosystemFundAddress...`

## Precompile Configuration

### Enabled Precompiles
1. ✅ **FeeManager** (`0x0200000000000000000000000000000000000003`)
   - Admin: Core multisig
   - Allows runtime fee adjustments

2. ✅ **RewardManager** (`0x0200000000000000000000000000000000000004`)
   - Admin: Core multisig
   - Controls fee routing (burn/treasury/validators)

3. ✅ **NativeMinter** (`0x0200000000000000000000000000000000000005`)
   - Admin: Core multisig
   - Emergency minting capability (use with extreme caution)

4. ✅ **Warp Messaging** (`0x0200000000000000000000000000000000000005`)
   - 67% quorum for cross-subnet messages
   - Enables Avalanche Warp Messaging (AWM)

### Disabled Precompiles (Permissionless Launch)
- ❌ **Contract Deployer AllowList**: Empty (anyone can deploy)
- ❌ **Transaction AllowList**: Empty (anyone can transact)

## Security Considerations

### Admin Address
**CRITICAL**: Replace placeholder admin address before deployment:
```
Current: 0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1
Required: Gnosis Safe multisig (3/5 threshold minimum)
```

### Allocation Addresses
**REQUIRED**: Update all placeholder addresses in `alloc` section:
- Deploy vesting contracts FIRST
- Update addresses to deployed contract addresses
- Verify total supply equals exactly 1B FSH

### Pre-Deployment Checklist
- [ ] Replace admin address with Gnosis Safe multisig
- [ ] Deploy vesting contracts for Team and Strategic Investors
- [ ] Update all allocation addresses
- [ ] Verify token math: 400M + 250M + 200M + 150M = 1B
- [ ] Test on local network
- [ ] Test on Fuji testnet
- [ ] Security audit complete
- [ ] Emergency procedures documented
- [ ] Validator set confirmed

## Deployment Steps

1. **Deploy Governance Infrastructure**
   ```bash
   npm run deploy:mainnet:governance
   ```

2. **Update Genesis with Real Addresses**
   - Replace multisig address
   - Replace vesting contract addresses
   - Replace treasury address
   - Replace ecosystem fund address

3. **Validate Genesis**
   ```bash
   avalanche subnet create fischchain-chain --genesis ./genesis/mainnet/genesis.json
   avalanche subnet describe fischchain-chain
   ```

4. **Deploy to local**
   ```bash
   avalanche subnet deploy fischchain-chain --mainnet
   ```

## Post-Deployment

1. **Verify Allocations**
   ```bash
   npm run verify:allocations -- --network mainnet
   ```

2. **Test Precompiles**
   ```bash
   npm run test:precompiles -- --network mainnet
   ```

3. **Configure Monitoring**
   - Set up block explorer
   - Configure alerting
   - Enable metrics collection


## References

- [Avalanche Subnet Documentation](https://docs.avax.network/subnets)
- [Subnet-EVM Precompiles](https://docs.avax.network/subnets/customize-a-subnet#precompiles)
- [Genesis Configuration Guide](../../docs/architecture/genesis.md)

