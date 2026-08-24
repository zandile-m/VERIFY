import re
import io
from typing import Dict, Any, List, Optional
from PIL import Image
from ..models import MessageVerifyRequest, RiskIndicator, ActionRecommendation, VerificationResult
from .database import SCAM_DATA, VERIFIED_DATA, search_community_reports
from .scoring import calculate_risk_assessment
from .url_verifier import verify_url_link, URLVerifyRequest
from .phone_verifier import verify_phone_number, PhoneVerifyRequest

# Try importing pytesseract, fallback gracefully if tesseract binary is not installed
TESSERACT_AVAILABLE = False
try:
    import pytesseract
    # Quick probe if available
    TESSERACT_AVAILABLE = True
except Exception:
    TESSERACT_AVAILABLE = False

def extract_text_from_image(image_bytes: bytes) -> str:
    """Extracts text from screenshot using OCR, with graceful fallback"""
    try:
        image = Image.open(io.BytesIO(image_bytes))
        if TESSERACT_AVAILABLE:
            try:
                extracted = pytesseract.image_to_string(image)
                if extracted and extracted.strip():
                    return extracted.strip()
            except Exception:
                pass
    except Exception as e:
        print(f"Error parsing image: {e}")
    return ""

def verify_message_content(req: MessageVerifyRequest) -> VerificationResult:
    text = req.message_text.strip()
    channel = req.channel or "Unknown Channel"
    sender = (req.sender_identifier or "").strip()

    raw_score = 10
    warning_signs: List[RiskIndicator] = []
    positive_signals: List[RiskIndicator] = []
    recommendations: List[ActionRecommendation] = []
    
    # Extract URLs and phone numbers from the text
    url_pattern = r'(https?://[^\s<>"]+|www\.[^\s<>"]+|[a-zA-Z0-9_\-]+\.(?:com|co\.za|top|xyz|site|online|info|club|buzz|click|cc|live)[^\s<>"]*)'
    found_urls = re.findall(url_pattern, text)

    phone_pattern = r'(\+?27\d{9}|0[1-8]\d{8}|\+?855\d{8,9}|\+?234\d{10})'
    found_phones = re.findall(phone_pattern, text)

    evidence: Dict[str, Any] = {
        "channel": channel,
        "sender": sender or "Unspecified",
        "char_count": len(text),
        "extracted_urls": found_urls,
        "extracted_phones": found_phones,
        "matched_scam_categories": []
    }

    text_lower = text.lower()
    scam_kw = SCAM_DATA.get("scam_keywords", {})

    # 1. Urgency & Account Threat Triggers
    urgency_hits = [w for w in scam_kw.get("urgency", []) if w in text_lower]
    if urgency_hits:
        raw_score += 35
        evidence["matched_scam_categories"].append("Artificial Urgency & Fear Tactics")
        warning_signs.append(RiskIndicator(
            title=f"High-Pressure / Threat Language Detected ({', '.join(urgency_hits[:3])})",
            description="Scammers create artificial panic (e.g., immediate account suspension or 24-hour deadline) to force hasty actions before you can verify.",
            severity="HIGH"
        ))

    # 2. Financial Scam / Unrealistic Promise Triggers
    financial_hits = [w for w in scam_kw.get("financial_greed", []) if w in text_lower]
    if financial_hits:
        raw_score += 45
        evidence["matched_scam_categories"].append("Financial / Crypto / Lottery Fraud")
        warning_signs.append(RiskIndicator(
            title=f"Unrealistic Financial Promises / Investment Lures ({', '.join(financial_hits[:3])})",
            description="Mentions of guaranteed returns, crypto multiplier bots, unearned grants, or lottery prizes without entry are standard fraud patterns.",
            severity="CRITICAL"
        ))

    # 3. Upfront Payment & Job Scam Triggers
    job_scam_hits = [w for w in scam_kw.get("job_scams", []) if w in text_lower]
    if job_scam_hits:
        raw_score += 50
        evidence["matched_scam_categories"].append("Recruitment / Upfront Fee Scam")
        warning_signs.append(RiskIndicator(
            title=f"Upfront Fee / Fake Job Indicator ({', '.join(job_scam_hits[:3])})",
            description="Demanding payment for interviews, uniforms, training, or visa processing is a direct violation of labor regulations and an indicator of job fraud.",
            severity="CRITICAL"
        ))

    # 4. Bank / Brand Impersonation Triggers
    impersonation_hits = [w for w in scam_kw.get("impersonation", []) if w in text_lower]
    if impersonation_hits:
        raw_score += 40
        evidence["matched_scam_categories"].append("Brand / Bank Impersonation")
        warning_signs.append(RiskIndicator(
            title=f"Brand Impersonation Flags ({', '.join(impersonation_hits[:2])})",
            description="The message claims to represent a bank or government body in an informal messaging channel.",
            severity="HIGH"
        ))

    # 5. Embedded URL Verification
    for u in found_urls[:2]:
        url_res = verify_url_link(URLVerifyRequest(url=u))
        if url_res.risk_level == "HIGH RISK":
            raw_score += 50
            warning_signs.append(RiskIndicator(
                title=f"Dangerous Link Included: {u}",
                description=f"Risk Score: {url_res.risk_score}/100. {url_res.summary}",
                severity="CRITICAL"
            ))
        elif url_res.risk_level == "MEDIUM RISK":
            raw_score += 20
            warning_signs.append(RiskIndicator(
                title=f"Unverified Link Included: {u}",
                description="The link in the message leads to an unverified domain.",
                severity="MEDIUM"
            ))

    # 6. Sensitive Requests (OTP, PIN, Bank Login)
    if "otp" in text_lower or "one time pin" in text_lower or "approve" in text_lower:
        if "never share" not in text_lower: # If not a standard bank disclaimer
            raw_score += 45
            warning_signs.append(RiskIndicator(
                title="OTP / Approval Request",
                description="Message requests or references approving an OTP. Banks will NEVER ask you to forward an OTP or approve a notification you did not initiate.",
                severity="CRITICAL"
            ))

    # Positive credibility check
    if not warning_signs:
        positive_signals.append(RiskIndicator(
            title="Clean Message Structure",
            description="No known scam keywords, coercive urgency, or fraudulent payment requests detected in text.",
            severity="POSITIVE"
        ))

    # Community Reports check
    for p in found_phones:
        c_hits = search_community_reports(p)
        if c_hits:
            raw_score += 35
            warning_signs.append(RiskIndicator(
                title=f"Sender Number Flagged by Community ({p})",
                description=f"Matches {len(c_hits)} reported incident(s).",
                severity="CRITICAL"
            ))

    # Recommendations
    if raw_score >= 71 or any(w.severity == "CRITICAL" for w in warning_signs):
        recommendations.append(ActionRecommendation(
            title="DO NOT Click Any Links or Reply",
            action="Delete the message or block the sender immediately. Do not engage with the sender.",
            icon="slash"
        ))
        recommendations.append(ActionRecommendation(
            title="Never Disclose OTPs or Passwords",
            action="Legitimate organizations will never ask for your verification codes or PINs.",
            icon="lock"
        ))
        recommendations.append(ActionRecommendation(
            title="Warn Others & Report",
            action="Forward phishing SMS to your mobile provider (7726) and report to SABRIC.",
            icon="flag"
        ))
    elif raw_score >= 31:
        recommendations.append(ActionRecommendation(
            title="Verify With Sender Directly",
            action="Do not use the contact information provided in this message. Reach out via verified official channels.",
            icon="help-circle"
        ))
    else:
        recommendations.append(ActionRecommendation(
            title="Standard Precaution",
            action="Ensure you know the sender before sharing any personal details.",
            icon="check-circle"
        ))

    summary = f"Message analysis detected {len(warning_signs)} risk pattern(s) across {len(evidence['matched_scam_categories'])} fraud category(s)."
    if raw_score >= 71:
        verdict = "HIGH RISK: LIKELY FRAUDULENT MESSAGE / PHISHING SCAM"
    elif raw_score >= 31:
        verdict = "SUSPICIOUS MESSAGE: CONTAINS HIGH-PRESSURE OR UNVERIFIED CLAIMS"
    else:
        verdict = "MESSAGE APPEARS NORMAL: NO CRITICAL SCAM PATTERNS IDENTIFIED"

    return calculate_risk_assessment(
        raw_score=raw_score,
        summary=summary,
        verdict=verdict,
        warning_signs=warning_signs,
        positive_signals=positive_signals,
        recommendations=recommendations,
        evidence_details=evidence
    )
