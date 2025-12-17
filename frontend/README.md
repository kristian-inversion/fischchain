# Fischchain Frontend

Web interface for interacting with Fischchain contracts and managing chain configuration.

## Setup

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open http://localhost:3000

## Features

**User Features**
- Wrap FSH to WFSH (ERC-20 compatible)
- Unwrap WFSH back to FSH
- Real-time balance display for both tokens
- Wallet connection via RainbowKit

### Admin Features
- **Fee Manager** - Adjust gas prices, block limits, and fee parameters
- **Reward Manager** - Route transaction fees to treasury, validators, or burn
- **Native Minter** - Mint FSH tokens and manage minting permissions

**Onboarding**
- Setup page with MetaMask configuration instructions
- WFSH token import guide

## Pages

## Tech Stack

- **Next.js 14** - React framework
- **Wagmi** - React hooks for Ethereum
- **RainbowKit** - Wallet connection UI
- **Viem** - TypeScript Ethereum library
- **TypeScript** - Type safety

## Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── page.tsx           # Wrap/unwrap interface
│   │   ├── layout.tsx         # Root layout
│   │   ├── providers.tsx      # Web3 providers
│   │   ├── globals.css        # Tailwind styles
│   │   ├── setup/             # Wallet setup instructions
│   │   └── admin/
│   │       ├── page.tsx       # Admin dashboard
│   │       ├── layout.tsx     # Admin navigation
│   │       ├── fee-manager/
│   │       ├── reward-manager/
│   │       └── native-minter/
│   ├── components/
│   │   ├── WrapFSH.tsx        # Wrap/unwrap component
│   │   └── ui/                # shadcn/ui components
│   └── lib/
│       ├── contracts.ts       # Contract addresses and ABIs
│       ├── precompiles.ts     # Precompile addresses and ABIs
│       └── wagmi.ts           # Network and wallet configuration
└── package.json
```

## Admin Usage

Navigate to `/admin` or click "Admin" in the nav to access management tools.

**Fee Manager** (`/admin/fee-manager`):
- View current gas configuration
- Adjust min base fee (gwei)
- Change gas limit per block
- Modify target block rate

**Reward Manager** (`/admin/reward-manager`):
- Check current fee routing mode
- Route fees to treasury/fee splitter
- Enable validator rewards
- Enable fee burning

**Native Minter** (`/admin/native-minter`):
- Check your minting permissions
- Mint FSH tokens to any address
- Grant/revoke minting roles
- View role hierarchy

Note: Admin functions require appropriate permissions on precompiles. Your connected wallet must have ADMIN or ENABLED roles.

Contract addresses are in `src/lib/contracts.ts`. Update after deploying contracts.
