// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title PrecompileAddresses - Central registry of Subnet-EVM precompile addresses
/// @notice Provides type-safe access to all precompile addresses
library PrecompileAddresses {
    /// @notice Contract Deployer AllowList precompile
    address public constant CONTRACT_DEPLOYER_ALLOW_LIST = 
        0x0200000000000000000000000000000000000000;

    /// @notice Native Minter precompile
    address public constant NATIVE_MINTER = 
        0x0200000000000000000000000000000000000001;

    /// @notice Transaction AllowList precompile
    address public constant TX_ALLOW_LIST = 
        0x0200000000000000000000000000000000000002;

    /// @notice Fee Manager precompile
    address public constant FEE_MANAGER = 
        0x0200000000000000000000000000000000000003;

    /// @notice Reward Manager precompile
    address public constant REWARD_MANAGER = 
        0x0200000000000000000000000000000000000004;

    /// @notice Warp Messenger precompile
    address public constant WARP_MESSENGER = 
        0x0200000000000000000000000000000000000005;
}

