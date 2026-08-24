import os
from contextlib import asynccontextmanager
from typing import List, Optional
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .models import (
    PhoneVerifyRequest,
    URLVerifyRequest,
    MessageVerifyRequest,
    JobVerifyRequest,
    IntlJobVerifyRequest,
    VerificationResult,
    CommunityReportCreate,
    CommunityReportResponse
)
from .services.database import (
    init_db,
    get_community_reports,
    add_community_report,
    search_community_reports,
    VERIFIED_DATA,
    AUTHORITIES_DATA
)
from .services.phone_verifier import verify_phone_number
from .services.url_verifier import verify_url_link
from .services.message_verifier import verify_message_content, extract_text_from_image
from .services.job_verifier import verify_job_opportunity
from .services.intl_job_verifier import verify_international_job

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize SQLite database on startup
    init_db()
    yield

app = FastAPI(
    title="VERIFY API - Digital Safety & Fraud Prevention",
    description="Evidence-based risk verification API for phone numbers, URLs, messages, screenshots, and job opportunities.",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
def health_check():
    return {"status": "ok", "system": "VERIFY Digital Safety Engine", "version": "1.0.0"}

# Verification Endpoints
@app.post("/api/verify/phone", response_model=VerificationResult)
def verify_phone_endpoint(req: PhoneVerifyRequest):
    return verify_phone_number(req)

@app.post("/api/verify/url", response_model=VerificationResult)
def verify_url_endpoint(req: URLVerifyRequest):
    return verify_url_link(req)

@app.post("/api/verify/message", response_model=VerificationResult)
def verify_message_endpoint(req: MessageVerifyRequest):
    return verify_message_content(req)

@app.post("/api/verify/message-ocr", response_model=VerificationResult)
async def verify_message_ocr_endpoint(
    image: UploadFile = File(...),
    channel: str = Form("Screenshot"),
    sender_identifier: Optional[str] = Form(None),
    fallback_text: Optional[str] = Form(None)
):
    try:
        contents = await image.read()
        extracted_text = extract_text_from_image(contents)
        
        # If OCR did not produce text or tesseract wasn't available, use fallback or simulated extracted text
        final_text = extracted_text if extracted_text.strip() else (fallback_text or "")
        if not final_text.strip():
            final_text = f"Screenshot uploaded: {image.filename}. [Image received for visual analysis]."

        req = MessageVerifyRequest(
            message_text=final_text,
            sender_identifier=sender_identifier,
            channel=channel
        )
        result = verify_message_content(req)
        result.evidence_details["image_filename"] = image.filename
        result.evidence_details["ocr_extracted_text"] = final_text
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image processing error: {str(e)}")

@app.post("/api/verify/job", response_model=VerificationResult)
def verify_job_endpoint(req: JobVerifyRequest):
    return verify_job_opportunity(req)

@app.post("/api/verify/international-job", response_model=VerificationResult)
def verify_international_job_endpoint(req: IntlJobVerifyRequest):
    return verify_international_job(req)

# Community Reports & Directory Endpoints
@app.get("/api/reports", response_model=List[CommunityReportResponse])
def get_reports_endpoint(limit: int = 30):
    return get_community_reports(limit)

@app.post("/api/reports", response_model=CommunityReportResponse)
def submit_report_endpoint(report: CommunityReportCreate):
    return add_community_report(
        target_identifier=report.target_identifier,
        category=report.category,
        description=report.description,
        loss_amount=report.loss_amount or "R0",
        location=report.reporter_location or "South Africa"
    )

@app.get("/api/reports/search", response_model=List[CommunityReportResponse])
def search_reports_endpoint(q: str):
    return search_community_reports(q)

@app.get("/api/directory/verified-entities")
def get_verified_entities():
    return VERIFIED_DATA

@app.get("/api/directory/authorities")
def get_authorities_directory():
    return AUTHORITIES_DATA
