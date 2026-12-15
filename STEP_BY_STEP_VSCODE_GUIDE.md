# Complete Step-by-Step Guide: Running Blockchain Voting in VS Code

This guide assumes you have **only downloaded VS Code** on your computer and have **nothing else pre-installed**. Follow these steps command by command to run the local Ethereum blockchain, deploy the smart contract, and launch the web application.

---

## Table of Contents
1. [Phase 1: One-Time System Setup (5 Minutes)](#phase-1-one-time-system-setup-5-minutes)
2. [Phase 2: Unzipping & Opening Project in VS Code](#phase-2-unzipping--opening-project-in-vs-code)
3. [Phase 3: Recommended VS Code Extensions](#phase-3-recommended-vs-code-extensions)
4. [Phase 4: Running the Project (Dual-Terminal Workflow)](#phase-4-running-the-project-dual-terminal-workflow)
5. [Phase 5: Alternative 1-Click VS Code Tasks](#phase-5-alternative-1-click-vs-code-tasks)
6. [Phase 6: How Solidity Links to Frontend (Architecture & Data Flow)](#phase-6-how-solidity-links-to-frontend-architecture--data-flow)
7. [Phase 7: End-to-End Testing Walkthrough](#phase-7-end-to-end-testing-walkthrough)
8. [Phase 8: Troubleshooting & FAQ](#phase-8-troubleshooting--faq)

---

## Phase 1: One-Time System Setup (5 Minutes)

Before running blockchain tools, your computer needs **Node.js** (which includes `npm` and `npx`).

### Step 1.1: Install Node.js
1. Go to [https://nodejs.org/](https://nodejs.org/).
2. Download the **LTS (Long Term Support)** installer (recommended: version 20.x or 22.x).
3. Run the downloaded installer. Keep all default settings checked (especially *"Add to PATH"*).
4. Restart your computer or restart VS Code if it was already open.

### Step 1.2: Verify Node Installation
Open your terminal (on Windows: Command Prompt or PowerShell; on macOS: Terminal; on Linux: Bash):
```bash
node -v
```
*Expected output: `v20.x.x` or `v22.x.x`.*

```bash
npm -v
```
*Expected output: `10.x.x` or higher.*

---

## Phase 2: Unzipping & Opening Project in VS Code

1. Locate the downloaded `.zip` file of the project.
2. Right-click and choose **Extract All...** (Windows) or double-click to unzip (macOS).
3. Open **Visual Studio Code**.
4. In VS Code, click **File** > **Open Folder...** (or `Ctrl+K Ctrl+O` on Windows / `Cmd+O` on Mac).
5. Select the unzipped folder containing `package.json`, `hardhat.config.js`, and `contracts/`.
6. Click **Yes, I trust the authors**.

---

## Phase 3: Recommended VS Code Extensions

In VS Code, press `Ctrl+Shift+X` (or `Cmd+Shift+X` on Mac) to open Extensions, and install:
1. **Solidity** (by *Nomic Foundation* or *Juan Blanco*): Provides syntax highlighting and formatting for `Voting.sol`.
2. **Tailwind CSS IntelliSense** (by *Tailwind Labs*): Provides auto-completion for frontend utility classes.

---

## Phase 4: Running the Project (Dual-Terminal Workflow)

A blockchain dApp requires two running processes:
- **Terminal 1**: The local Ethereum blockchain network (Hardhat Node).
- **Terminal 2**: Smart contract deployment + the React Web3 application.

### Step 4.1: Open Integrated Terminal in VS Code
In VS Code, press `Ctrl+\`` (backtick) or go to menu **Terminal** > **New Terminal**.

### Step 4.2: Install Project Dependencies
Run this in the terminal (runs once):
```bash
npm install
```
*This downloads Hardhat, Ethers.js v6, React 19, Vite, Express, and all required packages.*

### Step 4.3: Terminal 1 — Start Local Blockchain Node
In the current terminal, start the local Hardhat EVM blockchain:
```bash
npx hardhat node
```
You will see output like this:
```text
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/
Available Accounts:
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Account #1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 (10000 ETH)
...
Account #6: 0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8f (10000 ETH)
```
> [!IMPORTANT]
> **Leave Terminal 1 RUNNING!** Do not close it or press `Ctrl+C`. This is your personal private blockchain running on your machine.

---

### Step 4.4: Terminal 2 — Split Terminal or Open Second Terminal
1. In the top-right of the terminal panel in VS Code, click the **`+`** icon (or split icon `|`).
2. This gives you a fresh **Terminal 2** while Terminal 1 continues running the node in the background.

### Step 4.5: Terminal 2 — Deploy the Smart Contract & Pre-Authorize Voters
In **Terminal 2**, run:
```bash
npx hardhat run scripts/deploy.js --network localhost
```
You will see:
```text
🚀 DEPLOYING MINIMALIST BLOCKCHAIN VOTING SMART CONTRACT
👤 Deployer Account: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
📋 Election: 2026 Student Council Presidential Election
✅ Voting Smart Contract Deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3

📄 Reading student voter registry from voters.csv...
  ✓ Authorized: [CO22D001] Alice Administrator -> 0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266
  ✓ Authorized: [CO22D002] Bob Smith -> 0x70997970c51812dc3a010c7d01b50e0d17dc79c8
  ✓ Authorized: [CO22D003] Charlie Brown -> 0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc
  ✓ Authorized: [CO22D004] Diana Prince -> 0x90f79bf6eb2c4f870365e785982e1f101e93b906
  ✓ Authorized: [CO22D005] Evan Wright -> 0x15d34aaf54267db7d7c367839aaf71a00a2c6a65
  ✓ Authorized: [CO22D1] Aryan Lakhani -> 0x23618e81e3f5cdfb7ee807456651b0299c63dd6f

🎉 Total Voters Authorized on Smart Contract: 6
💾 Frontend Contract config saved to: src/contracts/contractData.json
✨ DEPLOYMENT COMPLETE! FRONTEND IS NOW READY TO RUN.
```

### Step 4.6: Terminal 2 — Launch Web App
In the same **Terminal 2**, start the application:
```bash
npm run dev
```
You will see:
```text
Server listening on http://0.0.0.0:3000
```
3. Open your browser and navigate to:
```
http://localhost:3000
```

---

## Phase 5: Alternative 1-Click VS Code Tasks

We have pre-configured `.vscode/tasks.json` so you do not have to memorize terminal commands:

1. In VS Code, press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac).
2. Type `Tasks: Run Task` and press **Enter**.
3. You will see the configured list:
   - `1. Install Dependencies`
   - `2. Compile Solidity Smart Contracts`
   - `3. Start Hardhat Node (Terminal 1)`
   - `4. Deploy Smart Contract & Seed Voters`
   - `5. Start Web Application (Terminal 2)`
4. Run task `3`, then task `4`, then task `5`.

---

## Phase 6: How Solidity Links to Frontend (Architecture & Data Flow)

Understanding the connection between your Solidity contract and the React UI:

```
┌────────────────────────────────────────────────────────┐
│                   contracts/Voting.sol                 │
│  - Solidity Smart Contract Source Code                 │
└───────────────────────────┬────────────────────────────┘
                            │
              (npx hardhat compile / deploy)
                            ▼
┌────────────────────────────────────────────────────────┐
│              artifacts/contracts/Voting.sol/           │
│  - Generates Voting.json (contains ABI bytecode)       │
└───────────────────────────┬────────────────────────────┘
                            │
               (scripts/deploy.js automates this)
                            ▼
┌────────────────────────────────────────────────────────┐
│            src/contracts/contractData.json             │
│  {                                                     │
│    "address": "0x5FbDB2315678afecb367f032d9...",       │
│    "chainId": 31337,                                   │
│    "abi": [ ...all smart contract method ABIs... ]     │
│  }                                                     │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│             src/services/web3Service.ts                │
│  const provider = new ethers.JsonRpcProvider(          │
│    "http://127.0.0.1:8545"                             │
│  );                                                    │
│  const contract = new ethers.Contract(                 │
│    contractData.address,                               │
│    contractData.abi,                                   │
│    signer                                              │
│  );                                                    │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│                src/App.tsx & React UI                  │
│  - Calls contract.getCandidates()                      │
│  - Calls contract.vote(candidateId)                    │
│  - Subscribes to events: VoteCast, StateChanged        │
└────────────────────────────────────────────────────────┘
```

### Key Technical Links:
1. **The Contract Address**: When `deploy.js` deploys the contract to Hardhat, Hardhat gives it a unique address (e.g. `0x5FbDB2315678afecb367f032d93F642f64180aa3`). `deploy.js` writes this directly to `src/contracts/contractData.json`.
2. **The ABI (Application Binary Interface)**: The ABI is a JSON description of all functions, arguments, and return types in `Voting.sol`. React uses the ABI to know how to pack and unpack bytes sent to the blockchain.
3. **RPC Node (Port 8545)**: The frontend talks to `http://127.0.0.1:8545` using `ethers.JsonRpcProvider`. When a user votes, `ethers.js` sends an `eth_sendRawTransaction` JSON-RPC call.
4. **Instant Sync**: Hardhat node instantly mines the block (Block #1, Block #2, etc.) and emits the event `VoteCast(address, candidateId)`.

---

## Phase 7: End-to-End Testing Walkthrough

Now let's test the entire voting lifecycle in your browser (`http://localhost:3000`):

### 1. Verification Portal (Voter Authentication)
- On the homepage, you are greeted with the **Voter Identity Authentication** portal.
- Under **Registered Whitelist Records**, click on **Aryan Lakhani (CO22D1)**.
- Notice it automatically populates:
  - College Roll Number: `CO22D1`
  - MetaMask / Ethereum Wallet ID: `0x23618e81e3f5cdfb7ee807456651b0299c63dd6f`
- Click **Authenticate & Enter Ballot Room**.
- The system checks `voters.csv` and marks your session as verified.

### 2. Cast an On-Chain Vote
- You are now in the **Ballot Room**.
- You see the 3 active candidates: *Alice Johnson*, *Bob Vance*, and *Charlie Chaplin*.
- Click **Vote for Alice Johnson**.
- Your local Hardhat node signs and executes the on-chain transaction:
  - Check **Terminal 1** in VS Code: You will see `eth_sendTransaction` and `Voting.vote(0)` mined in a new block!
- The UI displays: **Ballot Sealed & Recorded** with an Official Digital Ballot Receipt.
- Try voting again: The button is disabled and smart contract prevents double voting!

### 3. Admin Lifecycle & Results Declaration
- In the top right header, click **Admin Login**.
- Enter password: `admin123` (or connect using Owner account).
- You enter the **Admin Controls**:
  - Add a 4th candidate (e.g., "Diana Ross") — executed via `contract.addCandidate()`.
  - Click **End Voting** — executed via `contract.endVoting()`.
- Return to the Ballot Room:
  - The secret ballot is unsealed!
  - The **Winner Trophy Podium** displays the certified elected candidate with total vote tallies and turnout percentages.

---

## Phase 8: Troubleshooting & FAQ

### Q1: `Error: listen EADDRINUSE: address already in use 127.0.0.1:8545`
- **Cause**: An old Hardhat node is already running in another terminal.
- **Fix**: In your terminal, terminate any existing process:
  - Windows: `netstat -ano | findstr :8545` then `taskkill /PID <PID> /F`
  - Mac/Linux: `lsof -i :8545` then `kill -9 <PID>`
  - Or simply close and re-open VS Code.

### Q2: `Error: listen EADDRINUSE: address already in use :::3000`
- **Cause**: Port 3000 is used by a previous dev server.
- **Fix**: Terminate the previous `npm run dev` by pressing `Ctrl+C` in Terminal 2, or run `npx kill-port 3000`.

### Q3: On Windows PowerShell: `Execution of scripts is disabled on this system`
- **Cause**: Windows PowerShell security policy blocks script execution.
- **Fix**: Open PowerShell as Administrator and run:
  ```powershell
  Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
  ```
  Then restart VS Code.

### Q4: Can I use MetaMask in Chrome instead of the test accounts?
- **Yes!**
  1. In MetaMask, click Network selector > **Add network** > **Add a network manually**.
  2. Network Name: `Hardhat Localhost`
  3. RPC URL: `http://127.0.0.1:8545`
  4. Chain ID: `31337`
  5. Currency symbol: `ETH`
  6. Import any test account private key (e.g., Account #6 private key `0xdbda1821b80551c9d65939329250298aa3472ba22feea921c0cf5d620ea67b97`).
  7. In the dApp, click **Detect MetaMask** to connect your browser wallet!
