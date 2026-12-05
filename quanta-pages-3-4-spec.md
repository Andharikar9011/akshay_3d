# Quanta Computers — Page 3 (Workstation & Peripherals) and Page 4 (Inventory)

> Handoff document for the agentic build system. Scope: **pages 3 and 4, plus the shared quote basket.**
> Companions: `quanta-front-page-spec.md` (page 1), `quanta-create-pc-page-spec.md` (page 2), `project-brief.md` (overall).
> Labels: **[CONFIRMED]** = stated by the client. **[PROPOSED]** = suggestion to keep, change or drop. **[NEEDS INPUT]** = a fact the client must supply. **[ASSUMPTION]** = my reading of an unclear instruction. Please check these.

---

## 0. Page numbering [CONFIRMED]

The client confirmed this numbering:

| Page | What it is | How visitors get there |
|------|-----------|-----------------------|
| 1 | Front page (3D PC builds itself) | Entry |
| 2 | Create your own PC (configurator, 3D build, quote) | Floating "+ Create your own PC" button on page 1 |
| **3** | **Workstation and peripherals** | **After a PC has been built on page 2** |
| **4** | **Inventory: everything Quanta sells** | **"Buy individual components" button on page 1** |

Page 4 is the **last** page: for visitors who do not want a PC build and just want to browse and buy items. PC building (pages 2 and 3) is Quanta's priority path. **[CONFIRMED]**

---

## 1. Instructions to the agentic system

1. Treat **[CONFIRMED]** items as requirements. Flag any **[PROPOSED]** or **[ASSUMPTION]** item you change.
2. Reuse the header, black 3D look, fonts, colours, login, footer, product viewer and masked-price component from pages 1 and 2. Do not redesign them.
3. All products, categories, brands and tips come from the owner's Google Sheet (same Apps Script as page 2). Do not hard-code items.
4. Do not invent product names, prices or peripheral lists. The owner will supply the peripheral list and the full catalogue while the build is under way. Use clearly marked dummy data meanwhile. **When the build reaches page 3, stop and ask the owner for the peripheral list before building its categories** (see section 13 for everything the agents must ask).
5. Keep **real prices out of the browser** wherever the interface masks them (see page 2, section 5.2).

---

## 2. Changes to page 1: "Buy individual components" button [CONFIRMED]

- A button in the **bottom-left corner of the first screen, above the footer area**. Label **[CONFIRMED]**: **"Buy individual components"**.
- Click opens **page 4 (Inventory)**.
- Style: a quieter secondary button (outline or text-with-arrow) so it does not compete with the floating "+ Create your own PC" button at the bottom right, which stays the main action.
- Layout conflict to avoid: page 1's small tagline moves under the logo at the top-left so the bottom-left stays free for this button.
- Mobile: sits above the build selector, left-aligned, within the safe area; keep a 44 px touch target.

---

## 3. The shared quote basket [PROPOSED, needed by pages 2, 3 and 4]

All three pages end in the same place: a WhatsApp quote. So there is **one quote basket** for the visit.

- Contents: the PC build from page 2 (if any), peripherals from page 3, individual items from page 4.
- A small **basket button** (item count and "View quote") is visible on pages 3 and 4. On page 2 the existing quote screen is the basket.
- The basket is kept in the browser (local storage), so it survives page changes and reloads on the same device, and it follows the visitor's account if logged in.
- **Quote screen** (same design as page 2, section 4): itemised list in groups (PC build, Peripherals, Other items), total, **"Negotiable"** symbol, **"Inclusive of GST"**, name and mobile, **Send on WhatsApp**.
- **Send on WhatsApp** uses click-to-chat to Quanta's number, as on page 2 (the number is supplied during development and kept as one setting). The quote is also stored in the Quotes tab of the private customer sheet before WhatsApp opens.
- A visitor can add items on page 3 or 4 after sending; sending again produces an updated version of the same quote ID, marked as revised.
- Quote text per group, example:
```
Quanta Quote #[ID] · [date]
Customer: [name] · [mobile]
PC build: Cabinet [name] · Motherboard [name] · …
Peripherals: Chair [name] · Keyboard [name] · …
Other items: Laptop [name] · …
Total: ₹[amount] (Negotiable, inclusive of GST)
```

---

## 4. Page 3: Workstation and peripherals

### 4.1 Purpose
After the PC is built and running, show it as part of a **complete workstation** and sell the rest: monitor, chair, mouse, keyboard, printer and other peripherals. **[CONFIRMED]**

