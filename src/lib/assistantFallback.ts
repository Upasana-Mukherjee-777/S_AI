import { apiGet, apiPost } from "./api";
import type {
  AssistantChatRequest,
  AssistantChatResponse,
  AssistantSuggestedScheme,
  CitizenProfile,
  PagedSchemes,
  RecommendationResponse,
  SchemeDetail,
} from "./types";

const STATE_ALIASES: Record<string, string> = {
  "andhra pradesh": "Andhra Pradesh",
  ap: "Andhra Pradesh",
  "arunachal pradesh": "Arunachal Pradesh",
  assam: "Assam",
  bihar: "Bihar",
  "बिहार": "Bihar",
  "বিহার": "Bihar",
  chhattisgarh: "Chhattisgarh",
  cg: "Chhattisgarh",
  goa: "Goa",
  gujarat: "Gujarat",
  haryana: "Haryana",
  "himachal pradesh": "Himachal Pradesh",
  hp: "Himachal Pradesh",
  jharkhand: "Jharkhand",
  "झारखंड": "Jharkhand",
  "ঝাড়খণ্ড": "Jharkhand",
  "ঝাড়খণ্ড": "Jharkhand",
  karnataka: "Karnataka",
  kerala: "Kerala",
  "madhya pradesh": "Madhya Pradesh",
  mp: "Madhya Pradesh",
  maharashtra: "Maharashtra",
  manipur: "Manipur",
  meghalaya: "Meghalaya",
  mizoram: "Mizoram",
  nagaland: "Nagaland",
  odisha: "Odisha",
  orissa: "Odisha",
  punjab: "Punjab",
  rajasthan: "Rajasthan",
  sikkim: "Sikkim",
  "tamil nadu": "Tamil Nadu",
  tn: "Tamil Nadu",
  telangana: "Telangana",
  tripura: "Tripura",
  "uttar pradesh": "Uttar Pradesh",
  up: "Uttar Pradesh",
  uttarakhand: "Uttarakhand",
  "west bengal": "West Bengal",
  bengal: "West Bengal",
  wb: "West Bengal",
  "पश्चिम बंगाल": "West Bengal",
  "পশ্চিমবঙ্গ": "West Bengal",
  "বাংলা": "West Bengal",
  delhi: "Delhi",
  "new delhi": "Delhi",
  "jammu and kashmir": "Jammu and Kashmir",
  "jammu & kashmir": "Jammu and Kashmir",
  ladakh: "Ladakh",
  puducherry: "Puducherry",
  pondicherry: "Puducherry",
  chandigarh: "Chandigarh",
};

const OCCUPATION_PATTERNS: Array<[string, string[]]> = [
  ["Student", ["student", "college", "university", "studying", "school", "class 10", "class 12"]],
  ["Farmer", ["farmer", "kisan", "krishi", "farming", "cultivator", "agriculture"]],
  ["Agricultural Labourer", ["agricultural labourer", "farm worker", "farm labourer"]],
  ["Daily Wage / Unorganised Worker", ["daily wage", "unorganised", "unorganized", "labourer", "laborer", "mazdoor"]],
  ["Unemployed", ["unemployed", "jobless", "looking for job", "seeking job"]],
  ["Self-Employed / Small Business", ["self-employed", "self employed", "small business", "entrepreneur", "startup", "msme", "business"]],
  ["Artisan / Weaver / Handicraft Worker", ["artisan", "weaver", "handicraft", "craftsman", "vishwakarma"]],
  ["Fisherfolk", ["fisherman", "fisherfolk", "fishing", "fisheries"]],
  ["Street Vendor / Small Trader", ["street vendor", "vendor", "hawker", "trader"]],
  ["Senior Citizen / Retired", ["retired", "senior citizen", "elderly", "pensioner"]],
  ["Homemaker", ["homemaker", "housewife"]],
  ["Health Worker / ASHA / Anganwadi", ["asha", "anganwadi", "health worker"]],
];

