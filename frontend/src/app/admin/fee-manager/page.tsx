'use client'

import { useState } from 'react'
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { formatUnits, parseUnits } from 'viem'
import { PRECOMPILE_ADDRESSES, FEE_MANAGER_ABI } from '@/lib/precompiles'

export default function FeeManagerPage() {
  const { address, isConnected } = useAccount()
  const [minBaseFee, setMinBaseFee] = useState('')
  const [gasLimit, setGasLimit] = useState('')
  const [targetBlockRate, setTargetBlockRate] = useState('')

  const { data: feeConfig, refetch } = useReadContract({
    address: PRECOMPILE_ADDRESSES.feeManager,
    abi: FEE_MANAGER_ABI,
    functionName: 'getFeeConfig',
  })

  const { writeContract, data: hash, isPending } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash })

  if (isSuccess) {
    refetch()
  }

  const handleUpdate = () => {
    if (!feeConfig) return

    const newConfig = {
      gasLimit: gasLimit ? BigInt(gasLimit) : feeConfig.gasLimit,
      targetBlockRate: targetBlockRate ? BigInt(targetBlockRate) : feeConfig.targetBlockRate,
      minBaseFee: minBaseFee ? parseUnits(minBaseFee, 9) : feeConfig.minBaseFee,
      targetGas: feeConfig.targetGas,
      baseFeeChangeDenominator: feeConfig.baseFeeChangeDenominator,
      minBlockGasCost: feeConfig.minBlockGasCost,
      maxBlockGasCost: feeConfig.maxBlockGasCost,
      blockGasCostStep: feeConfig.blockGasCostStep,
    }

    writeContract({
      address: PRECOMPILE_ADDRESSES.feeManager,
      abi: FEE_MANAGER_ABI,
      functionName: 'setFeeConfig',
      args: [
        newConfig.gasLimit,
        newConfig.targetBlockRate,
        newConfig.minBaseFee,
        newConfig.targetGas,
        newConfig.baseFeeChangeDenominator,
        newConfig.minBlockGasCost,
        newConfig.maxBlockGasCost,
        newConfig.blockGasCostStep,
      ],
    })
  }

  if (!isConnected) {
    return <div className="admin-card"><p>Connect wallet to manage fees</p></div>
  }

  return (
    <div>
      <h1>Fee Manager</h1>
      <p className="subtitle">Control blockchain gas prices and block parameters</p>

      <div className="admin-section">
        <h2>Current Configuration</h2>
        {feeConfig ? (
          <div className="config-grid">
            <div className="config-item">
              <label>Gas Limit</label>
              <div className="value">{feeConfig.gasLimit.toString()}</div>
            </div>
            <div className="config-item">
              <label>Min Base Fee</label>
              <div className="value">{formatUnits(feeConfig.minBaseFee, 9)} gwei</div>
            </div>
            <div className="config-item">
              <label>Target Block Rate</label>
              <div className="value">{feeConfig.targetBlockRate.toString()}s</div>
            </div>
            <div className="config-item">
              <label>Target Gas</label>
              <div className="value">{feeConfig.targetGas.toString()}</div>
            </div>
            <div className="config-item">
              <label>Base Fee Denominator</label>
              <div className="value">{feeConfig.baseFeeChangeDenominator.toString()}</div>
            </div>
          </div>
        ) : (
          <p>Loading...</p>
        )}
      </div>

      <div className="admin-section">
        <h2>Update Configuration</h2>
        <p className="helper-text">Leave fields empty to keep current values</p>

        <div className="form-grid">
          <div className="input-group">
            <label>Min Base Fee (gwei)</label>
            <input
              type="number"
              step="0.1"
              placeholder={feeConfig ? formatUnits(feeConfig.minBaseFee, 9) : ''}
              value={minBaseFee}
              onChange={(e) => setMinBaseFee(e.target.value)}
              disabled={isPending || isConfirming}
            />
            <span className="input-hint">Minimum gas price users must pay</span>
          </div>

          <div className="input-group">
            <label>Gas Limit</label>
            <input
              type="number"
              placeholder={feeConfig ? feeConfig.gasLimit.toString() : ''}
              value={gasLimit}
              onChange={(e) => setGasLimit(e.target.value)}
              disabled={isPending || isConfirming}
            />
            <span className="input-hint">Maximum gas per block</span>
          </div>

          <div className="input-group">
            <label>Target Block Rate (seconds)</label>
            <input
              type="number"
              placeholder={feeConfig ? feeConfig.targetBlockRate.toString() : ''}
              value={targetBlockRate}
              onChange={(e) => setTargetBlockRate(e.target.value)}
              disabled={isPending || isConfirming}
            />
            <span className="input-hint">Time between blocks</span>
          </div>
        </div>

        <button
          onClick={handleUpdate}
          disabled={isPending || isConfirming || !feeConfig}
          className="primary-btn"
        >
          {isPending ? 'Confirm in Wallet...' : isConfirming ? 'Updating...' : 'Update Fee Config'}
        </button>

        {hash && (
          <div className="tx-status">
            <p>Transaction: {hash}</p>
            {isSuccess && <p className="success">Configuration updated successfully</p>}
          </div>
        )}
      </div>

      <style jsx>{`
        h1 {
          font-size: 2.5rem;
          margin-bottom: 0.5rem;
        }
        .subtitle {
          color: #666;
          margin-bottom: 2rem;
        }
        .admin-section {
          background: white;
          border-radius: 12px;
          padding: 2rem;
          margin-bottom: 2rem;
        }
        .admin-section h2 {
          font-size: 1.5rem;
          margin-bottom: 1.5rem;
          color: #333;
        }
        .helper-text {
          color: #999;
          font-size: 0.9rem;
          margin-bottom: 1.5rem;
        }
        .config-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
        }
        .config-item {
          background: #f8f9fa;
          padding: 1rem;
          border-radius: 8px;
        }
        .config-item label {
          display: block;
          font-size: 0.85rem;
          color: #666;
          margin-bottom: 0.5rem;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .config-item .value {
          font-size: 1.3rem;
          font-weight: 600;
          color: #333;
        }
        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }
        .input-group {
          display: flex;
          flex-direction: column;
        }
        .input-group label {
          font-weight: 600;
          margin-bottom: 0.5rem;
          color: #333;
        }
        .input-group input {
          padding: 0.75rem;
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          font-size: 1rem;
          transition: border-color 0.2s;
        }
        .input-group input:focus {
          outline: none;
          border-color: #667eea;
        }
        .input-group input:disabled {
          background: #f5f5f5;
          cursor: not-allowed;
        }
        .input-hint {
          font-size: 0.85rem;
          color: #999;
          margin-top: 0.5rem;
        }
        .primary-btn {
          padding: 1rem 2rem;
          background: #667eea;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .primary-btn:hover:not(:disabled) {
          background: #764ba2;
        }
        .primary-btn:disabled {
          background: #ccc;
          cursor: not-allowed;
        }
        .tx-status {
          margin-top: 1.5rem;
          padding: 1rem;
          background: #f0f0f0;
          border-radius: 8px;
          font-size: 0.9rem;
          word-break: break-all;
        }
        .success {
          color: #28a745;
          font-weight: 600;
          margin-top: 0.5rem;
        }
      `}</style>
    </div>
  )
}

