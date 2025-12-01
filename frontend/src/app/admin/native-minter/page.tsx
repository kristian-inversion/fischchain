'use client'

import { useState } from 'react'
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseEther, isAddress } from 'viem'
import { PRECOMPILE_ADDRESSES, NATIVE_MINTER_ABI, getRoleName } from '@/lib/precompiles'

export default function NativeMinterPage() {
  const { address, isConnected } = useAccount()
  const [mintTo, setMintTo] = useState('')
  const [mintAmount, setMintAmount] = useState('')
  const [checkAddress, setCheckAddress] = useState('')
  const [roleAddress, setRoleAddress] = useState('')
  const [selectedRole, setSelectedRole] = useState<'admin' | 'enabled' | 'none'>('enabled')

  const { data: myRole, refetch: refetchMyRole } = useReadContract({
    address: PRECOMPILE_ADDRESSES.nativeMinter,
    abi: NATIVE_MINTER_ABI,
    functionName: 'readAllowList',
    args: address ? [address] : undefined,
  })

  const { data: checkedRole, refetch: refetchChecked } = useReadContract({
    address: PRECOMPILE_ADDRESSES.nativeMinter,
    abi: NATIVE_MINTER_ABI,
    functionName: 'readAllowList',
    args: checkAddress && isAddress(checkAddress) ? [checkAddress as `0x${string}`] : undefined,
  })

  const { writeContract, data: hash, isPending } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash })

  if (isSuccess) {
    refetchMyRole()
    refetchChecked()
  }

  const handleMint = () => {
    if (!mintTo || !mintAmount) {
      alert('Enter both address and amount')
      return
    }
    if (!isAddress(mintTo)) {
      alert('Invalid address')
      return
    }

    writeContract({
      address: PRECOMPILE_ADDRESSES.nativeMinter,
      abi: NATIVE_MINTER_ABI,
      functionName: 'mintNativeCoin',
      args: [mintTo as `0x${string}`, parseEther(mintAmount)],
    })
  }

  const handleSetRole = () => {
    if (!roleAddress) {
      alert('Enter address')
      return
    }
    if (!isAddress(roleAddress)) {
      alert('Invalid address')
      return
    }

    const functionName = 
      selectedRole === 'admin' ? 'setAdmin' :
      selectedRole === 'enabled' ? 'setEnabled' :
      'setNone'

    writeContract({
      address: PRECOMPILE_ADDRESSES.nativeMinter,
      abi: NATIVE_MINTER_ABI,
      functionName,
      args: [roleAddress as `0x${string}`],
    })
  }

  if (!isConnected) {
    return <div className="admin-card"><p>Connect wallet to manage minting</p></div>
  }

  const canMint = myRole && myRole >= 1n

  return (
    <div>
      <h1>Native Minter</h1>
      <p className="subtitle">Mint FSH tokens and manage minting permissions</p>

      <div className="admin-section">
        <h2>Your Permissions</h2>
        <div className="permission-display">
          <div className="permission-badge">
            {myRole !== undefined ? getRoleName(myRole) : 'Loading...'}
          </div>
          <div className="permission-info">
            {canMint ? (
              <p className="can-mint">You can mint FSH tokens</p>
            ) : (
              <p className="cannot-mint">You cannot mint FSH tokens</p>
            )}
            <p className="role-explanation">
              {myRole && myRole >= 3n && 'You have full admin control'}
              {myRole && myRole === 2n && 'You can mint and grant ENABLED role'}
              {myRole && myRole === 1n && 'You can mint tokens only'}
              {myRole && myRole === 0n && 'You have no minting permissions'}
            </p>
          </div>
        </div>
      </div>

      {canMint && (
        <div className="admin-section">
          <h2>Mint FSH Tokens</h2>
          <p className="warning-text">
            Warning: Minting increases total supply. Use responsibly for bridges, rewards, or approved protocol operations.
          </p>

          <div className="form-row">
            <div className="input-group">
              <label>Recipient Address</label>
              <input
                type="text"
                placeholder="0x..."
                value={mintTo}
                onChange={(e) => setMintTo(e.target.value)}
                disabled={isPending || isConfirming}
              />
            </div>

            <div className="input-group">
              <label>Amount (FSH)</label>
              <input
                type="number"
                placeholder="1000"
                value={mintAmount}
                onChange={(e) => setMintAmount(e.target.value)}
                disabled={isPending || isConfirming}
              />
            </div>
          </div>

          <button
            onClick={handleMint}
            disabled={isPending || isConfirming || !mintTo || !mintAmount}
            className="primary-btn"
          >
            {isPending ? 'Confirm in Wallet...' : isConfirming ? 'Minting...' : 'Mint Tokens'}
          </button>

          {hash && (
            <div className="tx-status">
              <p>Transaction: {hash}</p>
              {isSuccess && <p className="success">Tokens minted successfully</p>}
            </div>
          )}
        </div>
      )}

      <div className="admin-section">
        <h2>Check Minting Permissions</h2>
        
        <div className="form-row">
          <div className="input-group">
            <label>Address to Check</label>
            <input
              type="text"
              placeholder="0x..."
              value={checkAddress}
              onChange={(e) => setCheckAddress(e.target.value)}
            />
          </div>
          <button
            onClick={() => refetchChecked()}
            disabled={!checkAddress || !isAddress(checkAddress)}
            className="secondary-btn"
          >
            Check Role
          </button>
        </div>

        {checkedRole !== undefined && checkAddress && (
          <div className="role-result">
            <p><strong>{checkAddress}</strong></p>
            <p className="role-name">{getRoleName(checkedRole)}</p>
          </div>
        )}
      </div>

      {myRole && myRole >= 2n && (
        <div className="admin-section">
          <h2>Grant/Revoke Permissions</h2>
          <p className="helper-text">Manage who can mint tokens</p>

          <div className="form-row">
            <div className="input-group">
              <label>Address</label>
              <input
                type="text"
                placeholder="0x..."
                value={roleAddress}
                onChange={(e) => setRoleAddress(e.target.value)}
                disabled={isPending || isConfirming}
              />
            </div>

            <div className="input-group">
              <label>Role</label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as any)}
                disabled={isPending || isConfirming}
              >
                {myRole >= 3n && <option value="admin">Admin</option>}
                <option value="enabled">Enabled</option>
                <option value="none">None (Remove)</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleSetRole}
            disabled={isPending || isConfirming || !roleAddress}
            className="primary-btn"
          >
            {isPending ? 'Confirm in Wallet...' : isConfirming ? 'Setting...' : 'Set Role'}
          </button>

          <div className="role-hierarchy">
            <p><strong>Role Hierarchy:</strong></p>
            <p>ADMIN (3) - Can mint + grant/revoke all roles</p>
            <p>MANAGER (2) - Can mint + grant/revoke ENABLED role</p>
            <p>ENABLED (1) - Can mint only</p>
            <p>NONE (0) - No permissions</p>
          </div>
        </div>
      )}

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
        .warning-text {
          background: #fff3cd;
          border-left: 4px solid #ffc107;
          padding: 1rem;
          margin-bottom: 1.5rem;
          color: #856404;
        }
        .permission-display {
          display: flex;
          align-items: flex-start;
          gap: 1.5rem;
        }
        .permission-badge {
          padding: 0.75rem 1.5rem;
          background: #667eea;
          color: white;
          border-radius: 8px;
          font-weight: 700;
          white-space: nowrap;
        }
        .permission-info {
          flex: 1;
        }
        .can-mint {
          color: #28a745;
          font-weight: 600;
          margin-bottom: 0.5rem;
        }
        .cannot-mint {
          color: #dc3545;
          font-weight: 600;
          margin-bottom: 0.5rem;
        }
        .role-explanation {
          color: #666;
          font-size: 0.9rem;
        }
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
          margin-bottom: 1.5rem;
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
        .input-group input, .input-group select {
          padding: 0.75rem;
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          font-size: 1rem;
        }
        .input-group input:focus, .input-group select:focus {
          outline: none;
          border-color: #667eea;
        }
        .input-group input:disabled, .input-group select:disabled {
          background: #f5f5f5;
          cursor: not-allowed;
        }
        .primary-btn, .secondary-btn {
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
        .primary-btn:disabled, .secondary-btn:disabled {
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
        .role-result {
          margin-top: 1rem;
          padding: 1rem;
          background: #f8f9fa;
          border-radius: 8px;
        }
        .role-result p {
          margin-bottom: 0.5rem;
          word-break: break-all;
        }
        .role-name {
          font-size: 1.2rem;
          font-weight: 700;
          color: #667eea;
        }
        .role-hierarchy {
          margin-top: 1.5rem;
          padding: 1rem;
          background: #f8f9fa;
          border-radius: 8px;
          font-size: 0.9rem;
        }
        .role-hierarchy p {
          margin-bottom: 0.25rem;
          color: #666;
        }
        .role-hierarchy p:first-child {
          font-weight: 600;
          color: #333;
          margin-bottom: 0.5rem;
        }
      `}</style>
    </div>
  )
}

