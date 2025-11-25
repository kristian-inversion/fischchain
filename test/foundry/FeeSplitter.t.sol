// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "forge-std/Test.sol";
import "../../contracts/treasury/FeeSplitter.sol";

/// @title FeeSplitter Test - Learn how fee splitting works
/// @notice Hands-on tests to understand proportional payment splitting
contract FeeSplitterTest is Test {
    FeeSplitter public splitter;
    address public alice;
    address public bob;
    address public carol;
    address public feeSource;  // Simulates RewardManager sending fees

    function setUp() public {
        alice = makeAddr("alice");
        bob = makeAddr("bob");
        carol = makeAddr("carol");
        feeSource = makeAddr("feeSource");
        
        vm.deal(feeSource, 1000 ether);  // Give fee source lots of FSH
        
        // Deploy splitter with 50:30:20 split
        address[] memory payees = new address[](3);
        payees[0] = alice;   // 50%
        payees[1] = bob;     // 30%
        payees[2] = carol;   // 20%
        
        uint256[] memory shares = new uint256[](3);
        shares[0] = 50;
        shares[1] = 30;
        shares[2] = 20;
        
        splitter = new FeeSplitter(payees, shares);
    }

    /// @notice Test 1: Check initial state
    function testInitialState() public view {
        assertEq(splitter.totalShares(), 100);
        assertEq(splitter.totalReleased(), 0);
        assertEq(splitter.payeeCount(), 3);
        
        (address account, uint256 shares, uint256 released) = splitter.getPayee(0);
        assertEq(account, alice);
        assertEq(shares, 50);
        assertEq(released, 0);
    }

    /// @notice Test 2: Receive fees and check pending amounts
    function testReceiveAndPending() public {
        // Send 100 FSH as "fees"
        vm.prank(feeSource);
        (bool success, ) = address(splitter).call{value: 100 ether}("");
        require(success);
        
        // Check pending amounts (should split proportionally)
        assertEq(splitter.pendingPayment(alice), 50 ether);   // 50%
        assertEq(splitter.pendingPayment(bob), 30 ether);     // 30%
        assertEq(splitter.pendingPayment(carol), 20 ether);   // 20%
    }

    /// @notice Test 3: Release payment to one payee
    function testReleaseToOne() public {
        // Send fees
        vm.prank(feeSource);
        (bool success, ) = address(splitter).call{value: 100 ether}("");
        require(success);
        
        // Alice releases her payment
        uint256 balanceBefore = alice.balance;
        splitter.release(alice);
        
        // Check Alice got her share
        assertEq(alice.balance, balanceBefore + 50 ether);
        assertEq(splitter.pendingPayment(alice), 0);
        
        // Others still pending
        assertEq(splitter.pendingPayment(bob), 30 ether);
        assertEq(splitter.pendingPayment(carol), 20 ether);
    }

    /// @notice Test 4: Release all payments at once
    function testReleaseAll() public {
        // Send fees
        vm.prank(feeSource);
        (bool success, ) = address(splitter).call{value: 200 ether}("");
        require(success);
        
        // Record balances
        uint256 aliceBalanceBefore = alice.balance;
        uint256 bobBalanceBefore = bob.balance;
        uint256 carolBalanceBefore = carol.balance;
        
        // Release to everyone
        splitter.releaseAll();
        
        // Check everyone got paid
        assertEq(alice.balance, aliceBalanceBefore + 100 ether);   // 50% of 200
        assertEq(bob.balance, bobBalanceBefore + 60 ether);        // 30% of 200
        assertEq(carol.balance, carolBalanceBefore + 40 ether);    // 20% of 200
        
        // All pending should be 0
        assertEq(splitter.pendingPayment(alice), 0);
        assertEq(splitter.pendingPayment(bob), 0);
        assertEq(splitter.pendingPayment(carol), 0);
    }

    /// @notice Test 5: Multiple fee deposits accumulate
    function testAccumulatedFees() public {
        // First batch of fees: 100 FSH
        vm.prank(feeSource);
        (bool success1, ) = address(splitter).call{value: 100 ether}("");
        require(success1);
        
        // Alice claims her 50
        splitter.release(alice);
        assertEq(alice.balance, 50 ether);
        
        // Second batch of fees: 200 FSH
        vm.prank(feeSource);
        (bool success2, ) = address(splitter).call{value: 200 ether}("");
        require(success2);
        
        // Alice's new pending = 50% of the NEW 200 = 100
        assertEq(splitter.pendingPayment(alice), 100 ether);
        
        // Bob never claimed, so he has 30% of total 300 = 90
        assertEq(splitter.pendingPayment(bob), 90 ether);
    }

    /// @notice Test 6: Cannot release if no payment due
    function testCannotReleaseZero() public {
        // No fees sent yet
        vm.expectRevert("No payment due");
        splitter.release(alice);
    }

    /// @notice Test 7: Partial releases work correctly
    function testPartialRelease() public {
        // Send 1000 FSH in fees
        vm.prank(feeSource);
        (bool success, ) = address(splitter).call{value: 1000 ether}("");
        require(success);
        
        // Alice releases
        splitter.release(alice);
        assertEq(alice.balance, 500 ether);  // 50% of 1000
        
        // More fees come in: 500 FSH
        vm.prank(feeSource);
        (bool success2, ) = address(splitter).call{value: 500 ether}("");
        require(success2);
        
        // Alice should have 50% of the NEW 500 = 250
        assertEq(splitter.pendingPayment(alice), 250 ether);
        
        splitter.release(alice);
        assertEq(alice.balance, 750 ether);  // 500 + 250
    }

    /// @notice Test 8: Different share ratios work
    function testDifferentShareRatio() public {
        // Deploy with different ratios: 1:1:1 (equal split)
        address[] memory payees = new address[](3);
        payees[0] = alice;
        payees[1] = bob;
        payees[2] = carol;
        
        uint256[] memory shares = new uint256[](3);
        shares[0] = 1;  // Equal shares
        shares[1] = 1;
        shares[2] = 1;
        
        FeeSplitter equalSplitter = new FeeSplitter(payees, shares);
        
        // Send 90 FSH
        (bool success, ) = address(equalSplitter).call{value: 90 ether}("");
        require(success);
        
        // Everyone gets 30 FSH (1/3 each)
        assertEq(equalSplitter.pendingPayment(alice), 30 ether);
        assertEq(equalSplitter.pendingPayment(bob), 30 ether);
        assertEq(equalSplitter.pendingPayment(carol), 30 ether);
    }

    /// @notice Test 9: Events are emitted
    function testPaymentReceivedEvent() public {
        vm.prank(feeSource);
        
        vm.expectEmit(true, false, false, true);
        emit FeeSplitter.PaymentReceived(feeSource, 50 ether);
        
        (bool success, ) = address(splitter).call{value: 50 ether}("");
        require(success);
    }

    /// @notice Test 10: Release event
    function testPaymentReleasedEvent() public {
        vm.prank(feeSource);
        (bool success, ) = address(splitter).call{value: 100 ether}("");
        require(success);
        
        vm.expectEmit(true, false, false, true);
        emit FeeSplitter.PaymentReleased(alice, 50 ether);
        
        splitter.release(alice);
    }

    /// @notice Test 11: Real-world scenario - weekly fee distribution
    function testWeeklyDistribution() public {
        console.log("=== Week 1 ===");
        
        // Week 1: 500 FSH in transaction fees
        vm.prank(feeSource);
        (bool success1, ) = address(splitter).call{value: 500 ether}("");
        require(success1);
        
        console.log("Alice pending:", splitter.pendingPayment(alice) / 1 ether);
        console.log("Bob pending:", splitter.pendingPayment(bob) / 1 ether);
        console.log("Carol pending:", splitter.pendingPayment(carol) / 1 ether);
        
        // Distribute at end of week
        splitter.releaseAll();
        
        console.log("\n=== Week 2 ===");
        
        // Week 2: 800 FSH in fees
        vm.prank(feeSource);
        (bool success2, ) = address(splitter).call{value: 800 ether}("");
        require(success2);
        
        console.log("Alice pending:", splitter.pendingPayment(alice) / 1 ether);
        console.log("Bob pending:", splitter.pendingPayment(bob) / 1 ether);
        console.log("Carol pending:", splitter.pendingPayment(carol) / 1 ether);
        
        // Distribute again
        splitter.releaseAll();
        
        console.log("\n=== Final Balances ===");
        console.log("Alice total:", alice.balance / 1 ether, "FSH");
        console.log("Bob total:", bob.balance / 1 ether, "FSH");
        console.log("Carol total:", carol.balance / 1 ether, "FSH");
        
        // Verify totals
        assertEq(alice.balance, 650 ether);   // 50% of 1300
        assertEq(bob.balance, 390 ether);     // 30% of 1300
        assertEq(carol.balance, 260 ether);   // 20% of 1300
    }

    /// @notice Test 12: Fuzz test with random fee amounts
    function testFuzzFeeSplitting(uint96 feeAmount) public {
        vm.assume(feeAmount > 100);  // Avoid dust amounts
        
        // Send random fee amount
        vm.deal(feeSource, feeAmount);
        vm.prank(feeSource);
        (bool success, ) = address(splitter).call{value: feeAmount}("");
        require(success);
        
        // Calculate expected shares (with rounding)
        uint256 aliceShare = (uint256(feeAmount) * 50) / 100;
        uint256 bobShare = (uint256(feeAmount) * 30) / 100;
        uint256 carolShare = (uint256(feeAmount) * 20) / 100;
        
        // Check pending amounts match (allowing for rounding)
        assertApproxEqAbs(splitter.pendingPayment(alice), aliceShare, 1);
        assertApproxEqAbs(splitter.pendingPayment(bob), bobShare, 1);
        assertApproxEqAbs(splitter.pendingPayment(carol), carolShare, 1);
    }
}

