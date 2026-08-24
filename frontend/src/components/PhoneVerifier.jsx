import React, { useState } from 'react';
import { Phone, Building, AlertCircle, Loader2, Sparkles, HelpCircle } from 'lucide-react';
import { apiUrl } from '../api';
import RiskScoreCard from './RiskScoreCard';

const SAMPLE_PRESETS = [
  {
    label: "Legitimate Capitec Support",
    phone: "0860102043",
    org: "Capitec Bank",
    notes: "Official customer service line from bank card."
  },
  {
    label: "Fake Bank Caller Demanding OTP",
    phone: "+27829994512",
    org: "Standard Bank South Africa",
    notes: "Caller claims to be fraud department and asks to approve OTP immediately."
  },
  {
    label: "Overseas Scam Compound (+855 Cambodia)",
    phone: "+855961234567",
    org: "Global Recruiter",
    notes: "WhatsApp call offering high salary typing job in Southeast Asia."
  }
];

export default function PhoneVerifier({ onExport }) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [claimedOrg, setClaimedOrg] = useState('');
  const [contextNotes, setContextNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleVerify = async (e) => {
    if (e) e.preventDefault();
    if (!phoneNumber.trim()) {
      setError("Please enter a phone number to verify.");
      return;
    }
    setError(null);
    setLoading(true);

    try {
      const response = await fetch(apiUrl('/api/verify/phone'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone_number: phoneNumber,
          claimed_organisation: claimedOrg,
          context_notes: contextNotes
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Failed to connect to verification engine. Ensure backend server is active.");
    } finally {
      setLoading(false);
    }
  };

  const applyPreset = (p) => {
    setPhoneNumber(p.phone);
    setClaimedOrg(p.org);
    setContextNotes(p.notes);
    setError(null);
  };

  return (
    <div className="space-y-6">
      {/* Input Form Card */}
      <div className="rounded-2xl bg-[#111827] border border-slate-800 p-6 cyber-glow">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Phone className="w-5 h-5 text-blue-400" />
              <span>Verify a Phone Number</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Check incoming callers against official corporate registers, bank fraud lists, and telecom risk databases.
            </p>
          </div>

          {/* Quick Presets */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-blue-400" /> Test Presets:
            </span>
            {SAMPLE_PRESETS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => applyPreset(p)}
                className="text-[11px] px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleVerify} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Phone Number Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Suspicious Phone Number <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g. 082 123 4567 or +27 860 102 043"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
                  required
                />
              </div>
            </div>

            {/* Claimed Organisation */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Claimed Organisation or Caller Identity
              </label>
              <input
                type="text"
                placeholder="e.g. Capitec Bank, Standard Bank, SARS, Eskom, Recruiter"
                value={claimedOrg}
                onChange={(e) => setClaimedOrg(e.target.value)}
                className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Context Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              What did they say or request? (Context for AI analysis)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Caller claimed my account was flagged for fraud and requested my OTP to cancel transaction; or offered an overseas typing job."
              value={contextNotes}
              onChange={(e) => setContextNotes(e.target.value)}
              className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-950/40 border border-red-800/50 text-red-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Numbers are checked without exposing your private call logs (POPIA conscious).</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold shadow-lg shadow-blue-500/25 transition"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Auditing Caller Intelligence...</span>
                </>
              ) : (
                <>
                  <Phone className="w-4 h-4" />
                  <span>Verify Phone Number</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Results View */}
      {result && <RiskScoreCard result={result} onExport={onExport} />}
    </div>
  );
}
