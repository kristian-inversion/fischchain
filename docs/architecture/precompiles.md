# Precompile Reference

Subnet-EVM precompiles provide native blockchain features via fixed contract addresses.

## Addresses

| Precompile | Address |
|------------|---------|
| Contract Deployer AllowList | `0x0200000000000000000000000000000000000000` |
| Native Minter | `0x0200000000000000000000000000000000000001` |
| Transaction AllowList | `0x0200000000000000000000000000000000000002` |
| Fee Manager | `0x0200000000000000000000000000000000000003` |
| Reward Manager | `0x0200000000000000000000000000000000000004` |
| Warp Messenger | `0x0200000000000000000000000000000000000005` |

## Fee Manager

**Address:** `0x0200...0003`

Runtime fee configuration without network upgrades.

### Functions

```solidity
function setFeeConfig(
    uint256 gasLimit,
    uint256 targetBlockRate,
    uint256 minBaseFee,
    uint256 targetGas,
    uint256 baseFeeChangeDenominator,
    uint256 minBlockGasCost,
    uint256 maxBlockGasCost,
    uint256 blockGasCostStep
) external;

function getFeeConfig() external view returns (FeeConfig memory);
function getFeeConfigLastChangedAt() external view returns (uint256);
```

### Parameters

- **gasLimit**: Maximum gas per block (default: 20M)
- **targetBlockRate**: Target block time in seconds (default: 2)
- **minBaseFee**: Minimum base fee in wei (default: 25 gwei)
- **targetGas**: Target gas usage per block (default: 10M)
- **baseFeeChangeDenominator**: Rate of base fee adjustment (default: 48)

### Usage

```bash
# Show current config
npm run manage:fees -- show

# Update minimum base fee
npm run manage:fees -- update --minBaseFee 30

# Update gas limit
npm run manage:fees -- update --gasLimit 25000000
```

## Reward Manager

**Address:** `0x0200...0004`

Controls transaction fee routing.

### Modes

1. **Burn Mode**: All fees burned (deflationary)
2. **Treasury Mode**: All fees to specified address
3. **Validator Mode**: Validators collect via `feeRecipient`

### Functions

```solidity
function setRewardAddress(address addr) external;
function allowFeeRecipients() external;
function disableRewards() external;
function currentRewardAddress() external view returns (address);
function areFeeRecipientsAllowed() external view returns (bool);
```

### Usage

```bash
# Check status
npm run manage:rewards -- status

# Route to treasury
npm run manage:rewards -- set-address 0xTreasuryAddress

# Allow validators to collect
npm run manage:rewards -- allow-validators

# Enable burning
npm run manage:rewards -- enable-burn
```

## Native Minter

**Address:** `0x0200...0001`

Mint native FSH tokens. **Use with extreme caution** - inflates supply.

### Warning

Only use for:
- Emergency situations
- Validator rewards (if configured)
- Specific tokenomic requirements

### Functions

```solidity
function mintNativeCoin(address addr, uint256 amount) external;
function readAllowList(address addr) external view returns (uint256 role);
function setAdmin(address addr) external;
function setEnabled(address addr) external;
function setNone(address addr) external;
```

### Usage

```bash
# Check permissions
npm run manage:minter -- check 0xAddress

# Grant permission (admin only)
npm run manage:minter -- enable 0xAddress

# Mint tokens (enabled address)
npm run manage:minter -- mint 0xRecipient 1000
```

## AllowList Precompiles

**Addresses:** `0x0200...0000` (Contract Deployer), `0x0200...0002` (Transaction)

Control who can deploy contracts or send transactions.

### Roles

- **None (0)**: No permissions
- **Enabled (1)**: Can deploy contracts / send transactions
- **Manager (3)**: Can manage Enabled role
- **Admin (2)**: Full control

### Functions

```solidity
function setAdmin(address addr) external;
function setEnabled(address addr) external;
function setManager(address addr) external;
function setNone(address addr) external;
function readAllowList(address addr) external view returns (uint256 role);
```

