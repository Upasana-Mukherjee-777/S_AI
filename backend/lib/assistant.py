"""Sahayak AI conversational welfare scheme assistant.

Provides:
1. Natural-language citizen profile extraction (state, age, gender, occupation,
   income bracket, residence, social category, disability, and support needs).
2. Scheme-grounded retrieval & Q&A over the loaded MyScheme catalogue (RAG).
3. Optional LLM synthesis via GEMINI_API_KEY or OPENAI_API_KEY when configured,
   with zero-dependency deterministic fallback so it always works offline.
"""

from __future__ import annotations

import json
import os
import re
import urllib.error
import urllib.request
from typing import Dict, List, Optional, Tuple

try:
    from ..models.schemes import (
        AssistantChatRequest,
        AssistantChatResponse,
        AssistantSuggestedScheme,
        CitizenProfile,
        SchemeSummary,
    )
    from .recommender import KEYWORD_MAP, rank_schemes
except (ImportError, ValueError):
    from models.schemes import (
        AssistantChatRequest,
        AssistantChatResponse,
        AssistantSuggestedScheme,
        CitizenProfile,
        SchemeSummary,
    )
    from lib.recommender import KEYWORD_MAP, rank_schemes


STATE_ALIASES: Dict[str, str] = {
    "andhra pradesh": "Andhra Pradesh",
    "ap": "Andhra Pradesh",
    "arunachal pradesh": "Arunachal Pradesh",
    "assam": "Assam",
    "bihar": "Bihar",
    "बिहार": "Bihar",
    "বিহার": "Bihar",
    "chhattisgarh": "Chhattisgarh",
    "cg": "Chhattisgarh",
    "goa": "Goa",
    "gujarat": "Gujarat",
    "haryana": "Haryana",
    "himachal pradesh": "Himachal Pradesh",
    "hp": "Himachal Pradesh",
    "jharkhand": "Jharkhand",
    "झारखंड": "Jharkhand",
    "ঝাড়খণ্ড": "Jharkhand",
    "ঝাড়খণ্ড": "Jharkhand",
    "karnataka": "Karnataka",
    "kerala": "Kerala",
    "madhya pradesh": "Madhya Pradesh",
    "mp": "Madhya Pradesh",
    "maharashtra": "Maharashtra",
    "manipur": "Manipur",
    "meghalaya": "Meghalaya",
    "mizoram": "Mizoram",
    "nagaland": "Nagaland",
    "odisha": "Odisha",
    "orissa": "Odisha",
    "punjab": "Punjab",
    "rajasthan": "Rajasthan",
    "sikkim": "Sikkim",
    "tamil nadu": "Tamil Nadu",
    "tn": "Tamil Nadu",
    "telangana": "Telangana",
    "tripura": "Tripura",
    "uttar pradesh": "Uttar Pradesh",
    "up": "Uttar Pradesh",
    "uttarakhand": "Uttarakhand",
    "west bengal": "West Bengal",
    "bengal": "West Bengal",
    "wb": "West Bengal",
    "पश्चिम बंगाल": "West Bengal",
    "পশ্চিমবঙ্গ": "West Bengal",
    "বাংলা": "West Bengal",
    "delhi": "Delhi",
    "new delhi": "Delhi",
    "jammu and kashmir": "Jammu and Kashmir",
    "jammu & kashmir": "Jammu and Kashmir",
    "ladakh": "Ladakh",
    "puducherry": "Puducherry",
    "pondicherry": "Puducherry",
    "chandigarh": "Chandigarh",
}

OCCUPATION_PATTERNS: List[Tuple[str, List[str]]] = [
    ("Student", ["student", "college", "university", "studying", "school", "class 10", "class 12", "undergraduate", "postgraduate"]),
    ("Farmer", ["farmer", "kisan", "krishi", "farming", "cultivator", "agriculture"]),
    ("Agricultural Labourer", ["agricultural labourer", "farm worker", "farm labourer"]),
    ("Daily Wage / Unorganised Worker", ["daily wage", "unorganised", "unorganized", "labourer", "laborer", "mazdoor", "construction worker"]),
    ("Unemployed", ["unemployed", "jobless", "looking for job", "seeking job", "no job"]),
    ("Self-Employed / Small Business", ["self-employed", "self employed", "small business", "entrepreneur", "startup", "msme", "shopkeeper", "business"]),
    ("Artisan / Weaver / Handicraft Worker", ["artisan", "weaver", "handicraft", "craftsman", "vishwakarma", "potter", "carpenter"]),
    ("Fisherfolk", ["fisherman", "fisherfolk", "fishing", "fisheries"]),
    ("Street Vendor / Small Trader", ["street vendor", "vendor", "hawker", "svanidhi", "trader"]),
    ("Senior Citizen / Retired", ["retired", "senior citizen", "elderly", "pensioner"]),
    ("Homemaker", ["homemaker", "housewife"]),
    ("Health Worker / ASHA / Anganwadi", ["asha", "anganwadi", "health worker"]),
]

