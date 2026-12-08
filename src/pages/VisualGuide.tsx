import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Accessibility,
  Award,
  Briefcase,
  GraduationCap,
  HeartPulse,
  Home,
  Loader2,
  Sparkles,
  Sprout,
  Users,
  Utensils,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { apiGet } from "@/lib/api";
import type { PagedSchemes } from "@/lib/types";
import { speakText, stopSpeaking, useLanguage, type AppLanguage } from "@/lib/i18n";
import { SchemeFlowchart } from "@/components/visual/SchemeFlowchart";
import { SchemeDetailDialog } from "@/components/schemes/SchemeDetailDialog";
import { useAssistant } from "@/components/assistant/AssistantContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface LocalizedText {
  en: string;
  bn: string;
  hi: string;
}

interface VisualTile {
  id: string;
  query: string;
  title: LocalizedText;
  simpleHint: LocalizedText;
  spokenText: LocalizedText;
  bgClass: string;
  icon: typeof Sprout;
}

const VISUAL_TILES: VisualTile[] = [
  {
    id: "farmer",
    query: "farmer",
    title: { en: "Farmer & Crops", bn: "কৃষক ও ফসল", hi: "किसान और फसल" },
    simpleHint: {
      en: "Money for seeds, tractor, crop loss",
      bn: "বীজ, সেচ ও ফসলের সাহায্য",
      hi: "बीज, सिंचाई और फसल सहायता",
    },
    spokenText: {
      en: "Farmer and Crops. Tap to see money for seeds, irrigation, and crop support.",
      bn: "কৃষক ও ফসল। বীজ, সেচ এবং ফসলের সরকারি প্রকল্প দেখতে ট্যাপ করুন।",
      hi: "किसान और फसल। बीज, सिंचाई और फसल सहायता की योजनाएँ देखने के लिए टैप करें।",
    },
    bgClass: "border-lime-300 bg-lime-50 text-lime-900 hover:bg-lime-100",
    icon: Sprout,
  },
  {
    id: "student",
    query: "scholarship",
    title: { en: "School & College", bn: "স্কুল ও কলেজ", hi: "स्कूल और कॉलेज" },
    simpleHint: {
      en: "Scholarships, books, hostel fees",
      bn: "বৃত্তি, বই ও হোস্টেল সাহায্য",
      hi: "छात्रवृत्ति, किताबें और छात्रावास",
    },
    spokenText: {
      en: "School and College. Tap to see scholarships, books, and student fee help.",
      bn: "স্কুল ও কলেজ। ছাত্রবৃত্তি, বই এবং পড়াশোনার সাহায্যের প্রকল্প দেখুন।",
      hi: "स्कूल और कॉलेज। छात्रवृत्ति और पढ़ाई की सहायता वाली योजनाएँ देखें।",
    },
    bgClass: "border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100",
    icon: GraduationCap,
  },
  {
    id: "health",
    query: "health",
    title: { en: "Hospital & Medicine", bn: "হাসপাতাল ও চিকিৎসা", hi: "अस्पताल और दवा" },
    simpleHint: {
      en: "Free treatment, health card, maternity",
      bn: "বিনামূল্যে চিকিৎসা ও স্বাস্থ্য কার্ড",
      hi: "मुफ़्त इलाज, स्वास्थ्य कार्ड",
    },
    spokenText: {
      en: "Hospital and Medicine. Tap for free hospital treatment and health insurance schemes.",
      bn: "হাসপাতাল ও চিকিৎসা। বিনামূল্যে চিকিৎসা ও স্বাস্থ্য বিমা প্রকল্প দেখুন।",
      hi: "अस्पताल और दवा। मुफ़्त इलाज और स्वास्थ्य बीमा योजनाएँ देखें।",
    },
    bgClass: "border-rose-300 bg-rose-50 text-rose-900 hover:bg-rose-100",
    icon: HeartPulse,
  },
  {
    id: "women",
    query: "women",
    title: { en: "Women & Mothers", bn: "মহিলা ও মা", hi: "महिला और माताएँ" },
    simpleHint: {
      en: "Maternity cash, girl child, self-help",
      bn: "মাতৃত্ব ভাতা, কন্যা ও স্বনির্ভর",
      hi: "मातृत्व सहायता, बेटी बचाओ, स्वरोज़गार",
    },
    spokenText: {
      en: "Women and Mothers. Tap for pregnancy support, girl child savings, and women jobs.",
      bn: "মহিলা ও মা। গর্ভাবস্থা সহায়তা, কন্যাশিশু ও নারীর কাজের প্রকল্প দেখুন।",
      hi: "महिला और माताएँ। मातृत्व सहायता और महिला कल्याण योजनाएँ देखें।",
    },
    bgClass: "border-pink-300 bg-pink-50 text-pink-900 hover:bg-pink-100",
    icon: Users,
  },
  {
    id: "housing",
    query: "housing",
    title: { en: "House & Shelter", bn: "বাড়ি ও আবাস", hi: "घर और आवास" },
    simpleHint: {
      en: "Money to build or repair your home",
      bn: "পাকা বাড়ি তৈরি বা মেরামতের টাকা",
      hi: "पक्का घर बनाने या मरम्मत की मदद",
    },
    spokenText: {
      en: "House and Shelter. Tap to see schemes that help build a pucca house.",
      bn: "বাড়ি ও আবাস। পাকা ঘর তৈরির সরকারি প্রকল্প দেখতে ট্যাপ করুন।",
      hi: "घर और आवास। पक्का मकान बनाने की सरकारी योजनाएँ देखें।",
    },
    bgClass: "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100",
    icon: Home,
  },
  {
    id: "senior",
    query: "pension",
    title: { en: "Old Age Pension", bn: "বয়স্ক ও বিধবা পেনশন", hi: "वृद्धावस्था पेंशन" },
    simpleHint: {
      en: "Monthly money for 60+ & widows",
      bn: "৬০+ বয়স্ক ও বিধবাদের মাসিক ভাতা",
      hi: "60+ बुजुर्गों और विधवाओं की मासिक पेंशन",
    },
    spokenText: {
      en: "Old Age Pension. Tap for monthly pension schemes for senior citizens and widows.",
      bn: "বয়স্ক পেনশন। প্রবীণ নাগরিক ও বিধবাদের মাসিক পেনশন প্রকল্প দেখুন।",
      hi: "वृद्धावस्था पेंशन। बुजुर्गों और विधवाओं के लिए मासिक पेंशन योजनाएँ देखें।",
    },
    bgClass: "border-purple-300 bg-purple-50 text-purple-900 hover:bg-purple-100",
    icon: Award,
  },
  {
    id: "business",
    query: "loan",
    title: { en: "Small Shop & Work", bn: "ছোট ব্যবসা ও কাজ", hi: "छोटा व्यापार और काम" },
    simpleHint: {
      en: "Easy loans, street vendor, skill training",
      bn: "সহজ ঋণ, হকার ও কাজের প্রশিক্ষণ",
      hi: "आसान लोन, रेहड़ी-पटरी, कौशल प्रशिक्षण",
    },
    spokenText: {
      en: "Small Shop and Work. Tap for small business loans, vendor support, and skill training.",
      bn: "ছোট ব্যবসা ও কাজ। সহজ ব্যবসা ঋণ ও দক্ষতা প্রশিক্ষণ প্রকল্প দেখুন।",
      hi: "छोटा व्यापार और काम। व्यापार लोन और कौशल प्रशिक्षण योजनाएँ देखें।",
    },
    bgClass: "border-indigo-300 bg-indigo-50 text-indigo-900 hover:bg-indigo-100",
    icon: Briefcase,
  },
  {
    id: "food",
    query: "ration",
    title: { en: "Food & Ration", bn: "খাদ্য ও রেশন", hi: "राशन और भोजन" },
    simpleHint: {
      en: "Free grain, mid-day meals, nutrition",
      bn: "বিনামূল্যে চাল-গম ও পুষ্টি সহায়তা",
      hi: "मुफ़्त अनाज, मध्याह्न भोजन, पोषण",
    },
    spokenText: {
      en: "Food and Ration. Tap for ration card and nutrition support schemes.",
      bn: "খাদ্য ও রেশন। রেশন ও পুষ্টি সহায়তার প্রকল্প দেখুন।",
      hi: "राशन और भोजन। राशन कार्ड और पोषण सहायता योजनाएँ देखें।",
    },
    bgClass: "border-orange-300 bg-orange-50 text-orange-900 hover:bg-orange-100",
    icon: Utensils,
  },
  {
    id: "disability",
    query: "disability",
    title: { en: "Divyang / Disability", bn: "দিব্যাঙ্গ সহায়তা", hi: "दिव्यांग सहायता" },
    simpleHint: {
      en: "Wheelchair, pension, education aid",
      bn: "হুইলচেয়ার, পেনশন ও পড়াশোনার সাহায্য",
      hi: "व्हीलचेयर, पेंशन और शिक्षा सहायता",
    },
    spokenText: {
      en: "Disability Aid. Tap for wheelchair, pension, and support for persons with disability.",
      bn: "দিব্যাঙ্গ সহায়তা। প্রতিবন্ধী নাগরিকদের যন্ত্রপাতি ও পেনশন প্রকল্প দেখুন।",
      hi: "दिव्यांग सहायता। व्हीलचेयर, पेंशन और दिव्यांगजन योजनाएँ देखें।",
    },
    bgClass: "border-teal-300 bg-teal-50 text-teal-900 hover:bg-teal-100",
    icon: Accessibility,
  },
  {
    id: "energy",
    query: "solar",
    title: { en: "Water, Gas & Solar", bn: "জল, গ্যাস ও সৌরশক্তি", hi: "पानी, गैस और सौर ऊर्जा" },
    simpleHint: {
      en: "Clean water tap, gas cylinder, solar",
      bn: "পানীয় জল, রান্নার গ্যাস ও সোলার",
      hi: "नल जल, रसोई गैस और सोलर पैनल",
    },
    spokenText: {
      en: "Water, Gas and Solar. Tap for clean water, cooking gas, and solar power help.",
      bn: "জল, গ্যাস ও সৌরশক্তি। পরিষ্কার জল, গ্যাস সংযোগ ও সোলার প্রকল্প দেখুন।",
      hi: "पानी, गैस और सौर ऊर्जा। नल जल, गैस सिलेंडर और सोलर योजनाएँ देखें।",
    },
    bgClass: "border-yellow-300 bg-yellow-50 text-yellow-900 hover:bg-yellow-100",
    icon: Zap,
  },
];

