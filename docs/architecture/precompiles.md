# Precompile Reference Guide

Complete guide to Subnet-EVM precompiles on Fischchain.

## What Are Precompiles?

Precompiles are special smart contracts built directly into the blockchain at fixed addresses. They provide access to native blockchain features that would be impossible or impractical to implement in regular Solidity.

## Precompile Addresses

| Precompile | Address |
|------------|---------|
| Contract Deployer AllowList | `0x0200000000000000000000000000000000000000` |
| Native Minter | `0x0200000000000000000000000000000000000001` |
| Transaction AllowList | `0x0200000000000000000000000000000000000002` |
| Fee Manager | `0x0200000000000000000000000000000000000003` |
| Reward Manager | `0x0200000000000000000000000000000000000004` |
| Warp Messenger | `0x0200000000000000000000000000000000000005` |

---

## Fee Manager

**Address:** `0x0200000000000000000000000000000000000003`

### Purpose

Allows runtime updates to fee configuration without network upgrade or hard fork.

### Use Cases

- Adjust gas limits based on network load
- Modify base fee for different economic conditions
- Optimize fee parameters for user experience
- Respond to spam attacks by increasing fees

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

### Example Usage

```solidity
import {IFeeManager} from "./interfaces/IFeeManager.sol";

IFeeManager feeManager = IFeeManager(0x0200000000000000000000000000000000000003);

// Get current configuration
IFeeManager.FeeConfig memory config = feeManager.getFeeConfig();

// Update minimum base fee to 30 gwei
feeManager.setFeeConfig(
    config.gasLimit,
    config.targetBlockRate,
    30000000000, // 30 gwei
    config.targetGas,
    config.baseFeeChangeDenominator,
    config.minBlockGasCost,
    config.maxBlockGasCost,
    config.blockGasCostStep
);
```

### Management Script

```bash
# Show current fee configuration
npm run manage:fees -- show

# Update minimum base fee
npm run manage:fees -- update --minBaseFee 30

# Update gas limit
npm run manage:fees -- update --gasLimit 25000000
```

---

## Reward Manager

**Address:** `0x0200000000000000000000000000000000000004`

### Purpose

Controls where transaction fees go: burned, sent to a treasury, or distributed to validators.

### Fee Distribution Modes

1. **BURN** (Default): All fees are burned (deflationary)
2. **TREASURY**: All fees sent to a specific address
3. **VALIDATORS**: Validators collect fees via `feeRecipient`

### Functions

```solidity
function setRewardAddress(address addr) external;
function allowFeeRecipients() external;
function disableRewards() external;
function currentRewardAddress() external view returns (address);
function areFeeRecipientsAllowed() external view returns (bool);
```

### Example Usage

```solidity
import {IRewardManager} from "./interfaces/IRewardManager.sol";

IRewardManager rewardManager = IRewardManager(0x0200000000000000000000000000000000000004);

// Route all fees to treasury
rewardManager.setRewardAddress(treasuryAddress);

// Or allow validators to collect
rewardManager.allowFeeRecipients();

// Or return to burning
rewardManager.disableRewards();
```

### Management Script

```bash
# Show current reward configuration
npm run manage:rewards -- status

# Route fees to treasury
npm run manage:rewards -- set-address 0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1

# Allow validators to collect fees
npm run manage:rewards -- allow-validators

# Enable fee burning
npm run manage:rewards -- enable-burn
```

---

## Native Minter

**Address:** `0x0200000000000000000000000000000000000001`

### Purpose

Mint native FSH tokens on-chain. **EXTREMELY DANGEROUS** - inflates supply!

### ⚠️ Security Warning

This precompile should be used with **extreme caution**:
- Increases total token supply
- Can cause inflation and devalue tokens
- Should only be used for:
  - Emergency situations
  - Validator rewards (if implemented)
  - Specific tokenomics requirements

### Functions

```solidity
function mintNativeCoin(address addr, uint256 amount) external;
function readAllowList(address addr) external view returns (uint256 role);
function setAdmin(address addr) external;
function setEnabled(address addr) external;
function setNone(address addr) external;
```

### Example Usage

```solidity
import {INativeMinter} from "./interfaces/INativeMinter.sol";

INativeMinter minter = INativeMinter(0x0200000000000000000000000000000000000001);

// Check if address can mint
uint256 role = minter.readAllowList(msg.sender);
require(role == 1, "Not enabled to mint");

// Mint 1000 FSH to validator rewards contract
minter.mintNativeCoin(rewardsContract, 1000 ether);
```

### Management Script

```bash
# Check mint permissions
npm run manage:minter -- check 0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1

# Grant mint permission (admin only)
npm run manage:minter -- enable 0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1

# Mint tokens (enabled addresses only)
npm run manage:minter -- mint 0xRecipient 1000
```

---

## AllowList (Contract Deployer & Transaction)

