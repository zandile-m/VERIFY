import React from 'react';
import { 
  AlertTriangle, 
  CheckCircle2, 
  ShieldAlert, 
  ShieldCheck, 
  PhoneCall, 
  ExternalLink, 
  Share2, 
  FileText,
  Clock,
  ArrowRight
} from 'lucide-react';

export default function RiskScoreCard({ result, onExport }) {
  if (!result) return null;

  const {
    risk_score,
    risk_level,
    summary,
    verdict,
    warning_signs = [],
    positive_signals = [],
    recommendations = [],
    verified_authority_contacts = [],
    evidence_details = {},
    timestamp
  } = result;

  // Determine styling based on score & level
  const isHigh = risk_score >= 71 || risk_level === "HIGH RISK";
  const isMed = (risk_score >= 31 && risk_score <= 70) || risk_level === "MEDIUM RISK";
  const isLow = risk_score <= 30 || risk_level === "LOW RISK";

  let strokeColor = "#10B981"; // Low: Green
  let badgeBg = "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
  let cardBorder = "border-emerald-500/30";
  let glowClass = "cyber-glow-success";
  let titleColor = "text-emerald-400";

  if (isHigh) {
    strokeColor = "#EF4444"; // High: Red
    badgeBg = "bg-red-500/10 text-red-400 border-red-500/30";
    cardBorder = "border-red-500/40";
    glowClass = "cyber-glow-danger";
    titleColor = "text-red-400";
  } else if (isMed) {
    strokeColor = "#F59E0B"; // Med: Amber
    badgeBg = "bg-amber-500/10 text-amber-400 border-amber-500/30";
    cardBorder = "border-amber-500/30";
    glowClass = "cyber-glow-warning";
    titleColor = "text-amber-400";
  }

  // SVG Gauge calculations
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (risk_score / 100) * circumference;

  return (
    <div className={`rounded-2xl bg-[#111827] border ${cardBorder} ${glowClass} p-6 transition-all duration-300`}>
      {/* Top Banner: Score + Level + Export */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-slate-800">
        <div className="flex items-center gap-6">
          {/* Circular Score Gauge */}
          <div className="relative flex items-center justify-center shrink-0">
            <svg className="w-32 h-32 transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r={radius}
                stroke="#1F2937"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="64"
                cy="64"
                r={radius}
                stroke={strokeColor}
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-extrabold font-mono text-white tracking-tight">{risk_score}</span>
              <span className="text-[10px] uppercase font-bold text-slate-400 -mt-1">/ 100 RISK</span>
            </div>
          </div>

          {/* Verdict & Badge */}
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className={`px-3 py-0.5 rounded-full text-xs font-extrabold uppercase tracking-wider border ${badgeBg}`}>
                {risk_level}
              </span>
              <span className="flex items-center gap-1 text-[11px] text-slate-500 font-mono">
                <Clock className="w-3 h-3" /> {timestamp}
              </span>
            </div>
            <h3 className={`text-lg font-bold tracking-tight ${titleColor}`}>
              {verdict}
            </h3>
            <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
              {summary}
            </p>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => onExport && onExport(result)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-500/20 transition"
          >
            <FileText className="w-4 h-4" />
            <span>Generate Official Report</span>
          </button>
        </div>
      </div>

      {/* Grid: Warning Signs & Positive Signals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 my-6">
        {/* Warning Signs Detected */}
        <div className="rounded-xl bg-[#0E1322] border border-slate-800/80 p-5">
          <div className="flex items-center justify-between mb-4">
            <h4 className="flex items-center gap-2 text-sm font-bold text-slate-200">
              <ShieldAlert className="w-4 h-4 text-red-400" />
              <span>Warning Signs Detected</span>
            </h4>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-red-950/40 text-red-400 font-bold">
              {warning_signs.length} flag(s)
            </span>
          </div>

          {warning_signs.length === 0 ? (
            <div className="flex items-center gap-3 p-3.5 rounded-lg bg-emerald-950/20 border border-emerald-900/30 text-emerald-300 text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>No critical warning signs or fraud patterns found in this submission.</span>
            </div>
          ) : (
            <div className="space-y-3">
              {warning_signs.map((item, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-red-900/40 transition">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-semibold text-xs text-red-300">{item.title}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
                      item.severity === 'CRITICAL' ? 'bg-red-600 text-white' : 'bg-amber-600/30 text-amber-300'
                    }`}>
                      {item.severity}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Positive Credibility Signals */}
        <div className="rounded-xl bg-[#0E1322] border border-slate-800/80 p-5">
          <div className="flex items-center justify-between mb-4">
            <h4 className="flex items-center gap-2 text-sm font-bold text-slate-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Positive Credibility Markers</span>
            </h4>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-950/40 text-emerald-400 font-bold">
              {positive_signals.length} verified
            </span>
          </div>

          {positive_signals.length === 0 ? (
            <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-400 text-xs">
              No strong positive validation markers detected. Verify identity through secondary official channels.
            </div>
          ) : (
            <div className="space-y-3">
              {positive_signals.map((item, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="font-semibold text-xs text-emerald-300">{item.title}</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recommended Safety Action Plan */}
      <div className="rounded-xl bg-gradient-to-r from-blue-950/30 to-slate-900 border border-blue-900/30 p-5">
        <h4 className="text-sm font-bold text-blue-300 mb-3 flex items-center gap-2">
          <ArrowRight className="w-4 h-4 text-blue-400" />
          <span>Recommended Safety Actions</span>
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {recommendations.map((rec, idx) => (
            <div key={idx} className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 flex flex-col justify-between">
              <div className="font-bold text-xs text-slate-200 mb-1">{rec.title}</div>
              <p className="text-xs text-slate-400 leading-relaxed">{rec.action}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Official Emergency Contact Directory (if high risk or international) */}
      {verified_authority_contacts.length > 0 && (
        <div className="mt-5 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-400">
            <PhoneCall className="w-3.5 h-3.5 text-red-400" />
            <span className="font-semibold text-slate-300">Official Escalation Channels:</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {verified_authority_contacts.map((auth, idx) => (
              <div key={idx} className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300">
                <span className="font-medium text-blue-400">{auth.name}:</span>
                <span className="font-mono text-white font-semibold">{auth.phone || auth.website}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
