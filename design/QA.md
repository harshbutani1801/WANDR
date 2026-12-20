# WANDR. design verification

## Production comparison

Measured in local headless Edge on Windows using Next.js production builds and fresh Playwright contexts. One initial navigation per width with no intentional throttling. The table uses the first completed before and after runs. Resource Timing transferSize sums for JS URLs and image requests within three seconds of DOM readiness include Next's near-viewport lazy images. Image caches, concurrent browser work and local CPU varied. Largest Contentful Paint is in milliseconds. Shift is the sum of unexpected layout shifts during the sample. These lab checks cannot predict field percentiles or INP.

| Width | JS bytes before → after | Image bytes before → after | LCP before → after | Shift before → after |
|---|---|---|---|---|
|390|150682 → 150721|28028 → 113521|856 → 484|0 → 0|
|768|150682 → 150721|43584 → 108386|192 → 248|0.002 → 0.002|
|1024|150682 → 150721|67328 → 100415|256 → 212|0.004 → 0.005|
|1440|150682 → 150721|125716 → 87974|196 → 248|0.006 → 0.005|
|1920|150682 → 150721|125716 → 105170|372 → 312|0 → 0.006|

The JS transfer difference was 39 bytes. Portrait imagery cost more bandwidth, especially at 390 px, where the dedicated crop keeps the vehicle and road visible. Large-screen image transfers fell. A first-pass desktop shift of 0.336 was traced to the loading fallback bringing the footer into view. Scoping the skeleton to the planner eliminated that jump in subsequent measurements.

## Accessibility and regression

- Production build, TypeScript check during build, and ESLint passed.
- Three Vitest tests passed. PGlite uses local substitute Auth and Storage schemas. Coverage includes timed release, owner-only schedule, claims, intake, duplicate blocking, role checks and staff transitions.
- Twelve Edge Playwright tests passed. Widths of 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 px cover entry and the initial planner flow. Additional checks cover reduced motion, dialog focus return, keyboard envelope, FAQ, gallery preselection, backtracking, a solo trip through final review, conditional companion fields, edit navigation and guest redirects.
- Axe checked WCAG 2 A and AA, 2.1 AA and 2.2 AA tags on the homepage, experiences, travel buddy, about, journal, how it works, FAQ, contact, planner entry and unconfigured login. The first pass flagged low contrast on ivory gallery numbers. Switching those numbers to forest green cleared the issue. The repeat scan reported zero violations across the ten initial views. Manual screen reader and physical device tests remain open.
- Before and after screenshots use 390 × 844, 768 × 1024, 1024 × 768, 1440 × 900 and 1920 × 1080. See [mobile](after/0-390.jpg), [desktop](after/0-1440.jpg) and [planner](after/plan-my-trip-1440.jpg). Other page captures use the path and width in the filename. 0 denotes home. The second visual pass checked crops, scale, FAQ spacing, photography loading and the envelope. No horizontal overflow was detected in the captured pages.

## Remaining checks

No Supabase credentials were present. Real registration, MFA, saved drafts, final submission through PostgREST, authenticated staff and customer layouts, delivery, published CMS data and private itinerary navigation still require staging tests. Payment processing, proposal decisions, itinerary authoring, vendor booking, travel documents, emergency release and live matching have no working source flows in this checkout. Do not use public sample content to validate private records. Apply the fourth migration before using the countdown. The calendar display uses IST. Real itinerary photography and file access require a separate protected delivery workflow.

## Lighthouse

Lighthouse 13.9.1, default mobile simulation, headless Microsoft Edge, production server on localhost port 3188. Each row is a single run. The first overlapped other automated work. The repeat runs were sequential after that work ended.

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | Blocking time |
|---|---|---|---|---|---|---|---|
| Home during other checks | 87 | 100 | 100 | 100 | 992 ms | 0 | 531 ms |
| Home isolated | 98 | 100 | 100 | 100 | 890 ms | 0.002 | 172 ms |
| Planner isolated | 97 | 100 | 100 | 100 | 777 ms | 0.015 | 195 ms |

Use the installed lighthouse CLI with CHROME_PATH pointing to Edge and --chrome-flags="--headless". The baseline comparison above uses browser timings. No pre-redesign Lighthouse score was recorded.
