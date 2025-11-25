// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title IWarpMessenger - Interface for Avalanche Warp Messaging
/// @notice Cross-subnet messaging for Avalanche network
/// @dev Precompile address: 0x0200000000000000000000000000000000000005
interface IWarpMessenger {
    /// @notice Warp message structure
    struct WarpMessage {
        bytes32 sourceChainID;      // Source blockchain ID
        address originSenderAddress; // Original sender on source chain
        bytes payload;               // Message payload
    }

    /// @notice Warp block hash structure
    struct WarpBlockHash {
        bytes32 sourceChainID;  // Source blockchain ID
        bytes32 blockHash;       // Block hash
    }

    /// @notice Send a cross-chain message
    /// @dev Message must be signed by sufficient validators
    /// @param payload Message data to send
    /// @return messageID Unique identifier for the message
    function sendWarpMessage(bytes calldata payload) external returns (bytes32 messageID);

    /// @notice Get a previously received Warp message
    /// @param index Message index (0-based)
    /// @return message Decoded WarpMessage struct
    function getVerifiedWarpMessage(uint256 index) external view returns (WarpMessage memory message);

    /// @notice Get a verified block hash from another chain
    /// @param index Block hash index (0-based)
    /// @return blockHash Decoded WarpBlockHash struct
    function getVerifiedWarpBlockHash(uint256 index) external view returns (WarpBlockHash memory blockHash);

    /// @notice Get the number of verified messages in current transaction
    /// @return Number of verified messages
    function getBlockchainID() external view returns (bytes32);
}

