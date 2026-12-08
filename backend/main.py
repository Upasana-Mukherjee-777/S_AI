import os
import json
import math
import re
import uuid
from typing import Optional, List
from datetime import datetime, timezone
from fastapi import Cookie, FastAPI, HTTPException, Query, Response, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

try:
    from .models.schemes import (
        SchemeSummary,
        SchemeDetail,
        PagedSchemes,
        DatasetMeta,
        CitizenProfile,
        RecommendationResponse,
        AdminSession,
        AssistantChatRequest,
        AssistantChatResponse,
        SchemeReview,
        SchemeReviewCreate,
        SchemeReviewsResponse,
        SchemeUpdateItem,
        SchemeUpdatesResponse,
        SchemeCreateRequest,
        SchemeModerationUpdate,
    )
    from .lib.recommender import rank_schemes
    from .lib.assistant import generate_assistant_reply
except (ImportError, ValueError):
    from models.schemes import (
        SchemeSummary,
        SchemeDetail,
        PagedSchemes,
        DatasetMeta,
        CitizenProfile,
        RecommendationResponse,
        AdminSession,
        AssistantChatRequest,
        AssistantChatResponse,
        SchemeReview,
        SchemeReviewCreate,
        SchemeReviewsResponse,
        SchemeUpdateItem,
        SchemeUpdatesResponse,
        SchemeCreateRequest,
        SchemeModerationUpdate,
    )
    from lib.recommender import rank_schemes
    from lib.assistant import generate_assistant_reply

