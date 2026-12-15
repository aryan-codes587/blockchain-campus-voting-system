import hre from "hardhat";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  console.log("\n=======================================================");
  console.log("🚀 DEPLOYING MINIMALIST BLOCKCHAIN VOTING SMART CONTRACT");
  console.log("=======================================================\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log(`👤 Deployer Account: ${deployer.address}`);
  
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log(`💰 Deployer Balance: ${hre.ethers.formatEther(balance)} ETH\n`);

  const electionName = "2026 Student Council Presidential Election";
  const initialCandidates = ["Alice Johnson", "Bob Vance", "Charlie Chaplin"];

  console.log(`📋 Election: ${electionName}`);
  console.log(`👥 Initial Candidates: ${initialCandidates.join(", ")}`);

  // Deploy Voting smart contract
  const Voting = await hre.ethers.getContractFactory("Voting");
  const votingContract = await Voting.deploy(electionName, initialCandidates);
  await votingContract.waitForDeployment();

  const contractAddress = await votingContract.getAddress();
  console.log(`\n✅ Voting Smart Contract Deployed to: ${contractAddress}`);

  // Read voters from voters.csv file
  const csvPath = path.join(__dirname, "..", "voters.csv");
  let authorizedCount = 0;

  if (fs.existsSync(csvPath)) {
    console.log("\n📄 Reading student voter registry from voters.csv...");
    const csvData = fs.readFileSync(csvPath, "utf8");
    const lines = csvData.split(/\r?\n/).filter((line) => line.trim().length > 0);

    // Skip header line (roll_number,address,name,email,department,role)
    const rows = lines.slice(1);

    for (const row of rows) {
      const parts = row.split(",").map((p) => p.trim());
      if (parts.length >= 2) {
        const rollNumber = parts[0];
        const addr = parts[1];
        const name = parts[2] || "Voter";
        const dept = parts[4] || "General";

        if (hre.ethers.isAddress(addr)) {
          const tx = await votingContract.authorizeVoter(rollNumber, addr, name, dept);
          await tx.wait();
          authorizedCount++;
          console.log(`  ✓ Authorized: [${rollNumber}] ${name} (${dept}) -> ${addr}`);
        } else {
          console.log(`  ✗ [SKIP INVALID ADDRESS] ${addr} (Roll: ${rollNumber})`);
        }
      }
    }
    console.log(`\n🎉 Total Voters Authorized on Smart Contract: ${authorizedCount}`);
  } else {
    console.log("⚠️  Warning: voters.csv file not found at " + csvPath);
  }

  // Export deployment info and ABI directly for frontend integration
  const artifactPath = path.join(__dirname, "..", "artifacts", "contracts", "Voting.sol", "Voting.json");
  let abi = [];
  if (fs.existsSync(artifactPath)) {
    const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
    abi = artifact.abi;
  }

  const outputDir = path.join(__dirname, "..", "src", "contracts");
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const contractData = {
    address: contractAddress,
    network: "localhost",
    chainId: 31337,
    electionName,
    deployedAt: new Date().toISOString(),
    deployer: deployer.address,
    authorizedVotersCount: authorizedCount,
    abi,
  };

  const outputPath = path.join(outputDir, "contractData.json");
  fs.writeFileSync(outputPath, JSON.stringify(contractData, null, 2), "utf8");
  console.log(`💾 Frontend Contract config saved to: src/contracts/contractData.json`);

  console.log("\n=======================================================");
  console.log("✨ DEPLOYMENT COMPLETE! FRONTEND IS NOW READY TO RUN.");
  console.log("=======================================================\n");
}

main().catch((error) => {
  console.error("❌ Deployment failed:", error);
  process.exitCode = 1;
});