function pickLocalized(item: LocalizedText, lang: AppLanguage): string {
  if (lang === "bn") return item.bn;
  if (lang === "hi") return item.hi;
  return item.en;
}

export default function VisualGuide() {
  const { lang, t, speechLocale } = useLanguage();
  const { openAssistantWith } = useAssistant();
  const [selectedTile, setSelectedTile] = useState<VisualTile>(VISUAL_TILES[0]);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [detailSlug, setDetailSlug] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const schemes = useQuery({
    queryKey: ["visual-guide", selectedTile.query],
    queryFn: () =>
      apiGet<PagedSchemes>(
        `/schemes?q=${encodeURIComponent(selectedTile.query)}&page=1&page_size=4`,
      ),
    staleTime: 60 * 1000,
  });

  const handleSpeak = (id: string, text: string) => {
    if (speakingId === id) {
      stopSpeaking();
      setSpeakingId(null);
    } else {
      const ok = speakText(text, speechLocale, () => setSpeakingId(null));
      if (ok) setSpeakingId(id);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-teal-800">
            <Volume2 className="h-3.5 w-3.5" aria-hidden />
            {t("visualGuideBadge")}
          </span>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-slate-900">
            {t("visualGuideTitle")}
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
            {t("visualGuideSubtitle")}
          </p>
        </div>

        <Button
          type="button"
          onClick={() =>
            openAssistantWith({
              prompt: `Show me simple step-by-step ${pickLocalized(selectedTile.title, lang)} schemes and what documents I need.`,
            })
          }
          className="gap-2 bg-teal-600 text-white hover:bg-teal-500"
        >
          <Sparkles className="h-4 w-4" aria-hidden />
          {t("heroCtaAssistant")}
        </Button>
      </div>

      {/* Big Pictorial Category Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" data-testid="visual-guide-tiles">
        {VISUAL_TILES.map((tile) => {
          const Icon = tile.icon;
          const active = selectedTile.id === tile.id;
          const isSpeaking = speakingId === tile.id;
          const tileTitle = pickLocalized(tile.title, lang);
          const tileHint = pickLocalized(tile.simpleHint, lang);
          const tileSpoken = pickLocalized(tile.spokenText, lang);
          return (
            <div
              key={tile.id}
              className={cn(
                "relative flex flex-col justify-between rounded-2xl border-2 p-4 transition-all",
                tile.bgClass,
                active && "ring-2 ring-[#0B2545] ring-offset-2 shadow-md",
              )}
            >
              <button
                type="button"
                onClick={() => setSelectedTile(tile)}
                data-testid={`visual-tile-${tile.id}`}
                className="flex flex-col items-center text-center"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/90 shadow-xs">
                  <Icon className="h-8 w-8" aria-hidden />
                </span>
                <span className="mt-3 font-heading text-base font-bold leading-snug">
                  {tileTitle}
                </span>
                <span className="mt-1 text-xs opacity-85">{tileHint}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSpeak(tile.id, tileSpoken)}
                aria-label={`${t("listenAloud")} ${tileTitle}`}
                className="mt-3 inline-flex items-center justify-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-2xs hover:bg-white"
              >
                {isSpeaking ? (
                  <VolumeX className="h-3.5 w-3.5 text-red-600" aria-hidden />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-teal-700" aria-hidden />
                )}
                {isSpeaking ? t("stopAudio") : t("listenAloud")}
              </button>
            </div>
          );
        })}
      </div>

      {/* Live Visual Flowcharts for Selected Picture */}
      <section className="mt-10" data-testid="visual-guide-results">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-2xl font-bold text-slate-900">
            {pickLocalized(selectedTile.title, lang)} — {t("visualResultsSuffix")}
          </h2>
          {schemes.data && (
            <Badge variant="secondary" className="font-mono text-xs">
              {schemes.data.items.length} / {schemes.data.total}
            </Badge>
          )}
        </div>

        {schemes.isLoading && (
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-600">
            <Loader2 className="h-5 w-5 animate-spin text-teal-600" aria-hidden />
            {t("assistantSearching")}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {(schemes.data?.items ?? []).map((s) => (
            <div key={s.slug} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <Badge variant="outline" className="mb-1.5 border-teal-200 bg-teal-50 text-teal-800">
                    {s.level.toLowerCase().startsWith("central") || s.state === "All" ? "All India (Central)" : s.state}
                  </Badge>
                  <h3 className="font-heading text-lg font-bold text-slate-900">{s.name}</h3>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setDetailSlug(s.slug);
                    setDetailOpen(true);
                  }}
                >
                  {t("fullDetailsReviews")}
                </Button>
              </div>
              <SchemeFlowchart scheme={s} compact />
            </div>
          ))}
        </div>
      </section>

      <SchemeDetailDialog slug={detailSlug} open={detailOpen} onOpenChange={setDetailOpen} />
    </div>
  );
}