const SUPPORT_SYNONYMS: Record<string, string[]> = {
  "Education & Scholarships": ["scholarship", "education", "study", "tuition", "college", "school", "student", "fellowship"],
  "Livelihood & Employment": ["job", "employment", "livelihood", "wage", "career", "placement", "unemployed"],
  "Agriculture & Farmers": ["farmer", "farm", "crop", "agriculture", "kisan", "krishi", "irrigation", "seed", "dairy"],
  "Healthcare & Insurance": ["health", "medical", "hospital", "insurance", "ayushman", "treatment", "medicine", "maternity"],
  Housing: ["house", "housing", "home", "awas", "shelter", "construction"],
  "Pension & Social Security": ["pension", "retirement", "widow", "social security", "old age"],
  "Entrepreneurship & Business Loans": ["loan", "business", "startup", "entrepreneur", "msme", "mudra", "credit"],
  "Skill Development & Training": ["skill", "training", "vocational", "iti", "apprentice", "course"],
  "Financial Assistance & Compensation": ["financial", "assistance", "money", "cash", "subsidy", "grant", "allowance"],
  "Women & Child Welfare": ["woman", "women", "girl", "child", "mother", "maternity", "pregnant", "mahila", "beti"],
  "Food & Nutrition": ["food", "ration", "nutrition", "grain", "meal", "poshan"],
  "Water, Sanitation & Electricity": ["water", "sanitation", "toilet", "electricity", "solar", "gas", "ujjwala"],
  "Disability Welfare & Rehabilitation": ["disability", "disabled", "divyang", "handicap", "wheelchair", "impairment"],
  "Senior Citizen Care": ["senior", "elderly", "aged", "old age"],
  "Sports & Culture": ["sports", "athlete", "culture", "art"],
  "Marriage & Family Support": ["marriage", "wedding", "vivah", "kalyanam"],
};

const STOP_WORDS = new Set([
  "i", "am", "a", "an", "the", "is", "are", "to", "of", "in", "for", "on", "with", "at", "by",
  "from", "or", "and", "can", "could", "would", "should", "do", "does", "my", "me", "we", "our",
  "you", "your", "what", "which", "who", "how", "any", "some", "tell", "find", "show", "give",
  "need", "want", "looking", "scheme", "schemes", "government", "welfare", "please", "help",
  "eligible", "eligibility", "apply", "documents", "required", "benefits", "details", "old", "year", "years",
]);

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchWord(text: string, term: string): boolean {
  if (/[^\x00-\x7F]/.test(term)) {
    return text.toLowerCase().includes(term.toLowerCase());
  }
  return new RegExp(`\\b${escapeRegex(term.toLowerCase())}\\b`, "i").test(text);
}

