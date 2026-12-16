import React, { useState } from "react";
import {
  Play,
  Flag,
  Plus,
  RefreshCw,
  Trophy,
  Users,
  Shield,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  LogOut,
  ArrowLeft,
  Sparkles,
  BarChart3,
  ExternalLink,
  Code
} from "lucide-react";
import { Candidate, VoterDetail, HardhatAccount, ElectionStage, TransactionRecord } from "../types";
import { VotersCsvManager } from "./VotersCsvManager";
import { ContractViewer } from "./ContractViewer";
import { VoteDistributionChart } from "./VoteDistributionChart";

interface AdminDashboardProps {
  electionName: string;
  electionStage: ElectionStage;
  candidates: Candidate[];
  voters: VoterDetail[];
  rawCsv: string;
  projectFiles: Record<string, string>;
  selectedAccount: HardhatAccount;
  transactions: TransactionRecord[];
  onStartVoting: () => void;
  onEndVoting: () => void;
  onResetElection: () => void;
  onAddCandidate: (name: string) => void;
  onRefreshState: () => void;
  onLogoutAdmin: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  electionName,
  electionStage,
  candidates,
  voters,
  rawCsv,
  projectFiles,
  selectedAccount,
  transactions,
  onStartVoting,
  onEndVoting,
  onResetElection,
  onAddCandidate,
  onRefreshState,
  onLogoutAdmin,
}) => {
  const [adminTab, setAdminTab] = useState<"controls" | "voters" | "contract">("controls");
  const [newCandidateName, setNewCandidateName] = useState("");
  const [showAddCandidateModal, setShowAddCandidateModal] = useState(false);
  const [confirmEndModal, setConfirmEndModal] = useState(false);
  const [confirmResetModal, setConfirmResetModal] = useState(false);

  const totalVotes = candidates.reduce((sum, c) => sum + Number(c.voteCount), 0);
  const totalEligibleVoters = voters.length;
  const turnoutPercentage = totalEligibleVoters > 0 ? ((totalVotes / totalEligibleVoters) * 100).toFixed(1) : "0.0";

  // Sorted candidates for rankings
  const sortedCandidates = [...candidates].sort((a, b) => Number(b.voteCount) - Number(a.voteCount));
  const highestVote = sortedCandidates.length > 0 ? Number(sortedCandidates[0].voteCount) : 0;
  const winners = sortedCandidates.filter((c) => Number(c.voteCount) === highestVote && highestVote > 0);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCandidateName.trim()) {
      onAddCandidate(newCandidateName.trim());
      setNewCandidateName("");
      setShowAddCandidateModal(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8 animate-fadeIn">
      
      {/* Top Admin Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Election Control Console
              </h2>
              <span className="bg-amber-500/20 text-amber-300 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-amber-500/40">
                ADMIN PRIVILEGES
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Governing: <span className="text-slate-200 font-medium">{electionName}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={onRefreshState}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-xl border border-slate-700 flex items-center gap-1.5 transition"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
            Sync State
          </button>

          <button
            onClick={onLogoutAdmin}
            className="px-4 py-2 bg-rose-600/15 hover:bg-rose-600/25 text-rose-300 text-xs font-semibold rounded-xl border border-rose-500/30 flex items-center gap-1.5 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Exit Admin Mode
          </button>
        </div>
      </div>

      {/* Admin Sub-Navigation */}
      <div className="flex items-center space-x-2 border-b border-slate-800/60 pb-3">
        <button
          onClick={() => setAdminTab("controls")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            adminTab === "controls"
              ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          Election Lifecycle & Candidates
        </button>

        <button
          onClick={() => setAdminTab("voters")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            adminTab === "voters"
              ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          Voter Whitelist (voters.csv)
          <span className="bg-slate-800 px-2 py-0.5 rounded-full text-[10px] text-slate-300 font-mono">
            {voters.length}
          </span>
        </button>

        <button
          onClick={() => setAdminTab("contract")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            adminTab === "contract"
              ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
          }`}
        >
          <Code className="w-4 h-4" />
          Smart Contract & Audit
        </button>
      </div>

      {/* Main Tab Content */}
      {adminTab === "controls" && (
        <div className="space-y-8">
          
          {/* ========================================================================= */}
          {/* PRIMARY LIFECYCLE ACTION PANEL - MINIMALIST, SPACIOUS & PROMINENT        */}
          {/* ========================================================================= */}
          <div className="bg-gradient-to-b from-slate-900 to-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase font-extrabold tracking-wider text-slate-400">
                    Lifecycle Controller
                  </span>
                  
                  {electionStage === "not_started" && (
                    <span className="bg-amber-500/20 text-amber-300 text-xs font-bold px-3 py-1 rounded-full border border-amber-500/30">
                      Stage: Ready to Start
                    </span>
                  )}
                  {electionStage === "active" && (
                    <span className="bg-emerald-500/20 text-emerald-300 text-xs font-bold px-3 py-1 rounded-full border border-emerald-500/30 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                      Stage: Live Voting in Progress
                    </span>
                  )}
                  {electionStage === "ended" && (
                    <span className="bg-purple-500/20 text-purple-300 text-xs font-bold px-3 py-1 rounded-full border border-purple-500/30 flex items-center gap-1.5">
                      <Trophy className="w-3.5 h-3.5 text-amber-400" />
                      Stage: Voting Ended (Results Certified)
                    </span>
                  )}
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-white">
                  {electionStage === "not_started" && "Election is currently in Pre-Launch state"}
                  {electionStage === "active" && "Voting is currently Open to all Whitelisted Voters"}
                  {electionStage === "ended" && "Election is Concluded and Results are Declared"}
                </h3>

                <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
                  {electionStage === "not_started" &&
                    "Click 'Start Voting' to open the ballot to all whitelisted addresses in voters.csv."}
                  {electionStage === "active" &&
                    "Voters can cast their sealed votes. When ready, click 'End Voting' to finalize tally and announce results."}
                  {electionStage === "ended" &&
                    "Final results have been declared. You can re-open voting if further balloting is needed, or reset the election back to the start state for a new round."}
                </p>
              </div>

              {/* SPECIFIC ADMIN ACTION BUTTONS (SPACIOUS & MINIMALIST) */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 shrink-0">
                {electionStage === "not_started" && (
                  <button
                    onClick={onStartVoting}
                    className="px-8 py-4 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white text-sm font-bold rounded-2xl transition shadow-xl shadow-emerald-600/30 flex items-center justify-center gap-3 cursor-pointer"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    <span>Start Voting Session</span>
                  </button>
                )}

                {electionStage === "active" && (
                  <>
                    <button
                      onClick={() => setConfirmEndModal(true)}
                      className="px-8 py-4 bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white text-sm font-bold rounded-2xl transition shadow-xl shadow-rose-600/30 flex items-center justify-center gap-3 cursor-pointer"
                    >
                      <Flag className="w-5 h-5" />
                      <span>End Voting & Declare Results</span>
                    </button>
                  </>
                )}

                {electionStage === "ended" && (
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={onStartVoting}
                      className="px-5 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-2xl border border-slate-700 flex items-center gap-2 transition cursor-pointer"
                    >
                      <Play className="w-4 h-4 text-emerald-400" />
                      Re-open Voting Session
                    </button>

                    <button
                      type="button"
                      onClick={() => setConfirmResetModal(true)}
                      className="px-5 py-3.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs font-bold rounded-2xl border border-amber-500/40 flex items-center gap-2 transition cursor-pointer shadow-lg shadow-amber-500/10"
                    >
                      <RotateCcw className="w-4 h-4 text-amber-400" />
                      Reset Election to Start
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-800/80">
              <div className="bg-slate-800/30 p-4 rounded-2xl border border-slate-800">
                <span className="text-xs text-slate-400 font-semibold block">Total Ballots Cast</span>
                <span className="text-2xl font-extrabold text-white mt-1 block">{totalVotes}</span>
              </div>

              <div className="bg-slate-800/30 p-4 rounded-2xl border border-slate-800">
                <span className="text-xs text-slate-400 font-semibold block">Voter Turnout</span>
                <span className="text-2xl font-extrabold text-indigo-400 mt-1 block">{turnoutPercentage}%</span>
              </div>

              <div className="bg-slate-800/30 p-4 rounded-2xl border border-slate-800">
                <span className="text-xs text-slate-400 font-semibold block">Whitelisted Voters</span>
                <span className="text-2xl font-extrabold text-slate-200 mt-1 block">{totalEligibleVoters}</span>
              </div>

              <div className="bg-slate-800/30 p-4 rounded-2xl border border-slate-800">
                <span className="text-xs text-slate-400 font-semibold block">
                  {electionStage === "ended" ? "Winner Declared" : "Leading Candidate"}
                </span>
                <span className="text-base font-bold text-amber-400 mt-1.5 block truncate">
                  {winners.length > 0 ? winners.map((w) => w.name).join(", ") : "None yet"}
                </span>
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* REAL-TIME D3 VOTE DISTRIBUTION PIE CHART                                 */}
          {/* ========================================================================= */}
          <VoteDistributionChart
            candidates={candidates}
            totalVotes={totalVotes}
            electionStage={electionStage}
          />

          {/* ========================================================================= */}
          {/* CANDIDATES OVERSIGHT TABLE / CARDS                                       */}
          {/* ========================================================================= */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="text-lg font-bold text-white flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-indigo-400" />
                  Candidate Live Standings & Registry
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Real-time vote tallies directly synced from Solidity contract storage
                </p>
              </div>

              {electionStage === "not_started" ? (
                <button
                  onClick={() => setShowAddCandidateModal(true)}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition flex items-center gap-2 self-start sm:self-auto cursor-pointer shadow-lg shadow-indigo-600/20"
                >
                  <Plus className="w-4 h-4" />
                  Register Candidate (Pre-Launch)
                </button>
              ) : (
                <div className="px-3.5 py-2 bg-slate-800/80 border border-slate-700/80 rounded-xl text-slate-400 text-xs font-semibold flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-amber-400" />
                  <span>Nominee List Sealed on Smart Contract</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {candidates.map((candidate, idx) => {
                const voteCnt = Number(candidate.voteCount);
                const pct = totalVotes > 0 ? ((voteCnt / totalVotes) * 100).toFixed(1) : "0.0";
                const isLeader = winners.some((w) => w.id === candidate.id && voteCnt > 0);

                return (
                  <div
                    key={candidate.id}
                    className={`p-5 rounded-2xl border transition-all ${
                      isLeader
                        ? "bg-amber-500/5 border-amber-500/40 shadow-lg shadow-amber-500/5"
                        : "bg-slate-800/40 border-slate-800"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-slate-200">
                          #{candidate.id + 1}
                        </div>
                        <div>
                          <h5 className="font-bold text-white text-sm">{candidate.name}</h5>
                          <span className="text-[11px] text-slate-400">ID: {candidate.id}</span>
                        </div>
                      </div>

                      {isLeader && (
                        <span className="bg-amber-500/20 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-500/30 flex items-center gap-1">
                          <Trophy className="w-3 h-3 text-amber-400" />
                          {electionStage === "ended" ? "Winner" : "Leader"}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1.5 mt-4">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-300 font-mono">{voteCnt} Votes</span>
                        <span className="text-indigo-400 font-mono">{pct}%</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-2 rounded-full transition-all duration-500 ${
                            isLeader ? "bg-amber-400" : "bg-indigo-500"
                          }`}
                          style={{ width: `${pct}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Voters Tab */}
      {adminTab === "voters" && (
        <VotersCsvManager
          voters={voters}
          rawCsv={rawCsv}
          onReload={onRefreshState}
        />
      )}

      {/* Contract & Audit Tab */}
      {adminTab === "contract" && (
        <ContractViewer files={projectFiles} />
      )}

      {/* ========================================================================= */}
      {/* ADD CANDIDATE MODAL                                                      */}
      {/* ========================================================================= */}
      {showAddCandidateModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-5">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Plus className="w-5 h-5 text-indigo-400" />
              Register New Election Candidate
            </h3>
            <p className="text-xs text-slate-400">
              This executes the Solidity contract call <code className="text-indigo-300 font-mono">addCandidate(string)</code> with Admin signature.
            </p>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Candidate Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Jordan Hayes"
                  value={newCandidateName}
                  onChange={(e) => setNewCandidateName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddCandidateModal(false)}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition shadow-lg shadow-indigo-600/20"
                >
                  Register Candidate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* CONFIRM END VOTING MODAL                                                 */}
      {/* ========================================================================= */}
      {confirmEndModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-500/30 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 text-rose-400 flex items-center justify-center border border-rose-500/30">
              <Flag className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-xl font-bold text-white">End Voting & Declare Results?</h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Ending the voting session will permanently freeze the ballot on the smart contract, prevent any new votes, and officially publish final winner standings to all voters.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmEndModal(false)}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmEndModal(false);
                  onEndVoting();
                }}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-xl transition shadow-lg shadow-rose-600/25 flex items-center gap-1.5"
              >
                <Flag className="w-4 h-4" />
                Yes, End Voting Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* CONFIRM RESET ELECTION MODAL (AVAILABLE ONLY AFTER ENDED)                 */}
      {/* ========================================================================= */}
      {confirmResetModal && electionStage === "ended" && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/30 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <RotateCcw className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-xl font-bold text-white">Reset Election to Start State?</h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                This will return the election to the Pre-Launch start state, clear all candidate vote tallies back to 0, and reset voter participation so registered voters can cast ballots in a fresh election round.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetModal(false)}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmResetModal(false);
                  onResetElection();
                }}
                className="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-xl transition shadow-lg shadow-amber-600/25 flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Yes, Reset to Start
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
