# Kiln & Crest Coffee Roasters — Client Handoff Guide

Welcome to your new website. Everything you need to run it is inside this `site/` folder. There is no database to manage and no monthly website builder fee.

---

## 1. Put Your Real Business Details In

Open the files below in any plain text editor (Notepad, TextEdit, or VS Code), change the sample text to yours, and save.

### Business name, address, hours, and phone (`index.html`)
- **Lines 6–12**: Change `Kiln and Crest Coffee Roasters`, the page description, and `https://kilnandcrest.example` to your real roastery name and website address.
- **Lines 24–26 & 274**: Change `Kiln & Crest` in the header and footer to your shop name.
- **Lines 57–60**: Update the city, founding year, and hero intro (`Seattle Roastery, Est. 2019`).
- **Lines 219–240**: Update your tasting bar drinks and prices (`Batch brew`, `V60 hand-pour`, `Kyoto cold drip`, etc.).
- **Lines 257–267**: Replace the sample address (`1842 7th Avenue, Seattle, WA 98101`), hours (`Mon to Fri: 6am to 6pm`, `Sat to Sun: 7am to 5pm`), phone number (`(206) 555-0148`), and parking notes with your real shop details.

### Coffee products, prices, and live open/closed hours (`app.js`)
- **Lines 10–95 (`const roastData = [...]`)**: This list controls every coffee bag shown on the page. For each bag, update `name`, `origin`, `elevation`, `process`, `roastLevel`, `category` (`light`, `espresso`, or `decaf`), `notes`, `weight`, and `price`.
- **Lines 470–496 (`function updateOpenBadge()`)**: Update the opening and closing hours here so the live **Open now / Closed** badge matches your real shop schedule (weekday `6` to `18`, weekend `7` to `17`).
- **Photos (`assets/photos/`)**: To swap any photo, drop your new `.jpg` into `assets/photos/` with the same file name (`hero-pourover.jpg`, `espresso-pull.jpg`, `roasted-beans.jpg`, `latte-art.jpg`, `cold-drip.jpg`, `cafe-interior.jpg`).

---

## 2. Connect Real Payments & Order Alerts

Right now, the shopping bag calculates totals in the browser and shows a demo confirmation screen (`function placeOrder()` in `app.js`, lines 356–376). Here is how to make it take real money and email you every order.

### Option A: Live Checkout or Deposit Payments (Stripe or Square)
1. **Stripe Payment Links** (free account, standard card fee only):
   - Log in to [dashboard.stripe.com](https://dashboard.stripe.com) and go to **Payment Links → New**.
   - Create a payment link for your coffee bags, wholesale 60% deposit, or tasting flight booking. Copy the `https://buy.stripe.com/...` URL.
2. **Square Checkout Links** (great if you already run Square POS in your cafe):
   - Log in to [squareup.com/dashboard](https://squareup.com/dashboard) and go to **Online Checkout → Create a link**.
   - Copy the `https://square.link/u/...` URL.
3. **Wire it into your bag (`app.js`, lines 346–376)**:
   - Replace the demo `placeOrder()` action with `window.open('YOUR_STRIPE_OR_SQUARE_LINK', '_blank', 'noopener')`, or add a direct `href` button right below the bag total so customers pay in one tap.

### Option B: Free Order & Wholesale Email Notifications (Formspree or Web3Forms)
If you also want wholesale inquiries or custom bag orders emailed straight to your inbox:
- **Formspree** ([formspree.io](https://formspree.io), free tier: 50 submissions/month): Create a form, copy your `https://formspree.io/f/YOUR_ID` link, and send the bag summary via `fetch('https://formspree.io/f/YOUR_ID', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: bag }) })` inside `placeOrder()` (`app.js`, line 356).
- **Web3Forms** ([web3forms.com](https://web3forms.com), free tier: 250 submissions/month): Enter your email to get a free access key, then `POST` the order JSON with `access_key` to `https://api.web3forms.com/submit`. No backend server needed.

---

## 3. Publish Your Site for Free ($0/Month) in 5 Minutes

### Recommended for Business Sites: Cloudflare Pages (Free, Unlimited Bandwidth)
1. Create a free account at [dash.cloudflare.com](https://dash.cloudflare.com).
2. In the left menu, click **Workers & Pages → Create → Pages → Upload assets**.
3. Give your project a name (for example, `kiln-and-crest`).
4. Drag and drop this entire `site/` folder into the upload box and click **Deploy site**.
5. Your site is live right away at `https://kiln-and-crest.pages.dev`.

### Fast Alternative: Netlify Drop (Drag-and-Drop)
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop) and sign in with a free account.
2. Drag this `site/` folder onto the page.
3. Wait about 15 seconds — your site is live with free HTTPS.

### Connect Your Own Domain (`yourroastery.com`)
1. Buy your domain at Cloudflare Registrar, Namecheap, or Porkbun (usually ~$10–$12/year).
2. In **Cloudflare Pages**, open your project → **Custom domains → Set up a custom domain** → type `yourroastery.com`.
3. Cloudflare sets up your DNS and free SSL padlock automatically (if your domain is at Namecheap or Porkbun, copy the one `CNAME` record Cloudflare shows you into your domain's DNS panel).
4. Within 5–15 minutes, `https://yourroastery.com` is live.
