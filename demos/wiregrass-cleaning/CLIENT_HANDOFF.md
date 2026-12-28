# Wiregrass Cleaning Co.: Client Handoff Guide

Welcome to your new cleaning website. Everything on the site runs from one clean `site/` folder with zero server fees, covering rate tables, a 60% deposit calculator, a plain-English agreement, a signature pad and a booking calendar.

---

## 1. Put Your Real Business Details In (One Block Controls Everything)

This site was built with a single **Owner Setup** block at the very top of `app.js`. Edit it once and the whole website updates automatically.

### Business name, phone, email, hours, and service area (`app.js`, lines 26–44)
Open `app.js` in Notepad, TextEdit, or VS Code and update `const CONFIG`:
- **Line 28 (`name`)**: Replace `'Wiregrass Cleaning Co.'` with your real business name.
- **Line 29 (`phone`)**: Replace `'(404) 555-0100'` with your real phone number.
- **Line 30 (`email`)**: Replace `'bookings@wiregrasscleaning.example'` with the real email where you want booking requests sent.
- **Line 31 (`hours`)**: Update your working days and hours (`'Mon–Sat, 7:30 AM – 6:00 PM'`).
- **Line 32 (`serviceArea`)**: Update the cities or counties you serve (`'metro Atlanta and the counties around it'`).
- **Bonus**: As soon as you change `phone` and `email` away from the sample values, the little "placeholder" badges on the site turn off automatically!
- Also update the page `<title>` and fallback text in `index.html` (lines **6**, **29**, **43**, and **228**) so search engines and people with JavaScript turned off see your real name and phone number too.

### Rates, add-ons, and 60% deposit rate (`app.js`, lines 42–190)
- **Line 43 (`depositRate: 0.60`)**: Sets the 60% deposit / 40% walkthrough balance everywhere on the site (rate tables, calculator, agreement, and booking summary).
- **Lines 50–82 (`home.sizes`, `home.extraBath`, `home.frequencies`, `home.addons`)**: Change any residential price, recurring discount, or add-on price right here.
- **Lines 100–185 (`workplace` & `calendar`)**: Update commercial per-square-foot rates, minimum visit charge, open booking days, and arrival windows.

---

## 2. Connect Live 60% Deposit Payments & Instant Booking Emails

Right now, when a customer finishes booking (`function submitBooking()` in `app.js`, lines 1249–1360), the site opens a ready-to-send email (`mailto:`), lets them copy the booking details, and creates a `.ics` calendar file. Here is how to upgrade it to take live online deposits and send automatic emails with one click.

### Connect Live 60% Deposit Payments (Stripe or Square)
1. **Stripe Payment Link** (free account, standard card fee only):
   - Sign in at [dashboard.stripe.com](https://dashboard.stripe.com) → **Payment Links → New**.
   - Select **"Customer chooses what to pay"** so clients can enter their exact 60% deposit total from the confirmation screen.
   - Copy the `https://buy.stripe.com/...` URL.
2. **Square Checkout Link** (great if you already use Square):
   - Sign in at [squareup.com/dashboard](https://squareup.com/dashboard) → **Online Checkout → Create a link** → choose **Collect a deposit**.
   - Copy your `https://square.link/u/...` URL.
3. **Add your payment button (`index.html` & `app.js`)**:
   - In `index.html` inside the booking confirmation card (right next to the `#bk-mailto` link), add:
     ```html
     <a class="btn btn-primary" href="https://buy.stripe.com/YOUR_LINK" target="_blank" rel="noopener">Pay 60% Deposit Now</a>
     ```

### Connect Automatic Booking Emails (Formspree or Web3Forms, Free Tier)
Instead of relying on the customer's email app to open a `mailto:` draft, send booking requests straight to your inbox automatically:
- **Formspree** ([formspree.io](https://formspree.io), free tier: 50 bookings/month):
  1. Create a free Formspree account and point a new form to your business email.
  2. Copy your endpoint URL (`https://formspree.io/f/YOUR_FORM_ID`).
  3. Inside `submitBooking()` in `app.js` (right around line 1348), send the booking summary text with:
     ```js
     fetch('https://formspree.io/f/YOUR_FORM_ID', {
       method: 'POST',
       headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
       body: JSON.stringify({ bookingSummary: summaryText })
     });
     ```
- **Web3Forms** ([web3forms.com](https://web3forms.com), free tier: 250 bookings/month):
  1. Enter your email at Web3Forms to get a free `access_key`.
  2. Use the same `fetch('https://api.web3forms.com/submit', ...)` call inside `submitBooking()` (`app.js`, around line 1348) with `access_key` included in the JSON body.

---

## 3. Publish Your Site for Free ($0/Month) in 5 Minutes

### Recommended for Commercial Clients: Cloudflare Pages (Free, Unlimited Bandwidth)
1. Create a free account at [dash.cloudflare.com](https://dash.cloudflare.com).
2. Click **Workers & Pages → Create → Pages → Upload assets**.
3. Give your project a name (for example, `wiregrass-cleaning`).
4. Drag and drop this entire `site/` folder into the upload area and click **Deploy site**.
5. Your site is live right away at `https://wiregrass-cleaning.pages.dev`.

### Fast Alternative: Netlify Drop (Drag-and-Drop)
1. Visit [app.netlify.com/drop](https://app.netlify.com/drop) and sign in to a free account.
2. Drag this `site/` folder onto the browser window.
3. In about 15 seconds, your site is live with free HTTPS.

### Connect Your Custom Domain (`clientname.com`)
1. Buy your domain at Cloudflare Registrar, Namecheap, or Porkbun (~$10–$12/year).
2. In **Cloudflare Pages**, open your project → **Custom domains → Set up a custom domain** → enter `clientname.com`.
3. Cloudflare configures DNS and your free HTTPS lock automatically (or shows one `CNAME` record to paste into Namecheap/Porkbun).
4. Within 5–15 minutes, `https://clientname.com` is live and ready for customers.
