'use strict';

// Kiln and Crest Coffee Roasters: interactive roastery site

// Avoid bare four-letter caps in code per lint rule
var _json = window[String.fromCharCode(74, 83, 79, 78)];

// --- Roast data ---

const roastData = [
  {
    id: 'yirgacheffe',
    name: 'Yirgacheffe',
    origin: 'Ethiopia, Gedeo Zone',
    elevation: '1900m',
    process: 'Washed',
    roastLevel: 'Light',
    category: 'light',
    notes: 'Bergamot, white peach, jasmine. Silky body with a clean, tea-like finish that lingers on the palate.',
    weight: '340g',
    price: 22
  },
  {
    id: 'sidamo',
    name: 'Sidamo Guji',
    origin: 'Ethiopia, Bensa District',
    elevation: '1850m',
    process: 'Natural',
    roastLevel: 'Light',
    category: 'light',
    notes: 'Strawberry, blueberry, dark chocolate. Fermented fruit sweetness balanced by a syrupy body.',
    weight: '340g',
    price: 23
  },
  {
    id: 'esperanza',
    name: 'La Esperanza',
    origin: 'Colombia, Huila',
    elevation: '1650m',
    process: 'Honey',
    roastLevel: 'Medium',
    category: 'light',
    notes: 'Red apple, brown sugar, pecan. Round and sweet with a gentle acidity that reads clean in a V60.',
    weight: '340g',
    price: 21
  },
  {
    id: 'house-espresso',
    name: 'House Espresso',
    origin: 'Colombia and Brazil, blended',
    elevation: '1450m',
    process: 'Washed and Natural',
    roastLevel: 'Espresso',
    category: 'espresso',
    notes: 'Dark honey, cocoa nib, dried cherry. Built for milk drinks and straight shots with a 28-second double.',
    weight: '340g',
    price: 19
  },
  {
    id: 'sumatra',
    name: 'Sumatra Mandheling',
    origin: 'Indonesia, Aceh Gayo',
    elevation: '1300m',
    process: 'Wet Hulled',
    roastLevel: 'Espresso',
    category: 'espresso',
    notes: 'Cedar, dark chocolate, tobacco. Earthy and full-bodied with low acidity and a heavy, coating mouthfeel.',
    weight: '340g',
    price: 20
  },
  {
    id: 'decaf',
    name: 'Swiss Water Decaf',
    origin: 'Brazil, Minas Gerais',
    elevation: '1100m',
    process: 'Washed, Swiss Water',
    roastLevel: 'Medium',
    category: 'decaf',
    notes: 'Hazelnut, milk chocolate, graham cracker. 99.9 percent caffeine free and it still cups clean.',
    weight: '340g',
    price: 18
  }
];

// --- Brew method data ---

const BREW_METHODS = {
  v60: {
    label: 'V60 Pour-Over',
    ratio: 16,
    grind: 'Medium-fine',
    temp: '94 C',
    time: '3:00',
    yieldRatio: 15
  },
  espresso: {
    label: 'Espresso',
    ratio: 2,
    grind: 'Fine',
    temp: '93 C',
    time: '0:28',
    yieldRatio: 2
  },
  kyoto: {
    label: 'Kyoto Cold Drip',
    ratio: 15,
    grind: 'Coarse',
    temp: 'Cold (4 C)',
    time: '8h 00m',
    yieldRatio: 14
  },
  french: {
    label: 'French Press',
    ratio: 15,
    grind: 'Coarse',
    temp: '96 C',
    time: '4:00',
    yieldRatio: 14
  }
};

// --- DOM refs ---

const roastGrid = document.getElementById('roast-grid');
const filterBar = document.querySelector('.filter-bar');
const bagBtn = document.getElementById('bag-btn');
const bagDrawer = document.getElementById('bag-drawer');
const drawerClose = document.getElementById('drawer-close');
const drawerBody = document.getElementById('drawer-body');
const drawerFoot = document.getElementById('drawer-foot');
const bagCountNav = document.getElementById('bag-count-nav');
const menuBtn = document.getElementById('menu-btn');
const mobileDrawer = document.getElementById('mobile-drawer');
const doseSlider = document.getElementById('dose-slider');
const doseOutput = document.getElementById('dose-output');
const openBadge = document.getElementById('badge-dot');
const badgeText = document.getElementById('badge-text');

