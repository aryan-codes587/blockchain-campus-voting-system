import React, { useState } from "react";
import {
  Vote,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Award,
  UserCheck,
  ShieldAlert,
  Trophy,
  BarChart3,
  CheckCircle,
  Sparkles,
  Shield,
  Layers,
  ChevronRight,
  Hash,
  Wallet,
  ShieldCheck,
  FileCheck,
  ArrowLeft
} from "lucide-react";
import { Candidate, VoterDetail, HardhatAccount, ElectionStage } from "../types";

interface VotingDashboardProps {
  candidates: Candidate[];
  voters: VoterDetail[];
  selectedAccount: HardhatAccount;
  authenticatedVoter: VoterDetail | null;
  currentVoterState: { authorized: boolean; voted: boolean; votedCandidateId?: number; name?: string; department?: string };
  electionStage: ElectionStage;
  onCastVote: (candidateId: number) => Promise<void>;
  electionName: string;
  isAdminAuthenticated?: boolean;
  onOpenAdminLogin: () => void;
  onBack: () => void;
}

export const VotingDashboard: React.FC<VotingDashboardProps> = ({
  candidates,
  voters,
  selectedAccount,
  authenticatedVoter,
  currentVoterState,
  electionStage,
  onCastVote,
  electionName,
  isAdminAuthenticated = false,
  onOpenAdminLogin,
  onBack,
}) => {
  const [castingId, setCastingId] = useState<number | null>(null);
  const [candidateToConfirm, setCandidateToConfirm] = useState<Candidate | null>(null);
  const [pledgeChecked, setPledgeChecked] = useState(false);

  const totalVotes = candidates.reduce((sum, c) => sum + Number(c.voteCount), 0);
  const totalEligibleVoters = voters.length;
  const turnoutPercentage = totalEligibleVoters > 0 ? ((totalVotes / totalEligibleVoters) * 100).toFixed(1) : "0.0";

  // Sorted candidates for final rankings (Shown only after election ended)
  const sortedCandidates = [...candidates].sort((a, b) => Number(b.voteCount) - Number(a.voteCount));
  const highestVote = sortedCandidates.length > 0 ? Number(sortedCandidates[0].voteCount) : 0;
  
  // Winners identification
  const winners = sortedCandidates.filter((c) => Number(c.voteCount) === highestVote && highestVote > 0);
  const isTie = winners.length > 1;

  const handleRequestVote = (candidate: Candidate) => {
    setCandidateToConfirm(candidate);
    setPledgeChecked(false);
  };

  const handleExecuteConfirmedVote = async () => {
    if (!candidateToConfirm) return;
    const id = candidateToConfirm.id;
    setCastingId(id);
    setCandidateToConfirm(null);
    try {
      await onCastVote(id);
    } finally {
      setCastingId(null);
    }
  };

  const votedCandidate = candidates.find((c) => c.id === currentVoterState.votedCandidateId);

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-10 text-slate-100 max-w-6xl mx-auto space-y-6">
      
      {/* Top Screen Navigation Bar */}
      <div className="flex items-center justify-between gap-4 pb-2">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700 shadow-sm transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-indigo-400" />
          <span>Back to Verification Portal</span>
        </button>

        <div className="text-xs text-slate-400 hidden sm:flex items-center gap-2">
          <span>Active Screen:</span>
          <span className="bg-indigo-500/15 text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-500/30 font-medium">
            Ballot Room
          </span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* HEADER BANNER                                                             */}
      {/* ========================================================================= */}
      <div className="bg-slate-900/90 border border-slate-800/80 rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden backdrop-blur-sm">
        <div className="max-w-3xl space-y-3">
          
          {/* Status Badge */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {electionStage === "not_started" && (
              <span className="bg-amber-500/15 text-amber-300 text-xs font-bold px-3 py-1 rounded-full border border-amber-500/30 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                Ballot Not Yet Open
              </span>
            )}
            {electionStage === "active" && (
              <span className="bg-emerald-500/15 text-emerald-300 text-xs font-bold px-3 py-1 rounded-full border border-emerald-500/30 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                Live Voting in Progress
              </span>
            )}
            {electionStage === "ended" && (
              <span className="bg-purple-500/20 text-purple-300 text-xs font-bold px-3 py-1 rounded-full border border-purple-500/30 flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                Voting Concluded • Official Results Declared
              </span>
            )}

            <span className="bg-slate-800 text-slate-300 text-xs px-3 py-1 rounded-full border border-slate-700 font-mono flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
              Secret Ballot Protocol
            </span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
            {electionName}
          </h2>

          <p className="text-sm text-slate-400 leading-relaxed pt-1">
            Cast your cryptographically signed vote to the blockchain. All votes are confidential, immutable, and verified against the registered student roll database.
          </p>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* AUTHENTICATED VOTER IDENTITY BADGE                                        */}
      {/* ========================================================================= */}
      <div className="bg-slate-900/90 border border-emerald-500/30 rounded-3xl p-6 shadow-xl backdrop-blur-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="p-3.5 rounded-2xl shrink-0 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <UserCheck className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="bg-emerald-500/20 text-emerald-300 text-xs font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Verified Voter Identity
                </span>
                <span className="bg-amber-400/10 text-amber-300 text-xs font-mono font-bold px-2.5 py-0.5 rounded-full border border-amber-400/30 flex items-center gap-1">
                  <Hash className="w-3 h-3 text-amber-400" />
                  Roll No: {authenticatedVoter?.rollNumber || "N/A"}
                </span>
              </div>

              <div className="flex items-center gap-2 flex-wrap pt-0.5">
                <h3 className="font-extrabold text-slate-100 text-lg">
                  {authenticatedVoter?.name || selectedAccount.label}
                </h3>
                {authenticatedVoter && (
                  <span className="text-xs text-slate-300 bg-slate-800 px-2.5 py-0.5 rounded-full border border-slate-700 font-medium">
                    {authenticatedVoter.department} • {authenticatedVoter.role}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs font-mono text-slate-400 pt-0.5">
                <Wallet className="w-3.5 h-3.5 text-indigo-400" />
                <span>Wallet Address:</span>
                <code className="text-indigo-300 bg-slate-800 px-2 py-0.5 rounded text-[11px]">
                  {selectedAccount.address}
                </code>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start md:self-center shrink-0">
            {currentVoterState.voted ? (
              <span className="bg-indigo-500/20 text-indigo-300 text-xs font-bold px-4 py-2 rounded-2xl border border-indigo-500/40 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-indigo-400" />
                Ballot Sealed & Recorded
              </span>
            ) : (
              <span className="bg-emerald-500/20 text-emerald-300 text-xs font-bold px-4 py-2 rounded-2xl border border-emerald-500/40 flex items-center gap-2">
                <Vote className="w-4 h-4 text-emerald-400" />
                Ready to Vote
              </span>
            )}

            <button
              onClick={onBack}
              title="Switch screen back to Voter Verification"
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold rounded-2xl border border-slate-700 flex items-center gap-1.5 transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-indigo-400" />
              <span>Back</span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* VOTING SEALED RECEIPT (If user has already voted)                         */}
      {/* ========================================================================= */}
      {currentVoterState.voted && electionStage !== "ended" && (
        <div className="bg-gradient-to-r from-indigo-950/40 via-slate-900 to-emerald-950/30 border border-indigo-500/30 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 bg-indigo-500/20 text-indigo-300 text-xs font-bold px-3 py-1 rounded-full border border-indigo-500/40">
              <FileCheck className="w-3.5 h-3.5 text-indigo-400" />
              Official Digital Ballot Receipt
            </div>
            <h4 className="text-xl font-black text-white">
              Your Vote Has Been Cryptographically Recorded
            </h4>
            <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
              Voter Roll No <span className="text-amber-300 font-mono font-bold">{authenticatedVoter?.rollNumber}</span> has successfully participated in this election. Individual candidate tallies remain confidential until official results are declared by the Election Commission.
            </p>
          </div>

          <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 text-xs font-mono text-slate-400 space-y-1.5 shrink-0">
            <div className="text-[10px] uppercase font-bold text-slate-500">Security Parameters</div>
            <div className="text-emerald-400 font-semibold">✓ Smart Contract Verification: Pass</div>
            <div className="text-slate-300">✓ Single-Vote Restriction: Enforced</div>
            <div className="text-slate-400">✓ Status: Locked on EVM Chain</div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* RESULTS DECLARED VIEW (Shown ONLY after admin clicks End Voting)          */}
      {/* ========================================================================= */}
      {electionStage === "ended" ? (
        <div className="space-y-8 animate-fadeIn">
          
          {/* Winner Announcement Banner */}
          <div className="bg-gradient-to-br from-amber-950/40 via-slate-900 to-indigo-950/40 border border-amber-500/40 rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-300 text-xs font-bold px-3 py-1 rounded-full border border-amber-500/40 uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Official Certified Outcome
                </div>

                <h3 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                  {winners.length === 0 ? (
                    "No Votes Recorded"
                  ) : isTie ? (
                    `Tie Election: ${winners.map((w) => w.name).join(" & ")}`
                  ) : (
                    `Winner: ${winners[0].name}`
                  )}
                </h3>

                <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
                  The election has formally concluded. All cryptographically signed ballots have been tallied and official results are certified.
                </p>

                <div className="flex items-center gap-4 text-xs font-medium text-slate-400 pt-2 flex-wrap">
                  <span className="flex items-center gap-1.5 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    Consensus Verified
                  </span>
                  <span className="flex items-center gap-1.5 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700 font-mono">
                    Turnout: {turnoutPercentage}% ({totalVotes}/{totalEligibleVoters})
                  </span>
                </div>
              </div>

              {/* Trophy Podium Badge */}
              <div className="flex flex-col items-center justify-center bg-slate-900/90 border border-amber-500/40 p-6 rounded-3xl shrink-0 shadow-2xl min-w-[220px]">
                <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30 mb-3 shadow-inner">
                  <Trophy className="w-8 h-8" />
                </div>
                <span className="text-xs uppercase tracking-wider font-extrabold text-amber-400 text-center">
                  Elected Candidate
                </span>
                <span className="text-xl font-black text-white text-center mt-1">
                  {winners.length > 0 ? winners[0].name : "N/A"}
                </span>
                <span className="text-xs font-mono text-slate-400 mt-1">
                  {winners.length > 0
                    ? `${winners[0].voteCount} Votes (${totalVotes > 0 ? ((Number(winners[0].voteCount) / totalVotes) * 100).toFixed(1) : "0"}%)`
                    : "0 Votes"}
                </span>
              </div>
            </div>
          </div>

          {/* Final Standings Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h4 className="text-lg font-bold text-white flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-indigo-400" />
                  Final Certified Vote Tally
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Official candidate rankings after election conclusion
                </p>
              </div>

              <span className="bg-slate-800 text-slate-300 text-xs px-3 py-1 rounded-lg border border-slate-700 font-mono">
                Status: Finalized
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-800/60 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Rank</th>
                    <th className="px-4 py-3 font-semibold">Candidate Name</th>
                    <th className="px-4 py-3 font-semibold">Votes</th>
                    <th className="px-4 py-3 font-semibold">Share %</th>
                    <th className="px-4 py-3 font-semibold">Vote Distribution</th>
                    <th className="px-4 py-3 font-semibold text-right">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {sortedCandidates.map((candidate, idx) => {
                    const voteCnt = Number(candidate.voteCount);
                    const pct = totalVotes > 0 ? ((voteCnt / totalVotes) * 100).toFixed(1) : "0.0";
                    const isWinner = winners.some((w) => w.id === candidate.id);

                    return (
                      <tr key={candidate.id} className={`hover:bg-slate-800/30 transition ${isWinner ? "bg-amber-500/5 font-semibold" : ""}`}>
                        <td className="px-4 py-4 font-mono font-bold text-slate-300">
                          {idx === 0 ? "🥇 #1" : idx === 1 ? "🥈 #2" : idx === 2 ? "🥉 #3" : `#${idx + 1}`}
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-100 text-sm">{candidate.name}</span>
                            <span className="text-[10px] text-slate-500 font-mono">ID #{candidate.id}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4 font-mono text-sm text-indigo-300 font-bold">
                          {voteCnt}
                        </td>
                        <td className="px-4 py-4 font-mono text-xs text-slate-300">
                          {pct}%
                        </td>
                        <td className="px-4 py-4 w-48">
                          <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                            <div
                              className={`h-2.5 rounded-full transition-all duration-500 ${isWinner ? "bg-amber-400" : "bg-indigo-500"}`}
                              style={{ width: `${pct}%` }}
                            ></div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-right">
                          {isWinner ? (
                            <span className="bg-amber-500/20 text-amber-300 text-xs font-bold px-3 py-1 rounded-full border border-amber-500/40 inline-flex items-center gap-1">
                              <Award className="w-3.5 h-3.5 text-amber-400" />
                              ELECTED
                            </span>
                          ) : (
                            <span className="bg-slate-800 text-slate-400 text-xs px-2.5 py-0.5 rounded-full border border-slate-700">
                              Runner Up
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* ========================================================================= */
        /* CONFIDENTIAL BALLOT CARDS (SECRET VOTING VIEW)                            */
        /* ========================================================================= */
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Vote className="w-5 h-5 text-indigo-400" />
              {electionStage === "not_started" ? "Registered Candidates" : "Official Ballot Options"}
            </h3>
            <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
              <Lock className="w-3.5 h-3.5 text-indigo-400" />
              Secret Ballot • 1 Vote per Verified Roll Number
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {candidates.map((candidate) => {
              const userVotedThisCandidate = currentVoterState.voted && currentVoterState.votedCandidateId === candidate.id;

              return (
                <div
                  key={candidate.id}
                  className={`bg-slate-900/90 rounded-3xl p-6 border transition-all flex flex-col justify-between relative shadow-lg ${
                    userVotedThisCandidate
                      ? "border-indigo-500 ring-2 ring-indigo-500/20 bg-indigo-950/15"
                      : "border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center font-black text-slate-200 text-base shadow-inner">
                        #{candidate.id + 1}
                      </div>
                      <div>
                        <h4 className="font-bold text-white text-lg">{candidate.name}</h4>
                        <span className="text-xs text-slate-400 font-mono">Ballot Option ID #{candidate.id}</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed pt-1">
                      Official candidate nominee for {electionName}.
                    </p>
                  </div>

                  {/* Action Button */}
                  <div className="mt-8 pt-5 border-t border-slate-800/80">
                    {electionStage === "not_started" ? (
                      <div className="w-full py-3 bg-slate-800/40 text-slate-500 rounded-2xl text-xs font-medium text-center border border-slate-800 flex items-center justify-center gap-1.5">
                        <Lock className="w-3.5 h-3.5" />
                        Voting Not Started
                      </div>
                    ) : currentVoterState.voted ? (
                      userVotedThisCandidate ? (
                        <div className="w-full py-3 bg-indigo-600/15 text-indigo-300 rounded-2xl border border-indigo-500/40 text-xs font-bold text-center flex items-center justify-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-indigo-400" />
                          Your Cast Vote
                        </div>
                      ) : (
                        <div className="w-full py-3 bg-slate-800/30 text-slate-500 rounded-2xl text-xs text-center flex items-center justify-center gap-1.5">
                          <Lock className="w-3.5 h-3.5" />
                          Already Voted
                        </div>
                      )
                    ) : (
                      <button
                        onClick={() => handleRequestVote(candidate)}
                        disabled={castingId !== null}
                        className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs font-bold rounded-2xl transition shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {castingId === candidate.id ? (
                          <>
                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                            Signing Ballot Transaction...
                          </>
                        ) : (
                          <>
                            <Vote className="w-4 h-4" />
                            Select {candidate.name}
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Strict Two-Step Ballot Confirmation Modal */}
      {candidateToConfirm && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-slate-900 border border-indigo-500/30 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-xl font-black text-white">Confirm Immutable Ballot Choice</h4>
                <p className="text-xs text-slate-400">Smart Contract Cryptographic Signature Required</p>
              </div>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Chosen Nominee:</span>
                <span className="text-white font-extrabold text-sm">{candidateToConfirm.name}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Ballot Option:</span>
                <span className="text-amber-300 font-mono font-bold">Candidate #{candidateToConfirm.id + 1}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Voter Roll No:</span>
                <span className="text-indigo-300 font-mono font-bold">{authenticatedVoter?.rollNumber || "N/A"}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Wallet Signer:</span>
                <span className="text-slate-300 font-mono text-[11px] truncate max-w-[200px]">{selectedAccount.address}</span>
              </div>
            </div>

            <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-3.5 text-xs text-rose-300 space-y-1">
              <span className="font-bold block">Strict Electoral Commitment:</span>
              <p className="text-rose-200/90 leading-relaxed text-[11px]">
                Under EVM rules, once your ballot transaction is signed, it is permanently locked on-chain. It cannot be altered, withdrawn, or re-voted under any circumstances.
              </p>
            </div>

            <label className="flex items-start gap-3 p-3 bg-slate-800/40 border border-slate-700 rounded-2xl cursor-pointer">
              <input
                type="checkbox"
                checked={pledgeChecked}
                onChange={(e) => setPledgeChecked(e.target.checked)}
                className="mt-0.5 rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
              <span className="text-xs text-slate-300 leading-snug">
                I verify that this is my final, uncoerced decision and authorize my Ethereum wallet to commit this secret vote.
              </span>
            </label>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCandidateToConfirm(null)}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition cursor-pointer"
              >
                Review Ballot
              </button>
              <button
                type="button"
                disabled={!pledgeChecked}
                onClick={handleExecuteConfirmedVote}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-bold rounded-xl transition shadow-lg shadow-indigo-600/30 flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Confirm & Sign Vote</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Portal Prompt at Bottom */}
      <div className="pt-8 border-t border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-slate-500" />
          <span>Restricted Election Commission Portal for election administrators.</span>
        </div>

        <button
          type="button"
          onClick={onOpenAdminLogin}
          className="text-slate-400 hover:text-indigo-300 font-semibold underline underline-offset-4 flex items-center gap-1 self-start sm:self-auto transition cursor-pointer"
        >
          <span>{isAdminAuthenticated ? "Open Admin Dashboard" : "Admin Login"}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
