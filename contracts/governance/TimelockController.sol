// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/governance/TimelockController.sol";

/// @title FischchainTimelockController - Timelock for governance actions
/// @notice Enforces delay between proposal and execution of critical operations
/// @dev Used with Gnosis Safe multisig for two-stage governance
contract FischchainTimelockController is TimelockController {
    /// @notice Deploy timelock with specified parameters
    /// @param minDelay Minimum delay before execution (in seconds)
    /// @param proposers Addresses that can propose actions
    /// @param executors Addresses that can execute actions (use address(0) for anyone after delay)
    /// @param admin Optional admin address (should be address(0) for decentralization)
    constructor(
        uint256 minDelay,
        address[] memory proposers,
        address[] memory executors,
        address admin
    ) TimelockController(minDelay, proposers, executors, admin) {}
}

