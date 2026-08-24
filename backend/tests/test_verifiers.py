import pytest
from backend.models import (
    PhoneVerifyRequest,
    URLVerifyRequest,
    MessageVerifyRequest,
    JobVerifyRequest,
    IntlJobVerifyRequest,
    CommunityReportCreate
)
from backend.services.phone_verifier import verify_phone_number
from backend.services.url_verifier import verify_url_link
from backend.services.message_verifier import verify_message_content
from backend.services.job_verifier import verify_job_opportunity
from backend.services.intl_job_verifier import verify_international_job
from backend.services.database import init_db, add_community_report, get_community_reports

@pytest.fixture(autouse=True)
def setup_test_db():
    init_db()

def test_legitimate_bank_phone():
    req = PhoneVerifyRequest(
        phone_number="0860102043",
        claimed_organisation="Capitec Bank"
    )
    result = verify_phone_number(req)
    assert result.risk_level == "LOW RISK"
    assert result.risk_score <= 30
    assert any("Verified Official Contact" in s.title for s in result.positive_signals)

def test_bank_impersonation_phone():
    req = PhoneVerifyRequest(
        phone_number="+27821234567",
        claimed_organisation="Standard Bank South Africa",
        context_notes="Caller says account is locked and demands OTP"
    )
    result = verify_phone_number(req)
    assert result.risk_level == "HIGH RISK"
    assert result.risk_score >= 71
    assert any("Impersonation Risk" in w.title for w in result.warning_signs)

def test_phishing_url_typosquatting():
    req = URLVerifyRequest(
        url="https://capitec-secure-relogin.top/auth/login",
        claimed_organisation="Capitec"
    )
    result = verify_url_link(req)
    assert result.risk_level == "HIGH RISK"
    assert result.risk_score >= 71
    assert any("CRITICAL Phishing Alert" in w.title for w in result.warning_signs)

def test_legitimate_gov_url():
    req = URLVerifyRequest(
        url="https://www.dirco.gov.za/vacancies",
        claimed_organisation="DIRCO"
    )
    result = verify_url_link(req)
    assert result.risk_level == "LOW RISK"
    assert result.risk_score <= 20
    assert any("Government Domain" in s.title for s in result.positive_signals)

def test_scam_message_analysis():
    req = MessageVerifyRequest(
        message_text="URGENT: Capitec fraud alert. Your card has been suspended within 24 hours. Send OTP immediately to release funds.",
        channel="SMS"
    )
    result = verify_message_content(req)
    assert result.risk_level == "HIGH RISK"
    assert result.risk_score >= 71
    assert any("OTP" in w.title for w in result.warning_signs)

def test_job_upfront_fee_scam():
    req = JobVerifyRequest(
        employer_name="Eskom",
        job_title="Junior Technician",
        recruiter_email="eskom.hr.recruitment@gmail.com",
        requires_upfront_payment=True,
        upfront_payment_reason="Uniform and safety boots deposit via PEP Paxi"
    )
    result = verify_job_opportunity(req)
    assert result.risk_level == "HIGH RISK"
    assert result.risk_score >= 80
    assert any("Upfront Payment Requested" in w.title for w in result.warning_signs)
    assert any("Free Email" in w.title for w in result.warning_signs)

def test_international_job_trafficking_flags():
    req = IntlJobVerifyRequest(
        employer_name="Royal Gold Customer Operations",
        destination_country="Cambodia",
        job_title="English Support Specialist",
        visa_type_offered="Tourist Visa on Arrival",
        passport_withholding_mentioned=True,
        recruitment_fee_charged=True,
        recruitment_fee_amount="R15,000"
    )
    result = verify_international_job(req)
    assert result.risk_level == "HIGH RISK"
    assert result.risk_score >= 90
    assert any("Tourist/Visit Visa" in w.title for w in result.warning_signs)
    assert any("Passport Surrender" in w.title for w in result.warning_signs)
    assert any("DIRCO" in a["name"] for a in result.verified_authority_contacts)

def test_community_reports_workflow():
    report = add_community_report(
        target_identifier="+27799998888",
        category="Phone",
        description="Fake delivery driver asking for PIN",
        loss_amount="R0",
        location="Durban"
    )
    assert report["id"] is not None
    reports = get_community_reports(10)
    assert any(r["target_identifier"] == "+27799998888" for r in reports)
