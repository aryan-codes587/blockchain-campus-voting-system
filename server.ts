import express from "express";
import fs from "fs";
import path from "path";
import { createServer as createViteServer } from "vite";

const app = express();
// In AI Studio and Cloud Run with Nginx reverse-proxy, Nginx binds to 8080 and proxies to port 3000.
// If process.env.PORT is 8080 (the container outer port for Nginx), the Node app must use port 3000.
function resolvePort(): number {
  const portArgIdx = process.argv.indexOf("--port");
  if (portArgIdx !== -1 && process.argv[portArgIdx + 1]) {
    const parsed = Number(process.argv[portArgIdx + 1]);
    if (!isNaN(parsed) && parsed > 0 && parsed !== 8080) return parsed;
  }
  const envPort = Number(process.env.APP_PORT || process.env.PORT);
  if (!isNaN(envPort) && envPort > 0 && envPort !== 8080) {
    return envPort;
  }
  return 3000;
}

const PORT = resolvePort();

app.use(express.json({ limit: "5mb" }));
app.use(express.text({ limit: "5mb" }));

const VOTERS_CSV_PATH = path.join(process.cwd(), "voters.csv");
const CONTRACT_PATH = path.join(process.cwd(), "contracts", "Voting.sol");
const DEPLOY_SCRIPT_PATH = path.join(process.cwd(), "scripts", "deploy.js");
const HARDHAT_CONFIG_PATH = path.join(process.cwd(), "hardhat.config.js");
const HARDHAT_CONFIG_CJS_PATH = path.join(process.cwd(), "hardhat.config.cjs");
const CONTRACT_DATA_PATH = path.join(process.cwd(), "src", "contracts", "contractData.json");

// Ensure default voters.csv has consistent columns (roll_number first)
if (!fs.existsSync(VOTERS_CSV_PATH)) {
  const defaultCsv = `roll_number,address,name,email,department,role
CO22D001,0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266,Alice Administrator,alice@university.edu,Computer Science,Admin / Owner
CO22D002,0x70997970c51812dc3a010c7d01b50e0d17dc79c8,Bob Smith,bob.smith@university.edu,Engineering,Voter
CO22D003,0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc,Charlie Brown,charlie.b@university.edu,Mathematics,Voter
CO22D004,0x90f79bf6eb2c4f870365e785982e1f101e93b906,Diana Prince,diana.p@university.edu,Physics,Voter
CO22D005,0x15d34aaf54267db7d7c367839aaf71a00a2c6a65,Evan Wright,evan.w@university.edu,Data Science,Voter
CO22D1,0x23618e81e3f5cdfb7ee807456651b0299c63dd6f,Aryan Lakhani,aryanlakhani.co22d1@scet.ac.in,Computer Science,Voter`;
  fs.writeFileSync(VOTERS_CSV_PATH, defaultCsv, "utf8");
}

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    port: PORT,
  });
});

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    network: "Hardhat Localhost (Chain ID 31337)",
    nodeRpc: "http://127.0.0.1:8545",
  });
});

