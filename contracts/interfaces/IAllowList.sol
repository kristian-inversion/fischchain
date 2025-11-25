// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title IAllowList - Interface for Subnet-EVM permissioning precompiles
/// @notice Used by Contract Deployer AllowList & Transaction AllowList precompiles
/// @dev Precompile addresses:
///      - Contract Deployer: 0x0200000000000000000000000000000000000000
///      - Transaction AllowList: 0x0200000000000000000000000000000000000002
interface IAllowList {
    /// @notice Roles for allowlist management
    /// @dev Role values:
    ///      0 = None (no permissions)
    ///      1 = Enabled (can deploy contracts / send transactions)
    ///      2 = Admin (full control, can manage all roles)
    ///      3 = Manager (can manage Enabled role only)
    event RoleSet(
        uint256 indexed role,
        address indexed account,
        address indexed sender,
        uint256 oldRole
    );

    /// @notice Set an address to Admin role (full permissions)
    /// @dev Only callable by existing Admin
    /// @param addr Address to grant Admin role
    function setAdmin(address addr) external;

    /// @notice Set an address to Enabled role (can use the feature)
    /// @dev Callable by Admin or Manager
    /// @param addr Address to grant Enabled role
    function setEnabled(address addr) external;

    /// @notice Set an address to Manager role (can manage Enabled addresses)
    /// @dev Only callable by Admin
    /// @param addr Address to grant Manager role
    function setManager(address addr) external;

    /// @notice Remove all permissions from an address
    /// @dev Callable by Admin or Manager
    /// @param addr Address to remove from allowlist
    function setNone(address addr) external;

    /// @notice Read the current role of an address
    /// @param addr Address to check
    /// @return role Current role (0=None, 1=Enabled, 2=Admin, 3=Manager)
    function readAllowList(address addr) external view returns (uint256 role);
}

