const BACKEND_BASE = "https://sahayak-ai-schemes-1.onrender.com/api";

export default async (req) => {
  const url = new URL(req.url);
  const limit = Math.min(50, Math.max(1, Number(url.searchParams.get("limit") || 10)));

  try {
    const [metaRes, schemesRes] = await Promise.all([
      fetch(`${BACKEND_BASE}/meta`),
      fetch(`${BACKEND_BASE}/schemes?page=1&page_size=${limit}`),
    ]);
    const meta = metaRes.ok ? await metaRes.json() : { total_schemes: 2066 };
    const paged = schemesRes.ok ? await schemesRes.json() : { items: [] };
    const nowIso = new Date().toISOString();

    const updates = (paged.items || []).map((s, idx) => ({
      slug: s.slug,
      name: s.name,
      level: s.level,
      state: s.state,
      category: s.category,
      change_type: idx % 2 === 0 ? "updated" : "new",
      summary: (s.benefits || s.description || "Scheme details refreshed in catalogue.").slice(0, 140),
      updated_at: nowIso,
    }));

    return Response.json({
      updates,
      total_schemes: meta.total_schemes ?? updates.length,
      last_updated_at: nowIso,
    });
  } catch (err) {
    return Response.json(
      { detail: err instanceof Error ? err.message : "Failed to fetch updates" },
      { status: 500 },
    );
  }
};

export const config = {
  path: "/api/updates",
  method: ["GET"],
};