app = FastAPI(
    title="Sahayak AI Schemes API",
    description="Backend service for Indian welfare scheme discovery and explainable recommendation.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA_PATH = os.path.join(os.path.dirname(__file__), "data", "schemes.json")
REVIEWS_PATH = os.path.join(os.path.dirname(__file__), "data", "reviews.json")
UPDATES_PATH = os.path.join(os.path.dirname(__file__), "data", "updates.json")
schemes_cache: List[dict] = []
reviews_cache: List[dict] = []
updates_cache: List[dict] = []

def load_data():
    global schemes_cache
    if os.path.exists(DATA_PATH):
        try:
            with open(DATA_PATH, "r", encoding="utf-8") as f:
                schemes_cache = json.load(f)
        except Exception as e:
            print("Failed to load schemes.json:", e)
    if not schemes_cache:
        # Fallback initial sample schemes
        schemes_cache = [
            {
                "id": "pm-kisan",
                "slug": "pm-kisan-samman-nidhi",
                "name": "PM Kisan Samman Nidhi Yojana",
                "level": "Central",
                "state": "All",
                "application_mode": "Online",
                "tags": ["farmer", "financial assistance", "agriculture", "kisan"],
                "category": "agriculture",
                "description": "Financial benefit of Rs 6,000 per year in three equal installments to all landholding farmers families.",
                "benefits": "Rs 6,000 per annum paid directly to bank account in 3 installments of Rs 2,000 each.",
                "eligibility_general": "All landholding farmer families having cultivable land in their names.",
                "exclusions": "Institutional land holders, farmer families holding constitutional posts, retired or serving officers.",
                "documents_required": "Aadhaar, Land ownership papers, Bank account details.",
                "official_link": "https://pmkisan.gov.in/",
                "myscheme_url": "https://www.myscheme.gov.in/schemes/pm-kisan",
                "eligibility_criteria": "Cultivable land ownership registered in citizen's state land records.",
                "application_process": "Apply via official PM Kisan portal or common service centers (CSC).",
                "faqs": "Is Aadhaar mandatory? Yes."
            },
            {
                "id": "pm-matru-vandana",
                "slug": "pm-matru-vandana-yojana",
                "name": "Pradhan Mantri Matru Vandana Yojana",
                "level": "Central",
                "state": "All",
                "application_mode": "Online",
                "tags": ["women", "maternity", "health", "financial assistance"],
                "category": "women",
                "description": "Maternity benefit cash incentive provided to pregnant women and lactating mothers.",
                "benefits": "Cash incentive of Rs 5,000 directly to bank accounts in multiple installments.",
                "eligibility_general": "Pregnant women and lactating mothers for the first living child.",
                "exclusions": "Women in regular employment with Central/State Govts or PSUs.",
                "documents_required": "MCP card, Aadhaar, Bank passbook.",
                "official_link": "https://pmmvy.wcd.gov.in/",
                "myscheme_url": "https://www.myscheme.gov.in/schemes/pmmvy",
                "eligibility_criteria": "Age at least 19 years, first living child.",
                "application_process": "Register through nearest Anganwadi Centre or approved Health Facility.",
                "faqs": "How are funds disbursed? Directly via DBT."
            }
        ]

load_data()


def load_reviews_and_updates():
    global reviews_cache, updates_cache
    if os.path.exists(REVIEWS_PATH):
        try:
            with open(REVIEWS_PATH, "r", encoding="utf-8") as f:
                reviews_cache = json.load(f)
        except Exception:
            reviews_cache = []
    if not reviews_cache:
        reviews_cache = [
            {
                "id": "rev-seed-1",
                "scheme_slug": "ahst",
                "scheme_name": "\"Advance / High Skill Training\" Component of the \"Development of Industries\" Scheme",
                "author_name": "Karthik R.",
                "rating": 5,
                "helpful_tag": "Clear documents",
                "process_understandable": "yes",
                "application_outcome": "received_benefit",
                "comment": "Applied with residence certificate and ITI marksheet. Stipend details matched the portal.",
                "created_at": "2026-11-18T10:30:00+00:00",
            },
            {
                "id": "rev-seed-2",
                "scheme_slug": "pm-kisan-samman-nidhi",
                "scheme_name": "PM Kisan Samman Nidhi Yojana",
                "author_name": "Ramesh Kumar",
                "rating": 5,
                "helpful_tag": "Got approved",
                "process_understandable": "yes",
                "application_outcome": "received_benefit",
                "comment": "Visited CSC with land record and bank passbook; installment came directly to bank account.",
                "created_at": "2026-11-24T09:15:00+00:00",
            },
        ]

    if os.path.exists(UPDATES_PATH):
        try:
            with open(UPDATES_PATH, "r", encoding="utf-8") as f:
                updates_cache = json.load(f)
        except Exception:
            updates_cache = []
    if not updates_cache:
        now_iso = datetime.now(timezone.utc).isoformat()
        updates_cache = [
            {
                "slug": s.get("slug") or s.get("id", ""),
                "name": s.get("name", ""),
                "level": s.get("level", "Central"),
                "state": s.get("state", "All"),
                "category": s.get("category"),
                "change_type": "updated" if idx % 2 == 0 else "new",
                "summary": (s.get("benefits") or s.get("description") or "Scheme details refreshed in catalogue.")[:140],
                "updated_at": now_iso,
            }
            for idx, s in enumerate(schemes_cache[:6])
        ]


def _save_json(path: str, payload: list):
    try:
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as f:
            json.dump(payload, f, ensure_ascii=False, indent=2)
    except Exception:
        pass


load_reviews_and_updates()

def _is_public_scheme(s: dict) -> bool:
    return (s.get("verification_status") or "verified") != "pending_review"


def _public_schemes() -> List[dict]:
    return [s for s in schemes_cache if _is_public_scheme(s)]


def _check_review_moderation(comment: str) -> Optional[str]:
    if len(comment) < 5:
        return "Please write at least 5 characters in your review."
    if re.search(r"\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b", comment):
        return "Please do not include Aadhaar or 12-digit ID numbers in public reviews."
    if re.search(r"\b(?:\+91[\s-]?)?[6-9]\d{9}\b", comment):
        return "Please do not include phone numbers in public reviews."
    if len(re.findall(r"https?://", comment, flags=re.IGNORECASE)) > 0:
        return "External links are not allowed in citizen reviews."
    return None


@app.get("/api/meta", response_model=DatasetMeta)
def get_meta():
    pub = _public_schemes()
    total = len(pub)
    central = sum(1 for s in pub if s.get("level", "").lower().startswith("central") or s.get("state") in ["All", "", None])
    state_schemes = total - central
    states = sorted(list(set(s.get("state") for s in pub if s.get("state") and s.get("state") != "All")))
    categories = sorted(list(set(s.get("category") for s in pub if s.get("category"))))
    
    return DatasetMeta(
        total_schemes=total,
        central_schemes=central,
        state_schemes=state_schemes,
        states=states if states else ["All States & UTs"],
        categories=categories if categories else ["agriculture", "education", "health", "women", "welfare"],
        last_imported_at=datetime.now(timezone.utc).isoformat(),
        retrieval_date="2026-08-15",
        source_name="MyScheme portal snapshot (community dataset)",
        source_url="https://github.com/Aryan-Pardeshi/gov-myscheme-dataset",
        reference_portal="https://www.myscheme.gov.in/",
        dataset_license="Apache-2.0",
        disclaimer="Recommendations are preliminary text-based matches from a community snapshot of the MyScheme portal. Schemes, eligibility rules and benefits change frequently - always verify on the official scheme page before acting. A high ranking score does NOT mean you are eligible."
    )

@app.get("/api/schemes", response_model=PagedSchemes)
def list_schemes(
    q: Optional[str] = Query(None, description="Search query string"),
    level: Optional[str] = Query(None),
    state: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=100)
):
    filtered = _public_schemes()
    if level and level.strip():
        lvl = level.strip().lower()
        if lvl == "central":
            filtered = [s for s in filtered if s.get("level", "").lower().startswith("central") or s.get("state") in ["All", "", None]]
        elif lvl == "state":
            filtered = [s for s in filtered if not (s.get("level", "").lower().startswith("central") or s.get("state") in ["All", "", None])]
    if state and state.strip():
        st = state.strip().lower()
        filtered = [s for s in filtered if (s.get("state") or "").lower() == st]
    if category and category.strip():
        cat = category.strip().lower()
        filtered = [s for s in filtered if (s.get("category") or "").lower() == cat or any(t.lower() == cat for t in s.get("tags", []))]
    if q and q.strip():
        term = q.strip().lower()
        filtered = [
            s for s in filtered
            if term in s.get("name", "").lower()
            or term in s.get("description", "").lower()
            or term in s.get("category", "").lower()
            or any(term in t.lower() for t in s.get("tags", []))
        ]

    total = len(filtered)
    total_pages = max(1, math.ceil(total / page_size))
    start = (page - 1) * page_size
    items = [SchemeSummary(**s) for s in filtered[start : start + page_size]]

    return PagedSchemes(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )

@app.get("/api/schemes/{slug}", response_model=SchemeDetail)
def get_scheme_by_slug(slug: str):
    for s in _public_schemes():
        if s.get("slug") == slug or s.get("id") == slug:
            return SchemeDetail(**s)
    raise HTTPException(status_code=404, detail="Scheme not found")

@app.post("/api/recommendations", response_model=RecommendationResponse)
def get_recommendations(profile: CitizenProfile):
    summaries = [SchemeSummary(**s) for s in _public_schemes()]
    return rank_schemes(summaries, profile)


@app.post("/api/assistant/chat", response_model=AssistantChatResponse)
def assistant_chat(req: AssistantChatRequest):
    return generate_assistant_reply(req, _public_schemes())


@app.get("/api/reviews", response_model=SchemeReviewsResponse)
def get_reviews(scheme_slug: Optional[str] = Query(None)):
    items = (
        [r for r in reviews_cache if r.get("scheme_slug") == scheme_slug]
        if scheme_slug
        else list(reviews_cache)
    )
    items_sorted = sorted(items, key=lambda r: r.get("created_at", ""), reverse=True)
    avg = round(sum(r.get("rating", 5) for r in items_sorted) / len(items_sorted), 1) if items_sorted else 0.0
    return SchemeReviewsResponse(
        reviews=[SchemeReview(**r) for r in items_sorted[:30]],
        average_rating=avg,
        total_reviews=len(items_sorted),
    )