export function extractProfileFromText(
  message: string,
  existing: CitizenProfile | null = null,
): { profile: CitizenProfile | null; updated: boolean } {
  const lower = message.trim().toLowerCase();
  let detected = false;

  let state = existing?.state ?? null;
  for (const [alias, canonical] of Object.entries(STATE_ALIASES)) {
    if (matchWord(lower, alias)) {
      state = canonical;
      detected = true;
      break;
    }
  }

  let age: number | null = existing?.age ?? null;
  const agePatterns = [
    /\b(?:age|aged)\s*(?:is|:)?\s*(\d{1,2})\b/i,
    /\b(\d{1,2})[\s-]*(?:years?|yrs?|yo)(?:[\s-]*old)?\b/i,
    /\bi\s*am\s*(\d{1,2})\b/i,
    /\bi'm\s*(\d{1,2})\b/i,
  ];
  for (const pat of agePatterns) {
    const m = lower.match(pat);
    if (m) {
      const parsed = Number.parseInt(m[1], 10);
      if (parsed >= 1 && parsed <= 110) {
        age = parsed;
        detected = true;
        break;
      }
    }
  }

  let gender = existing?.gender ?? null;
  if (["female", "woman", "women", "girl", "mother", "widow", "daughter", "mahila"].some((w) => matchWord(lower, w))) {
    gender = "Female";
    detected = true;
  } else if (["male", "man", "men", "boy", "father", "son"].some((w) => matchWord(lower, w))) {
    gender = "Male";
    detected = true;
  }

  let occupation = existing?.occupation ?? null;
  for (const [occLabel, keywords] of OCCUPATION_PATTERNS) {
    if (keywords.some((kw) => matchWord(lower, kw))) {
      occupation = occLabel;
      detected = true;
      break;
    }
  }

  let residence = existing?.residence ?? null;
  if (["rural", "village", "gramin", "panchayat"].some((w) => matchWord(lower, w))) {
    residence = "Rural";
    detected = true;
  } else if (["urban", "city", "town", "metro", "municipal"].some((w) => matchWord(lower, w))) {
    residence = "Urban";
    detected = true;
  }

  let socialCategory = existing?.social_category ?? null;
  for (const cat of ["SC", "ST", "OBC", "EBC", "Minority"]) {
    if (matchWord(lower, cat)) {
      socialCategory = cat;
      detected = true;
      break;
    }
  }

  let hasDisability = existing?.has_disability ?? false;
  if (["disability", "disabled", "divyang", "handicap", "wheelchair", "impairment"].some((w) => matchWord(lower, w))) {
    hasDisability = true;
    detected = true;
  }

  let incomeRange = existing?.income_range ?? null;
  if (["bpl", "below poverty", "poor"].some((w) => matchWord(lower, w))) {
    incomeRange = "Below Rs. 50,000";
    detected = true;
  } else if (/(?:below|under|less than)\s*(?:rs\.?|inr)?\s*1\s*(?:lakh|lac)/i.test(lower)) {
    incomeRange = "Rs. 50,000 - 1,00,000";
    detected = true;
  } else if (/(?:below|under|less than)\s*(?:rs\.?|inr)?\s*(?:2|2\.5)\s*(?:lakh|lac)/i.test(lower)) {
    incomeRange = "Rs. 1,00,000 - 2,50,000";
    detected = true;
  }

  const supportTypes = existing ? [...existing.support_types] : [];
  for (const [label, keywords] of Object.entries(SUPPORT_SYNONYMS)) {
    if (keywords.some((kw) => matchWord(lower, kw))) {
      if (!supportTypes.includes(label)) supportTypes.push(label);
      detected = true;
    }
  }

  if (!detected) {
    return { profile: existing, updated: false };
  }

  return {
    profile: {
      state: state || "All",
      age: age ?? (occupation === "Senior Citizen / Retired" ? 62 : occupation === "Student" ? 20 : 30),
      gender,
      education: existing?.education ?? null,
      occupation,
      income_range: incomeRange,
      residence,
      social_category: socialCategory,
      has_disability: hasDisability,
      disability_type: existing?.disability_type ?? null,
      support_types: supportTypes,
    },
    updated: true,
  };
}

function extractSearchQuery(message: string): string {
  const tokens = message
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 2 && !STOP_WORDS.has(t));
  return tokens.slice(0, 4).join(" ") || message.trim();
}

