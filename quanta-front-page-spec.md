# Quanta Computers — Front Page Spec (3D "PC Builds Itself")

> Handoff document for the agentic build system (Agent 0 → Agent 6).
> Scope: **the front page only.** Other pages come later and are listed at the end as out of scope.
> This file adds to `project-brief.md`. Where the two disagree, **this file wins for the front page**. In particular, the header, hero and entry points described here replace the ones in the earlier brief.
> Labels used below: **[CONFIRMED]** = decided by the client. **[PROPOSED]** = a suggestion to keep, change or drop. **[NEEDS INPUT]** = a fact the client must supply.

---

## 0. Instructions to the agentic system

1. Treat every **[CONFIRMED]** item as a requirement. Treat **[PROPOSED]** items as defaults you may refine, and flag any you change.
2. Do not invent business facts. Phone numbers, prices, ratings, reviews, warranty terms, brand authorisations and real part names are **[NEEDS INPUT]**. Use clearly marked placeholders.
3. Build only the front page. Do not build the shop, configurator, checkout or other pages. Structure the code so those pages can be added later.
4. The 3D models will be generated from images by the client's team (see section 8). Start with procedural placeholder parts so the whole experience works before the real models exist, and make swapping in GLB files a one-line change per part.
5. Run the normal gates (creative, design system, 3D performance, frontend, integration, QA) from `AGENT_SYSTEM_QUICK_START.md`.

---

## 1. Purpose

The front page shows a PC being built in front of the visitor, then running, then lets them explore three types of build. The experience should look and feel like a showpiece: the first screen is the product.

**One-line concept [CONFIRMED]:** A black 3D space where PC components float in the air, fly together and fix into a PC, the PC powers on and runs, then rotates for the visitor to inspect.

**Brand [CONFIRMED]:** Quanta Computers, Pune (Rahatani, Pimpri-Chinchwad). Site: quantacomputers.in. The existing site's tagline is "Build What's Next." and its meta line is "Hardware engineered around what you do."

---

## 2. Page structure

The first screen is the full-viewport 3D experience. A simple footer sits below it and appears when the visitor scrolls down **[CONFIRMED]**. A floating "Create your own PC" button stays on screen at the right **[CONFIRMED]**.

```
┌──────────────────────────────────────────────────────────┐
│  QUANTA (logo)                                    [Login] │  ← header: these two things only
├──────────────────────────────────────────────────────────┤
│                                                          │
│                 full-screen black 3D scene               │
│        components float → assemble → PC runs → rotates   │
│                                                          │
│   [ Simple Desktop ] [ Enterprise RAG ] [ Trading ]    (+ Create your own PC) ← floating, right
│   ↓ scroll down: footer with small live Google map, Instagram, Facebook, WhatsApp
└──────────────────────────────────────────────────────────┘
```

### 2.1 Header [CONFIRMED]
- **Left:** the Quanta logo. The text reads "Quanta". The client will supply the real logo file. The current site's wordmark is written "QUAN*TA*" (the TA part appears styled differently), so confirm the exact treatment from the file.
- **Right:** a **Login** button.
- **Nothing else.** No menu, search, cart, wishlist, offers, contact links, phone number or status bar.
- Header is transparent over the black scene, fixed at the top, and stays out of the way of the 3D.

### 2.2 Scene [CONFIRMED]
- Pure black background with 3D content only. No photographs, no hero image, no text blocks competing with the scene.
- The PC is shown as a proper 3D model, built step by step, then rotating.

### 2.3 Build selector [CONFIRMED that there are three builds; PROPOSED that it is a bottom tab bar]
Three options switch the scene between builds: Simple Desktop, Enterprise (RAG), High-end Trading. See section 5.

### 2.4 Supporting UI [PROPOSED]
Keep these minimal so the 3D stays the focus:
- **Build checklist** (left, desktop only): a short list of the parts as they get installed, each ticking off when its part locks in. Doubles as a text alternative to the 3D.
- **Spec card** (right on desktop, bottom sheet on mobile): build name, one-line purpose, 4–6 indicative specs. Shows "Indicative specs; final configuration confirmed by quote."
- **Tagline [CONFIRMED]:** "Build What's Next." small, under the logo at the top-left, kept clear of the 3D. (The bottom-left corner is reserved for the "Buy individual components" button, section 2.8.)
- A **"Save this build"** button in the spec card. It opens Login if the visitor is signed out (see section 6).

