// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title INativeMinter - Interface for Subnet-EVM Native Minter precompile
/// @notice Allows privileged addresses to mint native tokens
/// @dev Precompile address: 0x0200000000000000000000000000000000000001
/// @dev WARNING: Use with extreme caution - can inflate token supply!
interface INativeMinter {
    /// @notice Emitted when native tokens are minted
    /// @param sender Address that initiated the mint (must be enabled)
    /// @param to Address receiving the minted tokens
    /// @param amount Amount of native tokens minted (wei)
    event NativeCoinMinted(
        address indexed sender,
        address indexed to,
        uint256 amount
    );

    /// @notice Mint native tokens to an address
    /// @dev Only callable by enabled addresses configured at genesis
    /// @dev Increases total supply - use with extreme caution!
    /// @param addr Address to receive minted tokens
    /// @param amount Amount to mint (in wei)
    function mintNativeCoin(address addr, uint256 amount) external;

    /// @notice Read the current role of an address
    /// @dev Inherits from AllowList pattern
    /// @param addr Address to check
    /// @return role Current role (0=None, 1=Enabled, 2=Admin)
    function readAllowList(address addr) external view returns (uint256 role);

    /// @notice Set an address to Admin role
    /// @dev Only callable by existing Admin
    /// @param addr Address to grant Admin role
    function setAdmin(address addr) external;

    /// @notice Set an address to Enabled role (can mint)
    /// @dev Only callable by Admin
    /// @param addr Address to grant Enabled role
    function setEnabled(address addr) external;

    /// @notice Remove all permissions from an address
    /// @dev Only callable by Admin
    /// @param addr Address to revoke permissions from
    function setNone(address addr) external;
}