SUPPORT_SYNONYMS: Dict[str, List[str]] = {
    "Education & Scholarships": ["scholarship", "education", "study", "tuition", "college", "school", "student", "fellowship", "hostel"],
    "Livelihood & Employment": ["job", "employment", "livelihood", "wage", "career", "placement", "unemployed", "work"],
    "Agriculture & Farmers": ["farmer", "farm", "crop", "agriculture", "kisan", "krishi", "irrigation", "seed", "fertilizer", "tractor", "dairy"],
    "Healthcare & Insurance": ["health", "medical", "hospital", "insurance", "ayushman", "treatment", "medicine", "doctor", "maternity"],
    "Housing": ["house", "housing", "home", "awas", "shelter", "rent", "construction"],
    "Pension & Social Security": ["pension", "retirement", "widow", "social security", "old age"],
    "Entrepreneurship & Business Loans": ["loan", "business", "startup", "entrepreneur", "msme", "mudra", "credit", "enterprise"],
    "Skill Development & Training": ["skill", "training", "vocational", "iti", "apprentice", "course", "upskilling"],
    "Financial Assistance & Compensation": ["financial", "assistance", "money", "cash", "subsidy", "grant", "allowance", "relief"],
    "Women & Child Welfare": ["woman", "women", "girl", "child", "mother", "maternity", "pregnant", "daughter", "mahila", "beti"],
    "Food & Nutrition": ["food", "ration", "nutrition", "grain", "meal", "poshan"],
    "Water, Sanitation & Electricity": ["water", "sanitation", "toilet", "electricity", "solar", "gas", "ujjwala", "jal"],
    "Disability Welfare & Rehabilitation": ["disability", "disabled", "divyang", "handicap", "wheelchair", "blind", "deaf"],
    "Senior Citizen Care": ["senior", "elderly", "aged", "old age", "60+", "vridha"],
    "Sports & Culture": ["sports", "athlete", "culture", "art", "artist"],
    "Marriage & Family Support": ["marriage", "wedding", "vivah", "kalyanam"],
}

HINGLISH_MAP: Dict[str, str] = {
    "ছাত্র": "student scholarship",
    "ছাত্রী": "student female scholarship",
    "শিক্ষা": "education scholarship",
    "বৃত্তি": "scholarship",
    "স্কলারশিপ": "scholarship",
    "পড়াশোনা": "education",
    "কৃষক": "farmer agriculture",
    "চাষি": "farmer agriculture",
    "চাষ": "agriculture crop",
    "ফসল": "crop",
    "স্বাস্থ্য": "health medical",
    "চিকিৎসা": "medical hospital",
    "বিমা": "insurance",
    "মহিলা": "women",
    "পেনশন": "pension",
    "বৃদ্ধ": "senior citizen pension",
    "বাড়ি": "housing",
    "ঘর": "housing",
    "ব্যবসা": "business loan",
    "ঋণ": "loan",
    "প্রতিবন্ধী": "disability",
    "রেশন": "ration food",
    "छात्र": "student scholarship",
    "छात्रा": "student female scholarship",
    "छात्रवृत्ति": "scholarship",
    "पढ़ाई": "education",
    "किसान": "farmer agriculture",
    "खेती": "agriculture crop",
    "स्वास्थ्य": "health medical",
    "इलाज": "medical treatment",
    "बीमा": "insurance",
    "महिला": "women",
    "पेंशन": "pension",
    "बुजुर्ग": "senior citizen",
    "घर": "housing",
    "आवास": "housing",
    "व्यवसाय": "business",
    "ऋण": "loan",
    "रोजगार": "employment",
    "दिव्यांग": "disability",
    "kisan": "farmer",
    "krishi": "agriculture",
    "chhatravritti": "scholarship",
    "padhai": "education",
    "vidyarthi": "student",
    "mahila": "women",
    "beti": "girl",
    "swasthya": "health",
    "ilaj": "medical",
    "bima": "insurance",
    "ghar": "housing",
    "awas": "housing",
    "makan": "housing",
    "vriddha": "senior citizen",
    "buzurg": "senior citizen",
    "rozgar": "employment",
    "naukri": "job",
    "vyapar": "business",
    "karz": "loan",
    "divyang": "disability",
}