### 2.5 Floating button: "Create your own PC" [CONFIRMED]
- A floating button fixed at the **right corner** of the screen, with a **plus (+) icon** and the words **"Create your own PC"**.
- Always visible on the first screen and while scrolling to the footer.
- Clicking it **navigates to a new page**, which the client will define later. Use a placeholder route (suggested `/create`) with a simple "coming soon" page and a back link until then. Do not build the configurator now.
- Style: uses the active build's accent colour or the brand colour, with a subtle pulse so it draws the eye without distracting from the 3D.
- Mobile: sits at the bottom right above the build selector and respects safe areas. Keep the label visible; if space is tight, shorten the pill but keep an accessible name "Create your own PC".
- Keyboard accessible, visible focus, minimum 44 px touch target.

### 2.6 Footer [CONFIRMED: simple footer, revealed on scroll]
The footer appears below the first screen when the visitor scrolls down. Keep it simple and standard.

- **Brand block:** Quanta logo, tagline "Build What's Next." and optionally "Hardware engineered around what you do."
- **Live Google map, shown small:** an embedded interactive Google Map of Quanta's location in Rahatani, Pimpri-Chinchwad, Pune, with an "Open in Google Maps" link. The exact address, or the Google Business listing to embed, is **[NEEDS INPUT]**. Lazy-load the map so it does not slow the 3D. Give the iframe a descriptive title. Show the address as text as well. Optional: a click-to-load placeholder before the map loads, to avoid third-party cookies until the visitor chooses.
- **Social and chat links:** **Instagram, Facebook, WhatsApp.** Icon buttons with accessible names. WhatsApp opens click-to-chat with a short pre-filled message. All three URLs and the WhatsApp number are **[NEEDS INPUT]**. Open external links in a new tab with `rel="noopener"`.
- **Contact lines (text):** phone, email, hours. Show only what the client supplies **[NEEDS INPUT]**.
- **Bottom bar:** "© 2026 Quanta Computers" and Privacy and Terms links (page text is **[NEEDS INPUT]**).
- **Not in this footer:** link columns for Shop, Support and Company, payment icons, newsletter signup. Those can return when those pages exist.
- Layout: three simple columns on desktop (brand · map · social and contact), stacked on mobile with the map full width.
- The same black and white styling as the scene, so the page feels continuous.

### 2.7 Scroll behaviour
- The 3D scene occupies the first full screen. Scrolling down moves the footer into view.
- When the 3D is scrolled out of view, **pause rendering** to save battery and keep the footer smooth. Resume when it returns.
- The header stays fixed. The floating button stays fixed.

### 2.8 "Buy individual components" button [CONFIRMED]
- A button in the **bottom-left corner of the first screen, above the footer area**. Label **[CONFIRMED]**: **"Buy individual components"**.
- Click opens **page 4, the Inventory** (see `quanta-pages-3-4-spec.md`), where visitors browse everything Quanta sells and add items to a WhatsApp quote.
- A quieter secondary button, so the floating "+ Create your own PC" button stays the main action. On mobile it sits above the build selector, left-aligned.

Not on this page: pricing, reviews, long copy, forms other than login.

---

## 3. The 3D sequence [CONFIRMED concept; timings PROPOSED]

### Phase 1 — Float (≈0–3 s)
- Black space, very faint drifting dust or particles for depth.
- All parts of the selected build are scattered in the air at different distances, slowly drifting and turning as if in zero gravity.
- Parts are individually recognisable. Subtle labels may appear on hover.

### Phase 2 — Assemble (≈3–12 s)
Parts fly in one at a time and fix into place. Order for a standard tower:

1. Case frame (without side glass)
2. Power supply
3. Motherboard
4. CPU
5. CPU cooler (or liquid-cooling radiator and pump)
6. Memory (RAM)
7. Graphics card(s)
8. Storage drives
9. Fans
10. Cables
11. Glass side panel closes last

Each part:
- Eases in from its floating position, with a slight overshoot and a soft settle.
- Triggers a small light pulse at the moment it locks.
- Ticks its entry in the checklist.
- Camera makes small, slow adjustments to follow the action, not fast cuts.

