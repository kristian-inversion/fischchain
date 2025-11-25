// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @title WrappedFSH (WFSH) - Wrapped version of native FSH token
/// @notice Standard ERC20 wrapper for the native FSH token
/// @dev Useful for DeFi integrations that require ERC20 interface
contract WrappedFSH is ERC20 {
    event Deposit(address indexed account, uint256 amount);
    event Withdrawal(address indexed account, uint256 amount);

    constructor() ERC20("Wrapped FSH", "WFSH") {}

    /// @notice Wrap native FSH into WFSH
    /// @dev Receives native FSH and mints equivalent WFSH
    function deposit() external payable {
        require(msg.value > 0, "Must send FSH to wrap");
        _mint(msg.sender, msg.value);
        emit Deposit(msg.sender, msg.value);
    }

    /// @notice Unwrap WFSH back to native FSH
    /// @param amount Amount of WFSH to unwrap
    function withdraw(uint256 amount) external {
        require(amount > 0, "Must withdraw positive amount");
        require(balanceOf(msg.sender) >= amount, "Insufficient WFSH balance");
        
        _burn(msg.sender, amount);
        
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "FSH transfer failed");
        
        emit Withdrawal(msg.sender, amount);
    }

    /// @notice Allow contract to receive native FSH
    receive() external payable {
        require(msg.value > 0, "Must send FSH to wrap");
        _mint(msg.sender, msg.value);
        emit Deposit(msg.sender, msg.value);
    }
}