LANG_NAMES: Dict[str, str] = {
    "en": "English",
    "hi": "Hindi (simple Devanagari Hindi)",
    "bn": "Bengali (simple Bangla)",
    "ta": "Tamil (simple Tamil)",
    "mr": "Marathi (simple Marathi)",
    "te": "Telugu (simple Telugu)",
}

LANG_HEADERS: Dict[str, Dict[str, str]] = {
    "hi": {
        "greeting": "नमस्ते! मैं **सहायक AI** हूँ। अपने बारे में बताएं (राज्य, उम्र, काम, और किस मदद की ज़रूरत है) या किसी योजना के दस्तावेज़ व पात्रता पूछें।",
        "elig": "पात्रता",
        "benefits": "लाभ",
        "docs": "ज़रूरी दस्तावेज़",
        "apply": "आवेदन कैसे करें",
        "matches": "आपकी जानकारी के अनुसार ये प्रमुख योजनाएँ मिली हैं:",
        "note": "_नोट: आवेदन से पहले आधिकारिक सरकारी पोर्टल पर नियम ज़रूर जांचें।_",
    },
    "bn": {
        "greeting": "নমস্কার! আমি **সহায়ক AI**। আপনার রাজ্য, বয়স, পেশা এবং কী ধরনের সাহায্য প্রয়োজন তা লিখুন বা বলুন — আমি উপযুক্ত সরকারি প্রকল্প খুঁজে দেব।",
        "elig": "যোগ্যতা",
        "benefits": "সুবিধা",
        "docs": "প্রয়োজনীয় নথিপত্র",
        "apply": "আবেদনের নিয়ম",
        "matches": "আপনার তথ্যের ভিত্তিতে সেরা সরকারি প্রকল্পগুলো:",
        "note": "_দ্রষ্টব্য: আবেদনের আগে অফিসিয়াল পোর্টালে নিয়মাবলী যাচাই করুন।_",
    },
    "ta": {
        "greeting": "வணக்கம்! நான் **சகாயக் AI**. உங்கள் மாநிலம், வயது, தொழில் மற்றும் தேவையான உதவியை சொல்லுங்கள் — பொருத்தமான அரசு திட்டங்களைக் காட்டுகிறேன்.",
        "elig": "தகுதி",
        "benefits": "நன்மைகள்",
        "docs": "தேவையான ஆவணங்கள்",
        "apply": "விண்ணப்பிக்கும் முறை",
        "matches": "உங்கள் விவரங்களுக்கு பொருத்தமான முக்கிய திட்டங்கள்:",
        "note": "_குறிப்பு: விண்ணப்பிக்கும் முன் அரசு இணையதளத்தில் விவரங்களை உறுதிசெய்யவும்._",
    },
    "mr": {
        "greeting": "नमस्कार! मी **सहायक AI** आहे. तुमचे राज्य, वय, काम आणि कोणती मदत हवी आहे ते सांगा — मी योग्य सरकारी योजना शोधून देतो.",
        "elig": "पात्रता",
        "benefits": "फायदे",
        "docs": "आवश्यक कागदपत्रे",
        "apply": "अर्ज कसा करावा",
        "matches": "तुमच्या माहितीनुसार प्रमुख सरकारी योजना:",
        "note": "_टीप: अर्ज करण्यापूर्वी अधिकृत पोर्टलवर नियम तपासा._",
    },
    "te": {
        "greeting": "నమస్కారం! నేను **సహాయక్ AI**. మీ రాష్ట్రం, వయస్సు, వృత్తి మరియు అవసరమైన సహాయం చెప్పండి — తగిన ప్రభుత్వ పథకాలను చూపిస్తాను.",
        "elig": "అర్హత",
        "benefits": "ప్రయోజనాలు",
        "docs": "అవసరమైన పత్రాలు",
        "apply": "దరఖాస్తు విధానం",
        "matches": "మీ వివరాలకు సరిపోయే ముఖ్య పథకాలు:",
        "note": "_గమనిక: దరఖాస్తు చేసే ముందు అధికారిక పోర్టల్‌లో వివరాలు సరిచూసుకోండి._",
    },
}