### 4.2 Entry
- **[CONFIRMED]** Page 3 is reached **only after a PC has been built on page 2**, through a **"Complete your workstation"** button next to Get quote. There is no button for it on page 1.
- If someone opens the page address directly without a build, send them to page 2. As a safety net, a default Quanta PC on the desk keeps the scene from being empty. **[PROPOSED]**

### 4.3 The workstation scene [CONFIRMED]
- The black 3D space from page 1. The **PC the visitor just built** sits on or beside a **desk**, with a **monitor** in front of it.
- Chosen peripherals appear in the scene as they are added: chair at the desk, keyboard and mouse on the desk, printer on a side table, and so on.
- The scene rotates gently, can be dragged, and the PC is running (fans, lights).
- The monitor is shown even if not yet chosen (a default model). Monitors are also sold, so **Monitors** is one of the peripheral categories. **[PROPOSED]**

### 4.4 Peripheral categories [NEEDS INPUT: the agents must ask the owner for this list when they reach page 3]
The client sells chairs, mice, keyboards, printers and more, and will give the full list later. Known or implied so far: **chairs, mice, keyboards, printers, keyboard mats, mouse pads / desk mats, monitors.** Possible others, only if Quanta sells them: headsets, webcams, speakers, UPS, desks, routers.
- Categories live in the Sheet, in a **Categories tab**: name, order, icon, which page it belongs to, and where it sits in the 3D workstation. Adding a category should need no code change.

### 4.5 Choosing a category [CONFIRMED behaviour]
1. The visitor clicks a category (an item in the 3D scene, or a button from a category bar; support both).
2. The page **slides up**: the workstation scene **shrinks to a small view at the top**, and below it the **products in that category** appear.
3. The category bar stays visible (sticky) so the visitor can switch category without going back.
4. A close or back control slides the panel down and returns to the full workstation.
5. Selecting another category replaces the list with a short slide transition.

