import { Bot, Sparkles, X } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "@/lib/i18n";
import { useAssistant } from "./AssistantContext";
import { AssistantPanel } from "./AssistantPanel";

export function AssistantWidget() {
  const { isOpen, setIsOpen } = useAssistant();
  const { pathname } = useLocation();
  const { t } = useLanguage();

  // On the dedicated /assistant page, hide the floating launcher to avoid duplicate chat panels.
  if (pathname === "/assistant") {
    return null;
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 print:hidden">
      {isOpen && (
        <div
          role="dialog"
          aria-label="Sahayak AI Assistant"
          data-testid="assistant-widget-dialog"
          className="w-[calc(100vw-2rem)] max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between bg-[#0B2545] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/20 text-teal-300">
                <Bot className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <h2 className="font-heading text-sm font-bold leading-tight">{t("assistantTitle")}</h2>
                <p className="text-[11px] text-slate-300">{t("assistantSubtitle")}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close AI Assistant"
              data-testid="assistant-widget-close"
              className="rounded-md p-1 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
          <AssistantPanel variant="widget" onAfterNavigate={() => setIsOpen(false)} />
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        data-testid="assistant-widget-toggle"
        className="inline-flex items-center gap-2 rounded-full bg-[#0B2545] px-4 py-3 text-sm font-semibold text-white shadow-lg ring-1 ring-teal-400/40 transition-all hover:-translate-y-0.5 hover:bg-[#13345e]"
      >
        <Sparkles className="h-4 w-4 text-teal-300" aria-hidden />
        <span>{isOpen ? t("assistantWidgetClose") : t("assistantWidgetOpen")}</span>
      </button>
    </div>
  );
}
