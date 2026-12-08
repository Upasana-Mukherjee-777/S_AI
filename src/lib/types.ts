// Hand-written mirrors of the Pydantic models in backend/models/schemes.py —
// nothing infers across the HTTP boundary; keep the two in sync in the same edit.

export interface SchemeSummary {
  id: string;
  slug: string;
  name: string;
  level: string;
  state: string;
  application_mode: string | null;
  tags: string[];
  category: string | null;
  description: string | null;
  benefits: string | null;
  eligibility_general: string | null;
  exclusions: string | null;
  documents_required: string | null;
  official_link: string | null;
  myscheme_url: string | null;
  source_name?: string | null;
  last_verified_at?: string | null;
  verification_status?: "verified" | "pending_review" | "outdated" | string | null;
}

export interface SchemeDetail extends SchemeSummary {
  eligibility_criteria: string | null;
  application_process: string | null;
  faqs: string | null;
}

export interface PagedSchemes {
  items: SchemeSummary[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface DatasetMeta {
  total_schemes: number;
  central_schemes: number;
  state_schemes: number;
  states: string[];
  categories: string[];
  last_imported_at: string | null;
  retrieval_date: string | null;
  source_name: string;
  source_url: string;
  reference_portal: string;
  dataset_license: string;
  disclaimer: string;
}

export interface CitizenProfile {
  state: string;
  age: number;
  gender: string | null;
  education: string | null;
  occupation: string | null;
  income_range: string | null;
  residence: string | null;
  social_category: string | null;
  has_disability: boolean;
  disability_type: string | null;
  support_types: string[];
}

export type ScoreBand = "strong" | "moderate" | "low";

export interface ScoreComponent {
  component: string;
  label: string;
  weight: number;
  score: number;
  note: string;
}

export interface RankedScheme {
  scheme: SchemeSummary;
  score: number;
  score_band: ScoreBand;
  components: ScoreComponent[];
  why_matched: string[];
  flags: string[];
  matched_terms: string[];
}

export interface RecommendationResponse {
  results: RankedScheme[];
  total_schemes_searched: number;
  excluded_other_state: number;
  generated_at: string;
  disclaimer: string;
}

export interface AdminSession {
  username: string;
}

export interface ImportReport {
  ok: boolean;
  message: string;
  source_name: string;
  rows_read: number;
  rows_imported: number;
  duplicates_removed: number;
  invalid_rows_removed: number;
  schema_ok: boolean;
  missing_columns: string[];
  extra_columns: string[];
  missing_values: Record<string, number>;
  imported_at: string | null;
}

export interface SchemaColumnReport {
  column: string;
  field: string;
  present: boolean;
  missing_count: number;
  missing_pct: number;
}

export interface DatasetReport {
  record_count: number;
  levels: Record<string, number>;
  schema_columns: SchemaColumnReport[];
  duplicates: Record<string, number>;
  last_imported_at: string | null;
  retrieval_date: string | null;
  source_name: string;
  source_url: string;
  bundled_file_available: boolean;
}

export interface AssistantMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AssistantChatRequest {
  message: string;
  history: AssistantMessage[];
  profile: CitizenProfile | null;
  scheme_slug?: string | null;
  language?: string;
}

export interface AssistantSuggestedScheme {
  slug: string;
  name: string;
  level: string;
  state: string;
  category: string | null;
  score: number | null;
  reason: string;
  benefits: string | null;
  official_link: string | null;
}

export interface AssistantChatResponse {
  reply: string;
  suggested_schemes: AssistantSuggestedScheme[];
  extracted_profile: CitizenProfile | null;
  quick_replies: string[];
  mode: string;
}

export interface SchemeReview {
  id: string;
  scheme_slug: string;
  scheme_name: string;
  author_name: string;
  rating: number;
  helpful_tag: string;
  process_understandable?: "yes" | "somewhat" | "no" | string;
  application_outcome?: "received_benefit" | "applied_pending" | "not_applied" | "prefer_not_to_say" | string;
  comment: string;
  created_at: string;
}

export interface SchemeReviewsResponse {
  reviews: SchemeReview[];
  average_rating: number;
  total_reviews: number;
}

export interface SchemeUpdateItem {
  slug: string;
  name: string;
  level: string;
  state: string;
  category: string | null;
  change_type: "new" | "updated";
  summary: string;
  updated_at: string;
  source_name?: string | null;
}

export interface SchemeUpdatesResponse {
  updates: SchemeUpdateItem[];
  total_schemes: number;
  last_updated_at: string;
}