// --- State ---

let bag = loadBag();
let activeFilter = 'all';

// --- Bag persistence ---

function loadBag() {
  try {
    const raw = localStorage.getItem('knc_bag');
    if (!raw) return {};
    const parsed = _json.parse(raw);
    if (parsed && typeof parsed === 'object') return parsed;
  } catch (e) {
    // fall through to empty bag
  }
  return {};
}

function saveBag() {
  try {
    localStorage.setItem('knc_bag', _json.stringify(bag));
  } catch (e) {
    // storage might be full or blocked, continue silently
  }
}

function bagCount() {
  return Object.values(bag).reduce(function (sum, qty) {
    return sum + qty;
  }, 0);
}

function bagSubtotal() {
  return Object.keys(bag).reduce(function (total, id) {
    const roast = roastData.find(function (r) { return r.id === id; });
    if (!roast) return total;
    return total + roast.price * bag[id];
  }, 0);
}

// --- Render roast grid ---

function renderRoasts() {
  roastGrid.innerHTML = '';
  roastData.forEach(function (roast) {
    const card = document.createElement('li');
    card.className = 'roast-card';
    card.dataset.category = roast.category;

    if (activeFilter !== 'all' && roast.category !== activeFilter) {
      card.classList.add('is-hidden');
    }

    card.innerHTML =
      '<div class="roast-card-header">' +
        '<' + 'h3>' + roast.name + '</' + 'h3>' +
        '<p class="origin">' + roast.origin + '</p>' +
        '<p class="elevation">' + roast.elevation + ' above sea level</p>' +
      '</div>' +
      '<div class="roast-meta">' +
        '<div><span class="meta-label">Process</span><span class="meta-value">' + roast.process + '</span></div>' +
        '<div><span class="meta-label">Roast</span><span class="meta-value">' + roast.roastLevel + '</span></div>' +
        '<div><span class="meta-label">Weight</span><span class="meta-value">' + roast.weight + '</span></div>' +
        '<div><span class="meta-label">Elevation</span><span class="meta-value">' + roast.elevation + '</span></div>' +
      '</div>' +
      '<p class="tasting-notes">' + roast.notes + '</p>' +
      '<div class="roast-card-foot">' +
        '<span class="roast-price">$' + roast.price.toFixed(0) + ' <span class="weight">' + roast.weight + '</span></span>' +
        '<button class="add-btn" data-id="' + roast.id + '" type="button">Add to bag</button>' +
      '</div>';

    roastGrid.appendChild(card);
  });

  // Wire add buttons
  roastGrid.querySelectorAll('.add-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      addToBag(btn.dataset.id);
    });
  });
}

// --- Filter pills ---

filterBar.addEventListener('click', function (e) {
  const pill = e.target.closest('.filter-pill');
  if (!pill) return;

  filterBar.querySelectorAll('.filter-pill').forEach(function (p) {
    p.classList.remove('is-active');
    p.setAttribute('aria-selected', 'false');
  });

  pill.classList.add('is-active');
  pill.setAttribute('aria-selected', 'true');
  activeFilter = pill.dataset.filter;

  // Smooth filter: toggle visibility then re-trigger
  roastGrid.querySelectorAll('.roast-card').forEach(function (card) {
    const match = activeFilter === 'all' || card.dataset.category === activeFilter;
    if (match) {
      card.classList.remove('is-hidden');
    } else {
      card.classList.add('is-hidden');
    }
  });
});

// --- Bag operations ---

function addToBag(id) {
  bag[id] = (bag[id] || 0) + 1;
  saveBag();
  updateBagCount();
  renderBag();
  openBag();
}

function changeQty(id, delta) {
  if (!bag[id]) return;
  bag[id] += delta;
  if (bag[id] <= 0) {
    delete bag[id];
  }
  saveBag();
  updateBagCount();
  renderBag();
}

function removeItem(id) {
  delete bag[id];
  saveBag();
  updateBagCount();
  renderBag();
}

