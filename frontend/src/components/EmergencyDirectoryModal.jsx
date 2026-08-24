import React, { useState, useEffect } from 'react';
import { PhoneCall, ShieldAlert, Globe, Mail, X, ExternalLink } from 'lucide-react';
import { apiUrl } from '../api';

export default function EmergencyDirectoryModal({ isOpen, onClose }) {
  const [authorities, setAuthorities] = useState([]);

  useEffect(() => {
    if (isOpen) {
      fetch(apiUrl('/api/directory/authorities'))
        .then(res => res.json())
        .then(data => {
          setAuthorities(data.emergency_hotlines || []);
        })
        .catch(err => console.error("Error loading authorities", err));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#111827] border border-red-900/50 rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden cyber-glow-danger">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-[#0E1322] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-red-600/20 text-red-400 border border-red-500/30">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Emergency & Official Cybercrime Directory</h3>
              <p className="text-xs text-slate-400">South African national hotlines for fraud, kidnapping, human trafficking, and cybercrime.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List */}
        <div className="p-5 overflow-y-auto space-y-3 flex-1">
          {authorities.map((item, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-[#0E1322] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-red-900/40 transition">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white">{item.name}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700 font-semibold">
                    {item.category}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{item.description}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {item.phone && (
                  <a
                    href={`tel:${item.phone.replace(/\s+/g, '')}`}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-mono text-xs font-bold transition"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>{item.phone}</span>
                  </a>
                )}
                {item.website && (
                  <a
                    href={item.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-400 transition"
                    title="Visit website"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-[#0E1322] flex items-center justify-between text-xs text-slate-400">
          <span>In immediate life danger, always call SAPS on <strong>10111</strong>.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 font-semibold"
          >
            Close Directory
          </button>
        </div>
      </div>
    </div>
  );
}
