# Standard & Slate Cleaning Co.: Client Handoff Guide

Welcome to your new cleaning website. Everything lives inside this `site/` folder: rate tables, an instant 60% deposit estimator, a booking calendar and a plain-English agreement with digital signature. There is no server to pay for and no monthly website fee.

---

## 1. Put Your Real Business Details In

Open `index.html` and `app.js` in any plain text editor (Notepad, TextEdit, or VS Code), swap the placeholder details for yours, and save.

### Business name, phone number, and service area (`index.html` & `app.js`)
- **Phone number `(404) 555-0194`**: Use Find & Replace across BOTH `index.html` and `app.js` to swap `(404) 555-0194` (and `tel:+14045550194`) with your real business phone number.
  - In `index.html`: lines **47**, **65**, **414**, **520**, and **540**.
  - In `app.js`: line **716** (on the printable signed agreement).
- **Business name (`Standard & Slate`)**: Search `index.html` (lines 6–8, 35, 80, 535) and `app.js` (line 1 & printable receipt template around line 670) and replace with your legal business name.
- **Service area & Georgia copy (`index.html`)**: Update the Georgia counties/cities mentioned in the hero (line 80) and footer (lines 535–558) to match the exact towns you serve.

### Rates, add-ons, and 60% deposit math (`app.js`)
- **Lines 12–59 (`STANDARD`, `DEEP`, `MOVE`, `COMMERCIAL`, `ADDONS`, `RES_FREQUENCY`, `COMM_FREQUENCY`, `MIN_COMMERCIAL`)**: Change any dollar amount or per-square-foot rate right here. The interactive calculator and signed agreement update automatically.
- **Line 251 (`var depositCents = Math.round(totalCents * 0.6);`)**: Controls the 60% deposit split. Keep `0.6` for 60/40 terms, or change it if your policy ever changes.
- **Lines 61–111 (`var CHECKLIST = {...}`)**: Edit the room-by-room cleaning checklists included in the signed agreement.
- **Important**: If you change rates in `app.js`, also update the matching printed rate numbers in the HTML rate tables in `index.html` (around lines 135–315) so the table and calculator always agree.

---

## 2. Connect Live 60% Deposit Payments & Booking Emails

Right now, when a customer signs the agreement, the page builds a signed receipt and tells them you will call to collect the 60% deposit (`index.html` line 520, `app.js` lines 740–795). Here is how to collect deposits online and receive instant booking emails.

### Connect 60% Deposit Payments (Stripe or Square)
1. **Stripe Payment Link** (free account, standard card processing fee):
   - Sign in at [dashboard.stripe.com](https://dashboard.stripe.com) → **Payment Links → New**.
   - Choose **"Customer chooses what to pay"** (so they can enter the exact 60% deposit shown on their receipt) OR create fixed deposit links for your most common home sizes.
   - Copy your `https://buy.stripe.com/...` URL.
2. **Square Checkout Link** (easy if you already use Square for invoices):
   - Sign in at [squareup.com/dashboard](https://squareup.com/dashboard) → **Online Checkout → Create a link** → pick **Accept a payment** or **Collect a deposit**.
   - Copy your `https://square.link/u/...` URL.
3. **Add the Pay Deposit button (`index.html`, line 520)**:
   - Right inside the receipt box (`#receipt`), add a button linking to your payment URL:
     ```html
     <a class="btn btn--primary" href="https://buy.stripe.com/YOUR_LINK" target="_blank" rel="noopener">Pay 60% Deposit Online</a>
     ```

### Connect Live Booking Email Alerts (Formspree or Web3Forms, Free Tier)
So every signed booking lands straight in your inbox instead of staying only on the customer's screen:
- **Formspree** ([formspree.io](https://formspree.io), free up to 50 bookings/month):
  1. Sign up and create a new form pointing to your business email.
  2. Copy your form endpoint (`https://formspree.io/f/YOUR_FORM_ID`).
  3. In `app.js` inside the agreement submit handler (right after `lastReceipt` is built around line 784), add a `fetch('https://formspree.io/f/YOUR_FORM_ID', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(lastReceipt) })` call.
- **Web3Forms** ([web3forms.com](https://web3forms.com), free up to 250 bookings/month):
  1. Enter your email on Web3Forms to get a free `access_key`.
  2. Send `Object.assign({ access_key: 'YOUR_KEY' }, lastReceipt)` via `fetch('https://api.web3forms.com/submit', ...)` in the exact same spot (`app.js`, around line 784).

---

## 3. Publish Your Site for Free ($0/Month) in 5 Minutes

### Recommended for Commercial Clients: Cloudflare Pages (Free, Unlimited Bandwidth)
1. Create a free account at [dash.cloudflare.com](https://dash.cloudflare.com).
2. Click **Workers & Pages → Create → Pages → Upload assets**.
3. Name your project (for example, `standard-and-slate-cleaning`).
4. Drag and drop this entire `site/` folder into the upload box and click **Deploy site**.
5. Your site is live in seconds at `https://standard-and-slate-cleaning.pages.dev`.

### Fast Alternative: Netlify Drop (Drag-and-Drop)
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop) and log in to a free account.
2. Drag this `site/` folder onto the drop zone.
3. Your live HTTPS link appears in about 15 seconds.

### Connect Your Custom Domain (`yourcleaningcompany.com`)
1. Register your domain at Cloudflare Registrar, Namecheap, or Porkbun (~$10–$12/year).
2. Open your **Cloudflare Pages** project → **Custom domains → Set up a custom domain** → enter `yourcleaningcompany.com`.
3. Follow the one-click DNS prompt (or copy the `CNAME` record into Namecheap/Porkbun).
4. Within 5–15 minutes, your custom domain is live with automatic HTTPS security.
