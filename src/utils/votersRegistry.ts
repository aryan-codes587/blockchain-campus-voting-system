import { VoterDetail } from "../types";
import bundledVotersCsv from "../../voters.csv?raw";
import votingSolRaw from "../../contracts/Voting.sol?raw";
import deployJsRaw from "../../scripts/deploy.js?raw";
import hardhatConfigRaw from "../../hardhat.config.js?raw";
import contractDataJson from "../contracts/contractData.json";

export function parseVotersCsv(raw: string): VoterDetail[] {
  const cleanRaw = raw.replace(/^\uFEFF/, "");
  const lines = cleanRaw.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length <= 1) {
    return [];
  }

  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const rollIdx = headers.findIndex((h) => h.includes("roll") || h === "id");
  const addrIdx = headers.findIndex(
    (h) => h.includes("address") || h.includes("wallet")
  );
  const nameIdx = headers.findIndex((h) => h === "name" || h.includes("name"));
  const emailIdx = headers.findIndex((h) => h.includes("email"));
  const deptIdx = headers.findIndex((h) => h.includes("dept") || h.includes("department"));
  const roleIdx = headers.findIndex((h) => h.includes("role"));

  return lines.slice(1).map((line, index) => {
    const parts = line.split(",").map((p) => p.trim());
    const rollNumber = rollIdx !== -1 ? parts[rollIdx] : `CO22D00${index + 1}`;
    const address = addrIdx !== -1 ? parts[addrIdx] : parts[1] || parts[0] || "";
    const name = nameIdx !== -1 ? parts[nameIdx] : parts[2] || "Unnamed Voter";
    const email = emailIdx !== -1 ? parts[emailIdx] : parts[3] || "N/A";
    const department = deptIdx !== -1 ? parts[deptIdx] : parts[4] || "General";
    const role = roleIdx !== -1 ? parts[roleIdx] : parts[5] || "Voter";

    return {
      rollNumber: rollNumber || `CO22D00${index + 1}`,
      address: address || "",
      name: name || "Unnamed Voter",
      email: email || "N/A",
      department: department || "General",
      role: role || "Voter",
    };
  });
}

export const BUNDLED_RAW_CSV: string = bundledVotersCsv;
export const BUNDLED_VOTERS: VoterDetail[] = parseVotersCsv(bundledVotersCsv);

export const BUNDLED_PROJECT_FILES: Record<string, string> = {
  "contracts/Voting.sol": votingSolRaw,
  "scripts/deploy.js": deployJsRaw,
  "hardhat.config.js": hardhatConfigRaw,
  "voters.csv": bundledVotersCsv,
  "src/contracts/contractData.json": JSON.stringify(contractDataJson, null, 2),
};
