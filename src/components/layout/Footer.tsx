import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Landmark, ExternalLink, RefreshCw, Clock } from "lucide-react";
import { apiGet } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import type { DatasetMeta } from "@/lib/types";

export default function Footer() {
  const { t, lang } = useLanguage();
  const queryClient = useQueryClient();
  const [pageLoadedAt, setPageLoadedAt] = useState<Date>(() => new Date());

  const meta = useQuery({
    queryKey: ["meta"],
    queryFn: () => apiGet<DatasetMeta>("/meta"),
    staleTime: 60 * 1000,
    refetchInterval: 60 * 1000,
    retry: 1,
  });

  const lastRefreshedDate = meta.dataUpdatedAt ? new Date(meta.dataUpdatedAt) : pageLoadedAt;
  const formattedRefresh = lastRefreshedDate.toLocaleString(
    lang === "bn" ? "bn-IN" : lang === "hi" ? "hi-IN" : "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    },
  );

  const handleRefreshNow = async () => {
    setPageLoadedAt(new Date());
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["meta"] }),
      queryClient.invalidateQueries({ queryKey: ["scheme-updates"] }),
      queryClient.invalidateQueries({ queryKey: ["schemes"] }),
    ]);
  };
  return (
    <footer className="bg-[#081A2E] text-slate-300 print:hidden">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white">
                <Landmark className="h-5 w-5" aria-hidden />
              </span>
              <span className="font-heading text-lg font-bold text-white">Sahayak AI</span>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              {t("footerAbout")}
            </p>
            <p data-testid="footer-privacy-notice" className="mt-4 max-w-md rounded-lg border border-teal-800/60 bg-teal-900/30 p-3 text-xs leading-relaxed text-teal-100">
              <strong className="font-semibold text-white">{t("footerPrivacyLabel")}</strong>{" "}
              {t("footerPrivacyText")}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">{t("footerExplore")}</h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link to="/find-schemes" data-testid="footer-link-find" className="hover:text-teal-300 transition-colors duration-150">{t("navFind")}</Link></li>
              <li><Link to="/visual-guide" data-testid="footer-link-visual" className="hover:text-teal-300 transition-colors duration-150">{t("navVisualGuide")}</Link></li>
              <li><Link to="/assistant" data-testid="footer-link-assistant" className="hover:text-teal-300 transition-colors duration-150">{t("navAssistant")}</Link></li>
              <li><Link to="/schemes" data-testid="footer-link-browse" className="hover:text-teal-300 transition-colors duration-150">{t("navBrowse")}</Link></li>
              <li><Link to="/demo-profiles" data-testid="footer-link-demo" className="hover:text-teal-300 transition-colors duration-150">{t("navDemo")}</Link></li>
              <li><Link to="/admin" data-testid="footer-link-admin" className="hover:text-teal-300 transition-colors duration-150">{t("navAdmin")}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">{t("footerSources")}</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href="https://www.myscheme.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="footer-link-myscheme"
                  className="inline-flex items-center gap-1 hover:text-teal-300 transition-colors duration-150"
                >
                  MyScheme.gov.in (official portal) <ExternalLink className="h-3 w-3" aria-hidden />
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/Aryan-Pardeshi/gov-myscheme-dataset"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="footer-link-dataset"
                  className="inline-flex items-center gap-1 hover:text-teal-300 transition-colors duration-150"
                >
                  Community dataset snapshot (Apache-2.0) <ExternalLink className="h-3 w-3" aria-hidden />
                </a>
              </li>
              <li className="text-xs text-slate-500">Dataset version noted: 15 Aug 2026. Information can change — always verify on the official portal.</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6" data-testid="footer-disclaimer">
          <p className="text-xs leading-relaxed text-slate-400">
            <strong className="font-semibold text-slate-200">{t("footerDisclaimerLabel")}</strong>{" "}
            {t("footerDisclaimerText")}
          </p>

          <div
            data-testid="footer-last-refreshed"
            className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs text-slate-300"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden />
              <Clock className="h-3.5 w-3.5 text-teal-300" aria-hidden />
              <span>
                <strong className="font-semibold text-white">{t("lastRefreshedLabel")}</strong>{" "}
                <time dateTime={lastRefreshedDate.toISOString()} className="font-mono text-teal-200">
                  {formattedRefresh}
                </time>
              </span>
              {meta.data && (
                <span className="text-slate-400">
                  · {meta.data.total_schemes.toLocaleString("en-IN")} {t("schemesLoadedLabel")}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => void handleRefreshNow()}
              disabled={meta.isFetching}
              data-testid="footer-refresh-button"
              className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-white/20 disabled:opacity-60"
            >
              <RefreshCw className={`h-3 w-3 ${meta.isFetching ? "animate-spin" : ""}`} aria-hidden />
              {t("refreshUpdates")}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
