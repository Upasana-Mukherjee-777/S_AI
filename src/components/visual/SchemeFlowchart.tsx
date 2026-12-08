import { useState } from "react";
import {
  ArrowRight,
  BadgeIndianRupee,
  CheckCircle2,
  ClipboardCheck,
  Download,
  ExternalLink,
  FileSearch,
  Globe,
  Landmark,
  MapPin,
  PlayCircle,
  Printer,
  Send,
  Store,
  UserCheck,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { SchemeDetail, SchemeSummary } from "@/lib/types";
import { speakText, stopSpeaking, useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  extractBenefitAmounts,
  getCategoryIcon,
  parseDocumentsToPictograms,
} from "./SchemePictorialIcons";

interface SchemeFlowchartProps {
  scheme: SchemeSummary | SchemeDetail;
  compact?: boolean;
}

function extractAgeBadge(text: string): string | null {
  const m = text.match(/(\d{1,2})\s*(?:to|and|-)\s*(\d{1,2})\s*years/i);
  if (m) return `Age ${m[1]}–${m[2]} yrs`;
  const minM = text.match(/(?:at least|minimum|above)\s*(\d{1,2})\s*years/i);
  if (minM) return `Age ${minM[1]}+ yrs`;
  if (/senior citizen/i.test(text)) return "Age 60+ yrs";
  return null;
}

export function SchemeFlowchart({ scheme, compact = false }: SchemeFlowchartProps) {
  const { t, speechLocale } = useLanguage();
  const [speaking, setSpeaking] = useState(false);
  const [selectedStep, setSelectedStep] = useState<number>(1);

  const detail = scheme as Partial<SchemeDetail>;
  const combinedElig = `${scheme.eligibility_general ?? ""} ${detail.eligibility_criteria ?? ""}`.trim();
  const docs = parseDocumentsToPictograms(scheme.documents_required);
  const amounts = extractBenefitAmounts(scheme.benefits);
  const ageBadge = extractAgeBadge(combinedElig);
  const CategoryIcon = getCategoryIcon(`${scheme.category ?? ""} ${scheme.tags.join(" ")} ${scheme.name}`);

  const isCentral = scheme.level.toLowerCase().startsWith("central") || scheme.state === "All";
  const modeLower = (scheme.application_mode ?? "").toLowerCase();
  const isOnline = modeLower.includes("online");
  const isOffline = modeLower.includes("offline");

  const whereToApply = isOnline && !isOffline
    ? `Online via ${scheme.official_link || scheme.myscheme_url || "the official government portal"}`
    : isOffline && !isOnline
      ? "Offline at the designated government office / Gram Panchayat / CSC listed in the scheme guidelines"
      : `Mode: ${scheme.application_mode || "Check official portal"} — verify exact portal or office at ${scheme.official_link || scheme.myscheme_url || "MyScheme.gov.in"}`;

  const steps = [
    {
      num: 0,
      shortLabel: "START",
      question: "Start Here",
      icon: PlayCircle,
      color: "border-slate-300 bg-slate-100 text-slate-800",
      body: `Scheme: ${scheme.name} (${isCentral ? "Central Government — All India" : scheme.state}).`,
    },
    {
      num: 1,
      shortLabel: "Eligibility",
      question: "1. Who can apply?",
      icon: UserCheck,
      color: "border-sky-300 bg-sky-50 text-sky-900",
      body:
        combinedElig ||
        "Eligibility details are not listed in the current snapshot — verify on the official scheme page before applying.",
    },
    {
      num: 2,
      shortLabel: "Documents",
      question: "3. What documents are required?",
      icon: CheckCircle2,
      color: "border-amber-300 bg-amber-50 text-amber-900",
      body:
        scheme.documents_required ||
        "Exact document list is not specified in this snapshot — check the official portal checklist.",
    },
    {
      num: 3,
      shortLabel: "Portal / Office",
      question: "4. Where should the applicant apply?",
      icon: isOnline ? Globe : Store,
      color: "border-indigo-300 bg-indigo-50 text-indigo-900",
      body: whereToApply,
    },
    {
      num: 4,
      shortLabel: "Fill Form",
      question: "5. How does the application process work?",
      icon: ClipboardCheck,
      color: "border-violet-300 bg-violet-50 text-violet-900",
      body:
        detail.application_process ||
        "Step-by-step form instructions are not detailed in this snapshot. Follow the official portal or CSC operator instructions.",
    },
    {
      num: 5,
      shortLabel: "Submit",
      question: "6. What happens after submission?",
      icon: Send,
      color: "border-cyan-300 bg-cyan-50 text-cyan-900",
      body:
        detail.application_process
          ? "After submitting through the channel above, authorities verify your application and eligibility records as per scheme rules. Keep your acknowledgement/receipt number."
          : "Keep your acknowledgement or receipt number after submission and verify post-submission verification rules on the official portal.",
    },
    {
      num: 6,
      shortLabel: "Track Status",
      question: "7. How can the applicant check application status?",
      icon: FileSearch,
      color: "border-teal-300 bg-teal-50 text-teal-900",
      body: scheme.official_link
        ? `Check status using your application reference ID on the official portal (${scheme.official_link}) or at the office/CSC where you applied.`
        : "Application tracking details are not listed in this snapshot — check the official scheme portal or local office where you submitted.",
    },
    {
      num: 7,
      shortLabel: "Benefit",
      question: "2. What benefits are available?",
      icon: BadgeIndianRupee,
      color: "border-emerald-300 bg-emerald-50 text-emerald-900",
      body:
        scheme.benefits ||
        scheme.description ||
        "Benefit details are not specified in the snapshot — check the official portal.",
    },
  ];

  const activeStep = steps[selectedStep] ?? steps[1];

  const audioScript = [
    `${scheme.name}.`,
    `Who can apply: ${steps[1].body}`,
    `Benefits: ${steps[7].body}`,
    `Documents needed: ${steps[2].body}`,
    `Where and how to apply: ${steps[3].body} ${steps[4].body}`,
  ]
    .join(" ")
    .slice(0, 900);

  const toggleAudio = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
    } else {
      const started = speakText(audioScript, speechLocale, () => setSpeaking(false));
      setSpeaking(started);
    }
  };

  const handleDownloadGuide = () => {
    const text = [
      "SAHAYAK AI - VISUAL APPLICATION GUIDE",
      `Scheme: ${scheme.name}`,
      `Coverage: ${isCentral ? "Central Government (All India)" : scheme.state}`,
      `Application Mode: ${scheme.application_mode || "Verify on official portal"}`,
      `Official Link: ${scheme.official_link || scheme.myscheme_url || "Unavailable"}`,
      "",
      `1. WHO CAN APPLY?\n${steps[1].body}`,
      "",
      `2. WHAT BENEFITS ARE AVAILABLE?\n${steps[7].body}`,
      "",
      `3. WHAT DOCUMENTS ARE REQUIRED?\n${steps[2].body}`,
      "",
      `4. WHERE TO APPLY?\n${steps[3].body}`,
      "",
      `5. APPLICATION PROCESS\n${steps[4].body}`,
      "",
      `6. AFTER SUBMISSION\n${steps[5].body}`,
      "",
      `7. HOW TO CHECK STATUS\n${steps[6].body}`,
      "",
      "DISCLAIMER: Preliminary guide from MyScheme snapshot. Always verify on the official government portal.",
    ].join("\n");

    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${scheme.slug}-guide.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className={cn(
        "rounded-2xl border border-teal-200 bg-gradient-to-b from-teal-50/70 to-white p-4 sm:p-5",
        compact && "p-3.5",
      )}
      data-testid={`scheme-flowchart-${scheme.slug}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-teal-100 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white">
            <CategoryIcon className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <h4 className="font-heading text-sm font-bold text-slate-900">{t("flowchartTitle")}</h4>
            <p className="text-[11px] text-slate-600">{t("privacyShort")}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 print:hidden">
          <Button
            type="button"
            size="sm"
            variant={speaking ? "destructive" : "outline"}
            onClick={toggleAudio}
            data-testid={`flowchart-listen-${scheme.slug}`}
            className="h-8 gap-1.5 border-teal-300 bg-white text-xs font-semibold text-teal-800 hover:bg-teal-50"
          >
            {speaking ? <VolumeX className="h-3.5 w-3.5" aria-hidden /> : <Volume2 className="h-3.5 w-3.5" aria-hidden />}
            {speaking ? t("stopAudio") : t("listenAloud")}
          </Button>
          {!compact && (
            <>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => window.print()}
                className="h-8 gap-1 bg-white text-xs"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden />
                Print
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleDownloadGuide}
                className="h-8 gap-1 bg-white text-xs"
              >
                <Download className="h-3.5 w-3.5" aria-hidden />
                Save Guide
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Interactive 8-Step Horizontal Flowchart Rail */}
      <div className="mt-4 overflow-x-auto pb-2" role="tablist" aria-label="Interactive scheme application flowchart">
        <div className="flex min-w-max items-center gap-1.5">
          {steps.map((step, idx) => {
            const StepIcon = step.icon;
            const isSelected = selectedStep === step.num;
            return (
              <div key={step.num} className="flex items-center gap-1.5">
                <button
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedStep(step.num)}
                  data-testid={`flowchart-node-${step.num}`}
                  className={cn(
                    "flex flex-col items-center rounded-xl border-2 px-2.5 py-2 text-center transition-all",
                    step.color,
                    isSelected
                      ? "ring-2 ring-[#0B2545] ring-offset-1 shadow-sm scale-[1.03]"
                      : "opacity-85 hover:opacity-100",
                  )}
                >
                  <StepIcon className="h-4 w-4" aria-hidden />
                  <span className="mt-1 whitespace-nowrap text-[11px] font-bold">
                    {step.shortLabel}
                  </span>
                </button>
                {idx < steps.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-teal-600" aria-hidden />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Step Detail Card */}
      <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs" data-testid="flowchart-active-detail">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-800">
            <activeStep.icon className="h-4 w-4 text-teal-600" aria-hidden />
            {activeStep.question}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-900">
              <MapPin className="h-3 w-3" aria-hidden />
              {isCentral ? "All India" : scheme.state}
            </span>
            {ageBadge && (
              <span className="inline-flex items-center rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-900">
                {ageBadge}
              </span>
            )}
            {amounts.map((amt) => (
              <span
                key={amt}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-700 px-2 py-0.5 font-mono text-[11px] font-bold text-white"
              >
                <Landmark className="h-3 w-3" aria-hidden />
                {amt}
              </span>
            ))}
          </div>
        </div>
        <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-700">
          {activeStep.body}
        </p>
        {selectedStep === 3 && (scheme.official_link || scheme.myscheme_url) && (
          <a
            href={scheme.official_link || scheme.myscheme_url || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
          >
            Open official application portal <ExternalLink className="h-3 w-3" aria-hidden />
          </a>
        )}
      </div>

      {/* Pictorial Documents Strip */}
      <div className="mt-3 rounded-xl border border-amber-200 bg-white p-3.5 shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800">
          <CheckCircle2 className="h-4 w-4 text-amber-600" aria-hidden />
          {t("stepDocuments")}
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {docs.map((doc) => {
            const Icon = doc.icon;
            return (
              <div
                key={doc.id}
                className={cn("flex items-center gap-2 rounded-lg border p-2", doc.colorClass)}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden />
                <div className="min-w-0">
                  <span className="block truncate text-xs font-bold leading-tight">{doc.label}</span>
                  <span className="block truncate text-[10px] opacity-80">{doc.hint}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {!compact && (
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <h5 className="text-xs font-bold text-slate-900">Who can apply?</h5>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 line-clamp-3">{steps[1].body}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <h5 className="text-xs font-bold text-slate-900">What benefits are available?</h5>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 line-clamp-3">{steps[7].body}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <h5 className="text-xs font-bold text-slate-900">After submission &amp; tracking</h5>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 line-clamp-3">{steps[6].body}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <h5 className="text-xs font-bold text-slate-900">Where to apply</h5>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 line-clamp-3">{steps[3].body}</p>
          </div>
        </div>
      )}
    </div>
  );
}
