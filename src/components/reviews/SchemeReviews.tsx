import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Info, Loader2, MessageSquarePlus, ShieldCheck, Star } from "lucide-react";
import { toast } from "sonner";
import { apiGet, apiPost } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import type { SchemeReview, SchemeReviewsResponse } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const LOCAL_REVIEWS_KEY = "sahayak:local_reviews";

function loadLocalReviews(slug?: string): SchemeReview[] {
  try {
    const raw = localStorage.getItem(LOCAL_REVIEWS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SchemeReview[];
    return slug ? parsed.filter((r) => r.scheme_slug === slug) : parsed;
  } catch {
    return [];
  }
}

function saveLocalReview(review: SchemeReview) {
  try {
    const current = loadLocalReviews();
    localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify([review, ...current].slice(0, 50)));
  } catch {
    // ignore storage errors
  }
}

const HELPFUL_TAGS = [
  "Got approved",
  "Clear documents",
  "Easy online form",
  "Needed CSC help",
  "Slow verification",
];

const OUTCOME_LABELS: Record<string, string> = {
  received_benefit: "Received benefit",
  applied_pending: "Applied (pending)",
  not_applied: "Checked info only",
  prefer_not_to_say: "Prefer not to share",
};

interface SchemeReviewsProps {
  schemeSlug?: string;
  schemeName?: string;
  compact?: boolean;
}

