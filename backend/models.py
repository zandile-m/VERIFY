from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class RiskIndicator(BaseModel):
    title: str
    description: str
    severity: str = "HIGH"  # CRITICAL, HIGH, MEDIUM, LOW, POSITIVE

class ActionRecommendation(BaseModel):
    title: str
    action: str
    icon: Optional[str] = "shield"

class VerificationResult(BaseModel):
    risk_score: int = Field(..., ge=0, le=100)
    risk_level: str  # LOW RISK, MEDIUM RISK, HIGH RISK
    summary: str
    verdict: str
    warning_signs: List[RiskIndicator] = []
    positive_signals: List[RiskIndicator] = []
    recommendations: List[ActionRecommendation] = []
    evidence_details: Dict[str, Any] = {}
    verified_authority_contacts: List[Dict[str, str]] = []
    timestamp: str

# Requests
class PhoneVerifyRequest(BaseModel):
    phone_number: str
    claimed_organisation: Optional[str] = None
    context_notes: Optional[str] = None

class URLVerifyRequest(BaseModel):
    url: str
    claimed_organisation: Optional[str] = None

class MessageVerifyRequest(BaseModel):
    message_text: str
    sender_identifier: Optional[str] = None
    channel: Optional[str] = "WhatsApp"  # WhatsApp, SMS, Email, Social Media, Telegram

class JobVerifyRequest(BaseModel):
    employer_name: str
    job_title: str
    job_description: Optional[str] = ""
    recruiter_email: Optional[str] = ""
    recruiter_phone: Optional[str] = ""
    salary_offered: Optional[str] = ""
    requires_upfront_payment: Optional[bool] = False
    upfront_payment_reason: Optional[str] = ""
    job_url: Optional[str] = ""

class IntlJobVerifyRequest(BaseModel):
    employer_name: str
    destination_country: str
    job_title: str
    recruitment_agency: Optional[str] = ""
    recruiter_contact: Optional[str] = ""
    visa_type_offered: str  # e.g., "Work Visa/Permit", "Tourist/Visit Visa", "Visa on Arrival", "Unknown"
    salary_offered: Optional[str] = ""
    contract_provided: bool = True
    passport_withholding_mentioned: bool = False
    recruitment_fee_charged: bool = False
    recruitment_fee_amount: Optional[str] = ""
    job_description: Optional[str] = ""

class CommunityReportCreate(BaseModel):
    target_identifier: str # Phone, URL, Company, Recruiter
    category: str # Phone, URL, Message, Job, Human Trafficking
    description: str
    loss_amount: Optional[str] = "R0"
    reporter_location: Optional[str] = "South Africa"

class CommunityReportResponse(BaseModel):
    id: int
    target_identifier: str
    category: str
    description: str
    loss_amount: Optional[str]
    reporter_location: Optional[str]
    created_at: str
    upvotes: int
