import re
from typing import Dict, Any, List
from ..models import PhoneVerifyRequest, RiskIndicator, ActionRecommendation, VerificationResult
from .database import VERIFIED_DATA, search_community_reports, find_verified_entity
from .scoring import calculate_risk_assessment

def normalize_phone(phone: str) -> str:
    cleaned = re.sub(r'[\s\-\(\)\.]+', '', phone)
    if cleaned.startswith("00"):
        cleaned = "+" + cleaned[2:]
    elif cleaned.startswith("0") and len(cleaned) == 10:
        cleaned = "+27" + cleaned[1:]
    return cleaned

def verify_phone_number(req: PhoneVerifyRequest) -> VerificationResult:
    normalized = normalize_phone(req.phone_number)
    claimed_org = (req.claimed_organisation or "").strip()
    context = (req.context_notes or "").lower()

    raw_score = 15 # baseline low
    warning_signs: List[RiskIndicator] = []
    positive_signals: List[RiskIndicator] = []
    recommendations: List[ActionRecommendation] = []
    evidence: Dict[str, Any] = {
        "raw_input": req.phone_number,
        "normalized": normalized,
        "claimed_organisation": claimed_org or "None provided",
        "number_type": "Unknown",
        "country": "Unknown"
    }

    # 1. Country & Prefix Detection
    if normalized.startswith("+27"):
        evidence["country"] = "South Africa (+27)"
        suffix = normalized[3:]
        if suffix.startswith("800") or suffix.startswith("860") or suffix.startswith("861"):
            evidence["number_type"] = "South African Toll-Free / Business Inbound Number"
            positive_signals.append(RiskIndicator(
                title="Business Service Range",
                description="Number uses official South African 0800/0860/0861 corporate inbound range.",
                severity="POSITIVE"
            ))
        elif suffix.startswith("87"):
            evidence["number_type"] = "VoIP / Virtual Hosted Number (087)"
            raw_score += 15
            warning_signs.append(RiskIndicator(
                title="Virtual/VoIP Number Range",
                description="087 numbers are cloud VoIP services frequently used by call centers but also easy to spin up anonymously by scammers.",
                severity="MEDIUM"
            ))
        elif any(suffix.startswith(code) for code in ["60", "61", "62", "63", "64", "65", "66", "67", "68", "69", "71", "72", "73", "74", "76", "78", "79", "81", "82", "83", "84"]):
            evidence["number_type"] = "Standard Cellular Mobile Number"
        elif any(suffix.startswith(code) for code in ["11", "12", "21", "31", "41", "51"]):
            evidence["number_type"] = "Geographic Landline (Gauteng/WC/KZN)"
    elif normalized.startswith("+855") or normalized.startswith("+95"):
        evidence["country"] = "Southeast Asia (Cambodia/Myanmar high-risk scam region)"
        raw_score += 55
        warning_signs.append(RiskIndicator(
            title="High-Risk International Origin (+855 / +95)",
            description="Number originates from a region heavily associated with cyber scam compounds and trafficking rings.",
            severity="CRITICAL"
        ))
    elif normalized.startswith("+234"):
        evidence["country"] = "Nigeria (+234)"
        raw_score += 35
        warning_signs.append(RiskIndicator(
            title="International Origin (+234)",
            description="Number originates from international telecommunications outside South Africa.",
            severity="HIGH"
        ))
    elif normalized.startswith("+1"):
        evidence["country"] = "North America / VoIP (+1)"
        raw_score += 20
        warning_signs.append(RiskIndicator(
            title="International / VoIP Range (+1)",
            description="Frequently used with virtual texting apps (e.g. TextNow/Google Voice).",
            severity="MEDIUM"
        ))
    else:
        evidence["country"] = "International"

    # 2. Claimed Organisation Verification
    if claimed_org:
        matched_entity = find_verified_entity(claimed_org)
        if matched_entity:
            evidence["verified_entity_match"] = matched_entity["name"]
            official_numbers = [normalize_phone(n) for n in matched_entity.get("official_phones", [])]
            
            # Check if this exact number is in the official registered list
            if normalized in official_numbers or any(normalized.endswith(on[-9:]) for on in official_numbers):
                raw_score = 5
                positive_signals.append(RiskIndicator(
                    title=f"Verified Official Contact for {matched_entity['name']}",
                    description=f"This number matches officially published records for {matched_entity['name']}.",
                    severity="POSITIVE"
                ))
            else:
                # Caller claims to be a major bank/gov but is calling from an unlisted or cellular number
                raw_score += 55
                warning_signs.append(RiskIndicator(
                    title=f"Impersonation Risk: Unverified Caller for {matched_entity['name']}",
                    description=f"The caller claims to represent {matched_entity['name']}, but this number is NOT in the official registered corporate directory. Major South African banks never call clients from personal cellular numbers to manage accounts.",
                    severity="CRITICAL"
                ))
        else:
            raw_score += 15
            warning_signs.append(RiskIndicator(
                title=f"Unregistered Organisation: '{claimed_org}'",
                description="The claimed organisation could not be matched against verified South African financial or government registers.",
                severity="MEDIUM"
            ))

    # 3. Contextual Fraud Request Heuristics
    urgent_keywords = ["otp", "pin", "password", "remote", "anydesk", "teamviewer", "transfer", "block", "freeze", "release fee", "sim swap"]
    detected_keywords = [kw for kw in urgent_keywords if kw in context]
    if detected_keywords:
        raw_score += 35
        warning_signs.append(RiskIndicator(
            title=f"High-Risk Demands Detected ({', '.join(detected_keywords)})",
            description="The caller/sender requested sensitive credentials, remote screen access, or immediate monetary transfer. Legitimate institutions NEVER request OTPs or PINs over the phone.",
            severity="CRITICAL"
        ))

    # 4. Community Scam Reports Cross-Check
    community_hits = search_community_reports(req.phone_number) or search_community_reports(normalized)
    if community_hits:
        raw_score += 40
        evidence["community_reports_count"] = len(community_hits)
        warning_signs.append(RiskIndicator(
            title=f"Flagged in Community Fraud Database ({len(community_hits)} report(s))",
            description=f"Recent report: '{community_hits[0]['description']}'",
            severity="CRITICAL"
        ))
    else:
        positive_signals.append(RiskIndicator(
            title="Clean Community Record",
            description="No active fraud reports found under this specific number in our community database.",
            severity="POSITIVE"
        ))

    # 5. Build Action Recommendations
    if raw_score >= 71 or any(w.severity == "CRITICAL" for w in warning_signs):
        recommendations.append(ActionRecommendation(
            title="Do NOT Share OTPs or PINs",
            action="Hang up immediately. Never disclose one-time pins, card security codes, or banking passwords.",
            icon="alert-octagon"
        ))
        recommendations.append(ActionRecommendation(
            title="Contact Organisation Directly",
            action="Call the organization using the verified public number on the back of your card or official website.",
            icon="phone-call"
        ))
        recommendations.append(ActionRecommendation(
            title="Report Scam to Authorities",
            action="Log this incident with SAFPS (011 867 2234) or your bank's 24/7 fraud hotline.",
            icon="shield-alert"
        ))
    elif raw_score >= 31:
        recommendations.append(ActionRecommendation(
            title="Exercise Caution",
            action="Do not provide personal details or make financial decisions during an unsolicited incoming call.",
            icon="alert-triangle"
        ))
        recommendations.append(ActionRecommendation(
            title="Request Official Written Correspondence",
            action="Ask the representative to send communication through verified official channels.",
            icon="mail"
        ))
    else:
        recommendations.append(ActionRecommendation(
            title="General Vigilance",
            action="Even with verified numbers, remember that caller ID can occasionally be spoofed. Always keep banking secrets private.",
            icon="check-circle"
        ))

    summary = (
        f"Phone verification analysis for {req.phone_number} "
        f"indicates {len(warning_signs)} warning sign(s) and {len(positive_signals)} positive factor(s)."
    )
    if raw_score >= 71:
        verdict = "HIGH PROBABILITY OF IMPERSONATION / FRAUDULENT CALL"
    elif raw_score >= 31:
        verdict = "SUSPICIOUS / UNVERIFIED CALLER - PROCEED WITH CAUTION"
    else:
        verdict = "NO IMMEDIATE THREAT DETECTED - CONTACT APPEARS STANDARD"

    return calculate_risk_assessment(
        raw_score=raw_score,
        summary=summary,
        verdict=verdict,
        warning_signs=warning_signs,
        positive_signals=positive_signals,
        recommendations=recommendations,
        evidence_details=evidence
    )
