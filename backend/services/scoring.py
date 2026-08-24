from typing import List, Dict, Any, Optional
from datetime import datetime
from ..models import RiskIndicator, ActionRecommendation, VerificationResult
from .database import AUTHORITIES_DATA

def calculate_risk_assessment(
    raw_score: int,
    summary: str,
    verdict: str,
    warning_signs: List[RiskIndicator],
    positive_signals: List[RiskIndicator],
    recommendations: List[ActionRecommendation],
    evidence_details: Dict[str, Any],
    custom_authorities: Optional[List[Dict[str, str]]] = None
) -> VerificationResult:
    """
    Computes calibrated risk score (0-100) and risk level tier.
    Applies overrides for CRITICAL red flags (e.g. tourist visa for overseas work, upfront OTP demands).
    """
    # Check for critical triggers
    has_critical_flag = any(w.severity == "CRITICAL" for w in warning_signs)
    
    score = max(0, min(100, raw_score))
    if has_critical_flag and score < 85:
        score = 88 + min(12, len(warning_signs) * 2)

    if score <= 30:
        risk_level = "LOW RISK"
    elif score <= 70:
        risk_level = "MEDIUM RISK"
    else:
        risk_level = "HIGH RISK"

    # Default authorities
    emergency_contacts = custom_authorities or []
    if not emergency_contacts:
        all_hotlines = AUTHORITIES_DATA.get("emergency_hotlines", [])
        if risk_level == "HIGH RISK":
            emergency_contacts = [
                {"name": h["name"], "phone": h.get("phone", ""), "website": h.get("website", ""), "category": h["category"]}
                for h in all_hotlines[:4]
            ]
        else:
            emergency_contacts = [
                {"name": h["name"], "phone": h.get("phone", ""), "website": h.get("website", ""), "category": h["category"]}
                for h in all_hotlines[:2]
            ]

    return VerificationResult(
        risk_score=score,
        risk_level=risk_level,
        summary=summary,
        verdict=verdict,
        warning_signs=warning_signs,
        positive_signals=positive_signals,
        recommendations=recommendations,
        evidence_details=evidence_details,
        verified_authority_contacts=emergency_contacts,
        timestamp=datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    )
