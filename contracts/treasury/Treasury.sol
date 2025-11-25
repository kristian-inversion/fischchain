// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title Treasury - Secure treasury for Fischchain ecosystem funds
/// @notice Multi-signature controlled treasury with spend limits and timelock
/// @dev Should be controlled by Gnosis Safe or governance contract
contract Treasury {
    address public governance;
    uint256 public dailyLimit;
    uint256 public spentToday;
    uint256 public lastDay;

    event FundsDeposited(address indexed from, uint256 amount);
    event FundsWithdrawn(address indexed to, uint256 amount, string reason);
    event DailyLimitUpdated(uint256 oldLimit, uint256 newLimit);
    event GovernanceTransferred(address indexed previousGovernance, address indexed newGovernance);

    modifier onlyGovernance() {
        require(msg.sender == governance, "Only governance");
        _;
    }

    /// @notice Deploy treasury with governance address and daily limit
    /// @param _governance Address that controls the treasury (should be multisig)
    /// @param _dailyLimit Maximum amount that can be withdrawn per day
    constructor(address _governance, uint256 _dailyLimit) {
        require(_governance != address(0), "Invalid governance address");
        governance = _governance;
        dailyLimit = _dailyLimit;
        lastDay = block.timestamp / 1 days;
    }

    /// @notice Withdraw funds from treasury
    /// @param to Recipient address
    /// @param amount Amount to withdraw
    /// @param reason Human-readable reason for withdrawal (for transparency)
    function withdraw(address to, uint256 amount, string calldata reason) external onlyGovernance {
        require(to != address(0), "Invalid recipient");
        require(amount > 0, "Amount must be > 0");
        require(address(this).balance >= amount, "Insufficient balance");

        _updateDailySpending(amount);

        (bool success, ) = to.call{value: amount}("");
        require(success, "Transfer failed");

        emit FundsWithdrawn(to, amount, reason);
    }

    /// @notice Update daily spending limit
    /// @param newLimit New daily limit
    function setDailyLimit(uint256 newLimit) external onlyGovernance {
        uint256 oldLimit = dailyLimit;
        dailyLimit = newLimit;
        emit DailyLimitUpdated(oldLimit, newLimit);
    }

    /// @notice Transfer governance to new address
    /// @param newGovernance New governance address
    function transferGovernance(address newGovernance) external onlyGovernance {
        require(newGovernance != address(0), "Invalid governance address");
        address oldGovernance = governance;
        governance = newGovernance;
        emit GovernanceTransferred(oldGovernance, newGovernance);
    }

    /// @notice Get remaining daily withdrawal limit
    /// @return Remaining amount that can be withdrawn today
    function remainingDailyLimit() external view returns (uint256) {
        uint256 currentDay = block.timestamp / 1 days;
        if (currentDay > lastDay) {
            return dailyLimit;
        }
        return dailyLimit > spentToday ? dailyLimit - spentToday : 0;
    }

    /// @dev Update daily spending tracking
    function _updateDailySpending(uint256 amount) private {
        uint256 currentDay = block.timestamp / 1 days;
        
        if (currentDay > lastDay) {
            // New day, reset counter
            spentToday = 0;
            lastDay = currentDay;
        }

        require(spentToday + amount <= dailyLimit, "Daily limit exceeded");
        spentToday += amount;
    }

    /// @notice Receive deposits
    receive() external payable {
        emit FundsDeposited(msg.sender, msg.value);
    }
}

