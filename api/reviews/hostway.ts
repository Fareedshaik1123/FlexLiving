// api/reviews/hostaway.ts
import type { VercelRequest, VercelResponse } from "@vercel/node";

// Minimal mock dataset in the same shape as the Hostaway example in the PDF.
// You can expand this list with the “provided JSON” you were given externally.
const MOCK_HOSTAWAY_RESPONSE = {
  status: "success",
  result: [
    {
      id: 7453,
      type: "host-to-guest",
      status: "published",
      rating: null,
      publicReview: "Shane and family are wonderful! Would definitely host again :)",
      reviewCategory: [
        { category: "cleanliness", rating: 10 },
        { category: "communication", rating: 10 },
        { category: "respect_house_rules", rating: 10 },
      ],
      submittedAt: "2020-08-21 22:45:14",
      guestName: "Shane Finkelstein",
      listingName: "2B N1 A - 29 Shoreditch Heights",
    },
  ],
};

// Normalized shape (matches what a frontend dashboard typically wants)
function normalizeHostawayReview(r: any) {
  return {
    hostaway_id: r.id,
    type: r.type ?? "guest-to-host",
    status: r.status ?? "published",
    rating: r.rating ?? null,
    public_review: r.publicReview ?? "",
    submitted_at: r.submittedAt ? new Date(r.submittedAt).toISOString() : new Date().toISOString(),
    guest_name: r.guestName ?? null,
    listing_name: r.listingName ?? null,
    channel: r.channel ?? "hostaway", // if your provided JSON includes channel, map it here
    categories: Array.isArray(r.reviewCategory)
      ? r.reviewCategory.map((c: any) => ({ category: c.category, rating: c.rating }))
      : [],
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ status: "fail", message: "Method not allowed" });
  }

  // Mock-first (matches the brief: sandbox has no reviews, use provided JSON to mock) :contentReference[oaicite:5]{index=5}
  const normalized = MOCK_HOSTAWAY_RESPONSE.result.map(normalizeHostawayReview);

  return res.status(200).json({
    status: "success",
    result: normalized,
    count: normalized.length,
  });
}
