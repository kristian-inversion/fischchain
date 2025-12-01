'use client'

import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function SetupPage() {
  const networkConfig = {
    networkName: 'Fischchain Local',
    rpcUrl: 'http://127.0.0.1:9654/ext/bc/2Um6nTASwKaGDL87vjUCpxKb833Gzh15k2CKbnvWefHuDiQCaX/rpc',
    chainId: '129001',
    currencySymbol: 'FSH',
  }

  const testAccount = {
    privateKey: '56289e99c94b6912bfc12adc093c9b51124f0dc54ac7a766b2bc5ccf558d8027',
    address: '0x8db97C7cEcE249c2b98bDC0226Cc4C2A57BF52FC',
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="border-b bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="text-lg font-semibold text-slate-900">
              Fischchain
            </Link>
            <Link href="/">
              <Button variant="ghost" size="sm">Back to App</Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-12">
          <h1 className="text-3xl font-semibold mb-3 text-slate-900">
            Wallet Setup
          </h1>
          <p className="text-slate-600">
            Configure MetaMask to connect to Fischchain
          </p>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Step 1: Add Fischchain Network</CardTitle>
              <CardDescription>
                Add the Fischchain network to MetaMask
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="grid grid-cols-[140px_1fr] gap-3 items-center">
                  <Label className="text-sm font-medium">Network Name</Label>
                  <Input readOnly value={networkConfig.networkName} className="font-mono text-sm" />
                </div>
                <div className="grid grid-cols-[140px_1fr] gap-3 items-center">
                  <Label className="text-sm font-medium">RPC URL</Label>
                  <Input readOnly value={networkConfig.rpcUrl} className="font-mono text-sm" />
                </div>
                <div className="grid grid-cols-[140px_1fr] gap-3 items-center">
                  <Label className="text-sm font-medium">Chain ID</Label>
                  <Input readOnly value={networkConfig.chainId} className="font-mono text-sm" />
                </div>
                <div className="grid grid-cols-[140px_1fr] gap-3 items-center">
                  <Label className="text-sm font-medium">Currency Symbol</Label>
                  <Input readOnly value={networkConfig.currencySymbol} className="font-mono text-sm" />
                </div>
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-slate-600 mb-3">
                  In MetaMask:
                </p>
                <ol className="text-sm text-slate-700 space-y-2 list-decimal list-inside">
                  <li>Click the network dropdown at the top</li>
                  <li>Select "Add network" → "Add a network manually"</li>
                  <li>Copy the values above into the form</li>
                  <li>Click "Save"</li>
                </ol>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Step 2: Import Test Account</CardTitle>
              <CardDescription>
                Import a pre-funded account for testing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Private Key</Label>
                  <Input readOnly value={testAccount.privateKey} className="font-mono text-sm" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Address</Label>
                  <Input readOnly value={testAccount.address} className="font-mono text-sm" />
                </div>
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-slate-600 mb-3">
                  In MetaMask:
                </p>
                <ol className="text-sm text-slate-700 space-y-2 list-decimal list-inside">
                  <li>Click your account icon (top right)</li>
                  <li>Select "Import Account"</li>
                  <li>Paste the private key above</li>
                  <li>Click "Import"</li>
                </ol>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-md">
                <p className="text-sm text-amber-900">
                  <strong>Warning:</strong> This account is for local testing only. Never use this private key on mainnet or with real funds.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Step 3: Import WFSH Token</CardTitle>
              <CardDescription>
                Add Wrapped FSH to your wallet
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">WFSH Contract Address</Label>
                <Input readOnly value="0x4Ac1d98D9cEF99EC6546dEd4Bd550b0b287aaD6D" className="font-mono text-sm" />
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-slate-600 mb-3">
                  In MetaMask:
                </p>
                <ol className="text-sm text-slate-700 space-y-2 list-decimal list-inside">
                  <li>Switch to the FischChain Local network</li>
                  <li>Scroll down and click "Import tokens"</li>
                  <li>Paste the contract address above</li>
                  <li>Token symbol (WFSH) and decimals (18) should auto-fill</li>
                  <li>Click "Import"</li>
                </ol>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-md">
                <p className="text-xs text-slate-700">
                  WFSH will show 0 balance until you wrap some FSH. Use the app's Wrap/Unwrap page to convert FSH to WFSH.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Step 4: Verify Connection</CardTitle>
              <CardDescription>
                Confirm your wallet is configured correctly
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ol className="text-sm text-slate-700 space-y-2 list-decimal list-inside">
                <li>Switch to the FischChain Local network in MetaMask</li>
                <li>Verify your account shows ~50 billion FSH</li>
                <li>Verify WFSH token appears in token list (0 balance initially)</li>
                <li>Return to the app and click "Connect Wallet"</li>
              </ol>

              <div className="pt-4">
                <Link href="/">
                  <Button className="w-full">
                    Continue to App
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Troubleshooting</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 text-sm">
                <div>
                  <p className="font-medium text-slate-900 mb-1">Balance shows 0 FSH</p>
                  <p className="text-slate-600">
                    Ensure your local subnet is running and the RPC URL is correct. Check that you imported the correct private key.
                  </p>
                </div>
                <div>
                  <p className="font-medium text-slate-900 mb-1">Cannot connect to network</p>
                  <p className="text-slate-600">
                    Verify your Avalanche subnet is running on port 9654. Run: avalanche blockchain describe fischchain
                  </p>
                </div>
                <div>
                  <p className="font-medium text-slate-900 mb-1">Wrong RPC URL</p>
                  <p className="text-slate-600">
                    The blockchain ID in the RPC URL may differ. Check your deployment output for the correct URL.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

