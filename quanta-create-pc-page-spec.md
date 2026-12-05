# Quanta Computers — Page 2: "Create Your Own PC" (Configurator + 3D Build + Quote)

> Handoff document for the agentic build system. Scope: **this page only.**
> Companion to `quanta-front-page-spec.md` (page 1) and `project-brief.md` (overall). Page 1's floating "+ Create your own PC" button leads here.
> Labels: **[CONFIRMED]** = stated by the client. **[PROPOSED]** = suggestion to keep, change or drop. **[NEEDS INPUT]** = a fact the client must supply. **[ASSUMPTION]** = my reading of an unclear instruction. Please check these.

---

## 0. Instructions to the agentic system

1. Treat **[CONFIRMED]** items as requirements. Flag any **[PROPOSED]** or **[ASSUMPTION]** item you change.
2. Do not invent prices, part names or business facts. Use clearly marked placeholder catalogue data until the client supplies the real catalogue.
3. Reuse the header, black 3D look, login and footer from page 1. Do not redesign them.
4. Build the page so the catalogue, prices and quote settings come from data files or an API, not from hard-coded code.
5. Keep **real prices out of the browser** wherever possible (see section 5), because the interface deliberately hides them.

---

## 1. Purpose and flow

The visitor picks real components one category at a time, sees each one as a rotating 3D model, then presses **Build your PC**. The chosen parts fly in and assemble into a PC, the PC powers on and runs, and the visitor presses **Get quote** to receive a price quote with a "Negotiable" mark. The quote goes to WhatsApp and the sales conversation continues there. **[CONFIRMED]**

```
Pick components (left menu, 3D preview)
        ↓
All required parts chosen → "Build your PC" button (bottom)
        ↓
3D assembly of the chosen parts → PC runs
        ↓
"Get quote" → quote with Negotiable mark → sent to WhatsApp
        ↓
Sales follows up on WhatsApp
```

---

## 2. Stage A — Component selection

### 2.1 Layout [CONFIRMED unless noted]
- **Header:** same as page 1 (Quanta logo and Login only).
- **Left: component menu.** Aligned on the left. Its title at the top reads **"Components"**.
- **Centre: 3D viewer** on a black background. Shows the currently highlighted component, **rotating**.
- **Bottom: action bar** with the **Build your PC** button.
- **Right: build summary** [PROPOSED]. A compact list of what has been chosen so far and how many are left, so the visitor never loses track.

### 2.2 The component menu
Categories follow the Quanta website's component range (processors, graphics cards, RAM, SSDs, cabinets, coolers), plus the parts needed to make a working PC:

| # | Category | Required to build? |
|---|----------|-------------------|
| 1 | Cabinet | Yes |
| 2 | Motherboard | Yes |
| 3 | Processor (CPU) | Yes |
| 4 | Power supply (PSU) | Yes |
| 5 | RAM | Yes |
| 6 | Storage (SSD) | Yes |
| 7 | Graphics card (GPU) | Optional, [PROPOSED: required for gaming, workstation and trading builds] |
| 8 | CPU cooler | Yes, or included with the CPU [NEEDS INPUT] |
| 9 | Case fans | Optional |

Final category list and which are required is **[NEEDS INPUT]**. Monitors, keyboards, mice and headsets are not part of this page.

How it works:
- Selecting a category opens its list of products (name, brand, one-line spec, masked price).
- Clicking a product shows it in the 3D viewer, rotating. An **"Add to build"** button selects it. Choosing another product in the same category replaces it.
- A selected category shows a tick and the chosen product name in the menu.
- A progress indicator shows "x of y required parts chosen".

### 2.3 The 3D viewer
- Shows the highlighted product as a 3D model, turning slowly, with soft lighting and a subtle floor reflection on black.
- Drag or swipe to rotate by hand; auto-rotation resumes after a pause.
- Below or beside the model: product name, brand and 3 to 5 key specs as text.
- Loading state while a model downloads (a simple outline or spinner). Never leave the viewer empty without feedback.
- Model loading is lazy: only load a model when it is highlighted. Preload the next likely one.