STOP_WORDS = {
    "i", "am", "a", "an", "the", "is", "are", "was", "were", "be", "been", "to", "of", "in",
    "for", "on", "with", "at", "by", "from", "as", "into", "about", "like", "or", "and", "but",
    "can", "could", "would", "should", "will", "do", "does", "did", "have", "has", "had", "my",
    "me", "we", "our", "you", "your", "what", "which", "who", "how", "when", "where", "why",
    "any", "some", "tell", "find", "show", "give", "need", "want", "looking", "scheme", "schemes",
    "government", "welfare", "please", "help", "eligible", "eligibility", "apply", "documents",
    "required", "benefits", "details", "there", "that", "this", "it", "im", "i'm", "years", "year",
    "old", "live", "living",
}


def _match_word(text: str, term: str) -> bool:
    if any(ord(ch) > 127 for ch in term):
        return term.lower() in text.lower()
    return bool(re.search(r"\b" + re.escape(term.lower()) + r"\b", text.lower()))


def extract_profile_from_text(
    message: str,
    existing: Optional[CitizenProfile] = None,
) -> Tuple[Optional[CitizenProfile], bool]:
    """Extract citizen demographic attributes from natural language.

    Returns (profile_or_none, updated_flag).
    """
    text = message.strip()
    lower = text.lower()
    detected_any = False

    state = existing.state if existing else None
    for alias, canonical in STATE_ALIASES.items():
        if _match_word(lower, alias):
            state = canonical
            detected_any = True
            break

    age = existing.age if existing else None
    age_patterns = [
        r"\b(?:age|aged)\s*(?:is|:)?\s*(\d{1,2})\b",
        r"\b(\d{1,2})[\s-]*(?:years?|yrs?|yo)(?:[\s-]*old)?\b",
        r"\bi\s*am\s*(\d{1,2})\b",
        r"\bi'm\s*(\d{1,2})\b",
    ]
    for pat in age_patterns:
        m = re.search(pat, lower)
        if m:
            val = int(m.group(1))
            if 1 <= val <= 110:
                age = val
                detected_any = True
                break

    gender = existing.gender if existing else None
    if any(_match_word(lower, w) for w in ["female", "woman", "women", "girl", "mother", "widow", "daughter", "sister", "mahila"]):
        gender = "Female"
        detected_any = True
    elif any(_match_word(lower, w) for w in ["male", "man", "men", "boy", "father", "son"]):
        gender = "Male"
        detected_any = True

    occupation = existing.occupation if existing else None
    for occ_label, keywords in OCCUPATION_PATTERNS:
        if any(_match_word(lower, kw) for kw in keywords):
            occupation = occ_label
            detected_any = True
            break

    residence = existing.residence if existing else None
    if any(_match_word(lower, w) for w in ["rural", "village", "gramin", "panchayat"]):
        residence = "Rural"
        detected_any = True
    elif any(_match_word(lower, w) for w in ["urban", "city", "town", "metro", "municipal"]):
        residence = "Urban"
        detected_any = True

    social_category = existing.social_category if existing else None
    for cat in ["SC", "ST", "OBC", "EBC", "Minority"]:
        if _match_word(lower, cat.lower()):
            social_category = cat
            detected_any = True
            break

    has_disability = existing.has_disability if existing else False
    if any(_match_word(lower, w) for w in ["disability", "disabled", "divyang", "handicap", "wheelchair", "impairment"]):
        has_disability = True
        detected_any = True

    income_range = existing.income_range if existing else None
    if any(_match_word(lower, w) for w in ["bpl", "below poverty", "poor", "below 50000", "below 50,000"]):
        income_range = "Below Rs. 50,000"
        detected_any = True
    elif re.search(r"(?:below|under|less than)\s*(?:rs\.?|inr)?\s*1\s*(?:lakh|lac)", lower):
        income_range = "Rs. 50,000 - 1,00,000"
        detected_any = True
    elif re.search(r"(?:below|under|less than)\s*(?:rs\.?|inr)?\s*(?:2|2\.5)\s*(?:lakh|lac)", lower):
        income_range = "Rs. 1,00,000 - 2,50,000"
        detected_any = True
    elif re.search(r"(?:below|under|less than)\s*(?:rs\.?|inr)?\s*5\s*(?:lakh|lac)", lower):
        income_range = "Rs. 2,50,000 - 5,00,000"
        detected_any = True

    support_types = list(existing.support_types) if existing else []
    for label, keywords in SUPPORT_SYNONYMS.items():
        if any(_match_word(lower, kw) for kw in keywords):
            if label not in support_types:
                support_types.append(label)
            detected_any = True

    if not detected_any and existing is None:
        return None, False

    if not detected_any and existing is not None:
        return existing, False

    profile = CitizenProfile(
        state=state or "All",
        age=age if age is not None else (62 if occupation == "Senior Citizen / Retired" else (20 if occupation == "Student" else 30)),
        gender=gender,
        education=existing.education if existing else None,
        occupation=occupation,
        income_range=income_range,
        residence=residence,
        social_category=social_category,
        has_disability=has_disability,
        disability_type=existing.disability_type if existing else None,
        support_types=support_types,
    )
    return profile, True


