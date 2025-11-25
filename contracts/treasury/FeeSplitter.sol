// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title FeeSplitter - Split transaction fees among multiple recipients
/// @notice Proportionally distributes received fees based on shares
/// @dev Can be set as reward address in RewardManager to route fees
contract FeeSplitter {
    struct Payee {
        address account;
        uint256 shares;
        uint256 released;
    }

    Payee[] public payees;
    uint256 public totalShares;
    uint256 public totalReleased;

    event PayeeAdded(address indexed account, uint256 shares);
    event PaymentReleased(address indexed to, uint256 amount);
    event PaymentReceived(address indexed from, uint256 amount);

    /// @notice Create fee splitter with initial payees
    /// @param _payees Array of payee addresses
    /// @param _shares Array of share amounts (must match payees length)
    constructor(address[] memory _payees, uint256[] memory _shares) {
        require(_payees.length == _shares.length, "Payees and shares length mismatch");
        require(_payees.length > 0, "No payees provided");

        for (uint256 i = 0; i < _payees.length; i++) {
            _addPayee(_payees[i], _shares[i]);
        }
    }

    /// @notice Release payment to a specific payee
    /// @param account Payee address to release payment to
    function release(address account) external {
        uint256 payment = _pendingPayment(account);
        require(payment > 0, "No payment due");

        uint256 payeeIndex = _getPayeeIndex(account);
        payees[payeeIndex].released += payment;
        totalReleased += payment;

        (bool success, ) = account.call{value: payment}("");
        require(success, "Transfer failed");

        emit PaymentReleased(account, payment);
    }

    /// @notice Release payments to all payees
    function releaseAll() external {
        for (uint256 i = 0; i < payees.length; i++) {
            address account = payees[i].account;
            uint256 payment = _pendingPayment(account);
            
            if (payment > 0) {
                payees[i].released += payment;
                totalReleased += payment;

                (bool success, ) = account.call{value: payment}("");
                require(success, "Transfer failed");

                emit PaymentReleased(account, payment);
            }
        }
    }

    /// @notice Get pending payment for an account
    /// @param account Address to check
    /// @return Pending payment amount
    function pendingPayment(address account) external view returns (uint256) {
        return _pendingPayment(account);
    }

    /// @notice Get payee information
    /// @param index Payee index
    /// @return account Payee address
    /// @return shares Number of shares
    /// @return released Amount already released
    function getPayee(uint256 index) external view returns (address account, uint256 shares, uint256 released) {
        require(index < payees.length, "Invalid index");
        Payee memory payee = payees[index];
        return (payee.account, payee.shares, payee.released);
    }

    /// @notice Get number of payees
    /// @return Number of payees
    function payeeCount() external view returns (uint256) {
        return payees.length;
    }

    /// @dev Add a payee to the contract
    function _addPayee(address account, uint256 shares_) private {
        require(account != address(0), "Invalid account");
        require(shares_ > 0, "Shares must be > 0");
        require(_getPayeeIndex(account) == type(uint256).max, "Account already exists");

        payees.push(Payee({
            account: account,
            shares: shares_,
            released: 0
        }));
        
        totalShares += shares_;
        emit PayeeAdded(account, shares_);
    }

    /// @dev Calculate pending payment for an account
    function _pendingPayment(address account) private view returns (uint256) {
        uint256 payeeIndex = _getPayeeIndex(account);
        require(payeeIndex != type(uint256).max, "Account not found");

        Payee memory payee = payees[payeeIndex];
        uint256 totalReceived = address(this).balance + totalReleased;
        uint256 payment = (totalReceived * payee.shares) / totalShares;

        return payment - payee.released;
    }

    /// @dev Get payee index by address
    function _getPayeeIndex(address account) private view returns (uint256) {
        for (uint256 i = 0; i < payees.length; i++) {
            if (payees[i].account == account) {
                return i;
            }
        }
        return type(uint256).max;
    }

    /// @notice Receive fees
    receive() external payable {
        emit PaymentReceived(msg.sender, msg.value);
    }
}