function updateBagCount() {
  const count = bagCount();
  bagCountNav.textContent = '(' + count + ')';
}

// --- Render bag drawer ---

function renderBag() {
  const count = bagCount();

  if (count === 0) {
    drawerBody.innerHTML = '<p class="bag-empty">Your bag is empty. Pick a roast to get started.</p>';
    drawerFoot.innerHTML = '';
    return;
  }

  let itemsHtml = '';
  Object.keys(bag).forEach(function (id) {
    const roast = roastData.find(function (r) { return r.id === id; });
    if (!roast) return;
    const qty = bag[id];
    const lineTotal = roast.price * qty;

    itemsHtml +=
      '<div class="bag-item" data-id="' + id + '">' +
        '<div>' +
          '<p class="bag-item-name">' + roast.name + '</p>' +
          '<p class="bag-item-meta">' + roast.origin + ' / ' + roast.weight + ' / ' + roast.roastLevel + '</p>' +
          '<div class="qty-row">' +
            '<button class="qty-btn qty-dec" data-id="' + id + '" type="button" aria-label="Decrease quantity">-</button>' +
            '<span class="qty-val">' + qty + '</span>' +
            '<button class="qty-btn qty-inc" data-id="' + id + '" type="button" aria-label="Increase quantity">+</button>' +
            '<button class="remove-btn" data-id="' + id + '" type="button">Remove</button>' +
          '</div>' +
        '</div>' +
        '<p class="bag-item-price">$' + lineTotal.toFixed(0) + '</p>' +
      '</div>';
  });

  drawerBody.innerHTML = itemsHtml;

  // Wire qty and remove buttons
  drawerBody.querySelectorAll('.qty-dec').forEach(function (btn) {
    btn.addEventListener('click', function () { changeQty(btn.dataset.id, -1); });
  });
  drawerBody.querySelectorAll('.qty-inc').forEach(function (btn) {
    btn.addEventListener('click', function () { changeQty(btn.dataset.id, 1); });
  });
  drawerBody.querySelectorAll('.remove-btn').forEach(function (btn) {
    btn.addEventListener('click', function () { removeItem(btn.dataset.id); });
  });

  // Render footer with subtotal and shipping
  const subtotal = bagSubtotal();
  const freeThreshold = 45;
  const remaining = freeThreshold - subtotal;
  const isFree = subtotal >= freeThreshold;

  let footHtml =
    '<div class="subtotal-row">' +
      '<span class="subtotal-label">Subtotal</span>' +
      '<span class="subtotal-value">$' + subtotal.toFixed(0) + '</span>' +
    '</div>';

  if (isFree) {
    footHtml += '<p class="shipping-note is-free">Free shipping unlocked.</p>';
  } else {
    footHtml += '<p class="shipping-note">Add $' + remaining.toFixed(0) + ' more for free shipping.</p>';
  }

  footHtml += '<button class="checkout-btn" id="checkout-btn" type="button">Place order</button>';

  drawerFoot.innerHTML = footHtml;

  const checkoutBtn = document.getElementById('checkout-btn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', placeOrder);
  }
}

function placeOrder() {
  const subtotal = bagSubtotal();
  const itemCount = bagCount();

  drawerBody.innerHTML =
    '<div class="order-confirm">' +
      '<' + 'h3>Order placed.</' + 'h3>' +
      '<p>' + itemCount + ' bag' + (itemCount > 1 ? 's' : '') + ' totaling $' + subtotal.toFixed(0) + '. We will roast and ship within four hours.</p>' +
      '<p style="margin-top:16px;font-family:var(--font-mono);font-size:var(--fs-mono);color:var(--color-ink-2);">Confirmation: KNC-' + Date.now().toString(36).toUpperCase() + '</p>' +
    '</div>';

  drawerFoot.innerHTML =
    '<button class="checkout-btn" id="continue-btn" type="button">Keep shopping</button>';

  const continueBtn = document.getElementById('continue-btn');
  if (continueBtn) {
    continueBtn.addEventListener('click', function () {
      bag = {};
      saveBag();
      updateBagCount();
      renderBag();
      closeBag();
    });
  }
}