### Fischchain Configuration

Both allowlists are **disabled** on Fischchain:
- Anyone can deploy contracts
- Anyone can send transactions
- Fully permissionless at EVM layer

### Usage (if enabled)

```bash
# Check role
npm run manage:allowlist -- check --address 0xAddr --type deployer

# Grant permission
npm run manage:allowlist -- add --address 0xAddr --type deployer

# Revoke permission
npm run manage:allowlist -- remove --address 0xAddr --type deployer
```

## Warp Messenger

**Address:** `0x0200...0005`

Avalanche Warp Messaging for cross-subnet communication.

### Functions

```solidity
function sendWarpMessage(bytes calldata payload) external returns (bytes32);
function getVerifiedWarpMessage(uint256 index) external view returns (WarpMessage memory);
function getVerifiedWarpBlockHash(uint256 index) external view returns (WarpBlockHash memory);
function getBlockchainID() external view returns (bytes32);
```

### Use Cases

- Cross-subnet asset bridges
- Oracle data delivery
- Multi-subnet applications
- L1 ↔ C-Chain communication

### Example

```solidity
import {IWarpMessenger} from "./interfaces/IWarpMessenger.sol";

contract SimpleBridge {
    IWarpMessenger warp = IWarpMessenger(0x0200...0005);
    
    function bridgeTokens(uint256 amount) external {
        // Lock tokens
        token.transferFrom(msg.sender, address(this), amount);
        
        // Send warp message
        bytes memory payload = abi.encode(msg.sender, amount);
        warp.sendWarpMessage(payload);
    }
    
    function receiveTokens() external {
        // Receive and verify message
        IWarpMessenger.WarpMessage memory message = warp.getVerifiedWarpMessage(0);
        
        // Process
        (address recipient, uint256 amount) = abi.decode(message.payload, (address, uint256));
        token.mint(recipient, amount);
    }
}
```

## Access Control

### Admin Security

**Requirements:**
- Must be Gnosis Safe multisig (minimum 3/5)
- Hardware wallet signers only
- Geographic distribution
- Regular testing

**Best Practices:**
- Use timelock for all changes
- Announce changes publicly
- Monitor all admin transactions
- Never use EOAs as admins

### Role Hierarchy

```
Admin (2)
├─ Can set any role
├─ Full control over precompile
└─ Should be multisig + timelock

Manager (3)
├─ Can manage Enabled addresses
└─ Limited delegation capability

Enabled (1)
├─ Can use precompile features
└─ Cannot modify roles

None (0)
└─ No permissions
```

### Genesis Configuration

```json
{
  "feeManagerConfig": {
    "adminAddresses": ["0xMultisigAddress"],
    "enabledAddresses": [],
    "managerAddresses": []
  }
}
```

## Testing Locally

```bash
# Deploy subnet
make subnet-deploy-local

# Deploy contracts
npm run deploy:local

# Test Fee Manager
npx hardhat console --network local
> const fm = await ethers.getContractAt("IFeeManager", "0x0200...0003")
> const config = await fm.getFeeConfig()
> console.log("Gas limit:", config.gasLimit)

# Test Reward Manager
> const rm = await ethers.getContractAt("IRewardManager", "0x0200...0004")
> await rm.setRewardAddress(treasuryAddress)
```

## Security Considerations

### Fee Manager
- Incorrect gas limits can halt the network
- Base fee changes affect user costs
- Always test on devnet first

### Reward Manager
- Changing reward address redirects all fees
- Validator mode can be exploited if not coordinated
- Monitor fee distribution regularly

### Native Minter
- Increases total supply (inflationary)
- Can devalue existing tokens
- Restrict to absolute emergencies
- Use multisig + timelock always

### AllowLists
- Can lock out users if misconfigured
- Admin should always be multisig
- Have emergency recovery plan

## Related Documentation

- [Architecture Overview](./README.md)
- [Deployment Guide](../operations/deployment.md)
- [Security Guide](../security/README.md)
