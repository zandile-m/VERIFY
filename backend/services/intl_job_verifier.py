import re
from typing import Dict, Any, List
from ..models import IntlJobVerifyRequest, RiskIndicator, ActionRecommendation, VerificationResult
from .database import SCAM_DATA, AUTHORITIES_DATA, search_community_reports
from .scoring import calculate_risk_assessment

FREE_EMAIL_PROVIDERS = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "yopmail.com", "mail.com"]

def verify_international_job(req: IntlJobVerifyRequest) -> VerificationResult:
    employer = req.employer_name.strip()
    country = req.destination_country.strip()
    job_title = req.job_title.strip()
    agency = (req.recruitment_agency or "").strip()
    recruiter_contact = (req.recruiter_contact or "").strip()
    visa_type = req.visa_type_offered.strip().lower()
    salary = (req.salary_offered or "").strip()
    has_contract = req.contract_provided
    passport_withholding = req.passport_withholding_mentioned
    fee_charged = req.recruitment_fee_charged
    fee_amount = (req.recruitment_fee_amount or "").strip()
    desc = (req.job_description or "").lower()

    raw_score = 15
    warning_signs: List[RiskIndicator] = []
    positive_signals: List[RiskIndicator] = []
    recommendations: List[ActionRecommendation] = []
    evidence: Dict[str, Any] = {
        "destination_country": country,
        "employer": employer,
        "recruitment_agency": agency or "Direct Employer",
        "visa_type_offered": req.visa_type_offered,
        "contract_provided": has_contract,
        "passport_surrender_required": passport_withholding,
        "recruitment_fee_charged": fee_charged,
        "fee_amount": fee_amount or "N/A"
    }

    country_notes = SCAM_DATA.get("high_risk_country_notes", {})

    # 1. CRITICAL: Tourist/Visit Visa Red Flag
    if any(vt in visa_type for vt in ["tourist", "visit", "on arrival", "holiday", "unknown"]):
        raw_score += 85
        warning_signs.append(RiskIndicator(
            title="CRITICAL HUMAN TRAFFICKING RED FLAG: Tourist/Visit Visa for Work",
            description=(
                f"You are being offered a '{req.visa_type_offered}' to travel abroad for work. "
                "DIRCO (Department of International Relations and Cooperation) and Interpol explicitly warn: "
                "Working on a tourist or visit visa is ILLEGAL in almost all countries and is the #1 method used by "
                "human trafficking syndicates to trap victims abroad without legal status or exit rights. "
                "Legitimate employers ALWAYS secure an official, pre-approved Work Permit / Employment Visa in your passport BEFORE you board an airplane."
            ),
            severity="CRITICAL"
        ))
    elif "work" in visa_type or "employment" in visa_type:
        raw_score -= 10
        positive_signals.append(RiskIndicator(
            title="Designated Work/Employment Visa Track",
            description="Offer specifies a formal legal work visa rather than a tourist entry route.",
            severity="POSITIVE"
        ))

    # 2. CRITICAL: Passport Withholding
    if passport_withholding or "hold passport" in desc or "keep passport" in desc:
        raw_score += 80
        warning_signs.append(RiskIndicator(
            title="CRITICAL RED FLAG: Passport Surrender / Retention",
            description="Any condition where the recruiter, employer, or overseas agent holds or takes possession of your passport upon arrival is a defining characteristic of human trafficking and forced labor under international law.",
            severity="CRITICAL"
        ))
    else:
        positive_signals.append(RiskIndicator(
            title="Passport Retained by Worker",
            description="No indication of passport retention or surrender.",
            severity="POSITIVE"
        ))

    # 3. CRITICAL / HIGH: Upfront Recruitment Fees
    if fee_charged or "pay for visa" in desc or "placement fee" in desc:
        raw_score += 65
        warning_signs.append(RiskIndicator(
            title="CRITICAL VIOLATION: Upfront Recruitment / Visa Fees Demanded",
            description=f"Under the ILO (International Labour Organization) General Principles and South African Private Employment Agencies Regulations, recruitment fees must NEVER be charged to workers. Legitimate overseas sponsors pay for work authorization and visas. Amount demanded: '{fee_amount or 'Unspecified fee'}'.",
            severity="CRITICAL"
        ))

    # 4. Destination Country Risk Analysis
    matched_country_note = None
    for c_name, note in country_notes.items():
        if c_name.lower() in country.lower():
            matched_country_note = (c_name, note)
            break

    if matched_country_note:
        c_name, note = matched_country_note
        raw_score += 40
        warning_signs.append(RiskIndicator(
            title=f"DIRCO Safety Advisory for Destination: {c_name}",
            description=f"Official Advisory: {note}",
            severity="HIGH"
        ))
        evidence["country_advisory"] = note

    # 5. Contract Authenticity
    if not has_contract:
        raw_score += 35
        warning_signs.append(RiskIndicator(
            title="Missing Written Employment Contract",
            description="DIRCO advises all South Africans traveling abroad for work to have a fully executed, bilingual employment contract signed before departure specifying salary, working hours, accommodation, and return flights.",
            severity="HIGH"
        ))
    else:
        positive_signals.append(RiskIndicator(
            title="Employment Contract Provided",
            description="Written contract presented for review before travel.",
            severity="POSITIVE"
        ))

    # 6. Recruiter Contact & Free Email Check
    if recruiter_contact:
        if any(recruiter_contact.lower().endswith("@" + prov) for prov in FREE_EMAIL_PROVIDERS):
            raw_score += 30
            warning_signs.append(RiskIndicator(
                title="Generic / Free Email Address for Overseas Recruiter",
                description=f"Recruiter uses a free email provider ({recruiter_contact}). Official international agencies operate through authenticated corporate domains.",
                severity="HIGH"
            ))
        c_hits = search_community_reports(recruiter_contact)
        if c_hits:
            raw_score += 50
            warning_signs.append(RiskIndicator(
                title=f"Overseas Recruiter Flagged in Community Threat Database ({recruiter_contact})",
                description=f"Reported incident: '{c_hits[0]['description']}'",
                severity="CRITICAL"
            ))

    # Compile DIRCO & Anti-Trafficking Specific Authorities
    intl_authorities = [
        {
            "name": "DIRCO Consular Services (24/7 Operations Room)",
            "phone": "+27 12 351 1000",
            "email": "consular@dirco.gov.za",
            "category": "International Citizen Protection"
        },
        {
            "name": "National Human Trafficking Resource Line (South Africa)",
            "phone": "0800 222 777",
            "website": "https://0800222777.org.za",
            "category": "Anti-Trafficking 24/7 Hotline"
        },
        {
            "name": "Department of Employment and Labour (PES Registry)",
            "phone": "0860 022 198",
            "website": "https://www.labour.gov.za",
            "category": "Verify Registered Recruitment Agencies"
        },
        {
            "name": "Interpol National Central Bureau (Pretoria)",
            "phone": "+27 12 393 1000",
            "category": "Cross-Border Law Enforcement"
        }
    ]

    # Recommendations
    if raw_score >= 71 or any(w.severity == "CRITICAL" for w in warning_signs):
        recommendations.append(ActionRecommendation(
            title="DO NOT Travel or Pay Any Money",
            action="Do not board any flight or sign agreements. Traveling on a tourist visa or paying upfront fees carries extreme risk of human trafficking or deportation.",
            icon="alert-octagon"
        ))
        recommendations.append(ActionRecommendation(
            title="Call DIRCO Consular Services Immediately",
            action="Contact DIRCO Consular Operations at +27 12 351 1000 to verify this employer and country advisory.",
            icon="phone-call"
        ))
        recommendations.append(ActionRecommendation(
            title="Verify Agency with Department of Labour",
            action="Check if the recruitment agency is officially registered on the Department of Labour Private Employment Agencies (PEA) database.",
            icon="file-search"
        ))
        recommendations.append(ActionRecommendation(
            title="Report to Anti-Trafficking Hotline",
            action="If you suspect this is a trafficking syndicate, call the Human Trafficking Resource Line (0800 222 777).",
            icon="shield-alert"
        ))
    elif raw_score >= 31:
        recommendations.append(ActionRecommendation(
            title="Demand Stamped Work Visa Before Departure",
            action="Ensure your official work permit is stamped by the destination country's embassy in South Africa prior to travel.",
            icon="stamp"
        ))
        recommendations.append(ActionRecommendation(
            title="Register with ROSA (Registration of South Africans Abroad)",
            action="Register your travel details on the DIRCO ROSA platform before leaving South Africa so the nearest embassy has your records.",
            icon="globe"
        ))
    else:
        recommendations.append(ActionRecommendation(
            title="Register on DIRCO ROSA Before Traveling",
            action="Keep digital copies of your passport, work visa, and employment contract with family in South Africa.",
            icon="check-circle"
        ))

    summary = (
        f"International Employment Safety Assessment for '{job_title}' in '{country}' "
        f"detected {len(warning_signs)} risk flag(s) and {len(positive_signals)} verified parameter(s)."
    )
    if raw_score >= 71:
        verdict = "CRITICAL RISK: HIGH PROBABILITY OF HUMAN TRAFFICKING / OVERSEAS EMPLOYMENT TRAP"
    elif raw_score >= 31:
        verdict = "CAUTION: HIGH-RISK TRAVEL OR INCOMPLETE LEGAL WORK AUTHORIZATION"
    else:
        verdict = "LOW RISK: EMPLOYMENT CONTRACT & LEGAL VISA PROCEDURES CONFORM TO DIRCO STANDARDS"

    return calculate_risk_assessment(
        raw_score=raw_score,
        summary=summary,
        verdict=verdict,
        warning_signs=warning_signs,
        positive_signals=positive_signals,
        recommendations=recommendations,
        evidence_details=evidence,
        custom_authorities=intl_authorities
    )