### Phase 3 — Power on (≈12–15 s)
- Lights come on inside the case, fans start spinning, status LEDs glow.
- The accent colour of the chosen build fills the lighting (see section 5).
- Build-specific "running" effects play (see section 5).

### Phase 4 — Showcase (loops)
- The finished PC sits on a subtle turntable and **rotates slowly and continuously**.
- Visitor can drag (mouse) or swipe (touch) to rotate it manually. After a few seconds of no input, auto-rotation resumes.
- Hover or tap a part to see its name.

### Switching builds
- When the visitor picks another build, the current PC **comes apart in reverse** (parts lift off and float away), then the new build's parts float in and assemble.
- Switching must be interruptible and never leave half-built states.

### Replay
- First load plays the full sequence. Switching builds replays the assembly for the new build. A small "Replay" control is optional.

### Reduced motion
- If the visitor prefers reduced motion, skip the flying-in. Show the finished PC with only gentle rotation and fade between builds.

---

## 4. Visual direction

[CONFIRMED]
- Black background. Components appear to float in air.
- Realistic, premium PC look: glass panel, metal, glossy plastics, glowing accents.

[PROPOSED, for Agent 0 to develop]
- Lighting: dark environment, one soft key light, coloured rim light matching the build's accent, reflections from a studio-style environment map.
- Glow: emissive strips, fans and LEDs. Bloom is optional on desktop only.
- Typography: clean sans-serif, uppercase small "eyebrow" labels with wide letter spacing (this matches the existing Quanta site), large bold headings if any.
- Colour: black base, white text, **one accent colour per build** (suggested below). Final brand palette comes from the client's logo.
- No stock imagery. No cartoon style.

---

## 5. The three builds [CONFIRMED list; details PROPOSED]

All specs below are **indicative tiers**, not real products or prices. Real part names and pricing are **[NEEDS INPUT]**.

### Build 1 — Simple Desktop
- **Who it is for:** everyday home and office users, students, light creative work.
- **Idea:** a clean, friendly mid-tower. Nothing excessive.
- **Parts shown:** standard case with glass side, mid-range motherboard, 6–8 core CPU with a tower cooler, 2 RAM sticks, one mid-range graphics card, one NVMe SSD, 3 case fans, standard PSU.
- **Accent colour (suggested):** cyan / blue.
- **Running effect:** fans spin, soft pulsing RGB, a calm idle glow.
- **Indicative specs for the card:** 6–8 core CPU · 16–32 GB RAM · mid-range GPU · 1 TB NVMe · quiet cooling.

### Build 2 — Enterprise System for RAG
- **What RAG means here:** Retrieval-Augmented Generation. A company runs an AI assistant on its **own** documents on its **own** hardware. Documents are indexed in a vector database and a locally hosted language model answers questions using them. The machine needs strong GPUs, a lot of memory and fast storage.
- **Idea:** an obviously serious, dense machine that looks like a small AI server in a tower.
- **Parts shown:** larger case, workstation or server-class motherboard, high-core-count CPU with a big cooler, **many RAM sticks** (8 or more), **multiple graphics cards stacked** (3–4), several NVMe drives, redundant-looking PSU, extra fans, a visible network card.
- **Accent colour (suggested):** green or violet.
- **Running effect (PROPOSED):** a floating network of glowing nodes (a "knowledge graph") appears beside the PC; points light up one after another as if documents are being retrieved; GPU fans ramp up as nodes pulse.
- **Indicative specs for the card:** multi-GPU (up to 4) · 256–512 GB ECC RAM · 8–16 TB NVMe · built for local LLM + vector database · 10 GbE networking.
- **Note for copy:** explain RAG in one plain line for non-technical buyers, for example "Your documents, your AI, your hardware."

### Build 3 — High-End Trading Setup
- **Who it is for:** traders and trading desks who need many screens, speed and reliability.
- **Idea [CONFIRMED: 6–8 monitors]:** the PC plus a **wall of monitors**. This is a setup, not just a box.
- **Parts shown:** high-clock-speed CPU with all-in-one liquid cooling (radiator on top, pump block with a small display), plenty of RAM, **two graphics cards to drive many displays**, fast NVMe, low-noise fans, premium PSU. Next to or behind the PC: **6–8 monitors** in an arc.
- **Accent colour (suggested):** amber / gold, with green and red on the charts.
- **Running effect (PROPOSED):** the monitors power on one by one and show **animated candlestick charts, order books and tickers**. All of this is clearly **simulated demo data**, labelled as such in the UI (a small "Simulated data" note).
- **Indicative specs for the card:** high-clock CPU · 64–128 GB RAM · multi-GPU for 6–8 displays · low-latency networking · UPS and quiet cooling.
- On small screens, reduce to 3 visible monitors.

