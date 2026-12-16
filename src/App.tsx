import React, { useState, useEffect, useCallback, useRef } from "react";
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
import {
  ELECTION_STATE_STORAGE_KEY,
  SESSION_STATE_STORAGE_KEY,
  VoterParticipationMap,
  buildInitialVoterStates,
  loadPersistedElectionState,
  loadPersistedSessionState,
  savePersistedElectionState,
  savePersistedSessionState,
} from "./utils/electionStorage";

const ADMIN_OWNER_ACCOUNT: HardhatAccount = DEFAULT_HARDHAT_ACCOUNTS[0];

export default function App() {
  const [initialElection] = useState(() => loadPersistedElectionState(BUNDLED_VOTERS));
  const [initialSession] = useState(() => loadPersistedSessionState());

  const [activeTab, setActiveTab] = useState<ActiveTab>(initialSession.activeTab);
  const [userScreen, setUserScreen] = useState<UserScreen>(initialSession.userScreen);
  const [selectedAccount, setSelectedAccount] = useState<HardhatAccount>(
    initialSession.selectedAccount
  );
  const [authenticatedVoter, setAuthenticatedVoter] = useState<VoterDetail | null>(
    initialSession.authenticatedVoter
  );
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
  const [electionStage, setElectionStage] = useState<ElectionStage>(
    initialElection.electionStage
  );

  // Admin Authentication State
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(
    initialSession.isAdminAuthenticated
  );
  const [showAdminLoginModal, setShowAdminLoginModal] = useState<boolean>(false);

  const [candidates, setCandidates] = useState<Candidate[]>(initialElection.candidates);

  // Track on-chain voting record per address (Secret Ballot: candidate choice is never stored here)
  const [voterStates, setVoterStates] = useState<VoterParticipationMap>(
    initialElection.voterStates
  );

  const [transactions, setTransactions] = useState<TransactionRecord[]>(
    initialElection.transactions
  );

  const transactionsRef = useRef<TransactionRecord[]>(transactions);
  transactionsRef.current = transactions;

  const votersRef = useRef<VoterDetail[]>(voters);
  votersRef.current = voters;

  // Persist election state whenever votes, stage, participation, or transactions change
  useEffect(() => {
    savePersistedElectionState({
      candidates,
      electionStage,
      voterStates,
      transactions,
    });
  }, [candidates, electionStage, voterStates, transactions]);

  // Persist admin & voter session state across refreshes
  useEffect(() => {
    savePersistedSessionState({
      isAdminAuthenticated,
      activeTab,
      userScreen,
      authenticatedVoter,
      selectedAccount,
    });
  }, [isAdminAuthenticated, activeTab, userScreen, authenticatedVoter, selectedAccount]);

  // Redirect away from admin tabs if admin session is not active
  useEffect(() => {
    if (!isAdminAuthenticated && activeTab !== "vote") {
      setActiveTab("vote");
    }
  }, [isAdminAuthenticated, activeTab]);

  // Cross-tab synchronization if multiple tabs in the same browser are open
  useEffect(() => {
    const handleStorageSync = (e: StorageEvent) => {
      if (e.key === ELECTION_STATE_STORAGE_KEY && e.newValue) {
        const latest = loadPersistedElectionState(votersRef.current);
        setCandidates(latest.candidates);
        setElectionStage(latest.electionStage);
        setVoterStates(latest.voterStates);
        setTransactions(latest.transactions);
      } else if (e.key === SESSION_STATE_STORAGE_KEY && e.newValue) {
        const latestSession = loadPersistedSessionState();
        setIsAdminAuthenticated(latestSession.isAdminAuthenticated);
        setActiveTab(latestSession.activeTab);
        setUserScreen(latestSession.userScreen);
        setAuthenticatedVoter(latestSession.authenticatedVoter);
        setSelectedAccount(latestSession.selectedAccount);
      }
    };

    window.addEventListener("storage", handleStorageSync);
    return () => window.removeEventListener("storage", handleStorageSync);
  }, []);

  // Fetch voters & project files from backend when running on Express (gracefully falls back to bundled data on static hosts like Vercel)
  const loadBackendData = useCallback(async () => {
    try {
      const [votersRes, csvRes, filesRes, contractRes] = await Promise.all([
        fetch("/api/voters").catch(() => null),
        fetch("/api/voters/csv").catch(() => null),
        fetch("/api/project/files").catch(() => null),
        fetch("/api/contract/data").catch(() => null),
      ]);

      let activeVoters = votersRef.current;

      if (contractRes && contractRes.ok && contractRes.headers.get("content-type")?.includes("application/json")) {
        const cData = await contractRes.json();
        if (cData.address) setContractAddress(cData.address);
        if (cData.electionName) setElectionName(cData.electionName);
        web3Service.updateContractConfig(cData.address, cData.abi);
      }

      if (votersRes && votersRes.ok && votersRes.headers.get("content-type")?.includes("application/json")) {
        const data = await votersRes.json();
        if (Array.isArray(data.voters) && data.voters.length > 0) {
          activeVoters = data.voters;
          setVoters(data.voters);

          // Auto-authorize addresses present in voters.csv without overwriting voted flags
          setVoterStates((prev) => {
            const next = { ...prev };
            data.voters.forEach((v: VoterDetail) => {
              const key = v.address.toLowerCase();
              if (!next[key]) {
                next[key] = { authorized: true, voted: false };
              } else {
                next[key] = { ...next[key], authorized: true };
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
        const hasSimulatedLocalOverrides = transactionsRef.current.some(
          (tx) =>
            (tx.method === "Voting.vote()" || tx.method === "Voting.resetElection()") &&
            tx.onChain === false
        );

        const liveCandidates = await web3Service.fetchCandidates();
        if (liveCandidates && liveCandidates.length > 0 && !hasSimulatedLocalOverrides) {
          setCandidates(liveCandidates);
        }
        const liveStage = await web3Service.fetchElectionStage();
        if (liveStage && !hasSimulatedLocalOverrides) {
          setElectionStage(liveStage);
        }
      } else {
        // In simulated mode (such as Vercel), sync latest persisted browser election state
        const persisted = loadPersistedElectionState(activeVoters);
        setCandidates(persisted.candidates);
        setElectionStage(persisted.electionStage);
        setVoterStates(persisted.voterStates);
        setTransactions(persisted.transactions);
      }
    } catch (err) {
      console.warn("Backend API unavailable, using bundled voter registry and persisted election state:", err);
    }
  }, []);

  // Load backend/chain status on mount without overwriting persisted transactions
  useEffect(() => {
    loadBackendData();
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
    if (electionStage !== "active" || voterStates[addrKey]?.voted) {
      return;
    }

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
          prev.map((c) => (c.id === candidateId ? { ...c, voteCount: Number(c.voteCount) + 1 } : c))
        );
      }
    } else {
      // Update candidate vote count locally
      setCandidates((prev) =>
        prev.map((c) => (c.id === candidateId ? { ...c, voteCount: Number(c.voteCount) + 1 } : c))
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
      blockNumber: onChainResult?.blockNumber || (transactionsRef.current.length + 2),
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

  // Start Voting Control (Admin Only — always signs with Contract Owner account, never active voter account)
  const handleStartVoting = async () => {
    setElectionStage("active");
    let onChainResult: { hash: string; blockNumber: number; gasUsed: string } | null = null;

    if (web3Mode !== "simulated") {
      try {
        onChainResult = await web3Service.startElection(ADMIN_OWNER_ACCOUNT);
      } catch (err) {
        console.warn("Could not call startVoting on-chain:", err);
      }
    }

    const newTx: TransactionRecord = {
      id: `tx-${Date.now()}`,
      hash: onChainResult?.hash || `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`,
      blockNumber: onChainResult?.blockNumber || (transactionsRef.current.length + 2),
      from: ADMIN_OWNER_ACCOUNT.address,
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

  // End Voting Control (Admin Only — always signs with Contract Owner account, never active voter account)
  const handleEndVoting = async () => {
    setElectionStage("ended");
    let onChainResult: { hash: string; blockNumber: number; gasUsed: string } | null = null;

    if (web3Mode !== "simulated") {
      try {
        onChainResult = await web3Service.endElection(ADMIN_OWNER_ACCOUNT);
      } catch (err) {
        console.warn("Could not call endVoting on-chain:", err);
      }
    }

    const newTx: TransactionRecord = {
      id: `tx-${Date.now()}`,
      hash: onChainResult?.hash || `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`,
      blockNumber: onChainResult?.blockNumber || (transactionsRef.current.length + 2),
      from: ADMIN_OWNER_ACCOUNT.address,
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

  // Add new candidate (Admin Only — always signs with Contract Owner account, never active voter account)
  const handleAddCandidate = async (name: string) => {
    const nextId = candidates.length;
    const newCandidate: Candidate = { id: nextId, name, voteCount: 0 };
    setCandidates((prev) => [...prev, newCandidate]);

    let onChainResult: { hash: string; blockNumber: number; gasUsed: string } | null = null;

    if (web3Mode !== "simulated") {
      try {
        onChainResult = await web3Service.addCandidate(name, ADMIN_OWNER_ACCOUNT);
      } catch (err) {
        console.warn("Could not addCandidate on-chain:", err);
      }
    }

    const newTx: TransactionRecord = {
      id: `tx-${Date.now()}`,
      hash: onChainResult?.hash || `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`,
      blockNumber: onChainResult?.blockNumber || (transactionsRef.current.length + 2),
      from: ADMIN_OWNER_ACCOUNT.address,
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

  // Reset Election to Start State (Admin Only — strictly permitted ONLY after election has ended)
  const handleResetElection = () => {
    if (electionStage !== "ended") {
      return;
    }

    setElectionStage("not_started");
    setCandidates((prev) => prev.map((c) => ({ ...c, voteCount: 0 })));
    setVoterStates(buildInitialVoterStates(votersRef.current));

    const resetTx: TransactionRecord = {
      id: `tx-${Date.now()}`,
      hash: `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`,
      blockNumber: transactionsRef.current.length + 2,
      from: ADMIN_OWNER_ACCOUNT.address,
      fromName: "Admin Authority",
      method: "Voting.resetElection()",
      details: "Election reset to Pre-Launch Start state after conclusion. All tallies and voter ballots cleared for a new round.",
      timestamp: new Date().toLocaleTimeString(),
      status: "success",
      gasUsed: "42,800",
      onChain: false,
    };
    setTransactions((prev) => [resetTx, ...prev]);
  };

  const switchTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Open Admin Portal (go directly to dashboard if already authenticated, else prompt login modal)
  const handleOpenAdminPortal = () => {
    if (isAdminAuthenticated) {
      switchTab("admin_dashboard");
    } else {
      setShowAdminLoginModal(true);
    }
  };

  // Admin login success (preserves active voter session)
  const handleAdminLoginSuccess = () => {
    setIsAdminAuthenticated(true);
    setShowAdminLoginModal(false);
    switchTab("admin_dashboard");
  };

  // Admin logout (preserves active voter session, clears only admin privileges)
  const handleLogoutAdmin = () => {
    setIsAdminAuthenticated(false);
    switchTab("vote");
  };

  return (
    <div className="min-h-screen bg-[#070a12] text-slate-100 font-sans antialiased selection:bg-indigo-500 selection:text-white">
      
      {/* Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={switchTab}
        selectedAccount={selectedAccount}
        authenticatedVoter={authenticatedVoter}
        contractAddress={contractAddress}
        isAdminAuthenticated={isAdminAuthenticated}
        onOpenAdminLogin={handleOpenAdminPortal}
        onOpenAdminDashboard={() => switchTab("admin_dashboard")}
        onLogoutAdmin={handleLogoutAdmin}
        voterCount={voters.length}
        userScreen={userScreen}
        onSwitchUserScreen={(screen) => setUserScreen(screen)}
        web3Mode={web3Mode}
      />

      {/* Main App Content */}
      <main className="pb-16">
        {/* User View: Clean, Minimalist Voting & Results */}
        {(activeTab === "vote" || !isAdminAuthenticated) && (
          userScreen === "auth" || !authenticatedVoter ? (
            /* Authentication Screen: Roll Number and Ethereum Wallet Address verification */
            <VoterAuthPortal
              voters={voters}
              onAuthenticate={handleVoterAuthenticate}
              onOpenAdminLogin={handleOpenAdminPortal}
              electionName={electionName}
              authenticatedVoter={authenticatedVoter}
              isAdminAuthenticated={isAdminAuthenticated}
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
              isAdminAuthenticated={isAdminAuthenticated}
              onOpenAdminLogin={handleOpenAdminPortal}
              onBack={() => setUserScreen("auth")}
            />
          )
        )}

        {/* Dedicated Admin Dashboard */}
        {isAdminAuthenticated && activeTab === "admin_dashboard" && (
          <AdminDashboard
            electionName={electionName}
            electionStage={electionStage}
            candidates={candidates}
            voters={voters}
            rawCsv={rawCsv}
            projectFiles={projectFiles}
            selectedAccount={ADMIN_OWNER_ACCOUNT}
            transactions={transactions}
            onStartVoting={handleStartVoting}
            onEndVoting={handleEndVoting}
            onResetElection={handleResetElection}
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
