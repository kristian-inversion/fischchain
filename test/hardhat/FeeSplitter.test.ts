import { expect } from "chai";
import { ethers } from "hardhat";
import { FeeSplitter } from "../../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("FeeSplitter - Complete Testing Suite", function () {
  let splitter: FeeSplitter;
  let deployer: SignerWithAddress;
  let treasury: SignerWithAddress;
  let team: SignerWithAddress;
  let community: SignerWithAddress;
  let feeSource: SignerWithAddress;

  beforeEach(async function () {
    [deployer, treasury, team, community, feeSource] = await ethers.getSigners();

    // Deploy FeeSplitter with 50:30:20 split
    const FeeSplitterFactory = await ethers.getContractFactory("FeeSplitter");
    splitter = (await FeeSplitterFactory.deploy(
      [treasury.address, team.address, community.address],
      [50, 30, 20]
    )) as unknown as FeeSplitter;
    await splitter.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set up payees correctly", async function () {
      expect(await splitter.payeeCount()).to.equal(3);
      expect(await splitter.totalShares()).to.equal(100);
      expect(await splitter.totalReleased()).to.equal(0);
    });

    it("Should have correct payee info", async function () {
      const [account0, shares0] = await splitter.getPayee(0);
      expect(account0).to.equal(treasury.address);
      expect(shares0).to.equal(50);

      const [account1, shares1] = await splitter.getPayee(1);
      expect(account1).to.equal(team.address);
      expect(shares1).to.equal(30);
    });
  });

  describe("Receiving Fees", function () {
    it("Should receive fees via send", async function () {
      const tx = await feeSource.sendTransaction({
        to: await splitter.getAddress(),
        value: ethers.parseEther("100"),
      });
      await tx.wait();

      const balance = await ethers.provider.getBalance(await splitter.getAddress());
      expect(balance).to.equal(ethers.parseEther("100"));
    });

    it("Should emit PaymentReceived event", async function () {
      await expect(
        feeSource.sendTransaction({
          to: await splitter.getAddress(),
          value: ethers.parseEther("50"),
        })
      )
        .to.emit(splitter, "PaymentReceived")
        .withArgs(feeSource.address, ethers.parseEther("50"));
    });

    it("Should calculate pending payments correctly", async function () {
      await feeSource.sendTransaction({
        to: await splitter.getAddress(),
        value: ethers.parseEther("100"),
      });

      expect(await splitter.pendingPayment(treasury.address)).to.equal(
        ethers.parseEther("50")
      ); // 50%
      expect(await splitter.pendingPayment(team.address)).to.equal(
        ethers.parseEther("30")
      ); // 30%
      expect(await splitter.pendingPayment(community.address)).to.equal(
        ethers.parseEther("20")
      ); // 20%
    });
  });

  describe("Releasing Payments", function () {
    beforeEach(async function () {
      // Send 100 FSH to splitter
      await feeSource.sendTransaction({
        to: await splitter.getAddress(),
        value: ethers.parseEther("100"),
      });
    });

    it("Should release payment to individual", async function () {
      const balanceBefore = await ethers.provider.getBalance(treasury.address);

      await splitter.release(treasury.address);

      const balanceAfter = await ethers.provider.getBalance(treasury.address);
      expect(balanceAfter).to.equal(balanceBefore + ethers.parseEther("50"));
    });

    it("Should emit PaymentReleased event", async function () {
      await expect(splitter.release(treasury.address))
        .to.emit(splitter, "PaymentReleased")
        .withArgs(treasury.address, ethers.parseEther("50"));
    });

    it("Should update released amounts", async function () {
      await splitter.release(treasury.address);

      const [, , released] = await splitter.getPayee(0);
      expect(released).to.equal(ethers.parseEther("50"));
      expect(await splitter.totalReleased()).to.equal(ethers.parseEther("50"));
    });

    it("Should release to all payees", async function () {
      const treasuryBefore = await ethers.provider.getBalance(treasury.address);
      const teamBefore = await ethers.provider.getBalance(team.address);
      const communityBefore = await ethers.provider.getBalance(community.address);

      await splitter.releaseAll();

      expect(await ethers.provider.getBalance(treasury.address)).to.equal(
        treasuryBefore + ethers.parseEther("50")
      );
      expect(await ethers.provider.getBalance(team.address)).to.equal(
        teamBefore + ethers.parseEther("30")
      );
      expect(await ethers.provider.getBalance(community.address)).to.equal(
        communityBefore + ethers.parseEther("20")
      );
    });

    it("Should revert when no payment due", async function () {
      await splitter.release(treasury.address); // Release once
      await expect(splitter.release(treasury.address)).to.be.revertedWith(
        "No payment due"
      );
    });
  });

  describe("Multiple Fee Batches", function () {
    it("Should accumulate fees correctly", async function () {
      // First batch
      await feeSource.sendTransaction({
        to: await splitter.getAddress(),
        value: ethers.parseEther("100"),
      });

      await splitter.release(treasury.address); // Treasury claims 50

      // Second batch
      await feeSource.sendTransaction({
        to: await splitter.getAddress(),
        value: ethers.parseEther("200"),
      });

      // Treasury should have 50% of new 200 = 100
      expect(await splitter.pendingPayment(treasury.address)).to.equal(
        ethers.parseEther("100")
      );

      // Team never claimed, should have 30% of total 300 = 90
      expect(await splitter.pendingPayment(team.address)).to.equal(
        ethers.parseEther("90")
      );
    });

    it("Should handle many small payments", async function () {
      // Send 10 payments of 10 FSH each
      for (let i = 0; i < 10; i++) {
        await feeSource.sendTransaction({
          to: await splitter.getAddress(),
          value: ethers.parseEther("10"),
        });
      }

      // Total = 100 FSH
      expect(await splitter.pendingPayment(treasury.address)).to.equal(
        ethers.parseEther("50")
      );
      expect(await splitter.pendingPayment(team.address)).to.equal(
        ethers.parseEther("30")
      );
      expect(await splitter.pendingPayment(community.address)).to.equal(
        ethers.parseEther("20")
      );
    });
  });

  describe("Edge Cases", function () {
    it("Should handle very small amounts", async function () {
      await feeSource.sendTransaction({
        to: await splitter.getAddress(),
        value: 100, // 100 wei
      });

      // 50% of 100 = 50 wei
      expect(await splitter.pendingPayment(treasury.address)).to.equal(50);
    });

    it("Should handle large amounts", async function () {
      const largeAmount = ethers.parseEther("1000000");
      await feeSource.sendTransaction({
        to: await splitter.getAddress(),
        value: largeAmount,
      });

      expect(await splitter.pendingPayment(treasury.address)).to.equal(
        ethers.parseEther("500000")
      );
    });

    it("Should revert for non-existent payee", async function () {
      await expect(
        splitter.pendingPayment(deployer.address)
      ).to.be.revertedWith("Account not found");
    });
  });

  describe("Real-World Scenario", function () {
    it("Should simulate weekly fee distribution", async function () {
      console.log("\n=== Week 1 ===");

      // Week 1: 500 FSH in fees
      await feeSource.sendTransaction({
        to: await splitter.getAddress(),
        value: ethers.parseEther("500"),
      });

      console.log(
        "Treasury pending:",
        ethers.formatEther(await splitter.pendingPayment(treasury.address))
      );
      console.log(
        "Team pending:",
        ethers.formatEther(await splitter.pendingPayment(team.address))
      );

      // Distribute
      await splitter.releaseAll();

      console.log("\n=== Week 2 ===");

      // Week 2: 800 FSH in fees
      await feeSource.sendTransaction({
        to: await splitter.getAddress(),
        value: ethers.parseEther("800"),
      });

      console.log(
        "Treasury pending:",
        ethers.formatEther(await splitter.pendingPayment(treasury.address))
      );

      // Verify totals
      const treasuryTotal =
        (await ethers.provider.getBalance(treasury.address)) -
        ethers.parseEther("10000"); // Subtract initial balance
      const teamTotal =
        (await ethers.provider.getBalance(team.address)) -
        ethers.parseEther("10000");

      console.log("\nTreasury total received:", ethers.formatEther(treasuryTotal));
      console.log("Team total received:", ethers.formatEther(teamTotal));

      // Treasury should have 50% of 500 = 250 from week 1
      // Plus pending 50% of 800 = 400 from week 2
      expect(await splitter.pendingPayment(treasury.address)).to.equal(
        ethers.parseEther("400")
      );
    });
  });
});

