// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title IRewardManager - Interface for Subnet-EVM Reward Manager precompile
/// @notice Controls where transaction fees go (burn, validators, or custom address)
/// @dev Precompile address: 0x0200000000000000000000000000000000000004
interface IRewardManager {
    /// @notice Emitted when the reward address is changed
    /// @param sender Address that made the change (must be admin)
    /// @param oldRewardAddress Previous reward address
    /// @param newRewardAddress New reward address
    event RewardAddressChanged(
        address indexed sender,
        address indexed oldRewardAddress,
        address indexed newRewardAddress
    );

    /// @notice Emitted when fee recipients are allowed to collect rewards
    /// @param sender Address that enabled fee recipients (must be admin)
    event FeeRecipientsAllowed(address indexed sender);

    /// @notice Emitted when rewards are disabled (fees burned)
    /// @param sender Address that disabled rewards (must be admin)
    event RewardsDisabled(address indexed sender);

    /// @notice Set a single reward address for fee distribution
    /// @dev If set, all transaction fees are sent to this address instead of burned
    /// @dev Only callable by admin addresses
    /// @param addr Address to receive transaction fees
    function setRewardAddress(address addr) external;

    /// @notice Allow validators' feeRecipient addresses to collect rewards
    /// @dev Switches from burn-only to validator fee collection model
    /// @dev Only callable by admin addresses
    function allowFeeRecipients() external;

    /// @notice Disable all rewards (fees are burned)
    /// @dev Returns to default burn model
    /// @dev Only callable by admin addresses
    function disableRewards() external;

    /// @notice Get the current reward address (if any)
    /// @return Current reward address (address(0) if disabled)
    function currentRewardAddress() external view returns (address);

    /// @notice Check if validators' fee recipients are allowed
    /// @return True if fee recipients are allowed, false otherwise
    function areFeeRecipientsAllowed() external view returns (bool);
}

