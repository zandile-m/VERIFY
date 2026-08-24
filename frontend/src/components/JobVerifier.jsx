import React, { useState } from 'react';
import { Briefcase, Building, Mail, Phone, DollarSign, AlertTriangle, Sparkles, Loader2, AlertCircle, CheckSquare } from 'lucide-react';
import { apiUrl } from '../api';
import RiskScoreCard from './RiskScoreCard';

const SAMPLE_JOBS = [
  {
    label: "Legitimate Corporate Opportunity (Capitec)",
    employer: "Capitec Bank",
    title: "Software Engineer / Analyst",
    email: "careers@capitecbank.co.za",
    phone: "0219411377",
    salary: "Market Related (R45,000 - R65,000/mo)",
    requiresFee: false,
    feeReason: "",
    desc: "Join the digital banking engineering team at Capitec Technopark Stellenbosch. Apply through official portal."
  },
  {
    label: "Fake Eskom Technician Scam (Gmail + Paxi Fee)",
    employer: "Eskom",
    title: "Junior Maintenance Technician",
    email: "eskom.hr.careers2026@gmail.com",
    phone: "+27719992345",
    salary: "R28,500/month",
    requiresFee: true,
    feeReason: "R350 refundable safety uniform & medical assessment voucher via PEP Paxi",
    desc: "Immediate vacancy available in Witbank. Send your CV on WhatsApp to secure your interview slot."
  },
  {
    label: "Unrealistic Data Entry Typing Scam",
    employer: "Fast Typing Global SA",
    title: "Work-From-Home Typing Clerk",
    email: "admin@typingsolutions.info",
    phone: "+27831114567",
    salary: "R52,000/month",
    requiresFee: true,
    feeReason: "R250 software license registration fee",
    desc: "No experience or matric required. Earn R5,000 daily typing simple PDF documents on WhatsApp."
  }
];

export default function JobVerifier({ onExport }) {
  const [employer, setEmployer] = useState('');
  const [title, setTitle] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [salary, setSalary] = useState('');
  const [requiresFee, setRequiresFee] = useState(false);
  const [feeReason, setFeeReason] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const [desc, setDesc] = useState('');

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleVerify = async (e) => {
    if (e) e.preventDefault();
    if (!employer.trim() || !title.trim()) {
      setError("Please enter both the Employer Name and Job Title.");
      return;
    }
    setError(null);
    setLoading(true);

    try {
      const response = await fetch(apiUrl('/api/verify/job'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employer_name: employer,
          job_title: title,
          recruiter_email: email,
          recruiter_phone: phone,
          salary_offered: salary,
          requires_upfront_payment: requiresFee,
          upfront_payment_reason: feeReason,
          job_url: jobUrl,
          job_description: desc
        })
      });

      if (!response.ok) throw new Error(`Server returned ${response.status}`);
      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Failed to verify job opportunity. Please check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  const applyPreset = (p) => {
    setEmployer(p.employer);
    setTitle(p.title);
    setEmail(p.email);
    setPhone(p.phone);
    setSalary(p.salary);
    setRequiresFee(p.requiresFee);
    setFeeReason(p.feeReason);
    setDesc(p.desc);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#111827] border border-slate-800 p-6 cyber-glow">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-blue-400" />
              <span>Verify a Job Opportunity</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Protect yourself from fake recruiters, illegal upfront fees, and fraudulent employment advertisements.
            </p>
          </div>

          {/* Quick Presets */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-blue-400" /> Test Presets:
            </span>
            {SAMPLE_JOBS.map((p, idx) => (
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
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Employer / Company Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Capitec Bank, Transnet, Eskom, ABC Consulting"
                value={employer}
                onChange={(e) => setEmployer(e.target.value)}
                className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Job Title / Position <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Call Center Agent, Technician, Data Entry Clerk"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Recruiter Email Address
              </label>
              <input
                type="email"
                placeholder="e.g. recruiter@company.co.za or @gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Recruiter Phone / WhatsApp
              </label>
              <input
                type="text"
                placeholder="e.g. 082 123 4567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Offered Salary
              </label>
              <input
                type="text"
                placeholder="e.g. R25,000 / month"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Upfront Fee Section (Major Risk Trigger) */}
          <div className="p-4 rounded-xl bg-[#0E1322] border border-slate-800 space-y-3">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="upfront_fee"
                checked={requiresFee}
                onChange={(e) => setRequiresFee(e.target.checked)}
                className="h-4 w-4 rounded bg-slate-800 border-slate-700 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="upfront_fee" className="text-xs font-bold text-slate-200 cursor-pointer">
                Does the recruiter or job post ask for ANY upfront payment (uniform, training, medical check, background check, registration)?
              </label>
            </div>

            {requiresFee && (
              <div>
                <label className="block text-xs font-semibold text-red-300 mb-1">
                  Reason cited for payment request:
                </label>
                <input
                  type="text"
                  placeholder="e.g. R350 uniform fee via PEP Paxi or R500 background check voucher"
                  value={feeReason}
                  onChange={(e) => setFeeReason(e.target.value)}
                  className="w-full rounded-lg bg-red-950/20 border border-red-800/60 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Job Description or Interview Details
            </label>
            <textarea
              rows={2}
              placeholder="Paste details about the recruitment process, requirements, or how you were contacted..."
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-950/40 border border-red-800/50 text-red-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold shadow-lg shadow-blue-500/25 transition"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Auditing Employment Authenticity...</span>
                </>
              ) : (
                <>
                  <Briefcase className="w-4 h-4" />
                  <span>Verify Job Offer</span>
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
