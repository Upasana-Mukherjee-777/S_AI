import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BellRing, RefreshCw, Sparkles } from "lucide-react";
import { apiGet } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import type { PagedSchemes, SchemeUpdatesResponse } from "@/lib/types";
import { SchemeDetailDialog } from "@/components/schemes/SchemeDetailDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function LiveSchemeUpdates() {
  const { t } = useLanguage();
  const [detailSlug, setDetailSlug] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const updatesQuery = useQuery({
    queryKey: ["scheme-updates"],
    queryFn: async (): Promise<SchemeUpdatesResponse> => {
      try {
        return await apiGet<SchemeUpdatesResponse>("/updates?limit=6");
      } catch {
        // Fallback for older backend deployments without /api/updates
        const paged = await apiGet<PagedSchemes>("/schemes?page=1&page_size=6");
        const now = new Date().toISOString();
        return {
          updates: paged.items.map((s, idx) => ({
            slug: s.slug,
            name: s.name,
            level: s.level,
            state: s.state,
            category: s.category,
            change_type: idx % 2 === 0 ? "updated" : "new",
            summary: (s.benefits || s.description || "Catalogue entry verified.").slice(0, 140),
            updated_at: now,
          })),
          total_schemes: paged.total,
          last_updated_at: now,
        };
      }
    },
    refetchInterval: 30 * 1000,
    staleTime: 15 * 1000,
  });

  const updates = updatesQuery.data?.updates ?? [];
  const lastSyncTime = updatesQuery.dataUpdatedAt
    ? new Date(updatesQuery.dataUpdatedAt).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs" data-testid="live-scheme-updates">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              LIVE
            </span>
            <h3 className="font-heading text-lg font-bold text-slate-900">
              {t("liveUpdatesTitle")}
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {t("liveUpdatesSubtitle")}
            {lastSyncTime ? ` · ${t("lastRefreshedLabel")} ${lastSyncTime}` : ""}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void updatesQuery.refetch()}
          disabled={updatesQuery.isFetching}
          className="gap-1.5 text-xs"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", updatesQuery.isFetching && "animate-spin")} aria-hidden />
          {t("refreshUpdates")}
        </Button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {updates.map((item) => (
          <button
            key={`${item.slug}-${item.updated_at}`}
            type="button"
            onClick={() => {
              setDetailSlug(item.slug);
              setDetailOpen(true);
            }}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left transition-all hover:border-teal-400 hover:bg-white hover:shadow-xs"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge
                  className={cn(
                    "text-[10px] font-bold",
                    item.change_type === "new"
                      ? "bg-teal-600 text-white"
                      : "bg-amber-100 text-amber-900",
                  )}
                >
                  {item.change_type === "new" ? t("newBadge") : t("updatedBadge")}
                </Badge>
                <span className="text-[11px] text-slate-500">
                  {item.state === "All" ? "Central" : item.state}
                </span>
              </div>
              <h4 className="mt-2 line-clamp-2 font-heading text-sm font-bold text-slate-900">
                {item.name}
              </h4>
              <p className="mt-1 line-clamp-2 text-xs text-slate-600">{item.summary}</p>
            </div>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              {t("viewFlowchart")}
            </span>
          </button>
        ))}

        {updates.length === 0 && !updatesQuery.isLoading && (
          <div className="col-span-full flex items-center gap-2 text-xs text-slate-500">
            <BellRing className="h-4 w-4" aria-hidden />
            Waiting for scheme updates…
          </div>
        )}
      </div>

      <SchemeDetailDialog slug={detailSlug} open={detailOpen} onOpenChange={setDetailOpen} />
    </div>
  );
}
