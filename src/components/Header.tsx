import React from "react";
import { Layers, Shield, KeyRound, LogOut, History, Vote, FileSpreadsheet, Code, Hash, UserCheck, ArrowLeft, ShieldCheck } from "lucide-react";
import { ActiveTab, HardhatAccount, VoterDetail, UserScreen, Web3Mode } from "../types";

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  selectedAccount: HardhatAccount;
  authenticatedVoter: VoterDetail | null;
  contractAddress: string;
  isAdminAuthenticated: boolean;
  onOpenAdminLogin: () => void;
  onOpenAdminDashboard: () => void;
  onLogoutAdmin: () => void;
  voterCount: number;
  userScreen: UserScreen;
  onSwitchUserScreen: (screen: UserScreen) => void;
  web3Mode?: Web3Mode;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  selectedAccount,
  authenticatedVoter,
  contractAddress,
  isAdminAuthenticated,
  onOpenAdminLogin,
  onOpenAdminDashboard,
  onLogoutAdmin,
  voterCount,
  userScreen,
  onSwitchUserScreen,
  web3Mode = "simulated",
}) => {
  return (
    <header className="bg-slate-900/95 text-slate-100 border-b border-slate-800/80 sticky top-0 z-50 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          
          {/* Logo & Contract Tag */}
          <div className="flex items-center space-x-3.5">
            <div className="bg-indigo-600/20 text-indigo-400 p-2.5 rounded-2xl border border-indigo-500/30 shadow-inner">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-base tracking-tight text-white">VotingChain</h1>
                {web3Mode === "hardhat-localhost" ? (
                  <span className="bg-emerald-500/15 text-emerald-300 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    Hardhat Node Live (31337)
                  </span>
                ) : (
                  <span className="bg-emerald-500/15 text-emerald-400 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    EVM Verified
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                <span>Contract:</span>
                <code className="bg-slate-800 text-indigo-300 px-1 py-0.2 rounded font-mono text-[10px]">
                  {contractAddress.slice(0, 8)}...{contractAddress.slice(-6)}
                </code>
              </p>
            </div>
          </div>

          {/* Right Controls: Authenticated Voter Badge or Admin Button */}
          <div className="flex items-center gap-3 flex-wrap justify-between sm:justify-end">
            
            {/* Authenticated Voter Badge (If student is logged in) */}
            {authenticatedVoter ? (
              <div className="flex items-center gap-2">
                <div className="bg-slate-800/90 border border-emerald-500/30 rounded-2xl px-3.5 py-1.5 flex items-center gap-2.5 shadow-sm">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                  <div className="flex flex-col text-left">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-100">
                        {authenticatedVoter.name}
                      </span>
                      <span className="text-[10px] font-mono font-bold text-amber-300 bg-amber-400/10 px-1.5 py-0.2 rounded border border-amber-400/20">
                        {authenticatedVoter.rollNumber}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">
                      {authenticatedVoter.address.slice(0, 6)}...{authenticatedVoter.address.slice(-4)}
                    </span>
                  </div>
                </div>

                {!isAdminAuthenticated && (
                  <button
                    onClick={() => onSwitchUserScreen(userScreen === "ballot" ? "auth" : "ballot")}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-medium rounded-2xl border border-slate-700 flex items-center gap-1.5 transition cursor-pointer"
                    title={userScreen === "ballot" ? "Back to verification screen" : "Switch to ballot screen"}
                  >
                    {userScreen === "ballot" ? (
                      <>
                        <ArrowLeft className="w-3.5 h-3.5 text-indigo-400" />
                        <span className="hidden sm:inline">Back</span>
                      </>
                    ) : (
                      <>
                        <Vote className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="hidden sm:inline">Ballot</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            ) : !isAdminAuthenticated && (
              <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl px-3 py-1.5 text-xs text-slate-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                <span>Roll Number Auth Required</span>
              </div>
            )}

            {/* Admin Login / Dashboard Button */}
            {isAdminAuthenticated ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={onOpenAdminDashboard}
                  className="px-3.5 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold rounded-2xl border border-amber-500/40 flex items-center gap-2 transition cursor-pointer shadow-sm"
                >
                  <Shield className="w-4 h-4 text-amber-400" />
                  <span>Admin Panel</span>
                </button>

                <button
                  onClick={onLogoutAdmin}
                  title="Logout Admin"
                  className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 rounded-2xl border border-slate-700 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAdminLogin}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-semibold rounded-2xl border border-slate-700 flex items-center gap-2 transition cursor-pointer"
              >
                <KeyRound className="w-4 h-4 text-indigo-400" />
                <span>Admin Login</span>
              </button>
            )}
          </div>
        </div>

        {/* User Screen Switcher Navigation */}
        {!isAdminAuthenticated && (
          <nav className="flex items-center justify-between space-x-2 mt-3 border-t border-slate-800/80 pt-2.5">
            <div className="flex items-center space-x-2 overflow-x-auto">
              <button
                onClick={() => onSwitchUserScreen("auth")}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  userScreen === "auth"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>1. Verification Portal</span>
              </button>

              <button
                onClick={() => {
                  if (authenticatedVoter) {
                    onSwitchUserScreen("ballot");
                  }
                }}
                disabled={!authenticatedVoter}
                title={!authenticatedVoter ? "Verify your credentials first to access the ballot" : "Switch to Ballot Room"}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  !authenticatedVoter
                    ? "text-slate-600 bg-slate-900/40 cursor-not-allowed border border-slate-800/50"
                    : userScreen === "ballot"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20 cursor-pointer"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 cursor-pointer"
                }`}
              >
                <Vote className="w-3.5 h-3.5" />
                <span>2. Ballot & Voting</span>
                {!authenticatedVoter && (
                  <span className="text-[10px] text-slate-500 font-mono">(Locked)</span>
                )}
              </button>
            </div>

            {userScreen === "ballot" && (
              <button
                onClick={() => onSwitchUserScreen("auth")}
                className="text-xs text-indigo-300 hover:text-indigo-200 font-medium flex items-center gap-1.5 transition cursor-pointer px-2.5 py-1 rounded-lg hover:bg-indigo-500/10 shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Verification</span>
              </button>
            )}
          </nav>
        )}

        {/* Tab Navigation (Only shown for Admin, public users only have the clean voting portal) */}
        {isAdminAuthenticated && (
          <nav className="flex items-center space-x-1.5 mt-3 border-t border-slate-800/80 pt-2.5 overflow-x-auto">
            <button
              onClick={() => setActiveTab("vote")}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "vote"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
              }`}
            >
              <Vote className="w-4 h-4" />
              Ballot Room
            </button>

            <button
              onClick={() => setActiveTab("admin_dashboard")}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "admin_dashboard"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "text-amber-300/90 hover:text-amber-200 hover:bg-slate-800/40"
              }`}
            >
              <Shield className="w-4 h-4" />
              Admin Controls
            </button>

            <button
              onClick={() => setActiveTab("voters_csv")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "voters_csv"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              voters.csv ({voterCount})
            </button>

            <button
              onClick={() => setActiveTab("transactions")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "transactions"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
              }`}
            >
              <History className="w-4 h-4" />
              Blockchain Ledger
            </button>

            <button
              onClick={() => setActiveTab("contract_code")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "contract_code"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
              }`}
            >
              <Code className="w-4 h-4" />
              Solidity Code
            </button>
          </nav>
        )}
      </div>
    </header>
  );
};
