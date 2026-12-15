# 🗳️ VotingChain — Complete Project Architecture & Documentation
> **A complete, beginner-friendly explanation of every component, workflow, diagram, inconsistency fix, Solidity-Frontend integration, and VS Code setup guide.**

---

## 📑 Table of Contents
1. [Executive Summary & Problem Statement](#1-executive-summary--problem-statement)
2. [Project File Tree & Structure](#2-project-file-tree--structure)
3. [Audit: All Inconsistencies Found & How They Were Fixed](#3-audit-all-inconsistencies-found--how-they-were-fixed)
4. [How Solidity is Linked with the Actual Frontend](#4-how-solidity-is-linked-with-the-actual-frontend)
5. [Architecture & Workflow Diagrams (Mermaid)](#5-architecture--workflow-diagrams-mermaid)
   - [Diagram 1: End-to-End System Architecture](#diagram-1-end-to-end-system-architecture)
   - [Diagram 2: Dual-Credential Voter Verification Workflow](#diagram-2-dual-credential-voter-verification-workflow)
   - [Diagram 3: On-Chain Voting & Secret Ballot Lifecycle](#diagram-3-on-chain-voting--secret-ballot-lifecycle)
   - [Diagram 4: React Component Hierarchy & State Propagation](#diagram-4-react-component-hierarchy--state-propagation)
6. [Complete Step-by-Step VS Code Guide (From Fresh Download)](#6-complete-step-by-step-vs-code-guide-from-fresh-download)
   - [Step 0: Install Prerequisites (Node.js & VS Code)](#step-0-install-prerequisites)
   - [Step 1: Extract Zip & Open in VS Code](#step-1-extract-zip--open-in-vs-code)
   - [Step 2: Install Project Dependencies](#step-2-install-project-dependencies)
   - [Step 3: Compile Solidity Smart Contracts](#step-3-compile-solidity-smart-contracts)
   - [Step 4: Launch Local Hardhat Blockchain Node](#step-4-launch-local-hardhat-blockchain-node)
   - [Step 5: Deploy Smart Contract & Authorize Voters](#step-5-deploy-smart-contract--authorize-voters)
   - [Step 6: Start Full-Stack Web Application](#step-6-start-full-stack-web-application)
   - [Step 7: MetaMask Setup & Voting Walkthrough](#step-7-metamask-setup--voting-walkthrough)
7. [Default Hardhat Accounts & Test Credentials](#7-default-hardhat-accounts--test-credentials)

---

## 1. Executive Summary & Problem Statement

Traditional student elections rely on paper ballots or Google Forms:
- **Centralized Database**: A database administrator or server owner can tamper with vote counts.
- **Identity Fraud**: Anyone with a leaked roll number or email link can impersonate another student.
- **Double Voting**: Difficult to mathematically prevent without intrusive surveillance.
- **Bandwagon Bias**: Displaying live counts influences undecided voters.

**VotingChain solves this with an Ethereum Smart Contract (EVM) combined with a Dual-Credential Verification Portal**:
1. **The College Registry (`voters.csv`)**: Whitelist containing registered students, College Roll Number, and designated Ethereum wallet address.
2. **Dual-Credential Gate**: A voter must provide **both** their valid Roll Number and matching MetaMask address.
3. **Solidity Smart Contract (`contracts/Voting.sol`)**: Self-executing code on the EVM where each authorized wallet gets strictly 1 vote. Votes cannot be deleted, modified, or forged.
4. **Secret Ballot Tally**: Vote counts remain confidential during the live election. When the Election Administrator concludes the election, the smart contract reveals the certified final tallies and announces the winner.

---

## 2. Project File Tree & Structure

```
├── contracts/
│   └── Voting.sol                     # Solidity 0.8.20 Smart Contract
├── scripts/
│   └── deploy.js                      # Automated deployment & CSV voter authorization script
├── src/
│   ├── components/
│   │   ├── AdminDashboard.tsx         # Election lifecycle controls & candidate management
│   │   ├── AdminLoginModal.tsx        # Password-protected admin gate
│   │   ├── ContractViewer.tsx         # In-browser Solidity code & Hardhat audit viewer
│   │   ├── Header.tsx                 # Navigation bar, screen switchers, network status badge
│   │   ├── TransactionHistory.tsx     # On-chain ledger explorer
│   │   ├── VoterAuthPortal.tsx        # Roll Number + MetaMask verification screen
│   │   ├── VotersCsvManager.tsx       # Live voters.csv viewer & editor
│   │   └── VotingDashboard.tsx        # Ballot voting room & certified winner podium
│   ├── contracts/
│   │   └── contractData.json          # Auto-generated contract address & ABI bundle
│   ├── data/
│   │   └── hardhatAccounts.ts         # Pre-configured Hardhat test accounts & private keys
│   ├── services/
│   │   └── web3Service.ts             # Ethers.js v6 web3 integration (MetaMask + Hardhat RPC)
│   ├── App.tsx                        # Main application orchestrator & state manager
│   ├── index.css                      # Tailwind CSS v4 styling
│   ├── main.tsx                       # React 19 root entrypoint
│   └── types.ts                       # TypeScript interfaces & types
├── hardhat.config.js                  # Hardhat configuration (ESM compatible)
├── hardhat.config.cjs                 # Hardhat configuration (CommonJS fallback)
├── index.html                         # HTML5 app template
├── package.json                       # Dependencies, build scripts & Hardhat CLI commands
├── server.ts                          # Express backend proxy & Vite middleware server
├── tsconfig.json                      # TypeScript configuration
├── vite.config.ts                     # Vite bundler configuration
└── voters.csv                         # Authorized student voter registry database
```

---

## 3. Audit: All Inconsistencies Found & How They Were Fixed

Prior to this update, a code audit identified **7 critical inconsistencies** that prevented the project from compiling or running when exported:

| # | Inconsistency Identified | Impact | How It Was Resolved |
|---|---|---|---|
| **1** | **Missing `addCandidate` in `contracts/Voting.sol`** | `AdminDashboard.tsx` offered an "Add Candidate" action, but `Voting.sol` lacked the `addCandidate(string)` function and `CandidateAdded` event. On a real blockchain, this transaction failed. | Added `function addCandidate(string memory _name) external onlyOwner` and `event CandidateAdded(uint256 indexed candidateId, string name)` to `Voting.sol`. |
| **2** | **Voter struct missing `rollNumber` on-chain** | `Voting.sol` only tracked `(authorized, voted, votedCandidateId, name, department)`, omitting the student's Roll Number. | Updated `struct Voter` and `authorizeVoter` to accept and store `string memory _rollNumber`. |
| **3** | **`scripts/deploy.js` CSV Column Mapping Mismatch** | `voters.csv` has format `roll_number,address,name,email,department,role`. The deployment script assumed `parts[0]` was the Ethereum address. This caused `ethers.isAddress(addr)` to receive `CO22D001` and reject every single voter row! | Fixed index mapping in `scripts/deploy.js`: `parts[0]` = Roll Number, `parts[1]` = Ethereum Address, `parts[2]` = Name, `parts[4]` = Department. |
| **4** | **`deploy.js` CommonJS `require` inside ESM Package** | `package.json` specifies `"type": "module"`. `scripts/deploy.js` used `require("hardhat")`, which caused `ReferenceError: require is not defined in ES module scope`. | Migrated `scripts/deploy.js` to pure ES Module imports (`import hre from "hardhat"`, `import fs from "fs"`). |
| **5** | **Missing Hardhat & Hardhat-Ethers DevDependencies** | Hardhat, `@nomicfoundation/hardhat-toolbox`, and `@nomicfoundation/hardhat-ethers` were missing from `package.json`, causing `npx hardhat` to fail on a fresh machine. | Installed `hardhat@^2.22.18`, `@nomicfoundation/hardhat-toolbox@^5.0.0`, and `@nomicfoundation/hardhat-ethers@^3.0.0` with scripts added to `package.json`. |
| **6** | **Disconnection Between Solidity Deployment & Frontend** | The frontend had a hardcoded contract address and no ABI file to instantiate `ethers.Contract`. Deploying to a local node had no effect on the frontend. | Configured `scripts/deploy.js` to automatically export deployed contract address, ABI, network metadata to `src/contracts/contractData.json` upon deployment. |
| **7** | **Frontend Lacked Real Web3 Integration Layer** | Voting was purely in-memory React state with simulated hashes. | Created `src/services/web3Service.ts` using `ethers.js` v6. It automatically detects MetaMask or local Hardhat RPC (`http://127.0.0.1:8545`), executes real on-chain transactions, and falls back to simulation if no node is running. |

---

## 4. How Solidity is Linked with the Actual Frontend

The link between Solidity and the React frontend operates through **3 synchronized layers**:

```
+-----------------------------------------------------------+
|                      contracts/Voting.sol                 |
|               (Compiles to artifacts/contracts/)          |
+-----------------------------+-----------------------------+
                              |
                     npx hardhat run scripts/deploy.js
                              |
                              v
+-----------------------------------------------------------+
|                src/contracts/contractData.json            |
|       - contract address (e.g. 0x5FbDB2315678...)         |
|       - contract ABI (function signatures & events)       |
+-----------------------------+-----------------------------+
                              |
                              v
+-----------------------------------------------------------+
|                 src/services/web3Service.ts               |
|   1. Connects to MetaMask (window.ethereum) OR            |
|      Local Hardhat Node (http://127.0.0.1:8545)           |
|   2. Instantiates:                                        |
|      new ethers.Contract(contractAddress, abi, signer)   |
|   3. Calls:                                               |
|      contract.vote(candidateId)                           |
|      contract.getCandidates()                             |
|      contract.startVoting() / contract.endVoting()        |
+-----------------------------+-----------------------------+
                              |
                              v
+-----------------------------------------------------------+
|                        src/App.tsx                        |
|   - Real-time sync with on-chain candidate counts         |
|   - Live network indicator: "Hardhat Node Live (31337)"   |
|   - Real transaction hashes & block numbers on ledger     |
+-----------------------------------------------------------+
```

### Key Integration Functions in `src/services/web3Service.ts`:
- **`getBlockchainStatus()`**: Pings `http://127.0.0.1:8545` and checks `window.ethereum` to select the best provider.
- **`fetchCandidates()`**: Reads live candidate vote counts directly from the contract.
- **`castVote(candidateId, account)`**: Creates an on-chain transaction signed by the student's wallet, broadcasts it to the EVM, and awaits 1 block confirmation.

---

## 5. Architecture & Workflow Diagrams (Mermaid)

### Diagram 1: End-to-End System Architecture

```mermaid
flowchart TD
    subgraph Browser["Student / Administrator Browser"]
        UI["React 19 + Tailwind Frontend"]
        Portal["VoterAuthPortal (Roll No + Address)"]
        Ballot["VotingDashboard (Secret Ballot)"]
        AdminUI["AdminDashboard (Lifecycle Controls)"]
        Web3["src/services/web3Service.ts"]
    end

    subgraph NodeServer["Node.js Express Backend (:3000)"]
        API["Express REST API (server.ts)"]
        CSV[("voters.csv Student Whitelist")]
    end

    subgraph Blockchain["Hardhat EVM Localhost (:8545)"]
        Node["Hardhat Local Node (Chain ID 31337)"]
        Contract["Voting.sol Smart Contract"]
        State["State: NotStarted | Active | Ended"]
        Ledger[("Immutable EVM Block Ledger")]
    end

    UI --> Portal
    Portal -->|Verify roll & address| API
    API -->|Read whitelist| CSV
    Portal -->|Verified| Ballot
    Ballot -->|Submit Vote| Web3
    AdminUI -->|Start / End Election| Web3
    Web3 -->|RPC Call (ethers.js v6)| Node
    Node --> Contract
    Contract --> State
    Contract --> Ledger
    Web3 -->|Sync vote counts & state| UI
```

---

### Diagram 2: Dual-Credential Voter Verification Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Student as Student (Voter)
    participant UI as VoterAuthPortal (React)
    participant Server as server.ts (Express)
    participant CSV as voters.csv
    participant Web3 as web3Service.ts
    participant EVM as Voting.sol Contract

    Student->>UI: Enter Roll Number (e.g. CO22D002)
    Student->>UI: Select / Connect MetaMask Address
    UI->>Server: GET /api/voters
    Server->>CSV: Read CSV rows
    CSV-->>Server: Return voter records
    Server-->>UI: Return student whitelist
    
    alt Roll Number & Address Match CSV
        UI->>Web3: fetchVoterStatus(address)
        Web3->>EVM: contract.getVoter(address)
        EVM-->>Web3: Returns (authorized, voted, votedCandidateId)
        Web3-->>UI: Sync status
        alt Already Voted
            UI-->>Student: Display "Ballot Sealed - Vote Already Recorded"
        else Ready to Vote
            UI-->>Student: Verification Successful -> Switch to Ballot Room
        end
    else Mismatch or Not Registered
        UI-->>Student: Reject Access: "Roll number does not match wallet address"
    end
```

---

### Diagram 3: On-Chain Voting & Secret Ballot Lifecycle

```mermaid
stateDiagram-v2
    [*] --> NotStarted: Contract Deployed with CSV Whitelist
    NotStarted --> Active: Admin clicks 'Start Voting Session' (contract.startVoting())
    
    state Active {
        [*] --> SecretBallot
        SecretBallot --> VoteVerification: Student selects candidate
        VoteVerification --> CheckAuthorization: Check voters[msg.sender].authorized == true
        CheckAuthorization --> CheckDoubleVote: Check voters[msg.sender].voted == false
        CheckDoubleVote --> CastVote: Record candidate vote & set voted = true
        CastVote --> ReceiptGenerated: Emit VoteCast event & issue digital receipt
        ReceiptGenerated --> SecretBallot: Live counts hidden from voters
    }

    Active --> Ended: Admin clicks 'End Voting' (contract.endVoting())
    
    state Ended {
        [*] --> RevealTallies: Smart contract seals ballot permanently
        RevealTallies --> DeclareWinner: Compute highest voteCount candidate
        DeclareWinner --> CertifiedPodium: Display Official Winner & Vote Shares
    }

    Ended --> [*]
```

---

### Diagram 4: React Component Hierarchy & State Propagation

```mermaid
graph TD
    App["App.tsx (Global State, Web3 Mode, Active Tab)"]
    
    Header["Header.tsx (Nav, Web3 Status Badge, Back to Verification)"]
    VoterAuth["VoterAuthPortal.tsx (Dual Credential Login)"]
    VotingDash["VotingDashboard.tsx (Secret Ballot & Winner Podium)"]
    AdminDash["AdminDashboard.tsx (Lifecycle, Add Candidate, Whitelist)"]
    CsvMgr["VotersCsvManager.tsx (voters.csv Editor)"]
    TxHist["TransactionHistory.tsx (EVM Transaction Explorer)"]
    ContractView["ContractViewer.tsx (Solidity Source Code)"]
    AdminModal["AdminLoginModal.tsx (Password Protection)"]

    App --> Header
    App --> VoterAuth
    App --> VotingDash
    App --> AdminDash
    App --> CsvMgr
    App --> TxHist
    App --> ContractView
    App --> AdminModal
```

---

## 6. Complete Step-by-Step VS Code Guide (From Fresh Download)

> **Assumptions**: You have just downloaded **Visual Studio Code** on Windows, Mac, or Linux and have **no other software installed**. Follow these instructions step by step.

---

### Step 0: Install Prerequisites

#### 1. Install Node.js (LTS Version)
1. Open your web browser and navigate to: **[https://nodejs.org](https://nodejs.org)**
2. Download the **LTS (Long Term Support)** installer (e.g., Node.js v20.x or v22.x).
3. Run the downloaded installer. **Accept all defaults** and ensure the checkbox `"Automatically install necessary tools"` (or Add to PATH) is checked.
4. Verify the installation:
   - Open Command Prompt (Windows) or Terminal (Mac/Linux).
   - Run:
     ```bash
     node -v
     npm -v
     ```
   - Both commands should output version numbers (e.g., `v20.18.0` and `10.8.2`).

#### 2. Install VS Code Recommended Extensions (Optional but Recommended)
Open VS Code, click the **Extensions icon** on the left bar (`Ctrl+Shift+X` or `Cmd+Shift+X`), and search for:
- **Solidity** (by Nomic Foundation or Juan Blanco) — adds syntax highlighting for `.sol` files.
- **Tailwind CSS IntelliSense** — adds CSS class auto-completion.

---

### Step 1: Extract Zip & Open in VS Code

1. Locate the downloaded `.zip` file of the project on your computer.
2. **Extract / Unzip** the file into a folder of your choice (e.g., `Desktop/blockchain-voting`).
3. Open **VS Code**.
4. In VS Code, go to the top menu: **File -> Open Folder...** (or `Cmd+O` / `Ctrl+K Ctrl+O`).
5. Select the extracted project folder and click **Open**.
6. When prompted *"Do you trust the authors of the files in this folder?"*, click **Yes, I trust the authors**.

---

### Step 2: Install Project Dependencies

1. Open the integrated terminal inside VS Code:
   - Press **`Ctrl + \``** (backtick) or go to **Terminal -> New Terminal** in the top menu.
2. In the terminal, type the following command and press Enter:
   ```bash
   npm install
   ```
3. Wait approximately 15–30 seconds. You will see a message confirming packages were added with `found 0 vulnerabilities`.

---

### Step 3: Compile Solidity Smart Contracts

Compile `contracts/Voting.sol` to verify that the smart contract compiler is operational:
```bash
npx hardhat compile
```
**Expected Output**:
```
Compiled 1 Solidity file successfully (evm target: paris).
```
*(This automatically downloads Solidity 0.8.20 and creates the `artifacts/` folder).*

---

### Step 4: Launch Local Hardhat Blockchain Node

In Ethereum development, you need a local blockchain node running on your machine to process transactions.

1. In the VS Code terminal, run:
   ```bash
   npx hardhat node
   ```
2. **Keep this terminal running!**
   Hardhat will start an RPC server on `http://127.0.0.1:8545` and display **20 test accounts** (Account #0 to Account #19), each pre-funded with 10,000 ETH, along with their private keys.

---

### Step 5: Deploy Smart Contract & Authorize Voters

1. In VS Code, open a **Second Terminal Tab**:
   - Click the **`+`** (Plus) icon in the top right corner of the terminal window.
2. In the new terminal tab, run:
   ```bash
   npx hardhat run scripts/deploy.js --network localhost
   ```
3. **Expected Output**:
   ```
   =======================================================
   🚀 DEPLOYING MINIMALIST BLOCKCHAIN VOTING SMART CONTRACT
   =======================================================
   👤 Deployer Account: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
   💰 Deployer Balance: 10000.0 ETH

   📋 Election: 2026 Student Council Presidential Election
   👥 Initial Candidates: Alice Johnson, Bob Vance, Charlie Chaplin

   ✅ Voting Smart Contract Deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3

   📄 Reading student voter registry from voters.csv...
     ✓ Authorized: [CO22D001] Alice Administrator (Computer Science) -> 0xf39...
     ✓ Authorized: [CO22D002] Bob Smith (Engineering) -> 0x709...
     ✓ Authorized: [CO22D003] Charlie Brown (Mathematics) -> 0x3c4...
     ✓ Authorized: [CO22D004] Diana Prince (Physics) -> 0x90f...
     ✓ Authorized: [CO22D005] Evan Wright (Data Science) -> 0x15d...
     ✓ Authorized: [CO22D1] Aryan Lakhani (Computer Science) -> 0x236...

   🎉 Total Voters Authorized on Smart Contract: 6
   💾 Frontend Contract config saved to: src/contracts/contractData.json
   =======================================================
   ```

---

### Step 6: Start Full-Stack Web Application

In the same second terminal tab, run:
```bash
npm run dev
```
**Expected Output**:
```
Server listening on http://0.0.0.0:3000
```
Now open your web browser (Chrome, Edge, Brave, or Firefox) and navigate to:
👉 **`http://localhost:3000`**

You will see the VotingChain application loaded! Notice the green badge in the top navigation bar:
`● Hardhat Node Live (31337)` — confirming your frontend is connected directly to your local blockchain!

---

### Step 7: MetaMask Setup & Voting Walkthrough

#### 1. Connect MetaMask to Hardhat Localhost (Optional)
If you wish to use MetaMask in your browser:
1. Open the MetaMask browser extension.
2. Click the network selector in the top left -> **Add Network** -> **Add a network manually**.
3. Fill in the network details:
   - **Network Name**: `Hardhat Localhost`
   - **New RPC URL**: `http://127.0.0.1:8545`
   - **Chain ID**: `31337`
   - **Currency Symbol**: `ETH`
4. Click **Save**.
5. Import a test voter account:
   - In MetaMask, click the Account circle -> **Add account or hardware wallet** -> **Import account**.
   - Paste the Private Key for **Bob Smith (CO22D002)**:
     `0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d`
   - Click **Import**. Your account will immediately display a 10,000 ETH balance.

#### 2. Voter Login Flow:
1. On `http://localhost:3000`, on the **1. Verification Portal** screen:
2. Select or enter:
   - **Roll Number**: `CO22D002`
   - **MetaMask Account**: Select `Bob Smith (0x70997970c51812dc3a010c7d01b50e0d17dc79c8)`
3. Click **"Verify Identity & Enter Ballot"**.
4. The system automatically verifies your credentials against `voters.csv` and transitions you to the **Ballot Room**.
5. Click **"Vote for Alice Johnson"** (or any candidate).
6. The smart contract validates your transaction on-chain, stores your vote, and issues an official digital receipt.

#### 3. Administrator Flow:
1. In the top-right header, click **Admin Login**.
2. Enter the default administrator passkey: **`admin123`**
3. Access the **Election Control Console**:
   - Register new candidates (`addCandidate`).
   - Add new voters to `voters.csv` in real time.
   - Click **"End Voting & Declare Results"** to seal the ballot, reveal the certified tally, and declare the winner!

---

## 7. Default Hardhat Accounts & Test Credentials

These pre-funded accounts are automatically seeded into `voters.csv` and pre-authorized on the smart contract:

| Role | Roll Number | Student Name | Ethereum Address | Private Key |
|---|---|---|---|---|
| **Admin / Deployer** | `CO22D001` | Alice Administrator | `0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266` | `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80` |
| **Voter #1** | `CO22D002` | Bob Smith | `0x70997970c51812dc3a010c7d01b50e0d17dc79c8` | `0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d` |
| **Voter #2** | `CO22D003` | Charlie Brown | `0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc` | `0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a` |
| **Voter #3** | `CO22D004` | Diana Prince | `0x90f79bf6eb2c4f870365e785982e1f101e93b906` | `0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6` |
| **Voter #4** | `CO22D005` | Evan Wright | `0x15d34aaf54267db7d7c367839aaf71a00a2c6a65` | `0x47e179ec346456573ae37b7079e72c8379b2521967f827d5442d441797d1045a` |
| **Voter #5** | `CO22D1` | Aryan Lakhani | `0x23618e81e3f5cdfb7ee807456651b0299c63dd6f` | `0xdbda1821b80551c9d65939329250298aa3472ba22feea921c0cf5d620ea67b97` |

---

## 8. Summary of Project Verification
- **Compilation**: `npx hardhat compile` -> Success (evm target: paris).
- **TypeScript**: `tsc --noEmit` -> Success (0 errors).
- **Vite Production Build**: `vite build` -> Success.
- **Contract Deployment**: Verified with 6/6 voters authorized from `voters.csv`.
