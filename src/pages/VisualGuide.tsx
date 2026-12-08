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
import { speakText, stopSpeaking, useLanguage } from "@/lib/i18n";
import { SchemeFlowchart } from "@/components/visual/SchemeFlowchart";
import { SchemeDetailDialog } from "@/components/schemes/SchemeDetailDialog";
import { useAssistant } from "@/components/assistant/AssistantContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface VisualTile {
  id: string;
  query: string;
  title: string;
  simpleHint: string;
  spokenText: string;
  bgClass: string;
  icon: typeof Sprout;
}

const VISUAL_TILES: VisualTile[] = [
  {
    id: "farmer",
    query: "farmer",
    title: "Farmer & Crops",
    simpleHint: "Money for seeds, tractor, crop loss",
    spokenText: "Farmer and Crops. Tap to see money for seeds, irrigation, and crop support.",
    bgClass: "border-lime-300 bg-lime-50 text-lime-900 hover:bg-lime-100",
    icon: Sprout,
  },
  {
    id: "student",
    query: "scholarship",
    title: "School & College",
    simpleHint: "Scholarships, books, hostel fees",
    spokenText: "School and College. Tap to see scholarships, books, and student fee help.",
    bgClass: "border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100",
    icon: GraduationCap,
  },
  {
    id: "health",
    query: "health",
    title: "Hospital & Medicine",
    simpleHint: "Free treatment, health card, maternity",
    spokenText: "Hospital and Medicine. Tap for free hospital treatment and health insurance schemes.",
    bgClass: "border-rose-300 bg-rose-50 text-rose-900 hover:bg-rose-100",
    icon: HeartPulse,
  },
  {
    id: "women",
    query: "women",
    title: "Women & Mothers",
    simpleHint: "Maternity cash, girl child, self-help",
    spokenText: "Women and Mothers. Tap for pregnancy support, girl child savings, and women jobs.",
    bgClass: "border-pink-300 bg-pink-50 text-pink-900 hover:bg-pink-100",
    icon: Users,
  },
  {
    id: "housing",
    query: "housing",
    title: "House & Shelter",
    simpleHint: "Money to build or repair your home",
    spokenText: "House and Shelter. Tap to see schemes that help build a pucca house.",
    bgClass: "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100",
    icon: Home,
  },
  {
    id: "senior",
    query: "pension",
    title: "Old Age Pension",
    simpleHint: "Monthly money for 60+ & widows",
    spokenText: "Old Age Pension. Tap for monthly pension schemes for senior citizens and widows.",
    bgClass: "border-purple-300 bg-purple-50 text-purple-900 hover:bg-purple-100",
    icon: Award,
  },
  {
    id: "business",
    query: "loan",
    title: "Small Shop & Work",
    simpleHint: "Easy loans, street vendor, skill training",
    spokenText: "Small Shop and Work. Tap for small business loans, vendor support, and skill training.",
    bgClass: "border-indigo-300 bg-indigo-50 text-indigo-900 hover:bg-indigo-100",
    icon: Briefcase,
  },
  {
    id: "food",
    query: "ration",
    title: "Food & Ration",
    simpleHint: "Free grain, mid-day meals, nutrition",
    spokenText: "Food and Ration. Tap for ration card and nutrition support schemes.",
    bgClass: "border-orange-300 bg-orange-50 text-orange-900 hover:bg-orange-100",
    icon: Utensils,
  },
  {
    id: "disability",
    query: "disability",
    title: "Divyang / Disability",
    simpleHint: "Wheelchair, pension, education aid",
    spokenText: "Disability Aid. Tap for wheelchair, pension, and support for persons with disability.",
    bgClass: "border-teal-300 bg-teal-50 text-teal-900 hover:bg-teal-100",
    icon: Accessibility,
  },
  {
    id: "energy",
    query: "solar",
    title: "Water, Gas & Solar",
    simpleHint: "Clean water tap, gas cylinder, solar",
    spokenText: "Water, Gas and Solar. Tap for clean water, cooking gas, and solar power help.",
    bgClass: "border-yellow-300 bg-yellow-50 text-yellow-900 hover:bg-yellow-100",
    icon: Zap,
  },
];

export default function VisualGuide() {
  const { t, speechLocale } = useLanguage();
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
            Picture + Voice Guide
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
              prompt: `Show me simple step-by-step ${selectedTile.title} schemes and what documents I need.`,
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
                  {tile.title}
                </span>
                <span className="mt-1 text-xs opacity-85">{tile.simpleHint}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSpeak(tile.id, tile.spokenText)}
                aria-label={`${t("listenAloud")} ${tile.title}`}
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
            {selectedTile.title} — Step-by-Step Flowcharts
          </h2>
          {schemes.data && (
            <Badge variant="secondary" className="font-mono text-xs">
              Showing {schemes.data.items.length} of {schemes.data.total} matching schemes
            </Badge>
          )}
        </div>

        {schemes.isLoading && (
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-600">
            <Loader2 className="h-5 w-5 animate-spin text-teal-600" aria-hidden />
            Loading visual flowcharts…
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
                  Full Details &amp; Reviews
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
