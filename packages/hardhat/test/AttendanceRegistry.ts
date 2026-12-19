import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.create();

async function deployFixture() {
  const [, visitor] = await ethers.getSigners();
  const registry = await ethers.deployContract("AttendanceRegistry");
  await registry.waitForDeployment();
  return { registry, visitor };
}

describe("AttendanceRegistry", function () {
  it("stores present and absent statuses and updates both totals", async function () {
    const { registry } = await networkHelpers.loadFixture(deployFixture);
    expect(await registry.getStatus(101)).to.equal(0n);
    await registry.recordAttendance(101, true);
    await registry.recordAttendance(102, false);
    expect(await registry.getStatus(101)).to.equal(1n);
    expect(await registry.getStatus(102)).to.equal(2n);
    expect(await registry.getTotals()).to.deep.equal([1n, 1n]);
  });

  it("emits AttendanceRecorded with the student number and status", async function () {
    const { registry } = await networkHelpers.loadFixture(deployFixture);
    await expect(registry.recordAttendance(101, false))
      .to.emit(registry, "AttendanceRecorded")
      .withArgs(101n, 2n);
  });

  it("rejects a write from a different wallet", async function () {
    const { registry, visitor } = await networkHelpers.loadFixture(deployFixture);
    await expect(registry.connect(visitor).recordAttendance(101, true)).to.be.revertedWith("Only instructor");
    expect(await registry.getStatus(101)).to.equal(0n);
  });

  it("keeps the original status when the instructor tries to record it again", async function () {
    const { registry } = await networkHelpers.loadFixture(deployFixture);
    await registry.recordAttendance(101, true);
    await expect(registry.recordAttendance(101, false)).to.be.revertedWith("Attendance already recorded");
    expect(await registry.getStatus(101)).to.equal(1n);
    expect(await registry.getTotals()).to.deep.equal([1n, 0n]);
  });

  it("rejects a zero student number", async function () {
    const { registry } = await networkHelpers.loadFixture(deployFixture);
    await expect(registry.recordAttendance(0, true)).to.be.revertedWith("Student ID is zero");
    expect(await registry.getTotals()).to.deep.equal([0n, 0n]);
  });
});
