import React, { useState, useEffect } from 'react';
import { Shield, Plus, Search, ThumbsUp, MapPin, Clock, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react';
import { apiUrl } from '../api';

export default function CommunityReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);

  // Form state for reporting
  const [targetId, setTargetId] = useState('');
  const [category, setCategory] = useState('Phone');
  const [description, setDescription] = useState('');
  const [lossAmount, setLossAmount] = useState('R0');
  const [location, setLocation] = useState('South Africa');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await fetch(apiUrl('/api/reports'));
      if (res.ok) {
        const data = await res.json();
        setReports(data);
      }
    } catch (err) {
      console.error("Failed to load community reports", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      fetchReports();
      return;
    }
    try {
      setLoading(true);
      const res = await fetch(apiUrl(`/api/reports/search?q=${encodeURIComponent(searchQuery)}`));
      if (res.ok) {
        const data = await res.json();
        setReports(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateReport = async (e) => {
    e.preventDefault();
    if (!targetId.trim() || !description.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch(apiUrl('/api/reports'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target_identifier: targetId,
          category: category,
          description: description,
          loss_amount: lossAmount || "R0",
          reporter_location: location || "South Africa"
        })
      });

      if (res.ok) {
        setSuccessMsg("Scam report successfully published to community threat database!");
        setTargetId('');
        setDescription('');
        setLossAmount('R0');
        setTimeout(() => {
          setShowModal(false);
          setSuccessMsg(null);
          fetchReports();
        }, 1500);
      }
    } catch (err) {
      console.error("Failed to submit report", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Search Bar */}
      <div className="rounded-2xl bg-[#111827] border border-slate-800 p-6 cyber-glow">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-400" />
              <span>Community Scam & Threat Database</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Crowdsourced fraud intelligence reported by citizens across South Africa.
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-lg shadow-red-500/20 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Report a Scam / Incident</span>
          </button>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by phone number (+27...), website domain, or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl bg-[#0E1322] border border-slate-700 pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition"
          >
            Search
          </button>
        </form>
      </div>

      {/* Reports Feed */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Recent Fraud Disclosures ({reports.length})
          </span>
          <button onClick={fetchReports} className="text-xs text-blue-400 hover:underline">
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center rounded-2xl bg-[#111827] border border-slate-800 text-slate-400 flex flex-col items-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
            <span className="text-xs">Loading community intelligence...</span>
          </div>
        ) : reports.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-[#111827] border border-slate-800 text-slate-400">
            <p className="text-xs">No scam reports matching this query.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reports.map((report) => (
              <div key={report.id} className="rounded-xl bg-[#111827] border border-slate-800 p-4 hover:border-slate-700 transition space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-xs font-bold font-mono text-white break-all px-2 py-0.5 rounded bg-[#0E1322] border border-slate-700">
                      {report.target_identifier}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                      report.category === 'Human Trafficking' ? 'bg-red-950 text-red-400 border border-red-800' :
                      report.category === 'Phone' ? 'bg-blue-950 text-blue-400 border border-blue-800' :
                      report.category === 'URL' ? 'bg-purple-950 text-purple-400 border border-purple-800' :
                      'bg-amber-950 text-amber-400 border border-amber-800'
                    }`}>
                      {report.category}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {report.description}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-800/80">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" /> {report.reporter_location}
                    </span>
                    {report.loss_amount && report.loss_amount !== "R0" && (
                      <span className="text-red-400 font-bold font-mono">
                        Loss: {report.loss_amount}
                      </span>
                    )}
                  </div>
                  <span className="flex items-center gap-1 font-mono text-[10px]">
                    <Clock className="w-3 h-3" /> {report.created_at}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal: Report a Scam */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-[#111827] border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                <span>Submit Scam / Fraud Report</span>
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            {successMsg ? (
              <div className="p-6 text-center space-y-2">
                <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto" />
                <p className="text-sm font-bold text-emerald-300">{successMsg}</p>
              </div>
            ) : (
              <form onSubmit={handleCreateReport} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Scam Target (Phone, Link, Company, or Email) <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. +27821234567 or https://fakebank.site"
                    value={targetId}
                    onChange={(e) => setTargetId(e.target.value)}
                    className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="Phone">Phone / Impersonation</option>
                      <option value="URL">Phishing / Website</option>
                      <option value="Message">SMS / WhatsApp Scam</option>
                      <option value="Job">Fake Job Opportunity</option>
                      <option value="Human Trafficking">Human Trafficking / Overseas</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Financial Loss (if any)</label>
                    <input
                      type="text"
                      placeholder="e.g. R450 or R0"
                      value={lossAmount}
                      onChange={(e) => setLossAmount(e.target.value)}
                      className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Reporter City / Province</label>
                  <input
                    type="text"
                    placeholder="e.g. Johannesburg, Gauteng"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Describe what happened <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Explain the tactics used, requested amounts, payment methods, or threats made..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-xs font-bold transition flex items-center gap-1.5"
                  >
                    {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                    <span>Submit Report</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
