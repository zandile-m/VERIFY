import React, { useState } from 'react';
import { Plane, AlertOctagon, ShieldAlert, Sparkles, Loader2, AlertCircle, Building2, HelpCircle, Lock } from 'lucide-react';
import { apiUrl } from '../api';
import RiskScoreCard from './RiskScoreCard';

const SAMPLE_INTL_JOBS = [
  {
    label: "CRITICAL: Cambodia Crypto/Support Ring (Trafficking Vector)",
    employer: "Crown Star Operations",
    country: "Cambodia",
    title: "English Customer Support / Data Specialist",
    agency: "FastTrack Global Overseas Placement",
    contact: "recruitment.overseas.jobs@gmail.com",
    visaType: "Tourist/Visit Visa on Arrival",
    salary: "$2,800/month (R50,000+)",
    contract: false,
    passportWithholding: true,
    recruitmentFee: true,
    feeAmount: "R12,500 placement and travel deposit",
    desc: "Free flights to Bangkok then road transfer to Cambodia. Agency will hold passport during visa conversion."
  },
  {
    label: "Legitimate UK NHS Healthcare Sponsorship",
    employer: "NHS Foundation Trust",
    country: "United Kingdom",
    title: "Registered Staff Nurse / Care Specialist",
    agency: "Direct NHS International Recruitment",
    contact: "international.recruitment@nhs.net",
    visaType: "Skilled Worker Visa (Tier 2 / Health and Care)",
    salary: "£32,000 / year",
    contract: true,
    passportWithholding: false,
    recruitmentFee: false,
    feeAmount: "",
    desc: "Official Certificate of Sponsorship (CoS) provided prior to visa appointment at VFS Global in Pretoria."
  },
  {
    label: "Dubai Hotel Job on Visit/Tourist Visa",
    employer: "Grand Oasis Hospitality",
    country: "United Arab Emirates",
    title: "Hotel Receptionist / Waiter",
    agency: "Gulf Career Solutions",
    contact: "careers.dubai@consultant.com",
    visaType: "1-Month Tourist Visa (convert on arrival)",
    salary: "3,500 AED / month",
    contract: true,
    passportWithholding: false,
    recruitmentFee: true,
    feeAmount: "R4,500 visa processing fee",
    desc: "Fly to Dubai on a tourist visa and company promises to change status to residence visa after 30 days."
  }
];

