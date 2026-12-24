# Gadget Repair Clinic — Client Handoff Guide

This is a concept of a new website for your shop. Everything is inside the `site/` folder: one page (`index.html`) and four photos. No database, no monthly builder fee.

---

## 1. Change your details

Open `site/index.html` in any plain text editor (Notepad, TextEdit, or VS Code), change the text, and save.

- **Line 6:** The browser tab title.
- **Line 7:** `noindex, nofollow` keeps search engines from listing this preview. **Delete this line when it becomes your real site.**
- **Lines 238, 417, 427 and 528:** Your phone number `(706) 804-0044` / `+17068040044`. Change all four together.
- **Lines 409–413:** Address and hours shown on the Text Us page.
- **Line 460:** The live **Open now / Closed** light. Days use `2` = Tuesday through `6` = Saturday; hours use 24-hour time (`10` to `17` weekdays, `10` to `15` Saturday).
- **Line 333:** The "Graphics cards" item on the bench page. Remove it if you don't want to advertise GPU repair.
- **Line 388:** The **Start a mail-in repair** button. Point it to your mail-in page.
- **Lines 492–520:** The Diagnose picker. `DEV` is the device list, `SYM` is the symptom list, and `RX` holds each answer: repair name, description, turnaround, warranty, starting price, photo.
- **Line 436:** Footer text. Replace "Concept build" with your copyright line when you go live.

### Photos
Drop a new `.jpg` into `site/assets/photos/` with the same file name to swap a picture.

---

## 2. Put it online free

### Cloudflare Pages (recommended)
1. Make a free account at dash.cloudflare.com.
2. **Workers & Pages → Create → Pages → Upload assets.**
3. Drag the whole `site/` folder in and click **Deploy site**.

### Netlify Drop
1. Go to app.netlify.com/drop.
2. Drag the `site/` folder onto the page. It is live in about 15 seconds with free HTTPS.

### Use your own domain
In Cloudflare or Netlify, open **Custom domains**, add `gadgetrepairclinic.com`, and follow the DNS steps they show you.
