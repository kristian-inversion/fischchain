'use client'

import Link from 'next/link'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { WrapFSH } from '@/components/WrapFSH'
import { Button } from '@/components/ui/button'

export default function Home() {
  return (
    <div className="min-h-screen">
      <nav className="border-b bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-8">
              <Link href="/" className="text-lg font-semibold text-slate-900">
                FischChain
              </Link>
              <div className="flex gap-2">
                <Link href="/setup">
                  <Button variant="ghost" size="sm">Setup</Button>
                </Link>
                <Link href="/admin">
                  <Button variant="ghost" size="sm">Admin</Button>
                </Link>
              </div>
            </div>
            <ConnectButton />
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-12">
          <h1 className="text-3xl font-semibold mb-3 text-slate-900">
            Wrap FSH
          </h1>
          <p className="text-slate-600">
            Convert native FSH to WFSH ERC20 tokens
          </p>
        </div>

        <WrapFSH />
      </main>
    </div>
  )
}
