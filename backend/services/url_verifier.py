import re
from urllib.parse import urlparse
import tldextract
from typing import Dict, Any, List
from ..models import URLVerifyRequest, RiskIndicator, ActionRecommendation, VerificationResult
from .database import VERIFIED_DATA, SCAM_DATA, search_community_reports, find_verified_entity
from .scoring import calculate_risk_assessment

KNOWN_BRANDS = [
    {"brand": "Capitec", "keywords": ["capitec", "capitecbank"], "legit_domains": ["capitecbank.co.za", "capitec.co.za"]},
    {"brand": "Standard Bank", "keywords": ["standardbank", "stanbank"], "legit_domains": ["standardbank.co.za", "standardbank.com"]},
    {"brand": "FNB", "keywords": ["fnb", "firstnationalbank", "firstrand"], "legit_domains": ["fnb.co.za", "firstrand.co.za"]},
    {"brand": "Nedbank", "keywords": ["nedbank"], "legit_domains": ["nedbank.co.za"]},
    {"brand": "Absa", "keywords": ["absa"], "legit_domains": ["absa.co.za", "absa.africa"]},
    {"brand": "SARS", "keywords": ["sars", "efiling"], "legit_domains": ["sars.gov.za", "sarsefiling.co.za"]},
    {"brand": "SASSA", "keywords": ["sassa", "srd-sassa"], "legit_domains": ["sassa.gov.za"]},
    {"brand": "Eskom", "keywords": ["eskom"], "legit_domains": ["eskom.co.za"]},
    {"brand": "DIRCO", "keywords": ["dirco"], "legit_domains": ["dirco.gov.za"]}
]