app.get("/api/voters/csv", (_req, res) => {
  try {
    if (fs.existsSync(VOTERS_CSV_PATH)) {
      const csvData = fs.readFileSync(VOTERS_CSV_PATH, "utf8");
      res.type("text/csv").send(csvData);
    } else {
      res.status(404).send("roll_number,address,name,email,department,role\n");
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/voters/csv", (req, res) => {
  try {
    const rawCsv = typeof req.body === "string" ? req.body : req.body.csv;
    if (typeof rawCsv !== "string") {
      return res.status(400).json({ error: "CSV body text required" });
    }
    fs.writeFileSync(VOTERS_CSV_PATH, rawCsv, "utf8");
    res.json({ success: true, message: "voters.csv updated successfully" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/voters", (_req, res) => {
  return res.status(403).json({
    error: "Administrator cannot add new students. Voter roster is certified by the University Registrar and locked to protect election integrity.",
  });
});

app.get("/api/voters", (_req, res) => {
  try {
    if (!fs.existsSync(VOTERS_CSV_PATH)) {
      return res.json({ voters: [] });
    }
    const raw = fs.readFileSync(VOTERS_CSV_PATH, "utf8");
    const lines = raw.split(/\r?\n/).filter((line) => line.trim().length > 0);
    if (lines.length <= 1) {
      return res.json({ voters: [] });
    }
    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const rollIdx = headers.findIndex((h) => h.includes("roll") || h === "id");
    const addrIdx = headers.findIndex((h) => h.includes("address") || h.includes("wallet"));
    const nameIdx = headers.findIndex((h) => h === "name" || h.includes("name"));
    const emailIdx = headers.findIndex((h) => h.includes("email"));
    const deptIdx = headers.findIndex((h) => h.includes("dept") || h.includes("department"));
    const roleIdx = headers.findIndex((h) => h.includes("role"));

    const voters = lines.slice(1).map((line, index) => {
      const parts = line.split(",").map((p) => p.trim());
      const rollNumber = rollIdx !== -1 ? parts[rollIdx] : `CO22D00${index + 1}`;
      const address = addrIdx !== -1 ? parts[addrIdx] : parts[1] || parts[0] || "";
      const name = nameIdx !== -1 ? parts[nameIdx] : parts[2] || "Unnamed Voter";
      const email = emailIdx !== -1 ? parts[emailIdx] : (parts[3] || "N/A");
      const department = deptIdx !== -1 ? parts[deptIdx] : (parts[4] || "General");
      const role = roleIdx !== -1 ? parts[roleIdx] : (parts[5] || "Voter");

      return {
        rollNumber: rollNumber || `CO22D00${index + 1}`,
        address: address || "",
        name: name || "Unnamed Voter",
        email: email || "N/A",
        department: department || "General",
        role: role || "Voter",
      };
    });
    res.json({ voters, count: voters.length });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/contract/data", (_req, res) => {
  try {
    if (fs.existsSync(CONTRACT_DATA_PATH)) {
      const data = JSON.parse(fs.readFileSync(CONTRACT_DATA_PATH, "utf8"));
      res.json(data);
    } else {
      res.status(404).json({ error: "contractData.json not yet generated. Run npx hardhat run scripts/deploy.js" });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/project/files", (_req, res) => {
  try {
    const votingSol = fs.existsSync(CONTRACT_PATH) ? fs.readFileSync(CONTRACT_PATH, "utf8") : "";
    const deployJs = fs.existsSync(DEPLOY_SCRIPT_PATH) ? fs.readFileSync(DEPLOY_SCRIPT_PATH, "utf8") : "";
    const hardhatConfig = fs.existsSync(HARDHAT_CONFIG_PATH)
      ? fs.readFileSync(HARDHAT_CONFIG_PATH, "utf8")
      : fs.existsSync(HARDHAT_CONFIG_CJS_PATH)
      ? fs.readFileSync(HARDHAT_CONFIG_CJS_PATH, "utf8")
      : "";
    const votersCsv = fs.existsSync(VOTERS_CSV_PATH) ? fs.readFileSync(VOTERS_CSV_PATH, "utf8") : "";
    const contractData = fs.existsSync(CONTRACT_DATA_PATH) ? fs.readFileSync(CONTRACT_DATA_PATH, "utf8") : "";

    res.json({
      "contracts/Voting.sol": votingSol,
      "scripts/deploy.js": deployJs,
      "hardhat.config.js": hardhatConfig,
      "voters.csv": votersCsv,
      "src/contracts/contractData.json": contractData,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);

    // Fallback for HTML serving in dev if vite.middlewares doesn't catch it
    app.use("*", async (req, res, next) => {
      if (
        req.method !== "GET" ||
        req.originalUrl.startsWith("/api") ||
        req.originalUrl.startsWith("/__") ||
        req.originalUrl.startsWith("/@")
      ) {
        return next();
      }
      try {
        const indexPath = path.resolve(process.cwd(), "index.html");
        if (fs.existsSync(indexPath)) {
          let template = fs.readFileSync(indexPath, "utf8");
          template = await vite.transformIndexHtml(req.originalUrl, template);
          res.status(200).set({ "Content-Type": "text/html" }).end(template);
        } else {
          next();
        }
      } catch (err: any) {
        vite.ssrFixStacktrace(err);
        next(err);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res, next) => {
      if (req.originalUrl.startsWith("/api") || req.originalUrl.startsWith("/__")) {
        return next();
      }
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });

  server.on("error", (err: any) => {
    console.error("Server listen error:", err);
  });
}

startServer();
