export interface Candidate {
  id: number;
  name: string;
  voteCount: number;
}

export interface VoterDetail {
  rollNumber: string;
  address: string;
  name: string;
  email: string;
  department: string;
  role: string;
  authorized?: boolean;
  voted?: boolean;
  votedCandidateId?: number;
}

export interface AuthenticatedVoterSession {
  rollNumber: string;
  address: string;
  name: string;
  department: string;
  email: string;
  authenticatedAt: string;
}

export interface TransactionRecord {
  id: string;
  hash: string;
  blockNumber: number;
  from: string;
  fromName?: string;
  method: string;
  details: string;
  timestamp: string;
  status: "success" | "failed";
  gasUsed: string;
  onChain?: boolean;
}

export interface HardhatAccount {
  index: number;
  address: string;
  privateKey: string;
  label: string;
  balanceEth: string;
}

export type ElectionStage = "not_started" | "active" | "ended";

export type UserScreen = "auth" | "ballot";

export type Web3Mode = "hardhat-localhost" | "simulated";

export type ActiveTab = "vote" | "transactions" | "voters_csv" | "contract_code" | "admin_dashboard";
