import os
import json
import sqlite3
from datetime import datetime
from typing import List, Dict, Any, Optional

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
DB_PATH = os.path.join(DATA_DIR, "verify.db")

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def load_json_data(filename: str) -> Dict[str, Any]:
    file_path = os.path.join(DATA_DIR, filename)
    if os.path.exists(file_path):
        with open(file_path, "r", encoding="utf-8") as f:
            return json.load(f)
    return {}

VERIFIED_DATA = load_json_data("verified_entities.json")
SCAM_DATA = load_json_data("scam_indicators.json")
AUTHORITIES_DATA = load_json_data("authorities.json")

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Community Reports table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS community_reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        target_identifier TEXT NOT NULL,
        category TEXT NOT NULL,
        description TEXT NOT NULL,
        loss_amount TEXT DEFAULT 'R0',
        reporter_location TEXT DEFAULT 'South Africa',
        created_at TEXT NOT NULL,
        upvotes INTEGER DEFAULT 1
    );
    """)

    # Seed some realistic initial community reports for South Africa if empty
    cursor.execute("SELECT COUNT(*) FROM community_reports")
    count = cursor.fetchone()[0]
    if count == 0:
        sample_reports = [
            ("+27835559012", "Phone", "Claimed to be Capitec fraud department telling me my account was hacked and asking to approve an OTP.", "R0", "Johannesburg, GP", "2026-08-20 14:32:00", 24),
            ("https://capitec-secure-relogin.top/auth", "URL", "Phishing link sent via SMS asking to verify identity to avoid account lock.", "R15,000", "Cape Town, WC", "2026-08-21 09:15:00", 41),
            ("+27712398450", "Job", "Advertised admin clerk job in Durban on Facebook, asked for R450 uniform fee via PEP Paxi before interview.", "R450", "Durban, KZN", "2026-08-22 16:45:00", 38),
            ("Global Talent Placements (Cambodia)", "Human Trafficking", "Offered R45,000/month for customer service in Thailand/Cambodia on tourist visa. Demanded passport upfront.", "R0", "Pretoria, GP", "2026-08-23 11:20:00", 87),
            ("https://eskom-recruitment-forms2026.online", "URL", "Fake Eskom technician portal asking for R250 medical booking voucher fee.", "R250", "Witbank, MP", "2026-08-24 08:10:00", 19)
        ]
        cursor.executemany("""
            INSERT INTO community_reports (target_identifier, category, description, loss_amount, reporter_location, created_at, upvotes)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, sample_reports)
        conn.commit()

    conn.close()

def get_community_reports(limit: int = 30) -> List[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM community_reports ORDER BY id DESC LIMIT ?", (limit,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

def search_community_reports(query: str) -> List[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT * FROM community_reports 
        WHERE target_identifier LIKE ? OR description LIKE ?
        ORDER BY id DESC LIMIT 10
    """, (f"%{query}%", f"%{query}%"))
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

def add_community_report(target_identifier: str, category: str, description: str, loss_amount: str = "R0", location: str = "South Africa") -> Dict[str, Any]:
    conn = get_db_connection()
    cursor = conn.cursor()
    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    cursor.execute("""
        INSERT INTO community_reports (target_identifier, category, description, loss_amount, reporter_location, created_at, upvotes)
        VALUES (?, ?, ?, ?, ?, ?, 1)
    """, (target_identifier, category, description, loss_amount, location, now))
    report_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return {
        "id": report_id,
        "target_identifier": target_identifier,
        "category": category,
        "description": description,
        "loss_amount": loss_amount,
        "reporter_location": location,
        "created_at": now,
        "upvotes": 1
    }

def find_verified_entity(name_query: str) -> Optional[Dict[str, Any]]:
    """Search for verified entity (banks, government, telecoms) by name"""
    name_clean = name_query.lower().strip()
    all_entities = []
    for cat in ["banks", "government_entities", "telecoms"]:
        all_entities.extend(VERIFIED_DATA.get(cat, []))
    
    for entity in all_entities:
        if name_clean in entity.get("name", "").lower():
            return entity
        # Also check official domains
        for domain in entity.get("official_domains", []):
            if domain in name_clean:
                return entity
    return None