export function SchemeReviews({
  schemeSlug,
  schemeName = "Government Scheme",
  compact = false,
}: SchemeReviewsProps) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(5);
  const [helpfulTag, setHelpfulTag] = useState(HELPFUL_TAGS[0]);
  const [processUnderstandable, setProcessUnderstandable] = useState<"yes" | "somewhat" | "no">("yes");
  const [applicationOutcome, setApplicationOutcome] = useState<string>("prefer_not_to_say");
  const [comment, setComment] = useState("");

  const reviewsQuery = useQuery({
    queryKey: ["reviews", schemeSlug ?? "all"],
    queryFn: async () => {
      try {
        const path = schemeSlug
          ? `/reviews?scheme_slug=${encodeURIComponent(schemeSlug)}`
          : "/reviews";
        return await apiGet<SchemeReviewsResponse>(path);
      } catch {
        const local = loadLocalReviews(schemeSlug);
        const avg = local.length
          ? Number((local.reduce((s, r) => s + r.rating, 0) / local.length).toFixed(1))
          : 0;
        return { reviews: local, average_rating: avg, total_reviews: local.length };
      }
    },
    refetchInterval: 30 * 1000,
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      const cleanComment = comment.trim();
      if (cleanComment.length < 5) {
        throw new Error("Please write at least 5 characters in your review.");
      }
      if (/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/.test(cleanComment) || /\b(?:\+91[\s-]?)?[6-9]\d{9}\b/.test(cleanComment)) {
        throw new Error("For your privacy, do not include Aadhaar or phone numbers in public reviews.");
      }
      const payload = {
        scheme_slug: schemeSlug || "general",
        scheme_name: schemeName,
        author_name: authorName.trim() || "Anonymous Citizen",
        rating,
        helpful_tag: helpfulTag,
        process_understandable: processUnderstandable,
        application_outcome: applicationOutcome,
        comment: cleanComment,
      };
      try {
        return await apiPost<SchemeReview>("/reviews", payload);
      } catch (err) {
        if (err instanceof Error && "status" in err && (err as { status: number }).status === 422) {
          throw err;
        }
        const fallbackReview: SchemeReview = {
          id: `local-${Date.now()}`,
          ...payload,
          created_at: new Date().toISOString(),
        };
        saveLocalReview(fallbackReview);
        return fallbackReview;
      }
    },
    onSuccess: (created) => {
      saveLocalReview(created);
      setComment("");
      setAuthorName("");
      toast.success("Thank you! Your citizen feedback has been recorded.");
      void queryClient.invalidateQueries({ queryKey: ["reviews"] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Could not submit review");
    },
  });

  const reviews = reviewsQuery.data?.reviews ?? [];
  const avg = reviewsQuery.data?.average_rating ?? 0;

  return (
    <div className="space-y-4" data-testid="scheme-reviews-section">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-heading text-base font-bold text-slate-900">{t("reviewsTitle")}</h4>
          <p className="text-xs text-slate-500">
            Community feedback — unverified citizen experiences, separate from official government rules.
          </p>
        </div>
        {reviews.length > 0 && (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" aria-hidden />
            <span>{avg} / 5</span>
            <span className="text-amber-700">({reviews.length})</span>
          </div>
        )}
      </div>

      {/* Distinction notice */}
      <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-[11px] text-slate-600">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden />
        <span>
          <strong>Citizen Experiences Only:</strong> Reviews below reflect individual users&apos; personal experiences and are <strong>not official government eligibility statements</strong>.
        </span>
      </div>

      {/* Review form */}
      {schemeSlug && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitMutation.mutate();
          }}
          className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
          data-testid="review-submit-form"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-800">
            <span className="flex items-center gap-1.5">
              <MessageSquarePlus className="h-4 w-4 text-teal-700" aria-hidden />
              {t("writeReview")}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-normal text-teal-800">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
              Never share Aadhaar, bank, or phone numbers
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-0.5 transition-transform hover:scale-110"
                >
                  <Star
                    className={cn(
                      "h-5 w-5",
                      star <= rating
                        ? "fill-amber-400 text-amber-500"
                        : "text-slate-300",
                    )}
                  />
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {HELPFUL_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setHelpfulTag(tag)}
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors",
                    helpfulTag === tag
                      ? "border-teal-600 bg-teal-600 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-teal-400",
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div>
              <Label htmlFor="review-understandable" className="text-[11px] text-slate-600">
                Was the application process understandable?
              </Label>
              <select
                id="review-understandable"
                value={processUnderstandable}
                onChange={(e) => setProcessUnderstandable(e.target.value as "yes" | "somewhat" | "no")}
                className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800"
              >
                <option value="yes">Yes, easy to understand</option>
                <option value="somewhat">Somewhat clear</option>
                <option value="no">No, confusing</option>
              </select>
            </div>
            <div>
              <Label htmlFor="review-outcome" className="text-[11px] text-slate-600">
                Application status (optional)
              </Label>
              <select
                id="review-outcome"
                value={applicationOutcome}
                onChange={(e) => setApplicationOutcome(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-800"
              >
                <option value="prefer_not_to_say">Prefer not to share</option>
                <option value="received_benefit">Successfully received benefit</option>
                <option value="applied_pending">Applied, waiting for approval</option>
                <option value="not_applied">Only checked scheme information</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <div>
              <Label htmlFor="review-author" className="sr-only">
                Your name (optional)
              </Label>
              <Input
                id="review-author"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Your name (optional)"
                className="h-9 bg-white text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="review-comment" className="sr-only">
                Your review
              </Label>
              <Input
                id="review-comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your honest experience (no phone/Aadhaar/links)…"
                data-testid="review-comment-input"
                className="h-9 bg-white text-xs"
              />
            </div>
          </div>

          <Button
            type="submit"
            size="sm"
            disabled={submitMutation.isPending}
            data-testid="review-submit-btn"
            className="gap-1.5 bg-teal-700 text-xs text-white hover:bg-teal-600"
          >
            {submitMutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />}
            {t("submitReview")}
          </Button>
        </form>
      )}

      {/* Review list */}
      <div className={cn("space-y-2.5", compact && "max-h-60 overflow-y-auto pr-1")}>
        {reviewsQuery.isLoading && (
          <p className="text-xs text-slate-500">Loading reviews…</p>
        )}
        {!reviewsQuery.isLoading && reviews.length === 0 && (
          <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
            No citizen reviews yet for this scheme. Be the first to share your experience!
          </p>
        )}
        {reviews.slice(0, compact ? 4 : 10).map((rev) => (
          <article
            key={rev.id}
            className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-slate-900">{rev.author_name}</span>
                <Badge variant="secondary" className="text-[10px]">
                  {rev.helpful_tag}
                </Badge>
                {rev.application_outcome && rev.application_outcome !== "prefer_not_to_say" && (
                  <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-[10px] text-emerald-800">
                    {OUTCOME_LABELS[rev.application_outcome] || rev.application_outcome}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-0.5 text-amber-500">
                {Array.from({ length: rev.rating }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-amber-400" aria-hidden />
                ))}
              </div>
            </div>
            {!schemeSlug && (
              <p className="mt-1 font-medium text-teal-800">{rev.scheme_name}</p>
            )}
            <p className="mt-1.5 leading-relaxed text-slate-600">{rev.comment}</p>
            {rev.process_understandable && (
              <p className="mt-1 text-[10px] text-slate-400">
                Process clear? {rev.process_understandable === "yes" ? "Yes" : rev.process_understandable === "somewhat" ? "Somewhat" : "No"}
              </p>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
