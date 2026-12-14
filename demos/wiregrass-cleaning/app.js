'use strict';

/* =====================================================================
   Wiregrass Cleaning Co. — app.js

   Everything on the site that moves is wired here:
     - hash routing between the five views (home, rates, calculator,
       contract, book) and the mobile menu
     - the rate tables and scope lists on the Rates page
     - the deposit calculator (60% deposit / 40% balance) for homes and
       workplaces, including the solo-cleaner / crew choice
     - the plain-English contract, the signature pad, signing, and the
       downloadable signed copy
     - the booking calendar, start times, validation, and the request
       hand-off (email, copy, calendar file)

   There is no server. Prices, dates, and times are computed in the
   browser from the CONFIG block below, and the signed copy is saved to
   your own device.

   OWNER SETUP: edit CONFIG once. The phone number, email, service area,
   prices, and calendar settings below are the single source of truth
   for the whole site.
   ===================================================================== */

const CONFIG = {
  business: {
    name: 'Wiregrass Cleaning Co.',
    phone: '(404) 555-0100',                       // placeholder — replace with the real number
    email: 'bookings@wiregrasscleaning.example',   // placeholder — replace with the real address
    hours: 'Mon–Sat, 7:30 AM – 6:00 PM',
    serviceArea: 'metro Atlanta and the counties around it',
  },

  // The "placeholder" tags next to the phone and email disappear as soon
  // as the values above no longer match these two strings.
  placeholders: {
    phone: '(404) 555-0100',
    email: 'bookings@wiregrasscleaning.example',
  },

  payment: {
    depositRate: 0.60, // 60% deposit to book, 40% after the walkthrough
  },

  home: {
    // prices = whole price for one visit; hours = solo-cleaner time on site.
    // gaRange = typical Georgia range for a standard clean (market guides;
    // check them once a year and update).
    sizes: [
      { id: 'studio', label: 'Studio or 1 bed / 1 bath', hours: 1.5, prices: { standard: 120, deep: 190, move: 230 }, gaRange: [110, 170] },
      { id: '2-1', label: '2 bed / 1 bath', hours: 2, prices: { standard: 140, deep: 220, move: 270 }, gaRange: [130, 200] },
      { id: '2-2', label: '2 bed / 2 bath', hours: 2.5, prices: { standard: 160, deep: 250, move: 300 }, gaRange: [150, 220] },
      { id: '3-2', label: '3 bed / 2 bath', hours: 3, prices: { standard: 180, deep: 280, move: 340 }, gaRange: [170, 260] },
      { id: '4-3', label: '4 bed / 3 bath', hours: 3.75, prices: { standard: 215, deep: 330, move: 400 }, gaRange: [200, 320] },
      { id: '5-3', label: '5+ bed / 3 bath', hours: 4.5, prices: { standard: 260, deep: 390, move: 470 }, gaRange: [240, 400] },
    ],
    services: [
      { id: 'standard', label: 'Standard clean', hoursFactor: 1 },
      { id: 'deep', label: 'Deep clean', hoursFactor: 1.6 },
      { id: 'move', label: 'Move-in / move-out', hoursFactor: 1.9 },
    ],
    // Each bathroom beyond the size shown adds this much.
    extraBath: { standard: 22, deep: 35, move: 40 },
    // The discount applies to the base clean only.
    frequencies: [
      { id: 'once', label: 'One time', discount: 0, visitsPerMonth: 1 },
      { id: 'monthly', label: 'Every 4 weeks', discount: 0.10, visitsPerMonth: 1 },
      { id: 'biweekly', label: 'Every 2 weeks', discount: 0.15, visitsPerMonth: 2.17 },
      { id: 'weekly', label: 'Every week', discount: 0.20, visitsPerMonth: 4.33 },
    ],
    addons: [
      { id: 'oven', label: 'Inside the oven', price: 35, hours: 0.5 },
      { id: 'fridge', label: 'Inside the refrigerator', price: 35, hours: 0.5 },
      { id: 'windows', label: 'Interior windows', price: 45, hours: 0.75 },
      { id: 'cabinets', label: 'Inside cabinets and drawers', price: 40, hours: 0.75 },
      { id: 'laundry', label: 'Laundry: wash, dry, and fold (one load)', price: 25, hours: 0.5 },
      { id: 'pets', label: 'Pet hair detail', price: 30, hours: 0.5 },
      { id: 'patio', label: 'Balcony, patio, or porch', price: 35, hours: 0.5 },
      { id: 'garage', label: 'Garage sweep and mop', price: 40, hours: 0.5 },
    ],
    addonRange: [25, 60],
    scope: {
      standard: [
        'Dust reachable surfaces, shelves, ledges, and décor.',
        'Wipe kitchen counters, sink, stovetop, microwave, and appliance fronts.',
        'Wipe cabinet fronts and drawer pulls.',
        'Clean bathrooms: toilets, tubs, showers, sinks, mirrors, and fixtures.',
        'Make beds and tidy living areas.',
        'Vacuum carpets and rugs, and mop hard floors.',
        'Empty trash and recycling and replace liners.',
        'Wipe door handles, light switches, and stair rails.',
      ],
      deep: [
        'Scrub tile grout, shower glass, and tub surrounds.',
        'Degrease the range hood and clean inside the microwave.',
        'Hand-wipe baseboards, door frames, and window sills.',
        'Dust ceiling fans, light fixtures, and vents.',
        'Wipe cabinet fronts from top to bottom.',
        'Remove soap and water buildup from kitchen and bath fixtures.',
      ],
      move: [
        'Clean inside all empty cabinets and drawers.',
        'Clean inside the oven and the refrigerator.',
        'Clean inside closets and pantry shelves.',
        'Wipe interior window glass, blinds, and window tracks.',
        'Sweep the entryway, porch, or garage if it is empty.',
      ],
    },
  },

  commercial: {
    minVisit: 95,
    restroomPrice: 14,        // per restroom, per visit
    medicalPct: 0.35,         // exam-room disinfection surcharge
    sqftPerHour: 600,         // solo-cleaner production rate
    // perSqft = price per square foot, per visit. The more often we come,
    // the lower the price per visit.
    frequencies: [
      { id: '5x', label: '5 nights a week', perSqft: 0.07, visitsPerMonth: 21.7, gaRange: [0.05, 0.12] },
      { id: '3x', label: '3 nights a week', perSqft: 0.09, visitsPerMonth: 13, gaRange: [0.07, 0.15] },
      { id: '2x', label: '2 nights a week', perSqft: 0.11, visitsPerMonth: 8.7, gaRange: [0.09, 0.18] },
      { id: 'weekly', label: 'Once a week', perSqft: 0.14, visitsPerMonth: 4.33, gaRange: [0.12, 0.22] },
      { id: 'biweekly', label: 'Every 2 weeks', perSqft: 0.18, visitsPerMonth: 2.17, gaRange: [0.15, 0.28] },
      { id: 'monthly', label: 'Every 4 weeks', perSqft: 0.24, visitsPerMonth: 1, gaRange: [0.20, 0.35] },
      { id: 'once', label: 'One time', perSqft: 0.30, visitsPerMonth: 1, gaRange: [0.25, 0.45] },
    ],
    spaces: [
      { id: 'office', label: 'Office or professional suite', priceFactor: 1, hoursFactor: 1 },
      { id: 'retail', label: 'Retail shop or showroom', priceFactor: 1.1, hoursFactor: 1.05 },
      { id: 'medical', label: 'Clinic, dental, or medical office', priceFactor: 1.35, hoursFactor: 1.2 },
      { id: 'common', label: 'Apartment or HOA common areas', priceFactor: 1, hoursFactor: 0.9 },
      { id: 'warehouse', label: 'Warehouse or light industrial', priceFactor: 0.85, hoursFactor: 0.7 },
      { id: 'restaurant', label: 'Restaurant dining room and kitchen', priceFactor: 1.25, hoursFactor: 1.3 },
    ],
    // One-time work, added to the first visit only.
    specialty: [
      { id: 'floor', label: 'Strip and wax hard floors', unit: 'sq ft', price: 0.45, gaRange: [0.30, 0.75], field: 'floorSqft' },
      { id: 'carpet', label: 'Carpet cleaning (hot water extraction)', unit: 'sq ft', price: 0.30, gaRange: [0.20, 0.50], field: 'carpetSqft' },
      { id: 'panes', label: 'Interior windows', unit: 'pane', price: 6, gaRange: [4, 10], field: 'panes' },
      { id: 'postcon', label: 'Post-construction cleanup', unit: 'sq ft', price: 0.50, gaRange: [0.35, 0.90] },
      { id: 'pressure', label: 'Pressure washing', unit: 'job', price: null, gaRange: [150, 400] },
    ],
    scope: [
      'Empty trash and recycling and replace liners.',
      'Vacuum carpets and rugs, and mop hard floors.',
      'Wipe desks, counters, and common-area surfaces.',
      'Clean and sanitize restrooms and restock paper supplies.',
      'Wipe door handles, light switches, and shared touch points.',
      'Clean break-room counters, sinks, and appliance fronts.',
    ],
    medicalScope: 'Disinfect exam tables, sinks, and exam-room surfaces.',
    example: { sqft: 2500, space: 'office', frequency: 'weekly' },
  },

  // The price is the same for a solo cleaner or a crew. A crew only
  // shortens the time on site (timeFactor is the share of solo time).
  crew: [
    { id: 'solo', label: 'Solo cleaner', note: 'One cleaner', phrase: 'a solo cleaner', timeFactor: 1 },
    { id: 'duo', label: 'Crew of 2', note: 'Two cleaners', phrase: 'a crew of 2', timeFactor: 0.6 },
    { id: 'trio', label: 'Crew of 3', note: 'Three cleaners', phrase: 'a crew of 3', timeFactor: 0.45 },
  ],

  booking: {
    leadDays: 2,            // earliest date a customer can request
    horizonDays: 90,        // how far out the calendar opens
    openMinute: 7 * 60 + 30,
    closeMinute: 18 * 60,   // 6:00 PM
    // Start times, in minutes after midnight.
    slotStarts: [450, 540, 630, 720, 810, 900],
    closedWeekdays: [0],    // 0 = Sunday
    // Owner schedule. Add ISO dates that are fully booked, and start
    // times (in minutes) that are taken on a given date. Empty means
    // every open date shows every start time that fits the job.
    bookedDates: [],
    busySlots: {},
  },

  defaults: {
    propertyType: 'home',
    size: '3-2',
    service: 'standard',
    frequency: 'once',
    crew: 'solo',
  },
};

