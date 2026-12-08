import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bot,
  ExternalLink,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  User,
  Volume2,
  VolumeX,
  Workflow,
} from "lucide-react";
import { sendAssistantMessage } from "@/lib/assistantApi";
import { speakText, stopSpeaking, useLanguage } from "@/lib/i18n";
import { loadProfile, saveProfile } from "@/lib/options";
import type {
  AssistantMessage,
  AssistantSuggestedScheme,
  CitizenProfile,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SchemeDetailDialog } from "@/components/schemes/SchemeDetailDialog";
import { useAssistant } from "./AssistantContext";

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestedSchemes?: AssistantSuggestedScheme[];
  quickReplies?: string[];
}

const DEFAULT_STARTERS = [
  "I am a 19-year-old female student in Bihar looking for scholarships",
  "I am a small farmer in Madhya Pradesh needing crop support",
  "Senior citizen pension schemes",
  "Healthcare insurance schemes for low-income families",
];

function renderFormattedText(text: string) {
  return text.split("\n").map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <span key={lineIdx} className="block min-h-[1.15em]">
        {parts.map((part, idx) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={idx} className="font-semibold text-slate-900">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith("_") && part.endsWith("_") && part.length > 2) {
            return (
              <em key={idx} className="text-xs text-slate-500">
                {part.slice(1, -1)}
              </em>
            );
          }
          return <span key={idx}>{part}</span>;
        })}
      </span>
    );
  });
}

interface AssistantPanelProps {
  variant?: "widget" | "page";
  onProfileChange?: (profile: CitizenProfile | null) => void;
  onAfterNavigate?: () => void;
}

