import React, { useState } from 'react';
import { Globe, ShieldAlert, Sparkles, Loader2, AlertCircle, ExternalLink, HelpCircle } from 'lucide-react';
import { apiUrl } from '../api';
import RiskScoreCard from './RiskScoreCard';

const SAMPLE_URLS = [
  {
    label: "Legitimate Standard Bank",
    url: "https://www.standardbank.co.za",
    org: "Standard Bank South Africa"
  },
  {
    label: "Spoofed Capitec Phishing Clone (.top)",
    url: "https://capitec-secure-relogin.top/auth/login",
    org: "Capitec Bank"
  },
  {
    label: "Fake Eskom Recruitment Portal (.online)",
    url: "https://eskom-recruitment-forms2026.online/apply",
    org: "Eskom"
  },
  {
    label: "Official SA Government (DIRCO)",
    url: "https://www.dirco.gov.za/vacancies",
    org: "DIRCO"
  }
];

export default function UrlVerifier({ onExport }) {
  const [url, setUrl] = useState('');
  const [claimedOrg, setClaimedOrg] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleVerify = async (e) => {
    if (e) e.preventDefault();
    if (!url.trim()) {
      setError("Please enter a URL or website address.");
      return;
    }
    setError(null);
    setLoading(true);

    try {
      const response = await fetch(apiUrl('/api/verify/url'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: url,
          claimed_organisation: claimedOrg
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Failed to verify URL. Please ensure backend server is operational.");
    } finally {
      setLoading(false);
    }
  };

  const applyPreset = (p) => {
    setUrl(p.url);
    setClaimedOrg(p.org);
    setError(null);
  };

  return (
    <div className="space-y-6">
      {/* Input Form */}
      <div className="rounded-2xl bg-[#111827] border border-slate-800 p-6 cyber-glow">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Globe className="w-5 h-5 text-blue-400" />
              <span>Verify a Website or Link</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Inspect suspicious URLs for typosquatting, brand spoofing, phishing keywords, and malicious domain extensions.
            </p>
          </div>

          {/* Quick Presets */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-blue-400" /> Test Presets:
            </span>
            {SAMPLE_URLS.map((p, idx) => (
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
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Suspicious Website URL or Link <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="e.g. https://capitec-login.top/auth or www.standardbank.co.za"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Claimed Brand or Organisation (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Capitec Bank, Standard Bank, SARS, Eskom"
              value={claimedOrg}
              onChange={(e) => setClaimedOrg(e.target.value)}
              className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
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
              <span>Domain heuristics protect you without needing to visit or trigger dangerous code.</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold shadow-lg shadow-blue-500/25 transition"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Auditing Domain Structure...</span>
                </>
              ) : (
                <>
                  <Globe className="w-4 h-4" />
                  <span>Verify Link Security</span>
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