### 4.6 The product list [CONFIRMED layout]
A **vertically scrollable list, one product below the other**. A category can have a dozen or more items (the client's example: more than 12 keyboard mats). Each row has three zones:

| Left | Centre | Right |
|------|--------|-------|
| **Brand name or logo** | **Product image**, or a proper **3D model** of the product | **Price**, with **"GST included"** directly below, then a **usage tip** or other short advice |

Each row also has an **Add to quote** control. **[PROPOSED]** (Page 4 states this explicitly; the same applies here so selections reach the WhatsApp quote.)

Details:
- **Brand logos** come from a Brands tab in the Sheet (brand name → logo file). If no logo exists, show the brand name in text.
- **Usage tip:** a short line from a `usage_tip` column in the Sheet, for example how to choose a size or what the item is best for. Content is the owner's **[NEEDS INPUT]**.
- **Price:** masked like page 2 (section 7), with "GST included" directly below.
- **Stock label** (in stock, low, on order) under or beside the price. **[PROPOSED]**
- When a product is added, it **appears in the small workstation view at the top** (the keyboard lands on the desk, the chair rolls to the desk). **[PROPOSED]**
- Lazy-load images and models as rows scroll into view.

### 4.7 Image or 3D in each row [CONFIRMED: image, tap to open 3D]
The client wants the centre of each row to show "all the images, or probably a proper 3D image".
- **Performance risk:** 12 or more live 3D canvases in one scrolling list will stall many phones.
- **Method [CONFIRMED]:** each row shows a **high-quality image** (or a short pre-rendered turntable image strip). **Tapping or hovering** a row opens the **real 3D model** in one shared viewer (a single 3D canvas reused for whichever row is active). Rows without a model simply keep the image.
- If the client wants live 3D in every row, limit it to the rows currently on screen and cap the quality on mobile.
- 3D models follow the same image-to-3D pipeline as before; images for products without models come from the client's own photos.

### 4.8 Mobile
- The workstation scene sits at the top; the product list is a bottom sheet that can be dragged between small and tall.
- Rows keep the three zones but stack tighter: logo and image on the left, price and tip below or beside.

### 4.9 Page 3 on a wide screen
- Workstation view on the left or top at about 30 per cent size while the list is open; the list takes the rest. The 3D keeps running at reduced resolution to save power.

### 4.10 Compatibility advice [PROPOSED]
Light, optional notes: for example, a chair's weight rating or a mat's size versus the desk. Only if the Sheet provides the data; otherwise skip.

---

## 5. Page 4: Inventory ("Buy individual components")

### 5.1 Purpose [CONFIRMED]
A browsable inventory of **everything Quanta sells**, for visitors who do not want to build a PC: **laptops, monitors, displays, coolers, fans, components, peripherals, and whatever else the Sheet lists.** If they want something, they select it and **add it to the WhatsApp quote**.

### 5.2 Source [CONFIRMED]
The same **owner-maintained Google Sheet** read through Apps Script. Whatever is in the Sheet and marked active appears here. No separate inventory file.

### 5.3 Layout [CONFIRMED to be "similar to the last page"; details PROPOSED]
- **Header:** same as other pages (logo and Login).
- **Left menu:** a category tree from the Sheet, titled **"Inventory"** (for example Laptops, Monitors, Coolers, Fans, Processors, Graphics cards, Cabinets, Keyboards, Mice, Chairs, Printers, and so on). Expandable groups where categories have sub-types.
- **Main area:** the products of the chosen category as a **scrollable list or grid**. Default is the same three-zone row as page 3 (brand left, image centre, price and tips right) so the two pages feel consistent. A grid toggle is optional.
- **Search box** and basic filters: brand, stock status, and sort (name, popularity). No price sorting or price filters, because prices are masked (section 7).
- **Select / Add to quote** on every product.
- **Basket bar** at the bottom: "n items selected · View quote".
- **Product detail:** tapping a row opens a drawer with larger images or the 3D model, specs from the Sheet, the usage tip, stock, and Add to quote.
- Same black look as the rest. The 3D viewer from page 2 is reused for the detail drawer.

### 5.4 What to show for a product
Brand (logo), name, image or 3D model, short specs, price (see section 7), "GST included", usage tip, stock status, Add to quote.

### 5.5 Empty and edge states
- Category with no active products: show "Nothing here right now. Message us on WhatsApp for availability."
- Out-of-stock items: still listed, with an "Out of stock / On order" label. **They can be added to a quote [CONFIRMED]**; the quote line shows the stock label so Quanta can confirm availability on WhatsApp.
- Sheet unreachable: show the last cached catalogue with a small notice, never a blank page.

### 5.6 Visitors who started on this page
- They do not need to log in. Name and mobile are asked at quote time, as on page 2. **[PROPOSED]**
- A button in the basket bar: **"Build a PC instead"** leads to page 2. **[PROPOSED]**

---

## 6. Data changes in the Sheet

Extending the catalogue described in `quanta-create-pc-page-spec.md`, section 9. Same Google Sheet, same Apps Script.

**Products tab: extra columns**
`section` (pc_component · peripheral · inventory_only) · `subcategory` · `brand_logo` (optional override) · `usage_tip` · `gst_included` (always yes for now) · `image` · `model_file` (optional) · `shows_on_page_2` (yes/no) · `shows_on_page_3` (yes/no) · `shows_on_page_4` (yes/no)

**Categories tab (new):** name · parent category · order · icon · page (2, 3 or 4) · position in the 3D workstation (for page 3).

**Brands tab (new):** brand name · logo file · website (optional).

Rules:
- **One product can appear on several pages.** Example: a keyboard is on page 3 and page 4. Use the three `shows_on_page_*` flags instead of duplicate rows.
- Page 4 shows everything active with `shows_on_page_4 = yes`. By default new rows have it set to yes, so the owner only adds a row to have the item listed.
- Prices keep the same two columns as page 2: `price_inr` (real, private) and `price_digits`.
- Apps Script returns only what the page needs; real prices never reach the browser while masking is on.
- Row errors (missing category, missing price) are listed on an "errors" tab for the owner and skipped on the site.

**Quote record** is extended with groups: `items[].group` = `pc_build`, `peripheral` or `other`.

---

## 7. Price display on pages 3 and 4 [CONFIRMED: masked like page 2]

Page 2 hides prices behind stars (`₹ ★★,999`) until the quote. Pages 3 and 4 as described show "**pricing**, and below it **GST included**". The client did not say whether these prices are masked.

- **Option A [CHOSEN]: masked, like page 2.** Consistent. Real prices appear only on the quote, which is Quanta's negotiating point. Row shows `₹ ★★,999` and "GST included".
- **Option B: visible real prices on pages 3 and 4.** Visitors can compare freely. The quote screen can still say Negotiable. Real prices would be sent to the browser.
- **Option C: visible on peripherals (page 3), masked on PC parts (page 2).** Mixed rule, may confuse visitors.

**Decision:** masked everywhere, using the same digit-count rule as page 2 (`₹ ★★,999`, with "GST included" below). Real prices appear only on the quote. Keep the price component switchable by one setting, so showing real prices later is a config change, not a rebuild.

---

## 8. Technical requirements

- Three.js for the workstation scene and the shared product viewer. One shared renderer per page where possible.
- Same stack and design tokens as pages 1 and 2: vanilla JS modules, CSS variables.
- Performance: 60 FPS desktop, 30 FPS mobile for the workstation; list scrolling must stay smooth with 12 or more rows. Lazy-load images and models; the whole catalogue is paged or virtualised if it grows large.
- Slide-up panel: animated with transforms (GPU), 300 ms, interruptible. Respect reduced-motion (switch instantly).
- Accessibility: category bar and lists are keyboard navigable; every product has text name, price and tip as real HTML text; the 3D is decorative with text equivalents; WCAG AA contrast; focus returns to the category after the panel closes; Esc closes drawers.
- No-WebGL fallback: static workstation image; product lists still work.
- Analytics events: `peripheral_category_open`, `peripheral_add`, `inventory_category_open`, `inventory_search`, `item_add`, `basket_open`, `quote_send`.

---

## 9. Content the client must supply [NEEDS INPUT]

- [ ] The **peripheral list** (categories) for page 3: the agents ask the owner for it when they reach page 3
- [ ] The full product list in the Sheet with the new columns above (real prices stay with the owner; digit counts only for the system)
- [ ] Brand logos (files) and a Brands tab
- [ ] Usage tips, one per product or per category
- [ ] Images for every product, and 3D models where wanted (client's own photos, see `project-brief.md`)
- [ ] Final label for the page 1 button ("Buy individual components" or similar)
- [ ] Price digit counts for these items (same rule as page 2; real prices stay private)
- [ ] Quanta's WhatsApp number (during development)

---

## 10. Success criteria

- Page 1 has the "Buy individual components" button at bottom left and it opens page 4.
- After a PC is built on page 2, "Complete your workstation" opens page 3, showing the built PC on a desk with a monitor.
- Clicking a peripheral category slides the panel up, shrinks the workstation to a small view, and lists all products in that category one below the other: brand left, image or 3D centre, price, "GST included" and tip on the right.
- Page 4 lists everything active in the Sheet by category, with search, and lets visitors add items to the quote.
- Items from pages 2, 3 and 4 end up in one quote, sent to WhatsApp, and also stored for Quanta.
- Changing the Sheet changes the site without a developer.
- Works on desktop and a mid-range phone and meets the performance and accessibility targets.

---

## 11. Out of scope

Online payment and checkout · stock sync and order tracking · product comparison · reviews · admin panel (the Sheet is the admin) · delivery scheduling · any further page.

---

## 12. Open questions

**Decided**
- Prices on pages 3 and 4 are **masked** like page 2.
- Product rows show an **image; tapping opens the 3D model** in one shared viewer.
- Page 3 is reached **only after a PC build** on page 2.

- **Page numbering** is as in section 0.
- **Out-of-stock items can be added** to a quote.
- The page 1 button reads **"Buy individual components"**.

**Still open (the agents ask the owner during the build)**
1. The **peripheral list**, and whether monitors are selectable on page 3 as well as listed in the inventory.

---

## 13. Questions the agents must ask the owner while building

The owner chose to answer these during development, not now. **Do not guess.** When the build reaches the relevant point, stop and ask, then record the answer in the matching spec.

| When the build reaches… | Ask the owner for… |
|---|---|
| Page 3 (workstation) | The **peripheral list** (categories Quanta sells), and whether monitors are selectable on page 3 |
| Page 2 (category menu) | Which PC-part categories are **required** to build (graphics card? cooler?) |
| Page 2 (3D assembly) | Confirmation of the **assembly order** (default: cabinet → motherboard → processor → power supply → rest) |
| Quote and WhatsApp | Quanta's **WhatsApp number**, **quote validity period**, and the preferred **"Negotiable" wording and symbol** |
| Any page with the Sheet | The Google Sheet itself (columns in `quanta-create-pc-page-spec.md` section 9 and section 6 above) and a Google account for Apps Script |
| Header and footer | The **Quanta logo file**, shop address or Google Business listing, Instagram and Facebook links |
| Page 1 look | Accent colours (per build, or one from the logo) |
| Login and privacy | Privacy policy and terms text |
