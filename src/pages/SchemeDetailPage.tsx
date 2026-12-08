import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CalendarCheck2, ExternalLink, Loader2, Sparkles, TriangleAlert } from "lucide-react";
import { apiGet } from "@/lib/api";
import type { SchemeDetail } from "@/lib/types";
import { SchemeFlowchart } from "@/components/visual/SchemeFlowchart";
import { SchemeReviews } from "@/components/reviews/SchemeReviews";
import { useAssistant } from "@/components/assistant/AssistantContext";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";

export default function SchemeDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { openAssistantWith } = useAssistant();

  const detail = useQuery({
    queryKey: ["scheme", slug],
    queryFn: () => apiGet<SchemeDetail>(`/schemes/${encodeURIComponent(slug || "")}`),
    enabled: !!slug,
    retry: 1,
  });

  if (detail.isLoading) {
    return (
      <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-16 text-sm text-slate-600">
        <Loader2 className="h-5 w-5 animate-spin text-teal-700" aria-hidden />
        Loading scheme guide…
      </div>
    );
  }

  if (detail.isError || !detail.data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <TriangleAlert className="mx-auto h-10 w-10 text-amber-600" aria-hidden />
        <h1 className="mt-3 font-heading text-2xl font-bold text-slate-900">Scheme not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          This scheme link may be outdated or unavailable in the current snapshot.
        </p>
        <Link to="/schemes" className={buttonVariants({ className: "mt-6 gap-2" })}>
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Browse all schemes
        </Link>
      </div>
    );
  }

  const s = detail.data;
  const isCentral = s.level.toLowerCase().startsWith("central") || s.state === "All";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/schemes" className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:underline print:hidden">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to scheme explorer
      </Link>

      <header className="mt-4 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className={isCentral ? "border-blue-200 bg-blue-50 text-blue-800" : "border-teal-200 bg-teal-50 text-teal-800"}>
            {isCentral ? "Central Government" : s.state}
          </Badge>
          {s.category && <Badge variant="secondary">{s.category}</Badge>}
          {s.application_mode && <Badge variant="outline">Apply: {s.application_mode}</Badge>}
          {s.verification_status === "outdated" && (
            <Badge variant="destructive">Needs Verification</Badge>
          )}
        </div>

        <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {s.name}
        </h1>
        {s.description && (
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.description}</p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <CalendarCheck2 className="h-3.5 w-3.5 text-teal-700" aria-hidden />
          <span>
            Source: {s.source_name || "MyScheme portal snapshot"}
            {s.last_verified_at ? ` · Last verified ${new Date(s.last_verified_at).toLocaleDateString("en-IN")}` : " · Snapshot 15 Aug 2026"}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 print:hidden">
          {s.official_link && (
            <a href={s.official_link} target="_blank" rel="noopener noreferrer">
              <Button size="sm" className="gap-2">
                <ExternalLink className="h-4 w-4" aria-hidden />
                Open official portal
              </Button>
            </a>
          )}
          {s.myscheme_url && (
            <a href={s.myscheme_url} target="_blank" rel="noopener noreferrer">
              <Button size="sm" variant="outline" className="gap-2">
                <ExternalLink className="h-4 w-4" aria-hidden />
                MyScheme page
              </Button>
            </a>
          )}
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="gap-2"
            onClick={() =>
              openAssistantWith({
                schemeSlug: s.slug,
                schemeName: s.name,
                prompt: `Explain eligibility, benefits, documents, and how to apply for ${s.name}.`,
              })
            }
          >
            <Sparkles className="h-4 w-4 text-teal-700" aria-hidden />
            Ask AI about this scheme
          </Button>
        </div>
      </header>

      <section className="mt-6">
        <SchemeFlowchart scheme={s} />
      </section>

      {s.exclusions && (
        <section className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-amber-900">
            Exclusions / Who is not eligible
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-amber-900">{s.exclusions}</p>
        </section>
      )}

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 print:hidden">
        <SchemeReviews schemeSlug={s.slug} schemeName={s.name} />
      </section>
    </div>
  );
}