(function () {
  'use strict';

  const B = CONFIG.business;
  const DEPOSIT = CONFIG.payment.depositRate;
  const VIEWS = ['home', 'rates', 'calculator', 'contract', 'book'];
  const VIEW_TITLES = {
    home: 'Home',
    rates: 'Services & Rates',
    calculator: 'Deposit Calculator',
    contract: 'Service Agreement',
    book: 'Book a Cleaning',
  };
  const baseTitle = document.title;

  /* ---------- small helpers ---------- */

  const $ = (id) => document.getElementById(id);
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));
  const byId = (list, id) => list.find((item) => item.id === id) || list[0];

  // Builds a DOM node. Props that exist as node properties (type, value,
  // checked, disabled, hidden, ...) are set as properties; everything
  // else (role, aria-*, data-*) is set as an attribute.
  function h(tag, props) {
    const node = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach((key) => {
        const value = props[key];
        if (value === null || value === undefined || value === false) return;
        if (key === 'class') node.className = value;
        else if (key === 'text') node.textContent = value;
        else if (key in node) node[key] = value;
        else node.setAttribute(key, value === true ? '' : value);
      });
    }
    for (let i = 2; i < arguments.length; i++) {
      const kids = Array.isArray(arguments[i]) ? arguments[i] : [arguments[i]];
      kids.forEach((kid) => {
        if (kid === null || kid === undefined || kid === false) return;
        node.appendChild(kid.nodeType ? kid : document.createTextNode(String(kid)));
      });
    }
    return node;
  }

  function setRows(target, rows) {
    target.replaceChildren.apply(target, rows.map((row) => h('div', null,
      h('dt', { text: row[0] }),
      h('dd', { text: row[1] }))));
  }

  function setError(id, message) {
    const node = $(id);
    if (!node) return;
    node.textContent = message || '';
    node.hidden = !message;
  }

  function esc(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function announce(message) {
    const live = $('live-status');
    if (live) live.textContent = message;
  }

  /* ---------- formatting ---------- */

  const num = (n) => Math.round(n).toLocaleString('en-US');
  const money = (n) => '$' + num(n);
  const signedMoney = (n) => (n < 0 ? '−' : '') + '$' + num(Math.abs(n));
  const pct = (rate) => Math.round(rate * 100) + '%';
  const sqftPrice = (n) => '$' + n.toFixed(2);
  const moneyRange = (r) => money(r[0]) + '–' + money(r[1]);
  const sqftRange = (r) => sqftPrice(r[0]) + '–' + sqftPrice(r[1]);
  const visitsText = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

  function roundHours(hours) {
    return Math.max(0.5, Math.round(hours * 2) / 2);
  }

  function fmtHours(hours) {
    const rounded = roundHours(hours);
    const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
    return text + (rounded === 1 ? ' hour' : ' hours');
  }

  function fmtTime(minutes) {
    const hour24 = Math.floor(minutes / 60);
    const minute = minutes % 60;
    const hour12 = ((hour24 + 11) % 12) + 1;
    return hour12 + ':' + String(minute).padStart(2, '0') + (hour24 < 12 ? ' AM' : ' PM');
  }

  const pad2 = (n) => String(n).padStart(2, '0');
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const toISO = (d) => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  const parseISO = (iso) => {
    const parts = iso.split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  };
  const longDate = (d) => new Intl.DateTimeFormat('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  }).format(d);
  const dateTime = (d) => new Intl.DateTimeFormat('en-US', {
    dateStyle: 'long', timeStyle: 'short',
  }).format(d);

  function formatPhone(raw) {
    let digits = String(raw).replace(/\D/g, '');
    if (digits.charAt(0) === '1') digits = digits.slice(1); // country code; no US area code starts with 1
    digits = digits.slice(0, 10);
    if (!digits) return '';
    if (digits.length < 4) return '(' + digits;
    if (digits.length < 7) return '(' + digits.slice(0, 3) + ') ' + digits.slice(3);
    return '(' + digits.slice(0, 3) + ') ' + digits.slice(3, 6) + '-' + digits.slice(6);
  }

  function makeRef(prefix) {
    const now = new Date();
    const stamp = String(now.getFullYear()) + pad2(now.getMonth() + 1) + pad2(now.getDate());
    let code = '';
    if (window.crypto && window.crypto.getRandomValues) {
      const bytes = new Uint8Array(3);
      window.crypto.getRandomValues(bytes);
      code = Array.from(bytes, (b) => (b % 36).toString(36)).join('');
    } else {
      code = Math.random().toString(36).slice(2, 5);
    }
    return prefix + '-' + stamp + '-' + code.toUpperCase();
  }

  function downloadFile(filename, mime, text) {
    const url = URL.createObjectURL(new Blob([text], { type: mime }));
    const link = h('a', { href: url, download: filename });
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  /* ---------- shared state ---------- */

  let quote = null;            // the current price, recomputed on every change
  let currentView = null;
  const booking = { date: null, slot: null };
  const signed = { record: null, stale: false };

  /* ---------- owner settings bound into the page ---------- */

  function heroExample() {
    const home = CONFIG.home;
    const size = byId(home.sizes, CONFIG.defaults.size);
    const service = byId(home.services, CONFIG.defaults.service);
    const total = size.prices[service.id];
    const deposit = Math.round(total * DEPOSIT);
    return {
      label: size.label + ', ' + service.label.toLowerCase(),
      total: money(total),
      deposit: money(deposit),
      balance: money(total - deposit),
    };
  }

  function commercialExample() {
    const com = CONFIG.commercial;
    const ex = com.example;
    const freq = byId(com.frequencies, ex.frequency);
    const space = byId(com.spaces, ex.space);
    const price = Math.max(com.minVisit, Math.round(ex.sqft * freq.perSqft * space.priceFactor));
    return 'For example, a ' + num(ex.sqft) + ' sq ft ' + space.label.toLowerCase() +
      ' cleaned ' + freq.label.toLowerCase() + ' is ' + money(price) + ' per visit.';
  }

  function bindConfig() {
    const home = CONFIG.home;
    const com = CONFIG.commercial;
    const example = heroExample();
    const minStandard = Math.min.apply(null, home.sizes.map((s) => s.prices.standard));
    const values = {
      businessName: B.name,
      phone: B.phone,
      email: B.email,
      hours: B.hours,
      serviceArea: B.serviceArea,
      exampleLabel: example.label,
      exampleTotal: example.total,
      exampleDeposit: example.deposit,
      exampleBalance: example.balance,
      homeFrom: money(minStandard),
      comFrom: money(com.minVisit),
      extraBathNote: money(home.extraBath.standard) + ' standard, ' + money(home.extraBath.deep) +
        ' deep, ' + money(home.extraBath.move) + ' move-in/out',
      addonRange: moneyRange(home.addonRange),
      comMin: money(com.minVisit),
      medicalPct: pct(com.medicalPct),
      restroomPrice: money(com.restroomPrice),
    };
    $$('[data-bind]').forEach((node) => {
      const key = node.getAttribute('data-bind');
      if (!Object.prototype.hasOwnProperty.call(values, key)) return;
      node.textContent = values[key];
      if (key === 'phone' && node.tagName === 'A') {
        node.setAttribute('href', 'tel:+1' + B.phone.replace(/\D/g, ''));
      }
    });
    $$('[data-placeholder]').forEach((node) => {
      const key = node.getAttribute('data-placeholder');
      if (CONFIG.placeholders[key] !== B[key]) node.remove();
    });
    const exampleNode = $('com-example');
    if (exampleNode) exampleNode.textContent = commercialExample();
    const year = $('year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  /* ---------- Rates page ---------- */

  function specialtyPriceText(item) {
    if (item.unit === 'sq ft') return sqftPrice(item.price) + ' per sq ft';
    if (item.unit === 'pane') return money(item.price) + ' per pane';
    return 'Priced by the job';
  }

  function specialtyRangeText(item) {
    return item.unit === 'sq ft' ? sqftRange(item.gaRange) : moneyRange(item.gaRange);
  }

  function renderRates() {
    const home = CONFIG.home;
    const com = CONFIG.commercial;

    $('res-rate-body').replaceChildren.apply($('res-rate-body'), home.sizes.map((size) => h('tr', null,
      h('th', { scope: 'row', text: size.label }),
      h('td', { class: 'price', text: money(size.prices.standard) }),
      h('td', { class: 'price', text: money(size.prices.deep) }),
      h('td', { class: 'price', text: money(size.prices.move) }),
      h('td', { text: moneyRange(size.gaRange) }))));

    Object.keys(home.scope).forEach((key) => {
      const list = $('scope-' + key);
      if (list) list.replaceChildren.apply(list, home.scope[key].map((item) => h('li', { text: item })));
    });

    $('freq-rate-body').replaceChildren.apply($('freq-rate-body'), home.frequencies.map((freq) => h('tr', null,
      h('th', { scope: 'row', text: freq.label }),
      h('td', { class: 'price', text: freq.discount ? pct(freq.discount) + ' off' : '—' }),
      h('td', { text: freq.visitsPerMonth > 1 ? 'About ' + visitsText(freq.visitsPerMonth) : '1' }))));

    $('addon-list').replaceChildren.apply($('addon-list'), home.addons.map((addon) => h('li', null,
      h('span', { text: addon.label }),
      h('b', { text: money(addon.price) }))));

    $('com-rate-body').replaceChildren.apply($('com-rate-body'), com.frequencies.map((freq) => h('tr', null,
      h('th', { scope: 'row', text: freq.label }),
      h('td', { class: 'price', text: sqftPrice(freq.perSqft) + ' / sq ft' }),
      h('td', { text: sqftRange(freq.gaRange) }),
      h('td', { text: freq.visitsPerMonth > 1 ? 'About ' + visitsText(freq.visitsPerMonth) : '1' }))));

    $('spec-rate-body').replaceChildren.apply($('spec-rate-body'), com.specialty.map((item) => h('tr', null,
      h('th', { scope: 'row', text: item.label }),
      h('td', { class: 'price', text: specialtyPriceText(item) }),
      h('td', { text: specialtyRangeText(item) }))));
  }

  /* ---------- Calculator: controls ---------- */

  function fillSelect(select, items, selectedId) {
    select.replaceChildren.apply(select, items.map((item) => {
      const option = h('option', { value: item.id, text: item.label });
      option.defaultSelected = item.id === selectedId;
      option.selected = item.id === selectedId;
      return option;
    }));
  }

  function buildCalculator() {
    const home = CONFIG.home;
    const com = CONFIG.commercial;
    const defaults = CONFIG.defaults;

    fillSelect($('home-size'), home.sizes, defaults.size);
    fillSelect($('home-service'), home.services, defaults.service);
    fillSelect($('home-frequency'), home.frequencies, defaults.frequency);
    fillSelect($('com-space'), com.spaces, com.example.space);
    fillSelect($('com-frequency'), com.frequencies, com.example.frequency);

    $('home-addons').replaceChildren.apply($('home-addons'), home.addons.map((addon) => h('label', { class: 'check-card' },
      h('input', { type: 'checkbox', name: 'addon', value: addon.id }),
      h('span', null,
        h('b', { text: addon.label }),
        h('small', { text: '+' + money(addon.price) })))));

    $('crew-choices').replaceChildren.apply($('crew-choices'), CONFIG.crew.map((member) => {
      const input = h('input', { type: 'radio', name: 'crew', value: member.id });
      input.defaultChecked = member.id === defaults.crew;
      input.checked = member.id === defaults.crew;
      return h('label', { class: 'choice-card' },
        input,
        h('span', { class: 'choice-title', text: member.label }),
        h('span', { class: 'choice-note', text: member.note }));
    }));
  }

  function clampInt(input, min, max) {
    let value = parseInt(input.value, 10);
    if (Number.isNaN(value)) value = min;
    return Math.min(max, Math.max(min, value));
  }

  function readCalc() {
    const form = $('calc-form');
    const propertyType = form.elements.propertyType.value === 'commercial' ? 'commercial' : 'home';
    const chosenAddons = $$('input[name="addon"]:checked', form).map((input) => input.value);
    return {
      propertyType: propertyType,
      size: form.elements.size.value,
      service: form.elements.service.value,
      extraBaths: clampInt($('home-baths'), 0, 6),
      frequency: form.elements.frequency.value,
      addons: chosenAddons,
      sqft: clampInt($('com-sqft'), 500, 15000),
      space: form.elements.space.value,
      comFrequency: form.elements.comFrequency.value,
      restrooms: clampInt($('com-restrooms'), 0, 20),
      floorSqft: clampInt($('com-floor'), 0, 30000),
      carpetSqft: clampInt($('com-carpet'), 0, 30000),
      panes: clampInt($('com-panes'), 0, 500),
      crew: form.elements.crew.value,
    };
  }

  /* ---------- Calculator: the price ---------- */

  function computeQuote(state) {
    const crew = byId(CONFIG.crew, state.crew);
    const lines = [];
    const extras = [];
    const scopeGroups = [];
    let visitPrice = 0;
    let specialtyTotal = 0;
    let hours = 0;
    let monthly = null;
    let kind = '';
    let serviceTitle = '';
    let what = '';
    let frequencyLabel = '';
    let recurring = false;

    if (state.propertyType === 'home') {
      const home = CONFIG.home;
      const size = byId(home.sizes, state.size);
      const service = byId(home.services, state.service);
      const frequency = byId(home.frequencies, state.frequency);
      const base = size.prices[service.id];
      const baths = home.extraBath[service.id] * state.extraBaths;
      const addons = home.addons.filter((addon) => state.addons.indexOf(addon.id) !== -1);
      const addonTotal = addons.reduce((sum, addon) => sum + addon.price, 0);
      const discount = Math.round(base * frequency.discount);

      lines.push({ label: size.label + ' — ' + service.label.toLowerCase(), amount: base });
      if (baths) {
        lines.push({ label: 'Extra bathrooms × ' + state.extraBaths, amount: baths });
        extras.push(state.extraBaths + (state.extraBaths === 1 ? ' extra bathroom' : ' extra bathrooms'));
      }
      addons.forEach((addon) => {
        lines.push({ label: addon.label, amount: addon.price });
        extras.push(addon.label.toLowerCase());
      });
      if (discount) {
        lines.push({
          label: frequency.label + ' discount (' + pct(frequency.discount) + ' off the base clean)',
          amount: -discount,
          discount: true,
        });
      }

      visitPrice = base + baths + addonTotal - discount;
      hours = (size.hours * service.hoursFactor + state.extraBaths * 0.25 +
        addons.reduce((sum, addon) => sum + addon.hours, 0)) * crew.timeFactor;
      recurring = frequency.discount > 0;
      if (frequency.visitsPerMonth > 1) monthly = Math.round(visitPrice * frequency.visitsPerMonth);

      kind = 'Home · ' + size.label + ' · ' + service.label + ' · ' + frequency.label;
      serviceTitle = 'Home cleaning';
      what = size.label + ', ' + service.label.toLowerCase();
      frequencyLabel = frequency.label;

      scopeGroups.push({
        title: service.label + ' includes',
        items: home.scope[service.id].slice(),
      });
      if (addons.length) {
        scopeGroups.push({
          title: 'Add-ons you chose',
          items: addons.map((addon) => addon.label + '.'),
        });
      }
    } else {
      const com = CONFIG.commercial;
      const frequency = byId(com.frequencies, state.comFrequency);
      const space = byId(com.spaces, state.space);
      const raw = Math.round(state.sqft * frequency.perSqft * space.priceFactor);
      const cleaning = Math.max(com.minVisit, raw);
      const restrooms = state.restrooms * com.restroomPrice;

      lines.push({
        label: num(state.sqft) + ' sq ft — ' + space.label.toLowerCase() + ', ' + frequency.label.toLowerCase() +
          (raw < com.minVisit ? ' (minimum visit)' : ''),
        amount: cleaning,
      });
      if (restrooms) {
        lines.push({ label: 'Restrooms × ' + state.restrooms, amount: restrooms });
        extras.push(state.restrooms + (state.restrooms === 1 ? ' restroom' : ' restrooms'));
      }

      visitPrice = cleaning + restrooms;
      hours = (state.sqft / com.sqftPerHour * space.hoursFactor + state.restrooms * 0.2) * crew.timeFactor;
      recurring = frequency.visitsPerMonth > 1;
      if (recurring) monthly = Math.round(visitPrice * frequency.visitsPerMonth);

      const specialtyLines = [];
      com.specialty.forEach((item) => {
        if (!item.field) return;
        const quantity = state[item.field];
        if (!quantity) return;
        const amount = Math.round(quantity * item.price);
        const unit = item.unit === 'pane' ? (quantity === 1 ? ' pane' : ' panes') : ' sq ft';
        specialtyLines.push({ label: item.label + ' (' + num(quantity) + unit + ')', amount: amount });
        extras.push(item.label.toLowerCase() + ', ' + num(quantity) + unit);
      });
      specialtyLines.forEach((line) => lines.push(line));
      specialtyTotal = specialtyLines.reduce((sum, line) => sum + line.amount, 0);

      kind = 'Workplace · ' + num(state.sqft) + ' sq ft ' + space.label.toLowerCase() + ' · ' + frequency.label;
      serviceTitle = 'Workplace cleaning';
      what = num(state.sqft) + ' sq ft ' + space.label.toLowerCase();
      frequencyLabel = frequency.label;

      const visitItems = com.scope.slice();
      if (space.id === 'medical') visitItems.push(com.medicalScope);
      scopeGroups.push({ title: 'Each visit includes', items: visitItems });
      if (specialtyLines.length) {
        scopeGroups.push({
          title: 'One-time specialty work on the first visit',
          items: specialtyLines.map((line) => line.label + '.'),
        });
      }
    }

    const total = visitPrice + specialtyTotal;
    const deposit = Math.round(total * DEPOSIT);
    const balance = total - deposit;
    const totalLabel = specialtyTotal ? 'Total for the first visit' : 'Total per visit';
    const priceText = specialtyTotal
      ? money(total) + ' for the first visit, then ' + money(visitPrice) + ' per visit'
      : money(total) + ' per visit';

    let note = 'The ' + pct(DEPOSIT) + ' deposit holds your date. The ' + pct(1 - DEPOSIT) +
      ' balance is due after the walkthrough.';
    if (specialtyTotal) {
      note = 'Specialty work is a one-time charge included in the first visit total. After the first visit, each visit is ' +
        money(visitPrice) + '. ' + note;
    } else if (recurring) {
      note += ' You can pause, change, or stop recurring service at any time.';
    }

    return {
      propertyType: state.propertyType,
      crew: crew,
      lines: lines,
      total: total,
      deposit: deposit,
      balance: balance,
      totalLabel: totalLabel,
      priceText: priceText,
      hours: roundHours(hours),
      monthly: monthly,
      kind: kind,
      note: note,
      serviceTitle: serviceTitle,
      what: what,
      extras: extras,
      frequencyLabel: frequencyLabel,
      scopeGroups: scopeGroups,
    };
  }

  function fingerprint(q) {
    return [q.propertyType, q.kind, q.total, q.deposit, q.balance].join('|');
  }

  function renderQuote() {
    const form = $('calc-form');
    const state = readCalc();
    quote = computeQuote(state);

    $('calc-home').hidden = state.propertyType !== 'home';
    $('calc-commercial').hidden = state.propertyType !== 'commercial';
    $('com-sqft-out').textContent = num(state.sqft) + ' sq ft';

    $('quote-kind').textContent = quote.kind;
    const lineNodes = quote.lines.map((line) => h('li', { class: line.discount ? 'is-discount' : null },
      h('span', { text: line.label }),
      h('span', { text: signedMoney(line.amount) })));
    lineNodes.push(h('li', { class: 'is-total' },
      h('span', { text: quote.totalLabel }),
      h('span', { text: money(quote.total) })));
    $('quote-lines').replaceChildren.apply($('quote-lines'), lineNodes);

    $('split-bar').setAttribute('aria-label',
      'Payment split: ' + money(quote.deposit) + ' deposit (' + pct(DEPOSIT) + '), ' +
      money(quote.balance) + ' balance (' + pct(1 - DEPOSIT) + ')');
    $('split-deposit').firstElementChild.textContent = pct(DEPOSIT);
    $('split-balance').firstElementChild.textContent = pct(1 - DEPOSIT);

    const totalRow = document.querySelector('.qt-total dt');
    if (totalRow) totalRow.textContent = quote.totalLabel;
    $('quote-total').textContent = money(quote.total);
    $('quote-deposit').textContent = money(quote.deposit);
    $('quote-balance').textContent = money(quote.balance);
    $('quote-time').textContent = 'About ' + fmtHours(quote.hours) + ' with ' + quote.crew.phrase;
    $('quote-monthly-row').hidden = quote.monthly === null;
    $('quote-monthly').textContent = quote.monthly === null ? '—' : 'About ' + money(quote.monthly);
    $('quote-note').textContent = quote.note;

    // The contract always shows the current price.
    setRows($('contract-summary'), [
      ['Service', quote.serviceTitle],
      ['What we clean', quote.what],
      ['Extras', quote.extras.length ? quote.extras.join('; ') : 'None'],
      ['How often', quote.frequencyLabel],
      ['Who cleans', quote.crew.label],
      ['Time on site', 'About ' + fmtHours(quote.hours)],
      ['Price', quote.priceText],
      ['Deposit to book (' + pct(DEPOSIT) + ')', money(quote.deposit)],
      ['Balance after the walkthrough (' + pct(1 - DEPOSIT) + ')', money(quote.balance)],
    ]);
    $('contract-scope').replaceChildren.apply($('contract-scope'), quote.scopeGroups.map((group) => h('div', { class: 'scope-group' },
      h('h3', { text: group.title }),
      h('ul', { class: 'plain-list' }, group.items.map((item) => h('li', { text: item }))))));
    $('term-total').textContent = quote.priceText;
    $('term-deposit').textContent = money(quote.deposit);
    $('term-balance').textContent = money(quote.balance);

    // A signature only covers the price it was given for.
    signed.stale = Boolean(signed.record) && signed.record.fingerprint !== fingerprint(quote);

    renderSlots();
    renderBookingSummary();
    renderContractStatus();
  }

  function initCalculator() {
    const form = $('calc-form');
    form.addEventListener('submit', (event) => event.preventDefault());
    form.addEventListener('input', renderQuote);
    form.addEventListener('change', (event) => {
      const target = event.target;
      if (target.type === 'number') {
        target.value = String(clampInt(target, Number(target.min) || 0, Number(target.max) || 0));
      }
      renderQuote();
    });
    form.addEventListener('reset', () => {
      // Wait for the browser to restore the defaults, then price them.
      setTimeout(renderQuote, 0);
    });
    renderQuote();
  }

  /* ---------- Contract: signature pad ---------- */

  const sig = {
    canvas: null,
    ctx: null,
    drawing: false,
    hasInk: false,
    lastX: 0,
    lastY: 0,
    dpr: 1,
    ink: '#0A2540',
  };

  // Matches the canvas backing store to its on-screen size so the line
  // is sharp on high-density screens. Existing ink is kept and scaled.
  function resizeSig() {
    const canvas = sig.canvas;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return; // view is hidden; resize when it is shown
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const width = Math.round(rect.width * dpr);
    const height = Math.round(rect.height * dpr);
    if (canvas.width === width && canvas.height === height && sig.dpr === dpr) return;

    let snapshot = null;
    if (sig.hasInk) {
      snapshot = document.createElement('canvas');
      snapshot.width = canvas.width;
      snapshot.height = canvas.height;
      snapshot.getContext('2d').drawImage(canvas, 0, 0);
    }
    canvas.width = width;
    canvas.height = height;
    sig.dpr = dpr;
    sig.ctx.lineCap = 'round';
    sig.ctx.lineJoin = 'round';
    sig.ctx.lineWidth = 2.4 * dpr;
    sig.ctx.strokeStyle = sig.ink;
    sig.ctx.fillStyle = sig.ink;
    if (snapshot) sig.ctx.drawImage(snapshot, 0, 0, width, height);
  }

  function sigPoint(event) {
    const rect = sig.canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (sig.canvas.width / rect.width),
      y: (event.clientY - rect.top) * (sig.canvas.height / rect.height),
    };
  }

  function clearSig() {
    if (!sig.canvas) return;
    sig.ctx.clearRect(0, 0, sig.canvas.width, sig.canvas.height);
    sig.hasInk = false;
    sig.drawing = false;
  }

  function signatureDataUrl() {
    if (!sig.canvas || !sig.hasInk) return null;
    const copy = document.createElement('canvas');
    copy.width = sig.canvas.width;
    copy.height = sig.canvas.height;
    const copyCtx = copy.getContext('2d');
    copyCtx.fillStyle = '#ffffff';
    copyCtx.fillRect(0, 0, copy.width, copy.height);
    copyCtx.drawImage(sig.canvas, 0, 0);
    return copy.toDataURL('image/png');
  }

  function initSignaturePad() {
    const canvas = $('sig-canvas');
    if (!canvas || !canvas.getContext) return;
    sig.canvas = canvas;
    sig.ctx = canvas.getContext('2d');
    const brandInk = getComputedStyle(document.documentElement).getPropertyValue('--color-brand-ink').trim();
    if (brandInk) sig.ink = brandInk;
    resizeSig();

    canvas.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      event.preventDefault();
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(event.pointerId); } catch (err) { /* not supported here */ }
      }
      const point = sigPoint(event);
      sig.drawing = true;
      sig.lastX = point.x;
      sig.lastY = point.y;
      sig.ctx.beginPath();
      sig.ctx.arc(point.x, point.y, sig.ctx.lineWidth / 2, 0, Math.PI * 2);
      sig.ctx.fill();
      sig.hasInk = true;
    });

    canvas.addEventListener('pointermove', (event) => {
      if (!sig.drawing) return;
      const coalesced = event.getCoalescedEvents ? event.getCoalescedEvents() : [];
      const samples = coalesced.length ? coalesced : [event];
      samples.forEach((sample) => {
        const point = sigPoint(sample);
        sig.ctx.beginPath();
        sig.ctx.moveTo(sig.lastX, sig.lastY);
        sig.ctx.lineTo(point.x, point.y);
        sig.ctx.stroke();
        sig.lastX = point.x;
        sig.lastY = point.y;
      });
    });

    const stop = () => { sig.drawing = false; };
    canvas.addEventListener('pointerup', stop);
    canvas.addEventListener('pointercancel', stop);
    canvas.addEventListener('lostpointercapture', stop);

    $('sig-clear').addEventListener('click', clearSig);
    if (window.ResizeObserver) new ResizeObserver(resizeSig).observe(canvas);
    window.addEventListener('resize', resizeSig);
  }

  /* ---------- Contract: signing ---------- */

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function renderContractStatus() {
    const status = $('bk-contract-status');
    const record = signed.record;
    const staleNote = $('signed-stale');
    if (staleNote) staleNote.hidden = !signed.stale;

    if (!record) {
      status.className = 'contract-status';
      status.replaceChildren(
        document.createTextNode('Agreement not signed yet. '),
        h('a', { href: '#contract', text: 'Read and sign the agreement' }),
        document.createTextNode('. You can still request a date; we will email you a copy to sign.'));
    } else if (signed.stale) {
      status.className = 'contract-status';
      status.replaceChildren(
        document.createTextNode('Your price changed after you signed. '),
        h('a', { href: '#contract', text: 'Sign the updated agreement' }),
        document.createTextNode(' before you request a date.'));
    } else {
      status.className = 'contract-status is-signed';
      status.textContent = 'Agreement signed by ' + record.name + ' on ' + dateTime(record.at) +
        '. Reference ' + record.ref + '.';
    }
    if (!signed.stale) setError('bk-contract-error', '');
  }

  function signAgreement() {
    const nameInput = $('sign-name');
    const emailInput = $('sign-email');
    const agree = $('sign-agree');
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    let first = null;

    const fail = (input, errorId, message) => {
      setError(errorId, message);
      input.setAttribute('aria-invalid', 'true');
      if (!first) first = input;
    };
    const pass = (input, errorId) => {
      setError(errorId, '');
      input.removeAttribute('aria-invalid');
    };

    if (name.length < 2 || name.indexOf(' ') === -1) {
      fail(nameInput, 'sign-name-error', 'Enter your full legal name, first and last.');
    } else {
      pass(nameInput, 'sign-name-error');
    }
    if (!EMAIL_RE.test(email)) {
      fail(emailInput, 'sign-email-error', 'Enter an email address we can send your copy to.');
    } else {
      pass(emailInput, 'sign-email-error');
    }
    if (!agree.checked) {
      fail(agree, 'sign-agree-error', 'Check the box to agree to the 12 sections.');
    } else {
      pass(agree, 'sign-agree-error');
    }
    if (first) {
      first.focus();
      return;
    }

    const now = new Date();
    const hasDrawing = sig.hasInk;
    signed.record = {
      name: name,
      email: email,
      at: now,
      ref: makeRef('WCC'),
      hasDrawing: hasDrawing,
      sigDataUrl: signatureDataUrl(),
      method: hasDrawing ? 'Typed name and drawn signature' : 'Typed name',
      fingerprint: fingerprint(quote),
      // Frozen at signing time, so the downloaded copy always matches
      // what was signed even if the price changes later.
      snapshot: {
        summary: $('contract-summary').innerHTML,
        terms: $('contract-terms').innerHTML,
      },
    };
    signed.stale = false;

    $('signed-name').textContent = name;
    $('signed-at').textContent = dateTime(now);
    $('signed-ref').textContent = signed.record.ref;
    $('signed-method').textContent = signed.record.method;
    $('sign-form').hidden = true;
    const record = $('signed-record');
    record.hidden = false;
    record.setAttribute('tabindex', '-1');
    record.focus();
    renderContractStatus();
    announce('Agreement signed. Reference ' + signed.record.ref + '.');
  }

  function resetSignature() {
    signed.record = null;
    signed.stale = false;
    clearSig();
    $('sign-agree').checked = false;
    $('signed-record').hidden = true;
    $('sign-form').hidden = false;
    renderContractStatus();
    $('sign-name').focus();
    announce('Signature cleared. You can sign again.');
  }

  function buildSignedHtml(record) {
    const drawing = record.hasDrawing && record.sigDataUrl
      ? '<img class="sig-image" src="' + record.sigDataUrl + '" alt="Drawn signature of ' + esc(record.name) +
        '" width="600" height="180">'
      : '';
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<title>Signed agreement ' + esc(record.ref) + ' — ' + esc(B.name) + '</title>\n' +
      '<style>\n' +
      'body{font-family:Georgia,"Times New Roman",serif;max-width:46rem;margin:2rem auto;padding:0 1.25rem;color:#111;line-height:1.55}\n' +
      'h1{font-size:1.75rem;margin:.25rem 0}\nh2{font-size:1.15rem;margin:1.5rem 0 .5rem}\n' +
      '.eyebrow{font-size:.8rem;letter-spacing:.08em;text-transform:uppercase;color:#555;margin:0}\n' +
      '.summary-list{display:grid;gap:.35rem;margin:0 0 1rem}\n' +
      '.summary-list>div{display:grid;grid-template-columns:14rem 1fr;gap:1rem}\n' +
      'dt{color:#555}dd{margin:0;font-weight:600}\n' +
      '.terms{padding-left:1.25rem}.terms>li{margin-bottom:1rem}.plain-list{padding-left:1.25rem}\n' +
      '.scope-group h3{font-size:.85rem;text-transform:uppercase;letter-spacing:.06em;color:#555;margin:.75rem 0 .25rem}\n' +
      '.signed{border-top:2px solid #111;margin-top:2rem;padding-top:1rem;break-inside:avoid}\n' +
      '.sig-image{display:block;max-width:100%;height:auto;border-bottom:1px solid #999;margin:.5rem 0}\n' +
      '.typed{font-family:"Segoe Script","Brush Script MT","Snell Roundhand",cursive;font-size:2rem;margin:.25rem 0 .75rem;border-bottom:1px solid #999;padding-bottom:.25rem}\n' +
      '.fine{font-size:.8rem;color:#555;margin-top:1.5rem}\n' +
      '@media print{body{margin:0}}\n' +
      '</style>\n</head>\n<body>\n' +
      '<header><p class="eyebrow">' + esc(B.name) + ' · ' + esc(B.hours) + ' · ' + esc(B.phone) + '</p>\n' +
      '<h1>Signed service agreement</h1>\n' +
      '<p>Reference <b>' + esc(record.ref) + '</b> · Signed ' + esc(dateTime(record.at)) + '</p></header>\n' +
      '<section><h2>Your job at a glance</h2><dl class="summary-list">' + record.snapshot.summary + '</dl></section>\n' +
      '<ol class="terms">' + record.snapshot.terms + '</ol>\n' +
      '<section class="signed"><h2>Signature</h2>\n' + drawing +
      '<p class="typed">' + esc(record.name) + '</p>\n' +
      '<dl class="summary-list">' +
      '<div><dt>Signed by</dt><dd>' + esc(record.name) + '</dd></div>' +
      '<div><dt>Email</dt><dd>' + esc(record.email) + '</dd></div>' +
      '<div><dt>Date and time</dt><dd>' + esc(dateTime(record.at)) + '</dd></div>' +
      '<div><dt>Reference</dt><dd>' + esc(record.ref) + '</dd></div>' +
      '<div><dt>Signature</dt><dd>' + esc(record.method) + '</dd></div>' +
      '</dl>\n' +
      '<p class="fine">This copy was saved from the ' + esc(B.name) + ' website on your own device. ' +
      'Questions? Call ' + esc(B.phone) + ' or email ' + esc(B.email) + ' and give your reference.</p>\n' +
      '</section>\n</body>\n</html>\n';
  }

  function initContract() {
    const form = $('sign-form');
    const nameInput = $('sign-name');
    const emailInput = $('sign-email');
    const agree = $('sign-agree');
    const fieldErrors = [
      [nameInput, 'sign-name-error'],
      [emailInput, 'sign-email-error'],
      [agree, 'sign-agree-error'],
    ];

    const staleNote = h('p', {
      class: 'field-error',
      id: 'signed-stale',
      hidden: true,
      text: 'The price has changed since you signed. Sign again to accept the new price.',
    });
    $('signed-record').insertBefore(staleNote, $('signed-record').querySelector('.button-row'));

    nameInput.addEventListener('input', () => {
      $('sig-preview').textContent = nameInput.value.trim() || 'Your name';
    });
    fieldErrors.forEach((pair) => {
      pair[0].addEventListener('input', () => {
        setError(pair[1], '');
        pair[0].removeAttribute('aria-invalid');
      });
      pair[0].addEventListener('change', () => {
        setError(pair[1], '');
        pair[0].removeAttribute('aria-invalid');
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      signAgreement();
    });
    $('signed-download').addEventListener('click', () => {
      if (!signed.record) return;
      downloadFile(B.name.replace(/\s+/g, '-') + '-agreement-' + signed.record.ref + '.html',
        'text/html;charset=utf-8', buildSignedHtml(signed.record));
    });
    $('signed-print').addEventListener('click', () => window.print());
    $('signed-reset').addEventListener('click', resetSignature);
  }

  /* ---------- Booking: calendar ---------- */

  const today = startOfDay(new Date());
  const firstOpen = addDays(today, CONFIG.booking.leadDays);
  const lastOpen = addDays(today, CONFIG.booking.horizonDays);
  let calMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  function closedReason(date, iso) {
    if (date < firstOpen || date > lastOpen) return 'not available yet';
    if (CONFIG.booking.closedWeekdays.indexOf(date.getDay()) !== -1) return 'closed';
    if (CONFIG.booking.bookedDates.indexOf(iso) !== -1) return 'booked';
    return null;
  }

  function renderCalendar() {
    const year = calMonth.getFullYear();
    const month = calMonth.getMonth();
    $('cal-title').textContent = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(calMonth);

    const cells = [];
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let i = 0; i < firstWeekday; i++) {
      cells.push(h('span', { class: 'cal-day is-empty', 'aria-hidden': 'true' }));
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const iso = toISO(date);
      const reason = closedReason(date, iso);
      const picked = iso === booking.date;
      const button = h('button', {
        type: 'button',
        class: picked ? 'cal-day is-picked' : 'cal-day',
        'data-date': iso,
        text: String(day),
        disabled: Boolean(reason),
        'aria-pressed': picked ? 'true' : 'false',
        'aria-label': longDate(date) + (reason ? ', ' + reason : ', open'),
      });
      if (date.getTime() === today.getTime()) button.setAttribute('aria-current', 'date');
      cells.push(button);
    }
    $('cal-grid').replaceChildren.apply($('cal-grid'), cells);

    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastMonth = new Date(lastOpen.getFullYear(), lastOpen.getMonth(), 1);
    $('cal-prev').disabled = calMonth.getTime() <= thisMonth.getTime();
    $('cal-next').disabled = calMonth.getTime() >= lastMonth.getTime();
  }

  function pickDate(iso) {
    booking.date = iso;
    if (booking.slot !== null && slotUnavailable(iso, booking.slot)) booking.slot = null;
    setError('bk-date-error', '');
    renderCalendar();
    renderSlots();
    renderBookingSummary();
    announce('Date chosen: ' + longDate(parseISO(iso)) + '. Now choose a start time.');
  }

  /* ---------- Booking: start times ---------- */

  function slotUnavailable(iso, start) {
    const busy = CONFIG.booking.busySlots[iso] || [];
    if (busy.indexOf(start) !== -1) return 'already booked';
    if (start + quote.hours * 60 > CONFIG.booking.closeMinute) {
      return 'would run past our ' + fmtTime(CONFIG.booking.closeMinute) + ' close';
    }
    return null;
  }

  function renderSlots() {
    const list = $('slot-list');
    const hint = $('slot-hint');
    if (!booking.date) {
      list.replaceChildren();
      hint.textContent = 'Pick a date first to see start times.';
      return;
    }
    if (booking.slot !== null && slotUnavailable(booking.date, booking.slot)) booking.slot = null;

    let open = 0;
    const nodes = CONFIG.booking.slotStarts.map((start) => {
      const reason = slotUnavailable(booking.date, start);
      if (!reason) open++;
      return h('label', { class: reason ? 'slot is-taken' : 'slot', title: reason || '' },
        h('input', {
          type: 'radio',
          name: 'slot',
          value: String(start),
          disabled: Boolean(reason),
          checked: booking.slot === start,
        }),
        h('span', { text: fmtTime(start) }));
    });
    list.replaceChildren.apply(list, nodes);

    const closeText = fmtTime(CONFIG.booking.closeMinute);
    hint.textContent = open
      ? 'Start times for ' + longDate(parseISO(booking.date)) + '. With ' + quote.crew.phrase +
        ', the job takes about ' + fmtHours(quote.hours) +
        '. Crossed-out times are already booked or would run past our ' + closeText + ' close.'
      : 'No start time fits this job in one day with ' + quote.crew.phrase +
        '. Pick a larger crew in the calculator, or call us at ' + B.phone + ' to arrange it.';
  }

  function renderBookingSummary() {
    setRows($('bk-summary'), [
      ['Service', quote.kind],
      ['Date', booking.date ? longDate(parseISO(booking.date)) : 'Not chosen yet'],
      ['Start time', booking.slot === null ? 'Not chosen yet' : fmtTime(booking.slot)],
      ['Who cleans', quote.crew.label],
      ['Time on site', 'About ' + fmtHours(quote.hours)],
      [quote.totalLabel, money(quote.total)],
      ['Deposit to book (' + pct(DEPOSIT) + ')', money(quote.deposit)],
      ['Balance after the walkthrough (' + pct(1 - DEPOSIT) + ')', money(quote.balance)],
    ]);
  }

  /* ---------- Booking: the request ---------- */

  const GA_ZIP_RE = /^3(?:[01]\d{2}|9[89]\d)\d{2}(-\d{4})?$/;
  const BOOKING_FIELDS = [
    ['bk-name', 'bk-name-error'],
    ['bk-email', 'bk-email-error'],
    ['bk-phone', 'bk-phone-error'],
    ['bk-zip', 'bk-zip-error'],
    ['bk-address', 'bk-address-error'],
    ['bk-city', 'bk-city-error'],
  ];

  function agreementLine() {
    return signed.record
      ? 'Signed by ' + signed.record.name + ' on ' + dateTime(signed.record.at) +
        ' (reference ' + signed.record.ref + ')'
      : 'Not signed yet. Please email me a copy to sign.';
  }

  function bookingText(request) {
    return [
      'Cleaning request for ' + B.name,
      'Reference: ' + request.ref,
      '',
      'Name: ' + request.name,
      'Email: ' + request.email,
      'Phone: ' + request.phone,
      'Address: ' + request.address + ', ' + request.city + ', GA ' + request.zip,
      'Access: ' + request.access,
      'Notes: ' + (request.notes || 'None'),
      '',
      'Service: ' + quote.kind,
      'Who cleans: ' + quote.crew.label + ' (about ' + fmtHours(quote.hours) + ' on site)',
      'Date: ' + longDate(parseISO(booking.date)),
      'Start time: ' + fmtTime(booking.slot),
      quote.totalLabel + ': ' + money(quote.total),
      'Deposit to book (' + pct(DEPOSIT) + '): ' + money(quote.deposit),
      'Balance after the walkthrough (' + pct(1 - DEPOSIT) + '): ' + money(quote.balance),
      'Agreement: ' + agreementLine(),
    ].join('\n');
  }

  function submitBooking() {
    const name = $('bk-name');
    const email = $('bk-email');
    const phone = $('bk-phone');
    const zip = $('bk-zip');
    const address = $('bk-address');
    const city = $('bk-city');
    let first = null;

    const fail = (node, errorId, message) => {
      setError(errorId, message);
      if (!node) return;
      node.setAttribute('aria-invalid', 'true');
      if (!first) first = node;
    };
    const pass = (node, errorId) => {
      setError(errorId, '');
      if (node) node.removeAttribute('aria-invalid');
    };

    if (!booking.date) {
      fail($('cal-grid').querySelector('button:not(:disabled)'), 'bk-date-error', 'Choose a date for the cleaning.');
    } else {
      pass(null, 'bk-date-error');
    }
    if (booking.slot === null) {
      fail($('slot-list').querySelector('input:not(:disabled)'), 'bk-slot-error', 'Choose a start time.');
    } else {
      pass(null, 'bk-slot-error');
    }
    if (name.value.trim().length < 2) {
      fail(name, 'bk-name-error', 'Enter your full name.');
    } else {
      pass(name, 'bk-name-error');
    }
    if (!EMAIL_RE.test(email.value.trim())) {
      fail(email, 'bk-email-error', 'Enter an email address we can reply to.');
    } else {
      pass(email, 'bk-email-error');
    }
    if (phone.value.replace(/\D/g, '').length !== 10) {
      fail(phone, 'bk-phone-error', 'Enter a 10-digit phone number, like ' + B.phone + '.');
    } else {
      pass(phone, 'bk-phone-error');
    }
    if (!GA_ZIP_RE.test(zip.value.trim())) {
      fail(zip, 'bk-zip-error', 'Enter a Georgia ZIP code, like 30301 or 30301-1234.');
    } else {
      pass(zip, 'bk-zip-error');
    }
    if (address.value.trim().length < 4) {
      fail(address, 'bk-address-error', 'Enter the street address we will clean.');
    } else {
      pass(address, 'bk-address-error');
    }
    if (city.value.trim().length < 2) {
      fail(city, 'bk-city-error', 'Enter the city.');
    } else {
      pass(city, 'bk-city-error');
    }
    if (signed.stale) {
      const status = $('bk-contract-status');
      status.setAttribute('tabindex', '-1');
      fail(status, 'bk-contract-error', 'The price changed after you signed. Sign the updated agreement before you request a date.');
    } else {
      pass(null, 'bk-contract-error');
    }
    if (first) {
      first.focus();
      return;
    }

    const request = {
      ref: makeRef('WCC'),
      name: name.value.trim(),
      email: email.value.trim(),
      phone: formatPhone(phone.value),
      zip: zip.value.trim(),
      address: address.value.trim(),
      city: city.value.trim(),
      access: $('bk-access').value,
      notes: $('bk-notes').value.trim(),
    };
    booking.request = request;

    $('bk-ref').textContent = request.ref;
    $('bk-ref-2').textContent = request.ref;
    setRows($('bk-confirm-details'), [
      ['Reference', request.ref],
      ['Date', longDate(parseISO(booking.date))],
      ['Start time', fmtTime(booking.slot) + ' (about ' + fmtHours(quote.hours) + ' on site)'],
      ['Service', quote.kind],
      ['Who cleans', quote.crew.label],
      [quote.totalLabel, money(quote.total)],
      ['Deposit to book (' + pct(DEPOSIT) + ')', money(quote.deposit)],
      ['Balance after the walkthrough (' + pct(1 - DEPOSIT) + ')', money(quote.balance)],
      ['Agreement', signed.record ? 'Signed by ' + signed.record.name : 'Not signed yet. We will email it to you.'],
      ['Send to', B.email],
    ]);
    $('bk-mailto').setAttribute('href', 'mailto:' + B.email +
      '?subject=' + encodeURIComponent('Cleaning request ' + request.ref) +
      '&body=' + encodeURIComponent(bookingText(request)));
    $('bk-copy-status').textContent = '';

    const form = $('booking-form');
    $$('.book-step', form).forEach((step) => {
      if (step.id !== 'bk-confirmation') step.hidden = true;
    });
    $('bk-submit').hidden = true;
    const confirmation = $('bk-confirmation');
    confirmation.hidden = false;
    confirmation.focus();
    announce('Request ready. Reference ' + request.ref + '.');
  }

  function newBooking() {
    const form = $('booking-form');
    form.reset();
    booking.date = null;
    booking.slot = null;
    booking.request = null;
    calMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    setError('bk-date-error', '');
    setError('bk-slot-error', '');
    setError('bk-contract-error', '');
    BOOKING_FIELDS.forEach((pair) => {
      setError(pair[1], '');
      $(pair[0]).removeAttribute('aria-invalid');
    });
    $$('.book-step', form).forEach((step) => {
      if (step.id !== 'bk-confirmation') step.hidden = false;
    });
    $('bk-submit').hidden = false;
    $('bk-confirmation').hidden = true;
    $('bk-copy-status').textContent = '';
    renderCalendar();
    renderSlots();
    renderBookingSummary();
    $('cal-prev').focus();
    announce('Started a new request.');
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(() => true, () => legacyCopy(text));
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    const box = h('textarea', { value: text, 'aria-hidden': 'true' });
    box.style.position = 'fixed';
    box.style.opacity = '0';
    document.body.appendChild(box);
    box.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    box.remove();
    return ok;
  }

  function copyBookingDetails() {
    if (!booking.request) return;
    copyText(bookingText(booking.request)).then((ok) => {
      $('bk-copy-status').textContent = ok
        ? 'Details copied. Paste them into an email or a text message.'
        : 'Could not copy automatically. Select the details above and copy them by hand.';
    });
  }

  function icsStamp(date) {
    return String(date.getFullYear()) + pad2(date.getMonth() + 1) + pad2(date.getDate()) + 'T' +
      pad2(date.getHours()) + pad2(date.getMinutes()) + '00';
  }

  function icsUtc(date) {
    return String(date.getUTCFullYear()) + pad2(date.getUTCMonth() + 1) + pad2(date.getUTCDate()) + 'T' +
      pad2(date.getUTCHours()) + pad2(date.getUTCMinutes()) + pad2(date.getUTCSeconds()) + 'Z';
  }

  function icsText(value) {
    return String(value)
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\r?\n/g, '\\n');
  }

  function downloadCalendarFile() {
    if (!booking.request || !booking.date || booking.slot === null) return;
    const request = booking.request;
    const start = parseISO(booking.date);
    start.setHours(Math.floor(booking.slot / 60), booking.slot % 60, 0, 0);
    const end = new Date(start.getTime() + quote.hours * 60 * 60 * 1000);
    const description = [
      'Cleaning request ' + request.ref + '. This is not confirmed until we reply.',
      quote.kind,
      quote.totalLabel + ': ' + money(quote.total) + '. Deposit to book: ' + money(quote.deposit) + '.',
      'Questions? Call ' + B.phone + '.',
    ].join('\n');
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//' + B.name + '//Cleaning request//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      'UID:' + request.ref + '@' + B.email.replace(/^.*@/, ''),
      'DTSTAMP:' + icsUtc(new Date()),
      'DTSTART:' + icsStamp(start),
      'DTEND:' + icsStamp(end),
      'SUMMARY:' + icsText(B.name + ' cleaning (request ' + request.ref + ')'),
      'LOCATION:' + icsText(request.address + ', ' + request.city + ', GA ' + request.zip),
      'DESCRIPTION:' + icsText(description),
      'STATUS:TENTATIVE',
      'END:VEVENT',
      'END:VCALENDAR',
    ];
    downloadFile(B.name.replace(/\s+/g, '-') + '-' + request.ref + '.ics',
      'text/calendar;charset=utf-8', lines.join('\r\n') + '\r\n');
  }

  function onPhoneInput(event) {
    const input = event.target;
    const digitsBefore = (input.value.slice(0, input.selectionStart || 0).match(/\d/g) || []).length;
    input.value = formatPhone(input.value);
    let position = 0;
    let seen = 0;
    while (position < input.value.length && seen < digitsBefore) {
      if (/\d/.test(input.value.charAt(position))) seen++;
      position++;
    }
    try { input.setSelectionRange(position, position); } catch (err) { /* not a text input */ }
  }

  function initBooking() {
    const form = $('booking-form');

    $('cal-prev').addEventListener('click', () => {
      calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1);
      renderCalendar();
    });
    $('cal-next').addEventListener('click', () => {
      calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1);
      renderCalendar();
    });
    $('cal-grid').addEventListener('click', (event) => {
      const button = event.target.closest('button[data-date]');
      if (button && !button.disabled) pickDate(button.getAttribute('data-date'));
    });
    $('slot-list').addEventListener('change', (event) => {
      if (event.target.name !== 'slot') return;
      booking.slot = Number(event.target.value);
      setError('bk-slot-error', '');
      renderBookingSummary();
    });

    $('bk-phone').placeholder = B.phone;
    $('bk-phone').addEventListener('input', onPhoneInput);
    $('bk-zip').addEventListener('input', (event) => {
      event.target.value = event.target.value.replace(/[^\d-]/g, '').slice(0, 10);
    });
    BOOKING_FIELDS.forEach((pair) => {
      $(pair[0]).addEventListener('input', () => {
        setError(pair[1], '');
        $(pair[0]).removeAttribute('aria-invalid');
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      submitBooking();
    });
    $('bk-copy').addEventListener('click', copyBookingDetails);
    $('bk-ics').addEventListener('click', downloadCalendarFile);
    $('bk-new').addEventListener('click', newBooking);

    renderCalendar();
    renderSlots();
    renderBookingSummary();
    renderContractStatus();
  }

  /* ---------- Navigation ---------- */

  function closeNav(returnFocus) {
    const nav = $('primary-nav');
    const toggle = $('nav-toggle');
    if (!nav || !nav.classList.contains('is-open')) return;
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    if (returnFocus) toggle.focus();
  }

  function showView(id, initial) {
    const changed = currentView !== id;
    currentView = id;
    VIEWS.forEach((view) => {
      const node = $(view);
      const active = view === id;
      node.hidden = !active;
      node.classList.toggle('is-active', active);
    });
    $$('.nav-link').forEach((link) => {
      if (link.getAttribute('href') === '#' + id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    document.title = id === 'home' ? baseTitle : VIEW_TITLES[id] + ' | ' + B.name;
    closeNav(false);
    if (changed && (!initial || location.hash)) {
      window.scrollTo(0, 0);
      announce('Showing ' + VIEW_TITLES[id] + '.');
    }
    if (id === 'contract') requestAnimationFrame(resizeSig);
  }

  function route() {
    const id = (location.hash || '#home').slice(1);
    if (VIEWS.indexOf(id) !== -1) showView(id, false);
  }

  function initNav() {
    const toggle = $('nav-toggle');
    const nav = $('primary-nav');

    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeNav(true);
    });
    window.addEventListener('hashchange', route);
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute('href').slice(1);
      if (VIEWS.indexOf(id) === -1) return;
      closeNav(false);
      if (id === currentView) {
        event.preventDefault();
        window.scrollTo(0, 0);
      }
    });
    const wide = window.matchMedia('(min-width: 60rem)');
    if (wide.addEventListener) wide.addEventListener('change', () => closeNav(false));
  }

  /* ---------- Start ---------- */

  function init() {
    bindConfig();
    renderRates();
    buildCalculator();
    initSignaturePad();
    initContract();
    initCalculator();
    initBooking();
    initNav();
    const initialId = (location.hash || '#home').slice(1);
    showView(VIEWS.indexOf(initialId) !== -1 ? initialId : 'home', true);
  }

  init();
})();
