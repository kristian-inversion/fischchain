# Scripts

## Deployment

### deploy-all.ts

Deploys all contracts to specified network. Saves addresses to `deployments/` directory with timestamp.

```bash
hardhat run scripts/deployment/deploy-all.ts --network <network>
```

Deploys:
- WrappedFSH
- FeeManagerHelper
- RewardManagerHelper
- Treasury (100 FSH daily limit)
- FeeSplitter (3 payees: deployer 60%, two other addresses 30% and 10%)
- TimelockController (2 day delay, deployer as proposer/executor)

Output: `deployments/<network>-<timestamp>.json`

## Management

All management scripts use commander.js for CLI arguments. Run with `--help` to see available commands.

### fee-manager.ts

Manages blockchain gas fee configuration via FeeManager precompile at `0x0200000000000000000000000000000000000003`.

Commands:
- `view` - Display current fee configuration
- `update` - Modify fee parameters

Update parameters:
- `--min-base-fee <gwei>` - Minimum base fee
- `--gas-limit <number>` - Gas limit per block
- `--target-gas <number>` - Target gas per block
- `--target-block-rate <seconds>` - Seconds between blocks
- `--base-fee-change-denominator <number>` - Fee adjustment rate
- `--min-block-gas-cost <number>` - Minimum block gas cost
- `--max-block-gas-cost <number>` - Maximum block gas cost
- `--block-gas-cost-step <number>` - Block gas cost step

Example:
```bash
hardhat run scripts/management/fee-manager.ts --network local -- view
hardhat run scripts/management/fee-manager.ts --network local -- update --min-base-fee 0.5 --gas-limit 25000000
```

### reward-manager.ts

Controls transaction fee routing via RewardManager precompile at `0x0200000000000000000000000000000000000004`.

Commands:
- `status` - Show current reward configuration
- `set-address <address>` - Route fees to specific address
- `enable-validators` - Allow validators to collect fees
- `disable` - Disable rewards (fees burned)

Example:
```bash
hardhat run scripts/management/reward-manager.ts --network local -- status
hardhat run scripts/management/reward-manager.ts --network local -- set-address 0x...
hardhat run scripts/management/reward-manager.ts --network local -- enable-validators
```

### native-minter.ts

Mint native FSH tokens via NativeMinter precompile at `0x0200000000000000000000000000000000000001`.

Commands:
- `status` - Show your minting permissions
- `mint <address> <amount>` - Mint FSH tokens (amount in FSH, not wei)
- `set-role <address> <role>` - Grant/revoke minting permissions
- `check-role <address>` - Check minting permissions for address

Roles: `admin`, `manager`, `enabled`, `none`

Role hierarchy:
- ADMIN (3): Mint + grant/revoke all roles
- MANAGER (2): Mint + grant/revoke ENABLED role
- ENABLED (1): Mint only
- NONE (0): No permissions

Example:
```bash
hardhat run scripts/management/native-minter.ts --network local -- status
hardhat run scripts/management/native-minter.ts --network local -- mint 0x... 1000
hardhat run scripts/management/native-minter.ts --network local -- set-role 0x... admin
hardhat run scripts/management/native-minter.ts --network local -- check-role 0x...
```

### allowlist-manager.ts

Manage AllowList permissions across all precompiles.

Commands:
- `check <address> -p <precompile>` - Check role on precompile
- `set <address> <role> -p <precompile>` - Set role on precompile
- `list -p <precompile>` - Show role information for precompile
- `batch-set <addresses...> <role> -p <precompile>` - Set role for multiple addresses

Available precompiles:
- `contract-deployer-allowlist`
- `native-minter`
- `tx-allowlist`
- `fee-manager`
- `reward-manager`

Roles: `admin`, `manager`, `enabled`, `none`

Example:
```bash
hardhat run scripts/management/allowlist-manager.ts --network local -- check 0x... -p fee-manager
hardhat run scripts/management/allowlist-manager.ts --network local -- set 0x... admin -p native-minter
hardhat run scripts/management/allowlist-manager.ts --network local -- batch-set 0x... 0x... enabled -p fee-manager
```

### validator-manager.ts

Manage PoA Validator Manager precompile at `0x0feedc0de0000000000000000000000000000000`.

Commands:
- `list` - Show validator information
- `check-role <address>` - Check validator manager role
- `set-role <address> <role>` - Set validator manager role
- `info` - Display validator manager information

Roles: `admin`, `manager`, `enabled`, `none`

Note: Most validator operations should be performed via Avalanche CLI (`avalanche blockchain addValidator`) or Core Wallet. This script handles permission management only.

Example:
```bash
hardhat run scripts/management/validator-manager.ts --network local -- list
hardhat run scripts/management/validator-manager.ts --network local -- check-role 0x...
hardhat run scripts/management/validator-manager.ts --network local -- set-role 0x... admin
```

## Network Configuration

All scripts accept `--network` flag. Available networks defined in `hardhat.config.ts`:
- `localhost` - Hardhat node (port 8545)
- `local` - Local Avalanche subnet (port 9650)
- `fuji` - Avalanche testnet
- `mainnet` - Avalanche mainnet

Requires `PRIVATE_KEY` in `.env` for non-localhost networks.

