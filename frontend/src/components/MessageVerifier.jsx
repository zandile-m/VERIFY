import React, { useState } from 'react';
import { MessageSquare, Upload, Image as ImageIcon, Sparkles, Loader2, AlertCircle, FileText, X } from 'lucide-react';
import { apiUrl } from '../api';
import RiskScoreCard from './RiskScoreCard';

const SAMPLE_MESSAGES = [
  {
    label: "Fake Banking SMS (Urgent OTP / Suspension)",
    channel: "SMS",
    text: "URGENT CAPITEC ALERT: Your online banking profile has been suspended due to unauthorized access. Click https://capitec-secure-relogin.top/auth to verify identity within 24 hours and avoid account closure."
  },
  {
    label: "Crypto WhatsApp Multiplier Scam",
    channel: "WhatsApp",
    text: "Hi friend! Join the South Africa Bitcoin Wealth Club. Deposit R1,000 today and receive guaranteed daily profit of R3,500 via automated trading bot. 100% zero risk. Contact +855961234567 on WhatsApp to start immediately!"
  },
  {
    label: "Fake Work-From-Home Job SMS",
    channel: "SMS",
    text: "Congratulations! You have been shortlisted for Remote Data Entry Clerk at Transnet. Salary: R35,000/month. Pay R350 uniform & administration registration fee via PEP Paxi to confirm your employment slot."
  },
  {
    label: "Standard Legitimate Bank Notification",
    channel: "Banking Notification",
    text: "FNB :-) R 250.00 reserved for purchase at WOOLWORTHS on 24 Aug. Available balance R 4,210.00. Report fraud: 0875759406. Never share your OTP with anyone."
  }
];

export default function MessageVerifier({ onExport }) {
  const [tab, setTab] = useState('text'); // 'text' or 'screenshot'
  const [channel, setChannel] = useState('WhatsApp');
  const [messageText, setMessageText] = useState('');
  const [senderId, setSenderId] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
  };

  const handleVerify = async (e) => {
    if (e) e.preventDefault();
    setError(null);

    if (tab === 'text' && !messageText.trim()) {
      setError("Please paste the message text to verify.");
      return;
    }

    if (tab === 'screenshot' && !selectedImage && !messageText.trim()) {
      setError("Please upload an image screenshot or enter the visible text.");
      return;
    }

    setLoading(true);

    try {
      if (tab === 'screenshot' && selectedImage) {
        // Multipart form upload for image OCR
        const formData = new FormData();
        formData.append('image', selectedImage);
        formData.append('channel', channel);
        if (senderId) formData.append('sender_identifier', senderId);
        if (messageText) formData.append('fallback_text', messageText);

        const response = await fetch(apiUrl('/api/verify/message-ocr'), {
          method: 'POST',
          body: formData
        });

        if (!response.ok) throw new Error(`Server returned ${response.status}`);
        const data = await response.json();
        setResult(data);
      } else {
        // Plain text API
        const response = await fetch(apiUrl('/api/verify/message'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message_text: messageText,
            sender_identifier: senderId,
            channel: channel
          })
        });

        if (!response.ok) throw new Error(`Server returned ${response.status}`);
        const data = await response.json();
        setResult(data);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to verify message. Ensure backend server is active.");
    } finally {
      setLoading(false);
    }
  };

  const applyPreset = (p) => {
    setTab('text');
    setChannel(p.channel);
    setMessageText(p.text);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#111827] border border-slate-800 p-6 cyber-glow">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-400" />
              <span>Verify a Message, Ad or Screenshot</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Analyze WhatsApp chats, SMS alerts, social ads, or upload a screenshot to detect artificial urgency, financial lures, and fake promises.
            </p>
          </div>

          {/* Quick Presets */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-blue-400" /> Test Presets:
            </span>
            {SAMPLE_MESSAGES.map((p, idx) => (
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

        {/* Tab switch: Text vs Screenshot */}
        <div className="flex items-center gap-2 p-1 rounded-xl bg-[#0E1322] border border-slate-800 w-fit mb-5">
          <button
            type="button"
            onClick={() => setTab('text')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition ${
              tab === 'text' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Paste Message Text</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('screenshot')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition ${
              tab === 'screenshot' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Upload Screenshot / Image</span>
          </button>
        </div>

        <form onSubmit={handleVerify} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Channel / Platform
              </label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              >
                <option value="WhatsApp">WhatsApp Message / Group</option>
                <option value="SMS">SMS / Text Message</option>
                <option value="Facebook / Instagram">Facebook / Instagram Ad</option>
                <option value="Telegram">Telegram Channel / DM</option>
                <option value="Email">Email Communication</option>
                <option value="Banking Notification">Banking In-App Alert</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Sender Number or Handle (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. +27821234567 or CAPITEC or JobRecruiter24"
                value={senderId}
                onChange={(e) => setSenderId(e.target.value)}
                className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {tab === 'text' ? (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Message Content <span className="text-red-400">*</span>
              </label>
              <textarea
                rows={4}
                placeholder="Paste the full message or advertisement text here..."
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                required
              />
            </div>
          ) : (
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-slate-300">
                Upload Screenshot or Flyer Image
              </label>
              
              {!imagePreview ? (
                <label className="border-2 border-dashed border-slate-700 hover:border-blue-500 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer bg-[#0E1322]/50 hover:bg-[#0E1322] transition">
                  <Upload className="w-8 h-8 text-blue-400 mb-2" />
                  <span className="text-xs font-semibold text-slate-300">Click or drag & drop screenshot here</span>
                  <span className="text-[11px] text-slate-500 mt-1">PNG, JPG, JPEG up to 10MB</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              ) : (
                <div className="relative rounded-xl border border-slate-700 p-3 bg-[#0E1322] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={imagePreview} alt="Screenshot" className="h-16 w-16 object-cover rounded-lg border border-slate-700" />
                    <div>
                      <span className="text-xs font-semibold text-white block">{selectedImage?.name}</span>
                      <span className="text-[11px] text-slate-400">Ready for AI text extraction & visual inspection</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={removeImage}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Additional Notes / Visible text snippet (Optional fallback)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Asking to deposit R500 before starting work"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  className="w-full rounded-xl bg-[#0E1322] border border-slate-700 px-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          )}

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
                  <span>Analyzing Communication Vectors...</span>
                </>
              ) : (
                <>
                  <MessageSquare className="w-4 h-4" />
                  <span>Verify Message Legitimacy</span>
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
