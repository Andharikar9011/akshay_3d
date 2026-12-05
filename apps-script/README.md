# Connecting the Google Sheet

Until this is done the site runs in **demo mode**: sample products, dummy prices, and nothing leaves the visitor's browser.

## Setup

1. Create two Google Sheets in the owner's account:
   - **Quanta catalogue**: products and prices.
   - **Quanta customers (private)**: share it with nobody. It holds passwords.
2. Go to https://script.google.com, create a project and paste in `Code.gs`.
3. Project Settings → Script properties. Add `CATALOGUE_SHEET_ID` and `CUSTOMER_SHEET_ID` (the long ID in each sheet's address).
4. Run `setup` once from the editor and approve the permissions. It creates the tabs and column headings and hides the password column.
5. Deploy → New deployment → Web app. Execute as **Me**, access **Anyone**. Copy the web app URL.
6. Put the URL in `apiUrl` in `src/config/site.js`, put the WhatsApp number in `whatsapp`, then `npm run build` and publish.

After changing `Code.gs`, deploy a **new version** of the same deployment so the URL stays the same.

## Filling the Products tab

One row per product. A row appears on the site only when `active` is `yes`. Rows with problems are skipped and listed on the `errors` tab. Catalogue changes reach the site within about 10 minutes.

| Column | Meaning |
|---|---|
| `id` | Unique; letters, numbers, `-` and `_` only |
| `category` | `cabinet`, `motherboard`, `cpu`, `psu`, `ram`, `storage`, `gpu`, `cooler`, `fan` |
| `brand`, `name` | Shown as typed |
| `short_specs` | 3 to 5 facts separated by `;` |
| `price_inr` | Real price, GST included. Sent to a visitor only on a quote |
| `price_digits` | Optional. Sets how many stars the masked price shows; counted from `price_inr` if empty |
| `stock` | `in`, `low`, `out` or `order` |
| `model_file`, `image` | Optional paths or URLs |
| `socket` | CPU and motherboard: one socket. Cooler: all supported, separated by `,` |
| `memory_type` | RAM and motherboard: `DDR4` or `DDR5` |
| `form_factor`, `max_board_size` | `Mini-ITX`, `Micro-ATX`, `ATX`, `E-ATX` |
| `max_gpu_length_mm`, `max_cooler_height_mm` | Cabinet limits |
| `gpu_length_mm`, `cooler_height_mm`, `power_draw_w`, `psu_watts` | Part values |

Optional columns that only change how the placeholder 3D model looks:
`size_w`, `size_h`, `size_d` (cabinet, scene units, about 4.4 × 4.6 × 2.2 for a mid tower) · `ram_sticks` · `storage_type` (`nvme` or `sata`) · `gpu_scale` (0.7 to 1) · `gpu_fans` · `cooler_type` (`air` or `aio`) · `fan_count`.

A compatibility rule is skipped when its values are empty, so fill them in for every part.

## Things to know

- **Passwords are stored as entered**, by the client's decision. Anyone who can open the customer sheet can read them. Switching to salted hashes means changing two small functions in `Code.gs`; it is recommended.
- The web app address is public. The script validates input, has a spam trap and rate limits, but it is not a hardened backend. Quote requests return real prices to whoever asks with a name and a mobile-shaped number, up to the rate limit.
- Password reset emails use the owner's Google mail quota.
- A privacy policy must be written at `/privacy/` before collecting real sign-ups. Have a lawyer check it against the Digital Personal Data Protection Act, 2023.
