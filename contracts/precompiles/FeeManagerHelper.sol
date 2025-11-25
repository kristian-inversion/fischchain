// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import {IFeeManager} from "../interfaces/IFeeManager.sol";
import {PrecompileAddresses} from "./PrecompileAddresses.sol";

/// @title FeeManagerHelper - Convenient wrapper for FeeManager precompile
/// @notice Simplifies interaction with the Fee Manager precompile
contract FeeManagerHelper {
    IFeeManager public immutable feeManager;

    event FeeConfigurationProposed(
        uint256 gasLimit,
        uint256 targetBlockRate,
        uint256 minBaseFee
    );

    constructor() {
        feeManager = IFeeManager(PrecompileAddresses.FEE_MANAGER);
    }

    /// @notice Get current fee configuration
    /// @return config Current FeeConfig struct
    function getCurrentFeeConfig() external view returns (IFeeManager.FeeConfig memory config) {
        return feeManager.getFeeConfig();
    }

    /// @notice Check when fees were last updated
    /// @return blockNumber Block number of last update
    function getLastUpdateBlock() external view returns (uint256 blockNumber) {
        return feeManager.getFeeConfigLastChangedAt();
    }

    /// @notice Update fee configuration (admin only)
    /// @dev This function should only be called by governance/multisig
    function updateFeeConfig(
        uint256 gasLimit,
        uint256 targetBlockRate,
        uint256 minBaseFee,
        uint256 targetGas,
        uint256 baseFeeChangeDenominator,
        uint256 minBlockGasCost,
        uint256 maxBlockGasCost,
        uint256 blockGasCostStep
    ) external {
        feeManager.setFeeConfig(
            gasLimit,
            targetBlockRate,
            minBaseFee,
            targetGas,
            baseFeeChangeDenominator,
            minBlockGasCost,
            maxBlockGasCost,
            blockGasCostStep
        );
    }

    /// @notice Simplified fee update for common use cases
    /// @dev Only updates key parameters, keeps others constant
    function updateBasicFees(
        uint256 newGasLimit,
        uint256 newMinBaseFee
    ) external {
        IFeeManager.FeeConfig memory current = feeManager.getFeeConfig();
        
        feeManager.setFeeConfig(
            newGasLimit,
            current.targetBlockRate,
            newMinBaseFee,
            current.targetGas,
            current.baseFeeChangeDenominator,
            current.minBlockGasCost,
            current.maxBlockGasCost,
            current.blockGasCostStep
        );
    }
}

