import React, { useState } from "react";
import { Code, FileCode, Copy, Check, Terminal, ExternalLink } from "lucide-react";

interface ContractViewerProps {
  files: Record<string, string>;
}

export const ContractViewer: React.FC<ContractViewerProps> = ({ files }) => {
  const [selectedFile, setSelectedFile] = useState<string>("contracts/Voting.sol");
  const [copied, setCopied] = useState(false);

  const fileKeys = Object.keys(files);
  const currentContent = files[selectedFile] || "// File content loading or empty";

  const handleCopy = () => {
    navigator.clipboard.writeText(currentContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8 text-slate-100 max-w-7xl mx-auto space-y-6">
      
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Code className="w-5 h-5 text-indigo-400" />
            <h2 className="text-xl font-bold text-white">Solidity Smart Contract & Hardhat Setup</h2>
          </div>
          <p className="text-xs text-slate-400">
            Inspect the exact Solidity smart contract, deployment script reading <code className="text-indigo-300 font-mono">voters.csv</code>, and Hardhat configuration.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-xl border border-slate-700 flex items-center gap-2 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            {copied ? "Copied!" : "Copy Code"}
          </button>
        </div>
      </div>

      {/* Code Viewer Layout */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col lg:flex-row">
        
        {/* Sidebar file selector */}
        <div className="w-full lg:w-64 bg-slate-950 border-r border-slate-800/80 p-3 space-y-1 shrink-0">
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider px-3 py-2 block">
            Project Files
          </span>

          {fileKeys.map((filePath) => {
            const isSelected = selectedFile === filePath;
            return (
              <button
                key={filePath}
                onClick={() => setSelectedFile(filePath)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-mono text-left transition ${
                  isSelected
                    ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 font-semibold"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                }`}
              >
                <FileCode className={`w-4 h-4 shrink-0 ${isSelected ? "text-indigo-400" : "text-slate-500"}`} />
                <span className="truncate">{filePath}</span>
              </button>
            );
          })}

          <div className="mt-6 pt-4 border-t border-slate-900 p-3 bg-slate-900/40 rounded-xl space-y-2 text-[11px]">
            <span className="font-semibold text-slate-300 flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-indigo-400" />
              CLI Instructions
            </span>
            <p className="text-slate-400 leading-relaxed">
              To run on local CLI:
            </p>
            <pre className="bg-slate-950 p-2 rounded text-[10px] text-indigo-300 font-mono overflow-x-auto">
              npx hardhat node{"\n"}
              npx hardhat run scripts/deploy.js --network localhost
            </pre>
          </div>
        </div>

        {/* Main Editor Canvas */}
        <div className="flex-1 bg-slate-950 p-4 sm:p-6 overflow-x-auto">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800/80">
            <span className="text-xs font-mono text-indigo-400 font-semibold">{selectedFile}</span>
            <span className="text-[10px] font-mono text-slate-500">
              {currentContent.split("\n").length} lines
            </span>
          </div>

          <pre className="font-mono text-xs text-slate-300 leading-relaxed overflow-x-auto font-normal">
            {currentContent}
          </pre>
        </div>
      </div>
    </div>
  );
};
