import React, { useState, useMemo } from "react";
import {
  FileSpreadsheet,
  Download,
  CheckCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  Lock,
  UserCheck,
  Eye,
  FileText
} from "lucide-react";
import { VoterDetail } from "../types";

interface VotersCsvManagerProps {
  voters: VoterDetail[];
  rawCsv: string;
  onReload: () => void;
}

export const VotersCsvManager: React.FC<VotersCsvManagerProps> = ({
  voters,
  rawCsv,
  onReload,
}) => {
  const [activeMode, setActiveMode] = useState<"table" | "raw">("table");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDept, setFilterDept] = useState("all");

  const departments = useMemo(() => {
    const set = new Set<string>();
    voters.forEach((v) => {
      if (v.department) set.add(v.department);
    });
    return Array.from(set);
  }, [voters]);

  const filteredVoters = useMemo(() => {
    return voters.filter((v) => {
      const matchSearch =
        v.rollNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.address.toLowerCase().includes(searchTerm.toLowerCase());

      const matchDept = filterDept === "all" || v.department === filterDept;

      return matchSearch && matchDept;
    });
  }, [voters, searchTerm, filterDept]);

  const handleDownloadCsv = () => {
    const blob = new Blob([rawCsv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "official_voters_roster.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8 text-slate-100 max-w-7xl mx-auto space-y-6">
      
      {/* Top Banner with Strict Governance Badge */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-600/20 text-indigo-400 rounded-xl border border-indigo-500/30">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Official Voter Registry & Whitelist Audit
            </h2>
            <span className="bg-emerald-500/15 text-emerald-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              REGISTRAR CERTIFIED
            </span>
          </div>

          <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
            Verified student electoral roll loaded directly from <code className="text-indigo-300 font-mono bg-slate-800 px-1 py-0.5 rounded">voters.csv</code>. To protect election integrity, <strong className="text-slate-200">administrators cannot add or modify student voters</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => setActiveMode(activeMode === "table" ? "raw" : "table")}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 flex items-center gap-2 transition cursor-pointer"
          >
            {activeMode === "table" ? (
              <>
                <FileText className="w-3.5 h-3.5 text-indigo-400" />
                Inspect Raw CSV File
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 text-indigo-400" />
                Back to Table View
              </>
            )}
          </button>

          <button
            onClick={handleDownloadCsv}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 flex items-center gap-2 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            Download Audit Copy (.csv)
          </button>

          <button
            onClick={onReload}
            className="px-3.5 py-2 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 text-xs font-semibold rounded-xl border border-indigo-500/40 flex items-center gap-2 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
            Sync Registry
          </button>
        </div>
      </div>

      {/* Security Governance Notice */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 flex items-center gap-3 text-xs text-slate-400">
        <Lock className="w-4 h-4 text-amber-400 shrink-0" />
        <div>
          <span className="font-bold text-slate-200">Roster Lockdown Policy:</span> Student voter enrollment is governed strictly by the college registrar prior to election kickoff. Administrative student injection is disabled to ensure zero fraudulent ballot padding.
        </div>
      </div>

      {/* Main Content Area */}
      {activeMode === "table" ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl space-y-4">
          
          {/* Filter & Search Bar */}
          <div className="p-4 sm:p-5 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              {/* Search Input */}
              <div className="relative w-full sm:w-72">
                <input
                  type="text"
                  placeholder="Search by Roll No, Name, or Wallet..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-800/90 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              </div>

              {/* Department Filter */}
              <select
                value={filterDept}
                onChange={(e) => setFilterDept(e.target.value)}
                className="bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition"
              >
                <option value="all">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div className="text-xs text-slate-400 flex items-center gap-2 shrink-0">
              <span>Showing:</span>
              <strong className="text-white font-mono">{filteredVoters.length}</strong>
              <span>of</span>
              <strong className="text-indigo-400 font-mono">{voters.length}</strong>
              <span>Registered Students</span>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/60 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="px-5 py-3 font-semibold">#</th>
                  <th className="px-5 py-3 font-semibold">College Roll No</th>
                  <th className="px-5 py-3 font-semibold">Authorized Wallet Address</th>
                  <th className="px-5 py-3 font-semibold">Student Name</th>
                  <th className="px-5 py-3 font-semibold">Email</th>
                  <th className="px-5 py-3 font-semibold">Department</th>
                  <th className="px-5 py-3 font-semibold">Electoral Role</th>
                  <th className="px-5 py-3 font-semibold text-right">Roster Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredVoters.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-8 text-center text-slate-500">
                      No registered students match your query.
                    </td>
                  </tr>
                ) : (
                  filteredVoters.map((voter, index) => (
                    <tr key={voter.address + index} className="hover:bg-slate-800/30 transition">
                      <td className="px-5 py-3.5 text-slate-500 font-mono">{index + 1}</td>
                      <td className="px-5 py-3.5 font-mono font-bold text-amber-300">
                        {voter.rollNumber}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-indigo-300">
                        {voter.address.slice(0, 10)}...{voter.address.slice(-6)}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-200">{voter.name}</td>
                      <td className="px-5 py-3.5 text-slate-400">{voter.email}</td>
                      <td className="px-5 py-3.5 text-slate-300">
                        <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded-lg border border-slate-700/80">
                          {voter.department}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-400">{voter.role}</td>
                      <td className="px-5 py-3.5 text-right">
                        <span className="bg-emerald-500/15 text-emerald-400 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-emerald-500/30 inline-flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          Authorized Whitelist
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Read-Only Raw CSV Audit View */
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-400" />
                Raw voters.csv Registry (Read-Only Audit)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Institutional schema: <code className="text-indigo-300 font-mono">roll_number,address,name,email,department,role</code>
              </p>
            </div>

            <span className="bg-slate-800 text-slate-300 border border-slate-700 text-xs px-3 py-1 rounded-xl font-mono">
              Certified on Disk
            </span>
          </div>

          <textarea
            readOnly
            rows={14}
            value={rawCsv}
            className="w-full bg-slate-950 font-mono text-xs text-slate-300 border border-slate-800 rounded-2xl p-4 focus:outline-none cursor-default leading-relaxed selection:bg-indigo-600"
          ></textarea>
        </div>
      )}
    </div>
  );
};
