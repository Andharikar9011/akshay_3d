# Quanta Computers — 3D Custom PC Store & Builder

> Input file for `AGENT_0_CREATIVITY.md`.
> Brand: **Quanta Computers** — https://quantacomputers.in/ (Rahatani, Pimpri-Chinchwad, Pune).
> Structure reference: https://www.nvsx.in/ (layout and user flow only, not content).
> Remaining `[BRACKET]` items are facts the Quanta site does not publish (phone, hours, prices, reviews, warranty terms). Fill them in before running Agent 0.
> All copy, reviews, product photos, benchmark numbers and brand claims must be Quanta's own.

---

## 1. Core Concept

An interactive 3D storefront for Quanta Computers, a custom PC builder and component retailer in Rahatani, Pimpri-Chinchwad, Pune. The reference site sells the same thing with a flat, card-based page; ours keeps its proven structure (trust first, three clear entry points, quote form at the end) and adds one thing it lacks: a real-time 3D PC that assembles, explodes and reconfigures as the visitor scrolls and chooses parts.

The page has one job: get a qualified visitor to request a quote or message us on WhatsApp.

**Audience**
- Gamers buying a first or second serious PC, budget [₹X–₹Y]
- Creators (video, 3D, music) who care about render times and noise
- Developers, labs and startups needing multi-GPU AI workstations
- Walk-in customers checking opening hours and location

**Positioning**: Quanta's own tagline is "Build What's Next." and its meta line is "Hardware engineered around what you do." Keep both; the 3D PC is the visual proof of "engineered around what you do".

**Quanta's current site (quantacomputers.in)** already has: custom PC, gaming PC, creator and workstation lines; components; setup accessories; a Build Lab, Network Lab and service desk; buying guides; an "Ask Quanta AI" helper; and a BUILD MY PC button. It has no 3D, no reviews, no prices, no warranty terms and no visible quote form. The new site must fill those gaps.

---

## 2. Key Features

### Page sections (in scroll order)

| # | Section | Purpose | Content needed |
|---|---------|---------|----------------|
| 1 | Status bar | Open/closed now, map, phone, WhatsApp, order tracking | Hours, address, numbers |
| 2 | Header | Nav: Custom PCs · AI Workstations · Recent Builds · Shop (mega-menu) · Search · Cart · "Get a quote" | Category list |
| 3 | Hero | Headline + 3D PC + three CTAs (Get a quote / Shop / Build your own) + rating badge + brand logo strip | Headline, rating, brand logos you are authorised to show |
| 4 | Three entry points | Custom PCs · AI Workstations · PC Builder, each with one hard number | Starting price, max VRAM, number of compatibility checks |
| 5 | Trust pillars | 4 promises (labour warranty, genuine stock, benchmark report, walk-in) | Your actual policies |
| 6 | Recent builds | Carousel of named builds: price band, parts list, status | 6–10 real builds with photos |
| 7 | The bench | Benchmark figures across your builds (CPU score, temps, SSD speed) | Your own measured data |
| 8 | Shop picks | 4–8 product cards with price and stock label | Product feed |
| 9 | Service plans | Standard vs Premium comparison table, covered / not covered | Warranty terms |
| 10 | Process | 4 steps from brief to delivery, with build time | Your timeline |
| 11 | Reviews | 6 real customer reviews, each with a short theme heading | Reviews with permission |
| 12 | AI assistant | Chat helper for parts and compatibility, hands off to a human | Product data, handoff number |
| 13 | Quote form | Name, WhatsApp number, budget bracket, optional parts list | Budget brackets |
| 14 | Footer | Address, hours, link columns, tax ID, payment icons | Legal pages |

### Quanta-specific content (replaces the reference site's equivalents)

