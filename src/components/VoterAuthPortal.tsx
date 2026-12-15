import React, { useState } from "react";
import {
  ShieldCheck,
  Hash,
  Wallet,
  AlertCircle,
  CheckCircle2,
  Lock,
  ArrowRight,
  KeyRound,
  GraduationCap
} from "lucide-react";
import { VoterDetail, HardhatAccount } from "../types";
import { DEFAULT_HARDHAT_ACCOUNTS } from "../data/hardhatAccounts";

interface VoterAuthPortalProps {
  voters: VoterDetail[];
  onAuthenticate: (voter: VoterDetail, selectedAcc: HardhatAccount) => void;
  onOpenAdminLogin: () => void;
  electionName: string;
  authenticatedVoter?: VoterDetail | null;
  isAdminAuthenticated?: boolean;
  onGoToBallot?: () => void;
}

export const VoterAuthPortal: React.FC<VoterAuthPortalProps> = ({
  voters,
  onAuthenticate,
  onOpenAdminLogin,
  electionName,
  authenticatedVoter,
  isAdminAuthenticated = false,
  onGoToBallot,
}) => {
  const [rollNumber, setRollNumber] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleVerifyAndEnter = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsVerifying(true);

    await new Promise((res) => setTimeout(res, 500));

    const cleanRoll = rollNumber.trim().toLowerCase();
    const cleanAddr = walletAddress.trim().toLowerCase();

    if (!cleanRoll) {
      setErrorMessage("Please enter your College Roll Number.");
      setIsVerifying(false);
      return;
    }

    if (!cleanAddr || !cleanAddr.startsWith("0x") || cleanAddr.length !== 42 || !/^0x[0-9a-fA-F]{40}$/.test(cleanAddr)) {
      setErrorMessage("Strict Format Validation Error: Wallet must be a valid 42-character hexadecimal Ethereum address (e.g. 0x...).");
      setIsVerifying(false);
      return;
    }

    // Match BOTH Roll Number AND Ethereum Wallet address against voters.csv
    const matchedVoter = voters.find((v) => {
      const vRoll = (v.rollNumber || "").toLowerCase().trim();
      const vAddr = (v.address || "").toLowerCase().trim();
      return (
        (vRoll === cleanRoll || vRoll.replace(/^0+/, "") === cleanRoll.replace(/^0+/, "")) &&
        vAddr === cleanAddr
      );
    });

    if (!matchedVoter) {
      const rollMatchOnly = voters.find((v) => (v.rollNumber || "").toLowerCase().trim() === cleanRoll);
      const addrMatchOnly = voters.find((v) => (v.address || "").toLowerCase().trim() === cleanAddr);

      if (rollMatchOnly && !addrMatchOnly) {
        setErrorMessage(
          `Authentication Failed: The provided Ethereum wallet address does not match the registered record on file for Roll Number "${rollNumber}".`
        );
      } else if (addrMatchOnly && !rollMatchOnly) {
        setErrorMessage(
          `Authentication Failed: The Roll Number "${rollNumber}" does not match the registered credential for this Ethereum wallet.`
        );
      } else {
        setErrorMessage(
          `Access Denied: College Roll Number "${rollNumber}" and Wallet ID "${cleanAddr.slice(0, 10)}..." were not found in the official voter registry database.`
        );
      }
      setIsVerifying(false);
      return;
    }

    // Locate matching HardhatAccount or synthesize one with this address
    const matchingHardhat =
      DEFAULT_HARDHAT_ACCOUNTS.find((acc) => acc.address.toLowerCase() === cleanAddr) || {
        index: 99,
        address: matchedVoter.address,
        privateKey: "0x0000000000000000000000000000000000000000000000000000000000000000",
        label: `${matchedVoter.name} (${matchedVoter.rollNumber})`,
        balanceEth: "100.0",
      };

    setIsVerifying(false);
    onAuthenticate(matchedVoter, matchingHardhat);
  };

  return (
    <div className="min-h-[85vh] flex flex-col justify-center items-center px-4 py-12">
      <div className="max-w-xl w-full space-y-8">
        
        {/* Header Icon & Title */}
        <div className="text-center space-y-3">
          <div className="inline-flex p-3.5 bg-indigo-600/20 text-indigo-400 rounded-3xl border border-indigo-500/30 shadow-inner">
            <GraduationCap className="w-8 h-8" />
          </div>
          
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Voter Identity Authentication
          </h2>
          
          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
            {electionName} requires strict dual-credential authentication. Your <span className="text-slate-200 font-semibold">College Roll Number</span> and <span className="text-slate-200 font-semibold">Ethereum Wallet Address</span> must match the official authorized registry in <code className="text-indigo-300 font-mono bg-slate-800 px-1.5 py-0.5 rounded">voters.csv</code>.
          </p>
        </div>

        {/* Active Session Notification / Switch to Ballot */}
        {authenticatedVoter && onGoToBallot && (
          <div className="bg-gradient-to-r from-indigo-950/60 via-slate-900 to-emerald-950/40 border border-indigo-500/40 rounded-3xl p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fadeIn">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-xs font-bold text-emerald-300">Active Verified Session</span>
              </div>
              <p className="text-xs text-slate-300">
                You are verified as <strong className="text-white font-bold">{authenticatedVoter.name}</strong> (Roll: <span className="text-amber-300 font-mono font-bold">{authenticatedVoter.rollNumber}</span>).
              </p>
            </div>
            <button
              onClick={onGoToBallot}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs font-bold rounded-2xl shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 transition cursor-pointer shrink-0"
            >
              <span>Switch to Ballot Room</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Authentication Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-md space-y-6">
          
          {/* Error Banner */}
          {errorMessage && (
            <div className="p-4 bg-rose-500/15 border border-rose-500/30 rounded-2xl flex items-start gap-3 text-xs text-rose-300 animate-fadeIn">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-bold block">Verification Error</span>
                <span className="leading-relaxed block text-rose-200">{errorMessage}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleVerifyAndEnter} className="space-y-5">
            
            {/* College Roll Number Input */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Hash className="w-4 h-4 text-indigo-400" />
                  College Roll Number
                </span>
                <span className="text-[11px] text-slate-500 font-normal">e.g. CO22D1, CO22D002</span>
              </label>
              
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="Enter your College Roll Number (e.g. CO22D1)"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  className="w-full bg-slate-800/80 border border-slate-700 font-mono text-sm text-slate-100 placeholder-slate-500 rounded-2xl px-4 py-3.5 pl-11 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                />
                <Hash className="w-4 h-4 text-slate-400 absolute left-4 top-4" />
              </div>
            </div>

            {/* Ethereum Wallet Address Input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Wallet className="w-4 h-4 text-indigo-400" />
                  Ethereum Wallet Address
                </label>
              </div>

              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="0x..."
                  value={walletAddress}
                  onChange={(e) => setWalletAddress(e.target.value)}
                  className="w-full bg-slate-800/80 border border-slate-700 font-mono text-xs text-slate-100 placeholder-slate-500 rounded-2xl px-4 py-3.5 pl-11 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                />
                <Wallet className="w-4 h-4 text-slate-400 absolute left-4 top-4" />
              </div>
            </div>

            {/* Submit / Verification Button */}
            <button
              type="submit"
              disabled={isVerifying}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold text-sm rounded-2xl transition shadow-xl shadow-indigo-600/25 flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
            >
              {isVerifying ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  Validating Against Database...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5 text-indigo-200" />
                  Authenticate & Enter Ballot Room
                  <ArrowRight className="w-4 h-4 ml-1" />
                </>
              )}
            </button>
          </form>

          {/* Institutional Security Notice */}
          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5 text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Verified against Official University Registrar Whitelist
            </span>
            <span className="text-slate-500 font-mono text-[10px]">
              Secret Ballot • EVM Protected
            </span>
          </div>
        </div>

        {/* Admin Login Prompt */}
        <div className="text-center">
          <button
            type="button"
            onClick={onOpenAdminLogin}
            className="text-xs text-slate-400 hover:text-slate-200 font-medium inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-indigo-400" />
            <span>
              {isAdminAuthenticated ? (
                <span className="underline underline-offset-4 text-amber-300 font-bold">
                  Return to Admin Dashboard
                </span>
              ) : (
                <>
                  Are you an Election Administrator?{" "}
                  <span className="underline underline-offset-4 text-indigo-300 font-bold">
                    Admin Portal Login
                  </span>
                </>
              )}
            </span>
          </button>
        </div>

      </div>
    </div>
  );
};
