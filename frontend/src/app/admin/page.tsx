'use client'

import Link from 'next/link'
import { useAccount } from 'wagmi'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const modules = [
  {
    href: '/admin/fee-manager',
    title: 'Fee Manager',
    description: 'Control gas prices and block parameters',
  },
  {
    href: '/admin/reward-manager',
    title: 'Reward Manager',
    description: 'Configure transaction fee routing',
  },
  {
    href: '/admin/native-minter',
    title: 'Native Minter',
    description: 'Mint tokens and manage permissions',
  },
]

export default function AdminDashboard() {
  const { address, isConnected } = useAccount()

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold mb-2 text-slate-900">Admin Dashboard</h1>
        <p className="text-slate-600">
          Precompile management for Fischchain
        </p>
      </div>

      {isConnected && (
        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle>Connected Account</CardTitle>
          </CardHeader>
          <CardContent>
            <code className="block p-3 bg-slate-50 rounded text-sm break-all border">
              {address}
            </code>
            <p className="text-xs text-slate-600 mt-2">
              Ensure this address has Admin role for the precompile you want to manage
            </p>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {modules.map((module) => (
          <Link key={module.href} href={module.href}>
            <Card className="h-full transition-all hover:shadow-md hover:border-slate-300 cursor-pointer">
              <CardHeader>
                <CardTitle className="text-lg">{module.title}</CardTitle>
                <CardDescription>{module.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-900">Precompile Overview</h2>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Fee Manager</CardTitle>
            <CardDescription>Address: 0x0200000000000000000000000000000000000003</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <h4 className="text-sm font-medium mb-2">Purpose</h4>
              <p className="text-sm text-slate-700">
                Runtime configuration of gas prices and block parameters without requiring network upgrades.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-2">Parameters</h4>
              <ul className="text-sm text-slate-700 space-y-1">
                <li><strong>gasLimit:</strong> Maximum gas per block (default: 20M)</li>
                <li><strong>targetBlockRate:</strong> Target block time in seconds (default: 2)</li>
                <li><strong>minBaseFee:</strong> Minimum base fee in wei (default: 25 gwei)</li>
                <li><strong>targetGas:</strong> Target gas usage per block (default: 10M)</li>
                <li><strong>baseFeeChangeDenominator:</strong> Rate of base fee adjustment (default: 48)</li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-2">How to Change</h4>
              <p className="text-sm text-slate-700">
                Call <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">setFeeConfig()</code> with all parameters. 
                Only Admin addresses can modify. Changes take effect immediately.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Reward Manager</CardTitle>
            <CardDescription>Address: 0x0200000000000000000000000000000000000004</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <h4 className="text-sm font-medium mb-2">Purpose</h4>
              <p className="text-sm text-slate-700">
                Controls where transaction fees are routed: burned, sent to treasury, or collected by validators.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-2">Modes</h4>
              <ul className="text-sm text-slate-700 space-y-1">
                <li><strong>Burn Mode:</strong> All fees are burned (deflationary)</li>
                <li><strong>Treasury Mode:</strong> All fees sent to a specific address</li>
                <li><strong>Validator Mode:</strong> Validators collect fees via feeRecipient field</li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-2">How to Change</h4>
              <p className="text-sm text-slate-700">
                <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">setRewardAddress(address)</code> to enable treasury mode. 
                <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">allowFeeRecipients()</code> to enable validator mode.
                <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">disableRewards()</code> to return to burn mode.
                Only Admin addresses can modify.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Native Minter</CardTitle>
            <CardDescription>Address: 0x0200000000000000000000000000000000000001</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <h4 className="text-sm font-medium mb-2">Purpose</h4>
              <p className="text-sm text-slate-700">
                Mint native FSH tokens on-chain. <strong>Use with extreme caution</strong> - inflates total supply.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-2">Functions</h4>
              <ul className="text-sm text-slate-700 space-y-1">
                <li><strong>mintNativeCoin(address, amount):</strong> Mint FSH to an address</li>
                <li><strong>setEnabled(address):</strong> Grant mint permission</li>
                <li><strong>setNone(address):</strong> Revoke mint permission</li>
                <li><strong>readAllowList(address):</strong> Check permission level</li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-2">How to Change</h4>
              <p className="text-sm text-slate-700">
                Admin addresses can grant/revoke Enabled role via <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">setEnabled()</code> and <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">setNone()</code>.
                Only Enabled addresses can mint tokens via <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">mintNativeCoin()</code>.
              </p>
            </div>
            <div className="p-3 bg-amber-50 border border-amber-200 rounded">
              <p className="text-xs text-amber-900">
                <strong>Security Warning:</strong> Minting increases total supply and can devalue existing tokens. 
                Should only be used for emergencies, validator rewards, or specific tokenomics requirements.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="text-base">Access Control</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <h4 className="text-sm font-medium mb-2">Role Hierarchy</h4>
            <ul className="text-sm text-slate-700 space-y-1">
              <li><strong>Admin (2):</strong> Full control, can set any role</li>
              <li><strong>Manager (3):</strong> Can manage Enabled addresses only</li>
              <li><strong>Enabled (1):</strong> Can use precompile features, cannot modify roles</li>
              <li><strong>None (0):</strong> No permissions</li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-medium mb-2">Configuration</h4>
            <p className="text-sm text-slate-700">
              Admin addresses are set in the genesis file and can be changed via precompile calls. 
              For production, admin addresses should be multisig contracts with timelock controls.
            </p>
          </div>
        </CardContent>
      </Card>

      {!isConnected && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="pt-6">
            <p className="text-sm text-amber-900">
              Connect your wallet to interact with precompile management tools.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
