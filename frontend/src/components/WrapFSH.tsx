'use client'

import { useState } from 'react'
import { useAccount, useBalance, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseEther, formatEther } from 'viem'
import { CONTRACTS, WFSH_ABI } from '@/lib/contracts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'

export function WrapFSH() {
  const { address } = useAccount()
  const [amount, setAmount] = useState('')
  const [mode, setMode] = useState<'wrap' | 'unwrap'>('wrap')

  const { data: fshBalance, refetch: refetchFshBalance } = useBalance({ address })

  const { data: wfshBalance, refetch: refetchWfshBalance } = useReadContract({
    address: CONTRACTS.wrappedFSH,
    abi: WFSH_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
  })

  const { writeContract, data: hash, isPending, reset } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash })

  if (isSuccess) {
    refetchFshBalance()
    refetchWfshBalance()
  }

  const handleWrap = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount')
      return
    }

    try {
      writeContract({
        address: CONTRACTS.wrappedFSH,
        abi: WFSH_ABI,
        functionName: 'deposit',
        value: parseEther(amount),
      })
    } catch (error) {
      console.error('Error wrapping FSH:', error)
    }
  }

  const handleUnwrap = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount')
      return
    }

    try {
      writeContract({
        address: CONTRACTS.wrappedFSH,
        abi: WFSH_ABI,
        functionName: 'withdraw',
        args: [parseEther(amount)],
      })
    } catch (error) {
      console.error('Error unwrapping WFSH:', error)
    }
  }

  const handleModeChange = (newMode: 'wrap' | 'unwrap') => {
    setMode(newMode)
    setAmount('')
    reset()
  }

  if (!address) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Connect Wallet</CardTitle>
          <CardDescription>Connect your wallet to wrap or unwrap FSH tokens</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Wrap / Unwrap FSH</CardTitle>
        <CardDescription>
          Convert between native FSH and WFSH ERC20 tokens at a 1:1 ratio
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <div className="flex gap-2">
          <Button
            onClick={() => handleModeChange('wrap')}
            variant={mode === 'wrap' ? 'default' : 'outline'}
            className="flex-1"
          >
            Wrap
          </Button>
          <Button
            onClick={() => handleModeChange('unwrap')}
            variant={mode === 'unwrap' ? 'default' : 'outline'}
            className="flex-1"
          >
            Unwrap
          </Button>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-center py-3 px-4 bg-slate-50 rounded-md border">
            <span className="text-sm text-slate-600">FSH Balance</span>
            <span className="text-lg font-medium">
              {fshBalance ? formatEther(fshBalance.value) : '0'}
            </span>
          </div>
          <div className="flex justify-between items-center py-3 px-4 bg-slate-50 rounded-md border">
            <span className="text-sm text-slate-600">WFSH Balance</span>
            <span className="text-lg font-medium">
              {wfshBalance ? formatEther(wfshBalance) : '0'}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="amount">
            Amount ({mode === 'wrap' ? 'FSH' : 'WFSH'})
          </Label>
          <Input
            id="amount"
            type="number"
            placeholder="0.0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={isPending || isConfirming}
          />
        </div>

        <Button
          onClick={mode === 'wrap' ? handleWrap : handleUnwrap}
          disabled={isPending || isConfirming || !amount}
          className="w-full"
        >
          {isPending ? 'Confirm in Wallet' : isConfirming ? 'Processing' : mode === 'wrap' ? 'Wrap' : 'Unwrap'}
        </Button>

        {hash && (
          <div className="p-3 bg-slate-50 rounded-md border space-y-1">
            <p className="text-xs text-slate-600">Transaction Hash</p>
            <code className="text-xs block break-all text-slate-800">{hash}</code>
            {isSuccess && (
              <p className="text-xs text-green-700 mt-2">Transaction confirmed</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
