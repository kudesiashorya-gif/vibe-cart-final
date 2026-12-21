# Vibe Cart: final prototype

A student concept for the Swiggy business-case challenge. **This is not an official Swiggy product.**

It tackles three problems: decision fatigue, the high cost of delivering small orders, and students who aren't recognised as students. It also covers campuses Swiggy doesn't serve yet.

## What's in this repository

| Part | File | Open it |
|---|---|---|
| Login (college email, Student Pass, address) | `login.html` | Double-click it. Demo code: `1234` |
| Vibe Cart (how you feel, swipe main dishes) | `index.html` | Starts here after login |
| Checkout and order done | `checkout.html`, `done.html` | Reached from the swipe page |
| Delivery pricing model (separate module, for the judges) | `pricing.html`, model in `assets/pricing.js` | Double-click it. Tap the histogram or use − and + |
| Single-file versions | `dist/vibe-cart.html`, `dist/pricing.html` | For places that open only one file |
| Live-mode server (Swiggy MCP, Claude mood reading, delivery prices) | `server/` | `cd server && npm install && npm start` |

Everything works offline in demo mode with sample data; nothing is charged and no order is placed.

## The flow, one page per step

| Page | What happens | Swiggy MCP tools |
|---|---|---|
| `login.html` | College email → 4-digit code → Student Pass. Pick where the food should come; coverage check; waitlist if Swiggy doesn't deliver there. A campus point or student cluster can be **saved to your Swiggy account** (name, phone, address, PIN), so the cart and a real order have an address ID. Optional: **Skip for now**. | `get_addresses`, `search_restaurants`, `create_address` |
| `index.html` | **Starts here.** Type how you feel ("exam tomorrow, it's raining, I'm broke") and/or pick a vibe. Then swipe up to 8 **main dishes** from one restaurant at a time. The **restaurant chip ▾** above the card opens a sheet of other restaurants for the mood (rating, delivery time, a dish to try); after 3 No swipes in a row a banner suggests one, and the last card offers the next restaurant. Each card shows "Ordered by N people near you this week", a neighbour's comment and "Free delivery till 8 pm". **I'm good to go** ends swiping any time. Then **three ready-made carts**: **Safe** (what you said yes to, plus what you've ordered before from that restaurant), **Stretch** (one yes or past order, plus something new) and **Wild** (one yes, everything else new to you, preferably from another restaurant). Each item is labelled *You said yes*, *You ordered this before* or *New for you*. Each cart comes from one restaurant and is filled with more of its allowed dishes (a drink or side first) until it's close to, but not over, your budget at the default free-delivery slot; a bar shows how much of the budget it uses. **Reshuffle** changes Stretch and Wild, up to 3 times. Or build your own from your picks below. | `search_restaurants`, `search_menu` (dishes that match the vibe, across restaurants: those restaurants come first and those dishes rank higher), `get_restaurant_menu` ×4, `get_food_orders` |
| `pricing.html` | **Separate module for the judges.** The delivery pricing model: interactive histogram, cost breakdown, formula. Not part of the student's flow. | `get_food_cart` gives the solo fee in the real app |
| `checkout.html` | Your mains go into a real Swiggy cart, and the side or drink that goes best with each is **already added** (boondi raita with aloo paratha), with **Remove** next to it, but only if it still fits your budget: when you build your own cart and the budget is already used up, nothing is added for you. **Also goes well** always lists up to 4 more items (matches first, then other sides, drinks and mains from that restaurant), for every cart, whether or not the budget is used up. Delivery slot: free till 8 pm; after 8 pm a lower delivery charge (e.g. ₹12 instead of ₹35). Under each slot, **"N in pool"** shows how many orders share that ride, yours included (sample counts in `SLOTS`, `assets/app.js`). The student sees only the charge; the pricing model behind it is in its own module (below). Then the bill before and after, with an **Over budget** or **Under budget** tag beside the amount to pay (compared with the budget picked on the first screen, per person), and payment choices: **Cash on delivery**, **UPI**, **Swiggy Money**, from the methods Swiggy offers for that cart. | `flush_food_cart` (when the restaurant changes, and on Restart or Try another vibe if nothing was ordered), `update_food_cart`, `get_food_cart`, `fetch_food_coupons` (offers for the cart, cash-on-delivery only) → `apply_food_coupon` (tap **Apply**), `get_payment_options` (payment choices). In live mode only: `place_food_order`, and if placing fails, `get_food_orders` to check whether the order went through before saying it failed |
| `done.html` | Confirmation ticket, time taken, money saved, and "How Swiggy MCP powers this". | For a real order only: `get_food_order_details`, `track_food_order` and `get_food_delivery_status` (live ETA), no faster than every 10 seconds or Swiggy's `pollIntervalSec` |

The pages share `assets/app.css` and `assets/app.js`, and pass state (vibe, dishes, cart, MCP panel log) through the browser's `localStorage`.

Neighbourhood counts and comments are **sample data for a proposed feature**: Swiggy MCP has no tool for them today. Free delivery till 8 pm, the campus pool after 8 pm and the Student Pass are **proposals** applied on top of Swiggy's real bill. Real orders are always charged at Swiggy's normal price.

```
vibe-cart/
  index.html                 main page: today's vibe → dish swipes → picks. Double-click it for demo mode
  login.html                 Student Pass and delivery location
  checkout.html              cart, bill, delivery slot and payment
  done.html                  confirmation
  assets/app.css, app.js     shared styles, data layer, MCP panel, page shell
  assets/fixtures.js         generated from fixtures/ by server/embed-fixtures.mjs
  dist/vibe-cart.html        all pages in one file (for a claude.ai artifact or sending by chat); built by server/build-artifact.mjs
  fixtures/                  sample Swiggy MCP responses (edit, then re-embed)
    meta.json                which file is recorded vs sample; which address uses which search file
    get_addresses.json
    search_restaurants.pilani.json   empty result (Swiggy doesn't deliver here)
    search_restaurants.kota.json     5 restaurants, 4 open
    get_restaurant_menu.<restaurantId>.json   x4 (900104 is invented sample data)
    get_food_orders.json     invented order history (11 orders) used for "Your usual" and the carts
    get_food_cart.json       sample bill (delivery fee) used to price the demo cart
    fetch_food_coupons.json  invented sample offers (not real Swiggy coupons) and the rules demo mode uses to apply them
    get_payment_options.json sample payment methods (cash, UPI apps)
    place_food_order.json, track_food_order.json   reference shapes only; demo never calls them
  server/                    live mode only
    server.js                signs in to Swiggy MCP and exposes one REST route per tool
    mood.js                  live mode: Claude reads the "how you feel" text (POST /api/mood)
    build-artifact.mjs       builds dist/vibe-cart.html from the pages and assets
    embed-fixtures.mjs       writes fixtures/ into assets/fixtures.js
    package.json, .env.example
```

## Swiggy MCP tools used

The app uses 16 of the 20 tools on Swiggy's Food MCP server. In demo mode `search_menu` searches the sample menus, and cart, coupon and address calls are simulated.

| Step | Tools |
|---|---|
| Address and coverage | `get_addresses`, `search_restaurants`, `create_address` |
| Dishes for the vibe | `search_restaurants`, `search_menu`, `get_restaurant_menu`, `get_food_orders` |
| Cart and bill | `flush_food_cart`, `update_food_cart`, `get_food_cart` |
| Offers and payment | `fetch_food_coupons`, `apply_food_coupon`, `get_payment_options` |
| Real order (live mode, off by default) | `place_food_order`, `get_food_orders`, `get_food_order_details`, `track_food_order`, `get_food_delivery_status` |

Not used: `delete_address`, `check_payment_status` and `confirm_order` (real orders here are cash on delivery only, so there is no online payment to check or confirm), and `report_error`.

## Demo mode (the default, always works)

Double-click `index.html` (or `login.html` to start with the Student Pass). Nothing is sent to Swiggy. It makes no network requests: the font (Figtree) is embedded in the stylesheet. Use **Chrome or Edge**: the pages pass state to each other through `localStorage`, and Firefox (and possibly Safari) keeps it separate for each file opened from disk. With the local server (`http://localhost:8787`) any browser works. Or open `dist/vibe-cart.html`: the same app in one file, which works in any browser and inside sandboxed viewers. Rebuild it after any change with `node server/build-artifact.mjs`.

Every step still goes through the same `swiggy` data layer it uses in live mode. Each response arrives after a 300–700 ms delay, so loading states show in the video, and each call is logged in the **Swiggy MCP calls** panel. On narrow screens the panel opens from the **MCP** button.

Any 4-digit code verifies the email. Pilani returns no restaurants. Kota works end to end; if you skip login, the app delivers to the Kota student cluster. The last screen says no order was placed.

## Live mode (real Swiggy data)

You need Node 20 or later and a Swiggy account.

```bash
cd vibe-cart/server
```

```bash
npm install
```

```bash
npm start
```

Optional, for Claude reading the mood text: run `ant auth login` once (or `export ANTHROPIC_API_KEY=...`) before `npm start`.

1. Open <http://localhost:8787/login.html?mode=live>. The chip at the top of the phone reads **Live Swiggy**, and every page keeps live mode.
2. Click **Sign in to Swiggy**. Swiggy's own page asks for your phone number and an OTP.
3. Come back and click **I've signed in**. Pick one of your saved Swiggy addresses: the cart and bill need one.

From then on the panel badges read **Live**.

**Switch to demo data at any time:** tap the **Live Swiggy ⇄** chip under the app name (it turns into **Demo data ⇄**; tap again to go back to live). The sample data in `fixtures/` takes over. Your Student Pass, vibe, mood text, budget and diet stay; restaurants, dishes, carts and the bill are cleared, because live and sample data can't be mixed, and you go back to the vibe screen (or stay on the login page). Leaving live mode also empties the Swiggy cart the app filled, unless you placed a real order. The token stays in the server's memory: it is never written to disk, never logged and never sent to the browser.

**Real orders are off.** To turn them on, start the server with `ALLOW_REAL_ORDERS=true npm start`. Even then:

- the checkout page shows a separate confirmation step that states the exact amount, with a checkbox;
- the request must carry `confirm: true`;
- the server re-reads the cart and refuses totals over ₹1000 and payment methods Swiggy didn't offer;
- it uses cash on delivery only, and never retries a failed order.

> **Access caveat (from Swiggy's docs).** Swiggy MCP is *invite-based in v1*. The quickstart says local development on `http://localhost` needs no approval. However, OAuth redirect URIs are an exact-match allowlist, and production access is reviewed at <https://mcp.swiggy.com/builders/access/>. If sign-in fails at Swiggy's authorize page, the redirect `http://localhost:8787/callback` isn't allowlisted for you yet. Use the fallback below, and apply for access with a link to your video. The docs say a demo video speeds up review.
>
> Your saved addresses are probably in Pilani, so live Kota menus work through latitude/longitude, but Swiggy's `get_food_cart` needs a saved `addressId`. If the cart step fails in live mode, press **Use demo data instead**.

## Fallback: real recorded data, without the backend

Connect Swiggy Food to Claude Desktop as described in Swiggy's "Connect your AI client" doc. Add this to `claude_desktop_config.json`, restart Claude Desktop, then sign in:

```json
{ "mcpServers": { "swiggy-food": { "command": "npx", "args": ["mcp-remote", "https://mcp.swiggy.com/food"] } } }
```

Then make these calls. For each one, ask Claude: *"Call the swiggy-food tool `<name>` with these arguments: `<args>`. Then reply with only the raw structured result as JSON, exactly as returned, in a code block."* Save each reply as the file named below.

| # | Tool and arguments | Save as `fixtures/…` |
|---|---|---|
| 1 | `get_addresses` `{}` | `get_addresses.json`. **Before saving, replace your real `addressLine` and `phoneNumber` with something you're happy to show on video.** |
| 2 | `search_restaurants` `{"query":"thali","latitude":28.3639,"longitude":75.587}` (BITS Pilani gate) | `search_restaurants.pilani.json` |
| 3 | `search_restaurants` `{"query":"thali","latitude":25.1426,"longitude":75.8468}` (Talwandi, Kota) | `search_restaurants.kota.json` |
| 4–6 | `get_restaurant_menu` `{"restaurantId":"<id>","latitude":25.1426,"longitude":75.8468,"pageSize":8}`, for the **three best-rated restaurants with `availabilityStatus: "OPEN"`** from call 3 | `get_restaurant_menu.<id>.json` (use the real id in the file name) |
| 7 | *Optional:* `get_food_cart` `{"addressId":"<a saved address where you have a cart>"}` | `get_food_cart.json`. Keep the `"_demo"` block from the sample file. |

Then edit `fixtures/meta.json`:

```json
{
  "recorded": {
    "get_addresses.json": "20 Dec 2026",
    "search_restaurants.pilani.json": "20 Dec 2026",
    "search_restaurants.kota.json": "20 Dec 2026",
    "get_restaurant_menu.<id>.json": "20 Dec 2026"
  },
  "search_restaurants": { "<your addressId from call 1>": "pilani", "geo:pilani": "pilani", "geo:kota": "kota" }
}
```

and run:

```bash
node server/embed-fixtures.mjs
```

The panel badges for those calls now read **Recorded 20 Dec 2026**. The script accepts a raw payload or the `{success, data}` envelope, whichever you save. In demo mode the recorded Kota search is reused for every vibe query.

## How to record the video

- **Window:** Chrome at **1920×1080**, full screen (F11). Use a clean profile or guest window with no extensions and no bookmarks bar. Zoom at **100%**; at 1080p the phone and the MCP panel both fit. If your screen is smaller than 1920 wide, try 90% zoom.
- **Notifications:** turn on Do Not Disturb (macOS Focus or Windows Focus assist). Quit Slack, WhatsApp Web and mail.
- **Cursor:** park it in the empty orange space between the panel and the phone when you aren't clicking. Use the keyboard (→ ← ↑) to swipe, so the cursor doesn't cover the cards. Your recorder's click highlight helps if it has one.
- **Theme:** light mode reads better on video. Set the OS to light, or add `data-theme="light"` to `<html>`.
- **Dry run:** do one full run first and time it against the script. Press **Restart** before the real take, which also clears the MCP panel.
- **Survey numbers:** when you have them, add them to `SURVEY` near the top of `assets/app.js`. They appear in the left column.

## Reading how you feel

**Demo mode** reads the **Tell us how you feel** box on the phone with simple word rules (`MOOD` in `index.html`): "exam", "deadline", "tired" → late night; "rain", "cold", "sick" → comfort; "broke", "month end" → cheap; "homesick", "light" → home food; "celebrate", "date" → treat; "spicy", "bored", "stressed" → spicy; "gym", "protein" → protein. "Veg" and "nut allergy" set those filters. It works offline and sends nothing anywhere.

**Live mode** sends the text to **Claude** (`claude-opus-5-5`) when you press **Start swiping**, through the local server (`server/mood.js`, route `POST /api/mood`). Claude understands context the rules miss ("my roommate got placed, we want to celebrate but we're nearly out of cash" → treat + cheap) and returns strict JSON: up to 3 of the same mood tags, veg and no-nuts flags, and a short label that becomes the screen title. The server checks the reply again before the app uses it. The screen says "Claude read this as …".

- **Credentials** stay on the server, never in the pages. Run `ant auth login` once (recommended; it signs in to a Claude Console account, separate from claude.ai), or export `ANTHROPIC_API_KEY` before `npm start`.
- **Without credentials, or if the call fails**, the app uses the word rules and says "Read with word rules (AI not set up on the server)". Nothing else changes.
- **Cost:** one short call per **Start swiping** (low effort, strict JSON), not per keystroke. `MOOD_MODEL` in the environment picks another model.
- **Safety:** the student's text is treated only as something to classify; the reply can only contain the fixed tags. The server now refuses POSTs from other websites (foreign Origin or a non-JSON body), so no other site can spend your credits or call Swiggy tools through it.

## How dishes are chosen and paired

The app takes the top 3 open restaurants for the vibe (`search_restaurants`, ranked by rating, distance and delivery time), reads their menus (`get_restaurant_menu`) and sorts each item into main, side or drink.

- **The deck:** up to 8 main dishes from **one restaurant** (the best fit for your mood first), that fit your diet, nut and budget limits (delivery and fees counted), scored by the vibe's tags, popularity, your friends in group mode, and your past orders (`get_food_orders`, shown as **Your usual**). Some randomness; never a dish you've already seen. Switching restaurant (chip, banner or last card) deals new cards; dishes you said yes to stay in your picks.
- **I'm good to go:** stop swiping as soon as you've said yes to at least one dish.
- **Your picks:** tick one or more. Swiggy delivers from one restaurant per order (one restaurant per cart), so if your picks come from different restaurants you order from one of them.
- **Pairing (`PAIR` in `assets/app.js`):** for each kind of main, the kinds of sides and drinks that go with it, best first: paratha → raita, chaas or lassi, papad, chai; roll → fries, cold coffee or lime soda; dosa → filter coffee; and so on. At checkout the first match for each main is added for you; the rest are one tap away. Every change updates the real Swiggy cart and bill (`update_food_cart` → `get_food_cart`).

**Delivery pricing module (for the competition).** `pricing.html` explains and lets you play with the model: tap a bar of the histogram or use − and + to set how many orders share a slot, and change the solo fee and rider capacity; the price, its breakdown and the totals for the slot update straight away. The model itself is one file, `assets/pricing.js`: the server runs it in live mode (`POST /api/delivery`, which returns only the prices), and the offline demo runs the same file in the page. Checkout shows only the resulting delivery charge.

The model: orders in one slot ride together to one campus point. Average delivery cost per order with n orders and riders carrying up to 10: `trip × m/n + 5 × √(m/n) + 5`, where m = riders needed, ₹5 is the extra pickup distance (it grows like the square root of the stops, the Beardwood–Halton–Hammersley result) and ₹5 is the handover. The price is the lowest average reached so far, so it never goes up when someone joins. The sample orders already in each slot are invented (7:30 pm: 12, 8 pm: 7, 9 pm: 4, 10 pm: 1); checkout shows each as "N in pool", with yours added.

**Changed from earlier versions:** cards used to be single dishes turned into Safe, Stretch and Wild carts, then whole combos. Now you swipe mains; after swiping, Safe, Stretch and Wild carts are back as the quick option (with pairing already done), and your own picks remain below them. Delivery is free till 8 pm with the pool price for later slots, shown to students as a charge plus the pool size.

## Next step: a vibe model (proposed, not built)

**Today** vibes are matched with hand-written rules. Each vibe stands for a few tags ("3 am deadline" means *night* and *cheap*), and dishes get tags from words in their name and description, plus their price. More matching tags rank higher, and swipes are counted for your picks. Nothing is trained, and swipes aren't saved after the session.

**How a trained version would work:**

1. **Start without data.** A language model scores how well each menu item fits each vibe. This replaces the keyword rules.
2. **Learn from use.** With the student's consent, log the vibe, the dishes shown, the swipes and the cart chosen, without names or emails. "Yes" is a positive signal, "No" a negative one, and "Not today" a weak negative.
3. **Train a ranking model** to predict the chance of a "yes" from the vibe, dish, time, price and past orders.
4. **Keep the rules on top.** Budget, diet, nuts and one restaurant per order stay fixed. The model only changes the order of dishes.
5. **Test it** against the rules with two groups of students. Compare how often they order, how long it takes, and how often they keep the added sides.

New students start from the menu scores and what's popular for that vibe. We didn't train a model for the prototype because we have no real order data, and a model trained on invented data would prove nothing.

## What changed from the plan, because Swiggy's docs say otherwise

1. **`get_restaurant_menu` instead of `search_menu` for the deck.** `search_menu` *requires* a dish-name `query`. `get_restaurant_menu` is the documented tool for browsing a whole restaurant's menu (`restaurantId` + address or lat/lng, paginated by category). The order-food recipe uses it too.
2. **The add-to-cart tool is `update_food_cart`**, with `cartItems: [{menu_item_id, quantity}]`. A cart holds one restaurant, and a new restaurant replaces the cart. `flush_food_cart` exists but isn't needed.
3. **No separate platform fee in the cart.** `get_food_cart` returns `pricing {item_total, delivery_charge, delivery_charge_strikeoff?, taxes_and_charges, to_pay}`. The platform fee is inside `taxes_and_charges`, so the Student Pass column shows an *estimated* GST-only figure.
4. **Addresses have no coordinates.** `get_addresses` returns `id, addressLine, phoneNumber, addressCategory, addressTag` and never lat/lng. Campus points (Pilani gate, Kota) use lat/lng directly, which `search_restaurants` and `get_restaurant_menu` accept.
5. **Items with variants are skipped.** Swiggy needs a size or variant choice for those, and that doesn't suit a swipe deck. Out-of-stock items are skipped too.
6. **Restaurant results** are filtered to `availabilityStatus: "OPEN"`, as the docs require. They are ranked by rating, distance, delivery time and cost for two.
7. **Results** come from `structuredContent` (server-side `readToolData`, as in the docs). Prices are rupees: the recipe checks `to_pay > 1000` against the ₹1000 cap.
8. **There are four servers now** (Food, Instamart, Dineout, Scenes). The Food server lists 20 tools in the reference, not 14.
9. **Branding.** Swiggy's brand guidelines require approved integrations to show the official "Powered by Swiggy" badge. Because this is an unapproved student concept, we deliberately don't use Swiggy's logo. If you get approved access, add the official badge beside the menu, cart and order screens.

**Docs:** <https://mcp.swiggy.com/builders/docs/>, including the tool references, the order-food recipe, authentication, and reading tool results.
