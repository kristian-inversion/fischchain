// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "forge-std/Test.sol";
import "../../contracts/treasury/TokenVesting.sol";

contract TokenVestingTest is Test {
    TokenVesting public vesting;
    address public beneficiary;
    address public owner;
    
    uint256 public start;
    uint256 public cliff;
    uint256 public duration;
    uint256 public amount;

    function setUp() public {
        beneficiary = address(0x1);
        owner = address(this);
        
        start = block.timestamp;
        cliff = 365 days; // 1 year cliff
        duration = 1460 days; // 4 year vesting
        amount = 100 ether;
        
        vesting = new TokenVesting{value: amount}(
            beneficiary,
            start,
            cliff,
            duration,
            true // revocable
        );
    }

    function testInitialState() public view {
        assertEq(vesting.beneficiary(), beneficiary);
        assertEq(vesting.start(), start);
        assertEq(vesting.cliff(), start + cliff);
        assertEq(vesting.duration(), duration);
        assertEq(vesting.totalAmount(), amount);
        assertEq(vesting.released(), 0);
        assertTrue(vesting.revocable());
        assertFalse(vesting.revoked());
    }

    function testCannotReleaseBeforeCliff() public {
        vm.warp(start + 180 days); // 6 months in
        
        vm.expectRevert("No tokens to release");
        vesting.release();
    }

    function testReleaseAfterCliff() public {
        vm.warp(start + cliff + 1);
        
        uint256 balanceBefore = beneficiary.balance;
        vesting.release();
        
        assertGt(beneficiary.balance, balanceBefore);
        assertGt(vesting.released(), 0);
    }

    function testLinearVesting() public {
        // After 2 years (50% of vesting period)
        vm.warp(start + 730 days);
        
        uint256 expected = (amount * 730 days) / duration;
        assertEq(vesting.vestedAmount(), expected);
    }

    function testFullVesting() public {
        vm.warp(start + duration);
        
        vesting.release();
        
        assertEq(beneficiary.balance, amount);
        assertEq(vesting.released(), amount);
    }

    function testRevoke() public {
        vm.warp(start + cliff + 1);
        vesting.release();
        
        uint256 releasedBefore = vesting.released();
        uint256 ownerBalanceBefore = owner.balance;
        
        vesting.revoke();
        
        assertTrue(vesting.revoked());
        assertGt(owner.balance, ownerBalanceBefore); // Got refund
    }

    function testCannotRevokeNonRevocable() public {
        TokenVesting nonRevocable = new TokenVesting{value: 10 ether}(
            beneficiary,
            start,
            cliff,
            duration,
            false // not revocable
        );
        
        vm.expectRevert("Not revocable");
        nonRevocable.revoke();
    }

    function testOnlyOwnerCanRevoke() public {
        vm.prank(beneficiary);
        vm.expectRevert("Only owner");
        vesting.revoke();
    }

    function testCannotRevokeAgain() public {
        vesting.revoke();
        
        vm.expectRevert("Already revoked");
        vesting.revoke();
    }

    function testReleasableAmount() public {
        vm.warp(start + cliff + 365 days);
        
        uint256 releasable = vesting.releasableAmount();
        assertGt(releasable, 0);
        
        vesting.release();
        
        // After release, releasable should be 0
        assertEq(vesting.releasableAmount(), 0);
    }
}

