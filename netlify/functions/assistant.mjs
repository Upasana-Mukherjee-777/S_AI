const BACKEND_BASE = "https://sahayak-ai-schemes-1.onrender.com/api";

const STATE_ALIASES = {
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

const MULTILINGUAL_KEYWORDS = {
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
  "হাসপাতাল": "hospital health",
  "বিমা": "insurance",
  "মহিলা": "women",
  "মেয়ে": "girl women",
  "মা": "mother maternity",
  "পেনশন": "pension",
  "বৃদ্ধ": "senior citizen pension",
  "বয়স্ক": "senior citizen",
  "বাড়ি": "housing",
  "ঘর": "housing",
  "আবাস": "housing",
  "ব্যবসা": "business loan",
  "ঋণ": "loan",
  "লোন": "loan",
  "চাকরি": "employment job",
  "কাজ": "employment livelihood",
  "প্রতিবন্ধী": "disability",
  "রেশন": "ration food",
  "খাদ্য": "food nutrition",
  "छात्र": "student scholarship",
  "छात्रा": "student female scholarship",
  "छात्रवृत्ति": "scholarship",
  "पढ़ाई": "education",
  "शिक्षा": "education",
  "किसान": "farmer agriculture",
  "खेती": "agriculture crop",
  "फसल": "crop",
  "स्वास्थ्य": "health medical",
  "इलाज": "medical treatment",
  "अस्पताल": "hospital",
  "बीमा": "insurance",
  "महिला": "women",
  "बेटी": "girl",
  "माँ": "mother maternity",
  "पेंशन": "pension",
  "बुजुर्ग": "senior citizen",
  "वृद्ध": "senior citizen",
  "घर": "housing",
  "आवास": "housing",
  "मकान": "housing",
  "व्यापार": "business",
  "व्यवसाय": "business",
  "ऋण": "loan",
  "लोन": "loan",
  "रोजगार": "employment",
  "नौकरी": "job",
  "दिव्यांग": "disability",
  "राशन": "ration food",
  kisan: "farmer agriculture",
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

const OCCUPATION_PATTERNS = [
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

const SUPPORT_SYNONYMS = {
  "Education & Scholarships": ["scholarship", "scholarships", "education", "study", "tuition", "college", "school", "student", "fellowship"],
  "Livelihood & Employment": ["job", "employment", "livelihood", "wage", "career", "placement", "unemployed"],
  "Agriculture & Farmers": ["farmer", "farmers", "farm", "crop", "agriculture", "kisan", "krishi", "irrigation", "seed", "dairy"],
  "Healthcare & Insurance": ["health", "healthcare", "medical", "hospital", "insurance", "ayushman", "treatment", "medicine", "maternity"],
  Housing: ["house", "housing", "home", "awas", "shelter", "construction"],
  "Pension & Social Security": ["pension", "retirement", "widow", "social security", "old age"],
  "Entrepreneurship & Business Loans": ["loan", "loans", "business", "startup", "entrepreneur", "msme", "mudra", "credit"],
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

const SEARCH_HINT_KEYWORDS = [
  "scholarship", "farmer", "agriculture", "health", "medical", "insurance", "housing",
  "pension", "loan", "business", "skill", "training", "women", "girl", "maternity",
  "food", "ration", "disability", "senior", "employment", "job", "solar", "water",
];

const STOP_WORDS = new Set([
  "i", "am", "a", "an", "the", "is", "are", "to", "of", "in", "for", "on", "with", "at", "by",
  "from", "or", "and", "can", "could", "would", "should", "do", "does", "my", "me", "we", "our",
  "you", "your", "what", "which", "who", "how", "any", "some", "tell", "find", "show", "give",
  "need", "want", "looking", "scheme", "schemes", "yojana", "government", "welfare", "please", "help",
  "eligible", "eligibility", "apply", "documents", "required", "benefits", "details", "old", "year", "years",
]);

const LANG_COPY = {
  en: {
    greeting:
      "Namaste! I am the **Sahayak AI Assistant**. Describe your situation in plain language " +
      "(your state, age, occupation, and support needed), and I will find matching government welfare schemes.\n\n" +
      "You can also ask about a scheme's eligibility, benefits, or required documents — no Aadhaar or personal IDs needed.",
    matchesHeader: "Here are the top matching government schemes I found for you:",
    clickNote: "Click **Visual Flowchart** on any scheme card below to see requirements, steps, and official links.",
    noMatch:
      "I could not find an exact match for that phrasing. Try mentioning your **state** (e.g., West Bengal, Bihar, Jharkhand), **occupation** (student, farmer, business), or **support needed** (scholarship, health, housing, pension).",
    elig: "Eligibility",
    benefits: "Benefits",
    docs: "Documents typically required",
    verifyNote: "_Note: Always verify final eligibility and rules on the official portal before applying._",
    starters: [
      "I am a 19-year-old female student in Bihar looking for scholarships",
      "Farmer schemes in West Bengal",
      "Senior citizen pension schemes",
      "Healthcare insurance schemes for low-income families",
    ],
    followups: [
      "What documents are required for these schemes?",
      "Show scholarship or skill training options",
      "Healthcare schemes for families",
    ],
  },
  bn: {
    greeting:
      "নমস্কার! আমি **সহায়ক AI**। আপনার রাজ্য (যেমন পশ্চিমবঙ্গ, বিহার, ঝাড়খণ্ড), বয়স, পেশা এবং কী ধরনের সাহায্য প্রয়োজন তা লিখুন — আমি উপযুক্ত সরকারি প্রকল্প খুঁজে দেব।\n\nআধার বা ব্যক্তিগত নথির নম্বর দেবেন না।",
    matchesHeader: "আপনার তথ্যের ভিত্তিতে সেরা সরকারি প্রকল্পগুলো নিচে দেওয়া হলো:",
    clickNote: "যেকোনো প্রকল্পের **ফ্লোচার্ট** বোতামে ক্লিক করে ধাপ, কাগজপত্র ও অফিসিয়াল লিংক দেখুন।",
    noMatch:
      "এই প্রশ্নে সরাসরি মিল পাওয়া যায়নি। অনুগ্রহ করে আপনার **রাজ্য** (যেমন পশ্চিমবঙ্গ, বিহার), **পেশা** (ছাত্র, কৃষক) বা **সহায়তার ধরন** (বৃত্তি, স্বাস্থ্য, পেনশন, বাড়ি) লিখুন।",
    elig: "যোগ্যতা",
    benefits: "সুবিধা",
    docs: "প্রয়োজনীয় নথিপত্র",
    verifyNote: "_দ্রষ্টব্য: আবেদনের আগে সর্বদা অফিসিয়াল সরকারি পোর্টালে নিয়ম যাচাই করুন।_",
    starters: [
      "আমি পশ্চিমবঙ্গের একজন কৃষক, ফসলের সাহায্য চাই",
      "বিহারের ছাত্রীর জন্য স্কলারশিপ প্রকল্প",
      "বয়স্ক পেনশন প্রকল্প দেখান",
      "পরিবারের জন্য স্বাস্থ্য বিমা প্রকল্প",
    ],
    followups: [
      "এই প্রকল্পের জন্য কী কী কাগজপত্র লাগবে?",
      "ছাত্রবৃত্তি বা প্রশিক্ষণ প্রকল্প দেখান",
      "স্বাস্থ্য ও চিকিৎসা প্রকল্প দেখান",
    ],
  },
  hi: {
    greeting:
      "नमस्ते! मैं **सहायक AI** हूँ। अपना राज्य (जैसे बिहार, झारखंड, पश्चिम बंगाल), उम्र, काम और किस मदद की ज़रूरत है यह लिखें — मैं उपयुक्त सरकारी योजनाएँ खोज दूँगा।\n\nकृपया आधार या फोन नंबर न लिखें।",
    matchesHeader: "आपकी जानकारी के अनुसार प्रमुख सरकारी योजनाएँ नीचे दी गई हैं:",
    clickNote: "पात्रता, दस्तावेज़ और आवेदन प्रक्रिया देखने के लिए किसी भी योजना के **फ़्लोचार्ट** बटन पर क्लिक करें।",
    noMatch:
      "इस प्रश्न के लिए सीधा मिलान नहीं मिला। कृपया अपना **राज्य**, **पेशा** (छात्र, किसान, व्यापारी) या **ज़रूरत** (छात्रवृत्ति, स्वास्थ्य, आवास, पेंशन) बताएं।",
    elig: "पात्रता",
    benefits: "लाभ",
    docs: "ज़रूरी दस्तावेज़",
    verifyNote: "_नोट: आवेदन करने से पहले आधिकारिक सरकारी पोर्टल पर नियम ज़रूर जांचें।_",
    starters: [
      "मैं बिहार की 19 वर्षीय छात्रा हूँ, छात्रवृत्ति चाहिए",
      "पश्चिम बंगाल के किसान के लिए योजनाएँ",
      "वरिष्ठ नागरिक पेंशन योजनाएँ",
      "परिवार के लिए स्वास्थ्य बीमा योजनाएँ",
    ],
    followups: [
      "इन योजनाओं के लिए कौन से दस्तावेज़ चाहिए?",
      "छात्रवृत्ति और कौशल प्रशिक्षण योजनाएँ दिखाएं",
      "स्वास्थ्य और इलाज की योजनाएँ दिखाएं",
    ],
  },
  ta: {
    greeting:
      "வணக்கம்! நான் **சகாயக் AI**. உங்கள் மாநிலம், வயது, தொழில் மற்றும் தேவையான உதவியை எழுதுங்கள் — பொருத்தமான அரசு திட்டங்களைக் காட்டுகிறேன்.",
    matchesHeader: "உங்கள் விவரங்களுக்கு பொருத்தமான முக்கிய அரசு திட்டங்கள்:",
    clickNote: "ஆவணங்கள் மற்றும் விண்ணப்ப படிகளைப் பார்க்க எந்த திட்டத்திலும் **வரைபடம் பார்** என்பதைத் தட்டவும்.",
    noMatch: "தயவுசெய்து உங்கள் மாநிலம், தொழில் அல்லது தேவையான உதவி வகையை குறிப்பிடுங்கள்.",
    elig: "தகுதி",
    benefits: "நன்மைகள்",
    docs: "தேவையான ஆவணங்கள்",
    verifyNote: "_குறிப்பு: விண்ணப்பிக்கும் முன் அரசு இணையதளத்தில் விவரங்களை உறுதிசெய்யவும்._",
    starters: ["Farmer schemes", "Student scholarships", "Senior citizen pension", "Healthcare insurance"],
    followups: ["Documents needed?", "How to apply?", "Show more schemes"],
  },
  mr: {
    greeting:
      "नमस्कार! मी **सहायक AI** आहे. तुमचे राज्य, वय, काम आणि कोणती मदत हवी आहे ते लिहा — मी योग्य सरकारी योजना शोधून देतो.",
    matchesHeader: "तुमच्या माहितीनुसार प्रमुख सरकारी योजना खालीलप्रमाणे:",
    clickNote: "कागदपत्रे आणि अर्ज टप्पे पाहण्यासाठी कोणत्याही योजनेवरील **फ्लोचार्ट** बटनावर क्लिक करा.",
    noMatch: "कृपया तुमचे राज्य, व्यवसाय (विद्यार्थी, शेतकरी) किंवा आवश्यक मदत (शिष्यवृत्ती, आरोग्य, पेन्शन) लिहा.",
    elig: "पात्रता",
    benefits: "फायदे",
    docs: "आवश्यक कागदपत्रे",
    verifyNote: "_टीप: अर्ज करण्यापूर्वी अधिकृत पोर्टलवर नियम तपासा._",
    starters: ["Farmer schemes", "Student scholarships", "Senior citizen pension", "Healthcare insurance"],
    followups: ["Documents needed?", "How to apply?", "Show more schemes"],
  },
  te: {
    greeting:
      "నమస్కారం! నేను **సహాయక్ AI**. మీ రాష్ట్రం, వయస్సు, వృత్తి మరియు అవసరమైన సహాయం రాయండి — తగిన ప్రభుత్వ పథకాలను చూపిస్తాను.",
    matchesHeader: "మీ వివరాలకు సరిపోయే ముఖ్య ప్రభుత్వ పథకాలు:",
    clickNote: "పత్రాలు మరియు దరఖాస్తు దశలను చూడటానికి ఏదైనా పథకంపై **ఫ్లోచార్ట్** క్లిక్ చేయండి.",
    noMatch: "దయచేసి మీ రాష్ట్రం, వృత్తి లేదా అవసరమైన సహాయాన్ని పేర్కొనండి.",
    elig: "అర్హత",
    benefits: "ప్రయోజనాలు",
    docs: "అవసరమైన పత్రాలు",
    verifyNote: "_గమనిక: దరఖాస్తు చేసే ముందు అధికారిక పోర్టల్‌లో వివరాలు సరిచూసుకోండి._",
    starters: ["Farmer schemes", "Student scholarships", "Senior citizen pension", "Healthcare insurance"],
    followups: ["Documents needed?", "How to apply?", "Show more schemes"],
  },
};

function expandMultilingualText(text) {
  let out = text || "";
  for (const [src, dst] of Object.entries(MULTILINGUAL_KEYWORDS)) {
    if (out.toLowerCase().includes(src.toLowerCase())) {
      out += ` ${dst}`;
    }
  }
  return out;
}

function matchTerm(text, term) {
  const lower = text.toLowerCase();
  if (/[^\x00-\x7F]/.test(term)) {
    return lower.includes(term.toLowerCase());
  }
  const escaped = term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}\\b`, "i").test(lower);
}

function extractProfile(message, existing = null) {
  const expanded = expandMultilingualText(message);
  const lower = expanded.toLowerCase();
  let detected = false;

  let state = existing?.state ?? null;
  for (const [alias, canonical] of Object.entries(STATE_ALIASES)) {
    if (matchTerm(expanded, alias)) {
      state = canonical;
      detected = true;
      break;
    }
  }

  let age = existing?.age ?? null;
  const agePatterns = [
    /\b(?:age|aged)\s*(?:is|:)?\s*(\d{1,2})\b/i,
    /\b(\d{1,2})[\s-]*(?:years?|yrs?|yo)(?:[\s-]*old)?\b/i,
    /\bi\s*am\s*(\d{1,2})\b/i,
    /\bi'm\s*(\d{1,2})\b/i,
    /(?:বয়স|বয়স|उम्र|आयु)\s*(\d{1,2}|[০-৯]{1,2}|[०-९]{1,2})/,
  ];
  const digitConvert = (s) =>
    s
      .replace(/[০-৯]/g, (c) => String(c.charCodeAt(0) - 0x09e6))
      .replace(/[०-९]/g, (c) => String(c.charCodeAt(0) - 0x0966));

  for (const pat of agePatterns) {
    const m = expanded.match(pat);
    if (m) {
      const parsed = Number.parseInt(digitConvert(m[1]), 10);
      if (parsed >= 1 && parsed <= 110) {
        age = parsed;
        detected = true;
        break;
      }
    }
  }

  let gender = existing?.gender ?? null;
  if (["female", "woman", "women", "girl", "mother", "widow", "daughter", "mahila"].some((w) => matchTerm(lower, w))) {
    gender = "Female";
    detected = true;
  } else if (["male", "man", "men", "boy", "father", "son"].some((w) => matchTerm(lower, w))) {
    gender = "Male";
    detected = true;
  }

  let occupation = existing?.occupation ?? null;
  for (const [label, keywords] of OCCUPATION_PATTERNS) {
    if (keywords.some((kw) => matchTerm(lower, kw))) {
      occupation = label;
      detected = true;
      break;
    }
  }

  let residence = existing?.residence ?? null;
  if (["rural", "village", "gramin", "panchayat"].some((w) => matchTerm(lower, w))) {
    residence = "Rural";
    detected = true;
  } else if (["urban", "city", "town", "metro", "municipal"].some((w) => matchTerm(lower, w))) {
    residence = "Urban";
    detected = true;
  }

  let socialCategory = existing?.social_category ?? null;
  for (const cat of ["SC", "ST", "OBC", "EBC", "Minority"]) {
    if (matchTerm(lower, cat)) {
      socialCategory = cat;
      detected = true;
      break;
    }
  }

  let hasDisability = existing?.has_disability ?? false;
  if (["disability", "disabled", "divyang", "handicap", "wheelchair", "impairment"].some((w) => matchTerm(lower, w))) {
    hasDisability = true;
    detected = true;
  }

  let incomeRange = existing?.income_range ?? null;
  if (["bpl", "below poverty", "poor"].some((w) => matchTerm(lower, w))) {
    incomeRange = "Below Rs. 50,000";
    detected = true;
  }

  const supportTypes = existing ? [...existing.support_types] : [];
  for (const [label, keywords] of Object.entries(SUPPORT_SYNONYMS)) {
    if (keywords.some((kw) => matchTerm(lower, kw))) {
      if (!supportTypes.includes(label)) supportTypes.push(label);
      detected = true;
    }
  }

  if (!detected) return { profile: existing, updated: false };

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

function buildSearchTerms(expandedText, activeProfile) {
  const lower = expandedText.toLowerCase();
  const stateWords = activeProfile?.state && activeProfile.state !== "All"
    ? activeProfile.state.toLowerCase().split(/\s+/)
    : [];
  const rawTokens = lower
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 2 && !STOP_WORDS.has(t) && !stateWords.includes(t));

  const priority = rawTokens.filter((t) => SEARCH_HINT_KEYWORDS.includes(t));
  if (priority.length > 0) return priority.slice(0, 3);
  if (rawTokens.length > 0) return rawTokens.slice(0, 3);
  if (activeProfile?.occupation) return [activeProfile.occupation.toLowerCase().split(/\s+/)[0]];
  if (activeProfile?.state && activeProfile.state !== "All") return [activeProfile.state];
  return ["welfare"];
}

async function maybeCallLlm(message, lang, suggestions, profile) {
  let geminiKey;
  let openaiKey;
  try {
    geminiKey = Netlify.env.get("GEMINI_API_KEY");
    openaiKey = Netlify.env.get("OPENAI_API_KEY");
  } catch {
    return null;
  }
  if (!geminiKey && !openaiKey) return null;

  const langMap = {
    en: "English",
    bn: "Bengali (simple everyday Bangla)",
    hi: "Hindi (simple everyday Devanagari Hindi)",
    ta: "Tamil",
    mr: "Marathi",
    te: "Telugu",
  };
  const systemPrompt =
    `You are Sahayak AI, a helpful Indian welfare scheme advisor. Answer in ${langMap[lang] || "English"} ` +
    "using simple, clear sentences. Ground your response ONLY in the provided schemes JSON. Never ask for Aadhaar, bank, or phone numbers.";

  const userPrompt =
    `User question: ${message}\nProfile: ${JSON.stringify(profile || {})}\nSchemes:\n${JSON.stringify(suggestions.slice(0, 4))}`;

  try {
    if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: "user", parts: [{ text: userPrompt }] }],
            generationConfig: { temperature: 0.3, maxOutputTokens: 500 },
          }),
          signal: AbortSignal.timeout(8000),
        },
      );
      if (res.ok) {
        const data = await res.json();
        return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
      }
    }
    if (openaiKey) {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.3,
          max_tokens: 500,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) {
        const data = await res.json();
        return data?.choices?.[0]?.message?.content || null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export default async (req) => {
  try {
    const body = await req.json();
    const rawMessage = String(body?.message || "").trim();
    const expanded = expandMultilingualText(rawMessage);
    const lower = rawMessage.toLowerCase();
    const lang = LANG_COPY[body?.language] ? body.language : "en";
    const copy = LANG_COPY[lang];
    const existingProfile = body?.profile ?? null;
    const schemeSlug = body?.scheme_slug ?? null;

    if (!rawMessage || ["hi", "hello", "hey", "namaste", "help", "start", "নমস্কার", "হ্যালো", "नमस्ते"].includes(lower)) {
      return Response.json({
        reply: copy.greeting,
        suggested_schemes: [],
        extracted_profile: existingProfile,
        quick_replies: copy.starters,
        mode: "smart-rag",
      });
    }

    const { profile: extracted, updated } = extractProfile(rawMessage, existingProfile);
    const activeProfile = extracted ?? existingProfile;

    if (schemeSlug) {
      const detailRes = await fetch(`${BACKEND_BASE}/schemes/${encodeURIComponent(schemeSlug)}`, {
        signal: AbortSignal.timeout(8000),
      });
      if (detailRes.ok) {
        const detail = await detailRes.json();
        const scope = detail.level?.toLowerCase().startsWith("central") || detail.state === "All"
          ? "Central Government (All India)"
          : detail.state;
        const replyParts = [`**${detail.name}** (${scope})`];
        if (detail.eligibility_criteria || detail.eligibility_general) {
          replyParts.push(`**${copy.elig}:** ${(detail.eligibility_criteria || detail.eligibility_general).slice(0, 500)}`);
        }
        if (detail.benefits || detail.description) {
          replyParts.push(`**${copy.benefits}:** ${(detail.benefits || detail.description).slice(0, 450)}`);
        }
        if (detail.documents_required) {
          replyParts.push(`**${copy.docs}:** ${detail.documents_required.slice(0, 450)}`);
        }
        replyParts.push(copy.verifyNote);

        const singleSuggestion = [
          {
            slug: detail.slug,
            name: detail.name,
            level: detail.level,
            state: detail.state,
            category: detail.category,
            score: null,
            reason: scope,
            benefits: (detail.benefits || detail.description || "").slice(0, 220) || null,
            official_link: detail.official_link || detail.myscheme_url,
          },
        ];
        const llmReply = await maybeCallLlm(rawMessage, lang, singleSuggestion, activeProfile);

        return Response.json({
          reply: llmReply || replyParts.join("\n\n"),
          suggested_schemes: singleSuggestion,
          extracted_profile: updated ? activeProfile : existingProfile,
          quick_replies: copy.followups,
          mode: llmReply ? "ai-llm" : "smart-rag",
        });
      }
    }

    const searchTerms = buildSearchTerms(expanded, activeProfile);
    const primaryTerm = searchTerms[0];

    const [schemeSearchRes, recRes] = await Promise.all([
      fetch(`${BACKEND_BASE}/schemes?q=${encodeURIComponent(primaryTerm)}&page=1&page_size=24`, {
        signal: AbortSignal.timeout(8000),
      }).catch(() => null),
      activeProfile && activeProfile.state && activeProfile.state !== "All"
        ? fetch(`${BACKEND_BASE}/recommendations`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(activeProfile),
            signal: AbortSignal.timeout(8000),
          }).catch(() => null)
        : Promise.resolve(null),
    ]);

    const candidateMap = new Map();

    if (schemeSearchRes && schemeSearchRes.ok) {
      const paged = await schemeSearchRes.json();
      for (const s of paged.items || []) {
        const isCentral = s.level?.toLowerCase().startsWith("central") || s.state === "All";
        const stateMatch = activeProfile?.state && activeProfile.state !== "All"
          ? s.state?.toLowerCase() === activeProfile.state.toLowerCase()
          : true;
        if (!isCentral && !stateMatch) continue;
        const text = `${s.name} ${s.category || ""} ${(s.tags || []).join(" ")} ${s.description || ""}`.toLowerCase();
        const termHits = searchTerms.filter((t) => text.includes(t)).length;
        const boost = stateMatch && !isCentral ? 25 : 10;
        candidateMap.set(s.slug, {
          slug: s.slug,
          name: s.name,
          level: s.level,
          state: s.state,
          category: s.category,
          score: Math.min(96, 55 + termHits * 15 + boost),
          reason: stateMatch && !isCentral ? `${s.state} · ${primaryTerm}` : `Central · ${primaryTerm}`,
          benefits: (s.benefits || s.description || "").slice(0, 220) || null,
          official_link: s.official_link || s.myscheme_url,
          rankWeight: 100 + termHits * 30 + boost,
        });
      }
    }

    if (recRes && recRes.ok) {
      const rec = await recRes.json();
      for (const r of (rec.results || []).slice(0, 12)) {
        const s = r.scheme;
        const existing = candidateMap.get(s.slug);
        if (existing) {
          existing.score = Math.max(existing.score, r.score);
          existing.rankWeight += r.score;
          if (r.why_matched?.[0]) existing.reason = r.why_matched[0];
        } else {
          const text = `${s.name} ${(s.tags || []).join(" ")} ${s.description || ""}`.toLowerCase();
          const hasQueryMatch = searchTerms.some((t) => text.includes(t));
          candidateMap.set(s.slug, {
            slug: s.slug,
            name: s.name,
            level: s.level,
            state: s.state,
            category: s.category,
            score: r.score,
            reason: r.why_matched?.[0] ?? s.state,
            benefits: (s.benefits || s.description || "").slice(0, 220) || null,
            official_link: s.official_link || s.myscheme_url,
            rankWeight: r.score + (hasQueryMatch ? 60 : 0),
          });
        }
      }
    }

    const suggestions = Array.from(candidateMap.values())
      .sort((a, b) => b.rankWeight - a.rankWeight)
      .slice(0, 4)
      .map(({ rankWeight: _rw, ...rest }) => rest);

    if (suggestions.length > 0) {
      const llmReply = await maybeCallLlm(rawMessage, lang, suggestions, activeProfile);
      const lines = [
        copy.matchesHeader,
        ...suggestions.map((s, idx) => {
          const scope = s.level?.toLowerCase().startsWith("central") || s.state === "All" ? "Central" : s.state;
          const scorePart = s.score !== null ? ` — **${s.score}/100**` : "";
          return `${idx + 1}. **${s.name}** (${scope})${scorePart}\n   ${s.reason}`;
        }),
        copy.clickNote,
      ];

      return Response.json({
        reply: llmReply || lines.join("\n\n"),
        suggested_schemes: suggestions,
        extracted_profile: updated ? activeProfile : existingProfile,
        quick_replies: copy.followups,
        mode: llmReply ? "ai-llm" : "smart-rag",
      });
    }

    return Response.json({
      reply: copy.noMatch,
      suggested_schemes: [],
      extracted_profile: updated ? activeProfile : existingProfile,
      quick_replies: copy.starters,
      mode: "smart-rag",
    });
  } catch (err) {
    return Response.json(
      { detail: err instanceof Error ? err.message : "Assistant function error" },
      { status: 500 },
    );
  }
};

export const config = {
  path: "/api/assistant/chat",
  method: ["POST"],
};
