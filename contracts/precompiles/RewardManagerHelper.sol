// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import {IRewardManager} from "../interfaces/IRewardManager.sol";
import {PrecompileAddresses} from "./PrecompileAddresses.sol";

/// @title RewardManagerHelper - Convenient wrapper for RewardManager precompile
/// @notice Simplifies interaction with the Reward Manager precompile
contract RewardManagerHelper {
    IRewardManager public immutable rewardManager;

    event RewardModeChanged(string mode, address indexed rewardAddress);

    constructor() {
        rewardManager = IRewardManager(PrecompileAddresses.REWARD_MANAGER);
    }

    /// @notice Get current reward configuration
    /// @return rewardAddress Current reward address (address(0) if burning)
    /// @return feeRecipientsAllowed Whether validators can collect fees
    function getCurrentRewardConfig() 
        external 
        view 
        returns (address rewardAddress, bool feeRecipientsAllowed) 
    {
        return (
            rewardManager.currentRewardAddress(),
            rewardManager.areFeeRecipientsAllowed()
        );
    }

    /// @notice Route all fees to a treasury address
    /// @dev Admin only - disables burning and validator collection
    /// @param treasuryAddress Address to receive all transaction fees
    function routeFeesToTreasury(address treasuryAddress) external {
        require(treasuryAddress != address(0), "Invalid treasury address");
        rewardManager.setRewardAddress(treasuryAddress);
        emit RewardModeChanged("TREASURY", treasuryAddress);
    }

    /// @notice Allow validators to collect fees via feeRecipient
    /// @dev Admin only - enables validator fee collection
    function enableValidatorRewards() external {
        rewardManager.allowFeeRecipients();
        emit RewardModeChanged("VALIDATORS", address(0));
    }

    /// @notice Disable all rewards and burn fees (default behavior)
    /// @dev Admin only - returns to deflationary model
    function enableFeeBurning() external {
        rewardManager.disableRewards();
        emit RewardModeChanged("BURN", address(0));
    }

    /// @notice Check current reward mode
    /// @return mode Description of current reward mode
    function getRewardMode() external view returns (string memory mode) {
        address currentReward = rewardManager.currentRewardAddress();
        bool feeRecipientsAllowed = rewardManager.areFeeRecipientsAllowed();

        if (currentReward != address(0)) {
            return "TREASURY";
        } else if (feeRecipientsAllowed) {
            return "VALIDATORS";
        } else {
            return "BURN";
        }
    }
}

