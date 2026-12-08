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
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी", speechLocale: "hi-IN" },
  { code: "bn", label: "Bengali", nativeLabel: "বাংলা", speechLocale: "bn-IN" },
  { code: "ta", label: "Tamil", nativeLabel: "தமிழ்", speechLocale: "ta-IN" },
  { code: "mr", label: "Marathi", nativeLabel: "मराठी", speechLocale: "mr-IN" },
  { code: "te", label: "Telugu", nativeLabel: "తెలుగు", speechLocale: "te-IN" },
];

type TranslationDict = {
  navHome: string;
  navFind: string;
  navAssistant: string;
  navVisualGuide: string;
  navBrowse: string;
  navDemo: string;
  navAdmin: string;
  heroBadge: string;
  heroTitle1: string;
  heroTitle2: string;
  heroSubtitle: string;
  heroCtaFind: string;
  heroCtaVisual: string;
  heroCtaAssistant: string;
  heroCtaBrowse: string;
  howItWorksTitle: string;
  visualGuideTitle: string;
  visualGuideSubtitle: string;
  listenAloud: string;
  stopAudio: string;
  flowchartTitle: string;
  stepEligibility: string;
  stepDocuments: string;
  stepApply: string;
  stepBenefit: string;
  reviewsTitle: string;
  writeReview: string;
  submitReview: string;
  liveUpdatesTitle: string;
  liveUpdatesSubtitle: string;
  refreshUpdates: string;
  newBadge: string;
  updatedBadge: string;
  askAiButton: string;
  viewFlowchart: string;
  privacyShort: string;
};

