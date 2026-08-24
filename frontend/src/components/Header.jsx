import React from 'react';
import { ShieldCheck, AlertOctagon, PhoneCall, Building2, Bell } from 'lucide-react';

export default function Header({ onOpenEmergency, onOpenVerifiedEntities }) {
  return (
    <header className="border-b border-slate-800 bg-[#0E1322]/90 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Brand & Motto */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <ShieldCheck className="h-6 w-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl tracking-wider text-white font-mono">VERIFY</span>
              <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                AI Threat Intelligence
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              <span className="text-blue-400 font-semibold">STOP. CHECK. VERIFY.</span> — Verify before you trust.
            </p>
          </div>
        </div>

        {/* Quick Threat Notice Bar & Action Buttons */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          <button
            onClick={onOpenVerifiedEntities}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 bg-slate-800/80 hover:bg-slate-700 border border-slate-700/60 transition"
          >
            <Building2 className="h-3.5 w-3.5 text-blue-400" />
            <span>Verified Registry</span>
          </button>

          <button
            onClick={onOpenEmergency}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold text-red-300 bg-red-950/40 hover:bg-red-900/50 border border-red-800/50 transition animate-pulse"
          >
            <PhoneCall className="h-3.5 w-3.5 text-red-400" />
            <span>Emergency Directory</span>
          </button>
        </div>
      </div>

      {/* Live Cyber Threat Ticker */}
      <div className="bg-blue-950/40 border-t border-b border-blue-900/30 px-4 py-1.5 text-xs text-slate-300 overflow-hidden flex items-center gap-2">
        <span className="flex items-center gap-1 text-yellow-400 font-bold uppercase tracking-wider text-[10px] bg-yellow-400/10 px-1.5 py-0.5 rounded shrink-0">
          <AlertOctagon className="h-3 w-3" /> SA Alert:
        </span>
        <div className="truncate text-slate-300 font-mono text-[11px]">
          Beware of fake overseas customer service offers (Cambodia/SE Asia) on tourist visas • Never approve banking OTPs or PINs over incoming calls • DIRCO 24/7 Hotline: +27 12 351 1000
        </div>
      </div>
    </header>
  );
}
