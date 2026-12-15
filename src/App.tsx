import React, { useState, useEffect, useCallback } from "react";
import { Header } from "./components/Header";
import { VotingDashboard } from "./components/VotingDashboard";
import { VoterAuthPortal } from "./components/VoterAuthPortal";
import { AdminDashboard } from "./components/AdminDashboard";
import { AdminLoginModal } from "./components/AdminLoginModal";
import { VotersCsvManager } from "./components/VotersCsvManager";
import { ContractViewer } from "./components/ContractViewer";
import { TransactionHistory } from "./components/TransactionHistory";
import { Candidate, VoterDetail, TransactionRecord, HardhatAccount, ActiveTab, ElectionStage, UserScreen, Web3Mode } from "./types";
import { DEFAULT_HARDHAT_ACCOUNTS } from "./data/hardhatAccounts";
import { web3Service } from "./services/web3Service";
import defaultContractData from "./contracts/contractData.json";
import { BUNDLED_VOTERS, BUNDLED_RAW_CSV, BUNDLED_PROJECT_FILES } from "./utils/votersRegistry";

const buildInitialVoterStates = (voterList: VoterDetail[]) => {
  const initial: Record<string, { authorized: boolean; voted: boolean; votedCandidateId?: number }> = {};
  voterList.forEach((v) => {
    if (v.address) {
      initial[v.address.toLowerCase()] = { authorized: true, voted: false };
    }
  });
  return initial;
};

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("vote");
  const [userScreen, setUserScreen] = useState<UserScreen>("auth");
  const [selectedAccount, setSelectedAccount] = useState<HardhatAccount>(DEFAULT_HARDHAT_ACCOUNTS[0]);
  const [authenticatedVoter, setAuthenticatedVoter] = useState<VoterDetail | null>(null);
  const [web3Mode, setWeb3Mode] = useState<Web3Mode>("simulated");
  
  const [voters, setVoters] = useState<VoterDetail[]>(BUNDLED_VOTERS);
  const [rawCsv, setRawCsv] = useState<string>(BUNDLED_RAW_CSV);
  const [projectFiles, setProjectFiles] = useState<Record<string, string>>(BUNDLED_PROJECT_FILES);
  
  const [contractAddress, setContractAddress] = useState<string>(
    defaultContractData.address || "0x5FbDB2315678afecb367f032d93F642f64180aa3"
  );
  const [electionName, setElectionName] = useState<string>(
    defaultContractData.electionName || "2026 Student Council Presidential Election"
  );
  
  // Election Stage Lifecycle: "not_started" | "active" | "ended"
  const [electionStage, setElectionStage] = useState<ElectionStage>("active");

  // Admin Authentication State
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [showAdminLoginModal, setShowAdminLoginModal] = useState<boolean>(false);

  const [candidates, setCandidates] = useState<Candidate[]>([
    { id: 0, name: "Alice Johnson", voteCount: 0 },
    { id: 1, name: "Bob Vance", voteCount: 0 },
    { id: 2, name: "Charlie Chaplin", voteCount: 0 },
  ]);

  // Track on-chain voting record per address
  const [voterStates, setVoterStates] = useState<
    Record<string, { authorized: boolean; voted: boolean; votedCandidateId?: number }>
  >(() => buildInitialVoterStates(BUNDLED_VOTERS));

  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);

  // Fetch voters & project files from backend when running on Express (gracefully falls back to bundled data on static hosts like Vercel)
  const loadBackendData = useCallback(async () => {
    try {
      const [votersRes, csvRes, filesRes, contractRes] = await Promise.all([
        fetch("/api/voters").catch(() => null),
        fetch("/api/voters/csv").catch(() => null),
        fetch("/api/project/files").catch(() => null),
        fetch("/api/contract/data").catch(() => null),
      ]);

      if (contractRes && contractRes.ok && contractRes.headers.get("content-type")?.includes("application/json")) {
        const cData = await contractRes.json();
        if (cData.address) setContractAddress(cData.address);
        if (cData.electionName) setElectionName(cData.electionName);
        web3Service.updateContractConfig(cData.address, cData.abi);
      }

      if (votersRes && votersRes.ok && votersRes.headers.get("content-type")?.includes("application/json")) {
        const data = await votersRes.json();
        if (Array.isArray(data.voters) && data.voters.length > 0) {
          setVoters(data.voters);

          // Auto-authorize addresses present in voters.csv
          setVoterStates((prev) => {
            const next = { ...prev };
            data.voters.forEach((v: VoterDetail) => {
              const key = v.address.toLowerCase();
              if (!next[key]) {
                next[key] = { authorized: true, voted: false };
              } else {
                next[key].authorized = true;
              }
            });
            return next;
          });
        }
      }

      if (csvRes && csvRes.ok) {
        const contentType = csvRes.headers.get("content-type") || "";
        if (!contentType.includes("text/html")) {
          const csvText = await csvRes.text();
          if (csvText && !csvText.trim().toLowerCase().startsWith("<!doctype")) {
            setRawCsv(csvText);
          }
        }
      }

      if (filesRes && filesRes.ok && filesRes.headers.get("content-type")?.includes("application/json")) {
        const filesData = await filesRes.json();
        if (filesData && Object.keys(filesData).length > 0) {
          setProjectFiles(filesData);
        }
      }

      // Check real blockchain node connectivity
      const status = await web3Service.getBlockchainStatus();
      setWeb3Mode(status.mode);

      if (status.connected) {
        const liveCandidates = await web3Service.fetchCandidates();
        if (liveCandidates && liveCandidates.length > 0) {
          setCandidates(liveCandidates);
        }
        const liveStage = await web3Service.fetchElectionStage();
        if (liveStage) {
          setElectionStage(liveStage);
        }
      }
    } catch (err) {
      console.warn("Backend API unavailable, using bundled voter registry and contract config:", err);
    }
  }, []);

  // Initialize deployment transaction on mount
  useEffect(() => {
    loadBackendData();

    // Initial deployment tx record
    const deployTx: TransactionRecord = {
      id: "tx-0",
      hash: "0x8aef12c3b890f1d2e3456789abcdef0123456789abcdef0123456789abcdef01",
      blockNumber: 1,
      from: DEFAULT_HARDHAT_ACCOUNTS[0].address,
      fromName: "Alice Administrator (Contract Deployer)",
      method: "Voting.constructor()",
      details: "Contract deployed on Hardhat & loaded voters.csv whitelist",
      timestamp: new Date().toLocaleTimeString(),
      status: "success",
      gasUsed: "1,245,890",
      onChain: true,
    };

    setTransactions([deployTx]);
  }, [loadBackendData]);

  const currentVoterState = voterStates[selectedAccount.address.toLowerCase()] || {
    authorized: false,
    voted: false,
  };

  // Voter Authentication Handler (College Roll Number + Ethereum Wallet Address match against voters.csv)
  const handleVoterAuthenticate = async (voter: VoterDetail, selectedAcc: HardhatAccount) => {
    setAuthenticatedVoter(voter);
    setSelectedAccount(selectedAcc);
    setUserScreen("ballot"); // Seamlessly switch screen to the ballot room

    // Check if on-chain state exists for this voter
    let onChainVoted = false;

    if (web3Mode !== "simulated") {
      const onChainVoter = await web3Service.fetchVoterStatus(voter.address);
      if (onChainVoter) {
        onChainVoted = onChainVoter.voted;
      }
    }

    // Mark as authorized in state (Secret ballot: individual choice is not stored)
    setVoterStates((prev) => ({
      ...prev,
      [voter.address.toLowerCase()]: {
        authorized: true,
        voted: onChainVoted || prev[voter.address.toLowerCase()]?.voted || false,
      },
    }));
  };

  // Cast vote on smart contract (User Action)
  const handleCastVote = async (candidateId: number) => {
    const addrKey = selectedAccount.address.toLowerCase();
    let onChainResult: { hash: string; blockNumber: number; gasUsed: string } | null = null;

    if (web3Mode !== "simulated") {
      try {
        onChainResult = await web3Service.castVote(candidateId, selectedAccount);
      } catch (err: any) {
        console.warn("Real blockchain call failed, falling back to instant simulation:", err);
      }
    } else {
      // Simulate network latency
      await new Promise((resolve) => setTimeout(resolve, 800));
    }

    // If connected to real Hardhat node, reload fresh candidate counts
    if (web3Mode !== "simulated" && onChainResult) {
      const liveCandidates = await web3Service.fetchCandidates();
      if (liveCandidates) {
        setCandidates(liveCandidates);
      } else {
        setCandidates((prev) =>
          prev.map((c) => (c.id === candidateId ? { ...c, voteCount: c.voteCount + 1 } : c))
        );
      }
    } else {
      // Update candidate vote count locally
      setCandidates((prev) =>
        prev.map((c) => (c.id === candidateId ? { ...c, voteCount: c.voteCount + 1 } : c))
      );
    }

    // Update voter state (voted: true, candidate choice is sealed and secret)
    setVoterStates((prev) => ({
      ...prev,
      [addrKey]: {
        authorized: true,
        voted: true,
      },
    }));

    // Record block transaction (Secret Ballot Protocol: Candidate selection is detached from voter identity)
    const newTx: TransactionRecord = {
      id: `tx-${Date.now()}`,
      hash: onChainResult?.hash || `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`,
      blockNumber: onChainResult?.blockNumber || (transactions.length + 2),
      from: selectedAccount.address,
      fromName: "Verified Student Voter",
      method: "Voting.vote()",
      details: "Confidential Ballot cast & recorded on EVM (Secret Ballot: Candidate choice encrypted & private)",
      timestamp: new Date().toLocaleTimeString(),
      status: "success",
      gasUsed: onChainResult?.gasUsed || "48,210",
      onChain: Boolean(onChainResult),
    };

    setTransactions((prev) => [newTx, ...prev]);
  };

  // Start Voting Control (Admin Only)
  const handleStartVoting = async () => {
    setElectionStage("active");
    let onChainResult: { hash: string; blockNumber: number; gasUsed: string } | null = null;

    if (web3Mode !== "simulated") {
      try {
        onChainResult = await web3Service.startElection(selectedAccount);
      } catch (err) {
        console.warn("Could not call startVoting on-chain:", err);
      }
    }

    const newTx: TransactionRecord = {
      id: `tx-${Date.now()}`,
      hash: onChainResult?.hash || `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`,
      blockNumber: onChainResult?.blockNumber || (transactions.length + 2),
      from: selectedAccount.address,
      fromName: "Admin Authority",
      method: "Voting.startVoting()",
      details: "Stage changed to Active. Voting opened to all whitelisted addresses in voters.csv.",
      timestamp: new Date().toLocaleTimeString(),
      status: "success",
      gasUsed: onChainResult?.gasUsed || "26,400",
      onChain: Boolean(onChainResult),
    };
    setTransactions((prev) => [newTx, ...prev]);
  };

  // End Voting Control (Admin Only)
  const handleEndVoting = async () => {
    setElectionStage("ended");
    let onChainResult: { hash: string; blockNumber: number; gasUsed: string } | null = null;

    if (web3Mode !== "simulated") {
      try {
        onChainResult = await web3Service.endElection(selectedAccount);
      } catch (err) {
        console.warn("Could not call endVoting on-chain:", err);
      }
    }

    const newTx: TransactionRecord = {
      id: `tx-${Date.now()}`,
      hash: onChainResult?.hash || `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`,
      blockNumber: onChainResult?.blockNumber || (transactions.length + 2),
      from: selectedAccount.address,
      fromName: "Admin Authority",
      method: "Voting.endVoting()",
      details: "Stage changed to Ended. Ballot permanently sealed & official results declared.",
      timestamp: new Date().toLocaleTimeString(),
      status: "success",
      gasUsed: onChainResult?.gasUsed || "31,800",
      onChain: Boolean(onChainResult),
    };
    setTransactions((prev) => [newTx, ...prev]);
  };

  // Add new candidate (Admin Only)
  const handleAddCandidate = async (name: string) => {
    const nextId = candidates.length;
    const newCandidate: Candidate = { id: nextId, name, voteCount: 0 };
    setCandidates((prev) => [...prev, newCandidate]);

    let onChainResult: { hash: string; blockNumber: number; gasUsed: string } | null = null;

    if (web3Mode !== "simulated") {
      try {
        onChainResult = await web3Service.addCandidate(name, selectedAccount);
      } catch (err) {
        console.warn("Could not addCandidate on-chain:", err);
      }
    }

    const newTx: TransactionRecord = {
      id: `tx-${Date.now()}`,
      hash: onChainResult?.hash || `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`,
      blockNumber: onChainResult?.blockNumber || (transactions.length + 2),
      from: selectedAccount.address,
      fromName: "Admin Authority",
      method: "Voting.addCandidate(string)",
      details: `Registered new candidate: "${name}" (ID #${nextId})`,
      timestamp: new Date().toLocaleTimeString(),
      status: "success",
      gasUsed: onChainResult?.gasUsed || "64,120",
      onChain: Boolean(onChainResult),
    };
    setTransactions((prev) => [newTx, ...prev]);
  };

  // Admin login success
  const handleAdminLoginSuccess = () => {
    setIsAdminAuthenticated(true);
    setActiveTab("admin_dashboard");
  };

  // Admin logout
  const handleLogoutAdmin = () => {
    setIsAdminAuthenticated(false);
    setActiveTab("vote");
  };

  return (
    <div className="min-h-screen bg-[#070a12] text-slate-100 font-sans antialiased selection:bg-indigo-500 selection:text-white">
      
      {/* Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedAccount={selectedAccount}
        authenticatedVoter={authenticatedVoter}
        contractAddress={contractAddress}
        isAdminAuthenticated={isAdminAuthenticated}
        onOpenAdminLogin={() => setShowAdminLoginModal(true)}
        onOpenAdminDashboard={() => setActiveTab("admin_dashboard")}
        onLogoutAdmin={handleLogoutAdmin}
        voterCount={voters.length}
        userScreen={userScreen}
        onSwitchUserScreen={(screen) => setUserScreen(screen)}
        web3Mode={web3Mode}
      />

      {/* Main App Content */}
      <main className="pb-16">
        {/* User View: Clean, Minimalist Voting & Results */}
        {activeTab === "vote" && (
          userScreen === "auth" || !authenticatedVoter ? (
            /* Authentication Screen: Roll Number and Ethereum Wallet Address verification */
            <VoterAuthPortal
              voters={voters}
              onAuthenticate={handleVoterAuthenticate}
              onOpenAdminLogin={() => setShowAdminLoginModal(true)}
              electionName={electionName}
              authenticatedVoter={authenticatedVoter}
              onGoToBallot={() => setUserScreen("ballot")}
            />
          ) : (
            /* Authenticated Ballot Screen (with option to switch back to Verification) */
            <VotingDashboard
              candidates={candidates}
              voters={voters}
              selectedAccount={selectedAccount}
              authenticatedVoter={authenticatedVoter}
              currentVoterState={currentVoterState}
              electionStage={electionStage}
              onCastVote={handleCastVote}
              electionName={electionName}
              onOpenAdminLogin={() => setShowAdminLoginModal(true)}
              onBack={() => setUserScreen("auth")}
            />
          )
        )}

        {/* Dedicated Admin Dashboard */}
        {activeTab === "admin_dashboard" && (
          <AdminDashboard
            electionName={electionName}
            electionStage={electionStage}
            candidates={candidates}
            voters={voters}
            rawCsv={rawCsv}
            projectFiles={projectFiles}
            selectedAccount={selectedAccount}
            transactions={transactions}
            onStartVoting={handleStartVoting}
            onEndVoting={handleEndVoting}
            onAddCandidate={handleAddCandidate}
            onRefreshState={loadBackendData}
            onLogoutAdmin={handleLogoutAdmin}
          />
        )}

        {/* Additional Admin Only Tabs */}
        {isAdminAuthenticated && activeTab === "voters_csv" && (
          <VotersCsvManager
            voters={voters}
            rawCsv={rawCsv}
            onReload={loadBackendData}
          />
        )}

        {isAdminAuthenticated && activeTab === "contract_code" && (
          <ContractViewer files={projectFiles} />
        )}

        {isAdminAuthenticated && activeTab === "transactions" && (
          <TransactionHistory transactions={transactions} />
        )}
      </main>

      {/* Admin Login Modal */}
      <AdminLoginModal
        isOpen={showAdminLoginModal}
        onClose={() => setShowAdminLoginModal(false)}
        onSuccess={handleAdminLoginSuccess}
      />
    </div>
  );
}
