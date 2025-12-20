## Project info

# Flex Living – Reviews Dashboard

## Overview
This project implements a Reviews Dashboard for Flex Living to help managers assess property performance based on guest reviews, analyze trends, and control which reviews are published on the public property page.


## Run locally

Prerequisites: Node.js and npm (or a compatible package manager).

Steps from the folder root:


```sh
# Step 1: Install the necessary dependencies.
npm install
npm i

# Step 2: Start the development server with auto-reloading and an instant preview.
npm run dev
```

The solution includes:
- A **Manager Dashboard** with filtering, analytics, and an approval workflow for public display.
- A **Review Display Page** that shows **only manager-approved** reviews within a property detail layout.
- A **Hostaway integration layer (mock-friendly)** with review normalization.
- An **optional Google Reviews exploration** via Google Places API (config-dependent).

The assessment requires:
- Hostaway mocked integration + normalization
- Dashboard + public display page
- Google Reviews exploration (implement if feasible, otherwise document findings)
- A tested API route like `GET /api/reviews/hostaway`
- Brief documentation (1–2 pages) including tech stack, decisions, API behavior, Google findings
(see assessment PDF for exact wording).


## Tech Stack
Frontend:
- React (Vite) + TypeScript
- Tailwind CSS + shadcn/ui
- React Router
- TanStack React Query
- Recharts (charts)

Backend / Data:
- Supabase (Database + Edge Functions) for review storage/sync and server-side operations
- Vercel deployment for the web app (and any serverless API route if used)



---


## Key Design & Logic Decisions
### 1) Normalized review model
Real-world review feeds vary a lot, so reviews are normalized into consistent fields so the UI can filter/sort reliably.
Examples of normalized fields:
- `propertyId` / `listingName`
- `channel` (Hostaway / Google)
- `type` (guest-to-host, host-to-guest, etc.)
- `rating` and/or category ratings
- `submittedAt` / `date`
- `publicReview` / review text
- `isApproved` (controls public display)

### 2) Manager approval controls public site
Managers can approve/unapprove reviews in the dashboard. The public property page displays **only approved** reviews.

### 3) Filters + analytics are first-class
The dashboard supports filtering (property, channel, rating, category, time range, approval status) and includes analytics/charts to highlight trends and recurring issues.

---

## API Behaviors
### A) Hostaway Reviews Endpoint (required/tested)
The assessment states an API route like **`GET /api/reviews/hostaway`** will be tested and should return structured, usable normalized data.  

**Expected behavior:**
- Fetch Hostaway reviews (sandbox) and/or merge in provided mock JSON (since sandbox may be empty).
- Normalize the response into a frontend-friendly shape (consistent fields, dates, channels, listing info, categories).
- Return JSON suitable for the dashboard.

**Example response shape (illustrative):**
```json
{
  "source": "hostaway",
  "count": 2,
  "reviews": [
    {
      "id": "7453",
      "propertyName": "2B N1 A - 29 Shoreditch Heights",
      "channel": "hostaway",
      "type": "host-to-guest",
      "rating": null,
      "categories": [
        { "category": "cleanliness", "rating": 10 },
        { "category": "communication", "rating": 10 }
      ],
      "publicReview": "Shane and family are wonderful! Would definitely host again :)",
      "submittedAt": "2020-08-21T22:45:14Z",
      "guestName": "Shane Finkelstein"
    }
  ]
}


---


// Why the Google API key is NOT included in this repo

The Google Places API key is intentionally not committed because:

Security: API keys are secrets and should not be stored in source control.

Billing risk: Google Places API commonly requires a billing-enabled Google Cloud project; exposing a key can lead to unauthorized usage/charges.

Environment-specific config: The key should be set in the deployment platform (Supabase/Vercel) as an environment secret.


// Limitations / Notes

Google review availability depends on the place’s Google profile and API permissions.

Rate limits and quota restrictions may apply.

This feature is treated as optional and may be disabled when GOOGLE_PLACES_API_KEY is not configured.



AI Tools Used

ChatGPT (OpenAI) was used to assist with:

generating/refining UI components,

structuring API/data normalization logic,

writing/organizing documentation and edge-case handling.

lovable.dev to develop the app