def _find_scheme_by_slug_or_mention(schemes: List[dict], slug: Optional[str], message: str) -> Optional[dict]:
    if slug:
        for s in schemes:
            if s.get("slug") == slug or s.get("id") == slug:
                return s

    lower = message.lower()
    # Check exact/strong name or slug substring match for scheme-specific queries
    best: Optional[Tuple[int, dict]] = None
    for s in schemes:
        name = (s.get("name") or "").lower()
        s_slug = (s.get("slug") or "").lower().replace("-", " ")
        if len(name) > 8 and name in lower:
            return s
        if len(s_slug) > 5 and s_slug in lower:
            score = len(s_slug)
            if not best or score > best[0]:
                best = (score, s)
    return best[1] if best else None


def _search_schemes_by_query(
    schemes: List[dict],
    query: str,
    profile: Optional[CitizenProfile],
    limit: int = 4,
) -> List[AssistantSuggestedScheme]:
    tokens = [
        t for t in re.findall(r"[a-z0-9]+", query.lower())
        if len(t) > 2 and t not in STOP_WORDS
    ]

    # Expand tokens from support_types when profile exists
    expanded_terms = set(tokens)
    if profile:
        for st in profile.support_types:
            expanded_terms.update(KEYWORD_MAP.get(st.lower(), [st.lower()]))
        if profile.occupation:
            expanded_terms.update(re.findall(r"[a-z0-9]+", profile.occupation.lower()))

    # If profile has state or needs, blend recommender score with text relevance
    scored: List[Tuple[float, dict, str]] = []
    summaries = [SchemeSummary(**s) for s in schemes]

    if profile and profile.state and profile.state != "All":
        rec = rank_schemes(summaries, profile)
        rec_by_slug = {r.scheme.slug: r for r in rec.results}
    else:
        rec_by_slug = {}

    for s in schemes:
        state_val = (s.get("state") or "").strip()
        level_val = (s.get("level") or "").lower()
        is_central = level_val.startswith("central") or state_val in ("", "All")
        if profile and profile.state and profile.state != "All":
            if not is_central and state_val.lower() != profile.state.lower():
                continue

        name = (s.get("name") or "").lower()
        tags = " ".join(s.get("tags") or []).lower()
        cat = (s.get("category") or "").lower()
        desc = (s.get("description") or "").lower()
        benefits = (s.get("benefits") or "").lower()
        elig = (s.get("eligibility_general") or "").lower()

        text_score = 0.0
        matched_hits: List[str] = []
        for tok in expanded_terms:
            if tok in name:
                text_score += 8
                matched_hits.append(tok)
            elif tok in tags or tok in cat:
                text_score += 5
                matched_hits.append(tok)
            elif tok in desc or tok in benefits or tok in elig:
                text_score += 2
                matched_hits.append(tok)

        rec_item = rec_by_slug.get(s.get("slug", ""))
        rec_score = rec_item.score if rec_item else 0

        if text_score <= 0 and rec_score < 50:
            continue

        combined = text_score * 3 + rec_score
        if rec_item and rec_item.why_matched:
            reason = rec_item.why_matched[0]
        elif matched_hits:
            uniq_hits = list(dict.fromkeys(matched_hits))[:4]
            reason = f"Matches keywords: {', '.join(uniq_hits)}."
        else:
            reason = "Relevant welfare scheme for your query."

        display_score = rec_item.score if rec_item else min(95, max(45, int(40 + text_score * 2)))
        scored.append((combined, s, reason, display_score))  # type: ignore[arg-type]

    scored.sort(key=lambda item: item[0], reverse=True)
    suggestions: List[AssistantSuggestedScheme] = []
    for item in scored[:limit]:
        _, s, reason, display_score = item  # type: ignore[misc]
        suggestions.append(
            AssistantSuggestedScheme(
                slug=s.get("slug") or s.get("id", ""),
                name=s.get("name", "Unnamed Scheme"),
                level=s.get("level", "Central"),
                state=s.get("state", "All"),
                category=s.get("category"),
                score=display_score,
                reason=reason,
                benefits=(s.get("benefits") or s.get("description") or "")[:220] or None,
                official_link=s.get("official_link") or s.get("myscheme_url"),
            )
        )
    return suggestions


