'use client'

import { useState, useEffect } from 'react'
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { isAddress } from 'viem'
import { PRECOMPILE_ADDRESSES, REWARD_MANAGER_ABI } from '@/lib/precompiles'
import { CONTRACTS } from '@/lib/contracts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'

export default function RewardManagerPage() {
  const { address, isConnected } = useAccount()
  const [customAddress, setCustomAddress] = useState('')
  const [mounted, setMounted] = useState(false)

  const { writeContract, data: hash, isPending, error: writeError } = useWriteContract()
  const { isLoading: isConfirming, isSuccess, error: confirmError } = useWaitForTransactionReceipt({ hash })

  const { data: rewardAddress, refetch: refetchAddress } = useReadContract({
    address: PRECOMPILE_ADDRESSES.rewardManager,
    abi: REWARD_MANAGER_ABI,
    functionName: 'currentRewardAddress',
    query: {
      refetchInterval: isConfirming ? 500 : false,
    },
  })

  const { data: feeRecipientsAllowed, refetch: refetchRecipients } = useReadContract({
    address: PRECOMPILE_ADDRESSES.rewardManager,
    abi: REWARD_MANAGER_ABI,
    functionName: 'areFeeRecipientsAllowed',
    query: {
      refetchInterval: isConfirming ? 500 : false,
    },
  })

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (isSuccess) {
      console.log('Transaction successful! Refetching data...')
      
      // Refetch multiple times to ensure we get the updated state
      const refetchData = async () => {
        console.log('Refetching...')
        const addrResult = await refetchAddress()
        const recipResult = await refetchRecipients()
        console.log('Refetch complete - Address:', addrResult.data, 'Recipients:', recipResult.data)
      }
      
      // Immediate refetch
      refetchData()
      
      // Refetch again after 1 second
      setTimeout(refetchData, 1000)
      
      // And one more time after 2 seconds
      setTimeout(refetchData, 2000)
    }
  }, [isSuccess, refetchAddress, refetchRecipients])

  const getCurrentMode = (): 'burn' | 'treasury' | 'validators' => {
    console.log('getCurrentMode - rewardAddress:', rewardAddress)
    console.log('getCurrentMode - feeRecipientsAllowed:', feeRecipientsAllowed)
    
    const zeroAddress = '0x0000000000000000000000000000000000000000'
    const burnAddress = '0x0100000000000000000000000000000000000000'
    
    // Check if it's a real treasury address (not zero, not burn address)
    if (rewardAddress && 
        rewardAddress.toLowerCase() !== zeroAddress.toLowerCase() && 
        rewardAddress.toLowerCase() !== burnAddress.toLowerCase()) {
      console.log('Mode: TREASURY')
      return 'treasury'
    } else if (feeRecipientsAllowed) {
      console.log('Mode: VALIDATORS')
      return 'validators'
    } else {
      console.log('Mode: BURN')
      return 'burn'
    }
  }

  const handleSetBurnMode = () => {
    writeContract({
      address: PRECOMPILE_ADDRESSES.rewardManager,
      abi: REWARD_MANAGER_ABI,
      functionName: 'disableRewards',
    })
  }

  const handleSetTreasuryMode = (addr: string) => {
    if (!isAddress(addr)) {
      alert('Invalid address')
      return
    }

    console.log('Sending setRewardAddress transaction...')
    console.log('To:', PRECOMPILE_ADDRESSES.rewardManager)
    console.log('Address:', addr)
    console.log('From account:', address)
    
    writeContract({
      address: PRECOMPILE_ADDRESSES.rewardManager,
      abi: REWARD_MANAGER_ABI,
      functionName: 'setRewardAddress',
      args: [addr as `0x${string}`],
    })
  }

  const handleSetValidatorMode = () => {
    // First disable rewards (clears treasury), then enable validators
    writeContract({
      address: PRECOMPILE_ADDRESSES.rewardManager,
      abi: REWARD_MANAGER_ABI,
      functionName: 'disableRewards',
    })
    
    // Note: This only clears the treasury. User needs to call allowFeeRecipients separately
    // In a production app, you'd want to batch these or use a helper contract
  }

  const handleEnableValidators = () => {
    writeContract({
      address: PRECOMPILE_ADDRESSES.rewardManager,
      abi: REWARD_MANAGER_ABI,
      functionName: 'allowFeeRecipients',
    })
  }

  if (!mounted) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-semibold mb-2 text-slate-900">Reward Manager</h1>
          <p className="text-slate-600">Control where transaction fees are sent</p>
        </div>
      </div>
    )
  }

  if (!isConnected) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-semibold mb-2 text-slate-900">Reward Manager</h1>
          <p className="text-slate-600">Control where transaction fees are sent</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Connect your wallet to manage fee routing</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentMode = getCurrentMode()

  const handleManualRefresh = async () => {
    await refetchAddress()
    await refetchRecipients()
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-semibold mb-2 text-slate-900">Reward Manager</h1>
          <p className="text-slate-600">Control where transaction fees are sent</p>
        </div>
        <Button onClick={handleManualRefresh} variant="outline" size="sm">
          Refresh
        </Button>
      </div>

      <Card className="border-slate-300">
        <CardHeader>
          <CardTitle>Current Fee Routing Mode</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <Badge 
              variant={currentMode === 'burn' ? 'default' : 'outline'}
              className={currentMode === 'burn' ? 'bg-red-600' : ''}
            >
              {currentMode === 'burn' && '● '}BURN
            </Badge>
            <Badge 
              variant={currentMode === 'treasury' ? 'default' : 'outline'}
              className={currentMode === 'treasury' ? 'bg-blue-600' : ''}
            >
              {currentMode === 'treasury' && '● '}TREASURY
            </Badge>
            <Badge 
              variant={currentMode === 'validators' ? 'default' : 'outline'}
              className={currentMode === 'validators' ? 'bg-purple-600' : ''}
            >
              {currentMode === 'validators' && '● '}VALIDATORS
            </Badge>
          </div>
          {currentMode === 'treasury' && rewardAddress && (
            <div className="mt-4 p-3 bg-slate-50 rounded-md border">
              <p className="text-xs text-slate-600 mb-1">Routing to:</p>
              <code className="text-xs block break-all text-slate-800">{rewardAddress}</code>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Switch Fee Routing Mode</h2>
        <p className="text-sm text-slate-600">
          Only one mode can be active at a time. Switching modes will override the current configuration.
        </p>

        <div className="grid gap-4 md:grid-cols-3">
          {/* Burn Mode */}
          <Card className={currentMode === 'burn' ? 'border-red-600 border-2' : ''}>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                Burn Mode
                {currentMode === 'burn' && (
                  <Badge variant="default" className="bg-red-600 text-xs">Active</Badge>
                )}
              </CardTitle>
              <CardDescription>Deflationary tokenomics</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-slate-700">
                <p className="font-medium mb-2">What happens:</p>
                <ul className="space-y-1 text-xs">
                  <li>• All transaction fees are destroyed</li>
                  <li>• Reduces FSH supply over time</li>
                  <li>• Validators earn staking rewards only</li>
                  <li>• Treasury receives nothing</li>
                </ul>
              </div>
              <Button
                onClick={handleSetBurnMode}
                disabled={isPending || isConfirming || currentMode === 'burn'}
                variant={currentMode === 'burn' ? 'outline' : 'default'}
                className="w-full"
              >
                {currentMode === 'burn' ? 'Currently Active' : 'Switch to Burn'}
              </Button>
            </CardContent>
          </Card>

          {/* Treasury Mode */}
          <Card className={currentMode === 'treasury' ? 'border-blue-600 border-2' : ''}>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                Treasury Mode
                {currentMode === 'treasury' && (
                  <Badge variant="default" className="bg-blue-600 text-xs">Active</Badge>
                )}
              </CardTitle>
              <CardDescription>Route fees to specific address</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-slate-700">
                <p className="font-medium mb-2">What happens:</p>
                <ul className="space-y-1 text-xs">
                  <li>• All fees go to one address</li>
                  <li>• Can be treasury, fee splitter, etc.</li>
                  <li>• Validators receive nothing</li>
                  <li>• No burning occurs</li>
                </ul>
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Quick Select</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    onClick={() => handleSetTreasuryMode(CONTRACTS.treasury)}
                    disabled={isPending || isConfirming}
                    variant="outline"
                    size="sm"
                    className="text-xs"
                  >
                    Treasury
                  </Button>
                  <Button
                    onClick={() => handleSetTreasuryMode(CONTRACTS.feeSplitter)}
                    disabled={isPending || isConfirming}
                    variant="outline"
                    size="sm"
                    className="text-xs"
                  >
                    Fee Splitter
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="custom" className="text-xs">Custom Address</Label>
                <div className="flex gap-2">
                  <Input
                    id="custom"
                    type="text"
                    placeholder="0x..."
                    value={customAddress}
                    onChange={(e) => setCustomAddress(e.target.value)}
                    disabled={isPending || isConfirming}
                    className="text-xs"
                  />
                  <Button
                    onClick={() => handleSetTreasuryMode(customAddress)}
                    disabled={isPending || isConfirming || !customAddress}
                    size="sm"
                  >
                    Set
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Validator Mode */}
          <Card className={currentMode === 'validators' ? 'border-purple-600 border-2' : ''}>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                Validator Mode
                {currentMode === 'validators' && (
                  <Badge variant="default" className="bg-purple-600 text-xs">Active</Badge>
                )}
              </CardTitle>
              <CardDescription>Validators collect fees</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-slate-700">
                <p className="font-medium mb-2">What happens:</p>
                <ul className="space-y-1 text-xs">
                  <li>• Each validator collects fees from their blocks</li>
                  <li>• Validators specify a feeRecipient address</li>
                  <li>• Incentivizes validator participation</li>
                  <li>• Treasury receives nothing</li>
                  <li>• No burning occurs</li>
                </ul>
              </div>

              {currentMode !== 'validators' ? (
                <div className="space-y-2">
                  <Button
                    onClick={handleSetBurnMode}
                    disabled={isPending || isConfirming}
                    variant="outline"
                    className="w-full text-xs"
                    size="sm"
                  >
                    Step 1: Clear Treasury
                  </Button>
                  <Button
                    onClick={handleEnableValidators}
                    disabled={isPending || isConfirming || currentMode !== 'burn'}
                    className="w-full"
                  >
                    Step 2: Enable Validators
                  </Button>
                  <p className="text-xs text-slate-500">
                    Must clear treasury first, then enable validators
                  </p>
                </div>
              ) : (
                <Button
                  disabled
                  variant="outline"
                  className="w-full"
                >
                  Currently Active
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {(hash || writeError || confirmError) && (
        <Card className="border-slate-300">
          <CardContent className="pt-6">
            <div className="space-y-2">
              {hash && (
                <>
                  <p className="text-xs text-slate-600">Transaction Hash</p>
                  <code className="text-xs block break-all p-2 bg-slate-50 rounded border">
                    {hash}
                  </code>
                </>
              )}
              {isConfirming && (
                <p className="text-xs text-blue-600">Confirming transaction...</p>
              )}
              {isSuccess && (
                <p className="text-xs text-green-600">Transaction confirmed! Mode will update shortly.</p>
              )}
              {writeError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded">
                  <p className="text-xs text-red-900 font-semibold">Transaction Failed</p>
                  <p className="text-xs text-red-800 mt-1">{writeError.message}</p>
                </div>
              )}
              {confirmError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded">
                  <p className="text-xs text-red-900 font-semibold">Confirmation Failed</p>
                  <p className="text-xs text-red-800 mt-1">{confirmError.message}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="pt-6">
          <p className="text-xs text-amber-900">
            <strong>Note:</strong> Fee routing changes take effect immediately after transaction confirmation. 
            Switching modes will override any previous configuration.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
