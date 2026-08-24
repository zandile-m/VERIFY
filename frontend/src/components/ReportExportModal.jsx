import React from 'react';
import { Printer, Download, X, ShieldCheck, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';

export default function ReportExportModal({ isOpen, onClose, result }) {
  if (!isOpen || !result) return null;

  const handlePrint = () => {
    window.print();
  };

  const isHigh = result.risk_score >= 71;
  const isMed = result.risk_score >= 31 && result.risk_score <= 70;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[#111827] border border-slate-700 rounded-2xl max-w-3xl w-full my-8 shadow-2xl overflow-hidden flex flex-col text-slate-100">
        {/* Modal Controls Bar */}
        <div className="p-4 border-b border-slate-800 bg-[#0E1322] flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-400" />
            <span className="text-sm font-bold text-white">Official Risk Assessment Report</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition shadow"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save as PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Report Document */}
        <div className="p-8 space-y-6 bg-slate-950 text-slate-100 print:bg-white print:text-black print:p-0">
          {/* Header */}
          <div className="border-b border-slate-800 print:border-black pb-4 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-extrabold font-mono tracking-wider text-blue-400 print:text-black">VERIFY</span>
                <span className="text-xs uppercase font-mono px-2 py-0.5 rounded bg-blue-900/40 text-blue-300 print:border print:border-black print:text-black">
                  Digital Safety Audit
                </span>
              </div>
              <p className="text-xs text-slate-400 print:text-gray-600 mt-1">
                STOP. CHECK. VERIFY. — Evidence-based Fraud & Risk Report
              </p>
            </div>
            <div className="text-right text-xs font-mono text-slate-400 print:text-gray-700">
              <div>Audit Date: {result.timestamp}</div>
              <div>Report ID: #VRF-{Math.floor(100000 + Math.random() * 900000)}</div>
            </div>
          </div>

          {/* Assessment Summary Box */}
          <div className={`p-5 rounded-xl border ${
            isHigh ? 'bg-red-950/20 border-red-800/80 text-red-200' :
            isMed ? 'bg-amber-950/20 border-amber-800/80 text-amber-200' :
            'bg-emerald-950/20 border-emerald-800/80 text-emerald-200'
          } print:border-2 print:border-black print:bg-gray-100`}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest">{result.risk_level}</span>
                <h2 className="text-xl font-bold text-white print:text-black mt-0.5">{result.verdict}</h2>
                <p className="text-xs text-slate-300 print:text-gray-700 mt-1">{result.summary}</p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-4xl font-extrabold font-mono text-white print:text-black">{result.risk_score}</span>
                <span className="text-xs text-slate-400 print:text-gray-600 block">/ 100 Risk</span>
              </div>
            </div>
          </div>

          {/* Detected Warning Signs */}
          {result.warning_signs && result.warning_signs.length > 0 && (
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-red-400 print:text-red-700 mb-2 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" />
                <span>Detected Warning Signs & Scam Indicators ({result.warning_signs.length})</span>
              </h3>
              <div className="space-y-2">
                {result.warning_signs.map((item, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-slate-900 print:bg-gray-50 border border-slate-800 print:border-gray-300">
                    <div className="flex items-center justify-between text-xs font-bold text-red-300 print:text-red-700 mb-1">
                      <span>{item.title}</span>
                      <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 rounded bg-red-950/60 print:bg-gray-200">{item.severity}</span>
                    </div>
                    <p className="text-xs text-slate-300 print:text-gray-800">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Verified Positive Signals */}
          {result.positive_signals && result.positive_signals.length > 0 && (
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400 print:text-green-700 mb-2 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Positive Credibility Markers</span>
              </h3>
              <div className="space-y-2">
                {result.positive_signals.map((item, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-slate-900 print:bg-gray-50 border border-slate-800 print:border-gray-300">
                    <div className="text-xs font-bold text-emerald-300 print:text-green-800 mb-0.5">{item.title}</div>
                    <p className="text-xs text-slate-300 print:text-gray-800">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommended Actions */}
          {result.recommendations && (
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-blue-400 print:text-blue-800 mb-2">
                Required Safety Actions
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {result.recommendations.map((rec, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-slate-900 print:bg-gray-50 border border-slate-800 print:border-gray-300">
                    <div className="text-xs font-bold text-white print:text-black mb-1">{rec.title}</div>
                    <p className="text-xs text-slate-400 print:text-gray-700">{rec.action}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Official Hotlines */}
          <div className="pt-4 border-t border-slate-800 print:border-black text-xs text-slate-400 print:text-gray-700 flex flex-wrap justify-between gap-2">
            <div>
              <strong>Emergency Contacts:</strong> SAPS: 10111 | DIRCO Consular: +27 12 351 1000 | SAFPS: 011 867 2234 | Human Trafficking: 0800 222 777
            </div>
            <div className="italic">
              Generated by VERIFY AI Platform • verify.security
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