def verify_url_link(req: URLVerifyRequest) -> VerificationResult:
    raw_url = req.url.strip()
    if not (raw_url.startswith("http://") or raw_url.startswith("https://")):
        processed_url = "https://" + raw_url
    else:
        processed_url = raw_url

    parsed = urlparse(processed_url)
    ext = tldextract.extract(processed_url)
    
    registered_domain = f"{ext.domain}.{ext.suffix}".lower()
    full_host = parsed.netloc.lower()
    claimed_org = (req.claimed_organisation or "").strip()

    raw_score = 10
    warning_signs: List[RiskIndicator] = []
    positive_signals: List[RiskIndicator] = []
    recommendations: List[ActionRecommendation] = []
    evidence: Dict[str, Any] = {
        "raw_url": raw_url,
        "scheme": parsed.scheme,
        "domain": registered_domain,
        "subdomain": ext.subdomain,
        "tld": ext.suffix,
        "path": parsed.path,
        "is_ip_address": False
    }

    # 1. Check IP address URL
    if re.match(r'^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}(:\d+)?$', full_host):
        evidence["is_ip_address"] = True
        raw_score += 65
        warning_signs.append(RiskIndicator(
            title="Raw IP Address URL",
            description="The link directly points to a raw IP address rather than a registered domain name. This is an evasion tactic commonly used in malicious phishing servers.",
            severity="CRITICAL"
        ))

    # 2. Check Protocol (HTTP vs HTTPS)
    if parsed.scheme == "http":
        raw_score += 25
        warning_signs.append(RiskIndicator(
            title="Insecure Connection (HTTP)",
            description="The website does not use SSL encryption. Sensitive data, credentials, and banking logins transmitted here can be intercepted.",
            severity="HIGH"
        ))
    else:
        positive_signals.append(RiskIndicator(
            title="Encrypted Protocol (HTTPS)",
            description="Connection utilizes TLS/SSL encryption.",
            severity="POSITIVE"
        ))

    # 3. Check Suspicious TLD
    suspicious_tlds = SCAM_DATA.get("suspicious_tlds", [])
    if any(f".{ext.suffix}".endswith(tld) for tld in suspicious_tlds) or f".{ext.suffix}" in suspicious_tlds:
        raw_score += 35
        warning_signs.append(RiskIndicator(
            title=f"High-Risk Top-Level Domain (.{ext.suffix})",
            description=f"The domain uses an extension (.{ext.suffix}) with statistically high spam, phishing, and malware abuse rates.",
            severity="HIGH"
        ))

    # 4. Brand Impersonation & Typosquatting Analysis
    brand_spoofed = None
    for item in KNOWN_BRANDS:
        for kw in item["keywords"]:
            if kw in registered_domain or kw in ext.subdomain:
                # Check if it is actually legitimate
                is_legit = any(registered_domain == ld or registered_domain.endswith("." + ld) for ld in item["legit_domains"])
                if is_legit:
                    raw_score = 5
                    positive_signals.append(RiskIndicator(
                        title=f"Verified Official Domain for {item['brand']}",
                        description=f"'{registered_domain}' is the verified official web property of {item['brand']}.",
                        severity="POSITIVE"
                    ))
                else:
                    brand_spoofed = item["brand"]
                    raw_score += 70
                    warning_signs.append(RiskIndicator(
                        title=f"CRITICAL Phishing Alert: Brand Impersonation of {item['brand']}",
                        description=f"The link contains the brand identifier '{kw}' in the domain '{full_host}', but is NOT hosted on {item['brand']}'s official domain ({', '.join(item['legit_domains'])}). This is a deceptive spoofed domain designed to steal login credentials.",
                        severity="CRITICAL"
                    ))
                break
        if brand_spoofed:
            break

    # 5. Check Claimed Organisation Mismatch
    if claimed_org and not brand_spoofed:
        matched = find_verified_entity(claimed_org)
        if matched:
            official_domains = matched.get("official_domains", [])
            if not any(registered_domain == od or registered_domain.endswith("." + od) for od in official_domains):
                raw_score += 55
                warning_signs.append(RiskIndicator(
                    title=f"Domain Mismatch for Claimed Entity '{matched['name']}'",
                    description=f"The sender claims this link belongs to {matched['name']}, but the official domain is {', '.join(official_domains)}. '{registered_domain}' is unverified.",
                    severity="CRITICAL"
                ))

    # 6. Sensitive Path & Phishing Patterns
    sensitive_paths = ["login", "verify", "secure", "auth", "banking", "update-kyc", "otp", "confirm", "claim-refund", "claim", "voucher"]
    path_triggers = [p for p in sensitive_paths if p in parsed.path.lower() or p in parsed.query.lower()]
    if path_triggers and raw_score > 30:
        raw_score += 20
        warning_signs.append(RiskIndicator(
            title=f"Sensitive Phishing Keywords in URL Path ({', '.join(path_triggers)})",
            description="The URL path targets credential harvesting or account verification keywords.",
            severity="HIGH"
        ))

    # 7. Official South African Government / Academic Check
    if ext.suffix.endswith("gov.za"):
        if not brand_spoofed:
            raw_score = 0
            positive_signals.append(RiskIndicator(
                title="Official South African Government Domain (.gov.za)",
                description="This domain is officially registered to the Government of the Republic of South Africa.",
                severity="POSITIVE"
            ))
    elif ext.suffix.endswith("ac.za"):
        positive_signals.append(RiskIndicator(
            title="South African Academic Domain (.ac.za)",
            description="This domain is restricted to accredited South African academic and research institutions.",
            severity="POSITIVE"
        ))

    # 8. Community Reports Check
    community_hits = search_community_reports(registered_domain) or search_community_reports(raw_url)
    if community_hits:
        raw_score += 45
        warning_signs.append(RiskIndicator(
            title=f"Identified in Community Phishing Database ({len(community_hits)} report(s))",
            description=f"Report snippet: '{community_hits[0]['description']}'",
            severity="CRITICAL"
        ))

    # Recommendations
    if raw_score >= 71 or any(w.severity == "CRITICAL" for w in warning_signs):
        recommendations.append(ActionRecommendation(
            title="Do NOT Open or Enter Credentials",
            action="Close the browser tab immediately. Never enter internet banking passwords, card details, or personal information on this site.",
            icon="x-circle"
        ))
        recommendations.append(ActionRecommendation(
            title="Access Official Portal Directly",
            action="If you need to access your account, open a new tab and type the official verified bank/service web address manually.",
            icon="external-link"
        ))
        recommendations.append(ActionRecommendation(
            title="Report Phishing Link",
            action="Report this domain to SABRIC (cybercrime@sabric.co.za) or submit a report to the VERIFY community database.",
            icon="shield-alert"
        ))
    elif raw_score >= 31:
        recommendations.append(ActionRecommendation(
            title="Check SSL & Origin Carefully",
            action="Examine the domain name in your browser's address bar to ensure it is not a clone website.",
            icon="eye"
        ))
    else:
        recommendations.append(ActionRecommendation(
            title="Safe Browsing",
            action="The domain appears legitimate and consistent with standard web standards.",
            icon="check-circle"
        ))

    summary = f"URL analysis for '{registered_domain}' detected {len(warning_signs)} risk factor(s) and {len(positive_signals)} verified attribute(s)."
    if raw_score >= 71:
        verdict = "HIGH RISK: DANGEROUS PHISHING / MALICIOUS WEBSITE DETECTED"
    elif raw_score >= 31:
        verdict = "SUSPICIOUS WEBSITE: UNVERIFIED DOMAIN STRUCTURE"
    else:
        verdict = "VERIFIED / STANDARD DOMAIN - NO MAJOR THREAT DETECTED"

    return calculate_risk_assessment(
        raw_score=raw_score,
        summary=summary,
        verdict=verdict,
        warning_signs=warning_signs,
        positive_signals=positive_signals,
        recommendations=recommendations,
        evidence_details=evidence
    )