---

## 6. Login [CONFIRMED that it exists; behaviour PROPOSED]

**Purpose [CONFIRMED]:** a visitor logs in so the system knows which specification system they are building and can keep it for them.

**Behaviour [CONFIRMED: demo login plus "Save this build"]:**
- Header shows **Login**. It opens a modal over the scene (scene keeps running dimmed behind it).
- Sign-in by **mobile number or email**. The existing Quanta site already has a test login with mobile/email and a "Continue with demo" button, so keep the same pattern.
- **Phase 1 uses a demo/mock login.** No real code is sent. Real authentication (OTP via SMS/email, or Google) comes with the backend and is **[NEEDS INPUT]**.
- After login, the Login button becomes an account chip. Clicking it shows **My builds**: the visitor's saved builds (build type, date) and Sign out.
- The "Save this build" button stores the current build type (and, later, the visitor's customised specs) against their account.
- If the visitor is signed out and clicks Save, show Login first, then complete the save.
- Keep stored data minimal. Show a short privacy line in the modal. Real privacy policy text is **[NEEDS INPUT]**.

---

## 7. Interactions summary

| Action | Result |
|---|---|
| Page loads | Float → Assemble → Power on → Showcase |
| Drag / swipe | Rotate the PC, auto-rotate pauses then resumes |
| Hover / tap part | Part name label |
| Select a build | PC disassembles, new build assembles |
| Login | Modal; then account chip with My builds |
| Save this build | Saves to account (or prompts login first) |
| Reduced-motion user | No fly-in; static finished PC with gentle rotation |
| WebGL unavailable | Show a still image of the PC and the same spec card; everything except the 3D still works |
| Click "+ Create your own PC" | Goes to page 2, Create Your Own PC (`quanta-create-pc-page-spec.md`) |
| Click "Buy individual components" | Goes to page 4, Inventory (`quanta-pages-3-4-spec.md`) |
| Scroll down | Footer appears; 3D rendering pauses while out of view |
| Footer: map | Small live Google map; link opens Google Maps |
| Footer: Instagram / Facebook / WhatsApp | Opens each in a new tab; WhatsApp starts a chat |

---

## 8. 3D asset plan

**Models are generated by us from images [CONFIRMED].**

1. Photograph each part type: case, motherboard, CPU, cooler, RAM, GPU, PSU, SSD, fans, radiator, monitor. 4–8 views each, plain background, soft even light, scale reference in frame.
2. Use only photos Quanta took or has rights to. Do not scrape manufacturer or retailer images. Keep third-party brand logos off the models unless Quanta is authorised to show them.
3. Convert images to meshes (photogrammetry for large rigid parts; an image-to-3D tool for small parts), then clean up in Blender: separate named meshes, correct scale and pivots, low-poly with baked detail.
4. Rebuild materials (metal, glass, plastic, emissive LEDs) so they look good under the scene lighting. Scanned glass and glossy surfaces usually fail, so model the case, glass panel, fans and boards by hand or procedurally, and scan only irregular parts.
5. Export one GLB per part, Draco-compressed, plus a `parts-manifest.json` (part id, name, category, pivot, floating start position, final position, assembly order, which builds use it).

**Until the real models exist**, the system builds the whole page with procedural placeholder parts (boxes, cylinders, simple fans) so the sequence, timings and UI can be built and tested.

**Limits:** total models under 2 MB, roughly 150k triangles on desktop and 50k on mobile, textures up to 1024 px.

---

## 9. Technical requirements

- **Stack:** Three.js for 3D, vanilla JavaScript modules, CSS custom properties from the design system. No heavy framework for this page. Must port easily into whatever the later pages use.
- **Scene:** physically based materials, an environment map for reflections, a few lights, optional bloom on desktop.
- **Performance:** 60 FPS desktop, 30 FPS mobile. Page text and header appear immediately. The 3D loads after first paint and the first frame shows the floating parts quickly. Scene interactive in under 3 seconds on a normal connection. LCP under 2.5 s, CLS under 0.1.
- **Mobile first:** most visitors are expected on mid-range phones. Use lower pixel ratio, fewer lights, no post-processing, simpler monitors on the trading build.
- **Browsers:** current Chrome, Safari, Firefox, Edge, plus iOS Safari 16+ and Android Chrome.
- **Accessibility:** WCAG AA contrast, keyboard operable (tab to build selector, login, spec card), visible focus, Esc closes the modal, focus is trapped in the modal. The canvas is hidden from screen readers and every fact it shows also exists as text (checklist and spec card).
- **Responsive layout:** on narrow screens the PC sits in the upper part of the screen, the build selector becomes compact pills, and the spec card becomes a bottom sheet.
- **SEO and sharing:** page title, description and Open Graph tags using the existing tagline; a good preview image of the finished PC.
- **Data:** build definitions (name, tagline, accent colour, parts list, indicative specs) live in one JSON file so content can change without touching code.

```json
{
  "builds": [
    {
      "id": "desktop",
      "name": "Simple Desktop",
      "tagline": "",
      "accent": "#00BFFF",
      "parts": ["case", "psu", "motherboard", "cpu", "cooler", "ram", "gpu", "ssd", "fans", "cables", "glass"],
      "specs": [{ "label": "CPU", "value": "" }],
      "extras": []
    }
  ]
}
```

---

## 10. Content the client must supply [NEEDS INPUT]

- [ ] Quanta logo file (SVG preferred) and brand colours, if any
- [ ] Final tagline and one-line description for each of the three builds
- [ ] Real part names for each build, or confirmation that indicative tiers are fine for now
- [ ] Photos of each part for 3D model generation (section 8)
- [ ] Login: mock only for now, or real OTP provider decision
- [ ] Contact details, hours and address (not shown on this page, but needed for later pages)
- [ ] Privacy policy text for the login modal
- [ ] Exact shop address, or the Google Business listing to embed in the footer map
- [ ] Instagram URL, Facebook URL, and the WhatsApp number plus a default message
- [ ] Phone, email and opening hours to show in the footer (or confirm to leave them out)
- [ ] Terms and Privacy page text for the footer links
- [ ] Name or route for the "Create your own PC" page, when the client is ready

---

## 11. Success criteria for this first page

- A visitor sees a PC assemble from floating parts within seconds of landing, without clicking anything.
- The finished PC rotates smoothly and can be rotated by hand.
- Switching between the three builds works every time, with no broken or half-built states.
- Header contains only the Quanta logo and Login.
- A floating "+ Create your own PC" button is always visible and leads to the placeholder page.
- Scrolling down reveals a simple footer with a small live Google map, Instagram, Facebook and WhatsApp links.
- Login (demo) works and a build can be saved and shown under My builds.
- Meets the performance, accessibility and browser targets in section 9.
- Looks premium on a desktop monitor and on a mid-range phone.

---

## 12. Out of scope for now (later pages)

**The "Create your own PC" page** (destination of the floating button; the client will define it later, and it is the natural home for a full configurator with parts selection and compatibility) · Shop and categories · Offers · Quote request flow and WhatsApp handoff · About Us · Contact Us · Buying guides · Build Lab · Service desk and Network Lab · Cart and checkout · Real login backend · Ask Quanta AI assistant · Reviews and ratings.

These are described in `project-brief.md` and will each get their own spec when we reach them.

---

## 13. Decisions and remaining questions

**Decided by the client**
- Trading build shows **6–8 monitors**.
- Login is a **demo login** with **Save this build**.
- A small **tagline** is shown.
- A **simple footer** appears on scroll with a small live Google map plus Instagram, Facebook and WhatsApp.
- A **floating "+ Create your own PC" button** at the right leads to a new page defined later.

**Still open**
1. Keep the **part checklist (left)** and **spec card (right)** from section 2.4? They were proposed, and the client's answer described the footer and floating button instead. Default: keep both, small and unobtrusive, because Save this build needs a spec card to save from.
2. Accent colours: one per build as suggested in section 5, or one brand colour from the logo?
3. The footer addresses, social URLs and WhatsApp number (section 10).
4. Where the "Create your own PC" button should point, until the client defines that page.
