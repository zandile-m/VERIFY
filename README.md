# VERIFY — AI Digital Safety & Fraud Prevention Platform

> **Tagline:** *Verify before you trust.*  
> **Core Principle:** *STOP. CHECK. VERIFY.*

VERIFY is an evidence-based digital safety platform designed to protect users against digital banking fraud, phishing links, social media/SMS scams, fake job postings, and international human trafficking traps.

---

## 🌟 Core Features & Modules

1. **Verify a Phone Number**
   - South African & international caller analysis (+27, VoIP 087, toll-free 0800/0860, high-risk regions).
   - Cross-checks claimed entities against verified South African bank and government directories.
   - Detects bank impersonation (e.g. cellular numbers claiming to be Standard Bank Fraud Desk).

2. **Verify a Website or Link**
   - Phishing & typosquatting detection (e.g. `capitec-secure-relogin.top` vs `capitecbank.co.za`).
   - Domain structure analysis, homoglyph detection, insecure HTTP flagging, and suspicious TLD alerts (`.top`, `.xyz`, `.site`, `.online`).

3. **Verify a Message, Ad or Screenshot (OCR)**
   - Text NLP heuristics & image screenshot upload with OCR text extraction.
   - Identifies artificial urgency ("account suspended within 24h"), crypto/lottery lures, and OTP requests.

4. **Verify a Job Opportunity**
   - Evaluates employer validity and CIPC registration indicators.
   - Detects illegal upfront payment requests (uniform fees, application fees via PEP Paxi) under the SA Employment Services Act.
   - Highlights free email addresses (`@gmail.com`) used by purported corporate recruiters.

5. **International Job Safety (DIRCO & Anti-Trafficking)**
   - Flags tourist/visit visa offers for overseas work as primary human trafficking indicators.
   - Checks destination countries against DIRCO safety advisories (Cambodia, Myanmar, Laos scam compounds, Russia security contracts).
   - Flags illegal recruitment fees and passport surrender demands.

6. **Explainable Risk Scoring Engine (0-100)**
   - 🟢 **LOW RISK (0 - 30)**: Standard indicators, verified parameters.
   - 🟡 **MEDIUM RISK (31 - 70)**: Unverified elements, caution advised.
   - 🔴 **HIGH RISK (71 - 100)**: Critical fraud triggers or human trafficking indicators.
   - Evidence breakdown, positive credibility markers, and actionable next steps.

7. **Official Emergency & Verified Registry Directory**
   - Instant access to hotlines: SAPS (10111), DIRCO Consular (+27 12 351 1000), SAFPS (011 867 2234), SABRIC, National Human Trafficking Line (0800 222 777).

8. **Printable / PDF Audit Reports**
   - Generate official printable evidence summaries to take to the police (SAPS) or your bank's fraud division.

---

## 🚀 Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### Quick Start
To launch both the backend (FastAPI) and frontend (Vite React) concurrently:
```bash
python start_app.py
```
- Frontend UI: `http://localhost:5173`
- Backend API Docs: `http://localhost:8000/docs`

### Running Automated Tests
```bash
python -m pytest backend/tests/test_verifiers.py
```
