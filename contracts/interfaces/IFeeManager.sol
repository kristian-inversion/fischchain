// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title IFeeManager - Interface for Subnet-EVM Fee Manager precompile
/// @notice Allows runtime updates to fee configuration (EIP-1559 style)
/// @dev Precompile address: 0x0200000000000000000000000000000000000003
interface IFeeManager {
    /// @notice Fee configuration structure matching Subnet-EVM
    /// @dev All gas values in wei, all rates in seconds
    struct FeeConfig {
        uint256 gasLimit;                    // Maximum gas per block
        uint256 targetBlockRate;             // Target time between blocks (seconds)
        uint256 minBaseFee;                  // Minimum base fee (wei)
        uint256 targetGas;                   // Target gas usage for fee adjustment
        uint256 baseFeeChangeDenominator;    // Controls base fee adjustment speed
        uint256 minBlockGasCost;             // Minimum cost to produce a block
        uint256 maxBlockGasCost;             // Maximum cost to produce a block
        uint256 blockGasCostStep;            // Rate of change for block gas cost
    }

    /// @notice Emitted when fee configuration is updated
    /// @param sender Address that initiated the change (must be admin)
    /// @param oldFeeConfig Previous fee configuration
    /// @param newFeeConfig New fee configuration
    event FeeConfigChanged(
        address indexed sender,
        FeeConfig oldFeeConfig,
        FeeConfig newFeeConfig
    );

    /// @notice Update the fee configuration
    /// @dev Only callable by admin addresses configured at genesis
    /// @param gasLimit Maximum gas per block
    /// @param targetBlockRate Target time between blocks (seconds)
    /// @param minBaseFee Minimum base fee (wei)
    /// @param targetGas Target gas usage for fee adjustment
    /// @param baseFeeChangeDenominator Controls base fee adjustment speed
    /// @param minBlockGasCost Minimum cost to produce a block
    /// @param maxBlockGasCost Maximum cost to produce a block
    /// @param blockGasCostStep Rate of change for block gas cost
    function setFeeConfig(
        uint256 gasLimit,
        uint256 targetBlockRate,
        uint256 minBaseFee,
        uint256 targetGas,
        uint256 baseFeeChangeDenominator,
        uint256 minBlockGasCost,
        uint256 maxBlockGasCost,
        uint256 blockGasCostStep
    ) external;

    /// @notice Get the current active fee configuration
    /// @return Current FeeConfig struct
    function getFeeConfig() external view returns (FeeConfig memory);

    /// @notice Get the block number when fee config was last changed
    /// @return Block number of last fee config change
    function getFeeConfigLastChangedAt() external view returns (uint256);
}