export function AssistantPanel({
  variant = "widget",
  onProfileChange,
  onAfterNavigate,
}: AssistantPanelProps) {
  const navigate = useNavigate();
  const { pendingLaunch, clearPendingLaunch } = useAssistant();
  const { lang, speechLocale, t, assistantStarters } = useLanguage();
  const [profile, setProfile] = useState<CitizenProfile | null>(() => loadProfile());
  const [activeSchemeSlug, setActiveSchemeSlug] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingTurnId, setSpeakingTurnId] = useState<string | null>(null);
  const [detailSlug, setDetailSlug] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      id: "welcome",
      role: "assistant",
      content: t("assistantWelcome"),
      quickReplies: assistantStarters,
    },
  ]);

  useEffect(() => {
    setTurns((prev) =>
      prev.map((turn) =>
        turn.id === "welcome"
          ? { ...turn, content: t("assistantWelcome"), quickReplies: assistantStarters }
          : turn,
      ),
    );
  }, [lang, t, assistantStarters]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [turns, isSending]);

  const handleSend = async (overrideText?: string, overrideSlug?: string | null) => {
    const text = (overrideText ?? input).trim();
    if (!text || isSending) return;

    const userTurn: ChatTurn = {
      id: `user-${Date.now()}`,
      role: "user",
      content: text,
    };

    const historyPayload: AssistantMessage[] = turns
      .filter((t) => t.id !== "welcome")
      .slice(-8)
      .map((t) => ({ role: t.role, content: t.content }));

    setTurns((prev) => [...prev, userTurn]);
    if (!overrideText) setInput("");
    setIsSending(true);

    const slugToUse = overrideSlug !== undefined ? overrideSlug : activeSchemeSlug;

    try {
      const res = await sendAssistantMessage({
        message: text,
        history: historyPayload,
        profile,
        scheme_slug: slugToUse,
        language: lang,
      });

      if (res.extracted_profile) {
        setProfile(res.extracted_profile);
        onProfileChange?.(res.extracted_profile);
      }

      const assistantTurn: ChatTurn = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: res.reply,
        suggestedSchemes: res.suggested_schemes,
        quickReplies: res.quick_replies,
      };
      setTurns((prev) => [...prev, assistantTurn]);
    } catch {
      setTurns((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content:
            "I could not reach the scheme catalogue right now. Please try again in a moment, or use **Find Schemes** to run a profile search.",
          quickReplies: DEFAULT_STARTERS.slice(0, 2),
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    if (!pendingLaunch) return;
    const { prompt, schemeSlug } = pendingLaunch;
    clearPendingLaunch();
    if (schemeSlug !== undefined) {
      setActiveSchemeSlug(schemeSlug ?? null);
    }
    if (prompt) {
      void handleSend(prompt, schemeSlug ?? null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingLaunch]);

  const handleReset = () => {
    const current = loadProfile();
    setProfile(current);
    setActiveSchemeSlug(null);
    onProfileChange?.(current);
    setTurns([
      {
        id: "welcome",
        role: "assistant",
        content:
          "Conversation cleared. Tell me about yourself or ask a question about any Indian government welfare scheme.",
        quickReplies: DEFAULT_STARTERS,
      },
    ]);
  };

  const handleApplyProfile = () => {
    if (!profile) return;
    saveProfile(profile);
    onAfterNavigate?.();
    navigate("/results");
  };

  const handleToggleVoiceInput = () => {
    type SpeechRecognitionCtor = new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
    };
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Recognition || isListening) return;

    const rec = new Recognition();
    rec.lang = speechLocale;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    setIsListening(true);
    rec.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript ?? "";
      if (transcript.trim()) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    rec.start();
  };

  const handleToggleSpeak = (turnId: string, content: string) => {
    if (speakingTurnId === turnId) {
      stopSpeaking();
      setSpeakingTurnId(null);
    } else {
      const ok = speakText(content, speechLocale, () => setSpeakingTurnId(null));
      if (ok) setSpeakingTurnId(turnId);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void handleSend();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  const latestTurn = turns[turns.length - 1];
  const latestQuickReplies =
    latestTurn?.role === "assistant" && !isSending ? latestTurn.quickReplies ?? [] : [];

  return (
    <div
      className={cn(
        "flex flex-col bg-white",
        variant === "widget" ? "h-[500px] sm:h-[540px]" : "h-[600px] rounded-2xl border border-slate-200 shadow-sm",
      )}
      data-testid="assistant-panel"
    >
      {/* Top status bar */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <ShieldCheck className="h-3.5 w-3.5 text-teal-600" aria-hidden />
          <span>{t("privacyShort")}</span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleReset}
          data-testid="assistant-reset-btn"
          className="h-7 gap-1 px-2 text-xs text-slate-600 hover:text-slate-900"
        >
          <RotateCcw className="h-3 w-3" aria-hidden />
          {t("assistantReset")}
        </Button>
      </div>

      {/* Detected profile banner */}
      {profile && (
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b border-teal-200/70 bg-teal-50/70 px-4 py-2 text-xs"
          data-testid="assistant-profile-banner"
        >
          <div className="flex flex-wrap items-center gap-1.5 text-teal-900">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-teal-600" aria-hidden />
            <span className="font-semibold">{t("assistantActiveProfile")}</span>
            <span>
              {[
                profile.state !== "All" ? profile.state : "All India",
                `Age ${profile.age}`,
                profile.gender,
                profile.occupation,
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={handleApplyProfile}
            data-testid="assistant-apply-profile-btn"
            className="h-7 gap-1 bg-teal-700 px-2.5 text-xs text-white hover:bg-teal-600"
          >
            {t("assistantViewRanked")}
            <ArrowRight className="h-3 w-3" aria-hidden />
          </Button>
        </div>
      )}

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4" data-testid="assistant-messages">
        {turns.map((turn) => (
          <div
            key={turn.id}
            className={cn("flex gap-2.5", turn.role === "user" ? "justify-end" : "justify-start")}
          >
            {turn.role === "assistant" && (
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0B2545] text-white">
                <Bot className="h-4 w-4" aria-hidden />
              </span>
            )}

            <div className={cn("max-w-[85%] space-y-2.5", turn.role === "user" && "items-end")}>
              <div
                className={cn(
                  "rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                  turn.role === "user"
                    ? "rounded-tr-sm bg-[#0B2545] text-white"
                    : "rounded-tl-sm border border-slate-200 bg-slate-50 text-slate-700",
                )}
              >
                {turn.role === "user" ? turn.content : renderFormattedText(turn.content)}
                {turn.role === "assistant" && (
                  <div className="mt-2 flex justify-end border-t border-slate-200/70 pt-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleSpeak(turn.id, turn.content)}
                      className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-teal-800 hover:bg-teal-50"
                    >
                      {speakingTurnId === turn.id ? (
                        <VolumeX className="h-3 w-3 text-red-600" aria-hidden />
                      ) : (
                        <Volume2 className="h-3 w-3 text-teal-700" aria-hidden />
                      )}
                      {speakingTurnId === turn.id ? t("stopAudio") : t("listenAloud")}
                    </button>
                  </div>
                )}
              </div>

              {/* Suggested scheme cards */}
              {turn.suggestedSchemes && turn.suggestedSchemes.length > 0 && (
                <div className="space-y-2" data-testid="assistant-suggested-schemes">
                  {turn.suggestedSchemes.map((s) => {
                    const isCentral =
                      s.level.toLowerCase().startsWith("central") || s.state === "All";
                    return (
                      <div
                        key={s.slug}
                        className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs transition-colors hover:border-teal-300"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge
                              variant="outline"
                              className={cn(
                                "text-[11px]",
                                isCentral
                                  ? "border-blue-200 bg-blue-50 text-blue-800"
                                  : "border-teal-200 bg-teal-50 text-teal-800",
                              )}
                            >
                              {isCentral ? "Central" : s.state}
                            </Badge>
                            {s.category && (
                              <Badge variant="secondary" className="text-[11px]">
                                {s.category}
                              </Badge>
                            )}
                          </div>
                          {s.score !== null && (
                            <span className="rounded bg-teal-50 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-teal-800">
                              {s.score}/100
                            </span>
                          )}
                        </div>
                        <h4 className="mt-1.5 font-heading text-sm font-bold text-slate-900">
                          {s.name}
                        </h4>
                        <p className="mt-0.5 text-xs text-slate-600">{s.reason}</p>
                        {s.benefits && (
                          <p className="mt-1 line-clamp-2 text-xs text-slate-500">{s.benefits}</p>
                        )}
                        <div className="mt-2.5 flex flex-wrap items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            className="h-7 gap-1 px-2.5 text-xs"
                            onClick={() => {
                              setDetailSlug(s.slug);
                              setDetailOpen(true);
                            }}
                          >
                            <Workflow className="h-3 w-3 text-teal-700" aria-hidden />
                            {t("viewFlowchart")}
                          </Button>
                          {s.official_link && (
                            <a
                              href={s.official_link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              Official Portal
                              <ExternalLink className="h-3 w-3" aria-hidden />
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {turn.role === "user" && (
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-600 text-white">
                <User className="h-4 w-4" aria-hidden />
              </span>
            )}
          </div>
        ))}

        {isSending && (
          <div className="flex items-center gap-2 text-xs text-slate-500" data-testid="assistant-loading">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B2545] text-white">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            </span>
            <span>{t("assistantSearching")}</span>
          </div>
        )}
      </div>

      {/* Quick replies */}
      {latestQuickReplies.length > 0 && (
        <div className="flex flex-wrap gap-1.5 border-t border-slate-100 bg-slate-50/50 px-4 py-2">
          {latestQuickReplies.map((qr) => (
            <button
              key={qr}
              type="button"
              onClick={() => void handleSend(qr)}
              className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-left text-xs text-slate-700 transition-colors hover:border-teal-400 hover:bg-teal-50 hover:text-teal-800"
            >
              {qr}
            </button>
          ))}
        </div>
      )}

      {/* Composer */}
      <form onSubmit={onSubmit} className="flex items-end gap-2 border-t border-slate-200 p-3">
        <button
          type="button"
          onClick={handleToggleVoiceInput}
          aria-label="Speak your question"
          title="Speak your question"
          data-testid="assistant-mic-btn"
          className={cn(
            "flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-lg border transition-colors",
            isListening
              ? "border-red-400 bg-red-50 text-red-600 animate-pulse"
              : "border-slate-300 bg-white text-slate-600 hover:border-teal-500 hover:text-teal-700",
          )}
        >
          {isListening ? <MicOff className="h-4 w-4" aria-hidden /> : <Mic className="h-4 w-4" aria-hidden />}
        </button>
        <textarea
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={t("assistantPlaceholder")}
          aria-label="Message Sahayak AI Assistant"
          data-testid="assistant-input"
          className="max-h-24 min-h-[38px] flex-1 resize-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
        />
        <Button
          type="submit"
          size="sm"
          disabled={!input.trim() || isSending}
          data-testid="assistant-send-btn"
          className="h-[38px] shrink-0 gap-1.5 bg-teal-600 px-3.5 text-white hover:bg-teal-500"
        >
          <Send className="h-4 w-4" aria-hidden />
          <span className="sr-only sm:not-sr-only">{t("assistantSend")}</span>
        </Button>
      </form>

      <SchemeDetailDialog slug={detailSlug} open={detailOpen} onOpenChange={setDetailOpen} />
    </div>
  );
}