def _normalize_hinglish(text: str) -> str:
    words = text
    for src, dst in HINGLISH_MAP.items():
        if any(ord(ch) > 127 for ch in src):
            if src in words:
                words = f"{words} {dst}"
        else:
            words = re.sub(r"\b" + re.escape(src) + r"\b", f"{src} {dst}", words, flags=re.IGNORECASE)
    return words


def _format_scheme_qa(scheme: dict, message: str, lang: str = "en") -> Tuple[str, List[str]]:
    lower = message.lower()
    name = scheme.get("name", "this scheme")
    state_label = "Central Government (All India)" if (scheme.get("level", "").lower().startswith("central") or scheme.get("state") == "All") else scheme.get("state", "State")
    lh = LANG_HEADERS.get(lang, {})
    elig_lbl = lh.get("elig", "Eligibility")
    ben_lbl = lh.get("benefits", "Benefits")
    docs_lbl = lh.get("docs", "Documents typically required")
    apply_lbl = lh.get("apply", "How to apply")
    note_txt = lh.get("note", "_Note: Always verify final eligibility and rules on the official portal before applying._")

    wants_docs = any(w in lower for w in ["document", "documents", "paper", "certificate", "proof", "required", "kagaz", "dastavez"])
    wants_elig = any(w in lower for w in ["eligib", "qualify", "criteria", "who can", "can i", "age", "income", "patra"])
    wants_apply = any(w in lower for w in ["apply", "application", "register", "process", "how to", "link", "portal", "avedan"])
    wants_benefits = any(w in lower for w in ["benefit", "amount", "money", "how much", "stipend", "pension", "subsidy", "labh"])
    wants_exclusions = any(w in lower for w in ["exclus", "not eligible", "ineligible"])

    parts: List[str] = [f"**{name}** ({state_label})"]

    if wants_elig or not (wants_docs or wants_apply or wants_benefits or wants_exclusions):
        elig = scheme.get("eligibility_criteria") or scheme.get("eligibility_general")
        if elig:
            parts.append(f"**{elig_lbl}:** {elig[:500]}")

    if wants_benefits or not (wants_docs or wants_apply or wants_elig or wants_exclusions):
        benefits = scheme.get("benefits") or scheme.get("description")
        if benefits:
            parts.append(f"**{ben_lbl}:** {benefits[:450]}")

    if wants_docs:
        docs = scheme.get("documents_required")
        parts.append(f"**{docs_lbl}:** {docs[:450]}" if docs else f"**{docs_lbl}:** Not listed in the snapshot — check the official portal before applying.")

    if wants_apply:
        proc = scheme.get("application_process")
        mode = scheme.get("application_mode")
        link = scheme.get("official_link") or scheme.get("myscheme_url")
        apply_text = proc[:450] if proc else f"Application mode: {mode or 'Check official portal'}."
        if link:
            apply_text += f"\nOfficial link: {link}"
        parts.append(f"**{apply_lbl}:** {apply_text}")

    if wants_exclusions:
        excl = scheme.get("exclusions")
        parts.append(f"**Exclusions:** {excl[:400]}" if excl else "**Exclusions:** None explicitly listed in the snapshot; verify on the official page.")

    parts.append(note_txt)
    quick = [
        f"What documents are needed for {name[:32]}?",
        f"How do I apply for {name[:32]}?",
        "Show me similar schemes for my profile",
    ]
    return "\n\n".join(parts), quick


