import React, { useState, useEffect } from 'react';
import { Building2, Search, ExternalLink, Phone, CheckCircle2, X } from 'lucide-react';
import { apiUrl } from '../api';

export default function VerifiedRegistryModal({ isOpen, onClose }) {
  const [data, setData] = useState({ banks: [], government_entities: [], telecoms: [] });
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'banks', 'government_entities', 'telecoms'

  useEffect(() => {
    if (isOpen) {
      fetch(apiUrl('/api/directory/verified-entities'))
        .then(res => res.json())
        .then(d => setData(d))
        .catch(err => console.error("Error loading verified entities", err));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const getAllEntities = () => {
    let items = [];
    if (activeTab === 'all' || activeTab === 'banks') {
      items = items.concat((data.banks || []).map(i => ({ ...i, category: 'Bank' })));
    }
    if (activeTab === 'all' || activeTab === 'government_entities') {
      items = items.concat((data.government_entities || []).map(i => ({ ...i, category: 'Government' })));
    }
    if (activeTab === 'all' || activeTab === 'telecoms') {
      items = items.concat((data.telecoms || []).map(i => ({ ...i, category: 'Telecom' })));
    }

    if (!searchQuery.trim()) return items;

    const q = searchQuery.toLowerCase();
    return items.filter(item => 
      item.name.toLowerCase().includes(q) ||
      (item.official_domains || []).some(d => d.toLowerCase().includes(q)) ||
      (item.official_phones || []).some(p => p.includes(q))
    );
  };

  const filtered = getAllEntities();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#111827] border border-blue-900/50 rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden cyber-glow">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-[#0E1322] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Verified South African Organisation Registry</h3>
              <p className="text-xs text-slate-400">Authentic domains, verified phone numbers, and official career portals.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="p-4 border-b border-slate-800 bg-[#0E1322]/50 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs">
            {['all', 'banks', 'government_entities', 'telecoms'].map(t => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={`px-3 py-1 rounded-lg capitalize font-semibold transition ${
                  activeTab === t ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t === 'government_entities' ? 'Government' : t}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search company or domain..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl bg-slate-900 border border-slate-700 pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* List */}
        <div className="p-5 overflow-y-auto space-y-3 flex-1">
          {filtered.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-xs">No matching verified entities found.</div>
          ) : (
            filtered.map((item, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-[#0E1322] border border-slate-800 hover:border-slate-700 transition space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="text-sm font-bold text-white">{item.name}</span>
                  </div>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-blue-950 text-blue-400 border border-blue-800">
                    {item.category}
                  </span>
                </div>

                {item.notes && (
                  <p className="text-xs text-slate-400 leading-relaxed italic bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
                    💡 {item.notes}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                  <div>
                    <span className="text-slate-500 font-semibold block text-[11px]">Official Domains:</span>
                    <div className="flex flex-wrap gap-1.5 mt-0.5">
                      {(item.official_domains || []).map((dom, dIdx) => (
                        <span key={dIdx} className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-800 text-emerald-300 border border-slate-700">
                          {dom}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-500 font-semibold block text-[11px]">Official Phone Numbers:</span>
                    <div className="flex flex-wrap gap-1.5 mt-0.5">
                      {(item.official_phones || []).map((ph, pIdx) => (
                        <span key={pIdx} className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-800 text-blue-300 border border-slate-700">
                          {ph}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {item.careers_url && (
                  <div className="pt-2 flex items-center justify-between text-[11px] border-t border-slate-800/80">
                    <span className="text-slate-400">Authentic Career Portal:</span>
                    <a
                      href={item.careers_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:underline flex items-center gap-1 font-semibold"
                    >
                      <span>Visit Careers Page</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-[#0E1322] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 text-xs font-semibold"
          >
            Close Registry
          </button>
        </div>
      </div>
    </div>
  );
}
