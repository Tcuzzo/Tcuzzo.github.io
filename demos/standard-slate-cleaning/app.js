/* Standard & Slate Cleaning Co. | site interactions
   Vanilla ES6, no dependencies. Estimator, booking calendar, and plain-English agreement signing. */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------------------
     Published rates (Georgia, 2025/2026)
     ------------------------------------------------------------------ */
  var STANDARD = {
    '1br1ba': { label: '1BR / 1BA', solo: 130, crew: 150 },
    '2br2ba': { label: '2BR / 2BA', solo: 165, crew: 190 },
    '3br2ba': { label: '3BR / 2BA', solo: 205, crew: 235 },
    '4br3ba': { label: '4+BR / 3BA', solo: 275, crew: 310 }
  };
  var DEEP = {
    '1br1ba': { band: 'Up to 1,500 sq ft', price: 260 },
    '2br2ba': { band: '1,500-2,500 sq ft', price: 365 },
    '3br2ba': { band: '2,500-4,000 sq ft', price: 540 },
    '4br3ba': { band: '2,500-4,000 sq ft', price: 540 }
  };
  var MOVE = {
    '1br1ba': { band: '1-2BR', price: 285 },
    '2br2ba': { band: '1-2BR', price: 285 },
    '3br2ba': { band: '3BR', price: 495 },
    '4br3ba': { band: '4+BR', price: 695 }
  };
  var COMMERCIAL = {
    office: { label: 'Standard Office', solo: 0.09, crew: 0.13 },
    retail: { label: 'Retail / Showroom', crew: 0.14 },
    medical: { label: 'Medical / Dental Suite', crew: 0.21 },
    construction: { label: 'Post-Construction / Turnover', crew: 0.28 }
  };
  var ADDONS = {
    oven: { label: 'Inside Oven', price: 35 },
    fridge: { label: 'Inside Fridge', price: 35 },
    windows: { label: 'Interior Windows', price: 55 },
    pet: { label: 'Pet Hair Detail', price: 30 }
  };
  var RES_FREQUENCY = {
    'one-time': { label: 'One-Time', discount: 0 },
    biweekly: { label: 'Bi-Weekly', discount: 0.10 },
    weekly: { label: 'Weekly', discount: 0.15 }
  };
  var COMM_FREQUENCY = {
    'one-time': { label: 'One-Time', visits: 1 },
    weekly: { label: 'Weekly', visits: 4 },
    '3x': { label: '3x / Week', visits: 12 },
    '5x': { label: '5x / Week', visits: 20 }
  };
  var MIN_COMMERCIAL = 175;
  var CREW_LABEL = { solo: 'Solo Specialist', crew: 'Multi-Cleaner Crew (2-3 Pros)' };
  var CREW_HELP = {
    solo: 'Solo Specialist: best for 1-2BR homes, apartments, and offices up to 4,500 sq ft. Lower rate, and the same trusted specialist every visit.',
    crew: 'Multi-Cleaner Crew (2-3 pros): best for 3-5BR homes, deep cleans, move-out turnovers, and commercial suites up to 20,000+ sq ft. Faster turnaround with guaranteed backup coverage.'
  };
  var FREQ_HELP = 'Recurring discounts apply to Standard maintenance cleans.';

  var CHECKLIST = {
    standard: [
      'Kitchen: counters, sink, stovetop, appliance exteriors, and cabinet fronts wiped',
      'Bathrooms: toilets, tubs, showers, sinks, and mirrors cleaned and sanitized',
      'Floors: vacuumed and mopped in every room',
      'Dusting: ledges, sills, shelves, and reachable surfaces',
      'Finishing touches: beds made, trash removed, and the room-by-room checklist signed off'
    ],
    deep: [
      'Everything in the Standard checklist, then the detail work below',
      'Baseboards, door frames, and cabinet fronts hand-wiped',
      'Tile, grout, and shower glass scrubbed and polished',
      'Light fixtures, vents, and window sills detailed',
      'Floors vacuumed and mopped, including under movable furniture'
    ],
    move: [
      'Everything in the Deep Clean checklist',
      'Inside all cabinets, drawers, closets, and shelving',
      'Inside oven and inside refrigerator available as add-ons',
      'Fixtures, switches, and hardware wiped throughout',
      'Floors finished and the property left empty-ready for the next occupant'
    ],
    office: [
      'Workstations, desks, and conference rooms wiped and reset',
      'Glass partitions, entry doors, and interior windows cleaned',
      'Restrooms cleaned and sanitized, breakroom and kitchen surfaces wiped',
      'Floors vacuumed and mopped, trash and recycling removed',
      'Lobby and reception finished last so the space is ready to open'
    ],
    retail: [
      'Sales floor, shelving, and display surfaces wiped',
      'Entry glass, display glass, and mirrors cleaned',
      'Fitting rooms and checkout counters sanitized',
      'Restrooms cleaned and sanitized',
      'Floors vacuumed and mopped, trash removed'
    ],
    medical: [
      'Exam rooms, waiting area, and reception cleaned',
      'Non-clinical surfaces, counters, and fixtures sanitized',
      'Restrooms cleaned and sanitized',
      'Glass, doors, and high-touch points wiped',
      'Floors vacuumed and mopped, trash removed'
    ],
    construction: [
      'Fine dust removed from surfaces, ledges, and fixtures',
      'Glass, frames, and tracks cleaned inside and out',
      'Cabinets, drawers, and closets wiped inside',
      'Fixtures, switches, and hardware detailed',
      'Floors vacuumed and mopped for a move-in ready turnover'
    ]
  };

  /* ------------------------------------------------------------------
     State + helpers
     ------------------------------------------------------------------ */
  var state = {
    propertyType: 'residential',
    crewMode: 'solo',
    tier: 'standard',
    homeSize: '2br2ba',
    frequency: 'one-time',
    addons: [],
    facility: 'office',
    sqft: 2500,
    commFrequency: 'one-time',
    date: null,
    window: '8:00 AM - 9:00 AM',
    client: { name: '', email: '', phone: '', address: '', notes: '' },
    contractId: '',
    signed: false
  };

  var usd0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 });
  var usd2 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var num = new Intl.NumberFormat('en-US');
  var longDate = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  var monthTitle = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });

  function money(cents) {
    return (cents % 100 === 0 ? usd0 : usd2).format(cents / 100);
  }
  function toCents(dollars) { return Math.round(dollars * 100); }
  function setText(el, text) { if (el) el.textContent = text; }
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function toIso(date) {
    var m = String(date.getMonth() + 1).padStart(2, '0');
    var d = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + m + '-' + d;
  }
  function fromIso(iso) {
    var parts = iso.split('-');
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12, 0, 0);
  }
  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function scrollToEl(el) {
    if (!el) return;
    el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  }
  function makeContractId() {
    var n = 0;
    try {
      var buf = new Uint16Array(1);
      window.crypto.getRandomValues(buf);
      n = buf[0] % 10000;
    } catch (err) {
      n = Math.floor(Math.random() * 10000);
    }
    return 'SS-' + new Date().getFullYear() + '-' + String(n).padStart(4, '0');
  }

  /* ------------------------------------------------------------------
     Quote engine
     ------------------------------------------------------------------ */
  function computeQuote() {
    var lines = [];
    var notes = [];
    var totalCents = 0;
    var service = '';
    var totalLabel = 'Estimated Total';
    var perVisit = null;

    if (state.propertyType === 'residential') {
      if (state.tier === 'standard') {
        var size = STANDARD[state.homeSize];
        var base = state.crewMode === 'solo' ? size.solo : size.crew;
        service = 'Standard Maintenance · ' + size.label;
        lines.push({ label: 'Standard Maintenance · ' + size.label + ' (' + (state.crewMode === 'solo' ? 'Solo' : 'Crew') + ')', cents: toCents(base) });
        totalCents += toCents(base);

        var freq = RES_FREQUENCY[state.frequency];
        if (freq.discount > 0) {
          var off = Math.round(totalCents * freq.discount);
          lines.push({ label: freq.label + ' recurring discount (' + Math.round(freq.discount * 100) + '% off)', cents: -off });
          totalCents -= off;
          service += ' · ' + freq.label;
        }
      } else if (state.tier === 'deep') {
        var deep = DEEP[state.homeSize];
        service = 'Deep Clean · ' + deep.band;
        lines.push({ label: 'Deep Clean · ' + deep.band + ' (Crew)', cents: toCents(deep.price) });
        totalCents += toCents(deep.price);
        if (state.homeSize === '4br3ba') notes.push('Homes over 4,000 sq ft are quoted at the walkthrough.');
      } else {
        var move = MOVE[state.homeSize];
        service = 'Move-In / Move-Out · ' + move.band;
        lines.push({ label: 'Move-In / Move-Out · ' + move.band + ' (Crew)', cents: toCents(move.price) });
        totalCents += toCents(move.price);
      }

      state.addons.forEach(function (key) {
        var addon = ADDONS[key];
        if (addon) {
          lines.push({ label: 'Add-on: ' + addon.label, cents: toCents(addon.price) });
          totalCents += toCents(addon.price);
        }
      });
      notes.push('Georgia residential cleaning is exempt from state sales tax.');
    } else {
      var facility = COMMERCIAL[state.facility];
      var rate = state.crewMode === 'solo' ? facility.solo : facility.crew;
      var sqft = state.sqft;
      var visitCents = Math.round(sqft * rate * 100);
      service = facility.label + ' · ' + num.format(sqft) + ' sq ft';
      lines.push({ label: facility.label + ' · ' + num.format(sqft) + ' sq ft × $' + rate.toFixed(2), cents: visitCents });

      if (visitCents < toCents(MIN_COMMERCIAL)) {
        var diff = toCents(MIN_COMMERCIAL) - visitCents;
        lines.push({ label: 'Minimum commercial visit ($' + MIN_COMMERCIAL + ')', cents: diff });
        visitCents += diff;
      }
      totalCents = visitCents;
      totalLabel = 'Estimated Total (per visit)';

      var cf = COMM_FREQUENCY[state.commFrequency];
      if (cf.visits > 1) {
        perVisit = { label: cf.label + ' · ' + cf.visits + ' visits per 4-week month', cents: visitCents * cf.visits };
        service += ' · ' + cf.label;
      }
      notes.push('Commercial visits are billed per visit at the same rate.');
    }

    var depositCents = Math.round(totalCents * 0.6);
    var balanceCents = totalCents - depositCents;
    return {
      lines: lines,
      notes: notes,
      service: service,
      crew: CREW_LABEL[state.crewMode],
      totalLabel: totalLabel,
      totalCents: totalCents,
      depositCents: depositCents,
      balanceCents: balanceCents,
      perVisit: perVisit
    };
  }

  /* ------------------------------------------------------------------
     Estimator form
     ------------------------------------------------------------------ */
  var quoteForm = $('#quote-form');
  var quote = null;

  function checkedValue(name) {
    var el = quoteForm ? quoteForm.querySelector('input[name="' + name + '"]:checked') : null;
    return el ? el.value : null;
  }
  function setRadio(name, value, disabled) {
    if (!quoteForm) return;
    $$('input[name="' + name + '"]', quoteForm).forEach(function (input) {
      if (input.value === value) input.checked = true;
      if (disabled !== undefined) input.disabled = disabled;
    });
  }

  function readForm() {
    if (!quoteForm) return;
    state.propertyType = checkedValue('propertyType') || state.propertyType;
    state.crewMode = checkedValue('crewMode') || state.crewMode;
    state.tier = checkedValue('tier') || state.tier;
    state.homeSize = checkedValue('homeSize') || state.homeSize;
    state.frequency = checkedValue('frequency') || state.frequency;
    state.facility = checkedValue('facility') || state.facility;
    state.commFrequency = checkedValue('commFrequency') || state.commFrequency;
    var sqftInput = $('#sqft');
    if (sqftInput) state.sqft = Number(sqftInput.value) || state.sqft;
    state.addons = $$('input[name="addon"]:checked', quoteForm).map(function (input) { return input.value; });
  }

  function applyLocks() {
    var resControls = $('#res-controls');
    var commControls = $('#comm-controls');
    var isRes = state.propertyType === 'residential';
    if (resControls) resControls.hidden = !isRes;
    if (commControls) commControls.hidden = isRes;

    // Crew mode rules
    var lockCrew = false;
    var crewNote = '';
    if (isRes && state.tier !== 'standard') {
      lockCrew = true;
      crewNote = 'Deep cleans and move-in / move-out turnovers always run as a 2-3 pro crew so the job finishes in one day. The rate shown is the crew rate.';
    } else if (!isRes && state.facility !== 'office') {
      lockCrew = true;
      crewNote = 'Retail, medical, and post-construction sites are cleaned by a Multi-Cleaner Crew (2-3 pros).';
    } else if (!isRes && state.sqft > 4500) {
      lockCrew = true;
      crewNote = 'Solo Specialist visits top out at 4,500 sq ft, so this visit is priced as a Multi-Cleaner Crew.';
    }
    if (lockCrew && state.crewMode !== 'crew') state.crewMode = 'crew';
    setRadio('crewMode', state.crewMode, lockCrew ? undefined : false);
    if (lockCrew) {
      $$('input[name="crewMode"]', quoteForm).forEach(function (input) { input.disabled = input.value === 'solo'; });
    }
    setText($('#crew-help'), crewNote || CREW_HELP[state.crewMode]);

    // Residential frequency rules
    var lockFreq = isRes && state.tier !== 'standard';
    if (lockFreq && state.frequency !== 'one-time') state.frequency = 'one-time';
    setRadio('frequency', state.frequency);
    $$('input[name="frequency"]', quoteForm).forEach(function (input) {
      input.disabled = lockFreq && input.value !== 'one-time';
    });
    setText($('#freq-help'), lockFreq ? 'Deep cleans and move-in / move-out are one-time visits.' : FREQ_HELP);

    setText($('#sqft-out'), num.format(state.sqft) + ' sq ft');

    // After-hours window is a commercial option
    var afterHours = $('#window-afterhours');
    if (afterHours) {
      afterHours.hidden = isRes;
      if (isRes && state.window.indexOf('After-Hours') === 0) {
        state.window = '8:00 AM - 9:00 AM';
        var firstWindow = $('input[name="window"]');
        if (firstWindow) firstWindow.checked = true;
      }
    }
  }

  function renderQuote() {
    quote = computeQuote();
    setText($('#q-service'), quote.service);
    setText($('#q-total-label'), quote.totalLabel);
    setText($('#q-total'), money(quote.totalCents));
    setText($('#q-deposit'), money(quote.depositCents));
    setText($('#q-balance'), money(quote.balanceCents));

    var list = $('#q-lines');
    if (list) {
      list.textContent = '';
      quote.lines.concat(quote.perVisit ? [quote.perVisit] : []).forEach(function (line) {
        var li = document.createElement('li');
        var label = document.createElement('span');
        var amount = document.createElement('span');
        label.textContent = line.label;
        amount.className = 'mono';
        amount.textContent = (line.cents < 0 ? '-' : '') + money(Math.abs(line.cents)) + (quote.perVisit === line ? ' / month' : '');
        li.appendChild(label);
        li.appendChild(amount);
        list.appendChild(li);
      });
    }
    setText($('#q-note'), quote.notes.join(' '));
  }

  /* ------------------------------------------------------------------
     Shared rendering: booking summary + agreement summary
     ------------------------------------------------------------------ */
  function dateLabel() {
    return state.date ? longDate.format(fromIso(state.date)) : '';
  }

  function renderSummary() {
    if (!quote) quote = computeQuote();
    setText($('#s-service'), quote.service);
    setText($('#s-crew'), quote.crew);
    setText($('#s-date'), dateLabel() || 'Select a date');
    setText($('#s-window'), state.window);
    setText($('#s-client'), state.client.name || 'Add your name');
    setText($('#s-address'), state.client.address || 'Add the property address');
    setText($('#s-total'), money(quote.totalCents));
    setText($('#s-deposit'), money(quote.depositCents));
    setText($('#s-balance'), money(quote.balanceCents));
  }

  function renderContract() {
    if (!quote) quote = computeQuote();
    setText($('#c-id'), state.contractId);
    setText($('#c-name'), state.client.name || 'Add your name in Booking');
    setText($('#c-property'), state.client.address || 'Add the property address');
    setText($('#c-date'), dateLabel() ? dateLabel() + ' · ' + state.window : 'Select a date in Booking');
    setText($('#c-crew'), quote.crew);
    setText($('#c-service'), quote.service);
    setText($('#c-total'), money(quote.totalCents) + (state.propertyType === 'commercial' ? ' per visit' : ''));
    setText($('#c-deposit'), money(quote.depositCents));
    setText($('#c-balance'), money(quote.balanceCents));

    var list = $('#c-checklist');
    if (list) {
      var key = state.propertyType === 'residential' ? state.tier : state.facility;
      var items = CHECKLIST[key] || CHECKLIST.standard;
      list.textContent = '';
      items.forEach(function (text) {
        var li = document.createElement('li');
        li.textContent = text;
        list.appendChild(li);
      });
    }
  }

  function renderAll() {
    renderQuote();
    renderSummary();
    if (!state.signed) renderContract();
  }

  /* ------------------------------------------------------------------
     Calendar
     ------------------------------------------------------------------ */
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  var view = new Date(today.getFullYear(), today.getMonth(), 1);
  var calGrid = $('#cal-grid');

  function renderCalendar() {
    if (!calGrid) return;
    var year = view.getFullYear();
    var month = view.getMonth();
    setText($('#cal-title'), monthTitle.format(view));

    var prev = $('#cal-prev');
    if (prev) prev.disabled = view.getFullYear() === today.getFullYear() && view.getMonth() === today.getMonth();

    var firstDow = new Date(year, month, 1).getDay();
    var daysInMonth = new Date(year, month + 1, 0).getDate();
    var frag = document.createDocumentFragment();
    var cells = 42;

    for (var i = 0; i < cells; i++) {
      var dayNum = i - firstDow + 1;
      if (dayNum < 1 || dayNum > daysInMonth) {
        var empty = document.createElement('span');
        empty.className = 'cal__empty';
        empty.setAttribute('aria-hidden', 'true');
        frag.appendChild(empty);
        continue;
      }
      var date = new Date(year, month, dayNum, 12, 0, 0);
      var iso = toIso(date);
      var isPast = date < today;
      var isSunday = date.getDay() === 0;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cal__day' + (iso === toIso(today) ? ' cal__day--today' : '');
      btn.dataset.date = iso;
      btn.textContent = String(dayNum);
      btn.disabled = isPast || isSunday;
      btn.setAttribute('aria-pressed', state.date === iso ? 'true' : 'false');
      btn.setAttribute('aria-label', longDate.format(date) + (isSunday ? ' (closed)' : isPast ? ' (past)' : ''));
      frag.appendChild(btn);
    }
    calGrid.textContent = '';
    calGrid.appendChild(frag);
  }

  function selectDate(iso) {
    state.date = iso;
    $$('.cal__day', calGrid).forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.dataset.date === iso ? 'true' : 'false');
    });
    var error = $('#booking-error');
    if (error && !error.hidden) { error.hidden = true; }
    renderSummary();
    if (!state.signed) renderContract();
  }

  /* ------------------------------------------------------------------
     Booking form
     ------------------------------------------------------------------ */
  var bookingForm = $('#booking-form');
  var fieldMap = { name: '#b-name', email: '#b-email', phone: '#b-phone', address: '#b-address', notes: '#b-notes' };

  function readBooking() {
    Object.keys(fieldMap).forEach(function (key) {
      var el = $(fieldMap[key]);
      if (el) state.client[key] = el.value.trim();
    });
    var win = bookingForm ? bookingForm.querySelector('input[name="window"]:checked') : null;
    if (win) state.window = win.value;
  }

  function showError(el, message) {
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
  }
  function clearError(el) {
    if (!el) return;
    el.textContent = '';
    el.hidden = true;
  }
  function markInvalid(input, invalid) {
    if (!input) return;
    if (invalid) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  function validateBooking(requireContact) {
    readBooking();
    var missing = [];
    var firstBad = null;
    if (!state.date) missing.push('a date on the calendar');
    if (requireContact) {
      if (!state.client.name) { missing.push('your full name'); firstBad = firstBad || $(fieldMap.name); }
      if (!state.client.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.client.email)) { missing.push('a valid email'); firstBad = firstBad || $(fieldMap.email); }
      if (!state.client.phone || state.client.phone.replace(/\D/g, '').length < 10) { missing.push('a 10-digit phone number'); firstBad = firstBad || $(fieldMap.phone); }
      if (!state.client.address) { missing.push('the property address'); firstBad = firstBad || $(fieldMap.address); }
    }
    [fieldMap.name, fieldMap.email, fieldMap.phone, fieldMap.address].forEach(function (sel) {
      markInvalid($(sel), false);
    });
    if (firstBad) markInvalid(firstBad, true);
    return { missing: missing, firstBad: firstBad };
  }

  /* ------------------------------------------------------------------
     Signature pad
     ------------------------------------------------------------------ */
  var pad = { canvas: null, ctx: null, strokes: [], current: null, ink: 0 };
  var INK = '#0F1E2E';

  function redrawPad() {
    if (!pad.canvas || !pad.ctx) return;
    var ctx = pad.ctx;
    var rect = pad.canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width || pad.canvas.width, rect.height || pad.canvas.height);
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    pad.strokes.forEach(function (stroke) {
      if (stroke.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      for (var i = 1; i < stroke.length - 1; i++) {
        var midX = (stroke[i].x + stroke[i + 1].x) / 2;
        var midY = (stroke[i].y + stroke[i + 1].y) / 2;
        ctx.quadraticCurveTo(stroke[i].x, stroke[i].y, midX, midY);
      }
      var last = stroke[stroke.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
    });
  }

  function resizePad() {
    if (!pad.canvas) return;
    var rect = pad.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 3);
    pad.canvas.width = Math.round(rect.width * dpr);
    pad.canvas.height = Math.round(rect.height * dpr);
    pad.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redrawPad();
  }

  function padPoint(evt) {
    var rect = pad.canvas.getBoundingClientRect();
    return { x: evt.clientX - rect.left, y: evt.clientY - rect.top };
  }

  function initPad() {
    pad.canvas = $('#sig-canvas');
    if (!pad.canvas || !pad.canvas.getContext) return;
    pad.ctx = pad.canvas.getContext('2d');
    var hint = $('#sig-hint');

    pad.canvas.addEventListener('pointerdown', function (evt) {
      if (evt.button !== undefined && evt.button !== 0 && evt.pointerType === 'mouse') return;
      evt.preventDefault();
      try { pad.canvas.setPointerCapture(evt.pointerId); } catch (err) { /* capture is optional */ }
      pad.current = [padPoint(evt)];
      pad.strokes.push(pad.current);
      if (hint) hint.classList.add('is-hidden');
    });
    pad.canvas.addEventListener('pointermove', function (evt) {
      if (!pad.current) return;
      evt.preventDefault();
      var p = padPoint(evt);
      var prev = pad.current[pad.current.length - 1];
      pad.ink += Math.abs(p.x - prev.x) + Math.abs(p.y - prev.y);
      pad.current.push(p);
      redrawPad();
    });
    var end = function () { pad.current = null; };
    pad.canvas.addEventListener('pointerup', end);
    pad.canvas.addEventListener('pointercancel', end);
    pad.canvas.addEventListener('pointerleave', end);

    var clearBtn = $('#sig-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        pad.strokes = [];
        pad.ink = 0;
        redrawPad();
        if (hint) hint.classList.remove('is-hidden');
        clearError($('#contract-error'));
      });
    }

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resizePad, 120);
    });
    resizePad();
  }

  function sigMode() {
    var checked = $('input[name="sigMode"]:checked');
    return checked ? checked.value : 'draw';
  }

  function typedSignatureImage(text) {
    var canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 400;
    var ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = INK;
    ctx.textBaseline = 'middle';
    var size = 150;
    var family = 'italic 500 ' + size + 'px "DM Sans", "Helvetica Neue", Arial, sans-serif';
    ctx.font = family;
    while (size > 60 && ctx.measureText(text).width > canvas.width - 80) {
      size -= 6;
      ctx.font = 'italic 500 ' + size + 'px "DM Sans", "Helvetica Neue", Arial, sans-serif';
    }
    ctx.fillText(text, 40, canvas.height / 2);
    return canvas.toDataURL('image/png');
  }

  function currentSignature() {
    if (sigMode() === 'type') {
      var typed = $('#sig-typed');
      var text = typed ? typed.value.trim() : '';
      return text ? { dataUrl: typedSignatureImage(text), typed: text } : null;
    }
    if (pad.strokes.length && pad.ink > 40) {
      return { dataUrl: pad.canvas.toDataURL('image/png'), typed: null };
    }
    return null;
  }

  /* ------------------------------------------------------------------
     Signing + receipt
     ------------------------------------------------------------------ */
  var lastReceipt = null;

  function buildReceiptHtml(data) {
    var rows = [
      ['Contract ID', data.contractId],
      ['Signed', data.signedAt],
      ['Client', data.name],
      ['Email', data.email || 'Not provided'],
      ['Phone', data.phone || 'Not provided'],
      ['Property', data.address || 'To be confirmed by phone'],
      ['Date & arrival window', data.date + ' · ' + data.window],
      ['Service', data.service],
      ['Cleaned by', data.crew],
      ['Estimated total', data.total],
      ['60% deposit to reserve date', data.deposit],
      ['40% balance after walkthrough approval', data.balance]
    ].map(function (row) {
      return '<tr><th>' + escapeHtml(row[0]) + '</th><td>' + escapeHtml(row[1]) + '</td></tr>';
    }).join('');

    return '<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<title>Signed Agreement ' + escapeHtml(data.contractId) + ' | Standard &amp; Slate Cleaning Co.</title>' +
      '<style>' +
      'body{margin:0;padding:32px;font-family:"Helvetica Neue",Arial,sans-serif;color:#0F1E2E;line-height:1.6;background:#FFFFFF}' +
      '.sheet{max-width:760px;margin:0 auto}' +
      'h1{font-size:26px;letter-spacing:-0.02em;margin:0 0 4px}' +
      'h2{font-size:15px;letter-spacing:0.12em;text-transform:uppercase;color:#0D6E6E;margin:32px 0 12px}' +
      '.sub{color:#3B4C5E;margin:0 0 24px}' +
      '.rule{height:2px;background:#B08D57;width:48px;margin:16px 0 24px}' +
      'table{width:100%;border-collapse:collapse;font-size:15px}' +
      'th,td{text-align:left;padding:10px 0;border-bottom:1px solid rgba(15,30,46,0.12);vertical-align:top}' +
      'th{width:42%;font-weight:600;color:#3B4C5E}' +
      '.sig{border:1px solid rgba(15,30,46,0.24);border-radius:4px;padding:12px;max-width:420px}' +
      '.sig img{display:block;width:100%;height:auto}' +
      'ol{padding-left:20px}li{margin:0 0 10px}' +
      '.note{font-size:13px;color:#3B4C5E;margin-top:28px;border-top:1px solid rgba(15,30,46,0.12);padding-top:16px}' +
      '</style></head><body><div class="sheet">' +
      '<h1>Standard &amp; Slate Cleaning Co.</h1>' +
      '<p class="sub">Signed plain-English service agreement · Veteran-owned, Georgia</p>' +
      '<div class="rule"></div>' +
      '<h2>Agreement summary</h2><table>' + rows + '</table>' +
      '<h2>Signature</h2><div class="sig"><img src="' + data.signature + '" alt="Client signature"></div>' +
      '<h2>Your five commitments</h2><ol>' +
      '<li>What We Clean: the checklist for your service, room by room. Anything outside the list is quoted in writing first.</li>' +
      '<li>Simple 60/40 Payment: a 60% deposit reserves your date. The 40% balance is due only after the final walkthrough approval.</li>' +
      '<li>Easy 24-Hour Reschedule: move your date once with 24 hours notice at no charge. Cancel 48 hours or more ahead for a full deposit refund.</li>' +
      '<li>24-Hour Spotless Guarantee: tell us within 24 hours of the walkthrough and we return to fix it at no charge.</li>' +
      '<li>Insured, Bonded &amp; Respectful Access: keys and codes stay private, and no charge is added without your written approval.</li>' +
      '</ol>' +
      '<p class="note">Questions? Call (404) 555-0194 (client phone placeholder, swap before launch). ' +
      'Thank you for trusting Standard &amp; Slate Cleaning Co.</p>' +
      '</div></body></html>';
  }

  function signAgreement() {
    var error = $('#contract-error');
    clearError(error);

    var result = validateBooking(false);
    if (result.missing.length) {
      showError(error, 'Before signing, please add ' + result.missing.join(' and ') + ' in the Booking section above.');
      var bookingSection = $('#booking');
      if (!state.date) {
        scrollToEl(bookingSection);
        var firstDay = calGrid ? calGrid.querySelector('.cal__day:not(:disabled)') : null;
        if (firstDay) firstDay.focus({ preventScroll: true });
      } else if (result.firstBad) {
        scrollToEl(result.firstBad);
        result.firstBad.focus({ preventScroll: true });
      }
      return;
    }

    var signature = currentSignature();
    if (!signature) {
      showError(error, sigMode() === 'type' ? 'Please type your full name as your signature.' : 'Please draw your signature in the box above.');
      var focusEl = sigMode() === 'type' ? $('#sig-typed') : $('#sig-canvas');
      if (focusEl) focusEl.focus();
      return;
    }

    var agree = $('#agree-check');
    if (!agree || !agree.checked) {
      showError(error, 'Please check the box confirming you have read the agreement and the 60% deposit terms.');
      if (agree) agree.focus();
      return;
    }

    quote = computeQuote();
    var now = new Date();
    var signedAt = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) + ' at ' +
      now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

    lastReceipt = {
      contractId: state.contractId,
      signedAt: signedAt,
      name: state.client.name,
      email: state.client.email,
      phone: state.client.phone,
      address: state.client.address,
      date: dateLabel(),
      window: state.window,
      service: quote.service,
      crew: quote.crew,
      total: money(quote.totalCents) + (state.propertyType === 'commercial' ? ' per visit' : ''),
      deposit: money(quote.depositCents),
      balance: money(quote.balanceCents),
      signature: signature.dataUrl
    };

    setText($('#r-id'), lastReceipt.contractId);
    setText($('#r-time'), lastReceipt.signedAt);
    setText($('#r-name'), lastReceipt.name);
    setText($('#r-address'), lastReceipt.address || 'To be confirmed by phone');
    setText($('#r-date'), lastReceipt.date + ' · ' + lastReceipt.window);
    setText($('#r-service'), lastReceipt.service + ' · ' + lastReceipt.crew);
    setText($('#r-total'), lastReceipt.total);
    setText($('#r-deposit'), lastReceipt.deposit);
    setText($('#r-balance'), lastReceipt.balance);
    var sigImg = $('#r-sig');
    if (sigImg) sigImg.src = lastReceipt.signature;

    state.signed = true;
    var form = $('#contract-form');
    if (form) form.hidden = true;
    var receipt = $('#receipt');
    if (receipt) {
      receipt.hidden = false;
      scrollToEl(receipt);
      var title = $('.receipt__title', receipt);
      if (title) {
        title.setAttribute('tabindex', '-1');
        title.focus({ preventScroll: true });
      }
    }
  }

  function downloadReceipt() {
    if (!lastReceipt) return;
    var html = buildReceiptHtml(lastReceipt);
    var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'Standard-Slate-Agreement-' + lastReceipt.contractId + '.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  /* ------------------------------------------------------------------
     Mobile drawer
     ------------------------------------------------------------------ */
  function initDrawer() {
    var toggle = $('#nav-toggle');
    var drawer = $('#drawer');
    if (!toggle || !drawer) return;

    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      drawer.hidden = !open;
    };
    toggle.addEventListener('click', function () {
      setOpen(drawer.hidden);
    });
    $$('a', drawer).forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false); });
    });
    document.addEventListener('keydown', function (evt) {
      if (evt.key === 'Escape' && !drawer.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1040 && !drawer.hidden) setOpen(false);
    });
  }

  /* ------------------------------------------------------------------
     Wire up
     ------------------------------------------------------------------ */
  function init() {
    state.contractId = makeContractId();

    if (quoteForm) {
      var onQuoteChange = function () {
        readForm();
        applyLocks();
        renderAll();
      };
      quoteForm.addEventListener('change', onQuoteChange);
      quoteForm.addEventListener('input', onQuoteChange);
      quoteForm.addEventListener('submit', function (evt) { evt.preventDefault(); });
    }

    var lockBtn = $('#lock-rate');
    if (lockBtn) {
      lockBtn.addEventListener('click', function () {
        scrollToEl($('#booking'));
        var firstDay = calGrid ? calGrid.querySelector('.cal__day:not(:disabled)') : null;
        if (firstDay) firstDay.focus({ preventScroll: true });
      });
    }

    if (calGrid) {
      calGrid.addEventListener('click', function (evt) {
        var btn = evt.target.closest('.cal__day');
        if (!btn || btn.disabled) return;
        selectDate(btn.dataset.date);
      });
    }
    var prev = $('#cal-prev');
    var next = $('#cal-next');
    if (prev) prev.addEventListener('click', function () {
      view = new Date(view.getFullYear(), view.getMonth() - 1, 1);
      renderCalendar();
    });
    if (next) next.addEventListener('click', function () {
      view = new Date(view.getFullYear(), view.getMonth() + 1, 1);
      renderCalendar();
    });

    if (bookingForm) {
      bookingForm.addEventListener('input', function () {
        readBooking();
        renderSummary();
        if (!state.signed) renderContract();
      });
      bookingForm.addEventListener('change', function () {
        readBooking();
        renderSummary();
        if (!state.signed) renderContract();
      });
      bookingForm.addEventListener('submit', function (evt) { evt.preventDefault(); });
    }

    var toContract = $('#to-contract');
    if (toContract) {
      toContract.addEventListener('click', function () {
        var error = $('#booking-error');
        var result = validateBooking(true);
        if (result.missing.length) {
          showError(error, 'Please add ' + result.missing.join(', ') + '.');
          if (!state.date) {
            var firstDay = calGrid ? calGrid.querySelector('.cal__day:not(:disabled)') : null;
            if (firstDay) firstDay.focus({ preventScroll: true });
          } else if (result.firstBad) {
            result.firstBad.focus();
          }
          return;
        }
        clearError(error);
        renderContract();
        scrollToEl($('#contract'));
        var nameField = $('#c-name');
        if (nameField) {
          nameField.setAttribute('tabindex', '-1');
          nameField.focus({ preventScroll: true });
        }
      });
    }

    // Signature mode toggle
    $$('input[name="sigMode"]').forEach(function (input) {
      input.addEventListener('change', function () {
        var isDraw = sigMode() === 'draw';
        var drawWrap = $('#sig-draw-wrap');
        var typeWrap = $('#sig-type-wrap');
        if (drawWrap) drawWrap.hidden = !isDraw;
        if (typeWrap) typeWrap.hidden = isDraw;
        clearError($('#contract-error'));
        if (isDraw) resizePad();
        else if ($('#sig-typed')) $('#sig-typed').focus();
      });
    });

    var typed = $('#sig-typed');
    if (typed) {
      typed.addEventListener('input', function () {
        var preview = $('#sig-preview');
        if (!preview) return;
        var text = typed.value.trim();
        preview.textContent = text || 'Your signature preview';
        preview.classList.toggle('is-empty', !text);
        clearError($('#contract-error'));
      });
    }

    var contractForm = $('#contract-form');
    if (contractForm) {
      contractForm.addEventListener('submit', function (evt) {
        evt.preventDefault();
        signAgreement();
      });
    }

    var downloadBtn = $('#download-btn');
    if (downloadBtn) downloadBtn.addEventListener('click', downloadReceipt);
    var printBtn = $('#print-btn');
    if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

    initPad();
    initDrawer();

    // Warm the italic face used for typed signatures and canvas ink.
    if (document.fonts && document.fonts.load) {
      document.fonts.load('italic 500 48px "DM Sans"').catch(function () { /* fallback face is fine */ });
    }

    readForm();
    applyLocks();
    renderCalendar();
    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