function formatSchemeAnswer(scheme: SchemeDetail, message: string): string {
  const lower = message.toLowerCase();
  const scope = scheme.level.toLowerCase().startsWith("central") || scheme.state === "All"
    ? "Central Government (All India)"
    : scheme.state;

  const wantsDocs = /document|paper|certificate|proof|required/.test(lower);
  const wantsElig = /eligib|qualify|criteria|who can|can i|age|income/.test(lower);
  const wantsApply = /apply|application|register|process|how to|link|portal/.test(lower);
  const wantsBenefits = /benefit|amount|money|how much|stipend|pension|subsidy/.test(lower);

  const sections: string[] = [`**${scheme.name}** (${scope})`];

  if (wantsElig || (!wantsDocs && !wantsApply && !wantsBenefits)) {
    const elig = scheme.eligibility_criteria || scheme.eligibility_general;
    if (elig) sections.push(`**Eligibility:** ${elig.slice(0, 500)}`);
  }
  if (wantsBenefits || (!wantsDocs && !wantsApply && !wantsElig)) {
    const ben = scheme.benefits || scheme.description;
    if (ben) sections.push(`**Benefits:** ${ben.slice(0, 450)}`);
  }
  if (wantsDocs) {
    sections.push(
      scheme.documents_required
        ? `**Documents typically required:** ${scheme.documents_required.slice(0, 450)}`
        : "**Documents required:** Not listed in the snapshot — check the official portal before applying.",
    );
  }
  if (wantsApply) {
    const link = scheme.official_link || scheme.myscheme_url;
    const proc = scheme.application_process || `Application mode: ${scheme.application_mode ?? "Check official portal"}.`;
    sections.push(`**How to apply:** ${proc.slice(0, 450)}${link ? `\nOfficial link: ${link}` : ""}`);
  }
  sections.push("_Note: Always verify final eligibility and rules on the official portal before applying._");
  return sections.join("\n\n");
}

const HINGLISH_MAP: Record<string, string> = {
  "ছাত্র": "student scholarship",
  "ছাত্রী": "student female scholarship",
  "বৃত্তি": "scholarship",
  "কৃষক": "farmer agriculture",
  "স্বাস্থ্য": "health medical",
  "পেনশন": "pension",
  "বাড়ি": "housing",
  "ব্যবসা": "business loan",
  "छात्र": "student scholarship",
  "छात्रवृत्ति": "scholarship",
  "किसान": "farmer agriculture",
  "स्वास्थ्य": "health medical",
  "पेंशन": "pension",
  "आवास": "housing",
  kisan: "farmer",
  krishi: "agriculture",
  chhatravritti: "scholarship",
  padhai: "education",
  vidyarthi: "student",
  mahila: "women",
  beti: "girl",
  swasthya: "health",
  ilaj: "medical",
  bima: "insurance",
  ghar: "housing",
  awas: "housing",
  vriddha: "senior citizen",
  rozgar: "employment",
  naukri: "job",
  karz: "loan",
  divyang: "disability",
};

function normalizeHinglish(text: string): string {
  let out = text;
  for (const [src, dst] of Object.entries(HINGLISH_MAP)) {
    if (/[^\x00-\x7F]/.test(src)) {
      if (out.includes(src)) out += ` ${dst}`;
    } else {
      out = out.replace(new RegExp(`\\b${src}\\b`, "gi"), `${src} ${dst}`);
    }
  }
  return out;
}