**Addresses:**
- Contract Deployer: `0x0200000000000000000000000000000000000000`
- Transaction AllowList: `0x0200000000000000000000000000000000000002`

### Purpose

Create permissioned blockchains where only approved addresses can:
- Deploy smart contracts (Contract Deployer AllowList)
- Send transactions (Transaction AllowList)

### Roles

- **None (0)**: No permissions
- **Enabled (1)**: Can deploy contracts / send transactions
- **Admin (2)**: Full control, can manage all roles
- **Manager (3)**: Can manage Enabled role only

### Functions

```solidity
function setAdmin(address addr) external;
function setEnabled(address addr) external;
function setManager(address addr) external;
function setNone(address addr) external;
function readAllowList(address addr) external view returns (uint256 role);
```

### Example Usage

```solidity
import {IAllowList} from "./interfaces/IAllowList.sol";

IAllowList deployer = IAllowList(0x0200000000000000000000000000000000000000);

// Check if address can deploy contracts
uint256 role = deployer.readAllowList(developerAddress);

// Grant deploy permission
deployer.setEnabled(developerAddress);

// Revoke permission
deployer.setNone(developerAddress);
```

### Management Script

```bash
# Check address role
npm run manage:allowlist -- check --address 0x742d35... --type deployer

# Add enabled address
npm run manage:allowlist -- add --address 0x742d35... --type deployer

# Remove address
npm run manage:allowlist -- remove --address 0x742d35... --type deployer
```

### Fischchain Configuration

**Contract Deployer AllowList**: ❌ **DISABLED**
- Anyone can deploy contracts
- Supports permissionless innovation

**Transaction AllowList**: ❌ **DISABLED**
- Anyone can send transactions
- Fully permissionless at EVM layer

---

## Warp Messenger

**Address:** `0x0200000000000000000000000000000000000005`

### Purpose

Enable cross-subnet communication via Avalanche Warp Messaging (AWM).

### Use Cases

- Bridge assets between subnets
- Cross-chain oracle data
- Multi-subnet applications
- L1 ↔ C-Chain communication

### Functions

```solidity
function sendWarpMessage(bytes calldata payload) external returns (bytes32 messageID);
function getVerifiedWarpMessage(uint256 index) external view returns (WarpMessage memory);
function getVerifiedWarpBlockHash(uint256 index) external view returns (WarpBlockHash memory);
function getBlockchainID() external view returns (bytes32);
```

### Example: Cross-Subnet Bridge

```solidity
import {IWarpMessenger} from "./interfaces/IWarpMessenger.sol";

contract SimpleBridge {
    IWarpMessenger warp = IWarpMessenger(0x0200000000000000000000000000000000000005);
    
    function bridgeTokens(uint256 amount) external {
        // Lock tokens locally
        token.transferFrom(msg.sender, address(this), amount);
        
        // Send warp message
        bytes memory payload = abi.encode(msg.sender, amount);
        warp.sendWarpMessage(payload);
    }
    
    function receiveTokens() external {
        // Receive warp message
        IWarpMessenger.WarpMessage memory message = warp.getVerifiedWarpMessage(0);
        
        // Decode and process
        (address recipient, uint256 amount) = abi.decode(message.payload, (address, uint256));
        token.mint(recipient, amount);
    }
}
```

---

## Access Control Best Practices

### Admin Address Security

1. **Use Multisig**: Never use EOA as admin
   ```
   Gnosis Safe 3/5 or 5/9 multisig
   ```

2. **Hardware Wallets**: All signers should use hardware wallets

3. **Timelock**: Add timelock for critical changes
   ```
   Multisig → Timelock → Precompile
   ```

4. **Monitoring**: Alert on all admin transactions

### Role Management

1. **Principle of Least Privilege**
   - Only grant necessary roles
   - Use Manager role for delegation
   - Regularly audit enabled addresses

2. **Emergency Procedures**
   - Document who has admin access
   - Have emergency contact list
   - Practice incident response

3. **Key Rotation**
   - Rotate admin addresses periodically
   - Use timelock for rotation
   - Maintain backup signers

---

## Testing Precompiles Locally

### Setup Local Network

```bash
# Deploy subnet with precompiles enabled
make subnet-deploy-local

# Deploy helper contracts
npm run deploy:local
```

### Test Fee Manager

```typescript
const feeManager = await ethers.getContractAt(
  "IFeeManager",
  "0x0200000000000000000000000000000000000003"
);

const config = await feeManager.getFeeConfig();
console.log("Current gas limit:", config.gasLimit);
```

### Test Reward Manager

```typescript
const rewardManager = await ethers.getContractAt(
  "IRewardManager",
  "0x0200000000000000000000000000000000000004"
);

await rewardManager.setRewardAddress(treasuryAddress);
console.log("Reward address set");
```

---

## Related Documentation

- [Architecture Overview](./README.md)
- [Genesis Configuration](./genesis.md)
- [Deployment Guide](../operations/deployment.md)
- [Security Guide](../security/README.md)

