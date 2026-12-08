const SEED_REVIEWS = [
  {
    id: "rev-seed-1",
    scheme_slug: "ahst",
    scheme_name: "\"Advance / High Skill Training\" Component of the \"Development of Industries\" Scheme",
    author_name: "Karthik R.",
    rating: 5,
    helpful_tag: "Clear documents",
    process_understandable: "yes",
    application_outcome: "received_benefit",
    comment: "Applied with residence certificate and ITI marksheet. Stipend details matched the portal.",
    created_at: "2026-11-18T10:30:00+00:00",
  },
  {
    id: "rev-seed-2",
    scheme_slug: "pm-kisan-samman-nidhi",
    scheme_name: "PM Kisan Samman Nidhi Yojana",
    author_name: "Ramesh Kumar",
    rating: 5,
    helpful_tag: "Got approved",
    process_understandable: "yes",
    application_outcome: "received_benefit",
    comment: "Visited CSC with land record and bank passbook; installment came directly to bank account.",
    created_at: "2026-11-24T09:15:00+00:00",
  },
];

const memoryReviews = [...SEED_REVIEWS];

function containsPiiOrSpam(text) {
  if (/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/.test(text)) return "Please do not include Aadhaar or 12-digit ID numbers in public reviews.";
  if (/\b(?:\+91[\s-]?)?[6-9]\d{9}\b/.test(text)) return "Please do not include phone numbers in public reviews.";
  if (/(https?:\/\/\S+.*){2,}/i.test(text)) return "Links are not allowed in citizen reviews.";
  return null;
}

export default async (req) => {
  if (req.method === "GET") {
    const url = new URL(req.url);
    const slug = url.searchParams.get("scheme_slug");
    const items = slug
      ? memoryReviews.filter((r) => r.scheme_slug === slug)
      : memoryReviews;
    const total = items.length;
    const avg = total
      ? Number((items.reduce((acc, r) => acc + r.rating, 0) / total).toFixed(1))
      : 0;
    return Response.json({
      reviews: items.slice(0, 30),
      average_rating: avg,
      total_reviews: total,
    });
  }

  if (req.method === "POST") {
    try {
      const body = await req.json();
      const comment = String(body?.comment || "").trim();
      if (comment.length < 5) {
        return Response.json({ detail: "Please write at least 5 characters in your review." }, { status: 422 });
      }
      const modError = containsPiiOrSpam(comment);
      if (modError) {
        return Response.json({ detail: modError }, { status: 422 });
      }
      const review = {
        id: `rev-${Date.now()}`,
        scheme_slug: String(body?.scheme_slug || "general"),
        scheme_name: String(body?.scheme_name || "Government Scheme"),
        author_name: String(body?.author_name || "Anonymous Citizen").trim() || "Anonymous Citizen",
        rating: Math.min(5, Math.max(1, Number(body?.rating || 5))),
        helpful_tag: String(body?.helpful_tag || "Helpful"),
        process_understandable: String(body?.process_understandable || "yes"),
        application_outcome: String(body?.application_outcome || "prefer_not_to_say"),
        comment: comment.slice(0, 800),
        created_at: new Date().toISOString(),
      };
      memoryReviews.unshift(review);
      return Response.json(review, { status: 201 });
    } catch (err) {
      return Response.json(
        { detail: err instanceof Error ? err.message : "Invalid request" },
        { status: 400 },
      );
    }
  }

  return Response.json({ detail: "Method not allowed" }, { status: 405 });
};

export const config = {
  path: "/api/reviews",
  method: ["GET", "POST"],
};
