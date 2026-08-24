import React, { useState } from 'react';
import { 
  Phone, 
  Globe, 
  MessageSquare, 
  Briefcase, 
  Plane, 
  Users, 
  ShieldCheck, 
  AlertTriangle,
  Lock,
  FileSearch,
  CheckCircle2,
  ExternalLink,
  ShieldAlert
} from 'lucide-react';

import Header from './components/Header';
import PhoneVerifier from './components/PhoneVerifier';
import UrlVerifier from './components/UrlVerifier';
import MessageVerifier from './components/MessageVerifier';
import JobVerifier from './components/JobVerifier';
import IntlJobVerifier from './components/IntlJobVerifier';
import CommunityReports from './components/CommunityReports';
import EmergencyDirectoryModal from './components/EmergencyDirectoryModal';
import VerifiedRegistryModal from './components/VerifiedRegistryModal';
import ReportExportModal from './components/ReportExportModal';

export default function App() {
  const [activeTab, setActiveTab] = useState('phone');
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [registryOpen, setRegistryOpen] = useState(false);
  const [exportModalResult, setExportModalResult] = useState(null);

  const TABS = [
    { id: 'phone', label: 'Verify Phone', icon: Phone, badge: null },
    { id: 'url', label: 'Verify Website', icon: Globe, badge: null },
    { id: 'message', label: 'Verify Message / Ad', icon: MessageSquare, badge: 'OCR' },
    { id: 'job', label: 'Verify Job Offer', icon: Briefcase, badge: 'CIPC' },
    { id: 'intl-job', label: 'International Job Safety', icon: Plane, badge: 'DIRCO' },
    { id: 'community', label: 'Scam Database', icon: Users, badge: 'Live' },
  ];

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col font-sans">
      {/* Top Header */}
      <Header 
        onOpenEmergency={() => setEmergencyOpen(true)}
        onOpenVerifiedEntities={() => setRegistryOpen(true)}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-8">
        {/* Hero Banner with Core Concept */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950/40 via-[#0F172A] to-slate-900 border border-blue-900/40 p-6 sm:p-8 cyber-glow">
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold tracking-wider uppercase">
                <ShieldCheck className="w-3.5 h-3.5" />
                AI-Powered Digital Safety Engine
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Verify Before You Trust.
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                Submit suspicious phone numbers, links, WhatsApp messages, banking SMS, job advertisements, or overseas recruitment offers for an instant, evidence-based risk assessment.
              </p>
            </div>

            {/* STOP. CHECK. VERIFY. Pillar Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-2 gap-2 text-xs w-full md:w-auto shrink-0">
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-blue-400 font-bold block">Clicks a Link?</span>
                <span className="text-slate-400 text-[11px]">Verify domain authenticity</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-blue-400 font-bold block">Sends Money?</span>
                <span className="text-slate-400 text-[11px]">Verify caller identity</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-blue-400 font-bold block">Accepts a Job?</span>
                <span className="text-slate-400 text-[11px]">Verify employer & fees</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-red-400 font-bold block">Travels Abroad?</span>
                <span className="text-slate-400 text-[11px]">Check DIRCO safety & visa</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800 scrollbar-thin">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl font-bold text-xs whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                    : 'bg-[#111827] text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800/80'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold uppercase ${
                    isActive ? 'bg-blue-800 text-blue-100' : 'bg-slate-800 text-slate-300 border border-slate-700'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Content Container */}
        <div>
          {activeTab === 'phone' && <PhoneVerifier onExport={setExportModalResult} />}
          {activeTab === 'url' && <UrlVerifier onExport={setExportModalResult} />}
          {activeTab === 'message' && <MessageVerifier onExport={setExportModalResult} />}
          {activeTab === 'job' && <JobVerifier onExport={setExportModalResult} />}
          {activeTab === 'intl-job' && <IntlJobVerifier onExport={setExportModalResult} />}
          {activeTab === 'community' && <CommunityReports />}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-[#0E1322] py-6 mt-12 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white text-xs">V</div>
            <span className="font-bold text-white font-mono">VERIFY</span>
            <span className="text-slate-600">|</span>
            <span className="text-[11px]">POPIA-Conscious Digital Safety & Anti-Fraud Architecture</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <button onClick={() => setEmergencyOpen(true)} className="text-red-400 hover:underline">
              SAPS 10111 / DIRCO Hotline
            </button>
            <button onClick={() => setRegistryOpen(true)} className="text-blue-400 hover:underline">
              Verified Corporate Registry
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <EmergencyDirectoryModal
        isOpen={emergencyOpen}
        onClose={() => setEmergencyOpen(false)}
      />

      <VerifiedRegistryModal
        isOpen={registryOpen}
        onClose={() => setRegistryOpen(false)}
      />

      <ReportExportModal
        isOpen={!!exportModalResult}
        onClose={() => setExportModalResult(null)}
        result={exportModalResult}
      />
    </div>
  );
}