@app.post("/api/reviews", response_model=SchemeReview, status_code=201)
def create_review(payload: SchemeReviewCreate):
    comment = payload.comment.strip()
    mod_error = _check_review_moderation(comment)
    if mod_error:
        raise HTTPException(status_code=422, detail=mod_error)
    review = {
        "id": f"rev-{uuid.uuid4().hex[:8]}",
        "scheme_slug": payload.scheme_slug,
        "scheme_name": payload.scheme_name,
        "author_name": (payload.author_name or "Anonymous Citizen").strip() or "Anonymous Citizen",
        "rating": payload.rating,
        "helpful_tag": (payload.helpful_tag or "Helpful").strip(),
        "process_understandable": payload.process_understandable,
        "application_outcome": payload.application_outcome,
        "comment": comment[:800],
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    reviews_cache.insert(0, review)
    _save_json(REVIEWS_PATH, reviews_cache)
    return SchemeReview(**review)


@app.get("/api/updates", response_model=SchemeUpdatesResponse)
def get_scheme_updates(limit: int = Query(10, ge=1, le=50)):
    pub_slugs = {s.get("slug") for s in _public_schemes()}
    items = [
        u for u in sorted(updates_cache, key=lambda u: u.get("updated_at", ""), reverse=True)
        if u.get("slug") in pub_slugs
    ][:limit]
    last_updated = items[0].get("updated_at") if items else datetime.now(timezone.utc).isoformat()
    return SchemeUpdatesResponse(
        updates=[SchemeUpdateItem(**u) for u in items],
        total_schemes=len(pub_slugs),
        last_updated_at=last_updated,
    )


def _require_admin(session: Optional[str]) -> str:
    if session != "admin-token":
        raise HTTPException(status_code=401, detail="Admin authentication required")
    return os.getenv("ADMIN_USERNAME", "admin")


@app.get("/api/admin/dataset")
def admin_dataset_report(session: Optional[str] = Cookie(None)):
    _require_admin(session)
    total = len(schemes_cache)
    central = sum(1 for s in schemes_cache if s.get("level", "").lower().startswith("central") or s.get("state") in ["All", "", None])
    fields = [
        ("name", "scheme_name"),
        ("description", "details"),
        ("benefits", "benefits"),
        ("eligibility_general", "eligibility"),
        ("documents_required", "documents"),
        ("application_process", "application"),
        ("official_link", "official_link"),
    ]
    schema_cols = []
    for field, col in fields:
        missing = sum(1 for s in schemes_cache if not s.get(field))
        schema_cols.append({
            "column": col,
            "field": field,
            "present": True,
            "missing_count": missing,
            "missing_pct": round((missing / total) * 100, 1) if total else 0.0,
        })
    slugs = [s.get("slug") for s in schemes_cache]
    names = [s.get("name") for s in schemes_cache]
    return {
        "record_count": total,
        "levels": {"central": central, "state": total - central},
        "schema_columns": schema_cols,
        "duplicates": {
            "by_slug": max(0, len(slugs) - len(set(slugs))),
            "by_name": max(0, len(names) - len(set(names))),
        },
        "last_imported_at": datetime.now(timezone.utc).isoformat(),
        "retrieval_date": "2026-08-15",
        "source_name": "MyScheme portal snapshot (community dataset)",
        "source_url": "https://github.com/Aryan-Pardeshi/gov-myscheme-dataset",
        "bundled_file_available": os.path.exists(DATA_PATH),
    }


@app.get("/api/admin/schemes")
def admin_list_schemes(
    status_filter: Optional[str] = Query(None),
    session: Optional[str] = Cookie(None),
):
    _require_admin(session)
    items = schemes_cache
    if status_filter:
        items = [s for s in schemes_cache if (s.get("verification_status") or "verified") == status_filter]
    return {"items": [SchemeSummary(**s) for s in items[:50]], "total": len(items)}


@app.post("/api/admin/schemes", response_model=SchemeDetail, status_code=201)
def add_or_update_scheme(payload: SchemeCreateRequest, session: Optional[str] = Cookie(None)):
    _require_admin(session)
    slug = re.sub(r"[^a-z0-9]+", "-", payload.name.lower()).strip("-") or f"scheme-{uuid.uuid4().hex[:6]}"
    now_iso = datetime.now(timezone.utc).isoformat()
    existing_idx = next((i for i, s in enumerate(schemes_cache) if s.get("slug") == slug), None)
    status_val = "verified" if payload.publish else "pending_review"

    scheme_dict = {
        "id": schemes_cache[existing_idx]["id"] if existing_idx is not None else str(uuid.uuid4()),
        "slug": slug,
        "name": payload.name.strip(),
        "level": payload.level,
        "state": payload.state,
        "application_mode": payload.application_mode,
        "tags": payload.tags or ([payload.category] if payload.category else []),
        "category": payload.category,
        "description": payload.description,
        "benefits": payload.benefits,
        "eligibility_general": payload.eligibility_general,
        "exclusions": None,
        "documents_required": payload.documents_required,
        "official_link": payload.official_link or "https://www.myscheme.gov.in/",
        "myscheme_url": payload.official_link or f"https://www.myscheme.gov.in/schemes/{slug}",
        "eligibility_criteria": payload.eligibility_general,
        "application_process": payload.application_process,
        "faqs": None,
        "source_name": payload.source_name or "Official Government Portal",
        "last_verified_at": now_iso if payload.publish else None,
        "verification_status": status_val,
    }

    if existing_idx is not None:
        schemes_cache[existing_idx] = scheme_dict
        change_type = "updated"
    else:
        schemes_cache.insert(0, scheme_dict)
        change_type = "new"

    if payload.publish:
        updates_cache.insert(
            0,
            {
                "slug": slug,
                "name": scheme_dict["name"],
                "level": scheme_dict["level"],
                "state": scheme_dict["state"],
                "category": scheme_dict["category"],
                "change_type": change_type,
                "summary": (scheme_dict["benefits"] or scheme_dict["description"])[:140],
                "updated_at": now_iso,
                "source_name": scheme_dict["source_name"],
            },
        )
        _save_json(UPDATES_PATH, updates_cache[:100])
    return SchemeDetail(**scheme_dict)


@app.patch("/api/admin/schemes/{slug}", response_model=SchemeDetail)
def moderate_or_update_scheme(
    slug: str,
    payload: SchemeModerationUpdate,
    session: Optional[str] = Cookie(None),
):
    _require_admin(session)
    now_iso = datetime.now(timezone.utc).isoformat()
    target = next((s for s in schemes_cache if s.get("slug") == slug or s.get("id") == slug), None)
    if not target:
        raise HTTPException(status_code=404, detail="Scheme not found")

    if payload.benefits is not None:
        target["benefits"] = payload.benefits
    if payload.eligibility_general is not None:
        target["eligibility_general"] = payload.eligibility_general
        target["eligibility_criteria"] = payload.eligibility_general
    if payload.documents_required is not None:
        target["documents_required"] = payload.documents_required
    if payload.application_process is not None:
        target["application_process"] = payload.application_process
    if payload.official_link is not None:
        target["official_link"] = payload.official_link
    if payload.source_name is not None:
        target["source_name"] = payload.source_name
    if payload.verification_status is not None:
        target["verification_status"] = payload.verification_status
        if payload.verification_status == "verified":
            target["last_verified_at"] = now_iso

    if target.get("verification_status") in ("verified", "outdated"):
        updates_cache.insert(
            0,
            {
                "slug": target["slug"],
                "name": target["name"],
                "level": target.get("level", "Central"),
                "state": target.get("state", "All"),
                "category": target.get("category"),
                "change_type": "updated",
                "summary": (payload.note or target.get("benefits") or target.get("description") or "Scheme updated")[:140],
                "updated_at": now_iso,
                "source_name": target.get("source_name") or "Admin Verification",
            },
        )
        _save_json(UPDATES_PATH, updates_cache[:100])

    return SchemeDetail(**target)


@app.post("/api/admin/refresh-official")
def refresh_official_audit(session: Optional[str] = Cookie(None)):
    _require_admin(session)
    flagged = 0
    for s in schemes_cache:
        if not s.get("official_link") and not s.get("myscheme_url"):
            s["verification_status"] = "outdated"
            flagged += 1
    return {
        "ok": True,
        "total_checked": len(schemes_cache),
        "flagged_outdated": flagged,
        "checked_at": datetime.now(timezone.utc).isoformat(),
    }


# Admin Auth Endpoints
class LoginRequest(BaseModel):
    username: str
    password: str

@app.post("/api/admin/login", response_model=AdminSession)
def admin_login(creds: LoginRequest, response: Response):
    expected_user = os.getenv("ADMIN_USERNAME", "admin")
    expected_pass = os.getenv("ADMIN_PASSWORD", "admin123")
    if creds.username == expected_user and creds.password == expected_pass:
        response.set_cookie(key="session", value="admin-token", httponly=True, samesite="lax")
        return AdminSession(username=expected_user)
    raise HTTPException(status_code=401, detail="Invalid username or password")

@app.post("/api/admin/logout")
def admin_logout(response: Response):
    response.delete_cookie(key="session")
    return {"message": "Logged out"}

@app.get("/api/admin/me", response_model=AdminSession)
def admin_me(session: Optional[str] = Cookie(None)):
    username = _require_admin(session)
    return AdminSession(username=username)


# Serve built frontend assets when ../dist exists (single-origin production/local mode)
DIST_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "dist"))
ASSETS_DIR = os.path.join(DIST_DIR, "assets")
if os.path.isdir(ASSETS_DIR):
    app.mount("/assets", StaticFiles(directory=ASSETS_DIR), name="assets")


@app.get("/{full_path:path}", include_in_schema=False)
def serve_spa(full_path: str):
    if full_path.startswith("api/"):
        raise HTTPException(status_code=404, detail="API route not found")
    index_file = os.path.join(DIST_DIR, "index.html")
    if not os.path.isfile(index_file):
        raise HTTPException(status_code=404, detail="Frontend build not found")
    candidate = os.path.abspath(os.path.join(DIST_DIR, full_path))
    if full_path and os.path.commonpath([DIST_DIR, candidate]) == DIST_DIR and os.path.isfile(candidate):
        return FileResponse(candidate)
    return FileResponse(index_file)
