import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type AppLanguage = "en" | "hi" | "bn" | "ta" | "mr" | "te";

export interface LanguageOption {
  code: AppLanguage;
  label: string;
  nativeLabel: string;
  speechLocale: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: "en", label: "English", nativeLabel: "English", speechLocale: "en-IN" },
  { code: "bn", label: "Bengali", nativeLabel: "বাংলা", speechLocale: "bn-IN" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी", speechLocale: "hi-IN" },
  { code: "ta", label: "Tamil", nativeLabel: "தமிழ்", speechLocale: "ta-IN" },
  { code: "mr", label: "Marathi", nativeLabel: "मराठी", speechLocale: "mr-IN" },
  { code: "te", label: "Telugu", nativeLabel: "తెలుగు", speechLocale: "te-IN" },
];

const TRANSLATIONS = {
  en: {
    brandSubtitle: "Government Welfare Scheme Advisor",
    navHome: "Home",
    navFind: "Find Schemes",
    navAssistant: "AI Assistant",
    navVisualGuide: "Visual Guide",
    navBrowse: "Browse Schemes",
    navDemo: "Demo Profiles",
    navAdmin: "Admin",
    heroBadge: "Digital public service · Multilingual & Visual",
    heroTitle1: "Find the government schemes",
    heroTitle2: "you may be eligible for",
    heroSubtitle:
      "Sahayak AI searches thousands of Indian central and state welfare schemes with visual flowcharts, voice read-aloud, and an AI assistant — private, transparent, and free.",
    heroCtaFind: "Find My Schemes",
    heroCtaVisual: "Easy Visual Guide",
    heroCtaAssistant: "Ask AI Assistant",
    heroCtaBrowse: "Browse All Schemes",
    statCatalogue: "Schemes in catalogue",
    statCentral: "Central schemes",
    statStates: "States & UTs covered",
    simTitle: "Try a live match preview",
    simSubtitle: "Pick an example citizen — the real ranking engine runs on the loaded catalogue.",
    simPlaceholder: "Choose a profile above to see the top text matches appear here.",
    simLoading: "Matching against the catalogue…",
    simTopMatches: "Top text matches for",
    simSeeFull: "See full results",
    disclaimerImportant: "Important:",
    disclaimerBanner:
      "Recommendations are preliminary text-based matches, not eligibility decisions. Sahayak AI is not a government website. Verify every scheme on its official portal before acting.",
    howItWorksTitle: "How Sahayak AI works",
    step1Title: "1. Describe yourself",
    step1Body: "Answer a short, private profile: your state, age, occupation and the kind of support you need. No Aadhaar, bank details or documents — ever.",
    step2Title: "2. We rank the catalogue",
    step2Body: "A transparent matching engine ranks all loaded schemes and shows the score breakdown: needs relevance, state fit, age, income and more.",
    step3Title: "3. Verify and apply",
    step3Body: "Open the visual flowchart and official portal link on every scheme, check eligibility and exclusions, and apply through government channels only.",
    demoModeTitle: "Demo mode",
    demoModeSubtitle: "Five illustrative citizen profiles — results are always computed live from the loaded catalogue, never hardcoded.",
    demoOpenBtn: "Open demo profiles",
    dataTitle: "Where the data comes from",
    dataBody:
      "The catalogue is a community-maintained snapshot of the official MyScheme.gov.in portal published under Apache-2.0. Missing fields are shown honestly as missing — always confirm on the official government portal.",
    footerAbout:
      "A citizen-friendly discovery tool for Indian government welfare schemes with visual flowcharts, voice help, and multilingual AI. It never decides eligibility and does not replace official portals.",
    footerPrivacyLabel: "Privacy:",
    footerPrivacyText:
      "Sahayak AI does not ask for Aadhaar, bank details or phone numbers, and does not store your profile on any server.",
    footerExplore: "Explore",
    footerSources: "Data sources",
    footerDisclaimerLabel: "Disclaimer:",
    footerDisclaimerText:
      "Recommendations are preliminary matches from a MyScheme snapshot. Always verify eligibility on official government portals.",
    lastRefreshedLabel: "Page last refreshed:",
    schemesLoadedLabel: "schemes loaded",
    visualGuideBadge: "Picture + Voice Guide",
    visualGuideTitle: "Easy Visual Guide (Tap a Picture)",
    visualGuideSubtitle:
      "Designed for everyone — tap a picture card to discover matching schemes with document icons, flowchart steps, and audio guidance.",
    visualResultsSuffix: "Step-by-Step Flowcharts",
    fullDetailsReviews: "Full Details & Reviews",
    listenAloud: "Listen",
    stopAudio: "Stop",
    flowchartTitle: "Visual Flowchart: Requirements & How to Apply",
    stepEligibility: "1. Who Can Apply",
    stepDocuments: "2. Documents Needed",
    stepApply: "3. How to Apply",
    stepBenefit: "4. Benefit You Get",
    nodeStart: "START",
    nodeEligibility: "Eligibility",
    nodeDocuments: "Documents",
    nodePortal: "Portal / Office",
    nodeFillForm: "Fill Form",
    nodeSubmit: "Submit",
    nodeTrack: "Track Status",
    nodeBenefit: "Benefit",
    qStart: "Start Here",
    q1Who: "1. Who can apply?",
    q2Benefits: "2. What benefits are available?",
    q3Docs: "3. What documents are required?",
    q4Where: "4. Where should the applicant apply?",
    q5Process: "5. How does the application process work?",
    q6After: "6. What happens after submission?",
    q7Track: "7. How can the applicant check application status?",
    printBtn: "Print",
    saveGuideBtn: "Save Guide",
    reviewsTitle: "Citizen Reviews & Feedback",
    reviewsSubtitle: "Community feedback — unverified citizen experiences, separate from official government rules.",
    reviewsNotice: "Citizen Experiences Only: Reviews reflect personal user experiences and are NOT official government eligibility statements.",
    writeReview: "Share your experience with this scheme",
    submitReview: "Submit Review",
    liveUpdatesTitle: "Live Scheme Updates & New Additions",
    liveUpdatesSubtitle: "Automatically updates as new schemes or revisions are added to the catalogue.",
    refreshUpdates: "Refresh",
    newBadge: "NEW",
    updatedBadge: "UPDATED",
    askAiButton: "Ask AI about this scheme",
    viewFlowchart: "Visual Flowchart",
    flowchartAndDetails: "Flowchart & Details",
    fullGuidePage: "Full Guide Page",
    officialPage: "Official page",
    privacyShort: "No Aadhaar, bank details, or phone numbers required.",
    assistantTitle: "Sahayak AI Assistant",
    assistantSubtitle: "Instant scheme search & eligibility Q&A",
    assistantWidgetOpen: "Ask Sahayak AI",
    assistantWidgetClose: "Hide Assistant",
    assistantPageBadge: "Conversational Advisor",
    assistantPageSubtitle:
      "Tell the assistant about yourself in plain language — your state, age, occupation, or support needed — and get instant matches with visual flowcharts.",
    assistantReset: "Reset",
    assistantActiveProfile: "Active profile:",
    assistantViewRanked: "View Ranked Results",
    assistantPlaceholder: "Ask about schemes, eligibility, documents…",
    assistantSend: "Send",
    assistantSearching: "Searching welfare scheme catalogue…",
    assistantWelcome:
      "Namaste! I am your **Sahayak AI Assistant**. Describe your situation (state, age, occupation, and support needed) or ask about any scheme's eligibility, benefits, and required documents.",
    assistantSidebarTitle: "Detected Citizen Profile",
    assistantSidebarEmpty: "As you chat with the assistant, your state, age, occupation, and needs are detected automatically.",
    assistantTipsTitle: "What you can ask",
    assistantPrivacyTitle: "Privacy Guarantee",
    findBackHome: "Back to home",
    findTitleNew: "Tell us about yourself",
    findTitleEdit: "Edit your profile",
    findSubtitle:
      "Answer only what you are comfortable sharing. Every field except state, age and support needed is optional.",
    formState: "State or Union Territory *",
    formAge: "Age *",
    formGender: "Gender",
    formEducation: "Education",
    formOccupation: "Occupation",
    formIncome: "Annual family income",
    formResidence: "Area of residence",
    formCategory: "Social category",
    formDisability: "I have a disability (Divyang)",
    formSupport: "What kind of support are you looking for? *",
    formSubmit: "Find My Schemes",
    formReset: "Reset",
    explorerTitle: "Browse all schemes",
    explorerSubtitle: "Search, filter by state or category, and open any scheme's visual flowchart and official portal.",
    explorerSearch: "Search schemes",
    explorerSearchPlaceholder: "e.g., scholarship, farmer, West Bengal, pension…",
    resultsTitle: "Your recommendations",
    resultsModify: "Modify profile",
    resultsRerun: "Rerun",
    resultsWhyRelevant: "Why it may be relevant",
    resultsBenefits: "Benefits (from source data)",
  },
  bn: {
    brandSubtitle: "সরকারি কল্যাণ প্রকল্প সহায়ক",
    navHome: "হোম",
    navFind: "প্রকল্প খুঁজুন",
    navAssistant: "AI সহায়ক",
    navVisualGuide: "চিত্র গাইড",
    navBrowse: "সব প্রকল্প",
    navDemo: "ডেমো প্রোফাইল",
    navAdmin: "অ্যাডমিন",
    heroBadge: "ডিজিটাল জনসেবা · বহুভাষিক ও চিত্র সহায়তা",
    heroTitle1: "সরকারি কল্যাণ প্রকল্প খুঁজুন",
    heroTitle2: "যার জন্য আপনি যোগ্য হতে পারেন",
    heroSubtitle:
      "সহায়ক AI হাজার হাজার কেন্দ্রীয় ও রাজ্য প্রকল্প সহজ ফ্লোচার্ট, ভয়েস গাইড এবং AI চ্যাটের মাধ্যমে দেখায় — সম্পূর্ণ ব্যক্তিগত ও বিনামূল্যে।",
    heroCtaFind: "আমার প্রকল্প খুঁজুন",
    heroCtaVisual: "সহজ চিত্র গাইড",
    heroCtaAssistant: "AI সহায়ককে জিজ্ঞাসা করুন",
    heroCtaBrowse: "সব প্রকল্প দেখুন",
    statCatalogue: "মোট প্রকল্প",
    statCentral: "কেন্দ্রীয় প্রকল্প",
    statStates: "রাজ্য ও কেন্দ্রশাসিত অঞ্চল",
    simTitle: "লাইভ ম্যাচ প্রিভিউ দেখুন",
    simSubtitle: "একটি উদাহরণ নাগরিক প্রোফাইল বেছে নিন — আসল র‍্যাঙ্কিং ইঞ্জিন সরাসরি ফলাফল দেখাবে।",
    simPlaceholder: "সেরা ম্যাচ দেখতে উপরে একটি প্রোফাইল বেছে নিন।",
    simLoading: "প্রকল্প খোঁজা হচ্ছে…",
    simTopMatches: "সেরা মিল:",
    simSeeFull: "সম্পূর্ণ ফলাফল দেখুন",
    disclaimerImportant: "গুরুত্বপূর্ণ:",
    disclaimerBanner:
      "এগুলো প্রাথমিক তথ্য-ভিত্তিক মিল, চূড়ান্ত যোগ্যতার সিদ্ধান্ত নয়। এটি কোনো সরকারি ওয়েবসাইট নয় — আবেদনের আগে অফিসিয়াল পোর্টালে যাচাই করুন।",
    howItWorksTitle: "সহায়ক AI কীভাবে কাজ করে",
    step1Title: "১. আপনার তথ্য দিন",
    step1Body: "আপনার রাজ্য, বয়স, পেশা ও কী ধরনের সাহায্য দরকার তা জানান। আধার, ব্যাংক বা ফোন নম্বর কখনোই লাগে না।",
    step2Title: "২. আমরা প্রকল্প সাজাই",
    step2Body: "স্বচ্ছ র‍্যাঙ্কিং ইঞ্জিন সব প্রকল্প যাচাই করে স্কোর ও কারণ দেখায় — চাহিদা, রাজ্য, বয়স ও আয় অনুযায়ী।",
    step3Title: "৩. যাচাই করে আবেদন করুন",
    step3Body: "প্রতিটি প্রকল্পের ভিজ্যুয়াল ফ্লোচার্ট, প্রয়োজনীয় কাগজপত্র ও অফিসিয়াল লিংক দেখে সরকারি মাধ্যমে আবেদন করুন।",
    demoModeTitle: "ডেমো মোড",
    demoModeSubtitle: "পাঁচটি উদাহরণ নাগরিক প্রোফাইল — সব ফলাফল লাইভ ডেটা থেকে হিসাব করা হয়।",
    demoOpenBtn: "ডেমো প্রোফাইল দেখুন",
    dataTitle: "তথ্যের উৎস",
    dataBody:
      "এই তালিকাটি অফিসিয়াল MyScheme.gov.in পোর্টালের Apache-2.0 কমিউনিটি স্ন্যাপশট। কোনো তথ্য না থাকলে তা স্পষ্টভাবে জানানো হয় — সর্বদা সরকারি পোর্টালে নিশ্চিত করুন।",
    footerAbout:
      "ভারতীয় নাগরিকদের জন্য ভিজ্যুয়াল ফ্লোচার্ট, ভয়েস গাইড ও বহুভাষিক AI-সহ একটি সহজ প্রকল্প সন্ধান মাধ্যম। এটি কোনো সরকারি ওয়েবসাইট নয়।",
    footerPrivacyLabel: "গোপনীয়তা:",
    footerPrivacyText:
      "সহায়ক AI কখনো আধার, ব্যাংক তথ্য বা ফোন নম্বর চায় না এবং সার্ভারে কোনো ব্যক্তিগত প্রোফাইল সংরক্ষণ করে না।",
    footerExplore: "দেখুন",
    footerSources: "তথ্যের উৎস",
    footerDisclaimerLabel: "সতর্কতা:",
    footerDisclaimerText:
      "সুপারিশগুলো প্রাথমিক নির্দেশিকা মাত্র। আবেদনের আগে সর্বদা অফিসিয়াল সরকারি পোর্টালে যাচাই করুন।",
    lastRefreshedLabel: "পেজটি সর্বশেষ রিফ্রেশ হয়েছে:",
    schemesLoadedLabel: "টি প্রকল্প লোড হয়েছে",
    visualGuideBadge: "ছবি + ভয়েস গাইড",
    visualGuideTitle: "সহজ চিত্র গাইড (ছবিতে ট্যাপ করুন)",
    visualGuideSubtitle:
      "সবার জন্য সহজ — না লিখেই ছবিতে ট্যাপ করে প্রয়োজনীয় কাগজপত্র, ফ্লোচার্ট ধাপ এবং অডিও গাইড দেখুন।",
    visualResultsSuffix: "ধাপে ধাপে ফ্লোচার্ট",
    fullDetailsReviews: "বিস্তারিত ও মতামত",
    listenAloud: "শুনুন",
    stopAudio: "থামান",
    flowchartTitle: "ভিজ্যুয়াল ফ্লোচার্ট: যোগ্যতা, কাগজপত্র ও আবেদনের ধাপ",
    stepEligibility: "১. কারা আবেদন করতে পারবেন",
    stepDocuments: "২. প্রয়োজনীয় নথিপত্র",
    stepApply: "৩. কীভাবে আবেদন করবেন",
    stepBenefit: "৪. প্রাপ্ত সুবিধা",
    nodeStart: "শুরু",
    nodeEligibility: "যোগ্যতা",
    nodeDocuments: "কাগজপত্র",
    nodePortal: "পোর্টাল / অফিস",
    nodeFillForm: "ফর্ম পূরণ",
    nodeSubmit: "জমা দিন",
    nodeTrack: "স্ট্যাটাস দেখুন",
    nodeBenefit: "সুবিধা",
    qStart: "এখান থেকে শুরু করুন",
    q1Who: "১. কারা আবেদন করতে পারবেন?",
    q2Benefits: "২. কী কী সুবিধা পাওয়া যায়?",
    q3Docs: "৩. কী কী কাগজপত্র প্রয়োজন?",
    q4Where: "৪. কোথায় আবেদন করতে হবে?",
    q5Process: "৫. আবেদনের প্রক্রিয়া কীভাবে কাজ করে?",
    q6After: "৬. জমা দেওয়ার পরে কী হয়?",
    q7Track: "৭. আবেদনের অবস্থা (Status) কীভাবে দেখবেন?",
    printBtn: "প্রিন্ট",
    saveGuideBtn: "গাইড সেভ করুন",
    reviewsTitle: "নাগরিক মতামত ও অভিজ্ঞতা",
    reviewsSubtitle: "এটি নাগরিকদের ব্যক্তিগত অভিজ্ঞতা — সরকারি নিয়মাবলী থেকে আলাদা।",
    reviewsNotice: "শুধুমাত্র নাগরিক অভিজ্ঞতা: নিচের মতামতগুলো ব্যবহারকারীদের ব্যক্তিগত অভিজ্ঞতা, এগুলো সরকারি অনুমোদন বা অফিসিয়াল তথ্য নয়।",
    writeReview: "এই প্রকল্প সম্পর্কে আপনার অভিজ্ঞতা লিখুন",
    submitReview: "মতামত জমা দিন",
    liveUpdatesTitle: "সাম্প্রতিক প্রকল্প আপডেট ও নতুন সংযোজন",
    liveUpdatesSubtitle: "নতুন প্রকল্প যোগ বা আপডেট হলেই এখানে সরাসরি দেখা যায়।",
    refreshUpdates: "রিফ্রেশ",
    newBadge: "নতুন",
    updatedBadge: "আপডেট",
    askAiButton: "AI কে জিজ্ঞাসা করুন",
    viewFlowchart: "ফ্লোচার্ট দেখুন",
    flowchartAndDetails: "ফ্লোচার্ট ও বিস্তারিত",
    fullGuidePage: "সম্পূর্ণ গাইড পেজ",
    officialPage: "অফিসিয়াল পেজ",
    privacyShort: "আধার, ব্যাংক তথ্য বা ফোন নম্বরের প্রয়োজন নেই।",
    assistantTitle: "সহায়ক AI সহায়ক",
    assistantSubtitle: "তাৎক্ষণিক প্রকল্প খোঁজা ও প্রশ্নোত্তর",
    assistantWidgetOpen: "সহায়ক AI-কে জিজ্ঞাসা করুন",
    assistantWidgetClose: "সহায়ক বন্ধ করুন",
    assistantPageBadge: "কথোপকথন সহায়ক",
    assistantPageSubtitle:
      "আপনার রাজ্য, বয়স, পেশা ও প্রয়োজনীয় সাহায্যের কথা সাধারণ ভাষায় লিখুন বা বলুন — সাথে সাথে উপযুক্ত প্রকল্প ও ফ্লোচার্ট পান।",
    assistantReset: "রিসেট",
    assistantActiveProfile: "সক্রিয় প্রোফাইল:",
    assistantViewRanked: "সম্পূর্ণ ফলাফল দেখুন",
    assistantPlaceholder: "প্রকল্প, যোগ্যতা বা কাগজপত্র সম্পর্কে লিখুন…",
    assistantSend: "পাঠান",
    assistantSearching: "প্রকল্পের তালিকা খোঁজা হচ্ছে…",
    assistantWelcome:
      "নমস্কার! আমি আপনার **সহায়ক AI**। আপনার রাজ্য, বয়স, পেশা ও কী সাহায্য প্রয়োজন তা লিখুন বা মাইক বাটনে বলুন — আমি উপযুক্ত সরকারি প্রকল্প খুঁজে দেব।",
    assistantSidebarTitle: "সনাক্ত করা প্রোফাইল",
    assistantSidebarEmpty: "আপনি চ্যাট করলে আপনার রাজ্য, বয়স, পেশা ও চাহিদা স্বয়ংক্রিয়ভাবে এখানে দেখা যাবে।",
    assistantTipsTitle: "কী কী জিজ্ঞাসা করতে পারেন",
    assistantPrivacyTitle: "গোপনীয়তার নিশ্চয়তা",
    findBackHome: "হোমে ফিরে যান",
    findTitleNew: "আপনার সম্পর্কে জানান",
    findTitleEdit: "প্রোফাইল সম্পাদনা করুন",
    findSubtitle: "রাজ্য, বয়স এবং প্রয়োজনীয় সাহায্য ছাড়া বাকি তথ্য ঐচ্ছিক। কোনো তথ্য সার্ভারে সংরক্ষণ করা হয় না।",
    formState: "রাজ্য বা কেন্দ্রশাসিত অঞ্চল *",
    formAge: "বয়স *",
    formGender: "লিঙ্গ",
    formEducation: "শিক্ষাগত যোগ্যতা",
    formOccupation: "পেশা",
    formIncome: "বার্ষিক পারিবারিক আয়",
    formResidence: "এলাকার ধরন (গ্রাম / শহর)",
    formCategory: "সামাজিক শ্রেণি",
    formDisability: "আমার প্রতিবন্ধকতা আছে (দিব্যাঙ্গ)",
    formSupport: "আপনার কী ধরনের সাহায্য প্রয়োজন? *",
    formSubmit: "আমার প্রকল্প খুঁজুন",
    formReset: "মুছে ফেলুন",
    explorerTitle: "সব প্রকল্প দেখুন",
    explorerSubtitle: "রাজ্য বা বিভাগ অনুযায়ী খুঁজুন এবং প্রতিটি প্রকল্পের ভিজ্যুয়াল ফ্লোচার্ট ও অফিসিয়াল লিংক দেখুন।",
    explorerSearch: "প্রকল্প খুঁজুন",
    explorerSearchPlaceholder: "যেমন: scholarship, farmer, West Bengal, pension…",
    resultsTitle: "আপনার জন্য সুপারিশকৃত প্রকল্প",
    resultsModify: "প্রোফাইল বদলান",
    resultsRerun: "আবার খুঁজুন",
    resultsWhyRelevant: "কেন এটি উপযুক্ত হতে পারে",
    resultsBenefits: "সুবিধা (মূল তথ্য থেকে)",
  },
  hi: {
    brandSubtitle: "सरकारी कल्याण योजना सलाहकार",
    navHome: "होम",
    navFind: "योजना खोजें",
    navAssistant: "AI सहायक",
    navVisualGuide: "चित्र गाइड",
    navBrowse: "सभी योजनाएँ",
    navDemo: "डेमो प्रोफ़ाइल",
    navAdmin: "एडमिन",
    heroBadge: "डिजिटल जन सेवा · बहुभाषी और चित्र सहायता",
    heroTitle1: "सरकारी कल्याण योजनाएँ खोजें",
    heroTitle2: "जिनके लिए आप पात्र हो सकते हैं",
    heroSubtitle:
      "सहायक AI हजारों केंद्र और राज्य योजनाओं को सरल फ़्लोचार्ट, आवाज़ सहायता और AI चैट के साथ दिखाता है — पूरी तरह निजी और मुफ़्त।",
    heroCtaFind: "मेरी योजनाएँ खोजें",
    heroCtaVisual: "आसान चित्र गाइड",
    heroCtaAssistant: "AI सहायक से पूछें",
    heroCtaBrowse: "सभी योजनाएँ देखें",
    statCatalogue: "कुल योजनाएँ",
    statCentral: "केंद्रीय योजनाएँ",
    statStates: "राज्य और केंद्र शासित प्रदेश",
    simTitle: "लाइव मैच प्रीव्यू देखें",
    simSubtitle: "एक उदाहरण नागरिक चुनें — असली रैंकिंग इंजन तुरंत परिणाम दिखाएगा।",
    simPlaceholder: "शीर्ष मिलान देखने के लिए ऊपर एक प्रोफ़ाइल चुनें।",
    simLoading: "योजनाएँ खोजी जा रही हैं…",
    simTopMatches: "प्रमुख मिलान:",
    simSeeFull: "पूरे परिणाम देखें",
    disclaimerImportant: "महत्वपूर्ण:",
    disclaimerBanner:
      "ये प्रारंभिक पाठ-आधारित मिलान हैं, पात्रता का अंतिम निर्णय नहीं। यह सरकारी वेबसाइट नहीं है — आवेदन से पहले आधिकारिक पोर्टल पर जांचें।",
    howItWorksTitle: "सहायक AI कैसे काम करता है",
    step1Title: "1. अपनी जानकारी दें",
    step1Body: "अपना राज्य, उम्र, पेशा और ज़रूरी मदद बताएं। आधार, बैंक खाता या फ़ोन नंबर कभी नहीं मांगा जाता।",
    step2Title: "2. हम योजनाएँ रैंक करते हैं",
    step2Body: "पारदर्शी इंजन सभी योजनाओं को जांचता है और स्कोर व कारण दिखाता है — ज़रूरत, राज्य, उम्र और आय के आधार पर।",
    step3Title: "3. जांचें और आवेदन करें",
    step3Body: "हर योजना का विज़ुअल फ़्लोचार्ट, दस्तावेज़ और आधिकारिक लिंक देखें और सरकारी पोर्टल से आवेदन करें।",
    demoModeTitle: "डेमो मोड",
    demoModeSubtitle: "पाँच उदाहरण नागरिक प्रोफ़ाइल — परिणाम हमेशा लाइव डेटा से निकाले जाते हैं।",
    demoOpenBtn: "डेमो प्रोफ़ाइल खोलें",
    dataTitle: "डेटा का स्रोत",
    dataBody:
      "यह सूची आधिकारिक MyScheme.gov.in पोर्टल के Apache-2.0 स्नैपशॉट पर आधारित है। जो जानकारी उपलब्ध नहीं है उसे स्पष्ट दिखाया जाता है — हमेशा आधिकारिक पोर्टल पर जांचें।",
    footerAbout:
      "भारतीय नागरिकों के लिए विज़ुअल फ़्लोचार्ट, आवाज़ सहायता और बहुभाषी AI के साथ सरकारी योजनाओं को खोजने का सरल माध्यम।",
    footerPrivacyLabel: "गोपनीयता:",
    footerPrivacyText:
      "सहायक AI कभी आधार, बैंक विवरण या फ़ोन नंबर नहीं मांगता और सर्वर पर कोई प्रोफ़ाइल सेव नहीं करता।",
    footerExplore: "देखें",
    footerSources: "डेटा स्रोत",
    footerDisclaimerLabel: "अस्वीकरण:",
    footerDisclaimerText:
      "सिफारिशें केवल प्रारंभिक जानकारी हैं। आवेदन से पहले आधिकारिक सरकारी पोर्टल पर नियम अवश्य जांचें।",
    lastRefreshedLabel: "पेज अंतिम बार रीफ्रेश हुआ:",
    schemesLoadedLabel: "योजनाएँ लोड की गईं",
    visualGuideBadge: "चित्र + आवाज़ गाइड",
    visualGuideTitle: "आसान चित्र गाइड (चित्र पर टैप करें)",
    visualGuideSubtitle:
      "हर नागरिक के लिए आसान — बिना टाइप किए चित्र चुनें और दस्तावेज़, फ़्लोचार्ट चरण व आवाज़ गाइड देखें।",
    visualResultsSuffix: "चरण-दर-चरण फ़्लोचार्ट",
    fullDetailsReviews: "पूरा विवरण और समीक्षा",
    listenAloud: "सुनें",
    stopAudio: "रोकें",
    flowchartTitle: "विज़ुअल फ़्लोचार्ट: पात्रता, दस्तावेज़ और आवेदन प्रक्रिया",
    stepEligibility: "1. कौन आवेदन कर सकता है",
    stepDocuments: "2. ज़रूरी दस्तावेज़",
    stepApply: "3. आवेदन कैसे करें",
    stepBenefit: "4. मिलने वाला लाभ",
    nodeStart: "शुरू",
    nodeEligibility: "पात्रता",
    nodeDocuments: "दस्तावेज़",
    nodePortal: "पोर्टल / कार्यालय",
    nodeFillForm: "फ़ॉर्म भरें",
    nodeSubmit: "जमा करें",
    nodeTrack: "स्थिति देखें",
    nodeBenefit: "लाभ",
    qStart: "यहाँ से शुरू करें",
    q1Who: "1. कौन आवेदन कर सकता है?",
    q2Benefits: "2. क्या लाभ मिलते हैं?",
    q3Docs: "3. कौन से दस्तावेज़ चाहिए?",
    q4Where: "4. आवेदन कहाँ करना है?",
    q5Process: "5. आवेदन की प्रक्रिया कैसे होती है?",
    q6After: "6. जमा करने के बाद क्या होता है?",
    q7Track: "7. आवेदन की स्थिति (Status) कैसे जांचें?",
    printBtn: "प्रिंट",
    saveGuideBtn: "गाइड सेव करें",
    reviewsTitle: "नागरिक समीक्षा और अनुभव",
    reviewsSubtitle: "यह नागरिकों के व्यक्तिगत अनुभव हैं — आधिकारिक सरकारी नियम नहीं।",
    reviewsNotice: "केवल नागरिक अनुभव: नीचे दी गई समीक्षाएँ उपयोगकर्ताओं के व्यक्तिगत अनुभव हैं, आधिकारिक सरकारी जानकारी नहीं।",
    writeReview: "इस योजना के बारे में अपना अनुभव साझा करें",
    submitReview: "समीक्षा भेजें",
    liveUpdatesTitle: "ताज़ा योजना अपडेट और नई योजनाएँ",
    liveUpdatesSubtitle: "जैसे ही नई योजनाएँ जुड़ती या अपडेट होती हैं, यहाँ तुरंत दिखाई देती हैं।",
    refreshUpdates: "ताज़ा करें",
    newBadge: "नया",
    updatedBadge: "अपडेट",
    askAiButton: "AI से पूछें",
    viewFlowchart: "फ़्लोचार्ट देखें",
    flowchartAndDetails: "फ़्लोचार्ट और विवरण",
    fullGuidePage: "पूरा गाइड पेज",
    officialPage: "आधिकारिक पेज",
    privacyShort: "आधार, बैंक खाता या फ़ोन नंबर की कोई आवश्यकता नहीं।",
    assistantTitle: "सहायक AI सहायक",
    assistantSubtitle: "तुरंत योजना खोज और प्रश्नोत्तर",
    assistantWidgetOpen: "सहायक AI से पूछें",
    assistantWidgetClose: "सहायक बंद करें",
    assistantPageBadge: "संवादात्मक सलाहकार",
    assistantPageSubtitle:
      "अपना राज्य, उम्र, काम और ज़रूरत सरल भाषा में लिखें या बोलें — तुरंत योजनाएँ और फ़्लोचार्ट पाएं।",
    assistantReset: "रीसेट",
    assistantActiveProfile: "सक्रिय प्रोफ़ाइल:",
    assistantViewRanked: "रैंक किए गए परिणाम देखें",
    assistantPlaceholder: "योजनाओं, पात्रता या दस्तावेज़ों के बारे में पूछें…",
    assistantSend: "भेजें",
    assistantSearching: "योजना सूची खोजी जा रही है…",
    assistantWelcome:
      "नमस्ते! मैं आपका **सहायक AI** हूँ। अपना राज्य, उम्र, पेशा और ज़रूरी मदद लिखें या माइक बटन से बोलें — मैं उपयुक्त सरकारी योजनाएँ खोज दूँगा।",
    assistantSidebarTitle: "पहचानी गई प्रोफ़ाइल",
    assistantSidebarEmpty: "चैट करने पर आपका राज्य, उम्र, काम और ज़रूरतें अपने आप यहाँ दिखाई देंगी।",
    assistantTipsTitle: "आप क्या पूछ सकते हैं",
    assistantPrivacyTitle: "गोपनीयता की गारंटी",
    findBackHome: "होम पर वापस जाएं",
    findTitleNew: "अपने बारे में बताएं",
    findTitleEdit: "अपनी प्रोफ़ाइल बदलें",
    findSubtitle: "राज्य, उम्र और ज़रूरी मदद के अलावा बाकी सभी जानकारी वैकल्पिक है।",
    formState: "राज्य या केंद्र शासित प्रदेश *",
    formAge: "उम्र *",
    formGender: "लिंग",
    formEducation: "शिक्षा",
    formOccupation: "पेशा / व्यवसाय",
    formIncome: "वार्षिक पारिवारिक आय",
    formResidence: "निवास क्षेत्र (ग्रामीण / शहरी)",
    formCategory: "सामाजिक वर्ग",
    formDisability: "दिव्यांगजन (Disability)",
    formSupport: "आपको किस तरह की सहायता चाहिए? *",
    formSubmit: "मेरी योजनाएँ खोजें",
    formReset: "रीसेट",
    explorerTitle: "सभी योजनाएँ देखें",
    explorerSubtitle: "राज्य या श्रेणी के अनुसार खोजें और हर योजना का विज़ुअल फ़्लोचार्ट व आधिकारिक लिंक देखें।",
    explorerSearch: "योजना खोजें",
    explorerSearchPlaceholder: "जैसे: scholarship, farmer, West Bengal, pension…",
    resultsTitle: "आपके लिए सुझाई गई योजनाएँ",
    resultsModify: "प्रोफ़ाइल बदलें",
    resultsRerun: "फिर से खोजें",
    resultsWhyRelevant: "यह क्यों उपयुक्त हो सकती है",
    resultsBenefits: "लाभ (स्रोत डेटा से)",
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.en;

const EXTRA_LANG_OVERRIDES: Partial<Record<AppLanguage, Partial<Record<TranslationKey, string>>>> = {
  ta: {
    navHome: "முகப்பு",
    navFind: "திட்டங்கள் தேடு",
    navAssistant: "AI உதவியாளர்",
    navVisualGuide: "பட வழிகாட்டி",
    navBrowse: "அனைத்து திட்டங்கள்",
    navDemo: "மாதிரி சுயவிவரம்",
    navAdmin: "நிர்வாகி",
    heroTitle1: "அரசு நலத்திட்டங்களை கண்டறியுங்கள்",
    heroTitle2: "நீங்கள் தகுதியான திட்டங்கள்",
    heroCtaFind: "என் திட்டங்களை தேடு",
    heroCtaVisual: "எளிய பட வழிகாட்டி",
    heroCtaAssistant: "AI உதவியாளரிடம் கேளுங்கள்",
    heroCtaBrowse: "அனைத்து திட்டங்கள்",
    listenAloud: "கேளுங்கள்",
    stopAudio: "நிறுத்து",
    viewFlowchart: "வரைபடம் பார்",
  },
  mr: {
    navHome: "मुख्यपृष्ठ",
    navFind: "योजना शोधा",
    navAssistant: "AI सहाय्यक",
    navVisualGuide: "चित्र मार्गदर्शक",
    navBrowse: "सर्व योजना",
    navDemo: "डेमो प्रोफाइल",
    navAdmin: "प्रशासन",
    heroTitle1: "सरकारी कल्याण योजना शोधा",
    heroTitle2: "ज्यासाठी तुम्ही पात्र असू शकता",
    heroCtaFind: "माझ्या योजना शोधा",
    heroCtaVisual: "सोपे चित्र मार्गदर्शक",
    heroCtaAssistant: "AI सहाय्यकाला विचारा",
    heroCtaBrowse: "सर्व योजना पहा",
    listenAloud: "ऐका",
    stopAudio: "थांबा",
    viewFlowchart: "फ्लोचार्ट पहा",
  },
  te: {
    navHome: "హోమ్",
    navFind: "పథకాలు వెతకండి",
    navAssistant: "AI సహాయకుడు",
    navVisualGuide: "చిత్ర మార్గదర్శి",
    navBrowse: "అన్ని పథకాలు",
    navDemo: "డెమో ప్రొఫైల్స్",
    navAdmin: "అడ్మిన్",
    heroTitle1: "ప్రభుత్వ సంక్షేమ పథకాలను కనుగొనండి",
    heroTitle2: "మీరు అర్హులు కాగల పథకాలు",
    heroCtaFind: "నా పథకాలు వెతకండి",
    heroCtaVisual: "సులభ చిత్ర మార్గదర్శి",
    heroCtaAssistant: "AI సహాయకుడిని అడగండి",
    heroCtaBrowse: "అన్ని పథకాలు చూడండి",
    listenAloud: "వినండి",
    stopAudio: "ఆపండి",
    viewFlowchart: "ఫ్లోచార్ట్ చూడండి",
  },
};

const DOC_TRANSLATIONS: Record<string, { bn: [string, string]; hi: [string, string] }> = {
  aadhaar: { bn: ["আধার কার্ড", "পরিচয়পত্র"], hi: ["आधार कार्ड", "पहचान पत्र"] },
  bank: { bn: ["ব্যাংক পাসবুক", "টাকা পাওয়ার জন্য"], hi: ["बैंक पासबुक", "सीधे पैसे के लिए"] },
  photo: { bn: ["পাসপোর্ট ছবি", "২টি সাম্প্রতিক ছবি"], hi: ["पासपोर्ट फ़ोटो", "2 हालिया फ़ोटो"] },
  income: { bn: ["আয় / BPL সনদ", "পারিবারিক আয়ের প্রমাণ"], hi: ["आय / BPL प्रमाणपत्र", "पारिवारिक आय"] },
  residence: { bn: ["ঠিকানা / আবাসিক সনদ", "রাজ্যের বাসিন্দা প্রমাণ"], hi: ["निवास प्रमाणपत्र", "पते का प्रमाण"] },
  caste: { bn: ["জাতিগত সনদ", "SC / ST / OBC প্রমাণ"], hi: ["जाति प्रमाणपत्र", "SC / ST / OBC"] },
  land: { bn: ["জমির কাগজপত্র", "চাষের জমির রেকর্ড"], hi: ["ज़मीन के कागज़", "खसरा / खतौनी"] },
  education: { bn: ["স্কুল / কলেজ আইডি", "মার্কশিট বা ভর্তি রসিদ"], hi: ["स्कूल / कॉलेज ID", "मार्कशीट या प्रवेश"] },
  ration: { bn: ["রেশন কার্ড", "পারিবারিক কার্ড"], hi: ["राशन कार्ड", "परिवार कार्ड"] },
  age: { bn: ["বয়স / জন্ম সনদ", "বয়সের প্রমাণপত্র"], hi: ["आयु / जन्म प्रमाण", "जन्म तिथि प्रमाण"] },
  medical: { bn: ["মেডিকেল / UDID সনদ", "ডাক্তার বা হাসপাতালের নথি"], hi: ["मेडिकल / UDID कार्ड", "अस्पताल प्रमाण"] },
  "id-proof": { bn: ["পরিচয়পত্র", "আধার / ভোটার কার্ড"], hi: ["पहचान पत्र", "आधार / वोटर ID"] },
  form: { bn: ["আবেদন ফর্ম", "অফিসিয়াল পোর্টাল দেখুন"], hi: ["आवेदन फ़ॉर्म", "पोर्टल पर जांचें"] },
};

const ASSISTANT_STARTERS: Record<AppLanguage, string[]> = {
  en: [
    "I am a 19-year-old female student in Bihar looking for scholarships",
    "Farmer schemes in West Bengal",
    "Senior citizen pension schemes",
    "Healthcare insurance schemes for low-income families",
  ],
  bn: [
    "আমি পশ্চিমবঙ্গের একজন কৃষক, ফসলের সাহায্য চাই",
    "বিহারের ছাত্রীর জন্য স্কলারশিপ প্রকল্প",
    "বয়স্ক পেনশন প্রকল্প দেখান",
    "পরিবারের জন্য স্বাস্থ্য বিমা প্রকল্প",
  ],
  hi: [
    "मैं बिहार की 19 वर्षीय छात्रा हूँ, छात्रवृत्ति चाहिए",
    "पश्चिम बंगाल के किसान के लिए योजनाएँ",
    "वरिष्ठ नागरिक पेंशन योजनाएँ",
    "परिवार के लिए स्वास्थ्य बीमा योजनाएँ",
  ],
  ta: [
    "I am a 19-year-old female student in Bihar looking for scholarships",
    "Farmer schemes in West Bengal",
    "Senior citizen pension schemes",
    "Healthcare insurance schemes for low-income families",
  ],
  mr: [
    "I am a 19-year-old female student in Bihar looking for scholarships",
    "Farmer schemes in West Bengal",
    "Senior citizen pension schemes",
    "Healthcare insurance schemes for low-income families",
  ],
  te: [
    "I am a 19-year-old female student in Bihar looking for scholarships",
    "Farmer schemes in West Bengal",
    "Senior citizen pension schemes",
    "Healthcare insurance schemes for low-income families",
  ],
};

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  t: (key: TranslationKey) => string;
  translateDoc: (id: string, fallbackLabel: string, fallbackHint: string) => { label: string; hint: string };
  assistantStarters: string[];
  speechLocale: string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);
const LANG_STORAGE_KEY = "sahayak:lang";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY) as AppLanguage | null;
      if (saved && LANGUAGES.some((l) => l.code === saved)) return saved;
    } catch {
      // ignore storage errors
    }
    return "en";
  });

  const setLang = useCallback((next: AppLanguage) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = useCallback(
    (key: TranslationKey): string => {
      if (lang === "en" || lang === "bn" || lang === "hi") {
        return TRANSLATIONS[lang][key] ?? TRANSLATIONS.en[key];
      }
      return EXTRA_LANG_OVERRIDES[lang]?.[key] ?? TRANSLATIONS.en[key];
    },
    [lang],
  );

  const translateDoc = useCallback(
    (id: string, fallbackLabel: string, fallbackHint: string) => {
      if (lang === "bn" || lang === "hi") {
        const entry = DOC_TRANSLATIONS[id]?.[lang];
        if (entry) return { label: entry[0], hint: entry[1] };
      }
      return { label: fallbackLabel, hint: fallbackHint };
    },
    [lang],
  );

  const speechLocale = LANGUAGES.find((l) => l.code === lang)?.speechLocale ?? "en-IN";
  const assistantStarters = ASSISTANT_STARTERS[lang] ?? ASSISTANT_STARTERS.en;

  return (
    <LanguageContext.Provider
      value={{ lang, setLang, t, translateDoc, assistantStarters, speechLocale }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }
  return ctx;
}

export function speakText(text: string, locale = "en-IN", onEnd?: () => void): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  try {
    window.speechSynthesis.cancel();
    const cleaned = text.replace(/\*\*/g, "").replace(/_/g, "").replace(/\s+/g, " ").trim();
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = locale;
    utterance.rate = 0.95;
    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
