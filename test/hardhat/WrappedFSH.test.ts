import { expect } from "chai";
import { ethers } from "hardhat";
import { WrappedFSH } from "../../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("WrappedFSH - Learn how FSH wrapping works", function () {
  let wfsh: WrappedFSH;
  let owner: SignerWithAddress;
  let alice: SignerWithAddress;
  let bob: SignerWithAddress;

  beforeEach(async function () {
    // Get signers
    [owner, alice, bob] = await ethers.getSigners();

    // Deploy WrappedFSH contract
    const WrappedFSHFactory = await ethers.getContractFactory("WrappedFSH");
    wfsh = (await WrappedFSHFactory.deploy()) as unknown as WrappedFSH;
    await wfsh.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should have correct name and symbol", async function () {
      expect(await wfsh.name()).to.equal("Wrapped FSH");
      expect(await wfsh.symbol()).to.equal("WFSH");
    });

    it("Should start with zero total supply", async function () {
      expect(await wfsh.totalSupply()).to.equal(0);
    });
  });

  describe("Deposit (Wrapping FSH)", function () {
    it("Should wrap FSH into WFSH via deposit()", async function () {
      const depositAmount = ethers.parseEther("10");

      // Before deposit
      const balanceBefore = await ethers.provider.getBalance(alice.address);
      expect(await wfsh.balanceOf(alice.address)).to.equal(0);

      // Alice deposits 10 FSH
      const tx = await wfsh.connect(alice).deposit({ value: depositAmount });
      await tx.wait();

      // After deposit
      expect(await wfsh.balanceOf(alice.address)).to.equal(depositAmount);
      expect(await wfsh.totalSupply()).to.equal(depositAmount);

      // Alice should have less FSH (deposit amount + gas)
      const balanceAfter = await ethers.provider.getBalance(alice.address);
      expect(balanceAfter).to.be.lessThan(balanceBefore);
    });

    it("Should wrap FSH by sending directly to contract", async function () {
      const depositAmount = ethers.parseEther("5");

      // Send FSH directly (triggers receive() function)
      const tx = await alice.sendTransaction({
        to: await wfsh.getAddress(),
        value: depositAmount,
      });
      await tx.wait();

      // Alice should have WFSH
      expect(await wfsh.balanceOf(alice.address)).to.equal(depositAmount);
    });

    it("Should emit Deposit event", async function () {
      const depositAmount = ethers.parseEther("10");

      await expect(wfsh.connect(alice).deposit({ value: depositAmount }))
        .to.emit(wfsh, "Deposit")
        .withArgs(alice.address, depositAmount);
    });

    it("Should reject zero deposit", async function () {
      await expect(
        wfsh.connect(alice).deposit({ value: 0 })
      ).to.be.revertedWith("Must send FSH to wrap");
    });

    it("Should handle multiple deposits", async function () {
      // First deposit
      await wfsh.connect(alice).deposit({ value: ethers.parseEther("10") });
      expect(await wfsh.balanceOf(alice.address)).to.equal(ethers.parseEther("10"));

      // Second deposit
      await wfsh.connect(alice).deposit({ value: ethers.parseEther("5") });
      expect(await wfsh.balanceOf(alice.address)).to.equal(ethers.parseEther("15"));
    });
  });

  describe("Withdraw (Unwrapping WFSH)", function () {
    beforeEach(async function () {
      // Alice wraps 20 FSH first
      await wfsh.connect(alice).deposit({ value: ethers.parseEther("20") });
    });

    it("Should unwrap WFSH back to FSH", async function () {
      const withdrawAmount = ethers.parseEther("10");
      const balanceBefore = await ethers.provider.getBalance(alice.address);

      // Withdraw 10 WFSH
      const tx = await wfsh.connect(alice).withdraw(withdrawAmount);
      const receipt = await tx.wait();
      const gasUsed = receipt!.gasUsed * receipt!.gasPrice;

      // Check WFSH balance decreased
      expect(await wfsh.balanceOf(alice.address)).to.equal(ethers.parseEther("10"));

      // Check FSH balance increased (minus gas)
      const balanceAfter = await ethers.provider.getBalance(alice.address);
      expect(balanceAfter).to.equal(balanceBefore + withdrawAmount - gasUsed);
    });

    it("Should emit Withdrawal event", async function () {
      const withdrawAmount = ethers.parseEther("10");

      await expect(wfsh.connect(alice).withdraw(withdrawAmount))
        .to.emit(wfsh, "Withdrawal")
        .withArgs(alice.address, withdrawAmount);
    });

    it("Should reject withdrawal of zero", async function () {
      await expect(
        wfsh.connect(alice).withdraw(0)
      ).to.be.revertedWith("Must withdraw positive amount");
    });

    it("Should reject withdrawal exceeding balance", async function () {
      await expect(
        wfsh.connect(alice).withdraw(ethers.parseEther("100"))
      ).to.be.revertedWith("Insufficient WFSH balance");
    });

    it("Should reject withdrawal from account with no WFSH", async function () {
      await expect(
        wfsh.connect(bob).withdraw(ethers.parseEther("1"))
      ).to.be.revertedWith("Insufficient WFSH balance");
    });
  });

  describe("ERC20 Functionality", function () {
    beforeEach(async function () {
      // Alice and Bob both wrap some FSH
      await wfsh.connect(alice).deposit({ value: ethers.parseEther("50") });
      await wfsh.connect(bob).deposit({ value: ethers.parseEther("30") });
    });

    it("Should transfer WFSH between accounts", async function () {
      const transferAmount = ethers.parseEther("10");

      await wfsh.connect(alice).transfer(bob.address, transferAmount);

      expect(await wfsh.balanceOf(alice.address)).to.equal(ethers.parseEther("40"));
      expect(await wfsh.balanceOf(bob.address)).to.equal(ethers.parseEther("40"));
    });

    it("Should approve and transferFrom", async function () {
      const approveAmount = ethers.parseEther("20");
      const transferAmount = ethers.parseEther("15");

      // Alice approves Bob to spend her WFSH
      await wfsh.connect(alice).approve(bob.address, approveAmount);

      // Bob transfers from Alice to himself
      await wfsh.connect(bob).transferFrom(alice.address, bob.address, transferAmount);

      expect(await wfsh.balanceOf(alice.address)).to.equal(ethers.parseEther("35"));
      expect(await wfsh.balanceOf(bob.address)).to.equal(ethers.parseEther("45"));
    });
  });

  describe("Full Cycle Scenarios", function () {
    it("Should handle full wrap → transfer → unwrap cycle", async function () {
      const startBalance = await ethers.provider.getBalance(alice.address);

      // 1. Alice wraps 50 FSH
      await wfsh.connect(alice).deposit({ value: ethers.parseEther("50") });
      expect(await wfsh.balanceOf(alice.address)).to.equal(ethers.parseEther("50"));

      // 2. Alice sends 20 WFSH to Bob
      await wfsh.connect(alice).transfer(bob.address, ethers.parseEther("20"));
      expect(await wfsh.balanceOf(bob.address)).to.equal(ethers.parseEther("20"));

      // 3. Bob unwraps all his WFSH
      const bobStartBalance = await ethers.provider.getBalance(bob.address);
      const tx1 = await wfsh.connect(bob).withdraw(ethers.parseEther("20"));
      const receipt1 = await tx1.wait();
      const gasUsed1 = receipt1!.gasUsed * receipt1!.gasPrice;

      const bobEndBalance = await ethers.provider.getBalance(bob.address);
      expect(bobEndBalance).to.equal(bobStartBalance + ethers.parseEther("20") - gasUsed1);

      // 4. Alice unwraps her remaining WFSH
      await wfsh.connect(alice).withdraw(ethers.parseEther("30"));

      // 5. No WFSH should remain
      expect(await wfsh.totalSupply()).to.equal(0);
    });

    it("Should handle multiple users depositing and withdrawing simultaneously", async function () {
      // Multiple deposits
      await wfsh.connect(alice).deposit({ value: ethers.parseEther("30") });
      await wfsh.connect(bob).deposit({ value: ethers.parseEther("40") });
      await wfsh.connect(owner).deposit({ value: ethers.parseEther("50") });

      // Check total supply
      expect(await wfsh.totalSupply()).to.equal(ethers.parseEther("120"));

      // Partial withdrawals
      await wfsh.connect(alice).withdraw(ethers.parseEther("10"));
      await wfsh.connect(bob).withdraw(ethers.parseEther("20"));

      // Check remaining
      expect(await wfsh.totalSupply()).to.equal(ethers.parseEther("90"));
      expect(await wfsh.balanceOf(alice.address)).to.equal(ethers.parseEther("20"));
      expect(await wfsh.balanceOf(bob.address)).to.equal(ethers.parseEther("20"));
      expect(await wfsh.balanceOf(owner.address)).to.equal(ethers.parseEther("50"));
    });
  });

  describe("Edge Cases", function () {
    it("Should handle very small amounts (1 wei)", async function () {
      await wfsh.connect(alice).deposit({ value: 1 });
      expect(await wfsh.balanceOf(alice.address)).to.equal(1);

      await wfsh.connect(alice).withdraw(1);
      expect(await wfsh.balanceOf(alice.address)).to.equal(0);
    });

    it("Should maintain 1:1 ratio for large amounts", async function () {
      const largeAmount = ethers.parseEther("1000");
      await wfsh.connect(alice).deposit({ value: largeAmount });

      expect(await wfsh.balanceOf(alice.address)).to.equal(largeAmount);
      expect(await wfsh.totalSupply()).to.equal(largeAmount);
    });

    it("Should handle rapid deposit/withdraw cycles", async function () {
      for (let i = 0; i < 5; i++) {
        await wfsh.connect(alice).deposit({ value: ethers.parseEther("10") });
        await wfsh.connect(alice).withdraw(ethers.parseEther("5"));
      }

      // Should have 5 * 5 = 25 WFSH remaining
      expect(await wfsh.balanceOf(alice.address)).to.equal(ethers.parseEther("25"));
    });
  });

  describe("Gas Costs (Educational)", function () {
    it("Should show gas costs for operations", async function () {
      console.log("\n=== Gas Cost Analysis ===");

      // Deposit gas cost
      const depositTx = await wfsh.connect(alice).deposit({ value: ethers.parseEther("10") });
      const depositReceipt = await depositTx.wait();
      console.log("Deposit gas used:", depositReceipt!.gasUsed.toString());

      // Withdraw gas cost
      const withdrawTx = await wfsh.connect(alice).withdraw(ethers.parseEther("5"));
      const withdrawReceipt = await withdrawTx.wait();
      console.log("Withdraw gas used:", withdrawReceipt!.gasUsed.toString());

      // Transfer gas cost
      await wfsh.connect(alice).deposit({ value: ethers.parseEther("10") });
      const transferTx = await wfsh.connect(alice).transfer(bob.address, ethers.parseEther("5"));
      const transferReceipt = await transferTx.wait();
      console.log("Transfer gas used:", transferReceipt!.gasUsed.toString());

      console.log("=========================\n");
    });
  });
});