def _maybe_call_llm(
    req: AssistantChatRequest,
    suggestions: List[AssistantSuggestedScheme],
    target_scheme: Optional[dict],
) -> Optional[str]:
    """Optional LLM grounding if GEMINI_API_KEY or OPENAI_API_KEY is set."""
    gemini_key = os.getenv("GEMINI_API_KEY")
    openai_key = os.getenv("OPENAI_API_KEY")
    if not gemini_key and not openai_key:
        return None

    context_items = []
    if target_scheme:
        context_items.append({
            "name": target_scheme.get("name"),
            "state": target_scheme.get("state"),
            "level": target_scheme.get("level"),
            "benefits": (target_scheme.get("benefits") or "")[:400],
            "eligibility": (target_scheme.get("eligibility_general") or "")[:400],
            "documents_required": (target_scheme.get("documents_required") or "")[:300],
            "official_link": target_scheme.get("official_link"),
        })
    for s in suggestions[:4]:
        context_items.append({
            "name": s.name,
            "state": s.state,
            "level": s.level,
            "score": s.score,
            "reason": s.reason,
            "benefits": s.benefits,
        })

    lang_label = LANG_NAMES.get(getattr(req, "language", "en"), "English")
    system_prompt = (
        "You are Sahayak AI, a helpful, privacy-first Indian government welfare scheme advisor. "
        f"Respond in {lang_label} using simple, clear everyday words suitable for first-time citizens. "
        "Never ask for Aadhaar, bank details, or phone numbers. Ground your answer ONLY in the provided schemes JSON. "
        "Remind users that matches are preliminary and they should verify on official portals. Keep answers concise and structured."
    )
    user_prompt = (
        f"User question: {req.message}\n"
        f"Profile context: {req.profile.model_dump() if req.profile else 'None'}\n"
        f"Relevant schemes from MyScheme catalogue:\n{json.dumps(context_items, ensure_ascii=False)}"
    )

    try:
        if gemini_key:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={gemini_key}"
            payload = {
                "systemInstruction": {"parts": [{"text": system_prompt}]},
                "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
                "generationConfig": {"temperature": 0.3, "maxOutputTokens": 500},
            }
            request = urllib.request.Request(
                url,
                data=json.dumps(payload).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urllib.request.urlopen(request, timeout=12) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                return data["candidates"][0]["content"]["parts"][0]["text"]

        if openai_key:
            url = "https://api.openai.com/v1/chat/completions"
            payload = {
                "model": os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                "temperature": 0.3,
                "max_tokens": 500,
            }
            request = urllib.request.Request(
                url,
                data=json.dumps(payload).encode("utf-8"),
                headers={
                    "Content-Type": "application/json",
                    "Authorization": f"Bearer {openai_key}",
                },
                method="POST",
            )
            with urllib.request.urlopen(request, timeout=12) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                return data["choices"][0]["message"]["content"]
    except (urllib.error.URLError, KeyError, IndexError, TimeoutError, ValueError):
        return None

    return None


def generate_assistant_reply(req: AssistantChatRequest, schemes: List[dict]) -> AssistantChatResponse:
    raw_message = (req.message or "").strip()
    message = _normalize_hinglish(raw_message)
    lower = raw_message.lower()
    lang = getattr(req, "language", "en") or "en"
    lh = LANG_HEADERS.get(lang, {})

    if not raw_message or lower in {"hi", "hello", "hey", "namaste", "help", "start"}:
        default_greeting = (
            "Namaste! I am the **Sahayak AI Assistant**. Describe your situation in plain language "
            "(for example, your state, age, occupation, and what support you need), and I will search "
            "all loaded government welfare schemes for you.\n\n"
            "You can also ask me about a specific scheme's eligibility, benefits, or required documents — "
            "no Aadhaar or personal IDs required."
        )
        return AssistantChatResponse(
            reply=lh.get("greeting", default_greeting),
            suggested_schemes=[],
            extracted_profile=req.profile,
            quick_replies=[
                "I am a 19-year-old female college student in Bihar looking for scholarships",
                "I am a small farmer in Madhya Pradesh needing crop & irrigation support",
                "Senior citizen pension schemes",
                "Healthcare insurance schemes for low-income families",
            ],
            mode="smart-rag",
        )

    extracted_profile, profile_updated = extract_profile_from_text(message, req.profile)
    active_profile = extracted_profile or req.profile

    target_scheme = _find_scheme_by_slug_or_mention(schemes, req.scheme_slug, message)
    if target_scheme:
        qa_reply, quick = _format_scheme_qa(target_scheme, message, lang=lang)
        target_suggestion = AssistantSuggestedScheme(
            slug=target_scheme.get("slug") or target_scheme.get("id", ""),
            name=target_scheme.get("name", ""),
            level=target_scheme.get("level", "Central"),
            state=target_scheme.get("state", "All"),
            category=target_scheme.get("category"),
            score=None,
            reason="Matched scheme from your question.",
            benefits=(target_scheme.get("benefits") or target_scheme.get("description") or "")[:220] or None,
            official_link=target_scheme.get("official_link") or target_scheme.get("myscheme_url"),
        )
        llm_reply = _maybe_call_llm(req, [target_suggestion], target_scheme)
        return AssistantChatResponse(
            reply=llm_reply or qa_reply,
            suggested_schemes=[target_suggestion],
            extracted_profile=active_profile if profile_updated else req.profile,
            quick_replies=quick,
            mode="ai-llm" if llm_reply else "smart-rag",
        )

    suggestions = _search_schemes_by_query(schemes, message, active_profile, limit=4)

    llm_reply = _maybe_call_llm(req, suggestions, None) if suggestions else None
    if llm_reply:
        return AssistantChatResponse(
            reply=llm_reply,
            suggested_schemes=suggestions,
            extracted_profile=active_profile if profile_updated else req.profile,
            quick_replies=[
                "What documents do these schemes usually require?",
                "How do I apply online?",
                "Show more agriculture or livelihood schemes",
            ],
            mode="ai-llm",
        )

    if suggestions:
        profile_summary_parts = []
        if active_profile:
            if active_profile.state and active_profile.state != "All":
                profile_summary_parts.append(active_profile.state)
            if active_profile.age:
                profile_summary_parts.append(f"Age {active_profile.age}")
            if active_profile.occupation:
                profile_summary_parts.append(active_profile.occupation)
            if active_profile.support_types:
                profile_summary_parts.append(", ".join(active_profile.support_types[:2]))

        header = (
            f"{lh.get('matches', 'Based on your profile')} ({' · '.join(profile_summary_parts)}):"
            if profile_summary_parts
            else lh.get("matches", "Here are the most relevant government schemes I found for your query:")
        )
        lines = [header]
        for idx, s in enumerate(suggestions, 1):
            scope = "Central" if s.level.lower().startswith("central") or s.state == "All" else s.state
            score_txt = f" — **{s.score}/100**" if s.score is not None else ""
            lines.append(f"{idx}. **{s.name}** ({scope}){score_txt}\n   {s.reason}")
        lines.append("Click any scheme card below to inspect eligibility, required documents, and official links.")

        return AssistantChatResponse(
            reply="\n\n".join(lines),
            suggested_schemes=suggestions,
            extracted_profile=active_profile if profile_updated else req.profile,
            quick_replies=[
                f"What documents are needed for {suggestions[0].name[:28]}?",
                "Filter for central government schemes only",
                "Check scholarship or skill training options",
            ],
            mode="smart-rag",
        )

    return AssistantChatResponse(
        reply=(
            "I could not find a strong match for that exact phrasing in the loaded scheme snapshot. "
            "Try mentioning your **state**, **occupation** (e.g., student, farmer, small business), "
            "or the **type of support** you need (e.g., scholarship, housing, healthcare, pension)."
        ),
        suggested_schemes=[],
        extracted_profile=active_profile if profile_updated else req.profile,
        quick_replies=[
            "I am a student looking for scholarships",
            "Healthcare schemes for families",
            "Small business loan schemes",
        ],
        mode="smart-rag",
    )
