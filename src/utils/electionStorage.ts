import { ActiveTab, Candidate, ElectionStage, HardhatAccount, TransactionRecord, UserScreen, VoterDetail } from "../types";
import { DEFAULT_HARDHAT_ACCOUNTS } from "../data/hardhatAccounts";

export const ELECTION_STATE_STORAGE_KEY = "votingchain_election_state_v1";
export const SESSION_STATE_STORAGE_KEY = "votingchain_session_state_v1";

export type VoterParticipationMap = Record<string, { authorized: boolean; voted: boolean }>;

export interface PersistedElectionState {
  candidates: Candidate[];
  electionStage: ElectionStage;
  voterStates: VoterParticipationMap;
  transactions: TransactionRecord[];
}

export interface PersistedSessionState {
  isAdminAuthenticated: boolean;
  activeTab: ActiveTab;
  userScreen: UserScreen;
  authenticatedVoter: VoterDetail | null;
  selectedAccount: HardhatAccount;
}

export const DEFAULT_CANDIDATES: Candidate[] = [
  { id: 0, name: "Alice Johnson", voteCount: 0 },
  { id: 1, name: "Bob Vance", voteCount: 0 },
  { id: 2, name: "Charlie Chaplin", voteCount: 0 },
];

export const buildInitialVoterStates = (voterList: VoterDetail[]): VoterParticipationMap => {
  const initial: VoterParticipationMap = {};
  voterList.forEach((v) => {
    if (v.address) {
      initial[v.address.toLowerCase()] = { authorized: true, voted: false };
    }
  });
  return initial;
};

export const createInitialDeployTransaction = (): TransactionRecord => ({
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
});

/**
 * Strips any candidate selection from voterStates before persisting to keep Secret Ballot invariant.
 */
export const sanitizeVoterStates = (states: VoterParticipationMap): VoterParticipationMap => {
  const sanitized: VoterParticipationMap = {};
  Object.entries(states).forEach(([addr, value]) => {
    sanitized[addr.toLowerCase()] = {
      authorized: Boolean(value?.authorized),
      voted: Boolean(value?.voted),
    };
  });
  return sanitized;
};

export const loadPersistedElectionState = (
  defaultVoters: VoterDetail[]
): PersistedElectionState => {
  const fallback: PersistedElectionState = {
    candidates: DEFAULT_CANDIDATES,
    electionStage: "active",
    voterStates: buildInitialVoterStates(defaultVoters),
    transactions: [createInitialDeployTransaction()],
  };

  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(ELECTION_STATE_STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<PersistedElectionState>;
    const candidates =
      Array.isArray(parsed.candidates) && parsed.candidates.length > 0
        ? parsed.candidates.map((c, idx) => ({
            id: typeof c.id === "number" ? c.id : idx,
            name: String(c.name || `Candidate ${idx + 1}`),
            voteCount: Number(c.voteCount) || 0,
          }))
        : fallback.candidates;

    const electionStage: ElectionStage =
      parsed.electionStage === "not_started" ||
      parsed.electionStage === "active" ||
      parsed.electionStage === "ended"
        ? parsed.electionStage
        : fallback.electionStage;

    const baseVoterStates = buildInitialVoterStates(defaultVoters);
    if (parsed.voterStates && typeof parsed.voterStates === "object") {
      Object.entries(parsed.voterStates).forEach(([addr, val]) => {
        const key = addr.toLowerCase();
        baseVoterStates[key] = {
          authorized: val?.authorized !== undefined ? Boolean(val.authorized) : true,
          voted: Boolean(val?.voted),
        };
      });
    }

    const transactions: TransactionRecord[] =
      Array.isArray(parsed.transactions) && parsed.transactions.length > 0
        ? parsed.transactions
            .filter((tx) => tx && typeof tx === "object")
            .map((tx, idx) => ({
              id: typeof tx.id === "string" && tx.id ? tx.id : `tx-restored-${idx}`,
              hash:
                typeof tx.hash === "string" && tx.hash.length >= 10
                  ? tx.hash
                  : "0x0000000000000000000000000000000000000000000000000000000000000000",
              blockNumber: Number(tx.blockNumber) || idx + 1,
              from:
                typeof tx.from === "string" && tx.from.length >= 8
                  ? tx.from
                  : DEFAULT_HARDHAT_ACCOUNTS[0].address,
              fromName: typeof tx.fromName === "string" ? tx.fromName : "Verified User",
              method: typeof tx.method === "string" ? tx.method : "Voting.tx()",
              details: typeof tx.details === "string" ? tx.details : "Recorded transaction",
              timestamp: typeof tx.timestamp === "string" ? tx.timestamp : "",
              status: tx.status === "failed" ? "failed" : "success",
              gasUsed: typeof tx.gasUsed === "string" ? tx.gasUsed : "21,000",
              onChain: Boolean(tx.onChain),
            }))
        : fallback.transactions;

    return {
      candidates,
      electionStage,
      voterStates: baseVoterStates,
      transactions: transactions.length > 0 ? transactions : fallback.transactions,
    };
  } catch {
    return fallback;
  }
};