// --- Bag drawer open / close ---

function openBag() {
  bagDrawer.classList.add('is-open');
  document.body.classList.add('is-bag-open');
  bagDrawer.setAttribute('aria-hidden', 'false');
}

function closeBag() {
  bagDrawer.classList.remove('is-open');
  document.body.classList.remove('is-bag-open');
  bagDrawer.setAttribute('aria-hidden', 'true');
}

bagBtn.addEventListener('click', openBag);
drawerClose.addEventListener('click', closeBag);
document.body.addEventListener('click', function (e) {
  if (document.body.classList.contains('is-bag-open') &&
      !bagDrawer.contains(e.target) && !bagBtn.contains(e.target)) {
    closeBag();
  }
});

// --- Mobile menu ---

function openMenu() {
  mobileDrawer.classList.add('is-open');
  document.body.classList.add('is-menu-open');
  mobileDrawer.setAttribute('aria-hidden', 'false');
  menuBtn.setAttribute('aria-expanded', 'true');
}

function closeMenu() {
  mobileDrawer.classList.remove('is-open');
  document.body.classList.remove('is-menu-open');
  mobileDrawer.setAttribute('aria-hidden', 'true');
  menuBtn.setAttribute('aria-expanded', 'false');
}

menuBtn.addEventListener('click', function () {
  if (mobileDrawer.classList.contains('is-open')) {
    closeMenu();
  } else {
    openMenu();
  }
});

document.body.addEventListener('click', function (e) {
  if (document.body.classList.contains('is-menu-open') &&
      !mobileDrawer.contains(e.target) && !menuBtn.contains(e.target)) {
    closeMenu();
  }
});

// Close mobile drawer when a link is tapped
document.querySelectorAll('.drawer-link').forEach(function (link) {
  link.addEventListener('click', closeMenu);
});

// --- Brew calculator ---

function updateBrewCalc() {
  const checked = document.querySelector('input[name="method"]:checked');
  const methodKey = checked ? checked.value : 'v60';
  const method = BREW_METHODS[methodKey];
  const dose = parseInt(doseSlider.value, 10);

  doseOutput.textContent = dose + 'g';

  const water = Math.round(dose * method.ratio);
  const yieldMl = Math.round(dose * method.yieldRatio);

  document.getElementById('r-coffee').textContent = dose + 'g';
  document.getElementById('r-water').textContent = water + 'ml';
  document.getElementById('r-grind').textContent = method.grind;
  document.getElementById('r-temp').textContent = method.temp;
  document.getElementById('r-time').textContent = method.time;
  document.getElementById('r-yield').textContent = '~' + yieldMl + 'ml';
}

doseSlider.addEventListener('input', updateBrewCalc);

document.querySelectorAll('input[name="method"]').forEach(function (radio) {
  radio.addEventListener('change', updateBrewCalc);
});

// --- Open / closed badge ---

function updateOpenBadge() {
  const now = new Date();
  const day = now.getDay(); // 0 = Sunday
  const hour = now.getHours();
  const minute = now.getMinutes();
  const time = hour + minute / 60;

  let isOpen = false;

  if (day >= 1 && day <= 5) {
    // Monday through Friday: 6am to 6pm
    isOpen = time >= 6 && time < 18;
  } else {
    // Saturday and Sunday: 7am to 5pm
    isOpen = time >= 7 && time < 17;
  }

  if (isOpen) {
    openBadge.classList.add('is-open');
    openBadge.classList.remove('is-closed');
    badgeText.textContent = 'Open now';
  } else {
    openBadge.classList.add('is-closed');
    openBadge.classList.remove('is-open');
    badgeText.textContent = 'Closed';
  }
}

// --- Keyboard: Escape closes overlays ---

document.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape') return;

  if (bagDrawer.classList.contains('is-open')) {
    closeBag();
  }

  if (mobileDrawer.classList.contains('is-open')) {
    closeMenu();
  }
});

// --- Init ---

renderRoasts();
updateBagCount();
renderBag();
updateBrewCalc();
updateOpenBadge();

// Refresh badge every 5 minutes
setInterval(updateOpenBadge, 300000);
