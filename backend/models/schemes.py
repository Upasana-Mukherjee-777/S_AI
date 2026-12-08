from typing import List, Optional
from pydantic import BaseModel, Field

class SchemeSummary(BaseModel):
    id: str
    slug: str
    name: str
    level: str  # "Central" or "State"
    state: str
    application_mode: Optional[str] = None
    tags: List[str] = Field(default_factory=list)
    category: Optional[str] = None
    description: Optional[str] = None
    benefits: Optional[str] = None
    eligibility_general: Optional[str] = None
    exclusions: Optional[str] = None
    documents_required: Optional[str] = None
    official_link: Optional[str] = None
    myscheme_url: Optional[str] = None
    source_name: Optional[str] = None
    last_verified_at: Optional[str] = None
    verification_status: Optional[str] = "verified"  # "verified" | "pending_review" | "outdated"

class SchemeDetail(SchemeSummary):
    eligibility_criteria: Optional[str] = None
    application_process: Optional[str] = None
    faqs: Optional[str] = None

class PagedSchemes(BaseModel):
    items: List[SchemeSummary]
    total: int
    page: int
    page_size: int
    total_pages: int

class DatasetMeta(BaseModel):
    total_schemes: int
    central_schemes: int
    state_schemes: int
    states: List[str]
    categories: List[str]
    last_imported_at: Optional[str] = None
    retrieval_date: Optional[str] = None
    source_name: str
    source_url: str
    reference_portal: str
    dataset_license: str
    disclaimer: str

class CitizenProfile(BaseModel):
    state: str
    age: int
    gender: Optional[str] = None
    education: Optional[str] = None
    occupation: Optional[str] = None
    income_range: Optional[str] = None
    residence: Optional[str] = None
    social_category: Optional[str] = None
    has_disability: bool = False
    disability_type: Optional[str] = None
    support_types: List[str] = Field(default_factory=list)

class ScoreComponent(BaseModel):
    component: str
    label: str
    weight: float
    score: float
    note: str

class RankedScheme(BaseModel):
    scheme: SchemeSummary
    score: int
    score_band: str  # "strong" | "moderate" | "low"
    components: List[ScoreComponent]
    why_matched: List[str]
    flags: List[str]
    matched_terms: List[str]

class RecommendationResponse(BaseModel):
    results: List[RankedScheme]
    total_schemes_searched: int
    excluded_other_state: int
    generated_at: str
    disclaimer: str

class AdminSession(BaseModel):
    username: str

class ImportReport(BaseModel):
    ok: bool
    message: str
    source_name: str
    total_imported: int


class AssistantMessage(BaseModel):
    role: str  # "user" | "assistant"
    content: str


class AssistantChatRequest(BaseModel):
    message: str
    history: List[AssistantMessage] = Field(default_factory=list)
    profile: Optional[CitizenProfile] = None
    scheme_slug: Optional[str] = None
    language: str = "en"


class AssistantSuggestedScheme(BaseModel):
    slug: str
    name: str
    level: str
    state: str
    category: Optional[str] = None
    score: Optional[int] = None
    reason: str
    benefits: Optional[str] = None
    official_link: Optional[str] = None


class AssistantChatResponse(BaseModel):
    reply: str
    suggested_schemes: List[AssistantSuggestedScheme] = Field(default_factory=list)
    extracted_profile: Optional[CitizenProfile] = None
    quick_replies: List[str] = Field(default_factory=list)
    mode: str = "smart-rag"


class SchemeReviewCreate(BaseModel):
    scheme_slug: str
    scheme_name: str
    author_name: str = "Anonymous Citizen"
    rating: int = Field(ge=1, le=5)
    helpful_tag: str = "Helpful"
    process_understandable: str = "yes"  # "yes" | "somewhat" | "no"
    application_outcome: str = "prefer_not_to_say"  # "received_benefit" | "applied_pending" | "not_applied" | "prefer_not_to_say"
    comment: str


class SchemeReview(SchemeReviewCreate):
    id: str
    created_at: str


class SchemeReviewsResponse(BaseModel):
    reviews: List[SchemeReview]
    average_rating: float
    total_reviews: int


class SchemeUpdateItem(BaseModel):
    slug: str
    name: str
    level: str
    state: str
    category: Optional[str] = None
    change_type: str = "updated"
    summary: str
    updated_at: str
    source_name: Optional[str] = None


class SchemeUpdatesResponse(BaseModel):
    updates: List[SchemeUpdateItem]
    total_schemes: int
    last_updated_at: str


class SchemeCreateRequest(BaseModel):
    name: str
    level: str = "Central Government"
    state: str = "All"
    category: Optional[str] = None
    description: str
    benefits: Optional[str] = None
    eligibility_general: Optional[str] = None
    documents_required: Optional[str] = None
    application_mode: Optional[str] = "Online"
    application_process: Optional[str] = None
    official_link: Optional[str] = None
    source_name: Optional[str] = "Official Government Portal"
    publish: bool = False
    tags: List[str] = Field(default_factory=list)


class SchemeModerationUpdate(BaseModel):
    verification_status: Optional[str] = None  # "verified" | "pending_review" | "outdated"
    benefits: Optional[str] = None
    eligibility_general: Optional[str] = None
    documents_required: Optional[str] = None
    application_process: Optional[str] = None
    official_link: Optional[str] = None
    source_name: Optional[str] = None
    note: Optional[str] = None


