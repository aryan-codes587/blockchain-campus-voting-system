import React, { useMemo, useState } from "react";
import * as d3 from "d3";
import { Candidate } from "../types";
import { PieChart as PieChartIcon, Info } from "lucide-react";

interface VoteDistributionChartProps {
  candidates: Candidate[];
  totalVotes: number;
  electionStage: string;
}

const COLOR_PALETTE = [
  "#6366f1", // Indigo
  "#10b981", // Emerald
  "#f59e0b", // Amber
  "#ec4899", // Pink
  "#06b6d4", // Cyan
  "#8b5cf6", // Purple
  "#f97316", // Orange
  "#14b8a6", // Teal
];

export const VoteDistributionChart: React.FC<VoteDistributionChartProps> = ({
  candidates,
  totalVotes,
  electionStage,
}) => {
  const [hoveredCandidateId, setHoveredCandidateId] = useState<number | null>(null);
  const hoveredCandidate =
    hoveredCandidateId !== null
      ? candidates.find((c) => c.id === hoveredCandidateId) || null
      : null;

  const getCandidateColor = (candidateId: number, fallbackIdx = 0) => {
    const idx = candidates.findIndex((c) => c.id === candidateId);
    const resolvedIdx = idx >= 0 ? idx : fallbackIdx;
    return COLOR_PALETTE[resolvedIdx % COLOR_PALETTE.length];
  };

  const width = 280;
  const height = 280;
  const radius = Math.min(width, height) / 2 - 14;
  const innerRadius = radius * 0.62;

  const { emptyRingPath, slices } = useMemo(() => {
    try {
      const emptyArc = d3
        .arc<unknown>()
        .innerRadius(innerRadius)
        .outerRadius(radius)
        .startAngle(0)
        .endAngle(2 * Math.PI);

      const fallbackRing = emptyArc({}) || "";

      if (totalVotes <= 0) {
        return { emptyRingPath: fallbackRing, slices: [] };
      }

      const pie = d3
        .pie<Candidate>()
        .value((d) => Math.max(0, Number(d.voteCount) || 0))
        .sort(null)
        .padAngle(0.035);

      const arc = d3
        .arc<d3.PieArcDatum<Candidate>>()
        .innerRadius(innerRadius)
        .outerRadius(radius)
        .cornerRadius(6);

      const arcHover = d3
        .arc<d3.PieArcDatum<Candidate>>()
        .innerRadius(innerRadius - 2)
        .outerRadius(radius + 7)
        .cornerRadius(8);

      const activeCandidates = candidates.filter((c) => Number(c.voteCount) > 0);
      const pieData = pie(activeCandidates);

      const computedSlices = pieData.map((datum, idx) => ({
        candidate: datum.data,
        path: arc(datum) || "",
        hoverPath: arcHover(datum) || arc(datum) || "",
        color: getCandidateColor(datum.data.id, idx),
      }));

      return { emptyRingPath: fallbackRing, slices: computedSlices };
    } catch (err) {
      console.warn("D3 pie calculation fallback:", err);
      return { emptyRingPath: "", slices: [] };
    }
  }, [candidates, totalVotes, innerRadius, radius]);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
      {/* Left Info / Title */}
      <div className="space-y-4 max-w-sm">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-inner">
            <PieChartIcon className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-base font-bold text-white tracking-tight flex items-center gap-1.5">
              <span>Real-Time Vote Distribution</span>
              <span className="text-[10px] bg-indigo-500/20 text-indigo-300 font-mono px-2 py-0.5 rounded-full border border-indigo-500/30">
                D3.js Live
              </span>
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Dynamic proportion of authenticated ballots cast across all candidates
            </p>
          </div>
        </div>

        {/* Hover inspection detail banner */}
        <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/80 min-h-[72px] flex flex-col justify-center">
          {hoveredCandidate ? (
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">{hoveredCandidate.name}</span>
                <span className="text-xs font-mono font-bold text-indigo-400">
                  {totalVotes > 0
                    ? ((Number(hoveredCandidate.voteCount) / totalVotes) * 100).toFixed(1)
                    : "0.0"}
                  %
                </span>
              </div>
              <div className="text-[11px] text-slate-400 flex items-center justify-between">
                <span>Total Ballots Received:</span>
                <span className="font-mono text-amber-300 font-bold">
                  {hoveredCandidate.voteCount} votes
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Info className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>Hover over chart slices to inspect individual candidate shares.</span>
            </div>
          )}
        </div>

        {/* Status / Stage indicator */}
        <div className="flex items-center gap-2 text-[11px] text-slate-400 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>
            Election Status:{" "}
            <strong className="text-slate-200 capitalize">
              {electionStage.replace("_", " ")}
            </strong>
          </span>
        </div>
      </div>

      {/* Center / Right: Interactive D3 Pie Chart Canvas */}
      <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center shrink-0">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full overflow-visible"
          role="img"
          aria-label="Real-time vote distribution chart"
        >
          <defs>
            <filter id="chart-glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <g transform={`translate(${width / 2}, ${height / 2})`}>
            {totalVotes === 0 || slices.length === 0 ? (
              <>
                {emptyRingPath && (
                  <path
                    d={emptyRingPath}
                    fill="#1e293b"
                    stroke="#334155"
                    strokeWidth={2}
                    strokeDasharray="4,4"
                  />
                )}
                <text
                  textAnchor="middle"
                  dy="-0.2em"
                  fill="#94a3b8"
                  fontSize="13px"
                  fontWeight="600"
                >
                  0 Votes
                </text>
                <text
                  textAnchor="middle"
                  dy="1.4em"
                  fill="#64748b"
                  fontSize="10px"
                >
                  Awaiting Ballots
                </text>
              </>
            ) : (
              <>
                {slices.map((slice, idx) => {
                  const isHovered = hoveredCandidateId === slice.candidate.id;
                  return (
                    <path
                      key={`${slice.candidate.id}-${idx}`}
                      d={isHovered ? slice.hoverPath : slice.path}
                      fill={slice.color}
                      stroke="#0f172a"
                      strokeWidth={2}
                      style={{
                        cursor: "pointer",
                        filter: isHovered ? "url(#chart-glow)" : "none",
                        transition: "all 0.2s ease",
                      }}
                      onMouseEnter={() => setHoveredCandidateId(slice.candidate.id)}
                      onMouseLeave={() => setHoveredCandidateId(null)}
                    />
                  );
                })}
                <g>
                  <text
                    textAnchor="middle"
                    dy="-0.3em"
                    fill="#ffffff"
                    fontSize="22px"
                    fontWeight="800"
                    fontFamily="monospace"
                  >
                    {totalVotes}
                  </text>
                  <text
                    textAnchor="middle"
                    dy="1.3em"
                    fill="#818cf8"
                    fontSize="10px"
                    fontWeight="700"
                    letterSpacing="0.08em"
                  >
                    TOTAL VOTES
                  </text>
                </g>
              </>
            )}
          </g>
        </svg>
      </div>

      {/* Right / Legend */}
      <div className="flex-1 w-full md:w-auto border-t md:border-t-0 md:border-l border-slate-800/80 pt-4 md:pt-0 md:pl-6 space-y-2.5">
        <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider block mb-2">
          Candidate Share Breakdown
        </span>

        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {candidates.map((c, idx) => {
            const count = Number(c.voteCount);
            const pct = totalVotes > 0 ? ((count / totalVotes) * 100).toFixed(1) : "0.0";
            const clr = getCandidateColor(c.id, idx);
            const isHovered = hoveredCandidate?.id === c.id;

            return (
              <div
                key={c.id}
                onMouseEnter={() => setHoveredCandidateId(c.id)}
                onMouseLeave={() => setHoveredCandidateId(null)}
                className={`p-2 rounded-xl transition flex items-center justify-between cursor-pointer ${
                  isHovered ? "bg-slate-800 border border-indigo-500/40" : "hover:bg-slate-800/50"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-3 h-3 rounded-full shrink-0 shadow-sm"
                    style={{ backgroundColor: clr }}
                  ></span>
                  <span className="text-xs font-semibold text-slate-200 truncate max-w-[140px]">
                    {c.name}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono">
                  <span className="text-slate-400 text-[11px]">{count}v</span>
                  <span
                    className="font-bold px-2 py-0.5 rounded text-[11px]"
                    style={{ backgroundColor: `${clr}22`, color: clr }}
                  >
                    {pct}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
