import re
from typing import Dict, Any, List
from ..models import JobVerifyRequest, RiskIndicator, ActionRecommendation, VerificationResult
from .database import VERIFIED_DATA, find_verified_entity, search_community_reports
from .scoring import calculate_risk_assessment
from .url_verifier import verify_url_link, URLVerifyRequest

FREE_EMAIL_PROVIDERS = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "yopmail.com", "mail.com", "protonmail.com", "zoho.com"]

def verify_job_opportunity(req: JobVerifyRequest) -> VerificationResult:
    employer = req.employer_name.strip()
    job_title = req.job_title.strip()
    description = (req.job_description or "").lower()
    email = (req.recruiter_email or "").strip().lower()
    phone = (req.recruiter_phone or "").strip()
    salary = (req.salary_offered or "").strip()
    has_upfront_fee = req.requires_upfront_payment
    fee_reason = (req.upfront_payment_reason or "").strip()

    raw_score = 15
    warning_signs: List[RiskIndicator] = []
    positive_signals: List[RiskIndicator] = []
    recommendations: List[ActionRecommendation] = []
    evidence: Dict[str, Any] = {
        "employer_name": employer,
        "job_title": job_title,
        "recruiter_email": email or "Not provided",
        "recruiter_phone": phone or "Not provided",
        "salary_claimed": salary or "Not disclosed",
        "upfront_fee_requested": has_upfront_fee,
        "fee_reason": fee_reason or "N/A"
    }

    # 1. Critical Check: Upfront Payment Demands
    if has_upfront_fee or any(term in description for term in ["uniform fee", "training fee", "admin fee", "medical fee", "registration fee", "paxi", "cash send", "ewallet"]):
        raw_score += 75
        warning_signs.append(RiskIndicator(
            title="CRITICAL RED FLAG: Upfront Payment Requested",
            description=f"Under the South African Employment Services Act and International Labour Organization standards, charging job seekers recruitment, training, uniform, or admin fees is ILLEGAL. Legitimate employers never charge candidates to apply or receive a job offer. Reason cited: '{fee_reason or 'Application/Training fee'}'",
            severity="CRITICAL"
        ))

    # 2. Employer Identity & CIPC / Verified Entity Matching
    matched_entity = find_verified_entity(employer)
    if matched_entity:
        evidence["is_verified_sa_entity"] = True
        evidence["official_careers_url"] = matched_entity.get("careers_url", "")
        positive_signals.append(RiskIndicator(
            title=f"Matched Known Enterprise: {matched_entity['name']}",
            description=f"Employer is a registered major entity. Official careers portal: {matched_entity.get('careers_url', 'Available on corporate site')}.",
            severity="POSITIVE"
        ))
        
        # If employer is a known giant (e.g. Capitec, Eskom, Standard Bank) but recruiter uses a free Gmail
        if email and any(email.endswith("@" + prov) for prov in FREE_EMAIL_PROVIDERS):
            raw_score += 60
            warning_signs.append(RiskIndicator(
                title=f"Severe Email Domain Mismatch: Free Email for {matched_entity['name']}",
                description=f"The recruiter claims to represent {matched_entity['name']} but is using a free public email address ('{email}'). Legitimate recruiters for major organizations strictly use official corporate domains ({', '.join(matched_entity.get('official_domains', []))}).",
                severity="CRITICAL"
            ))
        elif email:
            # Check if domain matches
            domain_part = email.split("@")[-1]
            if any(domain_part == od or domain_part.endswith("." + od) for od in matched_entity.get("official_domains", [])):
                raw_score -= 10
                positive_signals.append(RiskIndicator(
                    title="Verified Corporate Recruiter Email Domain",
                    description=f"Recruiter email domain (@{domain_part}) matches the official corporate domain for {matched_entity['name']}.",
                    severity="POSITIVE"
                ))
    else:
        evidence["is_verified_sa_entity"] = False
        raw_score += 15
        warning_signs.append(RiskIndicator(
            title="Unregistered / Unlisted Employer Name",
            description=f"'{employer}' could not be immediately validated in verified high-trust South African directories. You must verify company CIPC registration manually.",
            severity="MEDIUM"
        ))
        if email and any(email.endswith("@" + prov) for prov in FREE_EMAIL_PROVIDERS):
            raw_score += 25
            warning_signs.append(RiskIndicator(
                title="Generic Public Email Address Used by Recruiter",
                description=f"Recruiter contact (@{email.split('@')[-1]}) is a free email service. Professional companies usually recruit through their corporate domain.",
                severity="HIGH"
            ))

    # 3. Suspicious Hiring Practices
    informal_channels = ["whatsapp interview", "telegram", "no interview needed", "immediate hiring", "typing job", "data entry daily pay", "guaranteed salary"]
    found_informal = [ch for ch in informal_channels if ch in description]
    if found_informal:
        raw_score += 35
        warning_signs.append(RiskIndicator(
            title=f"Unprofessional Recruitment Process ({', '.join(found_informal)})",
            description="Recruiting entirely through WhatsApp/Telegram without formal video/in-person interviews or asking for immediate start with zero screening is typical of employment scams.",
            severity="HIGH"
        ))

    # 4. Salary Realism Heuristic
    if salary:
        # Check for suspiciously high entry-level promises
        numbers = re.findall(r'(\d+[\d,]*)', salary.replace(" ", ""))
        if numbers:
            try:
                val = int(numbers[0].replace(",", ""))
                if "data entry" in job_title.lower() or "typing" in job_title.lower() or "clerk" in job_title.lower():
                    if val > 30000: # e.g. R45,000 for typing
                        raw_score += 30
                        warning_signs.append(RiskIndicator(
                            title="Unrealistic Salary Disparity",
                            description=f"The offered compensation ({salary}) is substantially above prevailing South African industry benchmarks for this role type, often used as psychological bait.",
                            severity="HIGH"
                        ))
            except Exception:
                pass

    # 5. External Job Link Verification (if provided)
    if req.job_url:
        url_res = verify_url_link(URLVerifyRequest(url=req.job_url, claimed_organisation=employer))
        if url_res.risk_level == "HIGH RISK":
            raw_score += 40
            warning_signs.append(RiskIndicator(
                title="Fraudulent Job Posting URL",
                description=f"Job application URL flagged: {url_res.verdict}",
                severity="CRITICAL"
            ))

    # 6. Community Reports Check
    if phone:
        c_hits = search_community_reports(phone)
        if c_hits:
            raw_score += 45
            warning_signs.append(RiskIndicator(
                title=f"Recruiter Phone Number Flagged in Scam Reports ({phone})",
                description=f"Matches {len(c_hits)} reported job scam case(s).",
                severity="CRITICAL"
            ))

    # Recommendations
    if raw_score >= 71 or any(w.severity == "CRITICAL" for w in warning_signs):
        recommendations.append(ActionRecommendation(
            title="DO NOT Pay Any Money",
            action="Refuse any request for application fees, training costs, or equipment deposits. In SA, charging job seekers is illegal under the Employment Services Act.",
            icon="x-octagon"
        ))
        recommendations.append(ActionRecommendation(
            title="Cross-Check on Official Careers Site",
            action=f"Visit {matched_entity.get('careers_url', 'the company website')} directly to verify if this specific vacancy reference exists.",
            icon="search"
        ))
        recommendations.append(ActionRecommendation(
            title="Report to Department of Employment and Labour",
            action="Report fraudulent recruitment scams to the Department of Labour (0860 022 198) and SAPS.",
            icon="shield-alert"
        ))
    elif raw_score >= 31:
        recommendations.append(ActionRecommendation(
            title="Verify CIPC Business Registration",
            action=f"Look up '{employer}' on the official CIPC BizPortal (bizportal.gov.za) to confirm active company status and registered directors.",
            icon="file-check"
        ))
        recommendations.append(ActionRecommendation(
            title="Request Official Contract & Interview",
            action="Insist on a formal interview and a signed offer letter on authentic company letterhead before submitting personal documents.",
            icon="file-text"
        ))
    else:
        recommendations.append(ActionRecommendation(
            title="Standard Pre-Employment Checks",
            action="Verify contract terms, working hours, and benefits according to South African Basic Conditions of Employment (BCEA).",
            icon="check-circle"
        ))

    summary = f"Job verification analysis for '{job_title}' at '{employer}' generated {len(warning_signs)} risk indicator(s) and {len(positive_signals)} positive marker(s)."
    if raw_score >= 71:
        verdict = "HIGH RISK: LIKELY FAKE JOB ADVERTISEMENT / RECRUITMENT FRAUD"
    elif raw_score >= 31:
        verdict = "MEDIUM RISK: UNVERIFIED EMPLOYER CREDENTIALS - EXERCISE CAUTION"
    else:
        verdict = "LOW RISK: EMPLOYER AND RECRUITMENT PARAMETERS APPEAR LEGITIMATE"

    return calculate_risk_assessment(
        raw_score=raw_score,
        summary=summary,
        verdict=verdict,
        warning_signs=warning_signs,
        positive_signals=positive_signals,
        recommendations=recommendations,
        evidence_details=evidence
    )