### 2.4 Price display [CONFIRMED, including the format]
- Prices are **hidden**. Digits are replaced with stars, and **only the last three digits after the comma are visible, which are 999**.
- **Format [CONFIRMED]:** `₹ ★★,999` (Indian grouping, for example a real price of ₹52,999 shows as `₹ ★★,999`; ₹1,24,999 shows as `₹ ★,★★,999`). **One star per hidden digit [CONFIRMED]**, so the mask hints at the size of the price. The client gives only the **number of digits** of each price, not the price itself. With Indian grouping: 4 digits → `₹ ★,999`; 5 digits → `₹ ★★,999`; 6 digits → `₹ ★,★★,999`; 7 digits → `₹ ★★,★★,999`.- The real price is shown **only on the quote**.
- The last three digits always display as the fixed text **999**, built only from the digit count and never from the real price. [ASSUMPTION from the client's wording: "add 999 if it is 5 digits".] So the mask can never reveal anything about the real price, even if a real price does not end in 999.
- The agents never see real prices. Build and test with **dummy prices of the correct digit counts**; the owner enters real prices in his own sheet.

### 2.5 Compatibility [CONFIRMED: warnings that state the exact reason]
Incompatible parts are **allowed but flagged with a warning that explains the actual reason**, in plain words, so the visitor learns why. They are not silently blocked. Checks:
- CPU socket matches motherboard
- RAM type (DDR4 or DDR5) matches motherboard
- Motherboard size fits the cabinet
- GPU length and cooler height fit the cabinet
- PSU wattage is enough for CPU plus GPU
- Cooler supports the CPU socket

**Reason messages must be specific.** Examples:
- Power supply: "This power supply is 450 W. Your processor and graphics card need about 700 W under load. Choose 750 W or higher."
- Motherboard and cabinet: "This is an ATX motherboard. The selected cabinet only fits micro-ATX and mini-ITX boards."
- Graphics card: "This card is 340 mm long. The selected cabinet fits cards up to 320 mm."
- RAM: "This is DDR4 memory. The selected motherboard needs DDR5."
- Processor: "This processor uses socket AM5. The selected motherboard uses LGA1700."

**Where warnings show:** on the product card in the list, in the 3D viewer's info area, in the build summary, and on the quote. A warning icon with the reason appears next to every affected part.

**Power calculation [PROPOSED]:** sum the rated power of the CPU and GPU, add the rest of the system, then add about 30% headroom, and compare with the PSU wattage. Keep the formula in one place so Quanta can adjust it.

**Build with warnings [PROPOSED]:** Build your PC stays available, but a confirmation lists every warning first, and the warnings are printed on the quote so Quanta can correct them in the follow-up.

Compatibility columns (socket, memory type, sizes, lengths, wattage) live in the product Sheet (section 9). Rules are checked from those columns, so Quanta fixes data in the Sheet, not in code.

### 2.6 Starting points [CONFIRMED]
Offer a small "Start from a preset" choice using the three page-1 builds (Simple Desktop, Enterprise RAG, High-End Trading) that pre-fills sensible parts, which the visitor can then change. Also allow "Load my saved build" for logged-in visitors.

### 2.7 Login on this page
- Login now happens at the **"Save your build"** window, which appears when the visitor clicks Build your PC. Full details are in section 10. This replaces the earlier idea of an optional login at quote time.
- The header Login button from page 1 still works and leads to the same login.

---

## 3. Stage B — "Build your PC" (3D assembly) [CONFIRMED concept]

### 3.1 Trigger
- The **Build your PC** button sits at the **bottom** and becomes active once all required parts are selected. If clicked before that, show which required categories are missing and jump to the first one.
- When the required parts are chosen and the button is clicked, a **"Save your build" window** appears first (section 10). After a successful login or sign-up, the build is saved and the 3D assembly starts.

### 3.2 Scene
- The view changes to the same black 3D space as page 1.
- The **exact 3D models the visitor selected** appear floating in the air, then fly in and fix into the PC being built.

### 3.3 Assembly order [CONFIRMED order, with one ASSUMPTION about the processor]
1. **Cabinet** appears first.
2. **Motherboard** goes in.
3. **Processor** goes in, straight after the motherboard (it mounts on the board). [ASSUMPTION: the client said the power supply comes after the motherboard and also that the processor follows the motherboard; this spec places the processor first, then the power supply.]
4. **Power supply**.
5. The remaining parts "catch on" in a natural order: CPU cooler → RAM → graphics card → storage → fans → cables.
6. Glass side panel closes.

Each part:
- Flies in from its floating position and locks into its mounting point with a small light pulse.
- A checklist or ticker shows what is being installed ("Installing motherboard…").

### 3.4 Power on
- When everything is in place the PC **starts running**: lights come on, fans spin, status LEDs and accent lighting glow.
- Then it rotates slowly on a turntable; the visitor can drag to rotate, tap parts to see names, and watch it run.

### 3.5 Controls after the build
- **Get quote** (primary).
- **Edit components** (back to Stage A with selections kept).
- **Replay build** (optional).
- **Complete your workstation** [PROPOSED]: opens page 3 (workstation and peripherals, `quanta-pages-3-4-spec.md`) with this PC placed on a desk. The quote keeps growing as the visitor adds peripherals or inventory items, and one WhatsApp quote carries everything.
- **Save build** (if logged in).

### 3.6 Technical notes for the assembly
- Parts are placed using **mounting data**, not hand-positioned. Each cabinet model needs mount points (motherboard standoffs, PSU bay, GPU slot, fan positions). Each motherboard needs socket, RAM slot and PCIe slot positions. Define these in a `parts-manifest.json` per model.
- Different motherboard sizes (ATX, micro-ATX, mini-ITX) and cabinet sizes must scale and fit correctly.
- If a selected part has no specific model, use the category's **generic model** with the product name shown as a label (see section 6).
- Reduced motion: skip the fly-in and show the finished PC.
- Mobile: lighter materials and simpler effects, same order of assembly.

---

## 4. Stage C — Get quote and WhatsApp [CONFIRMED concept; delivery mechanism OPEN]

### 4.1 Quote screen
Opens after the build, over or beside the running PC.
- **Quote ID** and date.
- **Itemised list** of selected components with names (and quantities).
- **Total price** shown in full here, and only here.
- **"Negotiable" symbol** [CONFIRMED]: a clear badge or icon next to the total saying the price is negotiable. A handshake or tag icon is suggested; the client may choose the symbol.
- Short notes: prices **include GST [CONFIRMED]** (show "Inclusive of GST" next to the total), quote validity period **[NEEDS INPUT]**, "final price confirmed by Quanta on WhatsApp".
- Customer name and mobile number (from the account, or typed in here if the visitor continued without saving).
- Any compatibility warnings, each with its reason.
- Buttons: **Send on WhatsApp**, Edit components, Save.

### 4.2 Sending to WhatsApp [CONFIRMED: click-to-chat to Quanta's number]
- The **Send on WhatsApp** button opens WhatsApp with the quote text pre-filled for **Quanta's WhatsApp number**. The customer taps Send. Quanta's number is **[NEEDS INPUT]**.
- This needs no paid API, but the quote is only delivered if the customer presses Send. So the quote must **also be stored** (a database or sheet) when Get quote is pressed, so Quanta does not lose a lead if the customer never sends the message.
- Later upgrade, not for now: WhatsApp Business API for automatic delivery to Quanta and the customer.

### 4.3 Quote message content (suggested)
```
Quanta Quote #[ID] · [date]
Customer: [name] · [mobile]
Components:
 - Cabinet: [name]
 - Motherboard: [name]
 - Processor: [name]
 ...
Total: ₹[amount] (Negotiable)
Valid until: [date]
Build link: [link to saved build]
```

### 4.4 After sending
- Confirmation screen: "Your quote has been sent. Quanta will contact you on WhatsApp."
- The saved build and quote appear under **My builds** for logged-in visitors.

---

## 5. Data and security notes

### 5.1 Product catalogue (one record per product)
```json
{
  "id": "",
  "category": "cpu | gpu | motherboard | ram | storage | cabinet | psu | cooler | fan",
  "brand": "",
  "name": "",
  "shortSpecs": [],
  "compat": { "socket": "", "ramType": "", "formFactor": "", "lengthMm": 0, "heightMm": 0, "wattage": 0 },
  "model": { "glb": "", "generic": false, "mounts": {} },
  "priceMasked": "₹ ★★,999",
  "stock": "in | low | out | order",
  "image": ""
}
```

### 5.2 Keep real prices off the page
Because the interface hides prices, the **real price must not sit in the page's code or data** where anyone can open developer tools and read it. Best practice: the server holds real prices and returns only the masked string until a quote is requested, then returns the total. For a first static version, accept that prices are in the data file and note the limitation to the client.

### 5.3 Quote record
```json
{
  "quoteId": "", "createdAt": "", "validUntil": "",
  "customer": { "name": "", "mobile": "", "userId": "" },
  "items": [{ "productId": "", "name": "", "qty": 1, "price": 0 }],
  "total": 0, "negotiable": true, "currency": "INR",
  "status": "sent | contacted | closed",
  "whatsappSentTo": ""
}
```

### 5.4 Catalogue maintenance [CONFIRMED]
The owner maintains products, stock and prices himself in a spreadsheet (Excel or Google Sheet). No separate admin panel is built. See section 9.

---

## 6. 3D model strategy [CONFIRMED: hybrid]

Every product that can be selected needs something to show in the viewer and to assemble. Generating a unique model from photos for every SKU is a lot of work.

Options:
1. **One generic model per category** (a typical cabinet, motherboard, GPU and so on), with the product's name, brand and colour shown. Fastest to launch.
2. **Unique model for every product.** Most accurate; requires photos of every SKU.
3. **Hybrid [CONFIRMED]:** unique models for the most visible and varied parts (cabinets, GPUs, coolers) and generic models for the rest, growing over time.

All models are produced from images by the client's team, using the pipeline in `project-brief.md` (clean images → mesh → Blender cleanup → PBR materials → Draco GLB). Each model needs a `mounts` entry for assembly (section 3.6). Keep each model small (target under 500 KB) and the total loaded for one build under about 6 MB.

---

## 7. Technical requirements

- Three.js for the 3D viewer and the assembly scene. One shared renderer, switching between "viewer" and "assembly" modes.
- Vanilla JS modules and the same design tokens as page 1.
- Performance: 60 FPS desktop, 30 FPS mobile. First model visible quickly; models loaded on demand.
- Responsive:
  - Desktop: left menu, centre viewer, right summary, bottom action bar.
  - Mobile: category tabs along the top, viewer in the middle, product list as a bottom sheet, sticky **Build your PC** button.
- Accessibility: the menu and product lists are keyboard navigable; every fact shown in 3D also exists as text; WCAG AA contrast; the quote and all buttons are reachable by keyboard; Esc closes dialogs.
- No-WebGL fallback: static product images in place of the 3D viewer, and the quote still works.
- Analytics events: `category_open`, `product_view`, `product_add`, `build_click`, `quote_open`, `quote_send`.

---

## 8. Decisions and remaining questions

**Decided by the client**
- Price mask: `₹ ★★,999` style.
- Quote goes to **Quanta's WhatsApp number by click-to-chat**.
- 3D models: **hybrid** (unique for cabinets, GPUs, coolers; generic for the rest).
- Login is **optional** before Get quote; name and mobile are asked at quote time.

**Decided in the later round**
- Incompatible parts show a **warning with the exact reason** (section 2.5).
- "Start from preset" and "load my saved build" are kept.
- The owner maintains the catalogue and prices in an **Excel or Google Sheet** (section 9).
- A **"Save your build" login window** appears when Build your PC is clicked; login is remembered on the device; details go to a sheet through Apps Script (section 10).
- **Passwords are kept** and stored in the private customer sheet (section 10.4).
- Visitors may **continue without saving** (section 10.5).
- The catalogue comes from a **Google Sheet through Apps Script** (section 9).
- Price masks use **digit counts only**; the agents never receive real prices (section 2.4).
- Quoted prices **include GST**.
- Quanta's WhatsApp number will be supplied **during development**; build it as a single setting in a config file.

**Answered during the build (5 December 2026)**
- Required categories: cabinet, motherboard, processor, power supply, RAM, storage, **graphics card and CPU cooler**. Case fans are optional.
- Assembly order: **the default confirmed** (cabinet → motherboard → processor → power supply → cooler → RAM → graphics card → storage → fans → cables → glass).
- Quote: **"Negotiable"** with a handshake icon, valid **7 days**.
- Google Sheet, Google account and WhatsApp number: **not ready yet**; built with dummy data meanwhile.

**Was open before the answers above (kept for reference)**
1. **Assembly order:** the client will confirm later. Default: cabinet → motherboard → processor → power supply → rest.
2. **Required categories:** the client will confirm after talking to the person in charge (section 2.2). Build the category list as data so it can change easily.
3. **Quote rules:** validity period and the "Negotiable" wording and symbol (section 4.1).

---

## 9. Catalogue from the Excel / Google Sheet [CONFIRMED: owner maintains it]

The owner keeps one spreadsheet with every product and price and updates it himself. The page reads its catalogue from that sheet, so price and stock changes need no developer.

**How the page can read it**
- **Option A [CONFIRMED]: Google Sheet plus Google Apps Script.** Keep the master as a Google Sheet (Excel files can be opened or imported into Google Sheets). An Apps Script web app reads the sheet and serves the catalogue to the page. Because the page already needs Apps Script for sign-ups (section 10), this adds no new tool. Updates appear live or after a short cache.
- **Option B (not chosen): Excel file converted to JSON.** The owner keeps an `.xlsx`; a script converts it to `catalogue.json` each time he republishes the site. Fully static and fast, but each update needs a rerun of that step.
- A web page cannot read an `.xlsx` file directly from Google Drive or a desktop. The system must go through A or B.

**Suggested sheet columns (one row per product)**
`id` · `active` (yes/no) · `category` · `brand` · `name` · `short_specs` · `price_inr` · `price_digits` (4, 5, 6 …; can be a sheet formula that counts the digits of `price_inr`, or typed by the owner) · `stock` · `model_file` · `generic_model` (yes/no) · `image`
Compatibility columns, filled only where they apply:
`socket` · `memory_type` · `form_factor` · `max_board_size` (cabinets) · `max_gpu_length_mm` (cabinets) · `max_cooler_height_mm` (cabinets) · `gpu_length_mm` · `cooler_height_mm` · `power_draw_w` (CPU, GPU) · `psu_watts` (power supplies)

**Prices stay hidden**
- The Apps Script sends the page only the **masked price** (`₹ ★★,999`), built from `price_digits`. Real prices stay in the sheet.
- When the visitor asks for a quote, the page sends the selected product IDs; the script looks up real prices and returns the itemised total.
- This keeps real prices out of the browser, which a static JSON file would not.

**Practical limits of Apps Script to plan for**
- Responses can take a second or two, and there are daily usage quotas. Cache the catalogue in the browser and in the script.
- The web-app address is public. Add basic checks (input validation, a spam trap, simple rate limiting) so it cannot be flooded.
- If a row is invalid (missing price, unknown category), skip it and list it on an "errors" tab for the owner.

**Two separate spreadsheets**
- **Catalogue sheet:** products and prices, edited by the owner and anyone he chooses.
- **Customer sheet (private):** tabs for Users, Builds and Quotes. Only the owner has access. Never put customer data in the catalogue sheet.

---

## 10. "Save your build" window and login [CONFIRMED flow; password handling NEEDS A DECISION]

### 10.1 Flow
1. Visitor has chosen the required parts and clicks **Build your PC**.
2. A **"Save your build"** window appears, explaining that the build needs to be saved to continue, with a **Log in / Sign up** button and a smaller **Continue without saving** link.
3. The button opens the login page (or login panel) where the visitor logs in or creates an account.
4. On success the build is saved to the account and the 3D assembly begins.
5. The visitor stays signed in on that device (see 10.3).

### 10.2 Details collected [CONFIRMED]
Username · full name · mobile number · email address · password.
These are written by **Google Apps Script** into the private customer sheet, so Quanta gets each customer's contact details.

### 10.3 Staying signed in on the device [CONFIRMED]
The login is remembered in the browser's local storage on the visitor's phone or desktop, so the same device does not ask again. A "Not you? Sign out" option clears it.
**What gets remembered must be a session token, never the password** (see 10.4).

### 10.4 Password handling [DECIDED by the client: passwords are kept]
**Decision:** the client chose to keep passwords, saved in the private customer sheet as entered. The agents implement this as asked. The risks below were explained to the client and are recorded so they are not forgotten. Items marked **[DO ANYWAY]** cost little and should be built regardless of the decision.

1. **Known risk, accepted by the client:** plain passwords in a sheet are unsafe. Anyone with access to the sheet (staff, a shared link, or someone who takes over the Google account) could read every customer's password, and many people reuse the same password elsewhere. A leak would be Quanta's responsibility.
2. **[DO ANYWAY] Do not save the password in the browser.** Keep only a random session token with an expiry date.
3. **Safer alternative, not chosen (can switch later):** no password. Collect username, full name, mobile and email, and verify with a **one-time code emailed by Apps Script**. The visitor stays signed in on that device. Quanta still gets every contact detail and avoids holding passwords. (A mobile OTP by SMS needs a paid provider.)
4. **[DO ANYWAY] Protect the stored passwords as far as the decision allows:** hide that column, limit who can open the customer sheet to the owner only, use HTTPS only, never email or display a saved password, and provide a reset method. Build the Users tab so the password column can later be replaced by a salted hash without changing the page.
5. **[DO ANYWAY] Consent and privacy:** show what is collected and why, with a link to a privacy policy, and a consent tick before sign-up. India's Digital Personal Data Protection Act, 2023 likely applies to collecting names, mobile numbers and emails; have this checked by a lawyer.
6. **[DO ANYWAY] Spam control:** protect the sign-up endpoint with validation and rate limiting so fake accounts do not fill the sheet.

### 10.5 If the visitor does not log in [CONFIRMED: they can continue without saving]
- The window has a smaller **"Continue without saving"** link under the login button.
- The 3D build still assembles, but the build is not saved to an account.
- At **Get quote**, name and mobile number are required (email optional), so Quanta still gets contact details. The quote is stored in the Quotes tab either way.
- After the build or quote, offer "Create an account to save this build" so the visitor can attach it later.

### 10.6 Saved builds
- Builds are saved to the account with the chosen parts, any warnings and the date, and shown under **My builds**.
- Logged-in visitors can reload a saved build from page 2 (see "Load my saved build" in section 2.6).

---

## 11. Content the client must supply [NEEDS INPUT]

- [ ] The Excel or Google Sheet with the full catalogue in the columns listed in section 9 (category, brand, name, specs, price digit count, stock, compatibility values). Real prices stay private with the owner; the system is built with dummy prices and the owner fills in the real ones in his own sheet, plus one photo set per product (or per category if generic)
- [ ] A Google account to own the Apps Script and the private customer sheet
- [ ] Confirmation that the customer sheet is private to the owner, since passwords are stored there (section 10.4)
- [ ] Compatibility attributes for each part (socket, RAM type, size, length, wattage)
- [ ] Quanta's WhatsApp number (to be supplied during development; a single config setting)
- [ ] Quote rules: validity period, wording of the Negotiable note, terms (GST is included)
- [ ] Preferred "Negotiable" symbol
- [ ] Photos for 3D model generation (see `project-brief.md`)

---

## 12. Success criteria

- A visitor can browse each component category and see every product rotating in 3D.
- Prices are never shown in full before the quote; only the masked form appears.
- **Build your PC** only works when required parts are chosen, and tells the visitor what is missing otherwise.
- The selected models assemble in the agreed order, the PC runs, and the visitor can rotate it.
- Incompatible parts show a warning that states the specific reason.
- Clicking **Build your PC** opens the "Save your build" window; after login the build is saved and assembles, or the visitor continues without saving.
- The catalogue and prices come from the owner's sheet, and real prices are not visible in the browser.
- **Get quote** shows an itemised quote with the total and the Negotiable symbol.
- The quote reaches WhatsApp as agreed and is also stored for Quanta.
- Works on desktop and a mid-range phone; meets the performance and accessibility targets.

---

## 13. Out of scope for this page

Cart, checkout and online payment · live stock sync · order tracking · monitors and accessories · compare products · user reviews · an admin panel (the owner's sheet is the admin) · any other page.
