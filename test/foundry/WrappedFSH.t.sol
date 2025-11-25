// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "forge-std/Test.sol";
import "../../contracts/core/WrappedFSH.sol";

/// @title WrappedFSH Test - Learn how WFSH wrapping works
/// @notice Hands-on tests to understand the WrappedFSH contract
contract WrappedFSHTest is Test {
    WrappedFSH public wfsh;
    address public alice;
    address public bob;

    function setUp() public {
        // Deploy the contract
        wfsh = new WrappedFSH();
        
        // Create test users and give them FSH
        alice = makeAddr("alice");
        bob = makeAddr("bob");
        
        vm.deal(alice, 100 ether);  // Give Alice 100 FSH
        vm.deal(bob, 50 ether);     // Give Bob 50 FSH
    }

    /// @notice Test 1: Check initial state
    function testInitialState() public view {
        assertEq(wfsh.name(), "Wrapped FSH");
        assertEq(wfsh.symbol(), "WFSH");
        assertEq(wfsh.totalSupply(), 0);  // No tokens minted yet
    }

    /// @notice Test 2: Deposit FSH and get WFSH
    function testDeposit() public {
        vm.startPrank(alice);  // Act as Alice
        
        uint256 depositAmount = 10 ether;
        
        // Before deposit
        assertEq(alice.balance, 100 ether);
        assertEq(wfsh.balanceOf(alice), 0);
        
        // Alice deposits 10 FSH
        wfsh.deposit{value: depositAmount}();
        
        // After deposit
        assertEq(alice.balance, 90 ether);           // Lost 10 FSH
        assertEq(wfsh.balanceOf(alice), 10 ether);   // Got 10 WFSH
        assertEq(wfsh.totalSupply(), 10 ether);      // Total supply increased
        
        vm.stopPrank();
    }

    /// @notice Test 3: Deposit via receive() function
    function testDepositViaReceive() public {
        vm.startPrank(alice);
        
        // Send FSH directly to the contract (calls receive())
        (bool success, ) = address(wfsh).call{value: 5 ether}("");
        require(success, "Transfer failed");
        
        // Alice should have WFSH now
        assertEq(wfsh.balanceOf(alice), 5 ether);
        
        vm.stopPrank();
    }

    /// @notice Test 4: Withdraw WFSH and get FSH back
    function testWithdraw() public {
        vm.startPrank(alice);
        
        // First, wrap some FSH
        wfsh.deposit{value: 20 ether}();
        
        // Now withdraw 10 WFSH
        uint256 balanceBefore = alice.balance;
        wfsh.withdraw(10 ether);
        
        // Check results
        assertEq(wfsh.balanceOf(alice), 10 ether);   // 10 WFSH remaining
        assertEq(alice.balance, balanceBefore + 10 ether);  // Got 10 FSH back
        assertEq(wfsh.totalSupply(), 10 ether);      // Total supply decreased
        
        vm.stopPrank();
    }

    /// @notice Test 5: Cannot withdraw more than balance
    function testCannotWithdrawTooMuch() public {
        vm.startPrank(alice);
        
        wfsh.deposit{value: 5 ether}();
        
        // Try to withdraw more than balance - should revert
        vm.expectRevert();
        wfsh.withdraw(10 ether);
        
        vm.stopPrank();
    }

    /// @notice Test 6: Transfer WFSH between users
    function testTransfer() public {
        // Alice gets WFSH
        vm.prank(alice);
        wfsh.deposit{value: 20 ether}();
        
        // Alice sends 5 WFSH to Bob
        vm.prank(alice);
        wfsh.transfer(bob, 5 ether);
        
        // Check balances
        assertEq(wfsh.balanceOf(alice), 15 ether);
        assertEq(wfsh.balanceOf(bob), 5 ether);
        
        // Bob can unwrap his WFSH
        vm.prank(bob);
        wfsh.withdraw(5 ether);
        
        assertEq(wfsh.balanceOf(bob), 0);
        assertEq(bob.balance, 55 ether);  // Started with 50, now has 55
    }

    /// @notice Test 7: Multiple users deposit and withdraw
    function testMultipleUsers() public {
        // Alice deposits
        vm.prank(alice);
        wfsh.deposit{value: 30 ether}();
        
        // Bob deposits
        vm.prank(bob);
        wfsh.deposit{value: 20 ether}();
        
        // Check total supply
        assertEq(wfsh.totalSupply(), 50 ether);
        
        // Both withdraw half
        vm.prank(alice);
        wfsh.withdraw(15 ether);
        
        vm.prank(bob);
        wfsh.withdraw(10 ether);
        
        // Check remaining
        assertEq(wfsh.totalSupply(), 25 ether);
        assertEq(wfsh.balanceOf(alice), 15 ether);
        assertEq(wfsh.balanceOf(bob), 10 ether);
    }

    /// @notice Test 8: Events are emitted correctly
    function testDepositEvent() public {
        vm.prank(alice);
        
        // Expect the Deposit event
        vm.expectEmit(true, false, false, true);
        emit WrappedFSH.Deposit(alice, 10 ether);
        
        wfsh.deposit{value: 10 ether}();
    }

    /// @notice Test 9: Events for withdrawal
    function testWithdrawEvent() public {
        vm.startPrank(alice);
        
        wfsh.deposit{value: 10 ether}();
        
        // Expect the Withdrawal event
        vm.expectEmit(true, false, false, true);
        emit WrappedFSH.Withdrawal(alice, 5 ether);
        
        wfsh.withdraw(5 ether);
        
        vm.stopPrank();
    }

    /// @notice Test 10: Cannot deposit zero
    function testCannotDepositZero() public {
        vm.prank(alice);
        
        vm.expectRevert("Must send FSH to wrap");
        wfsh.deposit{value: 0}();
    }

    /// @notice Test 11: Fuzz test - deposit random amounts
    function testFuzzDeposit(uint96 amount) public {
        // Assume amount is at least 1 wei and at most 100 ether
        vm.assume(amount > 0 && amount <= 100 ether);
        
        vm.deal(alice, amount);  // Give Alice exactly this amount
        
        vm.prank(alice);
        wfsh.deposit{value: amount}();
        
        // Should have 1:1 WFSH
        assertEq(wfsh.balanceOf(alice), amount);
    }

    /// @notice Test 12: Full cycle - deposit, transfer, withdraw
    function testFullCycle() public {
        // Alice: Deposit 50 FSH
        vm.prank(alice);
        wfsh.deposit{value: 50 ether}();
        
        // Alice: Send 20 WFSH to Bob
        vm.prank(alice);
        wfsh.transfer(bob, 20 ether);
        
        // Bob: Withdraw all his WFSH
        vm.prank(bob);
        wfsh.withdraw(20 ether);
        
        // Alice: Withdraw remaining WFSH
        vm.prank(alice);
        wfsh.withdraw(30 ether);
        
        // Final state: Everyone back to native FSH
        assertEq(wfsh.totalSupply(), 0);
        assertEq(wfsh.balanceOf(alice), 0);
        assertEq(wfsh.balanceOf(bob), 0);
        assertEq(alice.balance, 100 ether);  // Back to starting amount
        assertEq(bob.balance, 70 ether);     // 50 + 20 received
    }
}