| Reference (nvsx) | Quanta version |
|---|---|
| Three entry points | **Play** (gaming) · **Create** (creator) · **Work** (workstations), plus **BUILD MY PC** |
| Recent builds | Three named lines: **Quanta Core** (1080p esports) · **Quanta Studio** (editing and streaming) · **Quanta Apex** (AI and rendering), each "Choose your parts and request a quote" |
| Shop picks | Prebuilt gaming PCs (Esports, Immersive, Gaming & streaming) + hot-selling components |
| The bench | **Build Lab** section: show real builds being assembled and tested (needs Quanta's own photos and data) |
| AI assistant | **Ask Quanta AI** and **Talk to Quanta** |
| Process / trust | Service desk, Network Lab, business solutions, warranty support |
| Extra | Buying guides (RAM capacity, GPU for 1440p, NVMe vs SATA), Offers page, Monitors and Creator promo tiles |

Nav: Home · Shop · Categories · Offers · About Us · Contact Us · BUILD MY PC, with search, account, Saved and Bag.

**Gaps to fill (not on the current site):** phone/WhatsApp/email, opening hours, street address, pricing or "from" prices, brands you are authorised to show, review source, warranty terms, a real quote form, and a payment setup (the footer lists UPI, cards, net banking and EMI).

### Persistent UI
- Floating "Get in touch" panel: WhatsApp, call, email
- Floating assistant launcher
- Sticky "Get a quote" button on mobile

### Scope by phase
- **Phase 1 (this pipeline run)**: single landing page, sections 1–14, 3D hero, quote form, WhatsApp handoff, static shop picks.
- **Phase 2**: full shop (catalog, cart, checkout), live PC Builder with compatibility checks, order tracking, AI assistant with live data.

---

## 3. 3D Requirements

### Hero object: one PC, built from separate parts
A mid-tower PC with a glass side panel, modelled as individual meshes so each can move independently:
case · motherboard · CPU · cooler · RAM (2–4 sticks) · GPU · PSU · SSD · fans · cables (simplified)

### Scroll-driven camera journey

| Scroll stop | Section | 3D behaviour |
|-------------|---------|--------------|
| 0 | Hero | Assembled PC, slow idle rotation, RGB glow pulses, fans spin |
| 1 | Entry points | Camera pulls back; hovering a card swaps the build: gaming (single GPU, RGB) → workstation (multi-GPU, no RGB) → builder (exploded view) |
| 2 | Trust pillars | PC explodes into parts along one axis; each pillar highlights one part |
| 3 | Recent builds | PC reassembles; case colour and lighting change with the active carousel card |
| 4 | The bench | Camera moves inside the case; heat haze and airflow particles; benchmark numbers count up beside it |
| 5 | Process | Parts fly in one at a time across the 4 steps, ending fully built |
| 6 | Quote form | PC settles to the side, dims, and stays as a quiet backdrop |

### Interactions
- Drag to rotate (desktop), swipe to rotate (touch), clamped vertical angle
- Hover/tap a part → outline + label (name, role, starting price)
- Click a part → opens the drawer with details and "Add to my quote"
- Opening the drawer zooms the camera to that part; closing zooms back
- Budget bracket chosen in the form swaps GPU/cooler tier on the model

### Look
- Style: [CHOOSE — realistic PBR / stylised low-poly / dark studio with neon accents]
- Lighting: dark environment, one key light, RGB emissive strips as accent
- Post-processing: subtle bloom on emissive parts (desktop only)

### Assets and limits
- GLB with Draco compression, total models **< 2 MB**
- Textures ≤ 1024px, KTX2/WebP
- ≤ 150k triangles on desktop, ≤ 50k on mobile (LOD swap)
- Use original or properly licensed models; no manufacturer logos on parts unless you are authorised to show them

### Model sourcing: generate the 3D parts from images ourselves

No ready-made PC model is assumed. Plan for an image-to-3D pipeline owned by Agent 2 and the 3D designer.

**Photograph or collect, per part:** case, motherboard, CPU cooler, RAM, GPU, PSU, SSD, case fan. Quanta's own stock and bench builds are the best source.
- Shoot or gather 4–8 views per part: front, back, both sides, top, plus two 3/4 angles
- Plain background, even soft light, no glare on glass or metal, same distance for every shot
- Keep a ruler or known-size object in frame for scale
- Only use photos Quanta took or has rights to. Do not scrape manufacturer or retailer product photos, and keep brand logos off the models unless Quanta is authorised to show them

**Pipeline**
1. Clean images: remove background, normalise exposure
2. Generate a mesh from the images (photogrammetry for hero parts such as case and GPU; an image-to-3D tool for small parts)
3. Retopologise in Blender: split into separate named meshes, fix scale and pivot points (needed for the explode animation)
4. Rebuild materials as PBR; add emissive strips and fans as separate meshes
5. Bake normal maps from the high-poly scan onto the low-poly mesh to stay under the polygon budget
6. Export GLB, Draco-compress, check against the limits above, test in the Three.js scene

**Realistic fallback:** scans of flat or glossy parts (glass panel, GPU shroud, PCB) often come out poor. Model the case, boards and fans procedurally from reference photos, and scan or generate only the parts with unusual shapes.

**Deliverables from this step:** `models/` with one GLB per part, a `parts-manifest.json` (id, name, category, pivot, explode vector, tier swap), and a short `model-credits.md` recording where every source image came from.

### Fallbacks
- Mobile: no post-processing, capped pixel ratio, simplified scroll journey (3 stops)
- `prefers-reduced-motion`: static render + cross-fades
- No WebGL: poster image of the hero PC; the page still works fully

---

## 4. User Journey

**Path A — "I want a PC built" (primary)**
1. Lands on hero, sees the PC and the rating badge
2. Scrolls; the PC explodes and trust pillars explain why to buy here
3. Browses recent builds, finds one near their budget
4. Checks warranty plans and process timeline
5. Fills the quote form (4 fields) → confirmation → WhatsApp chat opens with the brief pre-filled
6. Receives a quote the same day

**Path B — "I need an AI workstation"**
1. Clicks AI Workstations in the entry points → model swaps to multi-GPU
2. Reads VRAM and configuration options in the drawer
3. Requests a quote with the workstation bracket preselected

**Path C — "I know what parts I want"**
1. Clicks "Build your own" → exploded view
2. Taps parts, adds them to the quote list in the drawer
3. Submits the list through the quote form

**Path D — "Are you open / where are you?"**
1. Status bar answers immediately → taps map, call or WhatsApp

**Emotional arc**: curiosity (the PC moves) → confidence (real builds, real numbers, clear warranty) → low-friction action (4-field form, WhatsApp).

---

## 5. Technical Constraints

**Stack**
- Three.js for the scene, GSAP ScrollTrigger (or equivalent) for scroll sync
- Semantic HTML, CSS custom properties from the design system, vanilla JS modules
- No framework in Phase 1; must be portable into [Shopify / Next.js / WooCommerce] in Phase 2

**Performance targets**
- 3D: 60 FPS desktop, 30 FPS mobile, scene interactive in < 3 s
- LCP < 2.5 s, CLS < 0.1, FID < 100 ms, Lighthouse > 90
- 3D loads after first paint; hero text and CTAs never wait for the model

**Browsers and devices**
- Chrome, Safari, Firefox, Edge (last 2 versions); iOS Safari 16+, Android Chrome
- Breakpoints: 360 / 768 / 1024 / 1440
- Most traffic is expected on mid-range Android phones on mobile data; design for that first

**Accessibility**
- WCAG AA contrast, full keyboard navigation, skip-to-content link
- The 3D canvas is decorative to screen readers; every fact shown in 3D also exists as text
- Focus trapped inside modals and drawer; Esc closes them

**SEO**
- Open Graph and Twitter cards, LocalBusiness and Product structured data
- All section text in HTML, not rendered inside the canvas

---

## 6. Content & Data

### Data structures

```json
{
  "business": {
    "name": "", "city": "", "address": "", "mapUrl": "",
    "phone": "", "whatsapp": "", "email": "",
    "hours": { "open": "11:00", "close": "21:00", "days": "Mon-Sun" },
    "rating": 0, "reviewCount": 0, "buildsCompleted": 0, "since": 0,
    "taxId": ""
  },
  "build": {
    "id": "", "name": "", "useCase": "gaming|creator|ai",
    "priceMin": 0, "priceMax": 0, "status": "delivered|on-bench|available",
    "parts": [{ "type": "gpu", "name": "" }],
    "images": [], "caseColor": "#000000"
  },
  "product": {
    "id": "", "brand": "", "name": "", "category": "",
    "price": 0, "mrp": 0, "stock": "in|low|preorder|out", "image": ""
  },
  "review": { "author": "", "theme": "", "text": "", "stars": 5, "source": "Google" },
  "plan": { "name": "Standard|Premium", "features": [{ "label": "", "included": true }] },
  "quote": {
    "name": "", "whatsapp": "", "budget": "", "partsList": "",
    "useCase": "", "source": "hero|builder|drawer", "createdAt": ""
  }
}
```

### Integrations (Agent 5)
- **Quote form** → [Google Sheet / CRM / email] + WhatsApp click-to-chat with pre-filled message
- **Open/closed status** → computed client-side from business hours in [TIMEZONE]
- **Reviews** → static JSON in Phase 1; Google Places API in Phase 2
- **Shop picks** → static JSON in Phase 1; store API in Phase 2
- **Analytics** → events: `cta_click`, `part_select`, `drawer_open`, `quote_start`, `quote_submit`, `whatsapp_click`
- **AI assistant** → Phase 2; Phase 1 shows the launcher and routes to WhatsApp

### UI components (Agents 3 & 4)
- **Modals**: quote form, build detail, plan comparison
- **Drawer**: part details, "my quote" list, FAQ
- **Carousels**: recent builds, reviews

### Content you must supply
- [ ] Logo, brand colours (or let Agent 0 propose them), tagline
- [ ] 6–10 real builds with photos and part lists
- [ ] Your own benchmark numbers
- [ ] 6 customer reviews you have permission to publish
- [ ] Warranty terms for both plans
- [ ] Brand logos you are an authorised seller for
- [ ] Privacy policy, terms, returns and shipping pages

---

## 7. Success Metrics

| Metric | Target |
|--------|--------|
| Quote form submissions / visitors | ≥ [3]% |
| WhatsApp clicks / visitors | ≥ [5]% |
| Visitors who interact with the 3D model | ≥ 40% |
| Scroll depth to "Recent builds" | ≥ 60% |
| Bounce rate on mobile | < 45% |
| Quote response time (business) | Same day |
| Lighthouse performance (mobile) | > 90 |
| 3D frame rate | 60 FPS desktop / 30 FPS mobile |
| Critical bugs at launch | 0 |

---

## Appendix: Notes on the reference site

**What it does well (keep)**
- Answers "are you open?" before anything else
- Three entry points instead of a long menu
- Every claim carries a number (rating, build count, warranty years, build days)
- Benchmark data used as proof, not decoration
- Warranty shown as a plain covered / not-covered list
- Quote form is only four fields and ends in WhatsApp

**Where ours differs**
- The reference has no 3D or scroll animation; the interactive PC is our differentiator
- Parts are explorable in 3D before the visitor ever opens the shop
- Budget selection visibly changes the machine

**Decisions**
1. ~~Brand and city~~ Settled: Quanta Computers, Pune. Visual style (Section 3, "Look") still open. The current site only shows an uppercase eyebrow-label style and a "QUAN*TA*" wordmark, so Agent 0 has room to propose the look.
2. ~~3D model source~~ Settled: we generate the models from images ourselves (see "Model sourcing" in Section 3).

**Still open before running Agent 0**
1. Phase 1 only (landing page), or include the shop now?
2. Where quote submissions go (Sheet, CRM, email)?
3. Quanta's contact details, hours, warranty terms and real reviews (the site publishes none of these)
4. Who takes the part photos, and when?
