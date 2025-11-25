// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "forge-std/Test.sol";
import "../../contracts/treasury/Treasury.sol";

contract TreasuryTest is Test {
    Treasury public treasury;
    address public governance;
    address public user;
    uint256 public dailyLimit;

    event FundsDeposited(address indexed from, uint256 amount);
    event FundsWithdrawn(address indexed to, uint256 amount, string reason);
    event DailyLimitUpdated(uint256 oldLimit, uint256 newLimit);

    function setUp() public {
        governance = address(0x1);
        user = address(0x2);
        dailyLimit = 100 ether;
        
        treasury = new Treasury(governance, dailyLimit);
        
        vm.deal(address(treasury), 1000 ether);
        vm.deal(user, 10 ether);
    }

    function testWithdrawWithinLimit() public {
        vm.prank(governance);
        treasury.withdraw(user, 50 ether, "Test withdrawal");
        
        assertEq(user.balance, 60 ether);
        assertEq(treasury.spentToday(), 50 ether);
    }

    function testCannotExceedDailyLimit() public {
        vm.startPrank(governance);
        
        treasury.withdraw(user, 50 ether, "First withdrawal");
        
        vm.expectRevert("Daily limit exceeded");
        treasury.withdraw(user, 60 ether, "Second withdrawal");
        
        vm.stopPrank();
    }

    function testDailyLimitResetsNextDay() public {
        vm.startPrank(governance);
        
        treasury.withdraw(user, 100 ether, "Day 1 withdrawal");
        
        // Fast forward to next day
        vm.warp(block.timestamp + 1 days);
        
        // Should be able to withdraw again
        treasury.withdraw(user, 100 ether, "Day 2 withdrawal");
        
        assertEq(treasury.spentToday(), 100 ether);
        
        vm.stopPrank();
    }

    function testOnlyGovernanceCanWithdraw() public {
        vm.prank(user);
        vm.expectRevert("Only governance");
        treasury.withdraw(user, 10 ether, "Unauthorized");
    }

    function testSetDailyLimit() public {
        uint256 newLimit = 200 ether;
        
        vm.prank(governance);
        treasury.setDailyLimit(newLimit);
        
        assertEq(treasury.dailyLimit(), newLimit);
    }

    function testOnlyGovernanceCanSetLimit() public {
        vm.prank(user);
        vm.expectRevert("Only governance");
        treasury.setDailyLimit(200 ether);
    }

    function testTransferGovernance() public {
        address newGovernance = address(0x3);
        
        vm.prank(governance);
        treasury.transferGovernance(newGovernance);
        
        assertEq(treasury.governance(), newGovernance);
    }

    function testCannotTransferToZeroAddress() public {
        vm.prank(governance);
        vm.expectRevert("Invalid governance address");
        treasury.transferGovernance(address(0));
    }

    function testReceiveFunds() public {
        uint256 balanceBefore = address(treasury).balance;
        
        vm.prank(user);
        (bool success, ) = address(treasury).call{value: 5 ether}("");
        
        assertTrue(success);
        assertEq(address(treasury).balance, balanceBefore + 5 ether);
    }

    function testRemainingDailyLimit() public {
        vm.prank(governance);
        treasury.withdraw(user, 30 ether, "Partial withdrawal");
        
        assertEq(treasury.remainingDailyLimit(), 70 ether);
    }
}

