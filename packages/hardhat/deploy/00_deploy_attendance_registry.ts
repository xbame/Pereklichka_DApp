import { artifacts, deployScript } from "../rocketh/deploy.js";

export default deployScript(async env => {
  const { deployer } = env.namedAccounts;
  const registry = await env.deploy("AttendanceRegistry", {
    account: deployer,
    artifact: artifacts.AttendanceRegistry,
    args: [],
  });
  console.log(`AttendanceRegistry: ${registry.address}`);
  console.log(`Instructor: ${deployer}`);
}, { tags: ["AttendanceRegistry"] });