export async function runClientFallbackAssistant(
  req: AssistantChatRequest,
): Promise<AssistantChatResponse> {
  const raw = req.message.trim();
  const trimmed = normalizeHinglish(raw);
  const lower = raw.toLowerCase();

  if (!trimmed || ["hi", "hello", "hey", "namaste", "help", "start"].includes(lower)) {
    return {
      reply:
        "Namaste! I am the **Sahayak AI Assistant**. Describe your situation in plain language " +
        "(your state, age, occupation, and support needed), and I will find matching government welfare schemes.\n\n" +
        "You can also ask about a scheme's eligibility, benefits, or required documents — no Aadhaar or personal IDs needed.",
      suggested_schemes: [],
      extracted_profile: req.profile,
      quick_replies: [
        "I am a 19-year-old female college student in Bihar looking for scholarships",
        "I am a small farmer in Madhya Pradesh needing crop & irrigation support",
        "Senior citizen pension schemes",
        "Healthcare insurance schemes for low-income families",
      ],
      mode: "smart-rag",
    };
  }

  const { profile: extracted, updated } = extractProfileFromText(trimmed, req.profile);
  const activeProfile = extracted ?? req.profile;

  if (req.scheme_slug) {
    try {
      const detail = await apiGet<SchemeDetail>(`/schemes/${encodeURIComponent(req.scheme_slug)}`);
      return {
        reply: formatSchemeAnswer(detail, trimmed),
        suggested_schemes: [
          {
            slug: detail.slug,
            name: detail.name,
            level: detail.level,
            state: detail.state,
            category: detail.category,
            score: null,
            reason: "Matched scheme from your question.",
            benefits: (detail.benefits || detail.description || "").slice(0, 220) || null,
            official_link: detail.official_link || detail.myscheme_url,
          },
        ],
        extracted_profile: updated ? activeProfile : req.profile,
        quick_replies: [
          `What documents are needed for ${detail.name.slice(0, 30)}?`,
          `How do I apply for ${detail.name.slice(0, 30)}?`,
          "Find more schemes for my profile",
        ],
        mode: "smart-rag",
      };
    } catch {
      // Fall through to search
    }
  }

  let suggestions: AssistantSuggestedScheme[] = [];

  if (activeProfile && activeProfile.state && activeProfile.state !== "All") {
    try {
      const rec = await apiPost<RecommendationResponse>("/recommendations", activeProfile);
      suggestions = rec.results.slice(0, 4).map((r) => ({
        slug: r.scheme.slug,
        name: r.scheme.name,
        level: r.scheme.level,
        state: r.scheme.state,
        category: r.scheme.category,
        score: r.score,
        reason: r.why_matched[0] ?? "Matched against your citizen profile.",
        benefits: (r.scheme.benefits || r.scheme.description || "").slice(0, 220) || null,
        official_link: r.scheme.official_link || r.scheme.myscheme_url,
      }));
    } catch {
      // Fall back to /schemes query
    }
  }

  if (suggestions.length === 0) {
    const searchQuery = extractSearchQuery(trimmed);
    const paged = await apiGet<PagedSchemes>(
      `/schemes?q=${encodeURIComponent(searchQuery)}&page=1&page_size=4`,
    );
    suggestions = paged.items.map((s) => ({
      slug: s.slug,
      name: s.name,
      level: s.level,
      state: s.state,
      category: s.category,
      score: null,
      reason: `Relevant match for "${searchQuery}".`,
      benefits: (s.benefits || s.description || "").slice(0, 220) || null,
      official_link: s.official_link || s.myscheme_url,
    }));
  }

  if (suggestions.length > 0) {
    const lines = [
      "Here are the top matching government schemes I found for you:",
      ...suggestions.map((s, idx) => {
        const scope = s.level.toLowerCase().startsWith("central") || s.state === "All" ? "Central" : s.state;
        const scorePart = s.score !== null ? ` — **${s.score}/100**` : "";
        return `${idx + 1}. **${s.name}** (${scope})${scorePart}\n   ${s.reason}`;
      }),
      "Click any scheme card below to view full eligibility, required documents, and official portal links.",
    ];

    return {
      reply: lines.join("\n\n"),
      suggested_schemes: suggestions,
      extracted_profile: updated ? activeProfile : req.profile,
      quick_replies: [
        `What documents are needed for ${suggestions[0].name.slice(0, 28)}?`,
        "Show scholarship or skill training options",
        "Healthcare schemes for families",
      ],
      mode: "smart-rag",
    };
  }

  return {
    reply:
      "I could not find a strong match for that query. Try sharing your **state**, **occupation** (e.g., student, farmer, small business), " +
      "or the **support type** you need (e.g., scholarship, housing, pension, healthcare).",
    suggested_schemes: [],
    extracted_profile: updated ? activeProfile : req.profile,
    quick_replies: [
      "I am a student looking for scholarships",
      "Small business loan schemes",
      "Senior citizen pension schemes",
    ],
    mode: "smart-rag",
  };
}
