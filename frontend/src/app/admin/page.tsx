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

  if (!isConnected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Admin Dashboard</CardTitle>
          <CardDescription>Connect your wallet to access admin controls</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold mb-2 text-slate-900">Admin Dashboard</h1>
        <p className="text-slate-600">
          Manage blockchain parameters and permissions
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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

      <Card>
        <CardHeader>
          <CardTitle>Connected Account</CardTitle>
          <CardDescription>
            Ensure this account has appropriate permissions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <code className="block p-3 bg-slate-50 rounded text-sm break-all border">
            {address}
          </code>
        </CardContent>
      </Card>
    </div>
  )
}