const TRANSLATIONS: Record<AppLanguage, TranslationDict> = {
  en: {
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
    howItWorksTitle: "How Sahayak AI works",
    visualGuideTitle: "Easy Visual Guide (Tap a Picture)",
    visualGuideSubtitle:
      "Designed for everyone — tap a picture card to discover matching schemes with document icons, flowchart steps, and audio guidance.",
    listenAloud: "Listen",
    stopAudio: "Stop",
    flowchartTitle: "Visual Flowchart: Requirements & How to Apply",
    stepEligibility: "1. Who Can Apply",
    stepDocuments: "2. Documents Needed",
    stepApply: "3. How to Apply",
    stepBenefit: "4. Benefit You Get",
    reviewsTitle: "Citizen Reviews & Feedback",
    writeReview: "Share your experience with this scheme",
    submitReview: "Submit Review",
    liveUpdatesTitle: "Live Scheme Updates & New Additions",
    liveUpdatesSubtitle: "Automatically updates as new schemes or revisions are added to the catalogue.",
    refreshUpdates: "Refresh",
    newBadge: "NEW",
    updatedBadge: "UPDATED",
    askAiButton: "Ask AI about this scheme",
    viewFlowchart: "Visual Flowchart",
    privacyShort: "No Aadhaar, bank details, or phone numbers required.",
  },
  hi: {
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
    howItWorksTitle: "सहायक AI कैसे काम करता है",
    visualGuideTitle: "आसान चित्र गाइड (चित्र पर टैप करें)",
    visualGuideSubtitle:
      "हर नागरिक के लिए आसान — बिना टाइप किए चित्र चुनें और दस्तावेज़, आवेदन के चरण और आवाज़ गाइड देखें।",
    listenAloud: "सुनें",
    stopAudio: "रोकें",
    flowchartTitle: "विज़ुअल फ़्लोचार्ट: पात्रता, दस्तावेज़ और आवेदन प्रक्रिया",
    stepEligibility: "1. कौन आवेदन कर सकता है",
    stepDocuments: "2. ज़रूरी दस्तावेज़",
    stepApply: "3. आवेदन कैसे करें",
    stepBenefit: "4. मिलने वाला लाभ",
    reviewsTitle: "नागरिक समीक्षा और अनुभव",
    writeReview: "इस योजना के बारे में अपना अनुभव साझा करें",
    submitReview: "समीक्षा भेजें",
    liveUpdatesTitle: "ताज़ा योजना अपडेट और नई योजनाएँ",
    liveUpdatesSubtitle: "जैसे ही नई योजनाएँ जुड़ती या अपडेट होती हैं, यहाँ तुरंत दिखाई देती हैं।",
    refreshUpdates: "ताज़ा करें",
    newBadge: "नया",
    updatedBadge: "अपडेट",
    askAiButton: "AI से पूछें",
    viewFlowchart: "फ़्लोचार्ट देखें",
    privacyShort: "आधार, बैंक खाता या फ़ोन नंबर की कोई आवश्यकता नहीं।",
  },
  bn: {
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
    howItWorksTitle: "সহায়ক AI কীভাবে কাজ করে",
    visualGuideTitle: "সহজ চিত্র গাইড (ছবিতে ট্যাপ করুন)",
    visualGuideSubtitle:
      "সবার জন্য সহজ — ছবি বেছে নিন এবং প্রয়োজনীয় কাগজপত্র, আবেদনের ধাপ ও অডিও গাইড দেখুন।",
    listenAloud: "শুনুন",
    stopAudio: "থামান",
    flowchartTitle: "ভিজ্যুয়াল ফ্লোচার্ট: যোগ্যতা, কাগজপত্র ও আবেদনের ধাপ",
    stepEligibility: "1. কারা আবেদন করতে পারবেন",
    stepDocuments: "2. প্রয়োজনীয় নথিপত্র",
    stepApply: "3. কীভাবে আবেদন করবেন",
    stepBenefit: "4. প্রাপ্ত সুবিধা",
    reviewsTitle: "নাগরিক মতামত ও অভিজ্ঞতা",
    writeReview: "এই প্রকল্প সম্পর্কে আপনার অভিজ্ঞতা লিখুন",
    submitReview: "মতামত জমা দিন",
    liveUpdatesTitle: "সাম্প্রতিক প্রকল্প আপডেট ও নতুন সংযোজন",
    liveUpdatesSubtitle: "নতুন প্রকল্প যোগ বা আপডেট হলেই এখানে সরাসরি দেখা যায়।",
    refreshUpdates: "রিফ্রেশ",
    newBadge: "নতুন",
    updatedBadge: "আপডেট",
    askAiButton: "AI কে জিজ্ঞাসা করুন",
    viewFlowchart: "ফ্লোচার্ট দেখুন",
    privacyShort: "আধার, ব্যাংক তথ্য বা ফোন নম্বরের প্রয়োজন নেই।",
  },
  ta: {
    navHome: "முகப்பு",
    navFind: "திட்டங்கள் தேடு",
    navAssistant: "AI உதவியாளர்",
    navVisualGuide: "பட வழிகாட்டி",
    navBrowse: "அனைத்து திட்டங்கள்",
    navDemo: "மாதிரி சுயவிவரம்",
    navAdmin: "நிர்வாகி",
    heroBadge: "டிஜிட்டல் பொது சேவை · பல மொழி மற்றும் பட உதவி",
    heroTitle1: "அரசு நலத்திட்டங்களை கண்டறியுங்கள்",
    heroTitle2: "நீங்கள் தகுதியான திட்டங்கள்",
    heroSubtitle:
      "சகாயக் AI மத்திய மற்றும் மாநில அரசு திட்டங்களை எளிய வரைபடம், குரல் வழிகாட்டி மற்றும் AI உதவியுடன் வழங்குகிறது.",
    heroCtaFind: "என் திட்டங்களை தேடு",
    heroCtaVisual: "எளிய பட வழிகாட்டி",
    heroCtaAssistant: "AI உதவியாளரிடம் கேளுங்கள்",
    heroCtaBrowse: "அனைத்து திட்டங்கள்",
    howItWorksTitle: "சகாயக் AI எவ்வாறு செயல்படுகிறது",
    visualGuideTitle: "எளிய பட வழிகாட்டி (படத்தைத் தட்டவும்)",
    visualGuideSubtitle:
      "அனைவருக்கும் எளிது — படத்தைத் தேர்ந்தெடுத்து ஆவணங்கள், விண்ணப்ப படிகள் மற்றும் குரல் உதவியைப் பெறுங்கள்.",
    listenAloud: "கேளுங்கள்",
    stopAudio: "நிறுத்து",
    flowchartTitle: "விண்ணப்ப வரைபடம்: தகுதி, ஆவணங்கள் & படிகள்",
    stepEligibility: "1. யார் விண்ணப்பிக்கலாம்",
    stepDocuments: "2. தேவையான ஆவணங்கள்",
    stepApply: "3. விண்ணப்பிக்கும் முறை",
    stepBenefit: "4. கிடைக்கும் நன்மை",
    reviewsTitle: "மக்கள் கருத்துகள் & மதிப்பீடு",
    writeReview: "இந்த திட்டம் பற்றிய உங்கள் கருத்தை பகிரவும்",
    submitReview: "கருத்தை சமர்ப்பிக்கவும்",
    liveUpdatesTitle: "புதிய திட்ட புதுப்பிப்புகள்",
    liveUpdatesSubtitle: "புதிய திட்டங்கள் சேர்க்கப்படும்போது உடனுக்குடன் இங்கே காட்டப்படும்.",
    refreshUpdates: "புதுப்பி",
    newBadge: "புதியது",
    updatedBadge: "புதுப்பிப்பு",
    askAiButton: "AI இடம் கேளுங்கள்",
    viewFlowchart: "வரைபடம் பார்",
    privacyShort: "ஆதார், வங்கி விவரம் அல்லது தொலைபேசி எண் தேவையில்லை.",
  },
  mr: {
    navHome: "मुख्यपृष्ठ",
    navFind: "योजना शोधा",
    navAssistant: "AI सहाय्यक",
    navVisualGuide: "चित्र मार्गदर्शक",
    navBrowse: "सर्व योजना",
    navDemo: "डेमो प्रोफाइल",
    navAdmin: "प्रशासन",
    heroBadge: "डिजिटल जनसेवा · बहुभाषिक व चित्र मदत",
    heroTitle1: "सरकारी कल्याण योजना शोधा",
    heroTitle2: "ज्यासाठी तुम्ही पात्र असू शकता",
    heroSubtitle:
      "सहायक AI हजारो केंद्र व राज्य योजना सोप्या फ्लोचार्ट, आवाज मदत आणि AI सहाय्यकासह दाखवतो — सुरक्षित आणि मोफत.",
    heroCtaFind: "माझ्या योजना शोधा",
    heroCtaVisual: "सोपे चित्र मार्गदर्शक",
    heroCtaAssistant: "AI सहाय्यकाला विचारा",
    heroCtaBrowse: "सर्व योजना पहा",
    howItWorksTitle: "सहायक AI कसे काम करते",
    visualGuideTitle: "सोपे चित्र मार्गदर्शक (चित्रावर टॅप करा)",
    visualGuideSubtitle:
      "प्रत्येकासाठी सोपे — चित्र निवडा आणि कागदपत्रे, अर्ज टप्पे व आवाज मार्गदर्शन पहा.",
    listenAloud: "ऐका",
    stopAudio: "थांबा",
    flowchartTitle: "व्हिज्युअल फ्लोचार्ट: पात्रता, कागदपत्रे व अर्ज टप्पे",
    stepEligibility: "1. कोण अर्ज करू शकते",
    stepDocuments: "2. आवश्यक कागदपत्रे",
    stepApply: "3. अर्ज कसा करावा",
    stepBenefit: "4. मिळणारा लाभ",
    reviewsTitle: "नागरिकांचे अभिप्राय व अनुभव",
    writeReview: "या योजनेबद्दल तुमचा अनुभव लिहा",
    submitReview: "अभिप्राय पाठवा",
    liveUpdatesTitle: "नवीन योजना व ताज्या घडामोडी",
    liveUpdatesSubtitle: "नवीन योजना जोडल्यास किंवा बदलल्यास येथे लगेच दिसतात.",
    refreshUpdates: "रीफ्रेश",
    newBadge: "नवीन",
    updatedBadge: "अपडेट",
    askAiButton: "AI ला विचारा",
    viewFlowchart: "फ्लोचार्ट पहा",
    privacyShort: "आधार, बँक तपशील किंवा फोन नंबरची गरज नाही.",
  },
  te: {
    navHome: "హోమ్",
    navFind: "పథకాలు వెతకండి",
    navAssistant: "AI సహాయకుడు",
    navVisualGuide: "చిత్ర మార్గదర్శి",
    navBrowse: "అన్ని పథకాలు",
    navDemo: "డెమో ప్రొఫైల్స్",
    navAdmin: "అడ్మిన్",
    heroBadge: "డిజిటల్ ప్రజా సేవ · బహుభాషా & చిత్ర సహాయం",
    heroTitle1: "ప్రభుత్వ సంక్షేమ పథకాలను కనుగొనండి",
    heroTitle2: "మీరు అర్హులు కాగల పథకాలు",
    heroSubtitle:
      "సహాయక్ AI వేలాది కేంద్ర మరియు రాష్ట్ర పథకాలను సులభమైన ఫ్లోచార్ట్, వాయిస్ సహాయం మరియు AI చాట్‌తో చూపిస్తుంది.",
    heroCtaFind: "నా పథకాలు వెతకండి",
    heroCtaVisual: "సులభ చిత్ర మార్గదర్శి",
    heroCtaAssistant: "AI సహాయకుడిని అడగండి",
    heroCtaBrowse: "అన్ని పథకాలు చూడండి",
    howItWorksTitle: "సహాయక్ AI ఎలా పనిచేస్తుంది",
    visualGuideTitle: "సులభ చిత్ర మార్గదర్శి (చిత్రాన్ని నొక్కండి)",
    visualGuideSubtitle:
      "అందరికీ సులభం — చిత్రాన్ని ఎంచుకుని పత్రాలు, దరఖాస్తు దశలు మరియు ఆడియో సహాయం చూడండి.",
    listenAloud: "వినండి",
    stopAudio: "ఆపండి",
    flowchartTitle: "విజువల్ ఫ్లోచార్ట్: అర్హత, పత్రాలు & దరఖాస్తు విధానం",
    stepEligibility: "1. ఎవరు దరఖాస్తు చేయవచ్చు",
    stepDocuments: "2. అవసరమైన పత్రాలు",
    stepApply: "3. ఎలా దరఖాస్తు చేయాలి",
    stepBenefit: "4. పొందే ప్రయోజనం",
    reviewsTitle: "పౌరుల సమీక్షలు & అభిప్రాయాలు",
    writeReview: "ఈ పథకంపై మీ అనుభవాన్ని పంచుకోండి",
    submitReview: "సమీక్ష పంపండి",
    liveUpdatesTitle: "తాజా పథకం అప్‌డేట్‌లు",
    liveUpdatesSubtitle: "కొత్త పథకాలు జోడించబడిన వెంటనే ఇక్కడ కనిపిస్తాయి.",
    refreshUpdates: "రిఫ్రెష్",
    newBadge: "కొత్తది",
    updatedBadge: "అప్‌డేట్",
    askAiButton: "AI ని అడగండి",
    viewFlowchart: "ఫ్లోచార్ట్ చూడండి",
    privacyShort: "ఆధార్, బ్యాంక్ వివరాలు లేదా ఫోన్ నంబర్ అవసరం లేదు.",
  },
};

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  t: (key: keyof TranslationDict) => string;
  speechLocale: string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);
const LANG_STORAGE_KEY = "sahayak:lang";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY) as AppLanguage | null;
      if (saved && saved in TRANSLATIONS) return saved;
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
    (key: keyof TranslationDict) => TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.en[key],
    [lang],
  );

  const speechLocale =
    LANGUAGES.find((l) => l.code === lang)?.speechLocale ?? "en-IN";

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, speechLocale }}>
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