export default function IntlJobVerifier({ onExport }) {
  const [employer, setEmployer] = useState('');
  const [country, setCountry] = useState('');
  const [title, setTitle] = useState('');
  const [agency, setAgency] = useState('');
  const [contact, setContact] = useState('');
  const [visaType, setVisaType] = useState('Tourist/Visit Visa on Arrival');
  const [salary, setSalary] = useState('');
  const [hasContract, setHasContract] = useState(false);
  const [passportWithholding, setPassportWithholding] = useState(false);
  const [feeCharged, setFeeCharged] = useState(false);
  const [feeAmount, setFeeAmount] = useState('');
  const [desc, setDesc] = useState('');

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleVerify = async (e) => {
    if (e) e.preventDefault();
    if (!employer.trim() || !country.trim() || !title.trim()) {
      setError("Please fill in Employer Name, Destination Country, and Job Title.");
      return;
    }
    setError(null);
    setLoading(true);

    try {
      const response = await fetch(apiUrl('/api/verify/international-job'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employer_name: employer,
          destination_country: country,
          job_title: title,
          recruitment_agency: agency,
          recruiter_contact: contact,
          visa_type_offered: visaType,
          salary_offered: salary,
          contract_provided: hasContract,
          passport_withholding_mentioned: passportWithholding,
          recruitment_fee_charged: feeCharged,
          recruitment_fee_amount: feeAmount,
          job_description: desc
        })
      });

      if (!response.ok) throw new Error(`Server returned ${response.status}`);
      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Failed to verify international job. Please check backend service.");
    } finally {
      setLoading(false);
    }
  };

  const applyPreset = (p) => {
    setEmployer(p.employer);
    setCountry(p.country);
    setTitle(p.title);
    setAgency(p.agency);
    setContact(p.contact);
    setVisaType(p.visaType);
    setSalary(p.salary);
    setHasContract(p.contract);
    setPassportWithholding(p.passportWithholding);
    setFeeCharged(p.recruitmentFee);
    setFeeAmount(p.feeAmount);
    setDesc(p.desc);
    setError(null);
  };

  return (
    <div className="space-y-6">
      {/* DIRCO Special Advisory Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-red-950/60 via-[#111827] to-amber-950/40 border border-red-800/60 p-5 cyber-glow-danger">
        <div className="flex items-start gap-3.5">
          <div className="p-2 rounded-xl bg-red-600/20 text-red-400 shrink-0 border border-red-500/30">
            <AlertOctagon className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-red-300">DIRCO Human Trafficking & Overseas Safety Advisory</h3>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-red-600 text-white font-bold">Critical Priority</span>
            </div>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              South African authorities and DIRCO issue serious warnings regarding fraudulent overseas job advertisements used to lure citizens into forced labor, scam compounds (notably in Southeast Asia), and human trafficking. Always verify visa legality before booking flights.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-[#111827] border border-slate-800 p-6 cyber-glow">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Plane className="w-5 h-5 text-blue-400" />
              <span>International Job Safety Verification</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Check foreign employment offers against DIRCO travel advisories, visa legality standards, and anti-trafficking indicators.
            </p>
          </div>

          {/* Quick Presets */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-blue-400" /> Test Presets:
            </span>
            {SAMPLE_INTL_JOBS.map((p, idx) => (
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Destination Country <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Cambodia, Thailand, UAE, UK, Russia"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Overseas Employer Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Company or Hotel Name"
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
                placeholder="e.g. Customer Support, Hospitality, Security"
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
                Visa Type Promised / Arranged <span className="text-red-400">*</span>
              </label>
              <select
                value={visaType}
                onChange={(e) => setVisaType(e.target.value)}
                className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Tourist/Visit Visa on Arrival">Tourist / Visit Visa (Convert after arrival)</option>
                <option value="Official Pre-Approved Work Permit / Visa">Official Pre-Approved Work Permit / Visa</option>
                <option value="Visa on Arrival">Visa on Arrival (Unspecified)</option>
                <option value="Student / Volunteer Visa">Student or Volunteer Visa</option>
                <option value="No Visa Promised / Unclear">No Visa Mentioned / Unclear</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Recruitment Agency (If via broker)
              </label>
              <input
                type="text"
                placeholder="e.g. Agency Name in SA or Abroad"
                value={agency}
                onChange={(e) => setAgency(e.target.value)}
                className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Recruiter Contact (Email or WhatsApp)
              </label>
              <input
                type="text"
                placeholder="e.g. recruiter@agency.com or +27..."
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono text-xs"
              />
            </div>
          </div>

          {/* Critical Risk Checkboxes */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 rounded-xl bg-[#0E1322] border border-slate-800">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={hasContract}
                onChange={(e) => setHasContract(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded bg-slate-800 border-slate-700 text-blue-600 focus:ring-blue-500"
              />
              <div>
                <span className="text-xs font-semibold text-slate-200 block">Written Contract Provided</span>
                <span className="text-[11px] text-slate-500">Includes salary, hours, physical office address.</span>
              </div>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={passportWithholding}
                onChange={(e) => setPassportWithholding(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded bg-slate-800 border-slate-700 text-red-600 focus:ring-red-500"
              />
              <div>
                <span className="text-xs font-semibold text-red-300 block">Employer Holds Passport</span>
                <span className="text-[11px] text-slate-500">Asked to surrender passport upon arrival.</span>
              </div>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={feeCharged}
                onChange={(e) => setFeeCharged(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded bg-slate-800 border-slate-700 text-amber-600 focus:ring-amber-500"
              />
              <div>
                <span className="text-xs font-semibold text-amber-300 block">Upfront Placement/Visa Fee</span>
                <span className="text-[11px] text-slate-500">Asked to pay agency for flight/visa.</span>
              </div>
            </label>
          </div>

          {feeCharged && (
            <div>
              <label className="block text-xs font-semibold text-amber-300 mb-1">
                Amount demanded for placement or visa processing:
              </label>
              <input
                type="text"
                placeholder="e.g. R10,000 for flight booking and visa guarantee"
                value={feeAmount}
                onChange={(e) => setFeeAmount(e.target.value)}
                className="w-full rounded-lg bg-amber-950/20 border border-amber-800/60 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Additional Details / Travel Arrangements
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Mention of transiting through third countries, accommodation in shared compound, salary breakdown..."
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
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-xs font-bold shadow-lg shadow-red-500/25 transition"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Cross-Checking DIRCO & Trafficking Database...</span>
                </>
              ) : (
                <>
                  <Plane className="w-4 h-4" />
                  <span>Verify International Job Safety</span>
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
