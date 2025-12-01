'use client'

import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import { http } from 'wagmi'
import { defineChain } from 'viem'

// Define FischChain Local network
export const fischChainLocal = defineChain({
  id: 129001,
  name: 'FischChain Local',
  nativeCurrency: {
    decimals: 18,
    name: 'FSH',
    symbol: 'FSH',
  },
  rpcUrls: {
    default: {
      http: ['http://127.0.0.1:9654/ext/bc/2Um6nTASwKaGDL87vjUCpxKb833Gzh15k2CKbnvWefHuDiQCaX/rpc'],
    },
  },
  blockExplorers: {
    default: { name: 'Explorer', url: '' },
  },
  testnet: true,
})

// Wagmi config
export const config = getDefaultConfig({
  appName: 'FischChain',
  projectId: 'YOUR_PROJECT_ID', // Get free ID from walletconnect.com
  chains: [fischChainLocal],
  transports: {
    [fischChainLocal.id]: http(),
  },
  ssr: false,
})

