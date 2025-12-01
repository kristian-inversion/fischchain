'use client'

import { useState } from 'react'
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseEther, formatEther } from 'viem'
import { CONTRACTS, WFSH_ABI } from '@/lib/contracts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'

export function WrapFSH() {
  const { address } = useAccount()
  const [amount, setAmount] = useState('')

  const { data: wfshBalance, refetch: refetchBalance } = useReadContract({
    address: CONTRACTS.wrappedFSH,
    abi: WFSH_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
  })

  const { writeContract, data: hash, isPending } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash })

  if (isSuccess) {
    refetchBalance()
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

  if (!address) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Connect Wallet</CardTitle>
          <CardDescription>Connect your wallet to wrap FSH tokens</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Wrap FSH to WFSH</CardTitle>
        <CardDescription>
          Convert native FSH to WFSH ERC20 tokens at a 1:1 ratio
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <div className="flex justify-between items-center py-3 px-4 bg-slate-50 rounded-md border">
          <span className="text-sm text-slate-600">Current WFSH Balance</span>
          <span className="text-lg font-medium">
            {wfshBalance ? formatEther(wfshBalance) : '0'}
          </span>
        </div>

        <div className="space-y-2">
          <Label htmlFor="amount">Amount (FSH)</Label>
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
          onClick={handleWrap}
          disabled={isPending || isConfirming || !amount}
          className="w-full"
        >
          {isPending ? 'Confirm in Wallet' : isConfirming ? 'Processing' : 'Wrap'}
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
