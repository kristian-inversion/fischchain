# FischChain Frontend

Web interface for interacting with FischChain contracts.

## Setup

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open http://localhost:3000

## Features

### User Features
- **Wrap FSH** - Convert FSH into WFSH tokens
- **MetaMask Integration** - Connect wallet with RainbowKit
- **Real-time Balances** - See your WFSH balance update

### Admin Features
- **Fee Manager** - Adjust gas prices, block limits, and fee parameters
- **Reward Manager** - Route transaction fees to treasury, validators, or burn
- **Native Minter** - Mint FSH tokens and manage minting permissions

## How to Use

1. Make sure your local FischChain subnet is running
2. Start the dev server: `npm run dev`
3. Open http://localhost:3000
4. Click "Connect Wallet"
5. If prompted, add FischChain Local network to MetaMask
6. Enter an amount and click "Wrap FSH"
7. Confirm the transaction in MetaMask
8. Watch your WFSH balance increase!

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
│   ├── app/                    # Next.js pages
│   │   ├── page.tsx            # Home page (Wrap FSH)
│   │   ├── layout.tsx          # Root layout
│   │   ├── providers.tsx       # Web3 providers
│   │   ├── globals.css         # Global styles
│   │   └── admin/              # Admin pages
│   │       ├── layout.tsx      # Admin layout with nav
│   │       ├── page.tsx        # Admin dashboard
│   │       ├── fee-manager/    # Gas price controls
│   │       ├── reward-manager/ # Fee routing controls
│   │       └── native-minter/  # Minting controls
│   ├── components/             # React components
│   │   └── WrapFSH.tsx         # Wrap FSH component
│   └── lib/                    # Utilities
│       ├── contracts.ts        # Contract addresses & ABIs
│       ├── precompiles.ts      # Precompile addresses & ABIs
│       └── wagmi.ts            # Wagmi configuration
├── package.json
└── tsconfig.json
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

## Next Steps

- Add unwrap functionality to main page
- Add transaction history
- Add treasury/fee splitter controls
- Add validator manager controls
- Deploy to Vercel

