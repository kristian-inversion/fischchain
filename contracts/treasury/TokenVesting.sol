// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title TokenVesting - Native token vesting contract for team and investors
/// @notice Linear vesting with cliff for FSH token distribution
/// @dev Handles native FSH token (not ERC20)
contract TokenVesting {
    address public immutable beneficiary;
    uint256 public immutable start;
    uint256 public immutable cliff;
    uint256 public immutable duration;
    uint256 public immutable totalAmount;
    uint256 public released;

    event TokensReleased(address indexed beneficiary, uint256 amount);
    event VestingRevoked(address indexed beneficiary, uint256 refundAmount);

    bool public revocable;
    bool public revoked;
    address public owner;

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    /// @notice Create a vesting schedule
    /// @param _beneficiary Address that will receive vested tokens
    /// @param _start Start timestamp of vesting
    /// @param _cliff Cliff period in seconds
    /// @param _duration Total vesting duration in seconds
    /// @param _revocable Whether vesting can be revoked
    constructor(
        address _beneficiary,
        uint256 _start,
        uint256 _cliff,
        uint256 _duration,
        bool _revocable
    ) payable {
        require(_beneficiary != address(0), "Invalid beneficiary");
        require(_cliff <= _duration, "Cliff > duration");
        require(_duration > 0, "Duration must be > 0");
        require(msg.value > 0, "Must send tokens to vest");

        beneficiary = _beneficiary;
        start = _start;
        cliff = _start + _cliff;
        duration = _duration;
        totalAmount = msg.value;
        revocable = _revocable;
        owner = msg.sender;
    }

    /// @notice Release vested tokens to beneficiary
    function release() external {
        uint256 unreleased = _releasableAmount();
        require(unreleased > 0, "No tokens to release");

        released += unreleased;
        
        (bool success, ) = beneficiary.call{value: unreleased}("");
        require(success, "Transfer failed");

        emit TokensReleased(beneficiary, unreleased);
    }

    /// @notice Revoke vesting (if revocable)
    function revoke() external onlyOwner {
        require(revocable, "Not revocable");
        require(!revoked, "Already revoked");

        uint256 unreleased = _releasableAmount();
        uint256 refund = totalAmount - released - unreleased;

        revoked = true;

        if (unreleased > 0) {
            released += unreleased;
            (bool success1, ) = beneficiary.call{value: unreleased}("");
            require(success1, "Beneficiary transfer failed");
        }

        if (refund > 0) {
            (bool success2, ) = owner.call{value: refund}("");
            require(success2, "Owner refund failed");
        }

        emit VestingRevoked(beneficiary, refund);
    }

    /// @notice Get amount of tokens that can be released
    /// @return Amount of releasable tokens
    function releasableAmount() external view returns (uint256) {
        return _releasableAmount();
    }

    /// @notice Get amount of tokens already vested
    /// @return Amount of vested tokens
    function vestedAmount() external view returns (uint256) {
        return _vestedAmount();
    }

    /// @dev Calculate releasable amount
    function _releasableAmount() private view returns (uint256) {
        return _vestedAmount() - released;
    }

    /// @dev Calculate vested amount based on schedule
    function _vestedAmount() private view returns (uint256) {
        if (block.timestamp < cliff || revoked) {
            return 0;
        } else if (block.timestamp >= start + duration) {
            return totalAmount;
        } else {
            return (totalAmount * (block.timestamp - start)) / duration;
        }
    }
}

