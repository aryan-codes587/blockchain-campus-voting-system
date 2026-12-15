import React from "react";
import { History, CheckCircle2, Box, ArrowUpRight, Zap } from "lucide-react";
import { TransactionRecord } from "../types";

interface TransactionHistoryProps {
  transactions: TransactionRecord[];
}

export const TransactionHistory: React.FC<TransactionHistoryProps> = ({ transactions }) => {
  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8 text-slate-100 max-w-7xl mx-auto space-y-6">
      
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <History className="w-5 h-5 text-indigo-400" />
            <h2 className="text-xl font-bold text-white">Hardhat EVM Blockchain Explorer</h2>
          </div>
          <p className="text-xs text-slate-400">
            Real-time block transactions and execution receipts for contract deployment, voter authorizations from CSV, and vote submissions.
          </p>
        </div>

        <div className="bg-slate-800/80 px-3.5 py-2 rounded-xl border border-slate-700 text-xs text-slate-300 flex items-center gap-2">
          <Box className="w-4 h-4 text-emerald-400" />
          <span>Total Blocks Mined: <strong className="text-white font-mono">{transactions.length + 1}</strong></span>
        </div>
      </div>

      {/* Transaction Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300">
            Recorded On-Chain Transactions ({transactions.length})
          </span>
          <span className="text-[11px] font-mono text-slate-500">
            Chain ID: 31337 (Localhost)
          </span>
        </div>

        {transactions.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            No transactions mined yet. Cast a vote or deploy contract to generate block transactions.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/60 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-semibold">Block #</th>
                  <th className="px-4 py-3 font-semibold">Tx Hash</th>
                  <th className="px-4 py-3 font-semibold">Method Called</th>
                  <th className="px-4 py-3 font-semibold">From Account</th>
                  <th className="px-4 py-3 font-semibold">Details</th>
                  <th className="px-4 py-3 font-semibold">Gas Used</th>
                  <th className="px-4 py-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-800/30 transition">
                    <td className="px-4 py-3 text-indigo-400 font-bold">
                      #{tx.blockNumber}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      <span className="bg-slate-800 text-indigo-300 px-2 py-0.5 rounded text-[11px]">
                        {tx.hash.slice(0, 10)}...{tx.hash.slice(-6)}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-sans font-semibold text-slate-200">
                      <span className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded text-[11px]">
                        {tx.method}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-300 font-sans">
                      <div className="flex flex-col">
                        <span className="font-medium text-slate-200">{tx.fromName || "User"}</span>
                        <span className="text-[10px] font-mono text-slate-500">
                          {tx.from.slice(0, 8)}...{tx.from.slice(-6)}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-sans text-slate-400 text-[11px]">
                      {tx.details}
                    </td>
                    <td className="px-4 py-3 text-slate-400 flex items-center gap-1">
                      <Zap className="w-3 h-3 text-amber-400" />
                      {tx.gasUsed}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="bg-emerald-500/15 text-emerald-400 text-[11px] font-semibold px-2 py-0.5 rounded-full border border-emerald-500/30 inline-flex items-center gap-1 font-sans">
                        <CheckCircle2 className="w-3 h-3" />
                        Success
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
