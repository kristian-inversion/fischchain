'use client'

import { useState } from 'react'
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { isAddress } from 'viem'
import { PRECOMPILE_ADDRESSES, REWARD_MANAGER_ABI } from '@/lib/precompiles'
import { CONTRACTS } from '@/lib/contracts'

export default function RewardManagerPage() {
  const { address, isConnected } = useAccount()
  const [customAddress, setCustomAddress] = useState('')

  const { data: rewardAddress, refetch: refetchAddress } = useReadContract({
    address: PRECOMPILE_ADDRESSES.rewardManager,
    abi: REWARD_MANAGER_ABI,
    functionName: 'currentRewardAddress',
  })

  const { data: feeRecipientsAllowed, refetch: refetchRecipients } = useReadContract({
    address: PRECOMPILE_ADDRESSES.rewardManager,
    abi: REWARD_MANAGER_ABI,
    functionName: 'areFeeRecipientsAllowed',
  })

  const { writeContract, data: hash, isPending } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash })

  if (isSuccess) {
    refetchAddress()
    refetchRecipients()
  }

  const getCurrentMode = () => {
    if (rewardAddress && rewardAddress !== '0x0000000000000000000000000000000000000000') {
      return 'TREASURY'
    } else if (feeRecipientsAllowed) {
      return 'VALIDATORS'
    } else {
      return 'BURN'
    }
  }

  const handleSetAddress = (addr: string) => {
    if (!isAddress(addr)) {
      alert('Invalid address')
      return
    }

    writeContract({
      address: PRECOMPILE_ADDRESSES.rewardManager,
      abi: REWARD_MANAGER_ABI,
      functionName: 'setRewardAddress',
      args: [addr as `0x${string}`],
    })
  }

  const handleEnableValidators = () => {
    writeContract({
      address: PRECOMPILE_ADDRESSES.rewardManager,
      abi: REWARD_MANAGER_ABI,
      functionName: 'allowFeeRecipients',
    })
  }

  const handleDisableRewards = () => {
    writeContract({
      address: PRECOMPILE_ADDRESSES.rewardManager,
      abi: REWARD_MANAGER_ABI,
      functionName: 'disableRewards',
    })
  }

  if (!isConnected) {
    return <div className="admin-card"><p>Connect wallet to manage reward routing</p></div>
  }

  const mode = getCurrentMode()

  return (
    <div>
      <h1>Reward Manager</h1>
      <p className="subtitle">Control where transaction fees are sent</p>

      <div className="admin-section">
        <h2>Current Mode</h2>
        <div className="mode-display">
          <div className={`mode-badge ${mode.toLowerCase()}`}>{mode}</div>
          <div className="mode-description">
            {mode === 'TREASURY' && (
              <>
                <p><strong>Treasury Mode:</strong> All transaction fees are sent to a specific address</p>
                <p className="mode-address">Current address: {rewardAddress}</p>
              </>
            )}
            {mode === 'VALIDATORS' && (
              <>
                <p><strong>Validator Mode:</strong> Validators collect transaction fees</p>
                <p className="mode-detail">Incentivizes validator participation and network security</p>
              </>
            )}
            {mode === 'BURN' && (
              <>
                <p><strong>Burn Mode:</strong> All transaction fees are destroyed</p>
                <p className="mode-detail">Deflationary tokenomics, reduces FSH supply over time</p>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="admin-section">
        <h2>Change Fee Routing</h2>

        <div className="routing-options">
          <div className="routing-option">
            <h3>Route to Treasury</h3>
            <p>Send all fees to a specific address (treasury, fee splitter, etc.)</p>
            
            <div className="preset-buttons">
              <button
                onClick={() => handleSetAddress(CONTRACTS.wrappedFSH)}
                disabled={isPending || isConfirming}
                className="secondary-btn"
              >
                Treasury Contract
              </button>
              <button
                onClick={() => handleSetAddress(CONTRACTS.wrappedFSH)}
                disabled={isPending || isConfirming}
                className="secondary-btn"
              >
                Fee Splitter
              </button>
            </div>

            <div className="input-group">
              <label>Custom Address</label>
              <div className="input-with-button">
                <input
                  type="text"
                  placeholder="0x..."
                  value={customAddress}
                  onChange={(e) => setCustomAddress(e.target.value)}
                  disabled={isPending || isConfirming}
                />
                <button
                  onClick={() => handleSetAddress(customAddress)}
                  disabled={isPending || isConfirming || !customAddress}
                  className="primary-btn"
                >
                  Set
                </button>
              </div>
            </div>
          </div>

          <div className="routing-option">
            <h3>Enable Validator Rewards</h3>
            <p>Let validators collect fees directly for block production</p>
            <button
              onClick={handleEnableValidators}
              disabled={isPending || isConfirming}
              className="primary-btn"
            >
              Enable Validators
            </button>
          </div>

          <div className="routing-option">
            <h3>Burn Fees</h3>
            <p>Destroy all transaction fees (deflationary)</p>
            <button
              onClick={handleDisableRewards}
              disabled={isPending || isConfirming}
              className="danger-btn"
            >
              Enable Burn Mode
            </button>
          </div>
        </div>

        {hash && (
          <div className="tx-status">
            <p>Transaction: {hash}</p>
            {isSuccess && <p className="success">Fee routing updated successfully</p>}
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
        .mode-display {
          display: flex;
          align-items: flex-start;
          gap: 1.5rem;
        }
        .mode-badge {
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          font-weight: 700;
          font-size: 1.1rem;
          white-space: nowrap;
        }
        .mode-badge.treasury {
          background: #e3f2fd;
          color: #1976d2;
        }
        .mode-badge.validators {
          background: #f3e5f5;
          color: #7b1fa2;
        }
        .mode-badge.burn {
          background: #ffebee;
          color: #c62828;
        }
        .mode-description {
          flex: 1;
        }
        .mode-description p {
          margin-bottom: 0.5rem;
          color: #666;
        }
        .mode-address {
          font-family: monospace;
          font-size: 0.9rem;
          word-break: break-all;
          color: #999;
        }
        .mode-detail {
          font-size: 0.9rem;
          color: #999;
        }
        .routing-options {
          display: grid;
          gap: 2rem;
        }
        .routing-option {
          padding: 1.5rem;
          border: 2px solid #e0e0e0;
          border-radius: 12px;
        }
        .routing-option h3 {
          font-size: 1.2rem;
          margin-bottom: 0.5rem;
          color: #333;
        }
        .routing-option p {
          color: #666;
          margin-bottom: 1rem;
        }
        .preset-buttons {
          display: flex;
          gap: 1rem;
          margin-bottom: 1rem;
        }
        .input-group {
          margin-top: 1rem;
        }
        .input-group label {
          display: block;
          font-weight: 600;
          margin-bottom: 0.5rem;
          color: #333;
        }
        .input-with-button {
          display: flex;
          gap: 0.5rem;
        }
        .input-with-button input {
          flex: 1;
          padding: 0.75rem;
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          font-size: 0.9rem;
        }
        .input-with-button input:focus {
          outline: none;
          border-color: #667eea;
        }
        .primary-btn, .secondary-btn, .danger-btn {
          padding: 0.75rem 1.5rem;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .primary-btn {
          background: #667eea;
          color: white;
        }
        .primary-btn:hover:not(:disabled) {
          background: #764ba2;
        }
        .secondary-btn {
          background: #f0f0f0;
          color: #333;
        }
        .secondary-btn:hover:not(:disabled) {
          background: #e0e0e0;
        }
        .danger-btn {
          background: #dc3545;
          color: white;
        }
        .danger-btn:hover:not(:disabled) {
          background: #c82333;
        }
        .primary-btn:disabled, .secondary-btn:disabled, .danger-btn:disabled {
          opacity: 0.5;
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

