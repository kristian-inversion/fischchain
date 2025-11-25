import { expect } from "chai";
import { ethers } from "hardhat";
import { Treasury } from "../../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";
import { time } from "@nomicfoundation/hardhat-network-helpers";

describe("Treasury - Complete Testing Suite", function () {
  let treasury: Treasury;
  let owner: SignerWithAddress;
  let alice: SignerWithAddress;
  let bob: SignerWithAddress;

  const DAILY_LIMIT = ethers.parseEther("100");

  beforeEach(async function () {
    [owner, alice, bob] = await ethers.getSigners();

    const TreasuryFactory = await ethers.getContractFactory("Treasury");
    treasury = (await TreasuryFactory.deploy(owner.address, DAILY_LIMIT)) as unknown as Treasury;
    await treasury.waitForDeployment();

    // Fund the treasury
    await owner.sendTransaction({
      to: await treasury.getAddress(),
      value: ethers.parseEther("1000"),
    });
  });

  describe("Deployment", function () {
    it("Should set the correct owner", async function () {
      expect(await treasury.governance()).to.equal(owner.address);
    });

    it("Should set the correct daily limit", async function () {
      expect(await treasury.dailyLimit()).to.equal(DAILY_LIMIT);
    });

    it("Should start with zero withdrawn today", async function () {
      expect(await treasury.spentToday()).to.equal(0);
    });

    it("Should receive FSH", async function () {
      const balance = await ethers.provider.getBalance(
        await treasury.getAddress()
      );
      expect(balance).to.equal(ethers.parseEther("1000"));
    });
  });

  describe("Withdrawals", function () {
    it("Should allow owner to withdraw within limit", async function () {
      const balanceBefore = await ethers.provider.getBalance(owner.address);

      const tx = await treasury.withdraw(owner.address, ethers.parseEther("50"), "Test withdrawal");
      const receipt = await tx.wait();
      const gasCost = receipt!.gasUsed * receipt!.gasPrice;

      const balanceAfter = await ethers.provider.getBalance(owner.address);
      expect(balanceAfter).to.equal(
        balanceBefore + ethers.parseEther("50") - gasCost
      );
    });

    it("Should emit Withdrawn event", async function () {
      await expect(treasury.withdraw(owner.address, ethers.parseEther("50"), "Test withdrawal"))
        .to.emit(treasury, "Withdrawn")
        .withArgs(owner.address, ethers.parseEther("50"));
    });

    it("Should track withdrawn amount", async function () {
      await treasury.withdraw(owner.address, ethers.parseEther("30"), "Test withdrawal");
      expect(await treasury.spentToday()).to.equal(ethers.parseEther("30"));

      await treasury.withdraw(owner.address, ethers.parseEther("20"), "Test withdrawal" );
      expect(await treasury.spentToday()).to.equal(ethers.parseEther("50"));
    });

    it("Should revert when exceeding daily limit", async function () {
      await treasury.withdraw(owner.address, ethers.parseEther("90"), "Test withdrawal");

      await expect(
        treasury.withdraw(owner.address, ethers.parseEther("20"), "Test withdrawal")
      ).to.be.revertedWith("Exceeds daily limit");
    });

    it("Should reject non-owner withdrawals", async function () {
      await expect(
        treasury.connect(alice).withdraw(owner.address, ethers.parseEther("10"), "Test withdrawal")
      ).to.be.revertedWith("Only owner");
    });

    it("Should revert when withdrawing more than balance", async function () {
      await expect(
        treasury.withdraw(owner.address, ethers.parseEther("2000"), "Test withdrawal")
      ).to.be.revertedWith("Insufficient balance");
    });

    it("Should revert when withdrawing zero", async function () {
      await expect(treasury.withdraw(owner.address, 0, "Test withdrawal")).to.be.revertedWith(
        "Must withdraw positive amount"
      );
    });
  });

  describe("Daily Limit Reset", function () {
    it("Should reset daily limit after 24 hours", async function () {
      // Withdraw up to limit
      await treasury.withdraw(owner.address, ethers.parseEther("100"), "Test withdrawal");
      expect(await treasury.spentToday()).to.equal(ethers.parseEther("100"));

      // Can't withdraw more
      await expect(
        treasury.withdraw(owner.address, ethers.parseEther("1"), "Test withdrawal")
      ).to.be.revertedWith("Exceeds daily limit");

      // Fast forward 24 hours + 1 second
      await time.increase(24 * 60 * 60 + 1);

      // Should be able to withdraw again
      await treasury.withdraw(owner.address, ethers.parseEther("50"), "Test withdrawal");
      expect(await treasury.spentToday()).to.equal(ethers.parseEther("50"));
    });

    it("Should track multiple days correctly", async function () {
      // Day 1
      await treasury.withdraw(owner.address, ethers.parseEther("60"), "Test withdrawal");
      expect(await treasury.spentToday()).to.equal(ethers.parseEther("60"));

      // Day 2
      await time.increase(24 * 60 * 60 + 1);
      await treasury.withdraw(owner.address, ethers.parseEther("80"), "Test withdrawal");
      expect(await treasury.spentToday()).to.equal(ethers.parseEther("80"));

      // Day 3
      await time.increase(24 * 60 * 60 + 1);
      await treasury.withdraw(owner.address, ethers.parseEther("100"), "Test withdrawal");
      expect(await treasury.spentToday()).to.equal(ethers.parseEther("100"));
    });
  });

  describe("Daily Limit Updates", function () {
    it("Should allow owner to update daily limit", async function () {
      const newLimit = ethers.parseEther("200");
      await treasury.setDailyLimit(newLimit);

      expect(await treasury.dailyLimit()).to.equal(newLimit);
    });

    it("Should emit DailyLimitUpdated event", async function () {
      const newLimit = ethers.parseEther("200");

      await expect(treasury.setDailyLimit(newLimit))
        .to.emit(treasury, "DailyLimitUpdated")
        .withArgs(DAILY_LIMIT, newLimit);
    });

    it("Should allow withdrawals up to new limit", async function () {
      await treasury.setDailyLimit(ethers.parseEther("200"));
      await treasury.withdraw(owner.address, ethers.parseEther("150"), "Test withdrawal");

      expect(await treasury.spentToday()).to.equal(ethers.parseEther("150"));
    }); 

    it("Should reject non-owner limit updates", async function () {
      await expect(
        treasury.connect(alice).setDailyLimit(ethers.parseEther("200"))
      ).to.be.revertedWith("Only owner");
    });

    it("Should reject zero limit", async function () {
      await expect(treasury.setDailyLimit(0)).to.be.revertedWith(
        "Limit must be positive"
      );
    });
  });

  describe("Ownership Transfer", function () {
    it("Should allow owner to transfer ownership", async function () {
      await treasury.transferGovernance(alice.address);
      expect(await treasury.governance()).to.equal(alice.address);
    });

    it("Should emit OwnershipTransferred event", async function () {
      await expect(treasury.transferGovernance(alice.address))
        .to.emit(treasury, "OwnershipTransferred")
        .withArgs(owner.address, alice.address);
    });

    it("Should allow new owner to withdraw", async function () {
      await treasury.transferGovernance(alice.address);

      const balanceBefore = await ethers.provider.getBalance(alice.address);
      const tx = await treasury.connect(alice).withdraw(alice.address, ethers.parseEther("50"), "Test withdrawal");
      const receipt = await tx.wait();
      const gasCost = receipt!.gasUsed * receipt!.gasPrice;

      const balanceAfter = await ethers.provider.getBalance(alice.address);
      expect(balanceAfter).to.equal(
        balanceBefore + ethers.parseEther("50") - gasCost
      );
    });

    it("Should prevent old owner from withdrawing", async function () {
      await treasury.transferGovernance(alice.address);

      await expect(
        treasury.connect(owner).withdraw(owner.address, ethers.parseEther("10"), "Test withdrawal")
      ).to.be.revertedWith("Only owner");
    });

    it("Should reject non-owner ownership transfer", async function () {
      await expect(
        treasury.connect(alice).transferGovernance(bob.address)
      ).to.be.revertedWith("Only owner");
    });

    it("Should reject transfer to zero address", async function () {
      await expect(
        treasury.transferGovernance(ethers.ZeroAddress)
      ).to.be.revertedWith("Invalid new owner");
    });
  });

  describe("Receiving Funds", function () {
    it("Should receive FSH via send", async function () {
      const balanceBefore = await ethers.provider.getBalance(
        await treasury.getAddress()
      );

      await alice.sendTransaction({
        to: await treasury.getAddress(),
        value: ethers.parseEther("500"),
      });

      const balanceAfter = await ethers.provider.getBalance(
        await treasury.getAddress()
      );
      expect(balanceAfter).to.equal(balanceBefore + ethers.parseEther("500"));
    });

    it("Should emit FundsReceived event", async function () {
      await expect(
        alice.sendTransaction({
          to: await treasury.getAddress(),
          value: ethers.parseEther("100"),
        })
      )
        .to.emit(treasury, "FundsReceived")
        .withArgs(alice.address, ethers.parseEther("100"));
    });
  });

  describe("Real-World Scenario", function () {
    it("Should simulate monthly treasury management", async function () {
      console.log("\n=== Treasury Management Simulation ===\n");

      // Initial balance
      const initialBalance = await ethers.provider.getBalance(
        await treasury.getAddress()
      );
      console.log("Initial balance:", ethers.formatEther(initialBalance), "FSH");

      // Week 1: Withdraw for operations
      console.log("\n--- Week 1 ---");
      await treasury.withdraw(owner.address, ethers.parseEther("80"), "Test withdrawal");
      console.log("Withdrew 80 FSH for operations");
      console.log(
        "Withdrawn today:",
        ethers.formatEther(await treasury.spentToday())
      );

      // Week 2: Try to exceed limit (should fail)
      await time.increase(7 * 24 * 60 * 60); // 7 days
      console.log("\n--- Week 2 ---");
      await treasury.withdraw(owner.address, ethers.parseEther("100"), "Test withdrawal");
      console.log("Withdrew 100 FSH");

      // More funds come in
      await alice.sendTransaction({
        to: await treasury.getAddress(),
        value: ethers.parseEther("300"),
      });
      console.log("Received 300 FSH from fees");

      // Week 3: Increase limit for special expense
      await time.increase(7 * 24 * 60 * 60);
      console.log("\n--- Week 3 ---");
      await treasury.setDailyLimit(ethers.parseEther("200"));
      console.log("Increased daily limit to 200 FSH");

      await treasury.withdraw(owner.address, ethers.parseEther("150"), "Test withdrawal");
      console.log("Withdrew 150 FSH for special expense");

      // Final balance
      const finalBalance = await ethers.provider.getBalance(
        await treasury.getAddress()
      );
      console.log("\nFinal balance:", ethers.formatEther(finalBalance), "FSH");

      // Verify final state
      expect(await treasury.dailyLimit()).to.equal(ethers.parseEther("200"));
    });
  });
});