export const savePersistedElectionState = (state: PersistedElectionState): void => {
  if (typeof window === "undefined") return;
  try {
    const payload: PersistedElectionState = {
      candidates: state.candidates,
      electionStage: state.electionStage,
      voterStates: sanitizeVoterStates(state.voterStates),
      transactions: state.transactions,
    };
    window.localStorage.setItem(ELECTION_STATE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / private-browsing errors
  }
};

export const loadPersistedSessionState = (): PersistedSessionState => {
  const fallback: PersistedSessionState = {
    isAdminAuthenticated: false,
    activeTab: "vote",
    userScreen: "auth",
    authenticatedVoter: null,
    selectedAccount: DEFAULT_HARDHAT_ACCOUNTS[0],
  };

  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(SESSION_STATE_STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<PersistedSessionState>;
    const isAdminAuthenticated = Boolean(parsed.isAdminAuthenticated);

    const validTabs: ActiveTab[] = [
      "vote",
      "transactions",
      "voters_csv",
      "contract_code",
      "admin_dashboard",
    ];
    let activeTab: ActiveTab = validTabs.includes(parsed.activeTab as ActiveTab)
      ? (parsed.activeTab as ActiveTab)
      : "vote";

    if (!isAdminAuthenticated && activeTab !== "vote") {
      activeTab = "vote";
    }

    const rawVoter = parsed.authenticatedVoter;
    const authenticatedVoter: VoterDetail | null =
      rawVoter && typeof rawVoter.address === "string" && rawVoter.address.length >= 10
        ? {
            rollNumber: String(rawVoter.rollNumber || ""),
            address: rawVoter.address,
            name: String(rawVoter.name || "Verified Voter"),
            email: String(rawVoter.email || "N/A"),
            department: String(rawVoter.department || "General"),
            role: String(rawVoter.role || "Voter"),
          }
        : null;

    let userScreen: UserScreen =
      parsed.userScreen === "ballot" || parsed.userScreen === "auth"
        ? parsed.userScreen
        : "auth";
    if (!authenticatedVoter && userScreen === "ballot") {
      userScreen = "auth";
    }

    const rawAcc = parsed.selectedAccount;
    const selectedAccount: HardhatAccount =
      rawAcc && typeof rawAcc.address === "string" && rawAcc.address.length >= 10
        ? {
            index: Number(rawAcc.index) || 0,
            address: rawAcc.address,
            privateKey: String(rawAcc.privateKey || ""),
            label: String(rawAcc.label || "Account"),
            balanceEth: String(rawAcc.balanceEth || "10000.0"),
          }
        : fallback.selectedAccount;

    return {
      isAdminAuthenticated,
      activeTab,
      userScreen,
      authenticatedVoter,
      selectedAccount,
    };
  } catch {
    return fallback;
  }
};

export const savePersistedSessionState = (session: PersistedSessionState): void => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SESSION_STATE_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota / private-browsing errors
  }
};
