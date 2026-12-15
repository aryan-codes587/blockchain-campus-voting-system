import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { Candidate } from "../types";
import { PieChart as PieChartIcon, Info, Users, Sparkles } from "lucide-react";

interface VoteDistributionChartProps {
  candidates: Candidate[];
  totalVotes: number;
  electionStage: string;
}

export const VoteDistributionChart: React.FC<VoteDistributionChartProps> = ({
  candidates,
  totalVotes,
  electionStage,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoveredCandidateId, setHoveredCandidateId] = useState<number | null>(null);
  const hoveredCandidate =
    hoveredCandidateId !== null
      ? candidates.find((c) => c.id === hoveredCandidateId) || null
      : null;

  // Vibrant, accessible palette matching the dark cybersecurity UI
  const colorPalette = [
    "#6366f1", // Indigo
    "#10b981", // Emerald
    "#f59e0b", // Amber
    "#ec4899", // Pink
    "#06b6d4", // Cyan
    "#8b5cf6", // Purple
    "#f97316", // Orange
    "#14b8a6", // Teal
  ];

  const getCandidateColor = (candidateId: number, fallbackIdx = 0) => {
    const idx = candidates.findIndex((c) => c.id === candidateId);
    const resolvedIdx = idx >= 0 ? idx : fallbackIdx;
    return colorPalette[resolvedIdx % colorPalette.length];
  };

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || !containerRef.current) return;

    try {
      // Interrupt any running transitions and clear previous elements
      d3.select(svgEl).selectAll("*").interrupt().remove();

      const width = 280;
      const height = 280;
      const radius = Math.min(width, height) / 2 - 14;
      const innerRadius = radius * 0.62; // Donut style for modern clarity

      const svg = d3
        .select(svgEl)
        .attr("viewBox", `0 0 ${width} ${height}`)
        .attr("width", "100%")
        .attr("height", "100%")
        .append("g")
        .attr("transform", `translate(${width / 2}, ${height / 2})`);

      // Add glowing filter for dark theme aesthetics
      const defs = svg.append("defs");
      const filter = defs.append("filter").attr("id", "chart-glow");
      filter
        .append("feGaussianBlur")
        .attr("stdDeviation", "3")
        .attr("result", "coloredBlur");
      const feMerge = filter.append("feMerge");
      feMerge.append("feMergeNode").attr("in", "coloredBlur");
      feMerge.append("feMergeNode").attr("in", "SourceGraphic");

      // Fallback display if zero votes cast yet
      if (totalVotes === 0) {
        const arc = d3
          .arc<any>()
          .innerRadius(innerRadius)
          .outerRadius(radius)
          .startAngle(0)
          .endAngle(2 * Math.PI);

        svg
          .append("path")
          .attr("d", arc)
          .attr("fill", "#1e293b")
          .attr("stroke", "#334155")
          .attr("stroke-width", 2)
          .attr("stroke-dasharray", "4,4");

        // Center text
        svg
          .append("text")
          .attr("text-anchor", "middle")
          .attr("dy", "-0.2em")
          .attr("fill", "#94a3b8")
          .attr("font-size", "13px")
          .attr("font-weight", "600")
          .text("0 Votes");

        svg
          .append("text")
          .attr("text-anchor", "middle")
          .attr("dy", "1.4em")
          .attr("fill", "#64748b")
          .attr("font-size", "10px")
          .text("Awaiting Ballots");
      } else {
        // Pie generator
        const pie = d3
          .pie<Candidate>()
          .value((d) => Number(d.voteCount))
          .sort(null)
          .padAngle(0.035);

        // Arc generators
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

        const dataReady = pie(candidates.filter((c) => Number(c.voteCount) > 0));

        // Arcs group
        const paths = svg
          .selectAll("path")
          .data(dataReady)
          .enter()
          .append("path")
          .attr("fill", (d, idx) => getCandidateColor(d.data.id, idx))
          .attr("stroke", "#0f172a")
          .attr("stroke-width", 2)
          .style("cursor", "pointer")
          .style("transition", "transform 0.25s ease, filter 0.25s ease");

        // D3 Transition on render
        paths
          .transition()
          .duration(700)
          .attrTween("d", function (d) {
            const interpolate = d3.interpolate({ startAngle: 0, endAngle: 0 }, d);
            return function (t) {
              return arc(interpolate(t)) || "";
            };
          });

        // Hover interactive effects
        paths
          .on("mouseenter", function (_event, d) {
            d3.select(this)
              .transition()
              .duration(150)
              .attr("d", arcHover as any)
              .style("filter", "url(#chart-glow)");
            setHoveredCandidateId(d.data.id);
          })
          .on("mouseleave", function () {
            d3.select(this)
              .transition()
              .duration(150)
              .attr("d", arc as any)
              .style("filter", "none");
            setHoveredCandidateId(null);
          });

        // Center display group
        const centerGroup = svg.append("g").attr("class", "center-label");

        centerGroup
          .append("text")
          .attr("text-anchor", "middle")
          .attr("dy", "-0.3em")
          .attr("fill", "#ffffff")
          .attr("font-size", "22px")
          .attr("font-weight", "800")
          .attr("font-family", "monospace")
          .text(totalVotes.toString());

        centerGroup
          .append("text")
          .attr("text-anchor", "middle")
          .attr("dy", "1.3em")
          .attr("fill", "#818cf8")
          .attr("font-size", "10px")
          .attr("font-weight", "700")
          .attr("letter-spacing", "0.08em")
          .text("TOTAL VOTES");
      }
    } catch (err) {
      console.warn("D3 chart render warning:", err);
    }

    return () => {
      d3.select(svgEl).selectAll("*").interrupt();
    };
  }, [candidates, totalVotes]);

  return (
    <div
      ref={containerRef}
      className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden"
    >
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
        <svg ref={svgRef} className="w-full h-full overflow-visible"></svg>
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
