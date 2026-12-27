import {
  STRAINS, STRAIN_ORDER, UPGRADES, UPGRADE_ORDER, WORKER_UPGRADES, ROLLERY_UPGRADES, KITCHEN_UPGRADES, PET_UPGRADES, DECOR_UPGRADES, MUSIC_TRACK_IDS,
  GROWER_TRIM_SECONDS, CASHIER_DELAY_SECONDS, ROLLER_SECONDS, TEA_SECONDS, TEA_TIPS, ROLL_MIN, ROLL_MAX, ROLLERY_SLOTS, ROLLERY_JAR_MAX,
  RUNNER_CARRY, RUNNER_SPEED, ROLL_PET_SPEED, KITCHEN_PET_SPEED, HEAD_PET_SPEED, HEAD_MASCOT_BONUS, ROLL_DECOR_EFFECTS, KITCHEN_DECOR_EFFECTS, HEAD_DECOR_EFFECTS, PET_TIP_BY_LEVEL,
  RIDER_TRIP_SECONDS, RIDER_CAPACITY, RIDER_PARCEL_MAX, AUTO_PACK_SECONDS,
  DISHES, KITCHEN_BOX_MAX, KITCHEN_STEP_LABELS, CHEF_COOK_MULT, FOOD_RIDER_CAPACITY, FOOD_RIDER_TRIP_SECONDS,
  growSeconds, harvestYield, jarPrice, jointPrice, upgradeCost, upgradeLevelLocked, upgradeLevelRequirement, upgradeAvailable, upgradeMissingRequirement,
  growerTrimMs, cashierDelayMs, rollerJointMs, keeperTeaMs, riderTripMs, riderCapacity, riderBackInMs, riderAutoPacks,
  rolleryActive, rollerCount, runnerCarry, runnerSpeed, rollPetSpeed, kitchenPetSpeed, rollerFetching, runner2Hired, petTipFor, petAsleep,
  packOnlineOrder, tickOnline, tickDeliver, tickAutoPack, tickCashierPack, cashierPacksOnline, tickPets,
  kitchenActive, tickKitchen, tickFoodDeliver, foodRiderCapacity, foodRiderBackInMs,
  HEAD_SHOP_UPGRADES, LOUNGE_UPGRADES, LOUNGE_DECOR_EFFECTS, HEAD_ITEMS, HEAD_ITEM_ORDER, HEAD_FIXTURES, HEAD_FIXTURE_ORDER, HEAD_LOADS,
  HEAD_STORAGE_CAP, HEAD_TRUCK_ORDER_AT, HEAD_TRUCK_DELAY_MS, HEAD_PATIENCE_MS, HEAD_GUEST_MAX, HEAD_GUEST_SPEED, HEAD_CASHIER_MS, HEAD_STOCKER_CARRY, HEAD_SALE_TIP,
  headShopBuilt, headShopActive, headCashierMs, headCashierRegisters, headStockerCarry, headStockerSpeed, headOpenFixtures,
  headLoadPrice, headLoadUnits, headStorageTotal, headShelfCount, headShelfTotal, headTruckUnits,
  setHeadAutoOrder, callHeadTruck, tickHeadShop, tickLounge, loungeBuilt, loungeCupPrice, loungeTipCoins, loungePetCoins, loungeDecorLevel,
  levelInfo, levelTitle, MAX_LEVEL, TOWN_FUND_LEVEL, unlocksBetween, getUpcomingUnlocks,
  harvestPlot, harvestAll, ripePlotIndices, isPlotRipe, plotProgress, catchUpPlot,
  sellJar, sellAllJars, sellJoint, sellAllJoints, totalBuds, totalJoints, totalStockValue,
  fulfillOrder, tickOrders, orderHave, orderReady, orderShort, orderArrived, orderBasketNeeds, getVip, getSpecialGuest, CUSTOMERS, ANNUAL_VIPS, VIP_MIN_LEVEL, VIP_REGULAR_VISITS, getVipBook, getTownFund, donateToTownFund, TOWN_FUND_STEP, isVipRegular,
  configureRoll, startRoll, stopRoll, tickRollery, tickKettle,
  buyUpgrade, unlockStrain, selectStrain, setPotStrain, setPotKeep, setPotStyle, nextStrainForPlot,
  createInitialState, hydrateState, applyOffline, OFFLINE_CAP_SECONDS, POT_COUNT, MASTERY_TIERS,
  POT_STYLES, POT_STYLE_ORDER, potStyleUnlocked, isStrainTopTier,
  getJournalOverview, claimDailyGoal, claimDailyBonus, claimMilestone, claimMastery, ensureJournal,
  UI_THEME_IDS, UI_CORNER_IDS, UI_FONT_IDS, UI_ACCENT_IDS, UI_TEXT_IDS, WORKER_IDS, WORKER_OUTFIT_IDS, WORKER_HAIR_IDS, WORKER_SKIN_IDS, WORKER_HAT_IDS,
  PET_LOOK_IDS, PET_COAT_IDS, PET_ACCESSORY_IDS,
  REPUTATION_RANKS, getReputation, getShopBadge, getMarketOverview, deliverMarket, ensureMarket, weekKey,
  getStockNeeds, getStockSurplus, sellJarSurplus, sellAllJarSurplus, sellJointSurplus, sellAllJointSurplus, getNeedsYou, offlineWindowStart,
} from './engine.js';

const STORAGE_KEY = 'moss-mellow-save-v1';
const SYNC_CODE_KEY = 'moss-mellow-sync-code-v1';

const els = {
  topbar: document.getElementById('topbar'),
  garden: document.getElementById('garden-card'),
  tabs: document.getElementById('tabs'),
  sideBody: document.getElementById('side-body'),
  toasts: document.getElementById('toasts'),
  fx: document.getElementById('fx'),
  modalRoot: document.getElementById('modal-root'),
};

let state = null;
let activeTab = 'shop';
let modal = null;
let lastFocus = null;
let recentHarvests = new Set();
let lastRipeKey = '';
let saveAccumulator = 0;
let lastHeader = { coins: null, buds: null };
let storageOk = true;
let audioCtx = null;
let cashierTimers = new Map();
let lastArrivalsKey = '';
let upgradeGroup = 'crew';
let upgradeGroupPicked = false;
let roomWrap = null;
let kitchenWrap = null;
let rolleryWrap = null;
let headshopWrap = null;
let loungeWrap = null;
let potMenu = null;
let openCorners = new Set();
let journalFold = { open: null, picked: false };
let showEmptyJars = false;
let syncCode = '';
let lastRepRankIndex = 0;
let lastMarketWeek = '';
let knownOrderIds = new Set();
let knownFoodIds = new Set();
let titleOpen = false;
let titleBackState = null;
let titleHasSave = false;
let titleOffline = null;

const TABS = [
  { id: 'shop', label: 'Shop', icon: 'store' },
  { id: 'upgrades', label: 'Upgrades', icon: 'upCircle' },
  { id: 'strains', label: 'Strains', icon: 'sprout' },
  { id: 'journal', label: 'Journal', icon: 'book' },
];

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

const numberFormatter = new Intl.NumberFormat('en-US');
const NUMBER_UNITS = ['', 'k', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
function formatNumber(value) {
  const n = Math.floor(Number(value) || 0);
  const abs = Math.abs(n);
  if (abs < 1000) return numberFormatter.format(n);
  let unit = Math.min(NUMBER_UNITS.length - 1, Math.floor(Math.log10(abs) / 3));
  let scaled = abs / (10 ** (unit * 3));
  // Round first so values like 999,500 can step up cleanly to 1M instead of 1000k.
  while (unit < NUMBER_UNITS.length - 1) {
    scaled = abs / (10 ** (unit * 3));
    const rounded = Number(scaled.toFixed(scaled < 100 ? 1 : 0));
    if (rounded < 1000) break;
    unit += 1;
  }
  scaled = abs / (10 ** (unit * 3));
  const decimals = scaled < 100 ? 1 : 0;
  const text = scaled.toFixed(decimals).replace(/\.0$/, '');
  return `${n < 0 ? '-' : ''}${text}${NUMBER_UNITS[unit]}`;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// Update a container to match new HTML without replacing nodes that did not change.
// This keeps canvas scenes, scroll position, focus, and CSS motion steady, so the screen does not flicker.
function patchNode(oldNode, newNode) {
  if (oldNode.nodeType !== newNode.nodeType) return false;
  if (oldNode.nodeType === 3) {
    if (oldNode.nodeValue !== newNode.nodeValue) oldNode.nodeValue = newNode.nodeValue;
    return true;
  }
  if (oldNode.nodeType !== 1) return true;
  if (oldNode.tagName !== newNode.tagName) return false;
  // Plant art only redraws when the strain, ripe state, or growth stage changes.
  if (oldNode.tagName === 'svg' && oldNode.hasAttribute('data-art') && oldNode.getAttribute('data-art') === newNode.getAttribute('data-art')) return true;
  // Mounted canvas scenes keep their own children. Never morph them into another node.
  const oldScene = oldNode.getAttribute('data-scene');
  const newScene = newNode.getAttribute('data-scene');
  if (oldScene || newScene) return oldScene === newScene;
  const oldAttrs = oldNode.attributes;
  const newAttrs = newNode.attributes;
  for (let i = 0; i < oldAttrs.length; i += 1) {
    const name = oldAttrs[i].name;
    if (!newNode.hasAttribute(name)) oldNode.removeAttribute(name);
  }
  for (let i = 0; i < newAttrs.length; i += 1) {
    const attr = newAttrs[i];
    if (oldNode.getAttribute(attr.name) !== attr.value) oldNode.setAttribute(attr.name, attr.value);
  }
  patchChildren(oldNode, newNode);
  if (oldNode.tagName === 'SELECT' && oldNode !== document.activeElement && oldNode.value !== newNode.value) oldNode.value = newNode.value;
  return true;
}

function patchChildren(oldParent, newParent) {
  const oldKids = Array.from(oldParent.childNodes);
  const newKids = Array.from(newParent.childNodes);
  const total = Math.max(oldKids.length, newKids.length);
  for (let i = 0; i < total; i += 1) {
    const oldKid = oldKids[i];
    const newKid = newKids[i];
    if (oldKid && newKid) {
      if (!patchNode(oldKid, newKid)) oldParent.replaceChild(newKid, oldKid);
    } else if (oldKid) {
      oldParent.removeChild(oldKid);
    } else if (newKid) {
      oldParent.appendChild(newKid);
    }
  }
}

function patchHTML(root, html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  patchChildren(root, tpl.content);
}

// Set text only when it changed, so live timers do not swap text nodes every frame.
function setText(el, text) {
  if (el && el.textContent !== text) el.textContent = text;
}

function formatGrow(seconds) {
  const total = Math.max(1, Math.round(seconds));
  if (total < 60) return `${total}s`;
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return secs ? `${mins}m ${secs}s` : `${mins}m`;
}

function formatCountdown(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function formatAutoLeft(leftMs) {
  const left = Math.max(0, leftMs);
  return `${(Math.ceil(left / 100) / 10).toFixed(1)}s`;
}

function formatAway(seconds) {
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) {
    const mins = Math.round(seconds / 60);
    return `${mins} minute${mins === 1 ? '' : 's'}`;
  }
  const hours = Math.floor(seconds / 3600);
  const mins = Math.round((seconds % 3600) / 60);
  return mins ? `${hours}h ${mins}m` : `${hours} hour${hours === 1 ? '' : 's'}`;
}

function pointFromEvent(ev, el) {
  if (ev && (ev.clientX || ev.clientY)) return { x: ev.clientX, y: ev.clientY };
  if (el && el.getBoundingClientRect) {
    const rect = el.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }
  return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
}

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------

const ICONS = {
  leaf: `<g fill="currentColor"><path d="M12 3.2c2.2 2.9 2.2 6.2 0 9.1-2.2-2.9-2.2-6.2 0-9.1Z"/><path d="M12 3.2c2.2 2.9 2.2 6.2 0 9.1-2.2-2.9-2.2-6.2 0-9.1Z" transform="rotate(40 12 12.3)"/><path d="M12 3.2c2.2 2.9 2.2 6.2 0 9.1-2.2-2.9-2.2-6.2 0-9.1Z" transform="rotate(-40 12 12.3)"/><path d="M12 3.7c1.8 2.4 1.8 5.2 0 7.6-1.8-2.4-1.8-5.2 0-7.6Z" transform="rotate(74 12 12.3)"/><path d="M12 3.7c1.8 2.4 1.8 5.2 0 7.6-1.8-2.4-1.8-5.2 0-7.6Z" transform="rotate(-74 12 12.3)"/></g><path d="M12 11.8V21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
  coin: `<circle cx="12" cy="12" r="9.3" fill="#f4c553" stroke="#bd8727" stroke-width="1.5"/><circle cx="12" cy="12" r="6.7" fill="none" stroke="#ffe7a3" stroke-width="1.2" opacity=".85"/><g fill="#7c8e43"><path d="M12 6.9c1.8 2 1.8 4.6 0 6.6-1.8-2-1.8-4.6 0-6.6Z"/><path d="M12 6.9c1.8 2 1.8 4.6 0 6.6-1.8-2-1.8-4.6 0-6.6Z" transform="rotate(-44 12 13.5)"/><path d="M12 6.9c1.8 2 1.8 4.6 0 6.6-1.8-2-1.8-4.6 0-6.6Z" transform="rotate(44 12 13.5)"/></g><path d="M12 13.5v3.3" fill="none" stroke="#6a7d3b" stroke-width="1.3" stroke-linecap="round"/>`,
  jar: `<rect x="8" y="3.6" width="8" height="2.6" rx="1.3" fill="currentColor"/><path d="M7 8h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 9V7.6h6V9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 10.8c1.7 1.8 1.7 4.2 0 6-1.7-1.8-1.7-4.2 0-6Z" fill="currentColor"/>`,
  sprout: `<path d="M12 21v-8.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M12 13.2c0-3.4-2.4-5.5-6-5.5 0 3.5 2.4 5.5 6 5.5Z" fill="currentColor"/><path d="M12 10.8c0-3.1 2.2-5.1 5.7-5.1 0 3.3-2.2 5.1-5.7 5.1Z" fill="currentColor" opacity=".78"/>`,
  sun: `<circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.9"/><g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 2.8v2.3M12 18.9v2.3M2.8 12h2.3M18.9 12h2.3M5.5 5.5l1.6 1.6M16.9 16.9l1.6 1.6M18.5 5.5l-1.6 1.6M7.1 16.9l-1.6 1.6"/></g>`,
  pot: `<path d="M5.2 9.5h13.6l-1.4 9.1a2 2 0 0 1-2 1.7H8.6a2 2 0 0 1-2-1.7L5.2 9.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><rect x="4" y="6.4" width="16" height="3.3" rx="1.5" fill="currentColor"/><path d="M12 12.1c-1.6 0-2.6-.8-3-2.1 1.6-.2 2.7.6 3 2.1Zm0 0c1.6 0 2.6-.8 3-2.1-1.6-.2-2.7.6-3 2.1Zm0 0v3.8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  bloom: `<path d="M12 3.5c3.4 4 6 7.2 6 10.6a6 6 0 0 1-12 0c0-3.4 2.6-6.6 6-10.6Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.4 14.4c.2 1.5 1.2 2.3 2.6 2.3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
  shears: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.5" cy="17.3" r="2.6"/><circle cx="17.5" cy="17.3" r="2.6"/><path d="M8.3 15.4 18 4.2M15.7 15.4 6 4.2"/></g>`,
  sign: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3.3"/><rect x="3.8" y="6.3" width="16.4" height="11" rx="2.4"/><path d="M8 11.9h8"/><path d="M8 14.5h5"/></g>`,
  bell: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.4 16.6h11.2c-.8-1.3-1.1-2.8-1.1-4.6 0-3.2-1.8-5.6-4.5-5.6s-4.5 2.4-4.5 5.6c0 1.8-.3 3.3-1.1 4.6Z"/><path d="M10 19.1a2.2 2.2 0 0 0 4 0"/><path d="M12 4.2v2.2"/></g>`,
  parcel: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6.4" width="16" height="13.2" rx="1.8"/><path d="M4 10.2h16"/><path d="M12 6.4v3.8"/><path d="M12 14.2h4.4"/></g>`,
  joint: `<g transform="rotate(-45 12 12)" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.6" y="10.2" width="13.2" height="3.6" rx="1.7"/><path d="M5.6 10.4v3.2M8.2 10.2v3.6"/><path d="M16 10.6h2.8a1.4 1.4 0 0 1 0 2.8H16"/><path d="M19.6 10.4c.7-.5 1-1.1 1-1.9"/></g>`,
  mascot: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(-24 12 12)"><rect x="8.2" y="4.8" width="7.6" height="14.4" rx="3"/><path d="M9.8 4.8 11 2.8l1 2 1-2 1 2M9.8 19.2 11 21.2l1-2 1 2 1-2"/><circle cx="10.7" cy="10.2" r=".7" fill="currentColor" stroke="none"/><circle cx="13.5" cy="10.2" r=".7" fill="currentColor" stroke="none"/><path d="M10.4 12.8c.9.9 2.3.9 3.2 0"/></g><path d="M3.8 6.2c.8.6 1.3 1.2 1.5 2M20.2 6.2c-.8.6-1.3 1.2-1.5 2M3.8 17.4c.9-.2 1.6-.1 2.2.2M20.2 17.4c-.9-.2-1.6-.1-2.2.2"/></g>`,
  teacup: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.4 10.6h12v4.2a4.3 4.3 0 0 1-4.3 4.3H8.7a4.3 4.3 0 0 1-4.3-4.3z"/><path d="M16.4 11.8h1.4a2.3 2.3 0 0 1 0 4.6h-1.9"/><path d="M8.2 7.6c-.8-.8-.8-1.7 0-2.5M12 7.6c-.8-.8-.8-1.7 0-2.5"/><path d="M3.6 20.8h13.6"/></g>`,
  bike: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="16.2" r="3.4"/><circle cx="18" cy="16.2" r="3.4"/><path d="M6 16.2 9.6 9.6h4.2l-3.6 6.6"/><path d="M11.4 16.2 15.4 9.4h3"/><path d="M8.4 9.6h3.2"/><path d="M15.4 9.4l-.8-2h-2.2"/><path d="M15.4 9.4h3.3"/><rect x="16.4" y="10.6" width="4.4" height="3.2" rx=".9"/></g>`,
  clock: `<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.4v4.9l3.2 1.9"/></g>`,
  cat: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5.2 9.6 4.2 4.4l4 2.4a8.3 8.3 0 0 1 7.6 0l4-2.4-.9 5.2a7 7 0 0 1 1.1 3.7c0 3.9-3.6 6.6-8 6.6s-8-2.7-8-6.6a7 7 0 0 1 1.2-3.7Z"/><path d="M9.4 12.2h.01M14.6 12.2h.01"/><path d="M10.2 15.4c.6.5 1.2.7 1.8.7s1.2-.2 1.8-.7"/><path d="M3.4 12.6 5 13M3.6 15l1.5-.6M20.6 12.6 19 13M20.4 15l-1.5-.6"/></g>`,
  sloth: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.4 9.2c1.3-2.6 3.8-4 6.8-4 4 0 7.2 1.9 8.4 5.1"/><path d="M5.4 9.6c-1.3.7-2.1 2-2.1 3.6 0 2.6 2.4 4.5 5.2 4.5h7.4c2.2 0 3.9-1.4 3.9-3.3 0-2-1.8-3.4-4.1-3.4h-3.2"/><circle cx="8" cy="12.5" r="2.7"/><path d="M6.8 12.3h.01M9.2 12.3h.01"/><path d="M8 14.3v.9"/><path d="M12.4 10.2c.8-.5 1.8-.5 2.6 0"/></g>`,
  turtle: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.4a8 8 0 0 1 16 0Z"/><path d="M3 14.4h18"/><path d="M12 6.6v7.8M8.2 8.2l1.6 6.2M15.8 8.2l-1.6 6.2"/><path d="M4.4 12.4H3.2a1.9 1.9 0 0 0 0 3.8h2"/><path d="M7 17.4v1.8M10.4 17.4v1.8M13.6 17.4v1.8M17 17.4v1.8"/></g>`,
  hamster: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5.2 9.8c-1-2.6-1.2-5.2-.4-6.8 1.8.7 3.3 1.9 4.2 3.4"/><path d="M18.8 9.8c1-2.6 1.2-5.2.4-6.8-1.8.7-3.3 1.9-4.2 3.4"/><path d="M4.8 10.4C4.8 6.6 8 3.9 12 3.9s7.2 2.7 7.2 6.5"/><path d="M4.6 10.8h14.8"/><path d="M5.2 11.2C4.4 12.4 4 13.7 4 15c0 3.6 3.6 6.2 8 6.2s8-2.6 8-6.2c0-1.3-.4-2.6-1.2-3.8"/><path d="M9.3 14.6h.01M14.7 14.6h.01"/><path d="M12 16.2v1.4"/><path d="M10 18.2c.6.4 1.3.6 2 .6s1.4-.2 2-.6"/><circle cx="12" cy="2" r="1.2"/></g>`,
  lantern: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.4v2.2"/><path d="M8.6 5.4h6.8"/><path d="M7.4 8.2c0-1.6 2-2.8 4.6-2.8s4.6 1.2 4.6 2.8c0 3.8-1.4 6.6-2 8.2H9.4c-.6-1.6-2-4.4-2-8.2Z"/><path d="M9.6 17.2h4.8"/><path d="M12 17.2v3M10.2 20.6h3.6"/></g>`,
  art: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.4" y="4.4" width="17.2" height="15.2" rx="2"/><path d="M4 16.2 9 11l4 3.8 2.8-2.4 4.2 3.6"/><circle cx="8.6" cy="8.8" r="1.4"/></g>`,
  fish: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.4 12c2.6-3.6 7.6-5 11.6-2.8 1.6.9 2.8 1.9 3.6 2.8-.8.9-2 1.9-3.6 2.8-4 2.2-9 .8-11.6-2.8Z"/><path d="M18.6 12c1.2-1 2-2 2.4-3.2M18.6 12c1.2 1 2 2 2.4 3.2"/><circle cx="8.8" cy="11" r=".9" fill="currentColor"/><path d="M6.6 5.4c1.4-.2 2.6.2 3.4 1.2M17.4 4.8c-1 .6-1.8 1.4-2.2 2.4"/></g>`,
  music: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17.4V6.2l9-2v11.2"/><circle cx="6.6" cy="17.4" r="2.4"/><circle cx="15.6" cy="15.4" r="2.4"/><path d="M9 9.4l9-2"/></g>`,
  sliders: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 7.5h8M16.5 7.5h3M4.5 16.5h3M11.5 16.5h8"/><circle cx="14.5" cy="7.5" r="2.1"/><circle cx="9.5" cy="16.5" r="2.1"/></g>`,
  kitchen: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.8 11.2 12 4.2l8.2 7"/><path d="M5.6 10v10h12.8V10"/><path d="M9.2 20v-5.2h5.6V20"/><path d="M10.2 11.6c0-1 .8-1.8 1.8-1.8s1.8.8 1.8 1.8c0 1-.8 1.6-1.8 2.2-1-.6-1.8-1.2-1.8-2.2Z"/></g>`,
  chef: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.4 12.6a3.6 3.6 0 1 1 2.2-6.4 4.2 4.2 0 0 1 6.8 0 3.6 3.6 0 1 1 2.2 6.4v2.6H6.4v-2.6Z"/><path d="M6.4 18.4h11.2"/><path d="M6.4 14.8v4.2M17.6 14.8v4.2"/></g>`,
  sous: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.6c1 1 1.6 2.1 1.6 3.2 0 1.5-1.2 2.6-3.2 3.2"/><path d="M13.6 8.6 20 15a2 2 0 0 1-2.8 2.8L10.8 11.4"/><path d="M4 20c.6-2.8 2.4-4.6 5.2-5.2 1.4-.3 2.4.2 2.8 1 .4.9 0 2-1.2 2.6-2 .9-4.4 1.3-6.8 1.6Z"/></g>`,
  courier: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.4" cy="17.2" r="2.8"/><circle cx="17.6" cy="17.2" r="2.8"/><path d="M6.4 17.2h5l2.4-6.2h3.8"/><rect x="3.6" y="10.4" width="7.6" height="4.6" rx="1"/><path d="M11.4 11h4.8M16.8 11l1.6 4.2"/></g>`,
  brownie: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4.2" y="5.2" width="15.6" height="13.6" rx="2.4"/><path d="M4.2 10.2c2 1.2 4 1.2 6 0s4-1.2 6 0 2.6 1 3.6.4"/><circle cx="8.4" cy="14.6" r=".6" fill="currentColor"/><circle cx="12.6" cy="13.4" r=".6" fill="currentColor"/><circle cx="15.6" cy="15.6" r=".6" fill="currentColor"/></g>`,
  pancake: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="15.4" rx="8.2" ry="2.8"/><ellipse cx="12" cy="11.6" rx="8.2" ry="2.8"/><ellipse cx="12" cy="7.8" rx="7.4" ry="2.6"/><path d="M8.4 7.4c.8-1 2-1.4 3.2-1 .8.2 1.2.8 1 1.4-.6 1-2 1-3 .4"/></g>`,
  burger: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 9.4c0-2.8 3.4-4.6 7.8-4.6s7.8 1.8 7.8 4.6H4.2Z"/><path d="M3.8 12.4h16.4"/><path d="M4.6 15.2h14.8c0 2.2-1.6 3.6-3.8 3.6H8.4c-2.2 0-3.8-1.4-3.8-3.6Z"/><path d="M7.6 7.6h.01M11 7.2h.01M14.6 7.6h.01"/></g>`,
  lock: `<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5.2" y="10.4" width="13.6" height="9.8" rx="2.4"/><path d="M8.2 10.4V8a3.8 3.8 0 0 1 7.6 0v2.4"/><path d="M12 14.4v2.2"/></g>`,
  check: `<path d="m5 12.6 4.2 4.2L19 7.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  star: `<path d="m12 3.5 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.2-4.1 5.8-.8z" fill="currentColor"/>`,
  heart: `<path d="M12 20.2c-4.6-2.8-7.8-5.4-7.8-9A4.4 4.4 0 0 1 12 8.4a4.4 4.4 0 0 1 7.8 2.8c0 3.6-3.2 6.2-7.8 9Z" fill="currentColor"/>`,
  close: `<path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>`,
  chevron: `<path d="m6 9.2 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`,
  refresh: `<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19.2 12.2a7.2 7.2 0 1 1-2.2-5.3"/><path d="M19.4 4.5v3.5H16"/></g>`,
  soundOn: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 9.5h3.2L12 6.1v11.8l-4.3-3.4H4.5z" fill="currentColor"/><path d="M15.3 9.2a4.2 4.2 0 0 1 0 5.6M17.8 6.7a7.8 7.8 0 0 1 0 10.6"/></g>`,
  soundOff: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 9.5h3.2L12 6.1v11.8l-4.3-3.4H4.5z" fill="currentColor"/><path d="m15.6 9.6 4.6 4.8M20.2 9.6l-4.6 4.8"/></g>`,
  pets: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.2" r="3.2"/><circle cx="6.4" cy="10.6" r="1.9"/><circle cx="9.8" cy="6.8" r="1.9"/><circle cx="14.2" cy="6.8" r="1.9"/><circle cx="17.6" cy="10.6" r="1.9"/></g>`,
  dance: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.4 7.4v9.2M8.2 5.4v13.2M12 8.4v7.2M15.8 4.6v14.8M19.6 7.4v9.2"/></g>`,
  store: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5 5.4 5h13.2L20 10.5"/><path d="M4 10.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5.5 12.6V20h13v-7.4"/><path d="M10 20v-4.4h4V20"/></g>`,
  upCircle: `<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 16.2V8M8.8 11 12 7.8 15.2 11"/></g>`,
  book: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 5.2c2.8-.8 5.4-.5 7.8 1v13c-2.4-1.5-5-1.8-7.8-1V5.2Z"/><path d="M19.8 5.2c-2.8-.8-5.4-.5-7.8 1v13c2.4-1.5 5-1.8 7.8-1V5.2Z"/><path d="M7 8.6c1.2-.1 2.3.1 3.2.6M7 11.6c1.2-.1 2.3.1 3.2.6M13.8 9.2c1-.5 2-.7 3.2-.6M13.8 12.2c1-.5 2-.7 3.2-.6"/></g>`,
  moon: `<path d="M19.5 14.6A8.1 8.1 0 0 1 9.4 4.5a8.2 8.2 0 1 0 10.1 10.1Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M15.5 4.6l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z" fill="currentColor"/>`,
  palette: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.6a8.4 8.4 0 1 0 0 16.8h1.5a2.1 2.1 0 0 0 0-4.2h-1.1a1.8 1.8 0 0 1 0-3.6h3.1a4.9 4.9 0 0 0 4.9-4.9c0-2.3-3.8-4.1-8.4-4.1Z"/><circle cx="7.7" cy="11.2" r=".9" fill="currentColor" stroke="none"/><circle cx="10.4" cy="7.7" r=".9" fill="currentColor" stroke="none"/><circle cx="14.5" cy="7.6" r=".9" fill="currentColor" stroke="none"/></g>`,
  camera: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.2h3l1.4-2.2h7.2L17 8.2h3a1.4 1.4 0 0 1 1.4 1.4v8.2A1.4 1.4 0 0 1 20 19.2H4a1.4 1.4 0 0 1-1.4-1.4V9.6A1.4 1.4 0 0 1 4 8.2Z"/><circle cx="12" cy="13.4" r="3.1"/></g>`,
  cloud: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.4 18.4h9.9a3.5 3.5 0 0 0 .5-6.9A5.4 5.4 0 0 0 7.4 9.7a4.5 4.5 0 0 0 0 8.7Z"/><path d="M12 15.8v-4.6M10 13l2-2 2 2"/></g>`,
  download: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v10.2M8 10.6l4 4 4-4"/><path d="M5 19.4h14"/></g>`,
  upload: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15.4V5.2M8 8.8l4-4 4 4"/><path d="M5 19.4h14"/></g>`,
  user: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.4"/><path d="M5.2 20c.6-3.7 3.2-5.7 6.8-5.7s6.2 2 6.8 5.7"/></g>`,
  papers: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="11" height="16" rx="1.6" transform="rotate(-8 10.5 12)"/><path d="M9 8.4l6.2-.8M10 11.6l6.2-.8M11 14.8l4.6-.6"/><path d="M18.4 7.4c.7 1.5.7 3 0 4.4"/></g>`,
  lighter: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="8" height="12" rx="1.8"/><path d="M10 8V5.6h4V8"/><path d="M12 2.6c.9.9 1.2 1.7 1.2 2.4a1.2 1.2 0 0 1-2.4 0c0-.7.3-1.5 1.2-2.4Z"/><path d="M8 14.4h8"/></g>`,
  bong: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13.6 3.4h4.2"/><path d="M15.7 3.4v6.2c0 1.6 2.5 2.7 2.5 5.5a4.4 4.4 0 0 1-8.8 0c0-2.8 2.5-3.9 2.5-5.5"/><path d="M9.4 15.2c1.7.9 4.4.9 6.2 0"/><path d="M13.6 19.6 14 22h2.6l.4-2.4"/></g>`,
  drink: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 6.4h10l-1 13.2a1.6 1.6 0 0 1-1.6 1.4h-4.8A1.6 1.6 0 0 1 8 19.6L7 6.4Z"/><path d="M7.6 11h8.8"/><path d="M12 6.4l2.2-3.2h2.4"/><path d="M11 14.2h2"/></g>`,
  truck: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.8 6.6h11.4v9.6H2.8z"/><path d="M14.2 9.4h3.6l2.6 3.2v3.6h-6.2V9.4Z"/><circle cx="7" cy="17.6" r="2"/><circle cx="17.2" cy="17.6" r="2"/></g>`,
  box: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7.6 12 4l8 3.6v9L12 20l-8-3.4v-9Z"/><path d="M4 7.6l8 3.4 8-3.4M12 11v9"/><path d="M8 5.8l8 3.4v3"/></g>`,
  register: `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8.4" width="16" height="9.6" rx="2"/><path d="M7 8.4V6.2h10v2.2"/><path d="M7.6 12h4.4M14.6 12h1.8M7.6 15h9.8"/><path d="M3.4 20.2h17.2"/></g>`,
};

function icon(name, extraClass = '') {
  const body = ICONS[name];
  if (!body) return '';
  return `<svg class="ico ${extraClass}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
}

// ---------------------------------------------------------------------------
// Plant, jar, and nug illustrations
// ---------------------------------------------------------------------------

function leafFan(x, y, rot, scale, c) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
    <g fill="${c.leafDark}">
      <path d="M0 0 C-4.6 -5 -4.2 -12.8 0 -18.8 C4.2 -12.8 4.6 -5 0 0Z" transform="rotate(-72) scale(.9)"/>
      <path d="M0 0 C-4.6 -5 -4.2 -12.8 0 -18.8 C4.2 -12.8 4.6 -5 0 0Z" transform="rotate(72) scale(.9)"/>
    </g>
    <g fill="${c.leaf}">
      <path d="M0 0 C-5.4 -6.5 -5 -17.5 0 -25.5 C5 -17.5 5.4 -6.5 0 0Z" transform="rotate(-37) scale(.92)"/>
      <path d="M0 0 C-5.4 -6.5 -5 -17.5 0 -25.5 C5 -17.5 5.4 -6.5 0 0Z" transform="rotate(37) scale(.92)"/>
      <path d="M0 0 C-6 -7.5 -5.6 -19 0 -28.5 C5.6 -19 6 -7.5 0 0Z"/>
    </g>
    <g fill="none" stroke="${c.leafLight}" stroke-width="1" stroke-linecap="round" opacity=".62">
      <path d="M0 -3 L0 -24"/>
      <path d="M0 -3 L0 -20" transform="rotate(-37)"/>
      <path d="M0 -3 L0 -20" transform="rotate(37)"/>
    </g>
  </g>`;
}

function topTierCrown(x, y, scale) {
  return `<g class="plant-crown" transform="translate(${x} ${y}) scale(${scale})">
    <path d="M-7 2 L-8 -4 L-3.5 -1 L0 -6 L3.5 -1 L8 -4 L7 2 Z" fill="#ffd764" stroke="#b47a1c" stroke-width=".9" stroke-linejoin="round"/>
    <rect x="-6.6" y="2" width="13.2" height="2" rx="1" fill="#e9ae35" stroke="#b47a1c" stroke-width=".7"/>
    <circle cx="0" cy="-6.4" r="1.15" fill="#fff3bd"/><circle cx="-8" cy="-4.4" r=".9" fill="#fff3bd"/><circle cx="8" cy="-4.4" r=".9" fill="#fff3bd"/>
  </g>`;
}

function potMotifSVG(style) {
  const a = style.accent;
  if (style.motif === 'vines') {
    return `<g fill="none" stroke="${a}" stroke-width="1.4" stroke-linecap="round" opacity=".74"><path d="M64 189 C70 184 74 184 78 179 C82 174 87 174 92 179"/><path d="M92 189 C96 185 100 185 103 181"/><path d="M70 178 C68 176 68 174 70 172 M80 176 C78 174 78 172 80 170 M96 179 C94 177 94 175 96 173"/><circle cx="85" cy="185" r="1.7" fill="${a}" stroke="none"/></g>`;
  }
  if (style.motif === 'sun') {
    return `<g fill="none" stroke="${a}" stroke-width="1.5" stroke-linecap="round" opacity=".82"><circle cx="85" cy="183" r="4.6"/><path d="M85 175.5 V177 M85 189 V190.5 M77.5 183 H79 M91 183 H92.5 M79.7 177.7 L80.8 178.8 M89.2 187.3 L90.3 188.4 M90.3 177.7 L89.2 178.8 M80.8 187.3 L79.7 188.4"/><path d="M68 185 C70 183 72 183 74 185 M96 185 C98 183 100 183 102 185"/></g>`;
  }
  if (style.motif === 'bands') {
    return `<path d="M56.5 176.5 H113.5 L112 183.5 H58 Z" fill="${a}" opacity=".5"/><path d="M58.8 188 H111.2 L110.5 191 H59.5 Z" fill="${a}" opacity=".34"/>`;
  }
  if (style.motif === 'dots') {
    return `<g fill="${a}" opacity=".58"><circle cx="72" cy="180" r="2"/><circle cx="85" cy="177" r="2.2"/><circle cx="98" cy="180" r="2"/><circle cx="78" cy="188" r="1.6"/><circle cx="92" cy="188" r="1.6"/></g>`;
  }
  if (style.motif === 'comb') {
    return `<g fill="none" stroke="${a}" stroke-width="1.5" stroke-linejoin="round" opacity=".66"><path d="M85 177 L90.5 180.2 V186.6 L85 189.8 L79.5 186.6 V180.2 Z"/><path d="M70 181.4 L74.5 178.8 V184.2 M100 181.4 L95.5 178.8 V184.2"/></g>`;
  }
  if (style.motif === 'stars') {
    return `<g fill="${a}" opacity=".82"><path d="M72 176.8 L73.2 179.2 L75.6 180.4 L73.2 181.6 L72 184 L70.8 181.6 L68.4 180.4 L70.8 179.2 Z"/><path d="M98 178.2 L99 180.2 L101 181.2 L99 182.2 L98 184.2 L97 182.2 L95 181.2 L97 180.2 Z"/><circle cx="85" cy="184.6" r="1.3"/><circle cx="79" cy="188" r=".9"/><circle cx="91" cy="187" r=".9"/></g>`;
  }
  if (style.motif === 'flakes') {
    return `<g fill="none" stroke="${a}" stroke-width="1.25" stroke-linecap="round" opacity=".82"><path d="M85 177.5 V189.5 M80.5 180 L89.5 187 M89.5 180 L80.5 187"/><path d="M70 185 H76 M73 182 V188"/></g>`;
  }
  return '';
}

function cola(x, y, scale, rot, c) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
    <g fill="${c.leaf}">
      <path d="M-4 -15 C-14 -17 -20 -24 -21 -33 C-13 -31 -6 -25 -3 -17Z"/>
      <path d="M4 -20 C13 -22 18 -28 19 -35 C11 -33 6 -28 3 -21Z"/>
    </g>
    <ellipse cx="0" cy="-15" rx="10.5" ry="17" fill="${c.budDark}"/>
    <ellipse cx="-4" cy="-19" rx="6.5" ry="11" fill="${c.bud}"/>
    <ellipse cx="4.5" cy="-11" rx="6.8" ry="10.5" fill="${c.bud}"/>
    <ellipse cx="0" cy="-28" rx="5.8" ry="8.5" fill="${c.budLight}"/>
    <ellipse cx="-1" cy="-19" rx="3.2" ry="7" fill="${c.budLight}" opacity=".62"/>
    <g fill="none" stroke="${c.hair}" stroke-width="1.3" stroke-linecap="round" opacity=".86">
      <path d="M-6 -25 q-2 2 -1 4"/><path d="M6 -20 q2 2 1 4"/><path d="M-5 -12 q-2 2 -1 4"/><path d="M3 -8 q2 1 2 4"/>
    </g>
    <g fill="#fff7db" opacity=".82">
      <circle cx="-3" cy="-30" r="1.1"/><circle cx="4" cy="-24" r="1"/><circle cx="-6" cy="-17" r="1"/><circle cx="2" cy="-13" r="1.1"/><circle cx="6" cy="-6" r=".9"/>
    </g>
  </g>`;
}

function plantSVG(strainId, ripe, progress, uid, potStyle = 'clay', topTier = false) {
  const c = (STRAINS[strainId] || STRAINS.lemon).colors;
  const pot = POT_STYLES[potStyle] || POT_STYLES.clay;
  const p = clamp(progress, 0, 0.9999);
  const stage = ripe ? 3 : p < 0.3 ? 0 : p < 0.64 ? 1 : 2;

  const defs = `<defs>
    <linearGradient id="potBody-${uid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${pot.body[0]}"/><stop offset=".55" stop-color="${pot.body[1]}"/><stop offset="1" stop-color="${pot.body[2]}"/></linearGradient>
    <linearGradient id="potRim-${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pot.rim[0]}"/><stop offset="1" stop-color="${pot.rim[1]}"/></linearGradient>
    <radialGradient id="glow-${uid}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${c.bud}" stop-opacity=".64"/><stop offset=".55" stop-color="${c.budLight}" stop-opacity=".26"/><stop offset="1" stop-color="${c.budLight}" stop-opacity="0"/></radialGradient>
  </defs>`;

  const shadow = `<ellipse cx="85" cy="201" rx="43" ry="5.5" fill="rgba(60,45,25,.16)"/>`;
  const potBack = `<path d="M53 165 H117 L110 196 Q109 200 104 200 H66 Q61 200 60 196 Z" fill="url(#potBody-${uid})"/><path d="M95 165 H117 L110 196 Q109 200 104 200 H95 Z" fill="${pot.shade}"/>${potMotifSVG(pot)}`;
  const potFront = `<rect x="48" y="151" width="74" height="15" rx="6" fill="url(#potRim-${uid})"/><rect x="52.5" y="153" width="65" height="3.4" rx="1.7" fill="${pot.shine}"/><g transform="translate(85 159)" fill="${pot.accent}" opacity=".88"><path d="M0 3.5 C-4.8 -.5 -3.8 -3.4 -1.5 -3.2 C-.5 -3.1 0 -2.2 0 -1.8 C0 -2.2 .5 -3.1 1.5 -3.2 C3.8 -3.4 4.8 -.5 0 3.5Z"/></g>`;

  let glow = '';
  let plant = '';
  let sparkles = '';

  if (stage === 0) {
    plant = `
      <g fill="none" stroke="${c.leafDark}" stroke-width="3.6" stroke-linecap="round"><path d="M85 158 Q83 147 85 137"/></g>
      ${leafFan(85, 139, -68, 0.5, c)}
      ${leafFan(85, 139, 68, 0.5, c)}
      ${leafFan(85, 136, 0, 0.48, c)}${topTier ? topTierCrown(85, 118, 0.72) : ''}`;
  } else if (stage === 1) {
    plant = `
      <g fill="none" stroke-linecap="round">
        <path d="M85 158 C84 141 86 123 85 106" stroke="${c.leafDark}" stroke-width="4.6"/>
        <path d="M85 154 C84 139 86 123 85 108" stroke="${c.leaf}" stroke-width="2" opacity=".7"/>
      </g>
      ${leafFan(85, 141, -74, 0.62, c)}
      ${leafFan(85, 141, 74, 0.66, c)}
      ${leafFan(85, 124, -58, 0.82, c)}
      ${leafFan(85, 124, 58, 0.8, c)}
      ${leafFan(85, 110, -34, 0.7, c)}
      ${leafFan(85, 110, 34, 0.68, c)}
      ${leafFan(85, 107, 0, 0.84, c)}${topTier ? topTierCrown(85, 78, 0.8) : ''}`;
  } else if (stage === 2) {
    const t = clamp((p - 0.64) / 0.36, 0, 1);
    const topScale = 0.5 + 0.34 * t;
    const sideScale = 0.36 + 0.28 * t;
    plant = `
      <g fill="none" stroke-linecap="round">
        <path d="M85 158 C84 140 86 116 84 93" stroke="${c.leafDark}" stroke-width="4.8"/>
        <path d="M85 154 C84 138 86 116 84 95" stroke="${c.leaf}" stroke-width="2" opacity=".7"/>
        <path d="M85 123 C78 119 72 115 68 111" stroke="${c.leafDark}" stroke-width="4"/>
        <path d="M85 124 C93 120 99 116 103 112" stroke="${c.leafDark}" stroke-width="4"/>
      </g>
      ${leafFan(85, 141, -74, 0.6, c)}
      ${leafFan(85, 141, 74, 0.64, c)}
      ${leafFan(85, 125, -56, 0.8, c)}
      ${leafFan(85, 125, 56, 0.78, c)}
      ${leafFan(85, 110, -44, 0.68, c)}
      ${leafFan(85, 110, 44, 0.66, c)}
      ${leafFan(84, 101, 0, 0.66, c)}
      ${cola(68, 112, sideScale, -24, c)}
      ${cola(103, 113, sideScale * 0.96, 23, c)}
      ${cola(84, 96, topScale, 0, c)}${topTier ? topTierCrown(84, 96 - 35 * topScale - 5, 0.82) : ''}`;
  } else {
    glow = `<circle class="plant-glow" cx="85" cy="94" r="66" fill="url(#glow-${uid})"/>`;
    plant = `
      <g fill="none" stroke-linecap="round">
        <path d="M85 158 C83 134 87 108 84 82" stroke="${c.leafDark}" stroke-width="5.4"/>
        <path d="M85 154 C83 132 87 108 84 84" stroke="${c.leaf}" stroke-width="2.2" opacity=".72"/>
        <path d="M85 122 C76 118 67 112 63 104" stroke="${c.leafDark}" stroke-width="4.6"/>
        <path d="M85 123 C94 119 102 113 107 106" stroke="${c.leafDark}" stroke-width="4.6"/>
      </g>
      ${leafFan(85, 140, -76, 0.66, c)}
      ${leafFan(85, 140, 76, 0.7, c)}
      ${leafFan(85, 123, -58, 0.9, c)}
      ${leafFan(85, 123, 58, 0.86, c)}
      ${leafFan(85, 108, -40, 0.76, c)}
      ${leafFan(85, 108, 40, 0.74, c)}
      ${leafFan(84, 86, -48, 0.48, c)}
      ${leafFan(84, 86, 48, 0.46, c)}
      ${cola(63, 103, 0.86, -26, c)}
      ${cola(108, 105, 0.9, 25, c)}
      ${cola(84, 74, 1.08, 0, c)}${topTier ? topTierCrown(84, 30, 0.95) : ''}`;

    const spark = (x, y, s, delay) => `<g transform="translate(${x} ${y})"><g class="spark" style="animation-delay:${delay}s"><path d="M0 -5.2 L1.3 -1.3 L5.2 0 L1.3 1.3 L0 5.2 L-1.3 1.3 L-5.2 0 L-1.3 -1.3Z" fill="#fff6d2" transform="scale(${s})"/></g></g>`;
    sparkles = `${spark(121, 62, 0.9, 0)}${spark(49, 86, 0.7, 0.45)}${spark(125, 122, 0.62, 0.9)}${spark(50, 54, 0.55, 1.25)}`;
  }

  const artKey = `${strainId}:${ripe ? 'r' : stage}:${pot.id}${topTier ? ':t' : ''}`;
  return `<svg class="plant-svg" data-art="${artKey}" viewBox="0 0 170 208" aria-hidden="true" focusable="false">${defs}${shadow}${glow}${potBack}<g class="plant-body">${plant}</g>${potFront}${sparkles}</svg>`;
}

function nugSVG(strainId) {
  const c = STRAINS[strainId].colors;
  return `<svg viewBox="0 0 56 56" aria-hidden="true" focusable="false">
    <circle cx="28" cy="29" r="22" fill="rgba(255,255,255,.38)"/>
    <g transform="translate(28 30)">
      <path d="M-2 -14 C-12 -17 -17 -23 -18 -30 C-9 -28 -3 -23 0 -16Z" fill="${c.leaf}"/>
      <path d="M3 -15 C12 -18 17 -24 18 -31 C10 -29 4 -24 1 -17Z" fill="${c.leafLight}"/>
      <ellipse cx="-8" cy="5" rx="9" ry="11" fill="${c.budDark}"/>
      <ellipse cx="8" cy="6" rx="9" ry="11" fill="${c.bud}"/>
      <ellipse cx="0" cy="-3" rx="11" ry="13" fill="${c.bud}"/>
      <ellipse cx="-3" cy="-8" rx="6" ry="8" fill="${c.budLight}"/>
      <ellipse cx="7" cy="4" rx="4" ry="7" fill="${c.budLight}" opacity=".55"/>
      <g fill="none" stroke="${c.hair}" stroke-width="1.4" stroke-linecap="round" opacity=".86">
        <path d="M-7 0 q-3 2 -2 5"/><path d="M5 -4 q3 2 2 5"/><path d="M-2 8 q-2 2 -1 5"/><path d="M8 10 q2 2 2 4"/>
      </g>
      <g fill="#fff7db" opacity=".82">
        <circle cx="-4" cy="-11" r="1.3"/><circle cx="4" cy="-3" r="1.2"/><circle cx="-8" cy="1" r="1.1"/><circle cx="3" cy="7" r="1.2"/><circle cx="11" cy="8" r="1"/>
      </g>
    </g>
  </svg>`;
}

function jarSVG(strainId, count) {
  const c = STRAINS[strainId].colors;
  const full = count > 0;
  return `<svg class="jar-svg" viewBox="0 0 56 66" aria-hidden="true" focusable="false">
    <ellipse cx="28" cy="61" rx="17" ry="3" fill="rgba(70,55,30,.12)"/>
    <rect x="19" y="5" width="18" height="9" rx="3.5" fill="#d9aa7d" stroke="#b9845b" stroke-width="1.4"/>
    <rect x="22" y="2.5" width="12" height="4.2" rx="2.1" fill="#ecc39a"/>
    <rect x="10" y="13" width="36" height="46" rx="12" fill="${full ? '#fbf3e2' : '#f1eadc'}" stroke="#cdbfa4" stroke-width="1.5"/>
    ${full ? `
      <rect x="13.5" y="28" width="29" height="28" rx="9" fill="${c.budSoft}"/>
      <circle cx="20" cy="36" r="5.5" fill="${c.budDark}"/>
      <circle cx="31" cy="34" r="6.5" fill="${c.bud}"/>
      <circle cx="39" cy="40" r="5.5" fill="${c.bud}"/>
      <circle cx="24" cy="45" r="6.5" fill="${c.bud}"/>
      <circle cx="34" cy="46" r="6" fill="${c.budDark}"/>
      <circle cx="27" cy="36" r="4.2" fill="${c.budLight}"/>
      <circle cx="34" cy="43" r="3.4" fill="${c.budLight}" opacity=".85"/>
      <g fill="none" stroke="${c.hair}" stroke-width="1.1" stroke-linecap="round" opacity=".8">
        <path d="M22 35 q-2 2 -1 4"/><path d="M34 34 q2 2 1 4"/><path d="M30 46 q2 1 1 4"/>
      </g>` : ''}
    <rect x="15" y="21" width="4" height="20" rx="2" fill="#fff" opacity=".5"/>
    <rect x="17" y="35" width="22" height="15" rx="4.5" fill="#fffaf0" stroke="rgba(87,70,40,.15)" stroke-width="1"/>
    <path d="M28 48.5 C22.5 45.5 22.5 39.5 27.2 38.4 C32.4 39.4 34 44.8 28 48.5Z" fill="${full ? c.budDark : '#b9b09d'}"/>
    <path d="M28 48.5 C27 45 26 42 24.4 40.4" fill="none" stroke="#fffaf0" stroke-width="1" stroke-linecap="round" opacity=".65"/>
    <path d="M14 24 C14 19 17 16 22 15" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".65"/>
  </svg>`;
}

function jointSVG(strainId) {
  const c = STRAINS[strainId].colors;
  return `<svg class="jar-svg joint-svg" viewBox="0 0 56 66" aria-hidden="true" focusable="false">
    <ellipse cx="28" cy="58" rx="21" ry="4" fill="rgba(70,55,30,.12)"/>
    <g transform="rotate(-24 28 33)">
      <rect x="6" y="26" width="40" height="14" rx="6.5" fill="#fffaf0" stroke="#d8c9ab" stroke-width="1.5"/>
      <rect x="33" y="26" width="13" height="14" rx="6" fill="${c.budSoft}" stroke="${c.budDark}" stroke-width="1.4"/>
      <path d="M11 26.5v13M15.5 26v14" stroke="#d8c9ab" stroke-width="1.5" fill="none"/>
      <path d="M20 29.5c7 2.4 12 2.4 18 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7" stroke-linecap="round"/>
      <circle cx="39.5" cy="33" r="2.1" fill="${c.bud}"/>
    </g>
    <path d="M42 18c2.6.6 4.2 2.4 4.4 4.8M43 9.5c4.2 1 6.8 3.8 7.2 7.6" fill="none" stroke="#fffaf0" stroke-width="2.2" stroke-linecap="round" opacity=".95"/>
    <g fill="#fff7db" opacity=".9"><circle cx="15" cy="16" r="1.6"/><circle cx="46" cy="49" r="1.4"/><circle cx="11" cy="45" r="1.2"/></g>
  </svg>`;
}

function sceneBackdropSVG() {
  return `<svg class="scene-svg" viewBox="0 0 900 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="sceneSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#c6e2d8"/><stop offset=".44" stop-color="#e8ead1"/><stop offset=".76" stop-color="#f8dfba"/><stop offset="1" stop-color="#edc9a2"/>
      </linearGradient>
      <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#fff3c4" stop-opacity=".95"/><stop offset=".45" stop-color="#ffd98c" stop-opacity=".45"/><stop offset="1" stop-color="#ffd98c" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="glassShine" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="sceneFloor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#a97952" stop-opacity="0"/><stop offset="1" stop-color="#9c6c46" stop-opacity=".38"/>
      </linearGradient>
    </defs>
    <rect width="900" height="460" fill="url(#sceneSky)"/>
    <circle cx="752" cy="88" r="125" fill="url(#sunGlow)"/>
    <circle cx="752" cy="88" r="38" fill="#ffe2a0" opacity=".9"/>
    <g class="cloud cloud-a" fill="#fffaf0" opacity=".5">
      <ellipse cx="196" cy="92" rx="56" ry="14"/><ellipse cx="230" cy="82" rx="36" ry="17"/><ellipse cx="166" cy="84" rx="28" ry="11"/>
    </g>
    <g class="cloud cloud-b" fill="#fffaf0" opacity=".4">
      <ellipse cx="562" cy="64" rx="44" ry="11"/><ellipse cx="594" cy="56" rx="28" ry="13"/>
    </g>
    <path d="M0 356 Q140 300 292 340 T620 326 Q760 292 900 332 L900 460 L0 460Z" fill="#aac9ad" opacity=".75"/>
    <path d="M0 394 Q190 342 352 380 T700 368 Q800 350 900 372 L900 460 L0 460Z" fill="#8fb493" opacity=".72"/>
    <g fill="#7da385" opacity=".6">
      <circle cx="112" cy="358" r="27"/><circle cx="144" cy="368" r="19"/><rect x="124" y="368" width="6" height="30" rx="3"/>
      <circle cx="806" cy="346" r="25"/><circle cx="778" cy="360" r="17"/><rect x="792" y="362" width="6" height="30" rx="3"/>
    </g>
    <g fill="none" stroke="#fff8e9" stroke-linecap="round">
      <path d="M-30 470 L-30 160 Q450 -120 930 160 L930 470" stroke-width="16" opacity=".4"/>
      <path d="M-30 470 L-30 160 Q450 -120 930 160 L930 470" stroke-width="3" opacity=".78"/>
      <path d="M42 470 L42 144 Q450 -82 858 144 L858 470" stroke-width="3" opacity=".28"/>
      <path d="M0 288 H900" stroke-width="7" opacity=".24"/>
      <path d="M0 288 H900" stroke-width="2" opacity=".34"/>
      <g stroke-width="6" opacity=".22">
        <path d="M180 470 L180 66"/><path d="M330 470 L330 -8"/><path d="M450 470 L450 -40"/><path d="M570 470 L570 -8"/><path d="M720 470 L720 66"/>
      </g>
      <g stroke-width="1.5" opacity=".3">
        <path d="M180 470 L180 66"/><path d="M330 470 L330 -8"/><path d="M450 470 L450 -40"/><path d="M570 470 L570 -8"/><path d="M720 470 L720 66"/>
      </g>
    </g>
    <polygon points="92,0 212,0 46,460 0,460 0,310" fill="url(#glassShine)" opacity=".55"/>
    <polygon points="618,0 696,0 540,460 486,460" fill="url(#glassShine)" opacity=".32"/>
    <g fill="#4f7a59" opacity=".42">
      <path d="M0 0 C46 6 66 30 78 58 C50 52 22 36 0 12Z"/>
      <path d="M0 46 C30 48 48 62 58 86 C34 82 14 70 0 54Z"/>
      <path d="M900 0 C850 8 830 32 818 62 C848 54 878 38 900 12Z"/>
      <path d="M900 56 C868 60 848 74 838 98 C864 92 884 80 900 64Z"/>
    </g>
    <g fill="#fff1b8">
      <circle class="mote m1" cx="92" cy="180" r="3"/><circle class="mote m2" cx="824" cy="214" r="2.5"/><circle class="mote m3" cx="650" cy="404" r="2.5"/>
      <circle class="mote m4" cx="44" cy="380" r="2"/><circle class="mote m5" cx="862" cy="398" r="3"/><circle class="mote m6" cx="470" cy="38" r="2"/>
    </g>
    <rect y="370" width="900" height="90" fill="url(#sceneFloor)"/>
  </svg>`;
}

// ---------------------------------------------------------------------------
// Sound (tiny synthesized chimes, no audio files)
// ---------------------------------------------------------------------------

// Web Audio tones are normalized from -1 to 1. These tiny sine waves need a boost to be easy to hear on small speakers.
// Music keeps a gentler boost so its notes mix cleanly. Sound effects get a bigger boost so short chimes are clear.
const AUDIO_BOOST = 5;
const SFX_BOOST = 14;

const SOUNDS = {
  harvest: [[523.25, 0, 0.14, 'triangle', 0.055], [783.99, 0.08, 0.2, 'triangle', 0.045]],
  coin: [[880, 0, 0.09, 'sine', 0.04], [1174.66, 0.06, 0.13, 'sine', 0.038]],
  order: [[659.25, 0, 0.12, 'sine', 0.045], [783.99, 0.09, 0.12, 'sine', 0.04], [1046.5, 0.18, 0.26, 'sine', 0.045]],
  vip: [[587.33, 0, 0.14, 'triangle', 0.05], [739.99, 0.1, 0.14, 'triangle', 0.05], [880, 0.2, 0.14, 'triangle', 0.05], [1174.66, 0.3, 0.34, 'sine', 0.055]],
  upgrade: [[392, 0, 0.18, 'triangle', 0.05], [523.25, 0.08, 0.2, 'triangle', 0.045], [659.25, 0.16, 0.28, 'triangle', 0.04]],
  level: [[523.25, 0, 0.16, 'triangle', 0.055], [659.25, 0.12, 0.16, 'triangle', 0.05], [783.99, 0.24, 0.16, 'triangle', 0.05], [1046.5, 0.36, 0.42, 'sine', 0.05]],
  select: [[659.25, 0, 0.07, 'sine', 0.028]],
  error: [[220, 0, 0.12, 'sine', 0.035], [185, 0.1, 0.16, 'sine', 0.03]],
  pop: [[440, 0, 0.06, 'sine', 0.028]],
};

function resumeAudio() {
  if (!audioCtx || audioCtx.state === 'running') return null;
  try {
    const result = audioCtx.resume();
    if (result && typeof result.catch === 'function') result.catch(() => {});
    return result;
  } catch {
    return null;
  }
}

function ensureAudio() {
  if (audioCtx) {
    resumeAudio();
    return audioCtx;
  }
  const AudioClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioClass) return null;
  try {
    audioCtx = new AudioClass();
  } catch {
    audioCtx = null;
  }
  resumeAudio();
  return audioCtx;
}

function playTone(ctx, freq, delay, duration, type, volume) {
  const sfx = clamp(Number(state?.audio?.sfxVolume ?? 0.7), 0, 1);
  if (sfx <= 0) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume * sfx * SFX_BOOST), start + 0.014);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.04);
}

function webAudioPattern(pattern) {
  const ctx = ensureAudio();
  if (!ctx) return null;
  for (const [freq, delay, duration, type, volume] of pattern) {
    playTone(ctx, freq, delay, duration, type, volume);
  }
  return ctx;
}

function webAudioStatus(cb) {
  const ctx = ensureAudio();
  if (!ctx) {
    cb('missing');
    return;
  }
  if (ctx.state === 'running') {
    cb('running');
    return;
  }
  let settled = false;
  const report = (status) => {
    if (settled) return;
    settled = true;
    cb(status);
  };
  const check = () => report(ctx.state === 'running' ? 'running' : 'blocked');
  try {
    const result = ctx.resume();
    if (result && typeof result.then === 'function') result.then(check, check);
    setTimeout(check, 600);
  } catch {
    report('blocked');
  }
}

// Short sound effects are small WAV clips played by an audio element. This works even when Web Audio is blocked.
const SFX_SAMPLE_RATE = 44100;
const sfxClipSources = new Map();
const activeClips = new Set();

function waveSample(type, phase) {
  if (type === 'triangle') return (2 / Math.PI) * Math.asin(Math.sin(phase));
  if (type === 'square') return Math.sin(phase) >= 0 ? 1 : -1;
  if (type === 'sawtooth') return 2 * (phase / (2 * Math.PI) - Math.floor(phase / (2 * Math.PI) + 0.5));
  return Math.sin(phase);
}

function tonesToWavBytes(patterns) {
  const notes = Array.isArray(patterns[0]) ? patterns : [patterns];
  let total = 0.05;
  for (const [freq, delay, duration] of notes) total = Math.max(total, delay + duration + 0.05);
  const length = Math.max(1, Math.ceil(total * SFX_SAMPLE_RATE));
  const samples = new Float32Array(length);
  for (const [freq, delay, duration, type, volume] of notes) {
    const start = Math.floor(delay * SFX_SAMPLE_RATE);
    const count = Math.ceil((duration + 0.04) * SFX_SAMPLE_RATE);
    const top = Math.max(0.0001, volume * SFX_BOOST);
    for (let i = 0; i < count && start + i < length; i += 1) {
      const t = i / SFX_SAMPLE_RATE;
      let gain;
      if (t < 0.014) gain = 0.0001 * Math.pow(top / 0.0001, t / 0.014);
      else gain = top * Math.pow(0.0001 / top, Math.min(1, (t - 0.014) / Math.max(0.001, duration - 0.014)));
      if (t > duration) gain *= Math.max(0, 1 - (t - duration) / 0.04);
      samples[start + i] += waveSample(type, 2 * Math.PI * freq * t) * gain;
    }
  }
  let peak = 0;
  for (let i = 0; i < length; i += 1) peak = Math.max(peak, Math.abs(samples[i]));
  const trim = peak > 0.95 ? 0.95 / peak : 1;
  const dataSize = length * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  const writeText = (offset, text) => { for (let i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i)); };
  writeText(0, 'RIFF'); view.setUint32(4, 36 + dataSize, true); writeText(8, 'WAVE');
  writeText(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, SFX_SAMPLE_RATE, true); view.setUint32(28, SFX_SAMPLE_RATE * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  writeText(36, 'data'); view.setUint32(40, dataSize, true);
  for (let i = 0; i < length; i += 1) {
    const value = clamp(samples[i] * trim, -1, 1);
    view.setInt16(44 + i * 2, Math.max(-32768, Math.min(32767, Math.round(value * 32767))), true);
  }
  return new Uint8Array(buffer);
}

function bytesToBase64(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

function sfxClipSourcesFor(key, pattern) {
  if (!sfxClipSources.has(key)) {
    const bytes = tonesToWavBytes(pattern);
    const sources = [];
    try {
      if (typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        sources.push(URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' })));
      }
    } catch {
      // The data URL below still works.
    }
    sources.push(`data:audio/wav;base64,${bytesToBase64(bytes)}`);
    sfxClipSources.set(key, sources);
  }
  return sfxClipSources.get(key);
}

// Try each clip source in turn. A blocked or broken clip moves to the next source, then to Web Audio.
function playClip(key, pattern, onPlaying, onFail) {
  if (typeof Audio !== 'function') return false;
  const sources = sfxClipSourcesFor(key, pattern);
  const volume = clamp(Number(state?.audio?.sfxVolume ?? 0.7), 0, 1);
  const trySource = (index) => {
    if (index >= sources.length) {
      if (onFail) onFail();
      return;
    }
    let clip;
    try {
      clip = new Audio(sources[index]);
    } catch {
      trySource(index + 1);
      return;
    }
    clip.preload = 'auto';
    clip.volume = volume;
    // Keep a strong reference while the clip plays. Some browsers drop a detached audio element before it finishes.
    activeClips.add(clip);
    let settled = false;
    const release = () => { activeClips.delete(clip); };
    const succeeded = () => {
      if (settled) return;
      settled = true;
      if (onPlaying) onPlaying();
    };
    const failed = () => {
      if (settled) return;
      settled = true;
      release();
      trySource(index + 1);
    };
    clip.addEventListener('playing', succeeded, { once: true });
    clip.addEventListener('ended', release, { once: true });
    clip.addEventListener('error', failed, { once: true });
    setTimeout(release, 6000);
    try {
      const started = clip.play();
      if (started && typeof started.then === 'function') started.then(succeeded, failed);
      else setTimeout(succeeded, 0);
    } catch {
      failed();
    }
  };
  trySource(0);
  return true;
}

function startSfx(key, pattern, opts = {}) {
  const sfx = clamp(Number(state?.audio?.sfxVolume ?? 0.7), 0, 1);
  if (sfx <= 0) return;
  const backup = () => {
    if (opts.onFallback) opts.onFallback();
    webAudioPattern(pattern);
  };
  if (!playClip(key, pattern, opts.onPlaying, backup)) backup();
}

function playSound(name, opts) {
  if (titleOpen || !state || !state.sound) return;
  const pattern = SOUNDS[name];
  if (!pattern) return;
  startSfx(`sfx:${name}`, pattern, opts);
}

function runSoundCheck() {
  const say = (text) => {
    const el = document.getElementById('audio-test-status');
    if (el) el.textContent = text;
  };
  if (!state || !state.sound) {
    say('Sound effects are off. Turn them on first.');
    return;
  }
  const sfx = clamp(Number(state?.audio?.sfxVolume ?? 0.7), 0, 1);
  if (sfx <= 0) {
    say('Sound volume is at 0%. Move the Sound volume slider right, then try again.');
    return;
  }
  say('Sending a chime…');
  let answered = false;
  unlockAudio();
  playSound('order', {
    onPlaying: () => {
      if (answered) return;
      answered = true;
      say('Chime sent to your browser. Still silent? Check device volume and the tab mute icon.');
    },
    onFallback: () => {
      if (answered) return;
      answered = true;
      say('Audio player blocked. Trying the backup sound…');
      webAudioStatus((status) => {
        if (status === 'running') say('Backup sound sent to your browser. Still silent? Check device volume and site sound settings.');
        else say('This browser is blocking sound on this page. Allow sound for this site, then try again.');
      });
    },
  });
}

// Soft sounds for each pet: Snooze's sleepy hum, Puff's little woof, Muffin's meow, and Nibbles' chirp.
const PET_SOUNDS = {
  sloth: [[294, 0, 0.3, 'sine', 0.045], [330, 0.22, 0.36, 'sine', 0.04]],
  rollPet: [[392, 0, 0.12, 'triangle', 0.038], [523.25, 0.1, 0.2, 'sine', 0.032]],
  kitchenPet: [[523.25, 0, 0.15, 'sine', 0.036], [659.25, 0.12, 0.2, 'sine', 0.03]],
  headPet: [[783.99, 0, 0.08, 'sine', 0.03], [987.77, 0.07, 0.12, 'sine', 0.028]],
};
const PET_SOUND_ALIASES = { cat: 'kitchenPet', pup: 'rollPet', hamster: 'headPet' };
const PET_TAP_KEYS = ['sloth', 'rollPet', 'kitchenPet', 'headPet'];

function playPetSound(petId) {
  if (titleOpen || !state || !state.sound || !state.audio?.pets) return;
  const key = PET_SOUND_ALIASES[petId] || petId;
  const pattern = PET_SOUNDS[key];
  if (!pattern) return;
  startSfx(`pet:${key}`, pattern);
}

// ---------------------------------------------------------------------------
// Jukebox music (soft synthesized loops, no audio files)
// ---------------------------------------------------------------------------

const NOTE_HZ = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196, A3: 220,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25,
};

// Each track is a small looping pattern. `melody` and `bass` hold one note name (or null) per step.
const MUSIC_TRACKS = {
  porch: {
    name: 'Sunny Porch', desc: 'Warm plucks with a gentle bounce.', icon: 'sun', step: 0.36, wave: 'triangle',
    melody: ['E4', null, 'G4', 'A4', 'G4', null, 'E4', null, 'D4', null, 'E4', 'G4', 'A4', null, 'G4', null, 'E4', null, 'G4', 'A4', 'C5', null, 'A4', 'G4', 'E4', null, 'D4', 'E4', 'G4', null, null, null],
    bass: ['C3', null, null, null, null, null, null, null, 'F3', null, null, null, null, null, null, null, 'G3', null, null, null, null, null, null, null, 'C3', null, null, null, null, null, null, null],
  },
  lullaby: {
    name: "Sloth's Lullaby", desc: 'Slow, sleepy notes for a quiet shop.', icon: 'moon', step: 0.58, wave: 'sine',
    melody: ['C4', null, null, 'E4', null, null, 'G4', null, null, 'E4', null, null, 'D4', null, null, 'E4', null, null, 'C4', null, null, 'A3', null, null, 'G3', null, null, null, null, null, null],
    bass: ['C3', null, null, null, null, null, null, null, 'F3', null, null, null, null, null, null, null, 'C3', null, null, null, null, null, null, null, 'G3', null, null, null, null, null, null, null],
  },
  rainy: {
    name: 'Rainy Window', desc: 'Mellow, steady keys with a soft hush.', icon: 'bloom', step: 0.44, wave: 'triangle',
    melody: ['A4', null, 'G4', null, 'E4', null, 'D4', 'E4', null, 'G4', null, 'E4', 'D4', null, 'C4', null, 'D4', null, 'E4', null, 'G4', null, 'A4', null, 'G4', null, 'E4', null, 'D4', null, 'C4', null],
    bass: ['A3', null, null, null, null, null, null, null, 'F3', null, null, null, null, null, null, null, 'C3', null, null, null, null, null, null, null, 'G3', null, null, null, null, null, null, null],
  },
  morning: {
    name: 'Morning Sprouts', desc: 'Bright little plucks for a fresh start.', icon: 'leaf', step: 0.32, wave: 'triangle',
    melody: ['C5', null, 'E5', null, 'D5', null, 'C5', 'A4', null, 'G4', 'A4', null, 'C5', null, 'D5', null],
    bass: ['C3', null, null, null, 'F3', null, null, null, 'G3', null, null, null, 'C3', null, null, null],
  },
  embers: {
    name: 'Evening Embers', desc: 'Warm, slow notes for the last cup.', icon: 'star', step: 0.5, wave: 'sine',
    melody: ['A4', null, 'C5', 'B4', 'A4', null, 'E4', null, 'G4', null, 'A4', null, 'E4', 'D4', null, null],
    bass: ['A3', null, null, null, 'F3', null, null, null, 'C3', null, null, null, 'G3', null, null, null],
  },
};

const music = { timer: 0, trackId: null, step: 0, nextAt: 0 };

function musicAllowed() {
  return Boolean(state && state.sound && state.audio && state.audio.music && (state.upgrades.jukebox || 0) > 0);
}

function stopMusic() {
  if (music.timer) clearInterval(music.timer);
  music.timer = 0;
  music.trackId = null;
  music.step = 0;
}

function scheduleMusicStep(ctx, track, step, at) {
  const mv = clamp(Number(state?.audio?.musicVolume ?? 0.55), 0, 1);
  if (mv <= 0) return;
  const notes = [];
  const mel = track.melody[step];
  if (mel && NOTE_HZ[mel]) notes.push([NOTE_HZ[mel], track.wave, 0.05, track.step * 1.7]);
  const bass = track.bass[step];
  if (bass && NOTE_HZ[bass]) notes.push([NOTE_HZ[bass], 'sine', 0.045, track.step * 3.4]);
  for (const [freq, wave, volume, dur] of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, at);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(Math.max(0.0001, volume * mv * AUDIO_BOOST), at + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(at);
    osc.stop(at + dur + 0.05);
  }
}

function startMusic(trackId) {
  const ctx = audioCtx;
  const track = MUSIC_TRACKS[trackId];
  if (!ctx || !track) return;
  stopMusic();
  music.trackId = trackId;
  music.step = 0;
  music.nextAt = ctx.currentTime + 0.12;
  music.timer = setInterval(() => {
    if (!audioCtx || audioCtx.state !== 'running' || !musicAllowed()) return;
    if (music.nextAt < audioCtx.currentTime - 0.5) music.nextAt = audioCtx.currentTime + 0.05;
    let guard = 0;
    while (music.nextAt < audioCtx.currentTime + 0.3 && guard < 4) {
      guard += 1;
      const current = MUSIC_TRACKS[music.trackId];
      if (!current) return;
      scheduleMusicStep(audioCtx, current, music.step % current.melody.length, music.nextAt);
      music.step += 1;
      music.nextAt += current.step;
    }
  }, 120);
}

// Start, stop, or switch the jukebox tune so it always matches the current settings.
function syncMusic() {
  const trackId = state?.audio?.track;
  if (!musicAllowed() || !audioCtx || audioCtx.state !== 'running') {
    if (music.timer) stopMusic();
    return;
  }
  if (music.trackId !== trackId || !music.timer) startMusic(trackId);
}

// Browsers only allow sound after a tap or key press. Unlock audio and start music when that happens.
function unlockAudio() {
  const ctx = ensureAudio();
  if (ctx && ctx.state !== 'running' && typeof ctx.resume === 'function') {
    try {
      const result = ctx.resume();
      if (result && typeof result.then === 'function') result.then(syncMusic).catch(() => {});
    } catch {
      // The next tap will try again.
    }
  }
  syncMusic();
}

// ---------------------------------------------------------------------------
// Toasts and floating effects
// ---------------------------------------------------------------------------

function showToast(html, { tone = 'info', iconName = null, duration = 3200 } = {}) {
  if (titleOpen) return;
  while (els.toasts.children.length >= 3) els.toasts.firstElementChild.remove();
  const el = document.createElement('div');
  el.className = `toast tone-${tone}`;
  el.innerHTML = `${iconName ? icon(iconName) : ''}<span>${html}</span>`;
  els.toasts.appendChild(el);
  setTimeout(() => {
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 280);
  }, duration);
}

function floatText(x, y, html, tone = '', iconName = null) {
  const el = document.createElement('div');
  el.className = `float-text${tone ? ` is-${tone}` : ''}`;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.innerHTML = `${iconName ? icon(iconName) : ''}<span>${html}</span>`;
  els.fx.appendChild(el);
  setTimeout(() => el.remove(), 1600);
}

function burstLeaves(x, y, colors) {
  const palette = [colors.bud, colors.leaf, colors.budLight, colors.leafLight];
  for (let i = 0; i < 7; i += 1) {
    const el = document.createElement('i');
    el.className = 'leaf-bit';
    const angle = (-Math.PI / 2) + (Math.random() - 0.5) * 2.3;
    const dist = 34 + Math.random() * 54;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.background = palette[i % palette.length];
    el.style.setProperty('--dx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
    el.style.setProperty('--dy', `${(Math.sin(angle) * dist).toFixed(1)}px`);
    el.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 320)}deg`);
    el.style.animationDelay = `${Math.round(Math.random() * 50)}ms`;
    els.fx.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }
}

function celebrate(count = 24) {
  if (titleOpen) return;
  const colors = ['#f2c64d', '#7fae72', '#e79b7d', '#b49bd8', '#8fbfae', '#f6e3b4'];
  for (let i = 0; i < count; i += 1) {
    const el = document.createElement('span');
    el.className = 'confetti';
    const delay = Math.random() * 0.35;
    const duration = 2.1 + Math.random() * 1.3;
    el.style.setProperty('--x', `${Math.round(Math.random() * 100)}vw`);
    el.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 170)}px`);
    el.style.setProperty('--dur', `${duration.toFixed(2)}s`);
    el.style.setProperty('--delay', `${delay.toFixed(2)}s`);
    el.style.setProperty('--rot', `${Math.round(360 + Math.random() * 540)}deg`);
    el.style.setProperty('--c', colors[i % colors.length]);
    el.innerHTML = icon(i % 3 === 0 ? 'leaf' : i % 3 === 1 ? 'star' : 'leaf');
    els.fx.appendChild(el);
    setTimeout(() => el.remove(), (duration + delay + 0.15) * 1000);
  }
}

function announceLevels(before, after) {
  if (!after || after <= before) return;
  const gains = unlocksBetween(before, after);
  const items = gains.flatMap((gain) => gain.items.map((item) => item.label));
  const parts = [`<strong>Level ${after} — ${escapeHTML(levelTitle(after))}!</strong>`];
  if (items.length) parts.push(`New: ${escapeHTML(items.join(', '))}.`);
  else parts.push('Every level makes your shop a little stronger.');
  showToast(parts.join(' '), { tone: 'level', iconName: 'star', duration: items.length > 3 ? 6800 : 5400 });
  playSound('level');
  celebrate(26);
}

// Orders already at the counter when the game loads stay quiet. Only new VIP arrivals get a notice.
function initKnownOrders() {
  const orders = state && Array.isArray(state.orders) ? state.orders : [];
  knownOrderIds = new Set(orders.filter((o) => o && !o.pending).map((o) => o.id));
  const foodOrders = state && state.kitchen && Array.isArray(state.kitchen.orders) ? state.kitchen.orders : [];
  knownFoodIds = new Set(foodOrders.filter((o) => o && !o.pending).map((o) => o.id));
}

// What a VIP wants, in words, for arrival notices and the guest book.
function vipWantsText(order) {
  const strain = STRAINS[order.strainId] || STRAINS.lemon;
  if (order.kind === 'basket') {
    const dish = DISHES[order.dishId];
    return `${order.qty} × ${strain.name} jars, ${order.jointQty} rolled joint${order.jointQty === 1 ? '' : 's'}, and ${order.treatQty} × ${dish ? dish.name : 'treats'}`;
  }
  if (order.food) {
    const dish = DISHES[order.dishId];
    return `${order.qty} × ${strain.short} ${dish ? dish.name : 'treats'}`;
  }
  return `${order.qty} × ${strain.name} ${order.kind === 'joint' ? 'joints' : 'buds'}`;
}

function vipArrivalToast(order, vip) {
  const tip = Math.max(0, Math.floor(Number(order.tip) || 0));
  showToast(`<strong>VIP guest ${escapeHTML(order.customer.name)} is here!</strong> ${escapeHTML(vip.role)} wants ${escapeHTML(vipWantsText(order))}${tip > 0 ? ` and will leave a ${formatNumber(tip)} coin tip` : ''}.`, { tone: 'vip', iconName: 'star', duration: 6200 });
  playSound('vip');
}

function showVipRegularToast(info) {
  const vip = info && info.vipId ? getVip(info.vipId) : null;
  if (!vip || !info.regularNow) return;
  showToast(`<strong>${escapeHTML(vip.name)} is now a regular!</strong> Perk unlocked: ${escapeHTML(vip.perk ? vip.perk.label : '')}.`, { tone: 'vip', iconName: 'star', duration: 6400 });
  playSound('level');
}

function noteOrderArrivals() {
  if (!state) return;
  const active = (state.orders || []).filter((o) => o && !o.pending);
  const ids = new Set(active.map((o) => o.id));
  for (const id of [...knownOrderIds]) if (!ids.has(id)) knownOrderIds.delete(id);
  for (const order of active) {
    if (knownOrderIds.has(order.id)) continue;
    knownOrderIds.add(order.id);
    const vip = order.vipId ? getVip(order.vipId) : null;
    if (vip) {
      room.onVipArrive(order);
      vipArrivalToast(order, vip);
      continue;
    }
    const special = order.specialId ? getSpecialGuest(order.specialId) : null;
    if (special) {
      room.onSpecialArrive(order);
      showToast(`<strong>${escapeHTML(special.name)} stopped by!</strong> ${escapeHTML(special.role)} wants ${escapeHTML(vipWantsText(order))}.`, { tone: 'special', iconName: 'store', duration: 5200 });
    }
  }
}

// Kitchen VIPs get the same hello as counter VIPs.
function noteFoodVipArrivals() {
  if (!state || !state.kitchen) return;
  const active = (state.kitchen.orders || []).filter((o) => o && !o.pending);
  const ids = new Set(active.map((o) => o.id));
  for (const id of [...knownFoodIds]) if (!ids.has(id)) knownFoodIds.delete(id);
  for (const order of active) {
    if (knownFoodIds.has(order.id)) continue;
    knownFoodIds.add(order.id);
    const vip = order.vipId ? getVip(order.vipId) : null;
    if (!vip) continue;
    vipArrivalToast(order, vip);
  }
}

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------

function renderHeader(previous = { coins: null, buds: null }) {
  const buds = totalBuds(state);
  const lvl = levelInfo(state.xp);
  const xpPct = lvl.isMax ? 100 : clamp((lvl.into / lvl.need) * 100, 0, 100);
  const soundLabel = state.sound ? 'Mute sound' : 'Turn sound on';
  const coinBump = previous.coins !== null && state.coins > previous.coins ? ' is-bumped' : '';
  const budBump = previous.buds !== null && buds > previous.buds ? ' is-bumped' : '';
  const shopName = state.shop?.name || 'Moss & Mellow';
  const badge = getShopBadge(state);
  const reputation = getReputation(state);

  patchHTML(els.topbar, `
    <div class="brand" aria-label="${escapeHTML(shopName)}">
      <span class="brand-mark" title="${escapeHTML(reputation.rank.name)}">${icon(badge.badge)}</span>
      <span class="brand-text">
        <span class="brand-name">${escapeHTML(shopName)}</span>
        <span class="brand-tag">a cozy bud farm &amp; shop</span>
      </span>
    </div>
    <div class="stats">
      <div class="stat-pill stat-coins${coinBump}" title="Coins">
        <span class="stat-icon">${icon('coin')}</span>
        <span class="stat-copy"><span class="stat-label">Coins</span><strong>${formatNumber(state.coins)}</strong></span>
      </div>
      <div class="stat-pill stat-buds${budBump}" title="Buds in your jars">
        <span class="stat-icon">${icon('jar')}</span>
        <span class="stat-copy"><span class="stat-label">Buds</span><strong>${formatNumber(buds)}</strong></span>
      </div>
      <div class="level-pill" title="${lvl.isMax ? 'You reached the highest level.' : `${formatNumber(lvl.into)} of ${formatNumber(lvl.need)} XP toward level ${lvl.level + 1}`}">
        <span class="level-badge"><span>Lv</span><strong>${lvl.level}</strong></span>
        <span class="level-copy">
          <span class="level-row"><strong>${escapeHTML(lvl.title)}</strong><span>${lvl.isMax ? 'Top level' : `${formatNumber(lvl.into)} / ${formatNumber(lvl.need)} XP`}</span></span>
          <span class="level-bar" aria-hidden="true"><i style="width:${xpPct.toFixed(1)}%"></i></span>
        </span>
      </div>
    </div>
    <div class="top-actions">
      <button class="icon-btn" type="button" data-action="photo" aria-label="Take a photo" title="Take a photo">${icon('camera')}</button>
      <button class="icon-btn" type="button" data-action="customize" aria-label="Customize look" title="Customize look">${icon('palette')}</button>
      <button class="icon-btn" type="button" data-action="audio" aria-label="Settings" title="Settings">${icon('sliders')}</button>
      <button class="icon-btn" type="button" data-action="sound" aria-label="${soundLabel}" title="${soundLabel}" aria-pressed="${state.sound}">${icon(state.sound ? 'soundOn' : 'soundOff')}</button>
      <button class="icon-btn icon-btn-help" type="button" data-action="help" aria-label="How to play" title="How to play">?</button>
    </div>`);
}

// ---------------------------------------------------------------------------
// Greenhouse
// ---------------------------------------------------------------------------

function getRipeKey(now) {
  let key = `${state.unlockedPots}:`;
  for (let i = 0; i < state.unlockedPots; i += 1) {
    key += state.plots[i] && isPlotRipe(state, state.plots[i], now) ? '1' : '0';
  }
  return key;
}

// ---------------------------------------------------------------------------
// Pixel grow room
// ---------------------------------------------------------------------------

const ROOM_FONT = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '010', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
  '+': ['000', '010', '111', '010', '000'],
  '-': ['000', '000', '111', '000', '000'],
  '!': ['010', '010', '010', '000', '010'],
  '&': ['011', '100', '010', '101', '011'],
  '.': ['000', '000', '000', '000', '010'],
  ',': ['000', '000', '000', '010', '100'],
  "'": ['010', '010', '000', '000', '000'],
  '?': ['111', '001', '011', '000', '010'],
  ':': ['000', '010', '000', '010', '000'],
  'A': ['010', '101', '111', '101', '101'],
  'B': ['110', '101', '110', '101', '110'],
  'C': ['111', '100', '100', '100', '111'],
  'D': ['110', '101', '101', '101', '110'],
  'E': ['111', '100', '110', '100', '111'],
  'F': ['111', '100', '110', '100', '100'],
  'G': ['011', '100', '101', '101', '011'],
  'H': ['101', '101', '111', '101', '101'],
  'I': ['111', '010', '010', '010', '111'],
  'J': ['001', '001', '001', '101', '111'],
  'K': ['101', '101', '110', '101', '101'],
  'L': ['100', '100', '100', '100', '111'],
  'M': ['101', '111', '111', '101', '101'],
  'N': ['101', '111', '111', '111', '101'],
  'O': ['111', '101', '101', '101', '111'],
  'P': ['111', '101', '111', '100', '100'],
  'Q': ['111', '101', '101', '111', '001'],
  'R': ['110', '101', '110', '101', '101'],
  'S': ['111', '100', '111', '001', '111'],
  'T': ['111', '010', '010', '010', '010'],
  'U': ['101', '101', '101', '101', '111'],
  'V': ['101', '101', '101', '101', '010'],
  'W': ['101', '101', '111', '111', '101'],
  'X': ['101', '101', '010', '101', '101'],
  'Y': ['101', '101', '010', '010', '010'],
  'Z': ['111', '001', '010', '100', '111'],
  ' ': ['000', '000', '000', '000', '000'],
};

const ROOM_WIDE = {
  kind: 'wide', W: 280, H: 84, wallH: 11, bottomWall: 80,
  mat: { x: 5, y: 15, w: 101, h: 65 },
  pots: [[22, 34], [56, 34], [90, 34], [22, 63], [56, 63], [90, 63]],
  tileR: 11, potR: 6, workDx: 11, workDy: 7, hitR: 13,
  shelf: { x: 146, y: 3, w: 52, jarY: 9, slots: 8, front: [170, 17] },
  table: { x: 112, y: 19, w: 30, h: 27, front: [127, 50], crate: { x: 118, y: 23, w: 18, h: 12 } },
  counter: { x: 206, y: 28, w: 11, h: 36, staff: [201, 47], reg: { x: 208, y: 38, w: 7, h: 8 } },
  spots: [[233, 40], [233, 60]],
  rug: { x: 222, y: 18, w: 54, h: 60 },
  door: { x0: 252, x1: 276, inside: [265, 70], start: [265, 86], mat: { x: 258, y: 71, w: 14, h: 7 } },
  browse: [[252, 35], [270, 36], [246, 70], [268, 62]],
  displays: [{ x: 246, y: 21, w: 12, h: 7 }],
  windows: [{ x: 16, y: 2, w: 36, h: 6 }, { x: 58, y: 2, w: 36, h: 6 }],
  sign: { x: 199, y: 2, w: 57, h: 8 },
  frame: { x: 2, y: 3, w: 8, h: 6 },
  growerHome: [102, 74],
  tea: { x: 150, y: 57, w: 30, h: 16, worker: [165, 77] },
  bike: { home: [223, 78], bike: [236, 77], crate: { x: 210, y: 74, w: 8, h: 5 }, out: [[244, 75], [264, 72], [264, 86]] },
  cashier: { home: [200, 52], route: [[199, 66], [204, 79]] },
  pets: { area: { x0: 224, y0: 24, x1: 274, y1: 72 }, home: { sloth: [246, 48] }, bed: [236, 29] },
  decor: {
    lanterns: [[102, 3], [121, 2], [140, 3]],
    frames: [{ x: 258, y: 3, w: 7, h: 5 }, { x: 268, y: 3, w: 7, h: 5 }],
    tank: { x: 222, y: 11, w: 18, h: 15 },
    jukebox: { x: 262, y: 13, w: 14, h: 13 },
  },
  bt: {
    home: [127, 50],
    shelfRoute: [[147, 48], [153, 30], [170, 17]],
    counterRoute: [[187, 22], [196, 38], [201, 47]],
    crateRoute: [[188, 48], [152, 48], [127, 50]],
  },
  // Doorway to the garden kitchen, and the walk from it to the jar shelf.
  kitchenDoor: { x0: 186, x1: 204, inside: [195, 79], toShelf: [[195, 79], [186, 52], [176, 26], [170, 17]] },
  // Doorway to the rolling room, and the walk from it to the jar shelf.
  rolleryDoor: { x0: 128, x1: 146, inside: [137, 79], toShelf: [[137, 79], [137, 56], [156, 40], [163, 26], [170, 17]] },
};

const ROOM_COMPACT = {
  kind: 'compact', W: 176, H: 96, wallH: 11, bottomWall: 90,
  mat: { x: 4, y: 14, w: 66, h: 74 },
  pots: [[15, 32], [35, 32], [55, 32], [15, 64], [35, 64], [55, 64]],
  tileR: 9, potR: 5, workDx: 11, workDy: 7, hitR: 9,
  shelf: { x: 66, y: 3, w: 40, jarY: 9, slots: 6, front: [94, 17] },
  table: { x: 74, y: 16, w: 24, h: 22, front: [86, 44], crate: { x: 79, y: 20, w: 14, h: 11 } },
  counter: { x: 114, y: 28, w: 10, h: 28, staff: [108, 43], reg: { x: 116, y: 35, w: 6, h: 7 } },
  spots: [[139, 42], [139, 61]],
  rug: { x: 128, y: 16, w: 46, h: 66 },
  door: { x0: 150, x1: 172, inside: [161, 80], start: [161, 98], mat: { x: 155, y: 80, w: 12, h: 7 } },
  browse: [[149, 31], [168, 33], [149, 69], [140, 70]],
  displays: [{ x: 158, y: 22, w: 12, h: 7 }],
  windows: [],
  sign: { x: 108, y: 2, w: 66, h: 8 },
  frame: { x: 31, y: 3, w: 8, h: 6 },
  growerHome: [66, 78],
  tea: { x: 101, y: 64, w: 24, h: 16, worker: [113, 84] },
  bike: { home: [145, 88], bike: [134, 86], crate: { x: 119, y: 84, w: 8, h: 5 }, out: [[148, 86], [161, 86], [161, 97]] },
  cashier: { home: [106, 47], route: [[99, 50], [96, 82], [108, 87], [114, 88]] },
  pets: { area: { x0: 130, y0: 24, x1: 172, y1: 78 }, home: { sloth: [136, 50] }, bed: [160, 54] },
  decor: {
    lanterns: [[5, 2], [14, 2], [23, 2]],
    frames: [{ x: 43, y: 3, w: 7, h: 5 }, { x: 54, y: 3, w: 7, h: 5 }],
    tank: { x: 127, y: 16, w: 14, h: 12 },
    jukebox: { x: 159, y: 13, w: 13, h: 13 },
  },
  bt: {
    home: [86, 44],
    shelfRoute: [[101, 44], [103, 34], [94, 17]],
    counterRoute: [[103, 22], [108, 32], [108, 43]],
    crateRoute: [[103, 42], [96, 44], [86, 44]],
  },
  kitchenDoor: { x0: 4, x1: 22, inside: [13, 88], toShelf: [[13, 88], [13, 80], [67, 80], [67, 48], [102, 48], [103, 22], [94, 17]] },
  rolleryDoor: { x0: 70, x1: 88, inside: [79, 88], toShelf: [[79, 88], [79, 56], [100, 40], [103, 22], [94, 17]] },
};

function roomPx(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function roomDisc(g, cx, cy, r, color) {
  g.fillStyle = color;
  const ri = Math.max(0, Math.round(r));
  const cxr = Math.round(cx);
  const cyr = Math.round(cy);
  for (let dy = -ri; dy <= ri; dy += 1) {
    const half = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)));
    g.fillRect(cxr - half, cyr + dy, half * 2 + 1, 1);
  }
}

function roomRound(g, x, y, w, h, color, r = 2) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const rr = Math.max(0, Math.min(r, Math.floor(w / 2), Math.floor(h / 2)));
  g.fillStyle = color;
  g.fillRect(x + rr, y, w - rr * 2, h);
  g.fillRect(x, y + rr, w, h - rr * 2);
}

function roomTextWidth(text, scale = 1) {
  return String(text).length * 4 * scale - scale;
}

function roomText(g, text, x, y, color, scale = 1) {
  let cx = Math.round(x);
  const top = Math.round(y);
  g.fillStyle = color;
  for (const ch of String(text)) {
    const glyph = ROOM_FONT[ch] || ROOM_FONT[String(ch).toUpperCase()] || ROOM_FONT[' '];
    for (let row = 0; row < 5; row += 1) {
      for (let col = 0; col < 3; col += 1) {
        if (glyph[row][col] === '1') g.fillRect(cx + col * scale, top + row * scale, scale, scale);
      }
    }
    cx += 4 * scale;
  }
}

function roomJar(g, x, y, cols, w = 4, h = 5) {
  x = Math.round(x); y = Math.round(y);
  roomPx(g, x, y, w, 1, '#7a5638');
  roomPx(g, x, y + 1, w, h - 1, cols.bud);
  roomPx(g, x, y + 2, 1, Math.max(1, h - 3), cols.budLight);
  roomPx(g, x + w - 1, y + 2, 1, h - 2, cols.budDark);
  roomPx(g, x, y + h - 1, w, 1, cols.budDark);
  // Pretty Jars adds a tie-dye cloth dot and a wax seal that turns gold at higher levels.
  const jarsLvl = state && state.upgrades ? (state.upgrades.jars || 0) : 0;
  if (jarsLvl > 0) {
    const seal = jarsLvl >= 5 ? '#f4c553' : jarsLvl >= 3 ? '#e9a45f' : '#e57f97';
    roomPx(g, x + Math.floor(w / 2) - 1, y, 2, 1, seal);
    roomPx(g, x, y + Math.floor(h / 2), 1, 1, jarsLvl % 2 ? '#9ad0c8' : '#fff4d6');
  }
}

// Filled oval, used for round rugs and cushions in the rooms.
function roomEllipse(g, cx, cy, rx, ry, color) {
  const cxr = Math.round(cx); const cyr = Math.round(cy);
  g.fillStyle = color;
  for (let dy = -ry; dy <= ry; dy += 1) {
    const half = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.0001))));
    if (half > 0) g.fillRect(cxr - half, cyr + dy, half * 2 + 1, 1);
  }
}

function roomJoint(g, x, y, cols, len = 7) {
  x = Math.round(x); y = Math.round(y);
  roomPx(g, x, y, len, 2, '#f8f0de');
  roomPx(g, x, y, len, 1, '#fffaf0');
  roomPx(g, x + len - 2, y, 2, 2, cols.bud);
  roomPx(g, x, y, 1, 2, '#caa36a');
}

function roomLine(g, x0, y0, x1, y1, color) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0); const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1; const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (let guard = 0; guard < 90; guard += 1) {
    roomPx(g, x0, y0, 1, 1, color);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

// Walk an actor along its path at a steady speed. Shop customers and head shop guests share it.
function stepWalker(e, speed, dt) {
  e.moving = false;
  if (!e.path.length) return true;
  let remaining = speed * dt;
  while (remaining > 0 && e.path.length) {
    const p = e.path[0];
    const dx = p[0] - e.x; const dy = p[1] - e.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= remaining + 0.001) {
      e.x = p[0]; e.y = p[1]; e.path.shift(); remaining -= dist;
      if (Math.abs(dx) > 0.3) e.facing = dx > 0 ? 1 : -1;
    } else {
      e.x += (dx / dist) * remaining; e.y += (dy / dist) * remaining;
      if (Math.abs(dx) > 0.3) e.facing = dx > 0 ? 1 : -1;
      remaining = 0;
      e.moving = true;
      return false;
    }
  }
  return e.path.length === 0;
}

// Walk along a list of waypoints. f is 0..1 of the total distance.
function pointAlong(points, f) {
  if (!points || !points.length) return [0, 0];
  const t = clamp(f, 0, 1);
  let total = 0;
  const legs = [];
  for (let i = 1; i < points.length; i += 1) {
    const len = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    legs.push(len);
    total += len;
  }
  if (total <= 0) return [points[0][0], points[0][1]];
  let left = t * total;
  for (let i = 0; i < legs.length; i += 1) {
    if (left <= legs[i] || i === legs.length - 1) {
      const k = legs[i] > 0 ? clamp(left / legs[i], 0, 1) : 1;
      return [points[i][0] + (points[i + 1][0] - points[i][0]) * k, points[i][1] + (points[i + 1][1] - points[i][1]) * k];
    }
    left -= legs[i];
  }
  return [points[points.length - 1][0], points[points.length - 1][1]];
}

// Worker looks: each worker has a default outfit, and players can pick a look for each one.
const WORKER_OUTFITS = [
  { id: 'default', name: 'Classic' },
  { id: 'moss', name: 'Moss', shirt: '#e6f0df', apron: '#6f996c', accent: '#4f7b59' },
  { id: 'terra', name: 'Clay', shirt: '#fbe6d8', apron: '#c96a52', accent: '#ad5a3f' },
  { id: 'berry', name: 'Berry', shirt: '#f7e2ee', apron: '#b7658f', accent: '#95517b' },
  { id: 'lavender', name: 'Lilac', shirt: '#eee6f7', apron: '#8a76b3', accent: '#6f5aa0' },
  { id: 'ocean', name: 'Ocean', shirt: '#e3f0f7', apron: '#5f8fa8', accent: '#467a96' },
  { id: 'honey', name: 'Honey', shirt: '#fbf0d2', apron: '#d9a441', accent: '#b98628' },
  { id: 'rose', name: 'Rose', shirt: '#fbe5e1', apron: '#d98c8c', accent: '#b76c6c' },
  { id: 'ink', name: 'Ink', shirt: '#e4e6ea', apron: '#4f5663', accent: '#3b414c' },
];
const WORKER_HAIRS = [
  { id: 'default', name: 'Classic' },
  { id: 'chestnut', name: 'Chestnut', color: '#7a4a30' },
  { id: 'cocoa', name: 'Cocoa', color: '#4a3324' },
  { id: 'gold', name: 'Golden', color: '#d9ae62' },
  { id: 'auburn', name: 'Auburn', color: '#b5563d' },
  { id: 'ink', name: 'Ink', color: '#2f2b2a' },
  { id: 'silver', name: 'Silver', color: '#cfd3d0' },
  { id: 'plum', name: 'Plum', color: '#5d3f66' },
  { id: 'mint', name: 'Mint', color: '#5f9a8a' },
];
const WORKER_SKINS = [
  { id: 'default', name: 'Classic' },
  { id: 'porcelain', name: 'Porcelain', color: '#f6d8bd' },
  { id: 'peach', name: 'Peach', color: '#f0c39a' },
  { id: 'honey', name: 'Honey', color: '#e3b07a' },
  { id: 'tan', name: 'Tan', color: '#c98d63' },
  { id: 'brown', name: 'Brown', color: '#9a6549' },
  { id: 'deep', name: 'Deep', color: '#6b4634' },
];
const WORKER_HATS = [
  { id: 'default', name: 'Role hat' },
  { id: 'none', name: 'No hat' },
  { id: 'bun', name: 'Bun' },
  { id: 'cap', name: 'Cap' },
  { id: 'straw', name: 'Straw hat' },
  { id: 'chef', name: 'Chef hat' },
];
const ROLLER_APRONS = ['#8a76b3', '#5f8fa8', '#c9795a', '#6f996c'];
const ROLLER_HAIR = ['#3f3350', '#5a3b2a', '#7a4a30', '#2f3b2f'];
const WORKER_LOOK_DEFAULTS = {
  grower: { shirt: '#f1e3c3', pants: '#5d7d5d', hair: '#7a5233', skin: '#f0c39a', apron: '#6f996c', hat: 'straw' },
  cashier: { shirt: '#f6ead0', pants: '#4f5a52', hair: '#8a4a34', skin: '#e8b58c', apron: '#3f6b55', hat: 'cap', hatColor: '#3f6b55' },
  keeper: { shirt: '#f6e6ca', pants: '#6a5648', hair: '#5b3b2a', skin: '#f0c39a', apron: '#b86d4c', hat: 'bun' },
  rider: { shirt: '#9cc7b8', pants: '#46566a', hair: '#4a3324', skin: '#e8b58c', hat: 'cap', hatColor: '#d97a54' },
  chef: { shirt: '#fbf1dc', pants: '#5b4a3a', hair: '#4a3324', skin: '#e8b58c', apron: '#c96a52', hat: 'chef' },
  sous: { shirt: '#eef3e2', pants: '#4f5f4c', hair: '#7a4a30', skin: '#f0c39a', apron: '#6f996c', hat: 'cap', hatColor: '#7fa36a' },
  courier: { shirt: '#f6e6ca', pants: '#4f5f4c', hair: '#5b3b2a', skin: '#f0c39a', hat: 'cap', hatColor: '#7fa36a' },
  runner: { shirt: '#e6eef6', pants: '#4b5563', hair: '#5a3b2a', skin: '#f0c39a', apron: '#5b86a6', hat: 'cap', hatColor: '#5b86a6' },
  hsCashier: { shirt: '#f3e3c8', pants: '#4f5a52', hair: '#6b4433', skin: '#e8b58c', apron: '#b56a8a', hat: 'cap', hatColor: '#b56a8a' },
  hsStocker: { shirt: '#dfe9d3', pants: '#4f5f4c', hair: '#7a4a30', skin: '#f0c39a', apron: '#7f8f5a', hat: 'bun' },
};
for (let i = 0; i < 4; i += 1) {
  WORKER_LOOK_DEFAULTS[`roller${i + 1}`] = {
    shirt: '#efe4f6', pants: '#565a78', hair: ROLLER_HAIR[i], skin: i === 2 ? '#d9a47c' : '#e8b58c', apron: ROLLER_APRONS[i], hat: 'bun',
  };
}

function workerHired(id) {
  if (!state) return false;
  const up = state.upgrades || {};
  if (id === 'grower') return (up.grower || 0) > 0;
  if (id === 'cashier') return (up.cashier || 0) > 0;
  if (id === 'keeper') return (up.keeper || 0) > 0;
  if (id === 'rider') return (up.rider || 0) > 0;
  if (id === 'chef') return (up.chef || 0) > 0;
  if (id === 'sous') return (up.sousChef || 0) > 0;
  if (id === 'courier') return (up.foodRider || 0) > 0;
  if (id === 'runner') return (up.jarRunner || 0) > 0 && rolleryActive(state);
  if (id === 'hsCashier') return headShopBuilt(state) && (up.hsCashier || 0) > 0;
  if (id === 'hsStocker') return headShopBuilt(state) && (up.hsStocker || 0) > 0;
  if (id.startsWith('roller')) return (up.rollery || 0) > 0 && rolleryActive(state) && Number(id.slice(6)) <= rollerCount(state);
  return false;
}

const PET_CUSTOMIZATION = [
  { id: 'sloth', name: UPGRADES.sloth.name, short: 'Snooze', role: 'Slow, smiley, and always ready for a nap.', icon: 'sloth' },
  { id: 'rollPet', name: UPGRADES.rollPet.name, short: 'Puff', role: 'Keeps the rolling crew quick.', icon: 'pets' },
  { id: 'kitchenPet', name: UPGRADES.kitchenPet.name, short: 'Muffin', role: 'Keeps the kitchen crew quick.', icon: 'cat' },
  { id: 'headPet', name: UPGRADES.headPet.name, short: 'Nibbles', role: 'Keeps the head shop crew quick.', icon: 'hamster' },
];

// Each pet has five coat palettes. Hamster coats also set the beanie colour.
const PET_COATS = {
  sloth: [
    { id: 'default', name: 'Warm Tan', colors: ['#a78e72', '#7d6a52', '#ecdec5', '#5f4f3d', '#f6edd8'] },
    { id: 'cocoa', name: 'Cocoa', colors: ['#8a6a4e', '#614836', '#e8d2b7', '#453427', '#f8efdc'] },
    { id: 'cloud', name: 'Cloud', colors: ['#c9c3b7', '#9d978c', '#f2eee6', '#77726a', '#ffffff'] },
    { id: 'moss', name: 'Moss', colors: ['#8ba37e', '#647b59', '#dfe9d3', '#4e6346', '#f5f7e6'] },
    { id: 'rose', name: 'Rose', colors: ['#c8959d', '#9f6a75', '#f4dfe2', '#7d4e58', '#fff3f4'] },
  ],
  rollPet: [
    { id: 'default', name: 'Warm Gold', colors: ['#e0b07a', '#bf8a55', '#f8e6c8', '#4a3324', '#c96a52'] },
    { id: 'cocoa', name: 'Cocoa', colors: ['#8a5f42', '#684430', '#ead2b4', '#38261d', '#5f8a52'] },
    { id: 'cloud', name: 'Cloud', colors: ['#e9e3d8', '#c3bdb1', '#fffaf0', '#4a4038', '#6f8db0'] },
    { id: 'moss', name: 'Moss', colors: ['#94a77c', '#71855f', '#eef1d9', '#3c3a2a', '#c96a52'] },
    { id: 'rose', name: 'Rose', colors: ['#dba3ac', '#b57a87', '#fbe7e7', '#5a3a3e', '#7d8b5a'] },
  ],
  kitchenPet: [
    { id: 'default', name: 'Midnight', colors: ['#272731', '#191922', '#3f3f52', '#f4a3b4', '#f2879e'] },
    { id: 'cocoa', name: 'Cocoa', colors: ['#6b4a37', '#4a3125', '#8a6249', '#f2b09b', '#e28476'] },
    { id: 'cloud', name: 'Cloud', colors: ['#d7d4ce', '#a9a59e', '#f2efea', '#f4b6bd', '#ef9aa6'] },
    { id: 'moss', name: 'Moss', colors: ['#75856b', '#53624d', '#93a387', '#f2b3a8', '#e29188'] },
    { id: 'rose', name: 'Rose', colors: ['#c48a99', '#986174', '#dcaebe', '#f6c4cc', '#ef98aa'] },
  ],
  headPet: [
    { id: 'default', name: 'Honey Orange', colors: ['#e9a95f', '#cf8a45', '#f8e8cc', '#f0b2a8', '#5f93b4', '#467391'] },
    { id: 'cocoa', name: 'Cocoa', colors: ['#b98152', '#98633b', '#f1dcbc', '#e6ad9e', '#8a5a44', '#684230'] },
    { id: 'cloud', name: 'Cloud', colors: ['#e8e2d6', '#c4beb2', '#fffaf0', '#f2b6b8', '#8fa9bd', '#6f899e'] },
    { id: 'moss', name: 'Moss', colors: ['#a9b88a', '#869968', '#eff2d9', '#eab7a4', '#6f996c', '#527a50'] },
    { id: 'rose', name: 'Rose', colors: ['#e0a5a0', '#c17d7d', '#fbe6da', '#f0adb5', '#b56a8a', '#8e4d69'] },
  ],
};

const PET_ACCESSORY_OPTIONS = [
  { id: 'none', name: 'None' },
  { id: 'bandana', name: 'Bandana' },
  { id: 'flower', name: 'Flower' },
  { id: 'bow', name: 'Bow' },
  { id: 'crown', name: 'Flower crown' },
  { id: 'shades', name: 'Round shades' },
  { id: 'peace', name: 'Peace collar' },
  { id: 'leaf', name: 'Leaf hat' },
];

function petLook(id) {
  const aliases = { cat: 'kitchenPet', pup: 'rollPet', hamster: 'headPet' };
  const key = aliases[id] || id;
  const petId = PET_LOOK_IDS.includes(key) ? key : 'sloth';
  const saved = state && state.petLooks && state.petLooks[petId] ? state.petLooks[petId] : {};
  const coats = PET_COATS[petId] || PET_COATS.sloth;
  const coat = coats.find((item) => item.id === saved.coat) || coats[0];
  const accessory = PET_ACCESSORY_IDS.includes(saved.accessory) ? saved.accessory : 'none';
  return { coatId: coat.id, coatName: coat.name, colors: coat.colors, accessory };
}

const WORKER_CUSTOMIZATION = [
  { id: 'grower', name: 'Greenhouse Grower', short: 'Grower', role: 'Trims ripe plants for you.', icon: 'shears' },
  { id: 'cashier', name: 'Counter Cashier', short: 'Cashier', role: 'Packs ready orders at the counter.', icon: 'bell' },
  { id: 'keeper', name: 'Tea Keeper', short: 'Tea Keeper', role: 'Pours warm tea for guests.', icon: 'teacup' },
  { id: 'rider', name: 'Delivery Rider', short: 'Rider', role: 'Bikes online orders to friends.', icon: 'bike' },
  { id: 'chef', name: 'Head Chef', short: 'Head Chef', role: 'Cooks each food order in the kitchen.', icon: 'chef' },
  { id: 'sous', name: 'Assistant Chef', short: 'Assistant', role: 'Fetches jars, preps, and packs boxes.', icon: 'sous' },
  { id: 'courier', name: 'Kitchen Courier', short: 'Courier', role: 'Delivers boxed food to friends.', icon: 'courier' },
  { id: 'runner', name: 'Jar Runner', short: 'Jar Runner', role: 'Keeps the rolling trays stocked with jars.', icon: 'jar' },
  { id: 'roller1', name: 'Joint Roller 1', short: 'Roller 1', role: 'Rolls joints at rolling table 1.', icon: 'joint' },
  { id: 'roller2', name: 'Joint Roller 2', short: 'Roller 2', role: 'Rolls joints at rolling table 2.', icon: 'joint' },
  { id: 'roller3', name: 'Joint Roller 3', short: 'Roller 3', role: 'Rolls joints at rolling table 3.', icon: 'joint' },
  { id: 'roller4', name: 'Joint Roller 4', short: 'Roller 4', role: 'Rolls joints at rolling table 4.', icon: 'joint' },
  { id: 'hsCashier', name: 'Head Shop Cashier', short: 'Shop Cashier', role: 'Rings up guests at the head shop counter.', icon: 'register' },
  { id: 'hsStocker', name: 'Head Shop Stocker', short: 'Stocker', role: 'Unloads trucks and fills shelves at the head shop.', icon: 'box' },
];

function workerLook(id) {
  const d = WORKER_LOOK_DEFAULTS[id] || WORKER_LOOK_DEFAULTS.grower;
  const src = state && state.workers && state.workers[id] ? state.workers[id] : {};
  const outfitId = WORKER_OUTFIT_IDS.includes(src.outfit) ? src.outfit : 'default';
  const hairId = WORKER_HAIR_IDS.includes(src.hair) ? src.hair : 'default';
  const skinId = WORKER_SKIN_IDS.includes(src.skin) ? src.skin : 'default';
  const hatId = WORKER_HAT_IDS.includes(src.hat) ? src.hat : 'default';
  const outfit = WORKER_OUTFITS.find((o) => o.id === outfitId) || WORKER_OUTFITS[0];
  const hair = WORKER_HAIRS.find((h) => h.id === hairId) || WORKER_HAIRS[0];
  const skin = WORKER_SKINS.find((s) => s.id === skinId) || WORKER_SKINS[0];
  const customOutfit = outfitId !== 'default';
  const accent = customOutfit ? outfit.accent : (d.hatColor || d.apron || '#5b86a6');
  const hat = hatId === 'default' ? d.hat : (hatId === 'none' ? null : hatId);
  const look = {
    shirt: customOutfit ? outfit.shirt : d.shirt,
    pants: d.pants,
    hair: hairId === 'default' ? d.hair : hair.color,
    skin: skinId === 'default' ? d.skin : skin.color,
    ears: 'none',
    hat,
    hatColor: accent,
  };
  if (d.apron !== undefined) look.apron = customOutfit ? outfit.apron : d.apron;
  return look;
}

// Worker sprites use the saved look for that worker, so the room and yards match it.
function chefSprite(facing = 1, moving = false, phase = 0, carrying = null) {
  return { ...workerLook('chef'), facing, moving, phase, carrying };
}
function sousSprite(facing = 1, moving = false, phase = 0, carrying = null) {
  return { ...workerLook('sous'), facing, moving, phase, carrying };
}

function runnerSprite(facing = 1, moving = false, phase = 0, carrying = null) {
  return { ...workerLook('runner'), facing, moving, phase, carrying };
}

function rollerSprite(index, facing = 1, moving = false, phase = 0, working = false) {
  const i = clamp(Math.floor(Number(index) || 0), 0, 3);
  return { ...workerLook(`roller${i + 1}`), facing, moving, phase: working ? phase * 2.2 : phase, carrying: null };
}

// A little delivery bike. gy is the ground line under the wheels; facing mirrors it.
function roomBike(gc, cx, gy, facing = 1, parcels = 0, moving = false, spin = 0) {
  const dir = facing >= 0 ? 1 : -1;
  const fx = Math.round(cx); const gy0 = Math.round(gy);
  const wy = gy0 - 3;
  const rect = (dx, dy, w, h, color) => {
    const x = dir > 0 ? fx + dx : fx - dx - w + 1;
    roomPx(gc, x, gy0 + dy, w, h, color);
  };
  // Wheels with a light spinning spoke when riding.
  for (const dx of [-5, 5]) {
    const wx = fx + dx * dir;
    roomDisc(gc, wx, wy, 3, '#3c464c');
    roomDisc(gc, wx, wy, 2, '#9aa8b1');
    roomDisc(gc, wx, wy, 1, '#5b6870');
    if (moving) roomPx(gc, wx + Math.round(Math.cos(spin) * 2), wy + Math.round(Math.sin(spin) * 2), 1, 1, '#eef3f5');
  }
  const frame = '#43697a'; const frameL = '#6f97a6';
  // Frame: chain stay, seat stay, seat tube, down tube, top tube, fork.
  roomLine(gc, fx - 5 * dir, wy, fx, wy, frame);
  roomLine(gc, fx - 5 * dir, wy, fx - 3 * dir, gy0 - 9, frame);
  roomLine(gc, fx, wy, fx - 3 * dir, gy0 - 9, frame);
  roomLine(gc, fx, wy, fx + 3 * dir, gy0 - 9, frameL);
  roomLine(gc, fx - 3 * dir, gy0 - 9, fx + 3 * dir, gy0 - 9, frameL);
  roomLine(gc, fx + 3 * dir, gy0 - 9, fx + 5 * dir, wy, frame);
  // Handlebar, bell and saddle.
  rect(3, -12, 1, 3, '#3f4a52');
  rect(2, -12, 4, 1, '#3f4a52');
  rect(-5, -10, 4, 1, '#5a3a28');
  rect(-4, -11, 2, 1, '#6f4a33');
  // Crank.
  rect(0, -4, 2, 3, '#3f4a52');
  // Front basket with the packed parcels peeking out.
  rect(6, -9, 5, 4, '#d9b26a');
  rect(6, -9, 5, 1, '#efd29a');
  rect(6, -6, 5, 1, '#b9854d');
  rect(7, -8, 1, 2, '#b9854d');
  rect(9, -8, 1, 2, '#b9854d');
  const stack = Math.max(0, Math.min(RIDER_PARCEL_MAX, parcels | 0));
  for (let i = 0; i < stack; i += 1) {
    const y = -13 - i * 3;
    rect(6, y, 5, 3, i % 2 ? '#d6a15f' : '#e3b172');
    rect(6, y, 5, 1, '#f1c893');
    rect(8, y, 1, 3, '#f8efdd');
  }
}

function roomWindow(g, w) {
  const { x, y, w: ww, h } = w;
  roomPx(g, x - 1, y - 1, ww + 2, h + 2, '#5c7c56');
  roomPx(g, x, y, ww, h, '#b3dfe8');
  roomPx(g, x, y, ww, 2, '#d3eff3');
  roomPx(g, x + 4, y + 2, 3, 3, '#ffe38a');
  roomPx(g, x + ww - 12, y + 2, 6, 2, '#ffffff');
  roomPx(g, x + ww - 10, y + 1, 3, 1, '#ffffff');
  roomPx(g, x + Math.floor(ww / 2), y, 1, h, '#5c7c56');
  roomPx(g, x - 2, y + h + 1, ww + 4, 2, '#f6ead2');
  roomPx(g, x - 2, y + h + 3, ww + 4, 1, 'rgba(70,50,30,0.18)');
}

function roomSignText(name, maxChars, fallback = 'MOSS & MELLOW') {
  const clean = String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
  let text = '';
  for (const ch of clean) {
    if (ROOM_FONT[ch]) text += ch;
    else if (ch === ' ' && text && !text.endsWith(' ')) text += ' ';
  }
  text = text.trim() || fallback;
  if (text.length <= maxChars) return text;
  return `${text.slice(0, Math.max(1, maxChars - 2)).trimEnd()}..`;
}

// The Sun Ring: a round halo lamp on a cord over the grow mat. Its glow warms from morning gold to dusk amber.
function roomSunRing(gc, x, y, time) {
  const t = time || 0;
  roomPx(gc, x, 0, 1, Math.max(0, y - 3), '#6b5a3f');
  const hr = new Date().getHours();
  const dusk = hr >= 17 || hr < 7;
  const col = dusk ? '#f2a65a' : '#ffd98a';
  const colL = dusk ? '#ffd0a0' : '#fff2c4';
  const glow = 0.16 + 0.05 * Math.sin(t * 1.1);
  roomDisc(gc, x, y, 9, `rgba(255,206,120,${glow.toFixed(3)})`);
  roomPx(gc, x, y - 6, 1, 2, col);
  roomPx(gc, x, y + 5, 1, 2, col);
  roomPx(gc, x - 6, y, 2, 1, col);
  roomPx(gc, x + 5, y, 2, 1, col);
  roomPx(gc, x - 4, y - 4, 1, 1, col);
  roomPx(gc, x + 4, y - 4, 1, 1, col);
  roomPx(gc, x - 4, y + 4, 1, 1, col);
  roomPx(gc, x + 4, y + 4, 1, 1, col);
  roomDisc(gc, x, y, 4, col);
  roomDisc(gc, x, y, 3, colL);
  roomDisc(gc, x, y, 1, '#fffaf0');
}

// Small tile decorations that match each pot style: tie-dye swirls, mandala dots, macramé fringe, leaf buds.
function roomPotPattern(gc, cx, cy, styleId, r) {
  if (styleId === 'sunset') {
    const cols = ['#ffd9b0', '#f7a8a0', '#ffe9a8', '#f6c9c0'];
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      roomPx(gc, cx + Math.round(Math.cos(a) * (r - 1)), cy + Math.round(Math.sin(a) * (r - 1)), 1, 1, cols[i % 4]);
    }
  } else if (styleId === 'honey') {
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      roomPx(gc, cx + Math.round(Math.cos(a) * (r - 2)), cy + Math.round(Math.sin(a) * (r - 2)), 1, 1, '#fff5cf');
      if (i % 2 === 0) roomPx(gc, cx + Math.round(Math.cos(a) * (r - 3)), cy + Math.round(Math.sin(a) * (r - 3)), 1, 1, '#b9822d');
    }
  } else if (styleId === 'lilac') {
    for (let i = 0; i < 3; i += 1) {
      roomPx(gc, cx - r + 1 + (i % 2), cy - 2 + i * 2, 1, 2, '#fbf3ff');
      roomPx(gc, cx + r - 1 - (i % 2), cy - 2 + i * 2, 1, 2, '#fbf3ff');
    }
  } else if (styleId === 'sage') {
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2 + 0.8;
      roomPx(gc, cx + Math.round(Math.cos(a) * (r - 1)), cy + Math.round(Math.sin(a) * (r - 1)), 2, 1, '#e9f2dc');
    }
  }
}

// A hand-painted wooden shop sign with a little sun on the left.
function roomSign(g, s, name) {
  roomPx(g, s.x + 3, 0, 1, s.y, '#6b5a3f');
  roomPx(g, s.x + s.w - 4, 0, 1, s.y, '#6b5a3f');
  roomRound(g, s.x - 1, s.y - 1, s.w + 2, s.h + 2, '#4b3b26', 2);
  roomRound(g, s.x, s.y, s.w, s.h, '#9c6b40', 2);
  roomPx(g, s.x + 2, s.y, s.w - 4, 1, '#c08a58');
  roomPx(g, s.x + 2, s.y + s.h - 1, s.w - 4, 1, '#6f4a2c');
  for (let x = s.x + 10; x < s.x + s.w - 4; x += 14) roomPx(g, x, s.y + 1, 1, s.h - 2, 'rgba(90,60,35,0.3)');
  // A small sun medallion pinned to the left edge, so the shop name keeps the full sign width.
  const sunW = s.w >= 40 ? 4 : 0;
  if (sunW) {
    const sx = s.x; const sy = s.y + Math.floor(s.h / 2);
    roomDisc(g, sx, sy, 3, '#4b3b26');
    roomDisc(g, sx, sy, 2, '#ffe08a');
    roomPx(g, sx, sy - 1, 1, 3, '#fff3c0');
    roomPx(g, sx - 1, sy, 3, 1, '#fff3c0');
  }
  const maxChars = Math.max(1, Math.floor((s.w - 4) / 4));
  const shown = roomSignText(name, maxChars);
  const tw = roomTextWidth(shown);
  roomText(g, shown, s.x + Math.max(sunW, Math.floor((s.w - tw) / 2)), s.y + Math.floor((s.h - 5) / 2), '#ffe6a2');
}

function roomFrame(g, f) {
  roomPx(g, f.x - 1, f.y - 1, f.w + 2, f.h + 2, '#7a5638');
  roomPx(g, f.x, f.y, f.w, f.h, '#f7efdd');
  roomPx(g, f.x + 3, f.y + 1, 2, 4, '#6f996c');
  roomPx(g, f.x + 2, f.y + 2, 1, 2, '#8fb47a');
  roomPx(g, f.x + 5, f.y + 2, 1, 2, '#8fb47a');
  roomPx(g, f.x + 3, f.y + 4, 2, 1, '#b9775a');
}

function roomMat(g, m) {
  roomRound(g, m.x - 1, m.y - 1, m.w + 2, m.h + 2, '#7fa36a', 3);
  roomRound(g, m.x, m.y, m.w, m.h, '#a9c893', 3);
  roomPx(g, m.x + 4, m.y + 1, m.w - 8, 1, '#b9d3a3');
  for (let x = m.x + 12; x < m.x + m.w - 6; x += 20) roomPx(g, x, m.y + 4, 1, m.h - 8, 'rgba(110,145,95,0.28)');
  for (let y = m.y + 12; y < m.y + m.h - 6; y += 20) roomPx(g, m.x + 4, y, m.w - 8, 1, 'rgba(110,145,95,0.28)');
}

function roomRug(g, r) {
  roomRound(g, r.x - 1, r.y - 1, r.w + 2, r.h + 2, '#b9775a', 4);
  roomRound(g, r.x, r.y, r.w, r.h, '#edd3b2', 4);
  roomPx(g, r.x + 4, r.y + 3, r.w - 8, 1, '#d9b08c');
  roomPx(g, r.x + 4, r.y + r.h - 4, r.w - 8, 1, '#d9b08c');
  roomPx(g, r.x + 3, r.y + 4, 1, r.h - 8, '#d9b08c');
  roomPx(g, r.x + r.w - 4, r.y + 4, 1, r.h - 8, '#d9b08c');
  for (let y = r.y + 10; y < r.y + r.h - 8; y += 12) roomPx(g, r.x + 6, y, r.w - 12, 1, '#e6c8a4');
}

function roomDoor(g, L) {
  const d = L.door; const bw = L.bottomWall;
  roomPx(g, d.x0, bw, d.x1 - d.x0, L.H - bw, '#f5e2b7');
  roomPx(g, d.x0, bw, d.x1 - d.x0, 1, '#fff2d2');
  roomPx(g, d.x0 + 1, L.H - 1, d.x1 - d.x0 - 2, 1, 'rgba(120,90,50,0.28)');
  roomPx(g, d.x0 + 3, bw - 3, d.x1 - d.x0 - 6, 3, 'rgba(255,236,180,0.5)');
  for (const [x0, x1] of [[0, d.x0], [d.x1, L.W]]) {
    roomPx(g, x0, bw, x1 - x0, L.H - bw, '#56764f');
    roomPx(g, x0, bw, x1 - x0, 1, '#7d9a6e');
    roomPx(g, x0, L.H - 1, x1 - x0, 1, '#3f5b3d');
  }
  roomPx(g, d.x0 - 2, bw - 3, 2, L.H - bw + 3, '#6b5a3f');
  roomPx(g, d.x1, bw - 3, 2, L.H - bw + 3, '#6b5a3f');
  roomPx(g, d.x0 - 2, bw - 3, 2, 1, '#8a7654');
  roomPx(g, d.x1, bw - 3, 2, 1, '#8a7654');
  const m = d.mat;
  roomRound(g, m.x - 1, m.y - 1, m.w + 2, m.h + 2, '#a9684c', 2);
  roomPx(g, m.x, m.y, m.w, m.h, '#dfa47a');
  for (let x = m.x + 2; x < m.x + m.w - 1; x += 3) roomPx(g, x, m.y + 1, 1, m.h - 2, '#f3d6b3');
}

function roomTable(g, L) {
  const t = L.table; const cr = t.crate;
  roomPx(g, t.x + 2, t.y + 2, t.w, t.h, 'rgba(60,40,20,0.20)');
  roomRound(g, t.x - 1, t.y - 1, t.w + 2, t.h + 2, '#6d4529', 2);
  roomPx(g, t.x, t.y, t.w, t.h, '#b07a4c');
  roomPx(g, t.x, t.y, t.w, 1, '#cd9967');
  roomPx(g, t.x, t.y + t.h - 1, t.w, 1, '#8f5e39');
  for (let x = t.x + 5; x < t.x + t.w - 2; x += 6) roomPx(g, x, t.y + 1, 1, t.h - 2, '#9d6a41');
  roomRound(g, cr.x - 1, cr.y - 1, cr.w + 2, cr.h + 2, '#5e3c25', 1);
  roomPx(g, cr.x, cr.y, cr.w, cr.h, '#84552f');
  roomPx(g, cr.x, cr.y, cr.w, 1, '#a06c42');
  for (let x = cr.x + 3; x < cr.x + cr.w - 1; x += 4) roomPx(g, x, cr.y + 1, 1, cr.h - 2, '#6d4529');
}

function roomCounter(g, L) {
  const c = L.counter; const reg = c.reg;
  roomPx(g, c.x + 2, c.y + 2, c.w, c.h, 'rgba(60,40,20,0.20)');
  roomRound(g, c.x - 1, c.y - 1, c.w + 2, c.h + 2, '#6d4529', 2);
  roomPx(g, c.x, c.y, c.w, c.h, '#f2e0bd');
  roomPx(g, c.x, c.y, 1, c.h, '#fbf0d8');
  roomPx(g, c.x + c.w - 2, c.y, 2, c.h, '#d6ba8e');
  for (let y = c.y + 6; y < c.y + c.h - 2; y += 7) roomPx(g, c.x + 2, y, c.w - 4, 1, '#dcc094');
  roomPx(g, reg.x - 1, reg.y - 1, reg.w + 2, reg.h + 2, '#284436');
  roomPx(g, reg.x, reg.y, reg.w, reg.h, '#3f6b55');
  roomPx(g, reg.x + 1, reg.y + 1, reg.w - 2, 2, '#d9f0df');
  roomPx(g, reg.x + 1, reg.y + 4, 1, 1, '#f4d27c');
  roomPx(g, reg.x + 3, reg.y + 4, 1, 1, '#f4d27c');
  roomPx(g, reg.x + 5, reg.y + 4, 1, 1, '#f4d27c');
}

function roomStationBase(g, L, i) {
  const [x, y] = L.pots[i]; const r = L.tileR;
  roomDisc(g, x, y + 1, r + 1, 'rgba(60,80,45,0.22)');
  roomDisc(g, x, y, r, '#87ab73');
  roomDisc(g, x, y - 1, r - 1, '#96b981');
  roomPx(g, x - r + 2, y + 2, 1, 1, '#a9c893');
  roomPx(g, x + r - 3, y - 3, 1, 1, '#a9c893');
}

function roomDisplayBase(g, d) {
  roomPx(g, d.x + 1, d.y + 2, d.w, d.h, 'rgba(60,40,20,0.18)');
  roomRound(g, d.x - 1, d.y - 1, d.w + 2, d.h + 2, '#6d4529', 1);
  roomPx(g, d.x, d.y, d.w, d.h, '#b07a4c');
  roomPx(g, d.x, d.y, d.w, 1, '#cd9967');
  roomPx(g, d.x + 2, d.y + d.h - 3, 1, 2, '#8f5e39');
  roomPx(g, d.x + d.w - 3, d.y + d.h - 3, 1, 2, '#8f5e39');
}

function roomRollBase(g, s) {
  roomPx(g, s.x + 2, s.y + 2, s.w, s.h, 'rgba(60,40,20,0.20)');
  roomRound(g, s.x - 1, s.y - 1, s.w + 2, s.h + 2, '#6d4529', 2);
  roomPx(g, s.x, s.y, s.w, s.h, '#b98052');
  roomPx(g, s.x, s.y, s.w, 1, '#d6a06d');
  roomPx(g, s.x, s.y + s.h - 1, s.w, 1, '#8f5e39');
  for (let x = s.x + 4; x < s.x + s.w - 2; x += 6) roomPx(g, x, s.y + 1, 1, s.h - 2, '#a5703f');
  // A soft blue cloth for rolling.
  const cw = s.w - 10;
  roomPx(g, s.x + 5, s.y + 2, cw, s.h - 6, '#c9d8ee');
  roomPx(g, s.x + 5, s.y + 2, cw, 1, '#dce7f6');
  roomPx(g, s.x + 5, s.y + s.h - 5, cw, 1, '#a7bad8');
  roomPx(g, s.x + 5, s.y + 2, 1, s.h - 6, '#b7c8e3');
  roomPx(g, s.x + s.w - 6, s.y + 2, 1, s.h - 6, '#b7c8e3');
  roomPx(g, s.x, s.y + s.h - 4, 2, 4, '#7c5231');
  roomPx(g, s.x + s.w - 2, s.y + s.h - 4, 2, 4, '#7c5231');
}

function roomTeaBase(g, s) {
  const cx = s.x + Math.floor(s.w / 2);
  const compact = s.w < 28;
  roomPx(g, s.x + 2, s.y + 2, s.w, s.h, 'rgba(60,40,20,0.20)');
  // A little back shelf of tea tins and honey jars, lifted on posts behind the counter.
  roomRound(g, s.x + 1, s.y - 8, s.w - 2, 10, '#6d4529', 2);
  roomPx(g, s.x + 2, s.y - 7, s.w - 4, 7, '#b98a55');
  roomPx(g, s.x + 2, s.y - 7, s.w - 4, 1, '#d8aa76');
  roomPx(g, s.x + 2, s.y - 3, s.w - 4, 1, '#8f6338');
  const tins = compact ? ['#7fb0a4', '#e8b95c', '#c96a52', '#9ab79a'] : ['#7fb0a4', '#e8b95c', '#c96a52', '#9ab79a', '#b58ac9', '#e39a5c'];
  const gap = compact ? 5 : 4;
  const startX = cx - Math.floor((tins.length * gap) / 2) + 1;
  tins.forEach((col, i) => {
    const tx = startX + i * gap;
    const upper = i % 2 === 0;
    const ty = upper ? s.y - 6 : s.y - 2;
    if (upper) {
      roomPx(g, tx, ty, 3, 4, col);
      roomPx(g, tx, ty, 3, 1, '#fbf0d8');
      roomPx(g, tx + 1, ty + 1, 1, 1, 'rgba(255,255,255,0.55)');
    } else {
      // Little honey jars with cloth lids on the lower shelf.
      roomPx(g, tx, ty - 1, 3, 4, '#f0d9a8');
      roomPx(g, tx, ty - 1, 3, 1, col);
      roomPx(g, tx + 1, ty + 1, 1, 1, '#c99a4e');
    }
  });
  // A striped terracotta-and-cream awning over the station on two wooden posts.
  roomPx(g, s.x, s.y - 9, 2, 10, '#8a5a36');
  roomPx(g, s.x + s.w - 2, s.y - 9, 2, 10, '#8a5a36');
  roomPx(g, s.x, s.y - 13, s.w, 4, '#c96a52');
  for (let i = 3; i < s.w; i += 6) roomPx(g, s.x + i, s.y - 13, 3, 4, '#f6e3c4');
  roomPx(g, s.x, s.y - 13, s.w, 1, '#e8896f');
  for (let i = 0; i < s.w; i += 4) roomPx(g, s.x + i, s.y - 9, 3, 1, i % 8 === 0 ? '#f6e3c4' : '#a9543f');
  // Counter body.
  roomRound(g, s.x - 1, s.y - 1, s.w + 2, s.h + 2, '#6d4529', 2);
  roomPx(g, s.x, s.y, s.w, s.h, '#f0dcb8');
  roomPx(g, s.x, s.y, s.w, 1, '#fbf0d8');
  roomPx(g, s.x, s.y + s.h - 1, s.w, 1, '#cfb183');
  // A warm terracotta runner over the top.
  roomPx(g, s.x + 3, s.y + 2, s.w - 6, s.h - 5, '#c97a58');
  roomPx(g, s.x + 3, s.y + 2, s.w - 6, 1, '#de9876');
  roomPx(g, s.x + 3, s.y + s.h - 4, s.w - 6, 1, '#a55d41');
  roomPx(g, s.x + 3, s.y + 2, 1, s.h - 5, '#b96c4d');
  roomPx(g, s.x + s.w - 4, s.y + 2, 1, s.h - 5, '#b96c4d');
  roomPx(g, s.x + Math.floor(s.w / 2) - 2, s.y + s.h - 3, 5, 2, '#f4e4c6');
  roomPx(g, s.x, s.y + s.h - 4, 2, 4, '#7c5231');
  roomPx(g, s.x + s.w - 2, s.y + s.h - 4, 2, 4, '#7c5231');
  // Potted mint on the left corner and a little bowl of sugar on the right.
  roomPx(g, s.x + 3, s.y + s.h - 8, 4, 4, '#b5674b');
  roomDisc(g, s.x + 5, s.y + s.h - 9, 3, '#6f9c5e');
  roomPx(g, s.x + 4, s.y + s.h - 12, 1, 2, '#8fbf7a');
  roomPx(g, s.x + 6, s.y + s.h - 11, 2, 1, '#8fbf7a');
  roomPx(g, s.x + s.w - 8, s.y + s.h - 8, 5, 3, '#fffaf0');
  roomPx(g, s.x + s.w - 8, s.y + s.h - 8, 5, 1, '#f1e2c4');
  roomPx(g, s.x + s.w - 6, s.y + s.h - 9, 2, 1, '#e3b172');
  // Bunting hung across the front of the counter.
  for (let i = 1; i < s.w - 1; i += 1) roomPx(g, s.x + i, s.y + s.h + 1 + Math.round(Math.sin((i / s.w) * Math.PI) * 2), 1, 1, '#6b5a3f');
  const flags = ['#e8b95c', '#7fb0a4', '#e8896f', '#b58ac9'];
  for (let i = 3, k = 0; i < s.w - 3; i += 5, k += 1) {
    const fy = s.y + s.h + 2 + Math.round(Math.sin((i / s.w) * Math.PI) * 2);
    roomPx(g, s.x + i, fy, 3, 2, flags[k % flags.length]);
    roomPx(g, s.x + i + 1, fy + 2, 1, 1, flags[k % flags.length]);
  }
}

// Muffin the kitchen cat: a small, round, black cat with big shiny eyes, pink blush, and a tiny nose.
function drawMuffin(gc, x, y, facing, phase, moving, happy, time, sleeping = false) {
  const fx = Math.round(x); const fy = Math.round(y);
  const dir = facing >= 0 ? 1 : -1;
  const t = time || 0;
  const look = petLook('kitchenPet');
  const black = look.colors[0]; const dark = look.colors[1]; const shine = look.colors[2]; const pink = look.colors[3]; const blush = look.colors[4];
  const accessory = look.accessory;
  const walk = moving ? Math.sin(phase * 11) : 0;
  const bob = moving ? (walk > 0.3 ? -1 : 0) : (happy ? (Math.sin(phase * 12) > 0 ? -1 : 0) : 0);
  const top = fy - 8 + bob;
  if (sleeping) {
    // Curled into a glossy black loaf with closed eyes and slow Zzz.
    roomPx(gc, fx - 7, fy - 1, 15, 2, 'rgba(40,30,15,0.24)');
    roomRound(gc, fx - 7, top + 1, 14, 7, dark, 2);
    roomRound(gc, fx - 7, top, 13, 7, black, 2);
    roomPx(gc, fx - 4, top, 6, 1, shine);
    roomPx(gc, fx - 6, top + 2, 2, 1, '#343444');
    // White socks peeking out.
    roomPx(gc, fx - 5, fy - 3, 2, 2, '#f6f2ea');
    roomPx(gc, fx + 1, fy - 3, 2, 2, '#f6f2ea');
    // Head tucked forward.
    const hx = dir > 0 ? fx - 2 : fx - 8;
    roomRound(gc, hx, top - 3, 11, 8, dark, 2);
    roomRound(gc, hx, top - 4, 11, 8, black, 2);
    roomPx(gc, hx + 2, top - 6, 2, 2, black);
    roomPx(gc, hx + 7, top - 6, 2, 2, black);
    roomPx(gc, hx + 2, top - 5, 1, 1, pink);
    roomPx(gc, hx + 8, top - 5, 1, 1, pink);
    roomPx(gc, hx + 3, top - 3, 4, 1, shine);
    // Closed happy eyes.
    roomPx(gc, hx + 2, top - 1, 3, 1, '#f7efd8');
    roomPx(gc, hx + 3, top, 1, 1, '#f7efd8');
    roomPx(gc, hx + 6, top - 1, 3, 1, '#f7efd8');
    roomPx(gc, hx + 7, top, 1, 1, '#f7efd8');
    roomPx(gc, hx + 1, top + 1, 2, 1, blush);
    roomPx(gc, hx + 8, top + 1, 2, 1, blush);
    roomPx(gc, hx + 5, top + 1, 1, 1, pink);
    drawPetAccessory(gc, accessory, { x: hx, y: top - 4, w: 11, h: 8, top: top - 4, neckY: top + 4 }, dir);
    // Keep the Zzz inside the top of the room, even when the bed sits high on the wall.
    const rise = Math.max(2, Math.min(9, top - 7));
    for (let i = 0; i < 3; i += 1) {
      const q = (t * 0.45 + i * 0.33) % 1;
      const zx = fx + 8 + Math.round(q * 2) + (i % 2);
      const zy = top - 6 - Math.round(q * rise);
      gc.globalAlpha = clamp(1 - q, 0.15, 1);
      roomPx(gc, zx, zy, 3, 1, '#eef6ff');
      roomPx(gc, zx + 1, zy + 1, 1, 1, '#eef6ff');
      roomPx(gc, zx, zy + 2, 3, 1, '#eef6ff');
      gc.globalAlpha = 1;
    }
    return;
  }
  roomPx(gc, fx - 7, fy - 1, 15, 2, 'rgba(40,30,15,0.24)');
  // Plump tail curling up behind the body.
  const wag = happy || moving ? Math.round(Math.sin(t * 5 + phase) * 1.4) : 0;
  const tx = dir > 0 ? fx - 8 : fx + 6;
  roomPx(gc, tx, top + 4, 2, 2, dark);
  roomPx(gc, tx + (dir > 0 ? -1 : 1), top + 2, 2, 2, black);
  roomPx(gc, tx + (dir > 0 ? -2 : 2) + wag, top, 2, 3, black);
  roomPx(gc, tx + (dir > 0 ? -2 : 2) + wag, top, 1, 1, shine);
  // Very round body with a soft sheen.
  roomRound(gc, fx - 6, top, 13, 8, dark, 2);
  roomRound(gc, fx - 6, top, 12, 7, black, 2);
  roomPx(gc, fx - 6, top + 2, 1, 2, shine);
  roomPx(gc, fx - 5, top + 4, 1, 1, '#333343');
  // Tiny front paws with pink toe beans.
  const step = moving ? (walk > 0 ? 1 : -1) : 0;
  roomRound(gc, fx - 4, fy - 2 + (step < 0 ? -1 : 0), 4, 2, black, 1);
  roomRound(gc, fx + 1, fy - 2 + (step > 0 ? -1 : 0), 4, 2, black, 1);
  roomPx(gc, fx - 3, fy - 1 + (step < 0 ? -1 : 0), 1, 1, pink);
  roomPx(gc, fx + 2, fy - 1 + (step > 0 ? -1 : 0), 1, 1, pink);
  // Big round head with little ears.
  const hx = dir > 0 ? fx - 4 : fx - 6;
  roomRound(gc, hx, top - 3, 11, 8, dark, 2);
  roomRound(gc, hx, top - 4, 11, 8, black, 2);
  roomPx(gc, hx + 2, top - 6, 2, 2, black);
  roomPx(gc, hx + 7, top - 6, 2, 2, black);
  roomPx(gc, hx + 2, top - 5, 1, 1, pink);
  roomPx(gc, hx + 8, top - 5, 1, 1, pink);
  roomPx(gc, hx + 3, top - 4, 4, 1, shine);
  // Huge shiny eyes, or happy closed arcs when being petted.
  const ex1 = hx + 2; const ex2 = hx + 6;
  if (happy) {
    roomPx(gc, ex1, top - 1, 3, 1, '#f7efd8');
    roomPx(gc, ex1 + 1, top, 1, 1, '#f7efd8');
    roomPx(gc, ex2, top - 1, 3, 1, '#f7efd8');
    roomPx(gc, ex2 + 1, top, 1, 1, '#f7efd8');
  } else {
    const blink = Math.sin(t * 1.3 + fx) > 0.94;
    if (blink) {
      roomPx(gc, ex1, top - 1, 3, 1, '#f7efd8');
      roomPx(gc, ex2, top - 1, 3, 1, '#f7efd8');
    } else {
      roomRound(gc, ex1, top - 2, 3, 4, '#f7efd8', 1);
      roomRound(gc, ex2, top - 2, 3, 4, '#f7efd8', 1);
      const ix1 = ex1 + (dir > 0 ? 1 : 0); const ix2 = ex2 + (dir > 0 ? 1 : 0);
      roomPx(gc, ix1, top - 1, 2, 2, '#2f4a3b');
      roomPx(gc, ix2, top - 1, 2, 2, '#2f4a3b');
      roomPx(gc, ix1, top - 1, 1, 1, '#ffffff');
      roomPx(gc, ix2, top - 1, 1, 1, '#ffffff');
      const tw = Math.sin(t * 4 + fx) > 0.5 ? 1 : 0;
      roomPx(gc, ix1 + 1, top, 1, 1, tw ? '#fff6cf' : '#0f1f18');
      roomPx(gc, ix2 + 1, top, 1, 1, tw ? '#fff6cf' : '#0f1f18');
    }
  }
  // Rosy blush, tiny pink nose, and a little smile.
  roomPx(gc, hx + 1, top + 2, 2, 1, blush);
  roomPx(gc, hx + 8, top + 2, 2, 1, blush);
  roomPx(gc, hx + 5, top + 2, 1, 1, pink);
  roomPx(gc, hx + 4, top + 3, 1, 1, '#f7efd8');
  roomPx(gc, hx + 6, top + 3, 1, 1, '#f7efd8');
  // Delicate whiskers.
  roomPx(gc, hx - 1, top + 1, 1, 1, '#5a5a6c');
  roomPx(gc, hx - 1, top + 2, 1, 1, '#5a5a6c');
  roomPx(gc, hx + 11, top + 1, 1, 1, '#5a5a6c');
  roomPx(gc, hx + 11, top + 2, 1, 1, '#5a5a6c');
  // A little red collar with a gold bell.
  roomPx(gc, hx + 3, top + 4, 5, 1, '#c0392b');
  roomPx(gc, hx + 5, top + 5, 1, 1, '#f4c553');
  drawPetAccessory(gc, accessory, { x: hx, y: top - 4, w: 11, h: 8, top: top - 4, neckY: top + 4 }, dir);
}

// A soft little pet bed with a pillow and a folded blanket.
function roomPetBed(gc, x, y, time) {
  const bx = Math.round(x); const by = Math.round(y);
  roomPx(gc, bx - 12, by + 4, 25, 3, 'rgba(40,30,15,0.20)');
  roomRound(gc, bx - 12, by, 24, 8, '#8a5a36', 2);
  roomRound(gc, bx - 11, by + 1, 22, 6, '#c97a62', 2);
  roomPx(gc, bx - 9, by + 1, 18, 1, '#e39a82');
  // Fluffy pillow on the left.
  roomRound(gc, bx - 9, by + 1, 8, 5, '#f6ead0', 2);
  roomPx(gc, bx - 8, by + 2, 6, 1, '#fff8ea');
  // Folded sage blanket on the right.
  roomRound(gc, bx + 1, by + 2, 9, 5, '#9ab79a', 1);
  roomPx(gc, bx + 2, by + 2, 7, 1, '#cfe0c8');
  roomPx(gc, bx + 2, by + 4, 7, 1, '#7f9c80');
  // Tiny bone-shaped tag on the front.
  roomPx(gc, bx - 1, by + 7, 3, 1, '#f4c553');
  const gl = 0.10 + 0.05 * Math.sin((time || 0) * 1.3);
  roomPx(gc, bx - 11, by + 8, 22, 1, `rgba(255,220,150,${gl.toFixed(3)})`);
}

// Nibbles the head shop hamster: a plump orange hamster in a blue knit beanie.
// He naps curled up in his bed, and on his smoke breaks he pulls out a joint and puffs away.
// smokeT is the seconds into a smoke break, or -1 when he is not smoking.
function drawHamster(gc, x, y, facing, phase, moving, happy, time, sleeping = false, smokeT = -1) {
  const fx = Math.round(x); const fy = Math.round(y);
  const dir = facing >= 0 ? 1 : -1;
  const t = time || 0;
  const look = petLook('headPet');
  const fur = look.colors[0]; const furDark = look.colors[1]; const belly = look.colors[2]; const earPink = look.colors[3];
  const hat = look.colors[4]; const hatDark = look.colors[5] || '#467391'; const brim = '#f2d58a'; const pom = '#fff3d6';
  const accessory = look.accessory;
  const walk = moving ? Math.sin(phase * 11) : 0;
  const bob = moving ? (walk > 0.3 ? -1 : 0) : (happy ? (Math.sin(phase * 12) > 0 ? -1 : 0) : 0);
  if (sleeping) {
    // Curled into a round loaf in his bed, beanie still on, eyes shut.
    roomPx(gc, fx - 7, fy - 1, 15, 2, 'rgba(40,30,15,0.22)');
    roomRound(gc, fx - 7, fy - 7, 14, 7, furDark, 2);
    roomRound(gc, fx - 6, fy - 7, 12, 6, fur, 2);
    roomPx(gc, fx - 3, fy - 4, 7, 3, belly);
    // Little ears peeking out under the beanie.
    roomPx(gc, fx - 7, fy - 7, 2, 2, furDark);
    roomPx(gc, fx + 5, fy - 7, 2, 2, furDark);
    roomRound(gc, fx - 4, fy - 10, 8, 4, hat, 2);
    roomPx(gc, fx - 3, fy - 9, 1, 2, hatDark);
    roomPx(gc, fx, fy - 9, 1, 2, hatDark);
    roomPx(gc, fx - 5, fy - 7, 10, 1, brim);
    roomPx(gc, fx - 1, fy - 12, 2, 2, pom);
    // Closed eyes and a tiny pink nose.
    roomPx(gc, fx - 3, fy - 4, 2, 1, '#5a3f2c');
    roomPx(gc, fx + 2, fy - 4, 2, 1, '#5a3f2c');
    roomPx(gc, fx, fy - 3, 1, 1, '#e88a8a');
    drawPetAccessory(gc, accessory, { x: fx - 5, y: fy - 7, w: 10, h: 6, top: fy - 10, neckY: fy - 2 }, 1);
    // Slow Zzz drifting up from the bed, kept inside the room.
    const rise = Math.max(2, Math.min(7, fy - 9));
    for (let i = 0; i < 3; i += 1) {
      const q = (t * 0.45 + i * 0.33) % 1;
      const zx = fx + 8 + Math.round(q * 2) + (i % 2);
      const zy = fy - 11 - Math.round(q * rise);
      gc.globalAlpha = clamp(1 - q, 0.15, 1);
      roomPx(gc, zx, zy, 3, 1, '#eef6ff');
      roomPx(gc, zx + 1, zy + 1, 1, 1, '#eef6ff');
      roomPx(gc, zx, zy + 2, 3, 1, '#eef6ff');
      gc.globalAlpha = 1;
    }
    return;
  }
  const top = fy - 12 + bob;
  const faceShift = dir > 0 ? 1 : 0;
  roomPx(gc, fx - 6, fy - 1, 13, 2, 'rgba(40,30,15,0.24)');
  // Side ears tucked under the beanie brim.
  roomPx(gc, fx - 6, top + 3, 2, 2, furDark);
  roomPx(gc, fx - 6, top + 4, 1, 1, earPink);
  roomPx(gc, fx + 4, top + 3, 2, 2, furDark);
  roomPx(gc, fx + 5, top + 4, 1, 1, earPink);
  // Plump body with a pale muzzle and belly.
  roomRound(gc, fx - 5, top + 3, 10, 8, furDark, 3);
  roomRound(gc, fx - 5, top + 3, 10, 7, fur, 3);
  roomRound(gc, fx - 3 + faceShift, top + 6, 7, 3, belly, 2);
  roomPx(gc, fx - 4 + faceShift, top + 9, 6, 1, belly);
  // Tiny feet that lift as he pads along.
  const step = moving ? (walk > 0 ? 1 : -1) : 0;
  const liftL = step < 0 ? 1 : 0; const liftR = step > 0 ? 1 : 0;
  roomPx(gc, fx - 4, fy - 2 - liftL, 2, 2 - liftL, furDark);
  roomPx(gc, fx + 2, fy - 2 - liftR, 2, 2 - liftR, furDark);
  roomPx(gc, fx - 4, fy - 1 - liftL, 1, 1, earPink);
  roomPx(gc, fx + 3, fy - 1 - liftR, 1, 1, earPink);
  // Knit beanie with a ribbed cuff, dark ribs, and a fluffy pom.
  roomRound(gc, fx - 5, top, 10, 4, hat, 2);
  roomPx(gc, fx - 3, top + 1, 1, 2, hatDark);
  roomPx(gc, fx, top + 1, 1, 2, hatDark);
  roomPx(gc, fx + 2, top + 1, 1, 2, hatDark);
  roomPx(gc, fx - 4, top, 3, 1, belly);
  roomPx(gc, fx - 5, top + 3, 10, 1, brim);
  roomPx(gc, fx - 1, top - 2, 2, 2, pom);
  roomPx(gc, fx - 1, top - 2, 1, 1, '#fffdf4');
  // Eyes, rosy cheeks, and a pink nose.
  if (happy || smokeT >= 0.2) {
    // Blissful closed eyes.
    roomPx(gc, fx - 4 + faceShift, top + 5, 2, 1, '#3a2c22');
    roomPx(gc, fx + 1 + faceShift, top + 5, 2, 1, '#3a2c22');
  } else {
    const blink = Math.sin(t * 1.3 + fx) > 0.94;
    if (!blink) {
      roomPx(gc, fx - 3 + faceShift, top + 5, 1, 1, '#3a2c22');
      roomPx(gc, fx + 2 + faceShift, top + 5, 1, 1, '#3a2c22');
    }
  }
  roomPx(gc, fx - 4 + faceShift, top + 7, 1, 1, '#f4a3b4');
  roomPx(gc, fx + 3 + faceShift, top + 7, 1, 1, '#f4a3b4');
  roomPx(gc, fx + faceShift, top + 6, 1, 1, '#e88a8a');
  roomPx(gc, fx + faceShift, top + 7, 1, 1, '#c98f74');
  if (smokeT >= 0) {
    // Pull out a joint, raise it to his mouth, take a drag, and puff out smoke.
    const lift = clamp(smokeT / 0.45, 0, 1);
    const drag = clamp((smokeT - 0.45) / 0.8, 0, 1);
    const puff = clamp((smokeT - 1.35) / 1.1, 0, 1);
    const mouthX = fx + dir * 2;
    const mouthY = top + 7;
    const jx = mouthX + dir * Math.round(3 + lift * 4);
    const jy = mouthY + Math.round((1 - lift) * 3);
    // A little paw holding the joint.
    const pawY = top + 8 - Math.round(lift * 2);
    roomPx(gc, fx + (dir > 0 ? 3 : -5), pawY, 2, 2, furDark);
    roomPx(gc, fx + (dir > 0 ? 4 : -5), pawY, 1, 1, earPink);
    roomLine(gc, mouthX, mouthY, jx, jy, '#f8f0de');
    roomLine(gc, mouthX, mouthY + 1, jx, jy + 1, '#fffaf0');
    roomPx(gc, jx, jy, 2, 2, '#f08b3a');
    roomPx(gc, jx, jy, 1, 1, Math.sin(smokeT * 7) > 0.3 ? '#fff3c4' : '#f08b3a');
    if (puff > 0) {
      for (let i = 0; i < 4; i += 1) {
        const q = ((smokeT * 0.42) + i * 0.26) % 1;
        const sx = jx + dir * (1 + Math.round(q * 5)) + Math.round(Math.sin((smokeT + i) * 1.9) * 1.5);
        const sy = jy - 2 - Math.round(q * 12);
        roomPx(gc, sx, sy, q > 0.55 ? 2 : 1, 2, q > 0.6 ? 'rgba(244,248,244,0.45)' : 'rgba(244,248,244,0.82)');
        if (q > 0.3) roomPx(gc, sx + 1, sy - 1, 1, 1, 'rgba(244,248,244,0.6)');
      }
    } else if (drag > 0.2 && Math.sin(smokeT * 5) > 0.3) {
      // A thin curl from the ember as he draws in.
      roomPx(gc, jx, jy - 2 - (Math.floor(smokeT * 6) % 2), 1, 1, 'rgba(244,248,244,0.7)');
    }
  }
  drawPetAccessory(gc, accessory, { x: fx - 5, y: top + 3, w: 10, h: 6, top: top - 2, neckY: top + 9 }, dir);
}

// Tie-dye paper lanterns: amber, rose, and sage shades that sway gently on their strings.
function roomLantern(gc, x, y, time, seed) {
  const schemes = [
    ['#f2a868', '#ffdca6', '#c97a45', '#fbe3c2'],
    ['#ec96a8', '#ffd2db', '#b9627a', '#fbe1e6'],
    ['#a6c49b', '#dcecd2', '#6f9467', '#ecf4e5'],
  ];
  const s = schemes[Math.abs(seed) % schemes.length];
  const t = time || 0;
  const sw = Math.round(Math.sin(t * 1.2 + seed * 1.9) * 1.5);
  const bx = x + sw;
  roomPx(gc, x, 0, 1, Math.max(0, y - 1), '#6b5a3f');
  roomPx(gc, x + Math.sign(sw), y - 1, 1, 2, '#6b5a3f');
  const glow = 0.16 + 0.07 * Math.sin(t * 1.7 + seed * 1.9);
  roomDisc(gc, bx, y + 5, 8, `rgba(255,214,140,${glow.toFixed(3)})`);
  roomPx(gc, bx - 2, y, 5, 1, '#7a5638');
  roomRound(gc, bx - 3, y + 1, 7, 7, s[0], 2);
  roomPx(gc, bx - 2, y + 2, 5, 1, s[1]);
  roomPx(gc, bx - 2, y + 3, 1, 1, s[1]);
  roomPx(gc, bx + 2, y + 3, 1, 1, s[3]);
  roomPx(gc, bx - 2, y + 4, 5, 1, s[2]);
  roomPx(gc, bx - 2, y + 5, 2, 1, s[1]);
  roomPx(gc, bx + 1, y + 5, 2, 1, s[3]);
  roomPx(gc, bx - 2, y + 6, 5, 1, s[2]);
  roomPx(gc, bx - 2, y + 7, 5, 1, '#b9713a');
  roomPx(gc, bx, y + 8, 1, 2, s[2]);
  roomPx(gc, bx - 1, y + 10, 3, 1, s[0]);
}

function roomArt(gc, f, variant) {
  if (variant % 2 === 0) {
    // A macramé wall hanging on a wooden dowel, with beads and a trailing pothos.
    roomPx(gc, f.x - 2, f.y - 1, f.w + 4, 2, '#8a5a36');
    roomPx(gc, f.x - 2, f.y - 1, f.w + 4, 1, '#b5774c');
    roomRound(gc, f.x, f.y + 1, f.w, f.h - 1, '#f4e6cc', 1);
    const cx = f.x + Math.floor(f.w / 2);
    roomPx(gc, cx - 2, f.y + 2, 4, 1, '#d98a6a');
    roomPx(gc, cx - 1, f.y + 3, 2, 2, '#c96a52');
    roomPx(gc, f.x + 1, f.y + 2, 1, 3, '#9ab7a4');
    roomPx(gc, f.x + f.w - 2, f.y + 2, 1, 3, '#9ab7a4');
    roomPx(gc, cx, f.y + 3, 1, 1, '#f4c553');
    for (let i = 0; i < f.w; i += 2) {
      const len = 2 + ((i + f.x) % 3);
      roomPx(gc, f.x + i, f.y + f.h, 1, len, i % 4 === 0 ? '#e0c9a4' : '#f4e6cc');
      if (i % 4 === 2) roomPx(gc, f.x + i, f.y + f.h + len, 1, 1, '#c96a52');
    }
    roomPx(gc, f.x + f.w, f.y + 1, 1, 3, '#5f8a52');
    roomPx(gc, f.x + f.w, f.y + 3, 2, 1, '#7fae6b');
    roomPx(gc, f.x + f.w + 1, f.y + 4, 1, 2, '#6f9c5e');
  } else {
    // A smiling mushroom print in a warm wooden frame.
    roomPx(gc, f.x - 1, f.y - 1, f.w + 2, f.h + 2, '#8a5a36');
    roomPx(gc, f.x, f.y, f.w, f.h, '#f6e3c4');
    const cx = f.x + Math.floor(f.w / 2);
    roomPx(gc, cx - 2, f.y + 2, 5, 1, '#d96b5a');
    roomPx(gc, cx - 1, f.y + 1, 3, 1, '#e88572');
    roomPx(gc, cx - 1, f.y + 3, 1, 2, '#fff4dc');
    roomPx(gc, cx + 1, f.y + 3, 1, 2, '#fff4dc');
    roomPx(gc, cx - 2, f.y + 2, 1, 1, '#ffe6c4');
    roomPx(gc, cx + 2, f.y + 2, 1, 1, '#ffe6c4');
    roomPx(gc, cx - 3, f.y + f.h - 1, 7, 1, '#9cc786');
    roomPx(gc, f.x + 1, f.y + 1, 1, 1, '#f4c553');
  }
}

// A glass zen water garden on a little wooden cabinet: two fish, bamboo, river stones, and a lotus.
function roomTank(gc, t, time) {
  const gx = t.x + 1; const gy = t.y; const gw = t.w - 2; const gh = t.h - 5;
  roomPx(gc, t.x + 1, t.y + t.h - 2, t.w, 2, 'rgba(40,30,15,0.2)');
  roomPx(gc, t.x, t.y + gh + 1, t.w, t.h - gh - 1, '#8f5e39');
  roomPx(gc, t.x, t.y + gh + 1, t.w, 1, '#b07a4c');
  roomPx(gc, t.x + 2, t.y + gh + 2, t.w - 4, 1, '#6d4529');
  roomPx(gc, t.x + Math.floor(t.w / 2) - 1, t.y + gh + 3, 2, 1, '#e8c77a');
  roomRound(gc, gx - 1, gy - 1, gw + 2, gh + 2, '#3f5a55', 1);
  roomPx(gc, gx, gy, gw, gh, '#9fd0c6');
  roomPx(gc, gx, gy, gw, 2, '#c6e8df');
  roomPx(gc, gx, gy, 1, gh, '#b5dfd6');
  // River stones along the bottom.
  roomPx(gc, gx, gy + gh - 2, gw, 2, '#d9c8a4');
  roomPx(gc, gx, gy + gh - 2, gw, 1, '#ecdcbb');
  for (let i = 1; i + 2 < gw; i += 3) roomPx(gc, gx + i, gy + gh - 3, 2, 1, i % 2 ? '#b9a88a' : '#c9b89a');
  // Bamboo stalks on the left.
  roomPx(gc, gx + 1, gy + 2, 1, gh - 5, '#6f9c5e');
  roomPx(gc, gx + 1, gy + 4, 1, 1, '#4f7a48');
  roomPx(gc, gx + 1, gy + 7, 1, 1, '#4f7a48');
  roomPx(gc, gx + 2, gy + 3, 1, 2, '#8fbf7a');
  roomPx(gc, gx + 2, gy + 6, 1, 2, '#8fbf7a');
  // A floating lotus on the right.
  const lx = gx + gw - 5;
  roomPx(gc, lx, gy + 2, 3, 1, '#7fb887');
  roomPx(gc, lx + 1, gy + 1, 1, 1, '#f6b8c8');
  roomPx(gc, lx, gy + 1, 1, 1, '#f9d3dd');
  roomPx(gc, lx + 2, gy + 1, 1, 1, '#f9d3dd');
  const swim = Math.max(2, gw - 9);
  for (let i = 0; i < 2; i += 1) {
    const raw = (time * (i === 0 ? 5.5 : 4.2) + i * 23) % (swim * 2);
    const heading = raw <= swim ? 1 : -1;
    const pos = heading > 0 ? raw : swim * 2 - raw;
    const fx = Math.round(gx + 3 + pos);
    const fy = Math.round(gy + 3 + i * Math.max(1, gh - 9) + Math.sin(time * 2.2 + i * 2) * 0.9);
    const col = i === 0 ? '#f0964f' : '#f4c9a0';
    const dark = i === 0 ? '#d2722f' : '#d9a070';
    roomPx(gc, fx, fy, 3, 2, col);
    roomPx(gc, fx + (heading > 0 ? -1 : 3), fy, 1, 2, dark);
    roomPx(gc, fx + (heading > 0 ? 2 : 0), fy, 1, 1, '#3a2c22');
  }
  // Slow bubbles.
  const bubble = Math.floor((time * 4) % Math.max(1, gh - 4));
  roomPx(gc, gx + gw - 3, gy + gh - 4 - bubble, 1, 1, 'rgba(255,255,255,0.85)');
  roomPx(gc, gx + 1, gy + 2, 1, 2, 'rgba(255,255,255,0.6)');
}

// A vinyl lounge corner: a shag rug, a low record console with a spinning record, and a lava lamp.
function roomJukebox(gc, j, time) {
  const { x, y, w, h } = j;
  const t = time || 0;
  // Shag rug under the corner.
  const ry = y + h - 2;
  roomPx(gc, x - 1, ry, w + 3, 3, '#d9a05a');
  roomPx(gc, x, ry, w + 1, 1, '#e8b97a');
  for (let i = 1; i < w + 1; i += 2) roomPx(gc, x + i, ry + 1, 1, 1, i % 4 === 1 ? '#c96a52' : '#7fb0a4');
  for (let i = 0; i < w + 2; i += 3) roomPx(gc, x - 1 + i, ry + 2, 2, 1, '#b98052');
  // Low record console.
  const wood = '#8f5a3c'; const woodL = '#b5774c';
  roomPx(gc, x + 1, y + h - 4, w - 2, 1, 'rgba(40,30,15,0.2)');
  roomRound(gc, x + 1, y + 5, w - 3, h - 7, wood, 1);
  roomPx(gc, x + 2, y + 6, w - 5, 1, woodL);
  roomPx(gc, x + 2, y + h - 4, w - 5, 1, '#6d4529');
  roomPx(gc, x + 2, y + h - 3, 1, 2, '#6d4529');
  roomPx(gc, x + w - 3, y + h - 3, 1, 2, '#6d4529');
  // Turntable platter and tone arm.
  const px = x + Math.floor(w / 2) - 3; const py = y + 8;
  roomPx(gc, px - 1, py - 1, 7, 5, '#3f3330');
  roomPx(gc, px, py, 5, 3, '#2f2a2a');
  const spin = Math.floor(t * 4) % 2;
  roomPx(gc, px + 1, py + 1, 3, 1, spin ? '#f4d7a2' : '#d9b26a');
  roomPx(gc, px + 2, py + 1, 1, 1, '#d97a54');
  roomPx(gc, px + 6, py - 1, 1, 3, '#e8d9b8');
  // Lava lamp on the right.
  const lx = x + w - 5;
  roomPx(gc, lx, y + 6, 3, 1, '#4a3a55');
  roomPx(gc, lx, y + 7, 3, 4, '#f2b45a');
  roomPx(gc, lx + 1, y + 6, 1, 5, '#ffd98a');
  const blob = Math.sin(t * 1.6 + 1) > 0 ? 1 : 2;
  roomPx(gc, lx + 1, y + 6 + blob, 1, 2, '#e8607a');
  roomPx(gc, lx, y + 11, 3, 1, '#3f3340');
  roomPx(gc, lx - 1, y + 12, 5, 1, '#4a3a55');
  // A soft floating music note.
  const note = Math.floor(t * 2) % 4;
  if (note < 2) {
    const nx = x + w - 1; const ny = y + 1 - note * 2;
    roomPx(gc, nx, ny, 1, 3, '#4a3a2a');
    roomPx(gc, nx + 1, ny + 2, 2, 1, '#4a3a2a');
  }
}

function buildRoomBackground(L, signName = '') {
  const c = document.createElement('canvas');
  c.width = L.W; c.height = L.H;
  const g = c.getContext('2d');
  // Honey wood floor.
  roomPx(g, 0, 0, L.W, L.H, '#d7b07b');
  for (let y = L.wallH, row = 0; y < L.H; y += 6, row += 1) {
    const bh = Math.min(6, L.H - y);
    roomPx(g, 0, y, L.W, bh, row % 2 ? '#dab581' : '#d3ab75');
    roomPx(g, 0, y + bh - 1, L.W, 1, '#c2965f');
    const off = (row * 37) % 46;
    for (let x = off; x < L.W; x += 46) { roomPx(g, x, y, 1, bh - 1, '#c2965f'); roomPx(g, x + 1, y, 2, 1, '#e4c391'); }
    if (row % 2 === 0) roomPx(g, (row * 53 + 19) % Math.max(1, L.W - 8), y + 2, 3, 1, '#caa16a');
  }
  // Back wall with wallpaper stripes and green trim.
  roomPx(g, 0, 0, L.W, L.wallH, '#efe1c4');
  for (let x = 6; x < L.W; x += 14) roomPx(g, x, 2, 1, L.wallH - 4, '#e6d6b7');
  roomPx(g, 0, 0, L.W, 1, '#58784f');
  roomPx(g, 0, 1, L.W, 1, '#7d9a6e');
  roomPx(g, 0, L.wallH - 2, L.W, 2, '#6f8f62');
  roomPx(g, 0, L.wallH - 1, L.W, 1, '#546f4a');
  roomPx(g, 0, L.wallH, L.W, 1, 'rgba(60,45,25,0.18)');
  for (const w of (L.windows || [])) roomWindow(g, w);
  // Jar shelf back.
  const sh = L.shelf;
  roomPx(g, sh.x, sh.y, sh.w, sh.jarY - sh.y + 1, '#8a5a3a');
  roomPx(g, sh.x, sh.y, sh.w, 1, '#6f462b');
  roomPx(g, sh.x - 1, sh.jarY, sh.w + 2, 2, '#b47c4d');
  roomPx(g, sh.x - 1, sh.jarY + 1, sh.w + 2, 1, '#6d4529');
  roomPx(g, sh.x + 2, sh.jarY + 2, 2, 2, '#6d4529');
  roomPx(g, sh.x + sh.w - 4, sh.jarY + 2, 2, 2, '#6d4529');
  roomSign(g, L.sign, signName);
  roomFrame(g, L.frame);
  roomMat(g, L.mat);
  roomRug(g, L.rug);
  roomDoor(g, L);
  roomTable(g, L);
  roomCounter(g, L);
  for (let i = 0; i < POT_COUNT; i += 1) roomStationBase(g, L, i);
  for (const d of (L.displays || [])) roomDisplayBase(g, d);
  roomTeaBase(g, L.tea);
  return c;
}

// One palette for each neighbor, in the same order as CUSTOMERS, so each neighbor always looks the same.
const ROOM_PEOPLE = [
  { shirt: '#d98c6a', pants: '#5b6b7a', hair: '#5a3a28', skin: '#f2c9a0', ears: 'bunny' },
  { shirt: '#7fa98a', pants: '#6b5a4a', hair: '#2f3b2f', skin: '#e8b58c', ears: 'bear' },
  { shirt: '#e7b95c', pants: '#526a80', hair: '#8a4a34', skin: '#f6d2ad', ears: 'cat' },
  { shirt: '#b48ac9', pants: '#4c5a6a', hair: '#3a2c22', skin: '#d9a47c', ears: 'fox' },
  { shirt: '#6fa8b8', pants: '#6a5d4b', hair: '#b0723c', skin: '#f0c39a', ears: 'tuft' },
  { shirt: '#d97f8e', pants: '#56627a', hair: '#d9b26a', skin: '#c98d63', ears: 'bunny' },
  { shirt: '#8fbf6f', pants: '#5c4d3f', hair: '#4a3526', skin: '#f3cba4', ears: 'frog' },
  { shirt: '#e39a5c', pants: '#4f6373', hair: '#6b4a33', skin: '#edc098', ears: 'bear' },
  { shirt: '#c98a5c', pants: '#4f5a6a', hair: '#2c2c30', skin: '#a86f4c', ears: 'tuft' },
  { shirt: '#7d9fd0', pants: '#5a4f45', hair: '#d9b26a', skin: '#f3cba4', ears: 'cat' },
  { shirt: '#5c8a72', pants: '#4a4438', hair: '#6a6a66', skin: '#dcae86', ears: 'bunny' },
  { shirt: '#f0c24a', pants: '#7a5a3a', hair: '#2f2620', skin: '#8f5f3e', ears: 'frog' },
];

// The room look for an order's customer. Older saves without a look fall back to the name.
function roomPalFor(order, fallback) {
  const c = order && order.customer;
  if (!c) return fallback;
  let look = Number.isInteger(c.look) ? c.look : NaN;
  if (Number.isNaN(look)) {
    const byName = CUSTOMERS.find((x) => x.name === c.name);
    if (byName) look = byName.look;
  }
  if (Number.isInteger(look) && look >= 0) return ROOM_PEOPLE[look % ROOM_PEOPLE.length];
  return fallback;
}

// Each VIP guest has its own signature outfit. drawPerson reads the vip field for the extra details.
const VIP_LOOKS = {
  'mc-haze': { shirt: '#3a3350', pants: '#262636', hair: '#1c1814', skin: '#b9825a', ears: 'none', vip: 'rapper' },
  'sir-sterling': { shirt: '#2c3e5c', pants: '#243248', hair: '#c9c2b8', skin: '#f0c8a2', ears: 'none', vip: 'tycoon' },
  'willie-pines': { shirt: '#5b7fa6', pants: '#3f5a7a', hair: '#b0522d', skin: '#e8b58c', ears: 'none', vip: 'willie' },
  'snoop-bud': { shirt: '#4a6fa5', pants: '#2f3f5a', hair: '#1c1814', skin: '#8a5a3a', ears: 'none', hat: 'cap', hatColor: '#3f7a4e', vip: 'snoop' },
  'dr-beak': { shirt: '#2a2531', pants: '#1e1b24', hair: '#1e1b24', skin: '#e8e2d4', ears: 'none', vip: 'plague' },
  'prof-pockets': { shirt: '#8fb7d9', pants: '#6b5335', hair: '#4a3526', skin: '#f6d2ad', ears: 'none', vip: 'nerd' },
  'sol-breeze': { shirt: '#f08a5d', pants: '#f3e3c3', hair: '#3a2a1e', skin: '#c98d63', ears: 'none', hat: 'straw', vip: 'beach' },
  'frost-finn': { shirt: '#3f6b8a', pants: '#2c3f55', hair: '#c9c2b8', skin: '#f3d2b3', ears: 'none', vip: 'snow' },
};

// Small round portrait of the actual room customer for order cards and lists.
function avatarLookFor(order) {
  if (order && order.vipId && VIP_LOOKS[order.vipId]) return `vip:${order.vipId}`;
  const specialId = order && (order.specialId || (order.customer && order.customer.specialId));
  if (specialId && getSpecialGuest(specialId)) return `special:${specialId}`;
  const c = order && order.customer;
  let look = c && Number.isInteger(c.look) ? c.look : NaN;
  if (Number.isNaN(look) && c) {
    const byName = CUSTOMERS.find((x) => x.name === c.name);
    if (byName) look = byName.look;
  }
  return `look:${clamp(Number.isInteger(look) ? look : 0, 0, ROOM_PEOPLE.length - 1)}`;
}
function avatarPal(look) {
  if (typeof look === 'string' && look.startsWith('vip:')) return VIP_LOOKS[look.slice(4)] || ROOM_PEOPLE[0];
  if (typeof look === 'string' && look.startsWith('special:')) return { ...ROOM_PEOPLE[0], special: look.slice(8) };
  return ROOM_PEOPLE[clamp(Number(String(look || '').replace('look:', '')) || 0, 0, ROOM_PEOPLE.length - 1)];
}
function customerAvatarHTML(order) {
  const color = escapeHTML((order && order.customer && order.customer.color) || '#efe2c8');
  const look = avatarLookFor(order);
  return `<span class="order-avatar" style="--avatar:${color}" aria-hidden="true"><canvas class="avatar-canvas" width="60" height="60" data-avatar-look="${escapeHTML(look)}"></canvas></span>`;
}
function paintCustomerAvatars() {
  const els = document.querySelectorAll('canvas.avatar-canvas[data-avatar-look]');
  els.forEach((cv) => {
    if (cv.dataset.painted === '1') return;
    const g = cv.getContext && cv.getContext('2d');
    if (!g) return;
    const W = cv.width || 60; const H = cv.height || 60; const scale = 3;
    g.clearRect(0, 0, W, H);
    g.imageSmoothingEnabled = false;
    const pal = avatarPal(cv.dataset.avatarLook);
    const cs = { ...pal, facing: 1, moving: false, phase: 0.4, carrying: null, noShadow: true };
    g.save();
    if (pal.special) {
      g.translate(Math.round(W / 2), H - 1 * scale);
      g.scale(scale, scale);
      drawSpecialGuest(g, 0, 0, cs);
    } else {
      g.translate(Math.round(W / 2 - 11.5 * scale), H - 21 * scale);
      g.scale(scale, scale);
      drawPerson(g, 11, 21, cs);
    }
    g.restore();
    cv.dataset.painted = '1';
  });
}
function guestLook(order, fallback) {
  if (order && order.vipId && VIP_LOOKS[order.vipId]) return VIP_LOOKS[order.vipId];
  const specialId = order && (order.specialId || (order.customer && order.customer.specialId));
  if (specialId && getSpecialGuest(specialId)) return { ...fallback, special: specialId };
  return fallback;
}

function drawHeart(gc, x, y, color = '#ef8fa0', light = '#ffc2cc') {
  roomPx(gc, x - 2, y - 1, 2, 1, color);
  roomPx(gc, x + 1, y - 1, 2, 1, color);
  roomPx(gc, x - 3, y, 7, 2, color);
  roomPx(gc, x - 2, y + 2, 5, 1, color);
  roomPx(gc, x - 1, y + 3, 3, 1, color);
  roomPx(gc, x, y + 4, 1, 1, color);
  roomPx(gc, x - 2, y - 1, 1, 1, light);
}

// Draws one accessory on a pet head. head gives the face box and the top of the head,
// so the same eight accessories fit the small sloth, the round cat, and the big hamster.
function drawPetAccessory(gc, accessory, head, dir) {
  const hx = head.x; const hy = head.y; const w = head.w || 6; const h = head.h || 5;
  const topY = head.top == null ? hy : head.top;
  const neckY = head.neckY == null ? hy + h : head.neckY;
  const cx = hx + Math.round(w / 2);
  const wide = w >= 10;
  if (accessory === 'bandana') {
    const bw = wide ? 8 : 5;
    const bx = cx - Math.floor(bw / 2);
    const by = neckY;
    roomPx(gc, bx, by, bw, 1, '#d96b6b');
    roomPx(gc, bx, by + 1, bw - 1, 1, '#b54a52');
    const tx = dir > 0 ? bx + bw : bx - 1;
    roomPx(gc, tx, by, 1, 2, '#f0a0a0');
    roomPx(gc, tx + (dir > 0 ? 1 : -1), by + 1, 1, 1, '#f7c4c4');
  } else if (accessory === 'flower') {
    const fx = dir > 0 ? hx + w - 1 : hx;
    const fy = topY - 1;
    roomPx(gc, fx - 1, fy, 3, 1, '#fff4d6');
    roomPx(gc, fx, fy - 1, 1, 3, '#fff4d6');
    roomPx(gc, fx - 1, fy - 1, 1, 1, '#f6d27a');
    roomPx(gc, fx + 1, fy + 1, 1, 1, '#f6d27a');
    roomPx(gc, fx, fy, 1, 1, '#f2b84b');
  } else if (accessory === 'bow') {
    const bx = cx - 2;
    const by = topY - 2;
    roomPx(gc, bx, by, 2, 2, '#e57f97');
    roomPx(gc, bx + 2, by, 2, 2, '#e57f97');
    roomPx(gc, bx + 1, by, 1, 2, '#b65168');
    roomPx(gc, bx, by + 1, 1, 1, '#f5b3c0');
    roomPx(gc, bx + 3, by + 1, 1, 1, '#f5b3c0');
  } else if (accessory === 'crown') {
    // A little flower crown across the top of the head.
    const yy = topY - 1;
    const cols = ['#f6c85f', '#f39ab5', '#fff4d6', '#a9c7a0'];
    for (let i = 0; i < w; i += 1) roomPx(gc, hx + i, yy + (i === 0 || i === w - 1 ? 1 : 0), 1, 1, cols[i % 4]);
    roomPx(gc, hx + Math.round(w * 0.32), yy - 1, 1, 1, '#8fbf7a');
    roomPx(gc, cx - 1, yy + 1, 1, 1, '#6f9c5e');
    roomPx(gc, hx + Math.round(w * 0.68), yy - 1, 1, 1, '#f39ab5');
  } else if (accessory === 'shades') {
    // Tinted shades over the eyes. Big heads get two full lenses with a bridge.
    const ey = hy + 2;
    if (wide) {
      const ex = hx + (w >= 11 ? 2 : 1);
      roomPx(gc, ex, ey, 3, 3, '#3b3350');
      roomPx(gc, ex + 4, ey, 3, 3, '#3b3350');
      roomPx(gc, ex + 3, ey + 1, 1, 1, '#3b3350');
      roomPx(gc, ex + 1, ey + 1, 1, 1, '#8fa6d8');
      roomPx(gc, ex + 5, ey + 1, 1, 1, '#8fa6d8');
    } else {
      const ex = dir > 0 ? hx + 2 : hx + 1;
      roomPx(gc, ex, ey, 4, 2, '#3b3350');
      roomPx(gc, ex + 4, ey, 1, 1, '#3b3350');
      roomPx(gc, ex + 1, ey, 1, 1, '#8fa6d8');
      roomPx(gc, ex + 3, ey, 1, 1, '#8fa6d8');
    }
  } else if (accessory === 'peace') {
    // A sage collar with a cream peace-sign tag.
    const bw = wide ? 8 : 5;
    const bx = cx - Math.floor(bw / 2);
    const by = neckY;
    roomPx(gc, bx, by, bw, 1, '#5f8a52');
    roomPx(gc, bx + 1, by + 1, bw - 2, 1, '#8fbf7a');
    const tx = cx - 1; const ty = by + 2;
    roomPx(gc, tx, ty, 2, 2, '#fff4d6');
    roomPx(gc, tx, ty, 1, 1, '#5f8a52');
    roomPx(gc, tx + 1, ty + 1, 1, 1, '#5f8a52');
  } else if (accessory === 'leaf') {
    // A tiny sage leaf hat with a stem.
    const lx = cx - 2;
    roomPx(gc, lx, topY - 1, 4, 2, '#7fae6b');
    roomPx(gc, lx + 1, topY - 2, 2, 1, '#9cc786');
    roomPx(gc, lx + 4, topY, 1, 1, '#5f8a5e');
    roomPx(gc, lx + 1, topY - 1, 1, 1, '#c4dca2');
  }
}

// Pixel pets that wander the shop floor. (x, y) is the spot under their feet.
function drawPet(gc, id, x, y, facing, phase, moving, happy, time, sleeping = false) {
  const fx = Math.round(x); const fy = Math.round(y);
  const dir = facing >= 0 ? 1 : -1;
  const look = petLook(id);
  const colors = look.colors;
  const accessory = look.accessory;
  if (id === 'sloth' && sleeping) {
    // Curled up in bed with closed eyes and little Zzz drifting up.
    const brown = colors[0]; const dark = colors[1]; const face = colors[2]; const patch = colors[3];
    const by = fy - 5;
    roomPx(gc, fx - 6, fy - 1, 13, 2, 'rgba(40,30,15,0.20)');
    roomRound(gc, fx - 6, by + 1, 13, 6, dark, 2);
    roomRound(gc, fx - 6, by, 12, 6, brown, 2);
    roomPx(gc, fx - 4, by, 8, 1, '#bba488');
    // Head resting on the pillow side.
    roomRound(gc, fx + 1, by - 3, 7, 5, brown, 2);
    roomRound(gc, fx + 2, by - 2, 5, 4, face, 1);
    roomPx(gc, fx + 2, by - 1, 2, 1, patch);
    roomPx(gc, fx + 5, by - 1, 1, 1, patch);
    roomPx(gc, fx + 3, by + 1, 2, 1, '#3a2c22');
    // Slow breathing rise and fall.
    const breath = Math.sin((time || 0) * 1.6 + fx) > 0 ? 1 : 0;
    roomPx(gc, fx - 3, by - 1 - breath, 5, 1, '#bba488');
    drawPetAccessory(gc, accessory, { x: fx + 2, y: by - 3, w: 6, h: 5, top: by - 3, neckY: by + 2 }, 1);
    const t = time || 0;
    for (let i = 0; i < 3; i += 1) {
      const q = (t * 0.45 + i * 0.33) % 1;
      const zx = fx + 9 + Math.round(q * 5) + (i % 2);
      const zy = by - 7 - Math.round(q * 11);
      const big = i > 0;
      gc.globalAlpha = clamp(1 - q, 0.15, 1);
      if (big) {
        roomPx(gc, zx, zy, 4, 1, '#eef6ff');
        roomPx(gc, zx + 2, zy + 1, 2, 1, '#eef6ff');
        roomPx(gc, zx, zy + 2, 4, 1, '#eef6ff');
      } else {
        roomPx(gc, zx, zy, 3, 1, '#eef6ff');
        roomPx(gc, zx + 1, zy + 1, 1, 1, '#eef6ff');
        roomPx(gc, zx, zy + 2, 3, 1, '#eef6ff');
      }
      gc.globalAlpha = 1;
    }
    return;
  }
  if (id === 'cat') {
    const body = colors[0]; const dark = colors[1]; const light = colors[2]; const cream = colors[3];
    const walk = moving ? Math.sin(phase * 10) : 0;
    const bob = moving ? (walk > 0.3 ? -1 : 0) : (happy ? (Math.sin(phase * 12) > 0 ? -1 : 0) : 0);
    const top = fy - 8 + bob;
    roomPx(gc, fx - 6, fy - 1, 13, 2, 'rgba(40,30,15,0.22)');
    // Tail curls up behind the body.
    const sway = Math.round(Math.sin(time * 2.4 + fx * 0.2));
    const tx = dir > 0 ? fx - 8 : fx + 6;
    roomPx(gc, tx, top + 2, 2, 4, body);
    roomPx(gc, tx + (dir > 0 ? 1 : 0), top - 1 + sway, 2, 3, body);
    roomPx(gc, tx + (dir > 0 ? 2 : 0), top - 1 + sway, 1, 1, dark);
    // Fat round body with stripes.
    roomRound(gc, fx - 6, top, 12, 7, body, 2);
    roomRound(gc, fx - 5, top + 4, 10, 3, light, 2);
    roomPx(gc, fx - 4, top, 1, 2, dark);
    roomPx(gc, fx - 1, top, 1, 2, dark);
    roomPx(gc, fx + 2, top, 1, 2, dark);
    // Paws.
    const step = moving ? (walk > 0 ? 1 : -1) : 0;
    roomPx(gc, fx + dir * 2 - 1, fy - 2 + (step > 0 ? -1 : 0), 2, 2, cream);
    roomPx(gc, fx - dir * 3 - 1, fy - 2 + (step < 0 ? -1 : 0), 2, 2, light);
    // Head with ears and a cream muzzle.
    const hx = dir > 0 ? fx + 1 : fx - 7;
    roomRound(gc, hx, top - 4, 6, 5, body, 1);
    roomPx(gc, hx, top - 6, 2, 2, body);
    roomPx(gc, hx + 4, top - 6, 2, 2, body);
    roomPx(gc, hx, top - 6, 1, 1, '#f3b7a8');
    roomPx(gc, hx + 5, top - 6, 1, 1, '#f3b7a8');
    roomPx(gc, hx + (dir > 0 ? 2 : 0), top - 1, 4, 2, cream);
    const e1 = hx + (dir > 0 ? 2 : 1); const e2 = hx + (dir > 0 ? 4 : 3);
    if (happy) {
      roomPx(gc, hx + (dir > 0 ? 1 : 0), top - 2, 2, 1, '#3a2c22');
      roomPx(gc, hx + (dir > 0 ? 4 : 3), top - 2, 2, 1, '#3a2c22');
    } else {
      roomPx(gc, e1, top - 2, 1, 1, '#3a2c22');
      roomPx(gc, e2, top - 2, 1, 1, '#3a2c22');
    }
    roomPx(gc, dir > 0 ? hx + 5 : hx, top - 1, 1, 1, '#e88a8a');
    drawPetAccessory(gc, accessory, { x: hx, y: top - 4, w: 6, h: 5, top: top - 4, neckY: top + 1 }, dir);
    return;
  }
  if (id === 'sloth') {
    const brown = colors[0]; const dark = colors[1]; const face = colors[2]; const patch = colors[3]; const claw = colors[4];
    const walk = moving ? Math.sin(phase * 4) : 0;
    const bob = moving && walk > 0.4 ? -1 : 0;
    const top = fy - 7 + bob;
    roomPx(gc, fx - 6, fy - 1, 13, 2, 'rgba(40,30,15,0.22)');
    roomPx(gc, fx - dir * 4 - 1, fy - 3, 2, 2, dark);
    roomPx(gc, fx - 6, top + 1, 2, 3, dark);
    // Low, round body.
    roomRound(gc, fx - 6, top, 12, 6, brown, 2);
    roomPx(gc, fx - 4, top, 8, 1, '#bba488');
    // Long front arm with claws that swings as it shuffles.
    const armX = dir > 0 ? fx + 1 : fx - 3;
    const armDrop = moving && walk > 0 ? 1 : 0;
    roomPx(gc, armX, top + 2, 2, 4 + armDrop, brown);
    roomPx(gc, armX, top + 6 + armDrop, 2, 1, claw);
    // Head with eye mask, nose and a tiny leaf.
    const hx = dir > 0 ? fx + 2 : fx - 8;
    roomRound(gc, hx, top - 4, 6, 5, brown, 1);
    roomRound(gc, hx + 1, top - 3, 4, 4, face, 1);
    roomPx(gc, hx + 1, top - 2, 1, 2, patch);
    roomPx(gc, hx + 4, top - 2, 1, 2, patch);
    roomPx(gc, hx + 1, top - 2, 1, 1, '#f6edd8');
    roomPx(gc, hx + 4, top - 2, 1, 1, '#f6edd8');
    roomPx(gc, hx + 2, top, 2, 1, '#3a2c22');
    roomPx(gc, hx + 2, top - 5, 2, 1, '#7fae6b');
    if (happy) roomPx(gc, dir > 0 ? hx + 5 : hx, top + 1, 1, 1, '#e88a8a');
    drawPetAccessory(gc, accessory, { x: hx, y: top - 4, w: 6, h: 5, top: top - 4, neckY: top + 1 }, dir);
    return;
  }
  // Turtle.
  const shell = colors[0]; const shellL = colors[1]; const shellD = colors[2]; const skin = colors[3]; const skinD = colors[4];
  const walk = moving ? Math.sin(phase * 6) : 0;
  const bob = moving && walk > 0.4 ? -1 : 0;
  const top = fy - 7 + bob;
  roomPx(gc, fx - 6, fy - 1, 13, 2, 'rgba(40,30,15,0.22)');
  const hx = dir > 0 ? fx + 5 : fx - 8;
  roomRound(gc, hx, top + 2, 4, 3, skin, 1);
  roomPx(gc, hx + (dir > 0 ? 2 : 1), top + 3, 1, 1, '#2f3a2a');
  if (happy) roomPx(gc, hx + (dir > 0 ? 3 : 0), top + 2, 1, 1, '#e88a8a');
  roomPx(gc, dir > 0 ? fx - 7 : fx + 6, top + 4, 2, 1, skin);
  roomRound(gc, fx - 6, top, 12, 6, shellD, 2);
  roomRound(gc, fx - 5, top, 10, 5, shell, 2);
  roomPx(gc, fx - 3, top, 6, 1, shellL);
  roomPx(gc, fx - 2, top + 2, 2, 2, shellD);
  roomPx(gc, fx + 1, top + 2, 2, 2, shellD);
  roomPx(gc, fx - 4, top + 3, 1, 1, shellD);
  roomPx(gc, fx + 4, top + 3, 1, 1, shellD);
  const step = moving ? (walk > 0 ? 1 : -1) : 0;
  roomPx(gc, fx - 4, fy - 2 + (step > 0 ? -1 : 0), 2, 2, skinD);
  roomPx(gc, fx + 2, fy - 2 + (step < 0 ? -1 : 0), 2, 2, skinD);
  drawPetAccessory(gc, accessory, { x: hx, y: top + 2, w: 4, h: 3, top: top + 2, neckY: top + 5 }, dir);
}

// ----- Occasional idle breaks for workers -----
// Each actor gets a list of break kinds (joint, book, phone, gameboy, stretch, sweep, doze). A break starts now and then while the actor is idle.
function makeIdle(kinds) {
  const list = Array.isArray(kinds) && kinds.length ? kinds : ['phone'];
  return { kinds: list, kind: null, t: 0, dur: 0, next: 3.5 + Math.random() * 5.5 };
}
function stopIdle(actor) {
  const idle = actor && actor.idle;
  if (!idle) return;
  if (idle.kind) idle.next = 2.5 + Math.random() * 4;
  idle.kind = null; idle.t = 0; idle.dur = 0;
}
function stepIdle(actor, dt, isIdle) {
  const idle = actor && actor.idle;
  if (!idle || !(dt > 0)) return;
  if (!isIdle) { stopIdle(actor); return; }
  if (idle.kind) {
    idle.t += dt;
    if (idle.t >= idle.dur) { idle.kind = null; idle.t = 0; idle.dur = 0; idle.next = 9 + Math.random() * 11; }
    return;
  }
  idle.next -= dt;
  if (idle.next > 0) return;
  idle.kind = idle.kinds[Math.floor(Math.random() * idle.kinds.length)] || 'phone';
  idle.t = 0;
  // A doze break is a short nod off; a Game Boy break is a few seconds; the other breaks last a little longer.
  idle.dur = (idle.kind === 'doze' ? 2.8 : idle.kind === 'gameboy' ? 4.5 : 4.2) + Math.random() * (idle.kind === 'gameboy' ? 1.5 : 2.2);
}
function idleProp(actor) {
  const idle = actor && actor.idle;
  return idle && idle.kind ? { kind: idle.kind, t: idle.t, dur: idle.dur } : null;
}

// Draws the prop for an idle break in front of the person. bx and top match drawPerson.
function drawIdleProp(gc, idle, bx, top, s) {
  const dir = s.facing >= 0 ? 1 : -1;
  const lift = clamp(Math.min(idle.t / 0.35, (idle.dur - idle.t) / 0.35), 0, 1);
  const up = Math.round((1 - lift) * 4);
  const p = idle.t;
  if (idle.kind === 'phone') {
    const px = dir > 0 ? bx + 7 : bx - 2;
    const py = top + 5 + up;
    roomPx(gc, px, py, 4, 6, '#343a40');
    roomPx(gc, px + 1, py + 1, 2, 4, '#bfe4f2');
    roomPx(gc, px + 1, py + 2 + (Math.floor(p / 0.75) % 3), 2, 1, '#6fa8c4');
    if (Math.sin(p * 5.5) > 0.2) roomPx(gc, px + (dir > 0 ? 4 : -1), py + 1, 1, 1, '#dff4ff');
    roomPx(gc, dir > 0 ? bx + 8 : bx, top + 8 + up, 1, 1, s.skin);
    return;
  }
  if (idle.kind === 'gameboy') {
    // A chunky handheld console held up in front of the chest. Both hands grip the sides.
    const gx = bx - 1;
    const gy = top + 4 + up;
    roomRound(gc, gx, gy, 10, 9, '#454650', 2);
    roomPx(gc, gx + 1, gy + 1, 8, 7, '#d3cdbb');
    roomPx(gc, gx + 1, gy + 1, 8, 1, '#eee8d8');
    roomPx(gc, gx + 1, gy + 7, 8, 1, '#b3ad9c');
    // Screen with a tiny bouncing pixel game.
    roomPx(gc, gx + 1, gy + 1, 8, 4, '#5f656e');
    roomPx(gc, gx + 2, gy + 2, 6, 2, '#aec75f');
    const hop = Math.floor(p * 4) % 2;
    const run = Math.floor(p * 3) % 4;
    roomPx(gc, gx + 2 + run, gy + (hop ? 2 : 3), 2, 1, '#2f4a22');
    roomPx(gc, gx + 6 - run, gy + 3, 1, 1, '#6f8b3d');
    // D-pad on the left.
    roomPx(gc, gx + 1, gy + 6, 4, 1, '#3b3c46');
    roomPx(gc, gx + 2, gy + 5, 1, 3, '#3b3c46');
    // A and B buttons on the right. They flash as the player taps them.
    const tap = Math.floor(p * 6) % 3;
    roomPx(gc, gx + 7, gy + 5, 2, 1, tap === 1 ? '#f08a9a' : '#c2455c');
    roomPx(gc, gx + 5, gy + 7, 2, 1, tap === 2 ? '#f08a9a' : '#b83b52');
    // Hands on each side of the console.
    roomPx(gc, gx - 1, gy + 5, 2, 2, s.skin);
    roomPx(gc, gx + 9, gy + 5, 2, 2, s.skin);
    return;
  }
  if (idle.kind === 'book') {
    const bookX = bx - 1;
    const bookY = top + 5 + up;
    roomPx(gc, bookX, bookY, 10, 7, '#465a7d');
    roomPx(gc, bookX + 1, bookY + 1, 3, 5, '#fbf2de');
    roomPx(gc, bookX + 6, bookY + 1, 3, 5, '#f3e6cc');
    roomPx(gc, bookX + 5, bookY + 1, 1, 5, '#263650');
    roomPx(gc, bookX + 1, bookY + 1, 8, 1, '#fffaf0');
    roomPx(gc, bookX + 2, bookY + 3, 2, 1, '#9a8768');
    roomPx(gc, bookX + 2, bookY + 5, 2, 1, '#9a8768');
    roomPx(gc, bookX + 7, bookY + 3, 2, 1, '#9a8768');
    roomPx(gc, bookX + 7, bookY + 5, 2, 1, '#9a8768');
    roomPx(gc, bookX + 8, bookY + 6, 1, 2, '#c96a52');
    roomPx(gc, bookX - 1, bookY + 3, 2, 1, s.skin);
    roomPx(gc, bookX + 9, bookY + 3, 2, 1, s.skin);
    const turn = p % 1.9;
    if (turn < 0.42) {
      const flap = Math.round(Math.sin((turn / 0.42) * Math.PI) * 2);
      roomPx(gc, bookX + 6, bookY + 1 - flap, 3, 1 + flap, '#fff8ea');
      roomPx(gc, bookX + 6, bookY + 1, 3, 1, '#e2d2b2');
    }
    return;
  }
  if (idle.kind === 'stretch') {
    // A big reach-up stretch: both arms lift high and sway a little.
    const reach = top + 2 - Math.round(lift * 2) - (Math.sin(p * 2.4) > 0.3 ? 1 : 0);
    const swayX = Math.round(Math.sin(p * 2.1) * 1.2);
    const lx = bx + 1 + swayX; const rx = bx + 8 + swayX;
    roomLine(gc, lx, top + 6, lx - 2, reach, s.shirt);
    roomLine(gc, lx, top + 6, lx - 3, reach, s.shirt);
    roomLine(gc, rx, top + 6, rx + 2, reach, s.shirt);
    roomLine(gc, rx, top + 6, rx + 3, reach, s.shirt);
    roomPx(gc, lx - 4, reach - 1, 2, 2, s.skin);
    roomPx(gc, rx + 3, reach - 1, 2, 2, s.skin);
    if (lift > 0.6) {
      const sp = Math.floor(p * 4) % 2;
      roomPx(gc, lx - 6, reach - 4 - sp, 1, 1, '#fff2b8');
      roomPx(gc, rx + 6, reach - 5 + sp, 1, 1, '#fff2b8');
    }
    return;
  }
  if (idle.kind === 'sweep') {
    // Sweeping the floor: a long dark-handled broom pushed back and forth, with little dust puffs.
    const push = Math.round(Math.sin(Math.PI * Math.min(1, p / 1.1)) * 3);
    const sw = push * dir;
    const floorY = top + 13;
    const handX = dir > 0 ? bx + 6 : bx + 2;
    const handY = top + 8 + up;
    const headX = (dir > 0 ? bx + 9 : bx - 2) + sw;
    const headY = floorY - 1;
    roomLine(gc, handX, handY, headX, headY - 3, '#6d4a2c');
    roomLine(gc, handX, handY + 1, headX, headY - 2, '#8a653f');
    roomPx(gc, handX, handY, 2, 2, s.skin);
    const hx2 = dir > 0 ? headX - 2 : headX - 4;
    roomPx(gc, hx2, headY - 2, 6, 1, '#8a5a36');
    roomPx(gc, hx2, headY - 1, 6, 2, '#d9b26a');
    roomPx(gc, hx2, headY - 1, 6, 1, '#efd497');
    roomPx(gc, hx2, headY + 1, 6, 1, '#b98c4c');
    if (lift > 0.6) {
      const q = (p * 1.6) % 1;
      const dustX = headX + dir * (3 + Math.round(q * 3));
      roomPx(gc, dustX, floorY - 2 - Math.round(q * 2), 1, 1, q > 0.5 ? 'rgba(240,228,200,0.45)' : 'rgba(240,228,200,0.8)');
      roomPx(gc, dustX + dir, floorY - 1 - Math.round(q * 3), 1, 1, 'rgba(240,228,200,0.55)');
    }
    return;
  }
  if (idle.kind === 'doze') {
    // Nodding off on their feet: eyes droop shut, then they jolt awake again.
    const nodCycle = p % 2.4;
    const asleep = nodCycle < 1.5;
    const look = dir > 0 ? 0 : -1;
    if (asleep) {
      // Cover the open eyes and draw a dark shut lid line just under them.
      roomPx(gc, bx + 3 + look, top + 3, 1, 1, s.skin);
      roomPx(gc, bx + 5 + look, top + 3, 1, 1, s.skin);
      roomPx(gc, bx + 3 + look, top + 4, 1, 1, '#6b5140');
      roomPx(gc, bx + 5 + look, top + 4, 1, 1, '#6b5140');
    } else if (nodCycle < 1.85) {
      // A little wake-up jolt.
      const jx = dir > 0 ? bx + 9 : bx - 3;
      roomPx(gc, jx, top - 3, 1, 2, '#ffe08a');
      roomPx(gc, jx, top, 1, 1, '#ffe08a');
    }
    // Zzz drift up above the head, then thin out when they wake.
    if (lift > 0.3 || asleep) {
      const zx0 = dir > 0 ? bx + 8 : bx - 4;
      for (let i = 0; i < 2; i += 1) {
        const q = (p * 0.45 + i * 0.5) % 1;
        if (!asleep && q < 0.5) continue;
        gc.globalAlpha = asleep ? clamp(1 - q * 0.6, 0.2, 1) : clamp((1 - q) * 0.7, 0, 0.6);
        const zx = zx0 + dir * (i + Math.round(q * 2));
        const zy = top - 2 - Math.round(q * 8);
        roomPx(gc, zx, zy, 3, 1, '#eef6ff');
        roomPx(gc, zx + 1, zy + 1, 1, 1, '#eef6ff');
        roomPx(gc, zx, zy + 2, 3, 1, '#eef6ff');
        gc.globalAlpha = 1;
      }
    }
    return;
  }
  if (idle.kind === 'joint') {
    const handX = dir > 0 ? bx + 6 : bx + 2;
    const handY = top + 7 + up;
    const tipX = dir > 0 ? bx + 10 : bx - 2;
    const tipY = top + 3 + up;
    roomLine(gc, handX, handY, tipX, tipY, '#f8f0de');
    roomLine(gc, handX, handY + 1, tipX, tipY + 1, '#fffaf0');
    roomPx(gc, tipX, tipY, 1, 2, '#f08b3a');
    roomPx(gc, tipX, tipY, 1, 1, '#fff3c4');
    if (Math.sin(p * 5) > 0.45) roomPx(gc, tipX + dir, tipY - 1, 1, 1, '#ffb45a');
    roomPx(gc, handX, handY, 2, 2, s.skin);
    if (lift > 0.5) {
      for (let i = 0; i < 3; i += 1) {
        const q = ((p * 0.5) + i * 0.34) % 1;
        const sx = tipX + dir * (1 + Math.round(q * 3)) + Math.round(Math.sin((p + i) * 2.2) * 1.4);
        const sy = tipY - 2 - Math.round(q * 12);
        roomPx(gc, sx, sy, q > 0.55 ? 2 : 1, 2, q > 0.6 ? 'rgba(244,248,244,0.5)' : 'rgba(244,248,244,0.85)');
      }
    }
    // Now and then, blow out a soft little puff of smoke from the mouth.
    const puffT = p % 2.4;
    if (lift > 0.5 && puffT > 0.75 && puffT < 1.95) {
      const q = (puffT - 0.75) / 1.2;
      const front = bx + (dir > 0 ? 5 : 2);
      const px = front + dir * (2 + Math.round(q * 9));
      const py = top + 4 - Math.round(q * 3) - Math.round(Math.sin(q * Math.PI));
      const size = q < 0.22 ? 1 : (q < 0.68 ? 2 : 3);
      gc.globalAlpha = clamp(1 - q * 0.6, 0.25, 0.95);
      roomPx(gc, px, py, size + 1, size, '#f7faf7');
      roomPx(gc, px + dir, py - 1, Math.max(1, size - 1), 1, '#ffffff');
      roomPx(gc, px + dir * 2, py + (size > 1 ? 1 : 0), 1, 1, 'rgba(244,248,244,0.78)');
      roomPx(gc, px - dir, py + size - 1, 1, 1, 'rgba(244,248,244,0.65)');
      gc.globalAlpha = 1;
    }
  }
}

function drawPerson(gc, x, y, s) {
  const fx = Math.round(x); const fy = Math.round(y);
  const dir = s.facing < 0 ? -1 : 1;
  const walk = s.moving ? Math.sin(s.phase * 11) : 0;
  const bob = s.moving ? (walk > 0.2 ? -1 : 0) : (Math.sin(s.phase * 2.2) > 0.72 ? -1 : 0);
  const idle = !s.moving && !s.carrying && s.idle && s.idle.kind ? s.idle : null;
  // A gentle side-to-side sway while standing still, when no other lean is set.
  const sway = !s.moving && !s.carrying && s.lean == null && !s.arm ? Math.round(Math.sin(s.phase * 1.5 + (s.seed || 0))) : 0;
  const bx = fx - 4 + (s.lean || 0) + sway; const top = fy - 13 + bob + (s.topShift || 0);
  if (!s.noShadow) roomPx(gc, fx - 3, fy - 1, 7, 2, 'rgba(40,30,15,0.25)');
  const step = s.moving ? (walk > 0 ? 1 : -1) : 0;
  // Each lifted leg takes its shoe up with it, so no shoe is left behind on the floor.
  const liftL = step < 0 ? 1 : 0;
  const liftR = step > 0 ? 1 : 0;
  roomPx(gc, bx + 1, fy - 4, 2, 3 - liftL, s.pants);
  roomPx(gc, bx + 5, fy - 4, 2, 3 - liftR, s.pants);
  roomPx(gc, bx + 1, fy - 1 - liftL, 2, 1, '#463527');
  roomPx(gc, bx + 5, fy - 1 - liftR, 2, 1, '#463527');
  roomPx(gc, bx + 1, top + 5, 7, 5, s.shirt);
  if (s.apron) {
    roomPx(gc, bx + 2, top + 6, 5, 4, s.apron);
    roomPx(gc, bx + 3, top + 5, 1, 1, s.apron);
    roomPx(gc, bx + 5, top + 5, 1, 1, s.apron);
    roomPx(gc, bx + 4, top + 7, 1, 1, '#f7efdd');
  }
  roomPx(gc, bx + 1, top + 9, 7, 1, 'rgba(30,20,10,0.14)');
  const sw = s.moving ? (walk > 0 ? 1 : 0) : 0;
  roomPx(gc, bx, top + 6 + sw, 1, 3, s.shirt);
  roomPx(gc, bx, top + 9 + sw, 1, 1, s.skin);
  let hand = null;
  if (s.arm) {
    // A reaching arm for kitchen station work. dx is in the facing direction.
    const ax = dir > 0 ? bx + 8 : bx - 1; const ay = top + 6;
    const adx = Math.max(0, Math.round(s.arm.dx || 0)); const ady = Math.round(s.arm.dy || 0);
    const hx = ax + dir * adx; const hy = ay + 2 + ady;
    roomLine(gc, ax, ay, hx, hy, s.shirt);
    roomLine(gc, ax, ay + 1, hx, hy + 1, s.shirt);
    const handX = dir > 0 ? hx : hx - 1;
    roomPx(gc, handX, hy, 2, 2, s.skin);
    hand = [handX, hy];
  } else {
    roomPx(gc, bx + 8, top + 6 - sw, 1, 3, s.shirt);
    roomPx(gc, bx + 8, top + 9 - sw, 1, 1, s.skin);
  }
  // Head.
  roomPx(gc, bx + 1, top, 7, 6, s.skin);
  roomPx(gc, bx + 1, top, 7, 2, s.hair);
  roomPx(gc, bx, top + 1, 1, 3, s.hair);
  roomPx(gc, bx + 8, top + 1, 1, 3, s.hair);
  const look = s.facing < 0 ? -1 : 0;
  // Glance to the side now and then while standing idle, so waiting guests look alive.
  const glance = !s.moving && !s.carrying && !s.arm && !idle && Math.sin(s.phase * 0.85 + (s.seed || 0) * 1.7) > 0.86 ? 1 : 0;
  const eyeY = top + (idle && (idle.kind === 'book' || idle.kind === 'phone') ? 4 : 3);
  const ex = look + glance;
  roomPx(gc, bx + 3 + ex, eyeY, 1, 1, '#3a2c22');
  roomPx(gc, bx + 5 + ex, eyeY, 1, 1, '#3a2c22');
  // Ears.
  if (s.ears === 'bunny') { roomPx(gc, bx + 2, top - 3, 2, 3, s.hair); roomPx(gc, bx + 5, top - 3, 2, 3, s.hair); roomPx(gc, bx + 2, top - 2, 1, 2, '#f3c7c0'); roomPx(gc, bx + 6, top - 2, 1, 2, '#f3c7c0'); }
  else if (s.ears === 'cat') { roomPx(gc, bx + 1, top - 2, 2, 2, s.hair); roomPx(gc, bx + 6, top - 2, 2, 2, s.hair); }
  else if (s.ears === 'fox') { roomPx(gc, bx + 1, top - 2, 2, 2, '#d98c4a'); roomPx(gc, bx + 6, top - 2, 2, 2, '#d98c4a'); roomPx(gc, bx + 1, top - 2, 1, 1, '#fff1dd'); roomPx(gc, bx + 7, top - 2, 1, 1, '#fff1dd'); }
  else if (s.ears === 'bear') { roomPx(gc, bx + 1, top - 1, 2, 2, s.hair); roomPx(gc, bx + 6, top - 1, 2, 2, s.hair); }
  else if (s.ears === 'frog') { roomPx(gc, bx + 2, top - 2, 2, 2, '#7fb36b'); roomPx(gc, bx + 5, top - 2, 2, 2, '#7fb36b'); roomPx(gc, bx + 2, top - 2, 1, 1, '#f7f4e8'); roomPx(gc, bx + 6, top - 2, 1, 1, '#f7f4e8'); }
  else if (s.ears === 'tuft') { roomPx(gc, bx + 4, top - 2, 2, 2, s.hair); }
  // Hats.
  if (s.hat === 'straw') { roomPx(gc, bx - 1, top - 1, 11, 1, '#d9b26a'); roomPx(gc, bx + 2, top - 3, 5, 2, '#e8c77a'); roomPx(gc, bx + 2, top - 1, 5, 1, '#b8553f'); }
  else if (s.hat === 'bun') { roomPx(gc, bx + 3, top - 2, 3, 2, s.hair); roomPx(gc, bx + 4, top - 1, 1, 1, '#f3c7c0'); }
  else if (s.hat === 'chef') { roomPx(gc, bx + 1, top - 3, 7, 3, '#fffaf0'); roomPx(gc, bx, top - 1, 9, 1, '#fffaf0'); roomPx(gc, bx + 2, top - 4, 1, 1, '#fffaf0'); roomPx(gc, bx + 6, top - 4, 1, 1, '#fffaf0'); roomPx(gc, bx + 3, top - 3, 3, 1, '#e9dcc2'); }
  else if (s.hat === 'cap') {
    const cap = s.hatColor || '#d97a54';
    roomPx(gc, bx + 1, top - 2, 7, 2, cap);
    roomPx(gc, bx + 2, top - 2, 3, 1, '#f2a37c');
    const brim = s.facing < 0 ? bx - 1 : bx + 8;
    roomPx(gc, brim, top - 1, 2, 1, cap);
  }
  // VIP guests have their own signature outfits and props.
  if (s.vip === 'rapper') {
    // Dark do-rag with a tail, smoked glasses, gold chain, and a goatee.
    roomPx(gc, bx + 1, top, 7, 2, '#1f1f2a');
    roomPx(gc, bx, top + 1, 1, 3, '#1f1f2a');
    roomPx(gc, bx + 8, top + 1, 1, 3, '#1f1f2a');
    roomPx(gc, bx + 9, top + 1, 2, 2, '#1f1f2a');
    roomPx(gc, bx + 10, top + 3, 1, 2, '#1f1f2a');
    roomPx(gc, bx + 2 + look, top + 3, 2, 1, '#121218');
    roomPx(gc, bx + 5 + look, top + 3, 2, 1, '#121218');
    roomPx(gc, bx + 4 + look, top + 3, 1, 1, '#121218');
    roomPx(gc, bx + 2 + look, top + 2, 1, 1, '#4a4a58');
    roomPx(gc, bx + 4 + look, top + 5, 1, 1, '#201a16');
    roomPx(gc, bx + 3, top + 6, 3, 1, '#f3c94f');
    roomPx(gc, bx + 4, top + 7, 1, 1, '#f3c94f');
    roomPx(gc, bx + 4, top + 8, 1, 1, '#ffe58a');
  } else if (s.vip === 'tycoon') {
    // Tall black top hat with a gold band, crisp shirt front, red tie, and a gold watch.
    roomPx(gc, bx - 1, top - 1, 11, 1, '#1c1c24');
    roomPx(gc, bx + 2, top - 4, 5, 3, '#24242e');
    roomPx(gc, bx + 1, top, 7, 1, '#1c1c24');
    roomPx(gc, bx + 2, top - 2, 5, 1, '#e9b949');
    roomPx(gc, bx + 3, top - 4, 1, 1, '#4a4a5a');
    roomPx(gc, bx + 3, top + 6, 3, 2, '#fff8ec');
    roomPx(gc, bx + 4, top + 6, 1, 4, '#c0392b');
    roomPx(gc, bx + 8, top + 8 - sw, 1, 1, '#f3c94f');
  } else if (s.vip === 'willie') {
    // Red bandana, two long braids, and a white beard.
    roomPx(gc, bx, top + 1, 9, 1, '#c0392b');
    roomPx(gc, bx + 1, top + 1, 2, 1, '#e05545');
    roomPx(gc, bx + 8, top + 1, 2, 1, '#c0392b');
    roomPx(gc, bx + 9, top + 2, 1, 2, '#a52f24');
    roomPx(gc, bx, top + 4, 1, 4, '#b0522d');
    roomPx(gc, bx + 8, top + 4, 1, 4, '#b0522d');
    roomPx(gc, bx, top + 8, 1, 1, '#d9a13f');
    roomPx(gc, bx + 8, top + 8, 1, 1, '#d9a13f');
    roomPx(gc, bx + 2 + look, top + 4, 5, 1, '#f3efe6');
    roomPx(gc, bx + 3, top + 5, 3, 2, '#f3efe6');
    roomPx(gc, bx + 4, top + 7, 1, 1, '#e2dccf');
  } else if (s.vip === 'snoop') {
    // Long dark braids with gold beads, smoked glasses, and a goatee.
    roomPx(gc, bx, top + 2, 1, 6, '#1c1814');
    roomPx(gc, bx + 8, top + 2, 1, 6, '#1c1814');
    roomPx(gc, bx + 1, top + 5, 1, 4, '#1c1814');
    roomPx(gc, bx + 7, top + 5, 1, 4, '#1c1814');
    roomPx(gc, bx, top + 8, 1, 1, '#e9b949');
    roomPx(gc, bx + 8, top + 8, 1, 1, '#e9b949');
    roomPx(gc, bx + 1, top + 8, 1, 1, '#e9b949');
    roomPx(gc, bx + 7, top + 8, 1, 1, '#e9b949');
    roomPx(gc, bx + 2 + look, top + 3, 2, 1, '#121218');
    roomPx(gc, bx + 5 + look, top + 3, 2, 1, '#121218');
    roomPx(gc, bx + 4 + look, top + 3, 1, 1, '#121218');
    roomPx(gc, bx + 2 + look, top + 2, 1, 1, '#4a4a58');
    roomPx(gc, bx + 3 + look, top + 5, 3, 1, '#1c1814');
    roomPx(gc, bx + 4 + look, top + 6, 1, 1, '#1c1814');
  } else if (s.vip === 'plague') {
    // Wide black hat, pale beaked mask, and round smoked lenses.
    roomPx(gc, bx - 1, top - 1, 11, 1, '#1e1b24');
    roomPx(gc, bx + 2, top - 4, 5, 3, '#2a2531');
    roomPx(gc, bx + 2, top - 2, 5, 1, '#6b5a2a');
    roomPx(gc, bx + 1, top, 7, 1, '#1e1b24');
    roomPx(gc, bx, top + 1, 1, 3, '#1e1b24');
    roomPx(gc, bx + 8, top + 1, 1, 3, '#1e1b24');
    roomPx(gc, bx + 1, top + 1, 7, 5, '#e8e2d4');
    roomPx(gc, bx + 2, top + 2, 2, 2, '#22252e');
    roomPx(gc, bx + 5, top + 2, 2, 2, '#22252e');
    roomPx(gc, bx + 2, top + 2, 1, 1, '#8fd3d8');
    roomPx(gc, bx + 5, top + 2, 1, 1, '#8fd3d8');
    if (dir > 0) {
      roomPx(gc, bx + 8, top + 2, 2, 2, '#ddd5c2');
      roomPx(gc, bx + 10, top + 3, 2, 1, '#cfc6b0');
      roomPx(gc, bx + 12, top + 3, 1, 1, '#b5ab93');
    } else {
      roomPx(gc, bx - 2, top + 2, 2, 2, '#ddd5c2');
      roomPx(gc, bx - 4, top + 3, 2, 1, '#cfc6b0');
      roomPx(gc, bx - 5, top + 3, 1, 1, '#b5ab93');
    }
    roomPx(gc, bx + 1, top + 5, 7, 2, '#2a2531');
  } else if (s.vip === 'beach') {
    // The straw sun hat sits above. Add smoked shades and a flower lei.
    roomPx(gc, bx + 2 + look, top + 3, 2, 1, '#1c1c24');
    roomPx(gc, bx + 5 + look, top + 3, 2, 1, '#1c1c24');
    roomPx(gc, bx + 4 + look, top + 3, 1, 1, '#1c1c24');
    roomPx(gc, bx + 2 + look, top + 2, 1, 1, '#5a5a6a');
    const lei = ['#ff8a7a', '#fff3d6', '#ffd764'];
    for (let i = 0; i < 8; i += 1) roomPx(gc, bx + i, top + 5 + (i % 3 === 0 ? 1 : 0), 1, 1, lei[i % 3]);
  } else if (s.vip === 'snow') {
    // Ribbed blue beanie with a white pom, a red scarf, and pale coat buttons.
    roomPx(gc, bx + 1, top - 3, 7, 3, '#3f6b8a');
    roomPx(gc, bx, top - 1, 9, 1, '#2f5570');
    roomPx(gc, bx + 1, top - 2, 7, 1, '#5a8fb0');
    roomPx(gc, bx + 3, top - 5, 3, 2, '#f6f3ea');
    roomPx(gc, bx + 4, top - 6, 1, 1, '#ffffff');
    roomPx(gc, bx + 1, top + 5, 7, 1, '#c0392b');
    roomPx(gc, bx + 2, top + 6, 1, 3, '#c0392b');
    roomPx(gc, bx + 2, top + 8, 1, 1, '#f6f3ea');
    roomPx(gc, bx + 4, top + 7, 1, 1, '#f6f3ea');
    roomPx(gc, bx + 4, top + 9, 1, 1, '#f6f3ea');
  } else if (s.vip === 'nerd') {
    // Big square glasses, a red bow tie, and a pocket protector full of pens.
    roomPx(gc, bx + 2 + look, top + 2, 5, 1, '#1f1f24');
    roomPx(gc, bx + 2 + look, top + 4, 2, 1, '#1f1f24');
    roomPx(gc, bx + 5 + look, top + 4, 2, 1, '#1f1f24');
    roomPx(gc, bx + 2 + look, top + 3, 1, 1, '#1f1f24');
    roomPx(gc, bx + 6 + look, top + 3, 1, 1, '#1f1f24');
    roomPx(gc, bx + 3, top + 6, 1, 2, '#c0392b');
    roomPx(gc, bx + 2, top + 6, 1, 1, '#c0392b');
    roomPx(gc, bx + 2, top + 7, 1, 1, '#c0392b');
    roomPx(gc, bx + 4, top + 6, 1, 1, '#c0392b');
    roomPx(gc, bx + 4, top + 7, 1, 1, '#c0392b');
    roomPx(gc, bx + 5, top + 7, 3, 2, '#f5f5f0');
    roomPx(gc, bx + 6, top + 6, 1, 2, '#2f6fb0');
    roomPx(gc, bx + 7, top + 6, 1, 2, '#c0392b');
  }
  // Carrying.
  if (s.carrying) {
    const right = s.facing >= 0;
    const cx = right ? bx + 6 : bx - 4;
    const cy = top + 7;
    if (s.carrying.type === 'tray') {
      roomPx(gc, cx, cy, 6, 2, '#8a5a36');
      roomPx(gc, cx, cy, 6, 1, '#c58a5c');
      roomJar(gc, cx + 1, cy - 5, s.carrying.colors, 4, 5);
    } else if (s.carrying.type === 'joint') {
      roomJoint(gc, cx, cy + 2, s.carrying.colors, 7);
    } else if (s.carrying.type === 'foodbox') {
      roomPx(gc, cx, cy + 2, 6, 4, '#dcab70');
      roomPx(gc, cx, cy + 2, 6, 1, '#f0cb98');
      roomPx(gc, cx + 2, cy + 1, 2, 2, '#c96a52');
      roomPx(gc, cx + 1, cy + 4, 1, 1, s.carrying.colors ? s.carrying.colors.bud : '#f7efdd');
    } else if (s.carrying.type === 'cup') {
      roomPx(gc, cx, cy + 2, 4, 3, '#fffaf0');
      roomPx(gc, cx, cy + 2, 4, 1, '#f1e2c4');
      roomPx(gc, cx + 1, cy + 3, 2, 1, '#c97a58');
      roomPx(gc, cx + 4, cy + 3, 1, 1, '#fffaf0');
      roomPx(gc, cx - 1, cy + 5, 6, 1, '#e9dcc2');
    } else if (s.carrying.type === 'parcel') {
      roomPx(gc, cx, cy + 2, 6, 4, '#dcab70');
      roomPx(gc, cx, cy + 2, 6, 1, '#eec692');
      roomPx(gc, cx, cy + 5, 6, 1, '#b9854d');
      roomPx(gc, cx + 2, cy + 2, 1, 4, '#f7efdd');
      if (s.carrying.colors) roomPx(gc, cx + 1, cy + 3, 1, 1, s.carrying.kind === 'joint' ? s.carrying.colors.budDark : s.carrying.colors.bud);
    } else {
      roomJar(gc, cx, cy - 2, s.carrying.colors, 4, 5);
    }
  }
  if (idle) drawIdleProp(gc, idle, bx, top, s);
  return { fx, fy, bx, top, dir, hand };
}

// Draw a customer with its own look: a special guest gets custom art, everyone else uses drawPerson.
function drawCustomerFigure(gc, x, y, s) {
  if (s && s.special) return drawSpecialGuest(gc, x, y, s);
  return drawPerson(gc, x, y, s);
}

const CHEECH_LOOK = { shirt: '#e0a34a', pants: '#5b6b7a', hair: '#2f2a26', skin: '#c68e63', ears: 'none' };
const CHONG_LOOK = { shirt: '#7fa07a', pants: '#6b5a4a', hair: '#6b4a33', skin: '#e8b58c', ears: 'none' };

function drawDuoPerson(gc, x, y, s, look, lag) {
  drawPerson(gc, Math.round(x), y, {
    ...look, facing: s.facing, moving: s.moving, phase: (s.phase || 0) + lag,
    carrying: null, noShadow: Boolean(s.noShadow), idle: null, seed: (s.seed || 0) + lag,
  });
}

// The head and bob of one member in a duo, matching drawPerson's pose so props sit on the right spot.
function duoHeadPose(x, y, s, lag) {
  const phase = (s.phase || 0) + lag;
  const walk = s.moving ? Math.sin(phase * 11) : 0;
  const bob = s.moving ? (walk > 0.2 ? -1 : 0) : (Math.sin(phase * 2.2) > 0.72 ? -1 : 0);
  const sway = !s.moving && !s.carrying && !s.arm ? Math.round(Math.sin(phase * 1.5 + ((s.seed || 0) + lag))) : 0;
  return { bx: Math.round(x) - 4 + sway, top: Math.round(y) - 13 + bob };
}

// Six special guests, drawn in pixel art to match the room: BMO, Link, Yoda, Cheech & Chong,
// Mordecai & Rigby, and a black-and-white Steamboat Willie Mickey. Feet sit at (x, y).
function drawSpecialGuest(gc, x, y, s) {
  const id = s && s.special;
  const dir = s.facing < 0 ? -1 : 1;
  const fx = Math.round(x); const fy = Math.round(y);
  const phase = s.phase || 0;
  const walk = s.moving ? Math.sin(phase * 11) : 0;
  const bob = s.moving ? (walk > 0.2 ? -1 : 0) : (Math.sin(phase * 2.2) > 0.72 ? -1 : 0);
  const step = s.moving ? (walk > 0 ? 1 : -1) : 0;
  const shadow = s.noShadow ? null : 'rgba(40,30,15,0.25)';

  if (id === 'bmo') {
    if (shadow) roomPx(gc, fx - 3, fy - 1, 7, 2, shadow);
    const top = fy - 11 + bob;
    const liftL = step < 0 ? 1 : 0; const liftR = step > 0 ? 1 : 0;
    roomPx(gc, fx - 3, fy - 3 - liftL, 2, 2, '#2f7f78');
    roomPx(gc, fx + 1, fy - 3 - liftR, 2, 2, '#2f7f78');
    roomPx(gc, fx - 4, fy - 1 - liftL, 3, 1, '#275f5a');
    roomPx(gc, fx + 1, fy - 1 - liftR, 3, 1, '#275f5a');
    roomRound(gc, fx - 4, top, 8, 8, '#286f69', 2);
    roomPx(gc, fx - 3, top + 1, 6, 6, '#57b8a8');
    roomPx(gc, fx - 3, top + 1, 6, 1, '#9adfd2');
    roomPx(gc, fx + 2, top + 2, 1, 5, '#3b9588');
    // A pale screen with a small happy face.
    roomPx(gc, fx - 2, top + 2, 4, 3, '#e8f7d4');
    roomPx(gc, fx - 2, top + 2, 4, 1, '#f7ffe8');
    const ex = dir > 0 ? 0 : -1;
    roomPx(gc, fx - 2 + ex, top + 3, 1, 1, '#2f4a3a');
    roomPx(gc, fx + ex, top + 3, 1, 1, '#2f4a3a');
    roomPx(gc, fx - 2 + ex, top + 4, 3, 1, '#2f4a3a');
    // Little arms and two bright controller buttons.
    roomPx(gc, fx - 5, top + 4 - (step > 0 ? 1 : 0), 1, 2, '#57b8a8');
    roomPx(gc, fx + 4, top + 4 - (step < 0 ? 1 : 0), 1, 2, '#57b8a8');
    roomPx(gc, fx - 3, top + 6, 1, 1, '#f2c64d');
    roomPx(gc, fx + 2, top + 6, 1, 1, '#e5796a');
    return;
  }

  if (id === 'yoda') {
    if (shadow) roomPx(gc, fx - 4, fy - 1, 9, 2, shadow);
    const top = fy - 10 + bob;
    const liftL = step < 0 ? 1 : 0; const liftR = step > 0 ? 1 : 0;
    roomPx(gc, fx - 3, fy - 1 - liftL, 2, 1, '#6d9a58');
    roomPx(gc, fx + 1, fy - 1 - liftR, 2, 1, '#6d9a58');
    // Brown robe with a rope belt and a wide hem.
    roomPx(gc, fx - 4, top + 4, 8, 5, '#8a6a46');
    roomPx(gc, fx - 3, top + 3, 6, 1, '#a4825a');
    roomPx(gc, fx - 5, top + 7, 10, 2, '#7a5a3a');
    roomPx(gc, fx - 3, top + 3, 1, 5, '#a4825a');
    roomPx(gc, fx + 2, top + 3, 1, 5, '#6f5234');
    roomPx(gc, fx - 4, top + 6, 8, 1, '#c9a36a');
    roomPx(gc, fx + 1, top + 6, 1, 2, '#e0c28a');
    // Big green head with long pointed ears.
    roomPx(gc, fx - 6, top + 1, 3, 2, '#7fae62');
    roomPx(gc, fx - 8, top, 2, 2, '#6d9a58');
    roomPx(gc, fx + 4, top + 1, 3, 2, '#7fae62');
    roomPx(gc, fx + 7, top, 2, 2, '#6d9a58');
    roomRound(gc, fx - 3, top, 7, 5, '#4f7a42', 2);
    roomRound(gc, fx - 3, top + 1, 7, 4, '#8fbc6f', 2);
    roomPx(gc, fx - 2, top + 1, 5, 1, '#b5d896');
    // Wispy white hair.
    roomPx(gc, fx - 4, top + 1, 1, 2, '#f4f0e2');
    roomPx(gc, fx + 3, top + 1, 1, 2, '#f4f0e2');
    roomPx(gc, fx - 2, top, 2, 1, '#f4f0e2');
    const ex = dir > 0 ? 1 : 0;
    roomPx(gc, fx - 2 + ex, top + 2, 1, 1, '#2f3a28');
    roomPx(gc, fx + 1 + ex, top + 2, 1, 1, '#2f3a28');
    roomPx(gc, fx + ex, top + 3, 1, 1, '#5f8a52');
    roomPx(gc, fx - 1 + ex, top + 4, 3, 1, '#3f5f36');
    // A walking cane.
    const caneX = dir > 0 ? fx + 5 : fx - 6;
    roomPx(gc, caneX, top + 4, 1, 6, '#6b4a2f');
    roomPx(gc, caneX - (dir > 0 ? 0 : 1), top + 3, 2, 1, '#8a6a46');
    return;
  }

  if (id === 'link') {
    if (shadow) roomPx(gc, fx - 4, fy - 1, 9, 2, shadow);
    const top = fy - 13 + bob;
    const liftL = step < 0 ? 1 : 0; const liftR = step > 0 ? 1 : 0;
    roomPx(gc, fx - 3, fy - 5, 2, 4 - liftL, '#e8dcc0');
    roomPx(gc, fx + 1, fy - 5, 2, 4 - liftR, '#e8dcc0');
    roomPx(gc, fx - 3, fy - 2 - liftL, 2, 2, '#6b4a2f');
    roomPx(gc, fx + 1, fy - 2 - liftR, 2, 2, '#6b4a2f');
    // Green tunic with a belt and gold buckle.
    roomPx(gc, fx - 4, top + 5, 8, 5, '#3f7f46');
    roomPx(gc, fx - 4, top + 5, 8, 1, '#62a35f');
    roomPx(gc, fx + 2, top + 6, 2, 4, '#2f6238');
    roomPx(gc, fx - 4, top + 8, 8, 1, '#6b4a2f');
    roomPx(gc, fx, top + 8, 2, 1, '#f2c64d');
    roomPx(gc, fx - 5, top + 9, 2, 3, '#3f7f46');
    roomPx(gc, fx + 4, top + 9, 2, 3, '#2f6238');
    roomPx(gc, fx - 5, top + 6 - (step > 0 ? 1 : 0), 1, 3, '#3f7f46');
    roomPx(gc, fx - 5, top + 9 - (step > 0 ? 1 : 0), 1, 1, '#f2c9a0');
    roomPx(gc, fx + 5, top + 6 - (step < 0 ? 1 : 0), 1, 3, '#3f7f46');
    roomPx(gc, fx + 5, top + 9 - (step < 0 ? 1 : 0), 1, 1, '#f2c9a0');
    // Head, golden hair, pointed ears, and a long green cap.
    roomPx(gc, fx - 3, top, 7, 5, '#f2c9a0');
    roomPx(gc, fx - 3, top, 7, 2, '#d9a84e');
    roomPx(gc, fx - 4, top + 1, 1, 3, '#d9a84e');
    roomPx(gc, fx + 3, top + 1, 1, 3, '#d9a84e');
    roomPx(gc, fx - 5, top + 2, 2, 1, '#f2c9a0');
    roomPx(gc, fx + 4, top + 2, 2, 1, '#f2c9a0');
    const look = dir > 0 ? 1 : -1;
    roomPx(gc, fx - 2 + look, top + 2, 1, 1, '#2f4a3a');
    roomPx(gc, fx + look, top + 2, 1, 1, '#2f4a3a');
    roomPx(gc, fx - 4, top - 1, 9, 2, '#3f7f46');
    roomPx(gc, fx - 3, top - 2, 6, 1, '#4f9155');
    roomPx(gc, fx - 1, top - 3, 3, 1, '#3f7f46');
    const tailX = dir > 0 ? fx - 7 : fx + 4;
    roomPx(gc, tailX, top, 3, 2, '#3f7f46');
    roomPx(gc, tailX + (dir > 0 ? -1 : 3), top + 1, 2, 4, '#2f6238');
    // Sword hilt over one shoulder and a small shield on his back.
    const swordX = dir > 0 ? fx - 5 : fx + 4;
    roomPx(gc, swordX, top - 2, 1, 6, '#cfd8de');
    roomPx(gc, swordX, top - 3, 1, 1, '#7a5fa8');
    const shieldX = dir > 0 ? fx - 7 : fx + 5;
    roomPx(gc, shieldX, top + 5, 2, 5, '#3f6fa8');
    roomPx(gc, shieldX, top + 6, 2, 3, '#d9c36a');
    roomPx(gc, shieldX, top + 7, 1, 1, '#f7e7a0');
    return;
  }

  if (id === 'cheech-chong') {
    const cheechX = fx + (dir > 0 ? -4 : 4);
    const chongX = fx + (dir > 0 ? 4 : -4);
    drawDuoPerson(gc, cheechX, fy, s, CHEECH_LOOK, 0);
    drawDuoPerson(gc, chongX, fy, s, CHONG_LOOK, 1.1);
    const cheech = duoHeadPose(cheechX, fy, s, 0);
    const chong = duoHeadPose(chongX, fy, s, 1.1);
    // Cheech: a red bandana with a little tail and a mustache.
    roomPx(gc, cheech.bx - 1, cheech.top + 1, 11, 1, '#c0392b');
    roomPx(gc, cheech.bx, cheech.top + 1, 3, 1, '#e06652');
    const tailX = dir > 0 ? cheech.bx - 2 : cheech.bx + 9;
    roomPx(gc, tailX, cheech.top + 1, 2, 2, '#c0392b');
    roomPx(gc, tailX + (dir > 0 ? -1 : 2), cheech.top + 2, 1, 2, '#a52f24');
    const look = dir > 0 ? 0 : -1;
    roomPx(gc, cheech.bx + 3 + look, cheech.top + 4, 3, 1, '#2f2620');
    // Chong: a blue knit cap, long hair, and a lazy smoke curl.
    roomPx(gc, chong.bx, chong.top - 1, 9, 2, '#4f7fa0');
    roomPx(gc, chong.bx + 1, chong.top - 2, 7, 1, '#6b9cbb');
    roomPx(gc, chong.bx, chong.top, 1, 3, '#4f7fa0');
    roomPx(gc, chong.bx + 8, chong.top, 1, 3, '#4f7fa0');
    roomPx(gc, chong.bx, chong.top + 4, 1, 4, '#6b4a33');
    roomPx(gc, chong.bx + 8, chong.top + 4, 1, 4, '#6b4a33');
    roomPx(gc, chong.bx + 3 + look, chong.top + 4, 3, 1, '#6b4a33');
    const sx = Math.round(chongX + dir * 5 + Math.sin(phase * 1.8) * 2);
    const sy = fy - 15 - Math.round((phase * 3) % 4);
    roomPx(gc, sx, sy, 1, 1, 'rgba(244,248,244,0.72)');
    roomPx(gc, sx + 1, sy - 2, 1, 1, 'rgba(244,248,244,0.45)');
    return;
  }

  if (id === 'mordecai-rigby') {
    if (shadow) {
      roomPx(gc, fx - 7, fy - 1, 9, 2, shadow);
      roomPx(gc, fx + 2, fy - 1, 6, 2, shadow);
    }
    const mx = fx + (dir > 0 ? -3 : 3);
    const rx = fx + (dir > 0 ? 6 : -6);
    const away = dir > 0 ? 1 : -1;
    const topM = fy - 13 + bob;
    const rWalk = s.moving ? Math.sin((phase + 1.2) * 11) : 0;
    const rBob = s.moving ? (rWalk > 0.2 ? -1 : 0) : (Math.sin((phase + 1.2) * 2.2) > 0.72 ? -1 : 0);
    const topR = fy - 9 + rBob;
    const rStep = s.moving ? (rWalk > 0 ? 1 : -1) : 0;
    // Rigby: a small raccoon with a dark mask and a striped tail.
    roomPx(gc, rx - 2, fy - 2 - (rStep < 0 ? 1 : 0), 1, 2, '#4f4238');
    roomPx(gc, rx + 1, fy - 2 - (rStep > 0 ? 1 : 0), 1, 2, '#4f4238');
    roomPx(gc, rx + away * 2, topR + 4, 4, 2, '#8a6a4a');
    roomPx(gc, rx + away * 3, topR + 2, 2, 2, '#5f4a34');
    roomPx(gc, rx + away * 3, topR, 2, 2, '#8a6a4a');
    roomPx(gc, rx + away * 2, topR - 1, 2, 1, '#5f4a34');
    roomRound(gc, rx - 3, topR + 1, 6, 7, '#6f5438', 2);
    roomPx(gc, rx - 2, topR + 4, 4, 3, '#c9a984');
    // Ears, head, mask, eyes, and muzzle.
    roomPx(gc, rx - 3, topR - 1, 2, 2, '#6f5438');
    roomPx(gc, rx + 1, topR - 1, 2, 2, '#6f5438');
    roomRound(gc, rx - 3, topR, 6, 4, '#8a6a4a', 2);
    roomPx(gc, rx - 3, topR + 1, 6, 2, '#3a2f2a');
    roomPx(gc, rx - 2, topR + 1, 1, 1, '#f6f3ea');
    roomPx(gc, rx + 2, topR + 1, 1, 1, '#f6f3ea');
    roomPx(gc, rx - 1, topR + 2, 3, 2, '#d9c3a4');
    roomPx(gc, rx + (dir > 0 ? 2 : -2), topR + 2, 1, 1, '#2a211d');
    // Mordecai: a tall blue jay with a crest, white belly, and orange beak.
    const liftL = step < 0 ? 1 : 0; const liftR = step > 0 ? 1 : 0;
    roomPx(gc, mx - 2, fy - 3 - liftL, 1, 3, '#4a5560');
    roomPx(gc, mx + 1, fy - 3 - liftR, 1, 3, '#4a5560');
    roomPx(gc, mx - 3, fy - 1 - liftL, 2, 1, '#e8a04a');
    roomPx(gc, mx + 1, fy - 1 - liftR, 2, 1, '#e8a04a');
    roomPx(gc, mx - 1, topM - 2, 2, 2, '#3f78b0');
    roomPx(gc, mx + 1, topM - 1, 2, 2, '#3f78b0');
    roomRound(gc, mx - 3, topM, 7, 5, '#4f8fc9', 2);
    roomPx(gc, mx - 2, topM, 4, 1, '#7fb3df');
    roomRound(gc, mx - 3, topM + 4, 7, 7, '#3f78b0', 2);
    roomPx(gc, mx - 2, topM + 5, 3, 5, '#e8f0f4');
    roomPx(gc, mx - 2, topM + 8, 4, 2, '#d9e6ee');
    roomPx(gc, mx + (dir > 0 ? -4 : 3), topM + 5, 2, 4, '#2f6090');
    roomPx(gc, mx - 2, topM + 9, 3, 2, '#3f78b0');
    const eyeX = mx + (dir > 0 ? 1 : -2);
    roomPx(gc, eyeX, topM + 1, 2, 2, '#f8fbfc');
    roomPx(gc, eyeX + (dir > 0 ? 1 : 0), topM + 2, 1, 1, '#22313c');
    const beakX = dir > 0 ? mx + 3 : mx - 5;
    roomPx(gc, beakX, topM + 2, 2, 2, '#f2a54a');
    roomPx(gc, beakX, topM + 3, 1, 1, '#d9852f');
    return;
  }

  if (id === 'steamboat-mickey') {
    if (shadow) roomPx(gc, fx - 4, fy - 1, 9, 2, shadow);
    const top = fy - 14 + bob;
    const liftL = step < 0 ? 1 : 0; const liftR = step > 0 ? 1 : 0;
    // Big black-and-white shoes, skinny legs, and gray shorts with two buttons.
    roomPx(gc, fx - 4, fy - 2 - liftL, 4, 2, '#1c1a18');
    roomPx(gc, fx + 1, fy - 2 - liftR, 4, 2, '#1c1a18');
    roomPx(gc, fx - 4, fy - 2 - liftL, 2, 1, '#5a5650');
    roomPx(gc, fx + 1, fy - 2 - liftR, 2, 1, '#5a5650');
    roomPx(gc, fx - 2, fy - 5 - liftL, 2, 3, '#262422');
    roomPx(gc, fx + 1, fy - 5 - liftR, 2, 3, '#262422');
    roomPx(gc, fx - 3, top + 7, 7, 3, '#5a5650');
    roomPx(gc, fx - 3, top + 7, 7, 1, '#77726a');
    roomPx(gc, fx - 2, top + 8, 1, 1, '#f4f0e4');
    roomPx(gc, fx + 2, top + 8, 1, 1, '#f4f0e4');
    roomPx(gc, fx - 3, top + 5, 7, 3, '#262422');
    roomPx(gc, fx - 3, top + 5, 7, 1, '#3a3733');
    roomPx(gc, fx - 4, top + 5 + (step > 0 ? 0 : 1), 1, 3, '#262422');
    roomPx(gc, fx + 4, top + 5 + (step < 0 ? 0 : 1), 1, 3, '#262422');
    roomPx(gc, fx - 5, top + 8 + (step > 0 ? 0 : 1), 2, 2, '#f6f3ea');
    roomPx(gc, fx + 4, top + 8 + (step < 0 ? 0 : 1), 2, 2, '#f6f3ea');
    // Round black ears, black head, and a white face with pie-cut eyes.
    roomDisc(gc, fx - 4, top - 1, 3, '#1c1a18');
    roomDisc(gc, fx + 4, top - 1, 3, '#1c1a18');
    roomRound(gc, fx - 4, top - 1, 9, 8, '#1c1a18', 3);
    roomPx(gc, fx - 2, top + 1, 5, 5, '#f6f3ea');
    roomPx(gc, fx - 3, top + 2, 7, 3, '#f6f3ea');
    const ex = dir > 0 ? 0 : -1;
    roomPx(gc, fx - 1 + ex, top + 2, 1, 2, '#1c1a18');
    roomPx(gc, fx + 1 + ex, top + 2, 1, 2, '#1c1a18');
    roomPx(gc, fx - 1 + ex, top + 3, 1, 1, '#f6f3ea');
    roomPx(gc, fx + 1 + ex, top + 3, 1, 1, '#f6f3ea');
    const noseX = dir > 0 ? fx + 2 : fx - 4;
    roomPx(gc, noseX, top + 3, 2, 2, '#1c1a18');
    roomPx(gc, fx - 2 + ex, top + 5, 5, 1, '#1c1a18');
    return;
  }
}

// The Head Shop mascot: a smiling joint that hops and sways as it walks around.
function drawDancingJoint(gc, x, y, facing, phase, moving, time = 0) {
  const fx = Math.round(x); const fy = Math.round(y);
  const dir = facing < 0 ? -1 : 1;
  const beat = phase * 6.5;
  const walk = moving ? Math.sin(phase * 8) : 0;
  const sway = moving ? Math.round(walk) : Math.round(Math.sin(beat) * 1.4);
  const bounce = moving ? (walk > 0.25 ? -1 : 0) : (Math.abs(Math.sin(beat)) > 0.8 ? -1 : 0);
  const step = moving ? Math.sin(phase * 10) : Math.sin(beat);
  const bx = fx + (sway < 0 ? -1 : sway > 0 ? 1 : 0);
  const by = fy - 4 + bounce;
  roomPx(gc, fx - 3, fy - 1, 7, 2, 'rgba(40,30,15,0.25)');
  // Dancing legs and little shoes.
  const liftL = step > 0.2 ? 1 : 0; const liftR = step < -0.2 ? 1 : 0;
  roomPx(gc, fx - 2, fy - 3 - liftL, 1, 2, '#6f965e');
  roomPx(gc, fx + 1, fy - 3 - liftR, 1, 2, '#6f965e');
  roomPx(gc, fx - 3, fy - 1 - liftL, 2, 1, '#4a5a3c');
  roomPx(gc, fx + 1, fy - 1 - liftR, 2, 1, '#4a5a3c');
  // Cream paper body, tan crutch, twisted ends, and a green bud tip.
  roomPx(gc, bx - 2, by - 9, 5, 8, '#f8f0de');
  roomPx(gc, bx - 2, by - 9, 1, 8, '#fffaf0');
  roomPx(gc, bx + 2, by - 8, 1, 7, '#d9c7a4');
  roomPx(gc, bx - 2, by - 2, 5, 2, '#caa36a');
  roomPx(gc, bx - 1, by - 1, 3, 1, '#a9844b');
  roomPx(gc, bx - 2, by - 11, 2, 2, '#efe2c8');
  roomPx(gc, bx + 1, by - 11, 2, 2, '#efe2c8');
  roomPx(gc, bx - 1, by - 12, 3, 2, '#7fb36b');
  roomPx(gc, bx, by - 13, 2, 1, '#a9d193');
  // A big smiling face on the paper, turned the way he walks.
  const ex = dir > 0 ? 0 : -1;
  roomPx(gc, bx - 1 + ex, by - 7, 1, 1, '#3a2c22');
  roomPx(gc, bx + 1 + ex, by - 7, 1, 1, '#3a2c22');
  roomPx(gc, bx - 1 + ex, by - 4, 1, 1, '#3a2c22');
  roomPx(gc, bx + ex, by - 3, 1, 1, '#3a2c22');
  roomPx(gc, bx + 1 + ex, by - 4, 1, 1, '#3a2c22');
  // Waving little arms.
  const armL = by - 7 + (Math.sin(beat) > 0 ? 1 : 0);
  const armR = by - 7 + (Math.sin(beat) < 0 ? 1 : 0);
  roomPx(gc, bx - 3, armL, 1, 2, '#7fb36b');
  roomPx(gc, bx + 3, armR, 1, 2, '#7fb36b');
  roomPx(gc, bx - 4, armL - 1, 1, 1, '#a9d193');
  roomPx(gc, bx + 4, armR - 1, 1, 1, '#a9d193');
  // A floating music note and sparkle show that he is dancing.
  const noteX = fx + (dir > 0 ? 7 : -8);
  const noteY = fy - 14 - ((Math.floor(time * 2) + 6) % 5);
  roomPx(gc, noteX, noteY, 2, 1, '#fff4d6');
  roomPx(gc, noteX + 1, noteY - 2, 1, 3, '#fff4d6');
  roomPx(gc, noteX + 2, noteY - 2, 1, 1, '#fff4d6');
  if (Math.sin(beat * 2.1) > 0.35) {
    const sx = Math.round(fx + Math.sin(beat) * 9);
    const sy = Math.round(fy - 18);
    roomPx(gc, sx, sy - 1, 1, 3, '#ffe08a');
    roomPx(gc, sx - 1, sy, 3, 1, '#ffe08a');
  }
}

function createRoom() {
  const canvas = document.createElement('canvas');
  canvas.className = 'room-canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Grow room');
  let wrap = null;
  let g = null;
  let layout = ROOM_WIDE;
  let bg = null;
  let bgSignName = '';
  let running = false;
  let rafId = 0;
  let lastTs = 0;
  let lastDrawAt = 0;
  let acc = 0;
  let simTime = 0;
  const vipArrivals = new Map();
  const specialArrivals = new Map();
  let reduced = false;
  let dirty = true;
  let resizeObs = null;
  let reduceMq = null;
  let lastStatic = 0;
  let lastAriaAt = 0;
  let lastAria = '';
  let lastHarvest = null;
  let nextBrowserAt = 2;
  let nextCustomerId = 1;
  let grower = null;
  let bt = null;
  let keeper = null;
  let rider = null;
  let fetcher = null;
  let runnerFetch = null;
  let cashier = null;
  let pets = {};
  let hearts = [];
  let teaQueue = [];
  let customers = [];
  let particles = [];
  let floats = [];
  const potFx = Array.from({ length: POT_COUNT }, () => ({ boopAt: -10, burstAt: -10 }));
  const pulses = { shelf: -10, counter: -10, tray: -10, roll: -10, tea: -10, pack: -10 };
  // Counter Cashier handover: the cashier sets the order on the counter for the waiting customer.
  const SERVE_PUT = 0.24; // seconds until the jar lands on the counter
  const SERVE_HOLD = 0.38; // seconds the hand rests on the jar before drawing back
  const SERVE_TAKE = 0.74; // seconds until the customer takes the jar and leaves

  // ----- Layout and simulation state -----

  function makeGrower() {
    const L = layout;
    return { x: L.growerHome[0], y: L.growerHome[1], path: [], timer: 0.5, target: -1, facing: -1, phase: 0.6, moving: false, workKind: 'water', fxAcc: 0, cycle: 0,
      home: [L.growerHome[0], L.growerHome[1]], breaking: false, nextBreakAt: 7 + Math.random() * 7, idle: makeIdle(['joint']) };
  }
  function makeBT() {
    const L = layout;
    return { x: L.bt.home[0], y: L.bt.home[1], path: [], timer: 0.7, state: 'pickup', carry: null, carryColor: null, facing: 1, phase: 1.9, moving: false, pickCount: 0 };
  }
  function makeKeeper() {
    const w = layout.tea.worker;
    return { x: w[0], y: w[1], path: [], phase: 1.2, facing: -1, moving: false, state: 'home', timer: 0.35, targetId: null, coins: 0, fallbackCoins: 0, cup: false, idle: makeIdle(['book']) };
  }
  function makeRider() {
    const b = layout.bike;
    return { x: b.home[0], y: b.home[1], path: [], phase: 0.4, facing: 1, moving: false, state: 'home', parcels: 0, idle: makeIdle(['joint']) };
  }
  function makeCashier() {
    const c = layout.cashier;
    return { x: c.home[0], y: c.home[1], path: [], phase: 1.2, facing: 1, moving: false, state: 'home', parcel: null, dropAt: null, serve: null, idle: makeIdle(['phone']) };
  }
  function makeFetcher() {
    const inside = layout.kitchenDoor ? layout.kitchenDoor.inside : [0, 0];
    return { visible: false, x: inside[0], y: inside[1], facing: -1, moving: false, phase: 0, by: 'chef', colors: null, jobId: null, grabbed: false };
  }
  function makeRunnerFetch() {
    const inside = layout.rolleryDoor ? layout.rolleryDoor.inside : [0, 0];
    return { visible: false, x: inside[0], y: inside[1], facing: -1, moving: false, phase: 0, colors: null, tripKey: null, grabbed: false };
  }
  function makePets() {
    const L = layout;
    const out = {};
    for (const id of PET_UPGRADES) {
      const home = (L.pets && L.pets.home && L.pets.home[id]) || [L.W / 2, L.H / 2];
      const pause = id === 'sloth' ? 2.5 : 0.8;
      out[id] = {
        id, x: home[0], y: home[1], path: [], timer: pause + Math.random() * 2,
        facing: 1, phase: Math.random() * 6, moving: false, happyUntil: -1, sleeping: false,
      };
    }
    return out;
  }
  function resetSim() {
    grower = makeGrower();
    bt = makeBT();
    keeper = makeKeeper();
    rider = makeRider();
    cashier = makeCashier();
    fetcher = makeFetcher();
    runnerFetch = makeRunnerFetch();
    pets = makePets();
    hearts = [];
    teaQueue = [];
    customers = [];
    particles = [];
    floats = [];
    for (const f of potFx) { f.boopAt = -10; f.burstAt = -10; }
    pulses.shelf = -10; pulses.counter = -10; pulses.tray = -10; pulses.roll = -10; pulses.tea = -10; pulses.pack = -10;
    nextBrowserAt = 2.4;
    dirty = true;
  }
  function signName() {
    return (state && state.shop && state.shop.name) || 'Moss & Mellow';
  }
  function applyLayout(kind) {
    layout = kind === 'wide' ? ROOM_WIDE : ROOM_COMPACT;
    canvas.width = layout.W;
    canvas.height = layout.H;
    g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    bg = buildRoomBackground(layout, signName());
    bgSignName = signName();
    resetSim();
  }
  function onResize() {
    if (!wrap) return;
    const w = wrap.clientWidth;
    if (!w) return;
    const forced = wrap.dataset.layout;
    const kind = forced === 'wide' || forced === 'compact' ? forced : (w >= 470 ? 'wide' : 'compact');
    if (!bg || kind !== layout.kind) applyLayout(kind);
    dirty = true;
    if (reduced) drawFrame(true);
  }

  function fallbackColors() {
    if (lastHarvest && STRAINS[lastHarvest]) return STRAINS[lastHarvest].colors;
    if (state && state.selectedStrain && STRAINS[state.selectedStrain]) return STRAINS[state.selectedStrain].colors;
    return STRAINS.lemon.colors;
  }
  function stockColors(max) {
    const out = [];
    if (!state) return out;
    for (const id of STRAIN_ORDER) {
      const n = Math.min(state.stock[id] || 0, 2);
      for (let k = 0; k < n && out.length < max; k += 1) out.push(STRAINS[id].colors);
    }
    return out;
  }
  function growerSpot(idx) {
    const p = layout.pots[idx];
    return [p[0] + layout.workDx, p[1] + layout.workDy];
  }
  function readPots(now) {
    const out = [];
    for (let i = 0; i < POT_COUNT; i += 1) {
      if (!state || i >= state.unlockedPots || !state.plots[i]) { out.push({ locked: true }); continue; }
      const plot = state.plots[i];
      const prog = plotProgress(state, plot, now);
      out.push({ locked: false, prog, ripe: prog >= 1, strain: STRAINS[plot.strainId] || STRAINS.lemon, potStyle: POT_STYLES[plot.potStyle] ? plot.potStyle : 'clay', topTier: isStrainTopTier(state, plot.strainId) });
    }
    return out;
  }

  // ----- Movement and effects -----

  function stepEntity(e, speed, dt) {
    return stepWalker(e, speed, dt);
  }
  function addParticle(p) { if (particles.length < 90) particles.push(p); }
  function addFloat(x, y, text, color) {
    if (floats.length < 14) floats.push({ x: Math.round(x), y: Math.round(y), text: String(text), color, life: 1.5, max: 1.5 });
  }
  function sparkleAt(x, y, color, count, spread) {
    for (let i = 0; i < count; i += 1) {
      addParticle({ x: x + (Math.random() - 0.5) * spread * 2, y: y + (Math.random() - 0.5) * spread, vx: (Math.random() - 0.5) * 10, vy: -8 - Math.random() * 10, grav: 14, life: 0.55 + Math.random() * 0.35, max: 0.9, color, size: 1 });
    }
  }
  function drawWorkBar(gc, cx, y, prog) {
    if (prog == null) return;
    const x = Math.round(cx) - 6;
    roomPx(gc, x - 1, y - 1, 14, 5, 'rgba(47,58,46,0.35)');
    roomPx(gc, x, y, 12, 3, '#3d4a3a');
    roomPx(gc, x + 1, y + 1, 10, 1, '#6f7f68');
    const fw = Math.round(10 * clamp(prog, 0, 1));
    if (fw > 0) roomPx(gc, x + 1, y + 1, fw, 1, '#ffe08a');
  }
  function workerSprite(kind, time) {
    if (kind === 'roller') return rollerSprite(0, 1, false, time, true);
    return { ...workerLook('keeper'), facing: -1, moving: false, phase: time * 1.5, carrying: null };
  }
  function drawStationTops(gc, time) {
    const L = layout;
    // Kettle corner: kettle, two cups, and a little steam.
    const t = L.tea;
    const kx = t.x + Math.floor(t.w / 2) - 2;
    const ky = t.y + 2;
    const on = state && (state.upgrades.keeper || 0) > 0;
    if (on) {
      roomPx(gc, kx, ky + 1, 7, 4, '#5f7480');
      roomPx(gc, kx + 1, ky + 1, 5, 1, '#8ba2ad');
      roomPx(gc, kx + 1, ky + 4, 5, 1, '#465862');
      roomPx(gc, kx + 2, ky, 3, 1, '#465862');
      roomPx(gc, kx + 3, ky - 1, 1, 1, '#d9a05a');
      roomPx(gc, kx - 2, ky + 2, 2, 1, '#5f7480');
      roomPx(gc, kx + 7, ky + 2, 2, 1, '#5f7480');
      for (let i = 0; i < 3; i += 1) {
        const ph = (time * 0.55 + i * 0.37) % 1;
        const sx = kx + 3 + (i % 2 ? 1 : 0) + Math.round(Math.sin((time + i) * 1.8));
        const sy = ky - 3 - Math.round(ph * 7);
        roomPx(gc, sx, sy, 1, 2, i === 1 ? '#ffffff' : '#eef3ee');
      }
    } else {
      roomPx(gc, kx, ky + 2, 7, 3, '#8a8a84');
      roomPx(gc, kx + 1, ky + 1, 5, 1, '#a9a9a1');
      roomPx(gc, kx + 2, ky + 4, 3, 1, '#6f6f69');
    }
    roomPx(gc, t.x + 3, t.y + 8, 4, 3, '#fffaf0');
    roomPx(gc, t.x + 3, t.y + 8, 4, 1, '#f1e2c4');
    roomPx(gc, t.x + t.w - 7, t.y + 8, 4, 3, '#fffaf0');
    roomPx(gc, t.x + t.w - 7, t.y + 8, 4, 1, '#f1e2c4');
    // Loose-leaf tea jar, a little menu card, and two paper lanterns swaying under the awning.
    roomPx(gc, t.x + 8, t.y + 6, 4, 5, 'rgba(240,230,200,0.85)');
    roomPx(gc, t.x + 8, t.y + 6, 4, 1, '#b98a55');
    roomPx(gc, t.x + 9, t.y + 8, 2, 2, '#6f9c5e');
    roomPx(gc, t.x + 9, t.y + 7, 1, 1, '#9cc786');
    roomPx(gc, t.x + t.w - 13, t.y + 2, 6, 7, '#f6ead0');
    roomPx(gc, t.x + t.w - 13, t.y + 2, 6, 1, '#d9c8a4');
    roomPx(gc, t.x + t.w - 12, t.y + 4, 4, 1, '#b8a184');
    roomPx(gc, t.x + t.w - 12, t.y + 6, 4, 1, '#b8a184');
    roomPx(gc, t.x + t.w - 12, t.y + 3, 2, 1, '#c96a52');
    for (const [lx, seed] of [[t.x + 2, 0.4], [t.x + t.w - 4, 1.7]]) {
      const sw = Math.round(Math.sin((time || 0) * 1.3 + seed) * 1.4);
      roomDisc(gc, lx + sw + 1, t.y - 3, 4, 'rgba(255,214,140,0.20)');
      roomPx(gc, lx, t.y - 9, 1, 4, '#6b5a3f');
      roomPx(gc, lx + sw, t.y - 5, 3, 4, '#f2a868');
      roomPx(gc, lx + sw, t.y - 4, 3, 1, '#ffdca6');
      roomPx(gc, lx + sw + 1, t.y - 1, 1, 2, '#c97a45');
    }
    // Delivery dock: a parcel crate with packed parcels waiting for the rider.
    if (state && (state.upgrades.rider || 0) > 0) {
      const c = L.bike.crate;
      roomPx(gc, c.x - 1, c.y - 1, c.w + 2, c.h + 2, '#6d4529');
      roomPx(gc, c.x, c.y, c.w, c.h, '#b98052');
      roomPx(gc, c.x, c.y, c.w, 1, '#d6a06d');
      roomPx(gc, c.x, c.y + c.h - 1, c.w, 1, '#8f5e39');
      for (let x = c.x + 2; x < c.x + c.w - 2; x += 3) roomPx(gc, x, c.y + 1, 1, c.h - 2, '#a5703f');
      const parcels = state.deliver && Array.isArray(state.deliver.parcels) ? state.deliver.parcels : [];
      const n = Math.min(parcels.length, RIDER_PARCEL_MAX);
      if (L.kind === 'wide') {
        for (let i = 0; i < n; i += 1) {
          const order = parcels[i] || {};
          const cols = (STRAINS[order.strainId] || STRAINS.lemon).colors;
          const bx = c.x + (i % 2) * 4;
          const by = c.y - 4 - Math.floor(i / 2) * 4;
          roomPx(gc, bx, by, 4, 4, '#dcab70');
          roomPx(gc, bx, by, 4, 1, '#eec692');
          roomPx(gc, bx, by + 3, 4, 1, '#b9854d');
          roomPx(gc, bx + 2, by, 1, 4, '#f7efdd');
          if (order.kind === 'joint') {
            roomPx(gc, bx + 1, by + 1, 1, 1, cols.bud);
            roomPx(gc, bx + 1, by + 2, 1, 1, cols.budDark);
          } else {
            roomPx(gc, bx + 1, by + 2, 1, 1, cols.bud);
          }
        }
      } else {
        for (let i = 0; i < n; i += 1) {
          const order = parcels[i] || {};
          const cols = (STRAINS[order.strainId] || STRAINS.lemon).colors;
          const bx = c.x + 1 + (i % 2) * 3;
          const by = c.y - 2 - Math.floor(i / 2) * 2;
          roomPx(gc, bx, by, 2, 2, '#dcab70');
          roomPx(gc, bx, by, 2, 1, '#eec692');
          roomPx(gc, bx, by + 1, 1, 1, order.kind === 'joint' ? cols.budDark : cols.bud);
        }
      }
    }
  }

  // ----- Shop sprucing: lanterns, wall art, fish tank, and jukebox -----

  function drawDecor(gc, time) {
    if (!state) return;
    const d = layout.decor;
    if (!d) return;
    if ((state.upgrades.sloth || 0) > 0 && layout.pets && layout.pets.bed) roomPetBed(gc, layout.pets.bed[0], layout.pets.bed[1], time);
    if ((state.upgrades.lanterns || 0) > 0) (d.lanterns || []).forEach((p, i) => roomLantern(gc, p[0], p[1], time, i));
    if ((state.upgrades.gallery || 0) > 0) (d.frames || []).forEach((f, i) => roomArt(gc, f, i));
    if ((state.upgrades.tank || 0) > 0) roomTank(gc, d.tank, time);
    if ((state.upgrades.jukebox || 0) > 0) roomJukebox(gc, d.jukebox, time);
  }

  // ----- Grower (tends the pots) -----

  function spawnGrowerFx() {
    if (!grower || grower.target < 0 || grower.target >= POT_COUNT) return;
    const pot = layout.pots[grower.target];
    if (grower.workKind === 'ripe') {
      const cols = fallbackColors();
      addParticle({ x: pot[0] + (Math.random() - 0.5) * 12, y: pot[1] - 10 - Math.random() * 8, vx: (Math.random() - 0.5) * 5, vy: -6, grav: 2, life: 0.5, max: 0.5, color: Math.random() < 0.5 ? '#fff2b8' : cols.leafLight, size: 1 });
    } else {
      const sx = grower.x - 6 * grower.facing; const sy = grower.y - 8;
      addParticle({ x: sx, y: sy, vx: (pot[0] - sx) * 2.2 + (Math.random() - 0.5) * 6, vy: (pot[1] - 6 - sy) * 2 - 6, grav: 26, life: 0.42, max: 0.42, color: '#bfe9f2', size: 1 });
    }
  }
  function updateGrower(dt) {
    const gr = grower; gr.phase += dt;
    // A short smoke break at the grower's home corner now and then.
    if (gr.breaking) {
      gr.moving = false;
      const hadKind = Boolean(gr.idle.kind);
      stepIdle(gr, dt, true);
      if (hadKind && !gr.idle.kind) {
        gr.breaking = false;
        gr.nextBreakAt = simTime + 14 + Math.random() * 14;
        gr.timer = 0.5;
      }
      return;
    }
    if (gr.path.length) {
      stepEntity(gr, 23, dt);
      if (!gr.path.length) {
        gr.moving = false;
        if (gr.workKind === 'break') {
          gr.breaking = true;
          gr.facing = 1;
          gr.timer = 0; gr.fxAcc = 0;
          gr.idle.kind = null; gr.idle.t = 0; gr.idle.dur = 0; gr.idle.next = 0.15;
        } else { gr.timer = 2.6 + Math.random() * 2.2; gr.fxAcc = 0.25; gr.facing = -1; }
      }
      return;
    }
    if (gr.timer > 0) {
      gr.timer -= dt;
      gr.fxAcc -= dt;
      if (gr.fxAcc <= 0) { gr.fxAcc = gr.workKind === 'ripe' ? 0.3 : 0.5; spawnGrowerFx(); }
      return;
    }
    // After a job, walk home for a short smoke break once the break timer is due.
    if (gr.target >= 0 && simTime >= gr.nextBreakAt) {
      gr.target = -1;
      gr.workKind = 'break';
      gr.path = [[gr.home[0], gr.home[1]]];
      gr.facing = gr.home[0] >= gr.x ? 1 : -1;
      return;
    }
    const now = Date.now();
    const ripe = []; const growing = [];
    if (state) {
      for (let i = 0; i < state.unlockedPots && i < POT_COUNT; i += 1) {
        const plot = state.plots[i]; if (!plot) continue;
        if (isPlotRipe(state, plot, now)) ripe.push(i); else growing.push(i);
      }
    }
    let pick = -1; let kind = 'water';
    const ripeOthers = ripe.filter((i) => i !== gr.target);
    if (ripeOthers.length) { pick = ripeOthers[0]; kind = 'ripe'; }
    else if (growing.length) {
      gr.cycle += 1;
      const cur = growing.indexOf(gr.target);
      pick = growing[(cur + gr.cycle) % growing.length];
      kind = 'water';
    }
    if (pick >= 0) {
      gr.target = pick;
      const spot = growerSpot(pick);
      gr.path = [[spot[0], spot[1]]];
      gr.workKind = kind;
      gr.fxAcc = 0.2;
    } else {
      gr.timer = 0.8;
    }
  }

  // ----- Budtender (crate -> jar shelf -> counter) -----

  function nextBudColor() {
    bt.pickCount += 1;
    const ids = STRAIN_ORDER.filter((id) => state && (state.stock[id] || 0) > 0);
    if (ids.length) return STRAINS[ids[bt.pickCount % ids.length]].colors;
    return fallbackColors();
  }
  function updateBT(dt) {
    const b = bt; b.phase += dt; const L = layout;
    if (b.path.length) { stepEntity(b, 22, dt); return; }
    if (b.timer > 0) { b.timer -= dt; return; }
    if (b.state === 'pickup') {
      b.carryColor = nextBudColor(); b.carry = 'tray'; pulses.tray = simTime;
      b.state = 'toShelf'; b.path = L.bt.shelfRoute.map((p) => [p[0], p[1]]); b.facing = 1;
    } else if (b.state === 'toShelf') {
      b.state = 'shelfDrop'; b.timer = 0.9; b.facing = -1;
    } else if (b.state === 'shelfDrop') {
      pulses.shelf = simTime;
      sparkleAt(L.shelf.front[0], L.shelf.front[1] - 12, '#fff0b8', 3, 5);
      b.carryColor = nextBudColor(); b.carry = 'tray';
      b.state = 'toCounter'; b.path = L.bt.counterRoute.map((p) => [p[0], p[1]]); b.facing = 1;
    } else if (b.state === 'toCounter') {
      b.state = 'counterDrop'; b.timer = 1.1; b.facing = 1;
    } else if (b.state === 'counterDrop') {
      b.carry = null; pulses.counter = simTime;
      addFloat(L.counter.x + Math.floor(L.counter.w / 2), L.counter.y - 5, '+', '#fff0b8');
      b.state = 'toCrate'; b.path = L.bt.crateRoute.map((p) => [p[0], p[1]]); b.facing = -1;
    } else if (b.state === 'toCrate') {
      b.state = 'pickup'; b.timer = 1.0; b.facing = 1;
    }
  }

  // ----- Tea keeper (carries cups from the cart to guests) -----

  // Waypoints that keep the keeper clear of the counter and tables on the way to a guest.
  function keeperRoute(from, to) {
    const start = from || layout.tea.worker;
    const pts = [];
    if (layout.kind === 'wide') {
      const P1 = [198, 74]; const P2 = [244, 68];
      const startLeft = start[0] < 200;
      const endLeft = to[0] < 200;
      const endHigh = to[1] < 58;
      if (startLeft && !endLeft) {
        if (start[1] < 72) pts.push(P1);
        if (endHigh) pts.push(P2);
      } else if (!startLeft && endLeft) {
        if (start[1] < 70) pts.push(P2);
        pts.push(P1);
      } else if (!startLeft && !endLeft) {
        if (endHigh && start[1] > 60) pts.push(P2);
      }
      pts.push([to[0], to[1]]);
      return pts;
    }
    const P1 = [131, 76]; const P2 = [146, 71]; const P3 = [146, 44];
    const startLeft = start[0] < 127;
    const endLeft = to[0] < 127;
    const endHigh = to[1] < 56;
    if (startLeft && !endLeft) {
      pts.push(P1);
      if (endHigh) pts.push(P2, P3);
    } else if (!startLeft && endLeft) {
      if (start[1] < 66) pts.push(P3);
      pts.push(P2, P1);
    } else if (!startLeft && !endLeft) {
      if (endHigh && start[1] > 50) pts.push(P3);
    }
    pts.push([to[0], to[1]]);
    return pts;
  }
  function nearestGuest(from) {
    let best = null; let bestD = Infinity;
    for (const c of customers) {
      if (c.remove || c.kind !== 'browser' || c.state !== 'browsing') continue;
      const d = Math.hypot(c.x - from[0], c.y - from[1]);
      if (d < bestD) { bestD = d; best = c; }
    }
    return best;
  }
  // Where the keeper stands to hand a cup to a guest, just beside them.
  function teaServeSpot(guest) {
    let dx = -9; const dy = 1;
    if (layout.kind === 'wide') {
      if (guest.y >= 58) dx = guest.x <= 256 ? 9 : -9;
    } else if (guest.y >= 56) {
      dx = guest.x <= 157 ? 9 : -9;
    } else {
      dx = guest.x <= 158 ? 9 : -9;
    }
    return [guest.x + dx, guest.y + dy];
  }
  function tipAtCart(coins) {
    if (!coins) return;
    const t = layout.tea;
    addFloat(t.x + Math.floor(t.w / 2), t.y - 8, `+${formatNumber(coins)}`, '#ffe07a');
    sparkleAt(t.x + Math.floor(t.w / 2), t.y + 3, '#ffe9b0', 3, 5);
  }
  function startTeaServe() {
    if (!keeper || keeper.state !== 'home' || keeper.path.length || !teaQueue.length) return;
    const coins = teaQueue.reduce((a, b) => a + b, 0);
    teaQueue = [];
    const home = layout.tea.worker;
    const guest = nearestGuest(home);
    if (!guest) { tipAtCart(coins); return; }
    keeper.state = 'toGuest'; keeper.targetId = guest.id; keeper.coins = coins;
    keeper.cup = true; keeper.path = keeperRoute(home, teaServeSpot(guest));
    keeper.facing = 1; dirty = true;
  }
  function updateKeeper(dt) {
    const k = keeper; if (!k) return;
    k.phase += dt;
    const home = layout.tea.worker;
    const guest = k.targetId != null ? customers.find((c) => c.id === k.targetId && !c.remove && c.kind === 'browser' && c.state === 'browsing') : null;
    const hired = Boolean(state && (state.upgrades.keeper || 0) > 0);
    stepIdle(k, dt, hired && k.state === 'home' && !teaQueue.length && !k.path.length);
    if (k.state === 'home') {
      k.facing = -1; k.moving = false; k.cup = false;
      if (teaQueue.length) {
        k.timer -= dt;
        if (k.timer <= 0) { k.timer = 0.25; startTeaServe(); }
      } else k.timer = 0.35;
      return;
    }
    if (k.state === 'toGuest') {
      if (!guest) {
        const other = nearestGuest([k.x, k.y]);
        if (other) {
          k.targetId = other.id; k.path = keeperRoute([k.x, k.y], teaServeSpot(other));
          k.facing = other.x >= k.x ? 1 : -1;
        } else {
          k.fallbackCoins += k.coins; k.coins = 0; k.cup = false;
          k.state = 'return'; k.path = keeperRoute([k.x, k.y], home); k.facing = -1;
        }
        return;
      }
      if (k.path.length) {
        const done = stepEntity(k, 40, dt);
        if (!done) return;
      }
      const spot = teaServeSpot(guest);
      if (Math.hypot(spot[0] - k.x, spot[1] - k.y) > 2.5) {
        k.path = keeperRoute([k.x, k.y], spot);
        k.facing = guest.x >= k.x ? 1 : -1;
        return;
      }
      k.facing = guest.x >= k.x ? 1 : -1; k.moving = false;
      k.state = 'serve'; k.timer = 0.9; k.cup = false;
      guest.teaAt = simTime;
      addFloat(guest.x, guest.y - 24, `+${formatNumber(k.coins)}`, '#ffe07a');
      sparkleAt(guest.x, guest.y - 9, '#ffe9b0', 3, 5);
      k.coins = 0; dirty = true;
      return;
    }
    if (k.state === 'serve') {
      if (guest) k.facing = guest.x >= k.x ? 1 : -1;
      k.timer -= dt;
      if (k.timer <= 0) {
        k.state = 'return'; k.targetId = null; k.facing = -1;
        k.path = keeperRoute([k.x, k.y], home);
      }
      return;
    }
    if (k.state === 'return') {
      if (k.path.length) { stepEntity(k, 40, dt); return; }
      k.state = 'home'; k.moving = false; k.facing = -1;
      k.x = home[0]; k.y = home[1];
      if (k.fallbackCoins) { tipAtCart(k.fallbackCoins); k.fallbackCoins = 0; }
      k.timer = 0.3;
    }
  }

  // ----- Delivery rider (online parcels on a bike) -----

  function updateRider(dt) {
    const rd = rider; if (!rd) return;
    rd.phase += dt;
    const hired = Boolean(state && (state.upgrades.rider || 0) > 0);
    stepIdle(rd, dt, hired && rd.state === 'home' && !rd.path.length);
    if (!rd.path.length) return;
    stepEntity(rd, 46, dt);
    if (rd.path.length) return;
    if (rd.state === 'leaving') {
      rd.state = 'away'; rd.moving = false; rd.parcels = 0;
    } else if (rd.state === 'arriving') {
      rd.state = 'home'; rd.moving = false; rd.parcels = 0; rd.facing = 1;
      rd.x = layout.bike.home[0]; rd.y = layout.bike.home[1];
      sparkleAt(layout.bike.bike[0], layout.bike.bike[1] - 1, '#f3e3c3', 3, 4);
    }
  }
  // ----- Counter Cashier (packs online parcels at the counter and carries them to the rack) -----

  // Where a finished order sits on the counter: just under the register.
  function serveJarSpot() {
    const reg = layout.counter.reg;
    return { x: reg.x + 1, y: reg.y + reg.h + 1 };
  }
  // Hand and jar pose while the cashier hands an order across the counter. Null when no handover is running.
  function cashierServePose(c) {
    const s = c && c.serve;
    if (!s) return null;
    const age = simTime - s.start;
    if (age < 0 || age >= SERVE_TAKE) return null;
    const fx = Math.round(c.x); const fy = Math.round(c.y);
    const bob = Math.sin(c.phase * 2.2) > 0.72 ? -1 : 0;
    const bx = fx - 4; const top = fy - 13 + bob;
    const spot = serveJarSpot();
    const startX = bx + 9; const startY = top + 4;
    let jx = spot.x; let jy = spot.y; let adx = 0; let ady = 1;
    if (age < SERVE_PUT) {
      const k = age / SERVE_PUT;
      const e = 1 - (1 - k) * (1 - k);
      jx = Math.round(startX + (spot.x - startX) * e);
      jy = Math.round(startY + (spot.y - startY) * e) - (k < 0.55 ? 1 : 0);
      adx = Math.max(0, jx - 1 - (bx + 8));
      ady = jy + 2 - (top + 8);
    } else {
      const reachX = Math.max(0, spot.x - 1 - (bx + 8));
      const reachY = spot.y + 2 - (top + 8);
      const back = clamp((age - SERVE_HOLD) / Math.max(0.01, SERVE_TAKE - 0.12 - SERVE_HOLD), 0, 1);
      adx = Math.round(reachX * (1 - back));
      ady = Math.round(1 + (reachY - 1) * (1 - back));
    }
    return { jarX: jx, jarY: jy, arm: { dx: Math.max(0, adx), dy: ady } };
  }

  function updateCashier(dt) {
    const c = cashier; if (!c) return;
    c.phase += dt;
    const home = layout.cashier.home;
    if (!state || (state.upgrades.cashier || 0) <= 0) {
      c.state = 'home'; c.path = []; c.moving = false; c.parcel = null; c.dropAt = null; c.serve = null;
      c.x = home[0]; c.y = home[1]; c.facing = 1;
      stopIdle(c);
      return;
    }
    if (c.serve) {
      if (simTime >= c.serve.start + SERVE_TAKE) c.serve = null;
      else if (!c.serve.put && simTime >= c.serve.start + SERVE_PUT) {
        c.serve.put = true;
        const spot = serveJarSpot();
        sparkleAt(spot.x + 2, spot.y - 2, c.serve.colors.budLight, 3, 5);
      }
    }
    stepIdle(c, dt, c.state === 'home' && !c.path.length && !c.parcel && !c.serve && !(state.deliver && state.deliver.cashier));
    if (c.state === 'atRack') {
      c.moving = false;
      if (c.dropAt == null) return;
      if (simTime - c.dropAt >= 0.35) {
        const route = layout.cashier.route;
        c.path = route.slice(0, -1).reverse().map((p) => [p[0], p[1]]);
        c.path.push([home[0], home[1]]);
        c.state = 'toHome';
      }
      return;
    }
    if (!c.path.length) return;
    stepEntity(c, 25, dt);
    if (!c.path.length) {
      if (c.state === 'toRack') { c.state = 'atRack'; c.moving = false; c.dropAt = null; }
      else { c.state = 'home'; c.moving = false; c.facing = 1; }
    }
  }
  function cashierSprite(facing = 1, moving = false, phase = 0) {
    return { ...workerLook('cashier'), facing, moving, phase, carrying: null };
  }
  function riderSprite(rd, time, riding) {
    return {
      ...workerLook('rider'), facing: rd.facing, moving: false,
      phase: riding ? time * 5 : time * 1.6 + 0.5, carrying: null, noShadow: riding, idle: riding ? null : idleProp(rd),
    };
  }

  // ----- Shop pets (wander the shop floor and get petted by guests) -----

  const PET_SPEEDS = { sloth: 2.6 };
  function petPauseFor(id) {
    return 3 + Math.random() * 5;
  }
  function petBedSpot() {
    const petsCfg = layout.pets || {};
    if (Array.isArray(petsCfg.bed)) return petsCfg.bed;
    const area = petsCfg.area;
    return area ? [Math.round((area.x0 + area.x1) / 2), Math.round((area.y0 + area.y1) / 2)] : null;
  }
  function updatePets(dt) {
    if (!state) return;
    const area = layout.pets && layout.pets.area;
    const bed = petBedSpot();
    for (const id of PET_UPGRADES) {
      const p = pets[id];
      if (!p) continue;
      if (!((state.upgrades[id] || 0) > 0)) { p.moving = false; p.sleeping = false; continue; }
      p.phase += dt;
      const asleep = petAsleep(state, id);
      if (asleep && bed) {
        // Walk to the bed, curl up, and stay there until the nap ends.
        p.sleeping = true;
        p.happyUntil = -1;
        // Rest in the middle of the bed cushion, not on its top edge.
        const dx = bed[0] - p.x; const dy = bed[1] + 6 - p.y; const dist = Math.hypot(dx, dy);
        if (dist > 0.6) {
          const stepLen = Math.min(dist, (PET_SPEEDS[id] || 3) * 2.6 * dt);
          p.x += (dx / dist) * stepLen; p.y += (dy / dist) * stepLen;
          if (Math.abs(dx) > 0.2) p.facing = dx > 0 ? 1 : -1;
          p.moving = true; p.path = [];
        } else {
          p.x = bed[0]; p.y = bed[1] + 6; p.facing = 1; p.moving = false; p.path = []; p.timer = 1.2;
        }
        continue;
      }
      p.sleeping = false;
      if (simTime < p.happyUntil) { p.moving = false; continue; }
      if (p.path.length) {
        stepEntity(p, PET_SPEEDS[id] || 6, dt);
        if (!p.path.length) { p.moving = false; p.timer = petPauseFor(id); }
        continue;
      }
      p.timer -= dt;
      if (p.timer > 0) { p.moving = false; continue; }
      if (!area) continue;
      const tx = area.x0 + Math.random() * (area.x1 - area.x0);
      const ty = area.y0 + Math.random() * (area.y1 - area.y0);
      if (Math.hypot(tx - p.x, ty - p.y) < 8) { p.timer = 0.6; continue; }
      p.path = [[tx, ty]];
    }
  }
  // True while a guest is standing free in the shop and can stop to pet a pet.
  function hasGuest() {
    if (!layout) return false;
    if (reduced) return true;
    return customers.some((c) => !c.remove && !c.path.length
      && (c.state === 'browsing' || c.state === 'waiting')
      && !(c.petAt != null && simTime - c.petAt < 1.4));
  }
  function onPetSleep(petId, sleeping) {
    dirty = true;
    if (!layout || !state) return;
    const p = pets[petId];
    if (!p) return;
    if (sleeping) addFloat(p.x, p.y - 20, 'Zzz', '#eef6ff');
  }
  function onPetTip(petId, coins = 1) {
    dirty = true;
    if (!layout || reduced || !state) return;
    const p = pets[petId];
    if (!p || !((state.upgrades[petId] || 0) > 0)) return;
    if (petAsleep(state, petId)) return;
    let guest = null; let bestD = Infinity;
    for (const c of customers) {
      if (c.remove || c.path.length) continue;
      if (c.state !== 'browsing' && c.state !== 'waiting') continue;
      if (c.petAt != null && simTime - c.petAt < 1.4) continue;
      const d = Math.hypot(c.x - p.x, c.y - p.y);
      if (d < bestD) { bestD = d; guest = c; }
    }
    p.path = [];
    p.moving = false;
    p.happyUntil = simTime + 1.4;
    p.timer = Math.max(p.timer, 1.4);
    if (guest) {
      guest.petAt = simTime;
      guest.facing = p.x >= guest.x ? 1 : -1;
    }
    hearts.push({ x: p.x, y: p.y - 12, life: 1.25, max: 1.25 });
    addFloat(p.x, p.y - 21, `+${formatNumber(coins)}`, '#ffe07a');
    sparkleAt(p.x, p.y - 8, '#ffd2da', 3, 4);
  }
  function tapPet(id) {
    const p = pets[id];
    if (!p) return;
    p.path = [];
    p.moving = false;
    p.happyUntil = Math.max(p.happyUntil || 0, simTime + 1.2);
    p.timer = Math.max(p.timer || 0, 1.2);
    hearts.push({ x: p.x, y: p.y - 12, life: 1.2, max: 1.2 });
    playPetSound(id);
    dirty = true;
  }
  // Adds owned pets to the depth-sorted actor list. `still` draws the reduced-motion pose at home.
  function addPetActors(actors, time, still) {
    if (!state) return;
    for (const id of PET_UPGRADES) {
      if (!((state.upgrades[id] || 0) > 0)) continue;
      const p = pets[id];
      if (!p) continue;
      const sleeping = Boolean(p.sleeping && petAsleep(state, id));
      const pose = still ? [0.8, false, false, 0, sleeping] : [p.phase, p.moving, simTime < p.happyUntil, time, sleeping];
      actors.push({ y: p.y, draw: () => drawPet(g, id, p.x, p.y, p.facing, ...pose) });
    }
  }

  // ----- Kitchen jar fetcher (walks from the kitchen door in the shop to the jar shelf and back) -----

  function updateFetcher(dt) {
    const f = fetcher; if (!f) return;
    f.phase += dt;
    const job = state && state.kitchen ? state.kitchen.job : null;
    const step = job && job.step === 0 && job.steps ? job.steps[0] : null;
    const door = layout.kitchenDoor;
    if (!door || !step || step.name !== 'fetch' || !step.fetch) { f.visible = false; f.jobId = null; f.moving = false; return; }
    const start = step.startAt + step.fetch.toGate;
    const leg = step.fetch.legMs;
    const grab = step.fetch.grabMs;
    const now = Date.now();
    if (now < start || !(leg > 0)) { f.visible = false; return; }
    if (f.jobId !== job.id) { f.jobId = job.id; f.grabbed = false; }
    const elapsed = now - start;
    const toShelf = door.toShelf;
    const back = toShelf.slice().reverse();
    const colors = (STRAINS[job.strainId] || STRAINS.lemon).colors;
    f.by = step.by === 'sous' ? 'sous' : 'chef';
    f.visible = true;
    if (elapsed < leg) {
      const p = pointAlong(toShelf, elapsed / leg);
      if (Math.abs(p[0] - f.x) > 0.2) f.facing = p[0] >= f.x ? 1 : -1;
      f.x = p[0]; f.y = p[1]; f.moving = true; f.colors = null;
    } else if (elapsed < leg + grab) {
      const end = toShelf[toShelf.length - 1];
      f.x = end[0]; f.y = end[1]; f.facing = 1; f.moving = false; f.colors = colors;
      if (!f.grabbed) { f.grabbed = true; pulses.shelf = simTime; sparkleAt(f.x, f.y - 10, colors.budLight, 4, 5); }
    } else if (elapsed < leg * 2 + grab) {
      const p = pointAlong(back, (elapsed - leg - grab) / leg);
      if (Math.abs(p[0] - f.x) > 0.2) f.facing = p[0] >= f.x ? 1 : -1;
      f.x = p[0]; f.y = p[1]; f.moving = true; f.colors = colors;
    } else {
      f.visible = false; f.moving = false;
    }
  }

  // Doorways in the shop wall that lead out to the garden kitchen and the rolling room.
  function drawGardenDoors(gc) {
    if (!state) return;
    const bw = layout.bottomWall; const H = layout.H;
    const doors = [
      { d: layout.kitchenDoor, show: (state.upgrades.kitchen || 0) > 0, leaf: '#6f996c', sprig: '#8fb47a' },
      { d: layout.rolleryDoor, show: (state.upgrades.rollery || 0) > 0, leaf: '#8e7ab8', sprig: '#b7a4de' },
    ];
    for (const item of doors) {
      if (!item.show) continue;
      const d = item.d; if (!d) continue;
      const mid = Math.round((d.x0 + d.x1) / 2);
      roomPx(gc, d.x0, bw, d.x1 - d.x0, H - bw, '#f7dfb0');
      roomPx(gc, d.x0, bw, d.x1 - d.x0, 1, '#fff2d2');
      roomPx(gc, d.x0, H - 1, d.x1 - d.x0, 1, 'rgba(120,90,50,0.28)');
      roomPx(gc, d.x0 + 3, bw - 3, d.x1 - d.x0 - 6, 3, 'rgba(255,236,180,0.5)');
      roomPx(gc, d.x0 - 2, bw - 3, 2, H - bw + 3, '#6b5a3f');
      roomPx(gc, d.x1, bw - 3, 2, H - bw + 3, '#6b5a3f');
      roomPx(gc, d.x0 - 2, bw - 3, 2, 1, '#8a7654');
      roomPx(gc, d.x1, bw - 3, 2, 1, '#8a7654');
      // A tiny sprig over the door so each doorway is easy to spot.
      roomPx(gc, mid - 2, bw - 7, 5, 1, item.leaf);
      roomPx(gc, mid, bw - 8, 1, 3, '#6f8f62');
      roomPx(gc, mid - 3, bw - 6, 2, 1, item.sprig);
      roomPx(gc, mid + 2, bw - 6, 2, 1, item.sprig);
    }
  }

  // ----- Jar Runner fetcher (walks from the rolling room door in the shop to the jar shelf and back) -----

  function updateRunnerFetch(dt) {
    const f = runnerFetch; if (!f) return;
    f.phase += dt;
    const r = state && state.rollery ? state.rollery.runner : null;
    const door = layout.rolleryDoor;
    const ok = r && r.status === 'fetch' && door && Number.isFinite(Number(r.startedAt)) && Number.isFinite(Number(r.grabAt)) && Number.isFinite(Number(r.endsAt));
    if (!ok) { f.visible = false; f.tripKey = null; f.moving = false; return; }
    const now = Date.now();
    const leg = Math.max(1, r.grabAt - r.startedAt);
    const grab = Math.max(1, r.endsAt - r.grabAt - leg);
    const key = `${r.startedAt}:${r.target}`;
    if (f.tripKey !== key) { f.tripKey = key; f.grabbed = false; }
    const elapsed = now - r.startedAt;
    const toShelf = door.toShelf;
    const back = toShelf.slice().reverse();
    const colors = (STRAINS[r.strainId] || STRAINS.lemon).colors;
    f.visible = true;
    if (elapsed < leg) {
      const p = pointAlong(toShelf, clamp(elapsed / leg, 0, 1));
      if (Math.abs(p[0] - f.x) > 0.2) f.facing = p[0] >= f.x ? 1 : -1;
      f.x = p[0]; f.y = p[1]; f.moving = true; f.colors = null;
    } else if (elapsed < leg + grab) {
      const end = toShelf[toShelf.length - 1];
      f.x = end[0]; f.y = end[1]; f.facing = 1; f.moving = false; f.colors = colors;
      if (!f.grabbed) { f.grabbed = true; pulses.shelf = simTime; sparkleAt(f.x, f.y - 10, colors.budLight, 4, 5); }
    } else if (elapsed < leg * 2 + grab) {
      const p = pointAlong(back, clamp((elapsed - leg - grab) / leg, 0, 1));
      if (Math.abs(p[0] - f.x) > 0.2) f.facing = p[0] >= f.x ? 1 : -1;
      f.x = p[0]; f.y = p[1]; f.moving = true; f.colors = colors;
    } else {
      f.visible = false; f.moving = false;
    }
  }

  // ----- Customers: orders and browsers -----

  function freeSpot() {
    for (let i = 0; i < layout.spots.length; i += 1) {
      const taken = customers.some((c) => !c.remove && c.spot === i && c.state !== 'leaving');
      if (!taken) return i;
    }
    return -1;
  }
  function freeBrowseSpot(exclude) {
    for (let i = 0; i < layout.browse.length; i += 1) {
      if (i === exclude) continue;
      const taken = customers.some((c) => !c.remove && c.browseSpot === i && c.state !== 'leaving');
      if (!taken) return i;
    }
    return -1;
  }
  function enterPath(dest) {
    const d = layout.door;
    return [[d.inside[0], d.inside[1] + 3], [dest[0], dest[1]]];
  }
  function spawnCustomer(kind, order, delay) {
    const L = layout;
    const pal = guestLook(order, roomPalFor(order, ROOM_PEOPLE[Math.floor(Math.random() * ROOM_PEOPLE.length)]));
    const c = {
      id: nextCustomerId++, kind, orderId: order ? order.id : null, pal,
      want: order ? { strainId: order.strainId, qty: order.qty, kind: order.kind === 'joint' ? 'joint' : 'bud', vip: Boolean(order.vipId) } : null,
      x: L.door.start[0], y: L.door.start[1], path: [], state: 'spawning', delay: delay || 0,
      spot: -1, browseSpot: -1, browseLeft: 0, timer: 0, phase: Math.random() * 6, facing: -1, vipTagAt: null, specialTagAt: null,
      moving: false, carry: null, bubble: null, speed: 24, remove: false, seed: Math.random() * 6,
      peak: Math.random() * 4, idle: makeIdle(['phone', 'book']),
    };
    customers.push(c);
    return c;
  }
  function beginLeave(c) {
    if (c.state === 'spawning' || c.remove) { c.remove = true; return; }
    c.spot = -1; c.browseSpot = -1; c.want = null; c.carry = null; c.bubble = null; c.handover = null;
    c.state = 'leaving'; c.timer = 0;
    const d = layout.door;
    c.path = [[d.inside[0], d.inside[1] + 3], [d.start[0], d.start[1] + 2]];
    c.facing = 1; c.speed = 25; c.remove = false;
  }
  function leaveWithJar(c, strainId, reward, kind = 'bud') {
    const cols = (STRAINS[strainId] || STRAINS.lemon).colors;
    c.spot = -1; c.browseSpot = -1; c.want = null; c.delay = 0; c.handover = null;
    c.state = 'leaving'; c.timer = 0; c.remove = false; c.moving = false;
    c.carry = { colors: cols, kind };
    if (c.bubble && c.bubble.type === 'coin') c.bubble = { type: 'coin', at: simTime };
    else c.bubble = { type: 'coin', at: simTime };
    const d = layout.door;
    c.path = [[d.inside[0], d.inside[1] + 3], [d.start[0], d.start[1] + 2]];
    c.facing = 1; c.speed = 27;
    if (reward) addFloat(c.x, c.y - 20, `+${formatNumber(reward)}`, '#ffe07a');
  }
  function beginEnter(c) {
    const L = layout;
    c.facing = -1;
    if (c.kind === 'order') {
      const idx = freeSpot();
      if (idx >= 0) { c.spot = idx; c.state = 'toSpot'; c.path = enterPath(L.spots[idx]); }
      else { c.state = 'waitDoor'; c.path = [[L.door.inside[0] + 2, L.door.inside[1] + 1]]; }
    } else {
      const bi = freeBrowseSpot(-1);
      if (bi < 0) { c.remove = true; return; }
      c.browseSpot = bi; c.state = 'entering'; c.path = enterPath(L.browse[bi]);
    }
  }
  function onCustomerArrive(c) {
    if (c.state === 'leaving') { c.remove = true; return; }
    if (c.state === 'entering') { c.state = 'browsing'; c.timer = 2.6 + Math.random() * 3.2; c.facing = -1; c.moving = false; }
    else if (c.state === 'toSpot') { c.state = 'waiting'; c.facing = -1; c.moving = false; }
  }
  function nextBrowse(c) {
    const bi = freeBrowseSpot(c.browseSpot);
    if (c.browseLeft > 0 && bi >= 0 && Math.random() < 0.85) {
      c.browseLeft -= 1; c.browseSpot = bi;
      c.path = [[layout.browse[bi][0], layout.browse[bi][1]]];
      c.state = 'entering';
    } else beginLeave(c);
  }
  function updateCustomers(dt) {
    for (const c of customers) {
      if (c.remove) continue;
      c.phase += dt;
      if (c.state === 'spawning') {
        c.delay -= dt;
        if (c.delay <= 0) beginEnter(c);
        continue;
      }
      // Waiting for the cashier to set the order on the counter before picking it up.
      if (c.handover) {
        c.moving = false;
        stopIdle(c);
        if (simTime >= c.handover.at) {
          const h = c.handover; c.handover = null;
          leaveWithJar(c, h.strainId, h.reward, h.kind);
        }
        continue;
      }
      if (c.path.length) {
        stopIdle(c);
        stepEntity(c, c.speed, dt);
        if (!c.path.length) onCustomerArrive(c);
        continue;
      }
      if (c.petAt != null && simTime - c.petAt < 1.4) { c.moving = false; stopIdle(c); continue; }
      // Waiting guests and browsers keep themselves busy with little idle breaks.
      stepIdle(c, dt, c.state === 'browsing' || c.state === 'waiting');
      if (c.state === 'waitDoor') {
        const idx = freeSpot();
        if (idx >= 0) { c.spot = idx; c.state = 'toSpot'; c.path = [[layout.spots[idx][0], layout.spots[idx][1]]]; c.facing = -1; }
      } else if (c.state === 'browsing') {
        c.timer -= dt;
        if (c.timer <= 0) nextBrowse(c);
      } else if (c.state === 'leaving') {
        c.remove = true;
      }
    }
    if (customers.some((c) => c.remove)) customers = customers.filter((c) => !c.remove);
  }
  // How long a customer needs to walk from the door to the farthest counter spot, in seconds.
  function counterWalkSeconds() {
    const d = layout.door;
    const a = [d.inside[0], d.inside[1] + 3];
    const leg1 = Math.hypot(a[0] - d.start[0], a[1] - d.start[1]);
    let far = 0;
    for (const sp of layout.spots) far = Math.max(far, Math.hypot(sp[0] - a[0], sp[1] - a[1]));
    return (leg1 + far) / 24;
  }
  function syncOrders() {
    if (!state) return;
    const active = (state.orders || []).filter((o) => o && !o.pending);
    const ids = new Set(active.map((o) => o.id));
    for (const c of customers) {
      if (c.kind !== 'order' || c.remove || c.state === 'leaving') continue;
      if (c.handover) continue;
      if (!c.orderId || !ids.has(c.orderId)) beginLeave(c);
    }
    for (const o of active) {
      if (customers.some((c) => c.kind === 'order' && c.orderId === o.id && !c.remove && c.state !== 'leaving')) continue;
      if (customers.length >= 7) break;
      // Time the walk in so the customer reaches the counter right as the order becomes ready to fill.
      const arriveAt = Number(o.arriveAt);
      const delay = Number.isFinite(arriveAt)
        ? Math.max(0, (arriveAt - Date.now()) / 1000 - counterWalkSeconds() - 0.08)
        : 0.9 + Math.random() * 1.2;
      spawnCustomer('order', o, delay);
    }
  }
  function updateBrowsers(dt) {
    nextBrowserAt -= dt;
    if (nextBrowserAt > 0) return;
    const activeBrowsers = customers.filter((c) => c.kind === 'browser' && !c.remove && c.state !== 'leaving').length;
    const activeOrders = customers.filter((c) => c.kind === 'order' && !c.remove && c.state !== 'leaving').length;
    if (activeBrowsers < 2 && activeOrders + activeBrowsers < 5 && customers.length < 7) {
      const c = spawnCustomer('browser', null, 0);
      c.browseLeft = Math.random() < 0.55 ? 1 : 0;
    }
    nextBrowserAt = 3.2 + Math.random() * 3.6;
  }

  // ----- Pixel drawing -----

  function drawStar(gc, x, y, color) {
    roomPx(gc, x, y - 1, 1, 3, color);
    roomPx(gc, x - 1, y, 3, 1, color);
    roomPx(gc, x, y, 1, 1, '#fffbe8');
  }
  function drawLock(gc, x, y) {
    roomPx(gc, x - 2, y, 5, 1, '#5a4a35');
    roomPx(gc, x - 3, y + 1, 1, 3, '#5a4a35');
    roomPx(gc, x + 3, y + 1, 1, 3, '#5a4a35');
    roomRound(gc, x - 4, y + 3, 9, 7, '#5a4a35', 1);
    roomRound(gc, x - 3, y + 4, 7, 5, '#f0e4c8', 1);
    roomPx(gc, x, y + 6, 1, 2, '#5a4a35');
  }
  function drawTopMark(gc, x, y) {
    roomPx(gc, x - 3, y + 1, 7, 1, '#b47a1c');
    roomPx(gc, x - 4, y - 1, 2, 2, '#ffd764');
    roomPx(gc, x - 1, y - 2, 2, 3, '#ffd764');
    roomPx(gc, x + 2, y - 1, 2, 2, '#ffd764');
    roomPx(gc, x - 3, y + 1, 7, 1, '#e9ae35');
    roomPx(gc, x, y, 1, 1, '#fff3bd');
  }
  function drawPlant(gc, x, y, prog, ripe, cols, time, seed, topTier = false) {
    const wv = Math.sin(time * 1.5 + seed * 1.4);
    const sway = wv > 0.45 ? 1 : wv < -0.45 ? -1 : 0;
    const leaf = cols.leaf, leafD = cols.leafDark, leafL = cols.leafLight;
    const bud = cols.bud, budL = cols.budLight, budD = cols.budDark;
    if (prog < 0.22) {
      roomPx(gc, x, y - 4, 1, 4, leafD);
      roomPx(gc, x - 2, y - 5, 2, 1, leafL);
      roomPx(gc, x + 1, y - 5, 2, 1, leaf);
      roomPx(gc, x - 1, y - 6, 1, 1, leafL);
      roomPx(gc, x + 1, y - 6, 1, 1, leaf);
    } else if (prog < 0.55) {
      roomPx(gc, x, y - 8, 1, 8, leafD);
      roomPx(gc, x - 3, y - 6, 3, 1, leaf);
      roomPx(gc, x - 3, y - 7, 2, 1, leafL);
      roomPx(gc, x + 1, y - 5, 3, 1, leaf);
      roomPx(gc, x + 2, y - 6, 2, 1, leafD);
      roomPx(gc, x - 1, y - 8, 1, 1, leafL);
      roomPx(gc, x + 1, y - 8, 1, 1, leaf);
      roomPx(gc, x - 1, y - 10, 3, 2, bud);
      roomPx(gc, x - 1, y - 10, 1, 1, budL);
    } else if (!ripe) {
      const tx = x + sway;
      roomPx(gc, x, y - 13, 1, 13, leafD);
      roomPx(gc, x - 4, y - 7, 4, 1, leaf);
      roomPx(gc, x - 5, y - 10, 1, 3, leaf);
      roomPx(gc, x - 1, y - 8, 1, 1, leafL);
      roomPx(gc, x - 6 + sway, y - 13, 3, 3, bud);
      roomPx(gc, x - 6 + sway, y - 13, 1, 1, budL);
      roomPx(gc, x - 4 + sway, y - 11, 1, 1, budD);
      roomPx(gc, x + 1, y - 9, 4, 1, leaf);
      roomPx(gc, x + 4, y - 12, 1, 3, leafD);
      roomPx(gc, x + 3 + sway, y - 14, 3, 3, budD);
      roomPx(gc, x + 4 + sway, y - 14, 1, 1, bud);
      roomPx(gc, tx - 2, y - 17, 4, 4, bud);
      roomPx(gc, tx - 2, y - 17, 2, 1, budL);
      roomPx(gc, tx + 1, y - 15, 1, 2, budD);
    } else {
      const tx = x + sway;
      roomPx(gc, x - 7, y - 9, 3, 1, leafL);
      roomPx(gc, x + 5, y - 11, 3, 1, leaf);
      roomPx(gc, x - 5, y - 12, 2, 1, leafD);
      roomPx(gc, x, y - 15, 1, 15, '#3f5f3c');
      roomPx(gc, x - 4, y - 9, 4, 1, leafD);
      roomPx(gc, x + 1, y - 11, 4, 1, leafD);
      // Left bud cluster.
      roomPx(gc, x - 7, y - 13, 5, 5, bud);
      roomPx(gc, x - 7, y - 13, 2, 1, budL);
      roomPx(gc, x - 3, y - 10, 1, 2, budD);
      roomPx(gc, x - 6, y - 12, 1, 1, cols.hair);
      // Right bud cluster.
      roomPx(gc, x + 2, y - 15, 5, 5, bud);
      roomPx(gc, x + 2, y - 15, 2, 1, budL);
      roomPx(gc, x + 6, y - 12, 1, 2, budD);
      roomPx(gc, x + 4, y - 14, 1, 1, cols.hair);
      // Top bud cluster.
      roomPx(gc, tx - 3, y - 21, 6, 6, bud);
      roomPx(gc, tx - 3, y - 21, 3, 1, budL);
      roomPx(gc, tx - 3, y - 19, 1, 2, budL);
      roomPx(gc, tx + 1, y - 19, 2, 1, budD);
      roomPx(gc, tx, y - 18, 1, 2, cols.hair);
      roomPx(gc, tx - 1, y - 22, 2, 2, leafD);
      roomPx(gc, x - 8, y - 15, 1, 2, leaf);
      roomPx(gc, x + 7, y - 17, 1, 2, leafL);
    }
    if (topTier) {
      if (prog < 0.22) drawTopMark(gc, x, y - 11);
      else if (prog < 0.55) drawTopMark(gc, x, y - 16);
      else if (!ripe) drawTopMark(gc, x + sway, y - 22);
      else drawTopMark(gc, x + sway, y - 27);
    }
  }
  function drawPotStation(gc, i, info, time) {
    const [px, py] = layout.pots[i];
    const style = POT_STYLES[info.potStyle] || POT_STYLES.clay;
    const f = potFx[i];
    if (info.locked) {
      roomDisc(gc, px, py, layout.potR + 1, 'rgba(240,235,215,0.45)');
      roomDisc(gc, px, py, Math.max(1, layout.potR - 1), '#8b7b64');
      roomDisc(gc, px, py - 1, Math.max(1, layout.potR - 3), '#9c8a70');
      drawLock(gc, px, py - 8);
      return;
    }
    const btime = simTime - f.boopAt;
    const boop = btime >= 0 && btime < 0.36 ? Math.round(Math.sin((btime / 0.36) * Math.PI * 2) * 2 * (1 - btime / 0.36)) : 0;
    const bu = simTime - f.burstAt;
    if (bu >= 0 && bu < 0.55) {
      roomDisc(gc, px, py, layout.tileR + Math.round(bu * 22), `rgba(255,226,140,${(0.4 * (1 - bu / 0.55)).toFixed(3)})`);
    }
    if (info.ripe) {
      const pulse = (Math.sin(time * 4 + i * 1.3) + 1) / 2;
      roomDisc(gc, px, py, layout.potR + 5 + Math.round(pulse * 1.6), 'rgba(255,212,92,0.30)');
    }
    const y = py + boop;
    // A soft breathing glow under each growing plant. Calm motion turns it off.
    if (!reduced && !(state && state.calmMotion) && !info.ripe) {
      const br = 0.05 + 0.035 * Math.sin((time || 0) * 1.4 + i * 1.1);
      roomDisc(gc, px, py + 1, layout.potR + 2, `rgba(255,236,170,${br.toFixed(3)})`);
    }
    roomPotPattern(gc, px, y, style.id, layout.tileR);
    roomDisc(gc, px + 1, py + 2 + boop, layout.potR + 1, 'rgba(50,38,20,0.25)');
    roomDisc(gc, px, y, layout.potR, style.room[0]);
    roomDisc(gc, px, y, Math.max(1, layout.potR - 1), style.room[1]);
    roomDisc(gc, px, y, Math.max(1, layout.potR - 2), '#6a4e35');
    roomPx(gc, px - 2, y - 1, 2, 1, style.room[2]);
    roomPx(gc, px + 1, y + 1, 1, 1, '#57402c');
    drawPlant(gc, px, y, info.prog, info.ripe, info.strain.colors, time, i, info.topTier);
    if (info.ripe) {
      const tw = Math.sin(time * 3.1 + i * 1.9);
      if (tw > 0.2) drawStar(gc, px + 8, y - 10, '#fff2b0');
      if (tw < -0.35) roomPx(gc, px + 7, y - 18, 1, 1, '#fff6cf');
      const bob = Math.round(Math.sin(time * 3 + i * 0.9) * 1.6);
      drawStar(gc, px - 8, y - 8 + bob, '#ffd75e');
    }
  }
  function drawBubbleBase(gc, cx, topY, w, h, border) {
    const x = Math.round(cx - w / 2); const y = Math.round(topY);
    roomRound(gc, x, y, w, h, border, 2);
    roomRound(gc, x + 1, y + 1, w - 2, h - 2, '#fff8ea', 2);
    const cxr = Math.round(cx);
    roomPx(gc, cxr - 1, y + h - 1, 2, 1, '#fff8ea');
    roomPx(gc, cxr - 2, y + h, 4, 1, border);
    roomPx(gc, cxr - 1, y + h + 1, 2, 1, border);
    roomPx(gc, cxr - 1, y + h, 2, 1, '#fff8ea');
    return { x, y };
  }
  function drawOrderBubble(gc, strainId, qty, ready, cx, topY, kind = 'bud', vip = false) {
    const border = vip || ready ? '#c58a1f' : '#4a3a2a';
    const joint = kind === 'joint';
    const w = joint ? 18 : 16;
    const { x, y } = drawBubbleBase(gc, cx, topY, w, 11, border);
    const cols = (STRAINS[strainId] || STRAINS.lemon).colors;
    if (joint) roomJoint(gc, x + 2, y + 5, cols, 7);
    else roomJar(gc, x + 3, y + 3, cols, 4, 5);
    roomText(gc, String(Math.min(9, qty || 0)), x + (joint ? 11 : 9), y + 3, '#4a3a2a');
    if (ready) { roomPx(gc, x + w - 7, y + 9, 1, 1, '#4f9459'); roomPx(gc, x + w - 6, y + 9, 2, 1, '#4f9459'); }
    if (vip) {
      roomPx(gc, x + w - 4, y - 2, 3, 1, '#f2c64d');
      roomPx(gc, x + w - 3, y - 3, 1, 3, '#ffd764');
    }
  }
  // A soft mint name tag that floats over a special guest for a few seconds after they arrive.
  function drawSpecialTag(gc, cx, y, age, label) {
    const text = String(label || 'Guest');
    const tw = roomTextWidth(text);
    const w = tw + 8;
    const x = Math.round(cx - w / 2);
    const bob = Math.round(Math.sin(Math.min(1, age / 0.45) * Math.PI) * -1);
    const fade = age > 2.9 ? Math.max(0, 1 - (age - 2.9) / 0.5) : 1;
    gc.globalAlpha = fade;
    roomRound(gc, x, y + bob, w, 11, '#3f7a68', 2);
    roomPx(gc, x + 1, y + bob + 1, w - 2, 9, '#f2fbf0');
    roomText(gc, text, x + 4, y + bob + 3, '#2f5a4a');
    for (let i = 0; i < 4; i += 1) {
      const a = age * 3.2 + i * 1.57;
      const sx = Math.round(cx + Math.cos(a) * (w / 2 + 3));
      const sy = Math.round(y + 6 + Math.sin(a) * 5);
      if (Math.sin(age * 9 + i) > -0.2) drawStar(gc, sx, sy - 3, i % 2 ? '#a9d193' : '#fff3b0');
    }
    gc.globalAlpha = 1;
  }
  // A gold VIP tag with sparkles that floats over the guest for a few seconds after they arrive.
  function drawVipTag(gc, cx, y, age) {
    const tw = roomTextWidth('VIP');
    const x = Math.round(cx - tw / 2);
    const bob = Math.round(Math.sin(Math.min(1, age / 0.45) * Math.PI) * -1);
    const fade = age > 2.9 ? Math.max(0, 1 - (age - 2.9) / 0.5) : 1;
    gc.globalAlpha = fade;
    roomText(gc, 'VIP', x + 1, y + 1 + bob, '#4a3410');
    roomText(gc, 'VIP', x, y + bob, '#ffe07a');
    for (let i = 0; i < 5; i += 1) {
      const a = age * 3.2 + i * 1.257;
      const r = 11 + (i % 2) * 3;
      const sx = Math.round(cx + Math.cos(a) * r);
      const sy = Math.round(y + 6 + Math.sin(a) * 6);
      if (Math.sin(age * 9 + i) > -0.2) drawStar(gc, sx, sy, i % 2 ? '#ffd764' : '#fff3b0');
    }
    gc.globalAlpha = 1;
  }
  function drawCoinBubble(gc, cx, topY) {
    const { x, y } = drawBubbleBase(gc, cx, topY, 13, 11, '#8a5a19');
    roomDisc(gc, Math.round(cx), y + 5, 3, '#d99b2f');
    roomDisc(gc, Math.round(cx), y + 5, 2, '#f7c95c');
    roomPx(gc, Math.round(cx) - 1, y + 4, 1, 1, '#fff2c0');
    roomPx(gc, x + 10, y + 2, 1, 1, '#ffe38a');
  }
  function growerSprite(gr) {
    return { ...workerLook('grower'), facing: gr.facing, moving: gr.moving, phase: gr.phase, carrying: null, idle: idleProp(gr) };
  }
  function btSprite(b) {
    return { shirt: '#f6ead0', pants: '#5b6b58', hair: '#8a4a34', skin: '#e8b58c', ears: 'none', hat: 'bun', apron: '#3f6b55', facing: b.facing, moving: b.moving, phase: b.phase, carrying: b.carry === 'tray' && b.carryColor ? { type: 'tray', colors: b.carryColor } : null };
  }

  // ----- Scene layers -----

  function drawDynamicBack(gc) {
    const L = layout;
    const stock = stockColors(16);
    const fb = fallbackColors();
    const sh = L.shelf;
    const step = Math.floor((sh.w - 6) / sh.slots);
    const shelfCols = stock.slice(0, sh.slots - 1);
    for (let i = 0; i < sh.slots; i += 1) {
      const x = sh.x + 3 + i * step; const y = sh.jarY - 5;
      if (i < shelfCols.length) roomJar(gc, x, y, shelfCols[i], 4, 5);
      else if (i < shelfCols.length + 2) {
        roomPx(gc, x, y, 4, 1, '#c9b594');
        roomPx(gc, x, y + 1, 4, 4, 'rgba(232,241,228,0.55)');
        roomPx(gc, x, y + 2, 1, 2, 'rgba(255,255,255,0.7)');
      }
    }
    // Buds in the crate on the packing table.
    const cr = L.table.crate;
    const crateCols = stock.length ? stock : [fb, fb];
    let k = 0;
    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < 4; col += 1) {
        const x = cr.x + 1 + col * 4; const y = cr.y + 2 + row * 5;
        if (x + 4 > cr.x + cr.w - 1 || y + 4 > cr.y + cr.h - 1) { k += 1; continue; }
        const cols = crateCols[(k + row + col) % crateCols.length];
        roomPx(gc, x, y, 4, 4, cols.bud);
        roomPx(gc, x, y, 2, 1, cols.budLight);
        roomPx(gc, x + 2, y + 2, 2, 2, cols.budDark);
        k += 1;
      }
    }
    // Display table jars.
    for (const d of (L.displays || [])) {
      for (let n = 0; n < 2; n += 1) {
        const x = d.x + 2 + n * 4; const y = d.y - 4;
        const cols = stock[n] || null;
        if (cols) roomJar(gc, x, y, cols, 4, 5);
        else {
          roomPx(gc, x, y, 4, 1, '#c9b594');
          roomPx(gc, x, y + 1, 4, 4, 'rgba(232,241,228,0.55)');
        }
      }
    }
    // Jars on the counter.
    const ct = L.counter; const jy = ct.y + 2;
    const offs = L.kind === 'wide' ? [1, 5] : [1, 4];
    for (let n = 0; n < 2; n += 1) {
      const x = ct.x + offs[n]; const cols = stock[n] || null;
      if (cols) roomJar(gc, x, jy, cols, 4, 5);
      else {
        roomPx(gc, x, jy, 4, 1, '#c9b594');
        roomPx(gc, x, jy + 1, 4, 4, 'rgba(232,241,228,0.6)');
      }
    }
  }
  function drawPulses(gc, time) {
    const L = layout;
    if (simTime - pulses.shelf >= 0 && simTime - pulses.shelf < 0.5) {
      const tw = Math.sin(time * 20) > 0 ? 1 : 0;
      drawStar(gc, L.shelf.x + 10 + tw, L.shelf.y + 2, '#fff2b0');
      drawStar(gc, L.shelf.x + L.shelf.w - 16 - tw, L.shelf.y + 3, '#ffe38a');
    }
    if (simTime - pulses.counter >= 0 && simTime - pulses.counter < 0.45) {
      drawStar(gc, L.counter.x + 2, L.counter.y - 5, '#ffe38a');
      drawStar(gc, L.counter.x + L.counter.w + 3, L.counter.y + 8, '#fff2b0');
    }
    if (simTime - pulses.tray >= 0 && simTime - pulses.tray < 0.4) {
      drawStar(gc, L.table.crate.x + L.table.crate.w + 2, L.table.crate.y - 2, '#fff2b0');
    }
    if (simTime - pulses.pack >= 0 && simTime - pulses.pack < 0.45) {
      const c = L.bike.crate;
      drawStar(gc, c.x + 1, c.y - 7, '#fff2b0');
      drawStar(gc, c.x + c.w - 2, c.y - 9, '#ffe38a');
    }
  }
  function drawActors(time) {
    const gc = g; const L = layout; const actors = [];
    const gr = grower;
    actors.push({ y: gr.y, draw: () => {
      drawPerson(gc, gr.x, gr.y, growerSprite(gr));
      if (!gr.path.length && gr.timer > 0 && gr.target >= 0) {
        const pot = L.pots[gr.target];
        const glint = Math.sin(time * 9) > 0;
        roomPx(gc, pot[0] + 2 + (glint ? 1 : 0), pot[1] - 4 - (glint ? 1 : 0), 2, 1, glint ? '#f2f7f0' : '#9fb4a6');
        roomPx(gc, pot[0] + 2 + (glint ? 1 : 0), pot[1] - 3 - (glint ? 1 : 0), 1, 2, glint ? '#dfe8e0' : '#7f948a');
        if (gr.workKind !== 'ripe' && Math.sin(time * 5 + 1) > 0.2) roomPx(gc, pot[0] - 4, pot[1] - 13, 1, 1, '#c9e8a8');
      }
    } });
    const b = bt;
    actors.push({ y: b.y + 0.5, draw: () => drawPerson(gc, b.x, b.y, btSprite(b)) });
    if (state && (state.upgrades.keeper || 0) > 0 && keeper) {
      actors.push({ y: keeper.y + 0.6, draw: () => {
        const ks = workerSprite('keeper', time);
        ks.facing = keeper.facing; ks.moving = keeper.moving; ks.phase = keeper.phase;
        ks.carrying = keeper.cup ? { type: 'cup' } : null;
        ks.idle = idleProp(keeper);
        drawPerson(gc, keeper.x, keeper.y, ks);
      } });
    }
    if (state && (state.upgrades.rider || 0) > 0 && rider && rider.state !== 'away') {
      const rd = rider;
      actors.push({ y: rd.y + 0.6, draw: () => {
        if (rd.state === 'home') {
          roomBike(gc, L.bike.bike[0], L.bike.bike[1], 1, 0, false, 0);
          drawPerson(gc, rd.x, rd.y, riderSprite(rd, time, false));
        } else {
          const bounce = rd.moving ? (Math.sin(rd.phase * 13) > 0 ? 0 : 1) : 0;
          roomBike(gc, rd.x, rd.y - bounce, rd.facing, rd.parcels, rd.moving, rd.phase * 12);
          drawPerson(gc, rd.x, rd.y - 2 - bounce, riderSprite(rd, time, true));
          if (rd.moving) {
            const back = rd.facing >= 0 ? -1 : 1;
            const sx = Math.round(rd.x) + back * (10 + (Math.floor(rd.phase * 9) % 2) * 2);
            roomPx(gc, sx, Math.round(rd.y) - 8, 2, 1, 'rgba(255,250,238,0.75)');
            roomPx(gc, sx + back * 2, Math.round(rd.y) - 5, 2, 1, 'rgba(255,250,238,0.5)');
          }
        }
      } });
    }
    if (state && (state.upgrades.cashier || 0) > 0 && cashier) {
      const c = cashier;
      actors.push({ y: c.y + 0.5, draw: () => {
        const cs = cashierSprite(c.facing, c.moving, c.phase);
        cs.carrying = c.parcel ? { type: 'parcel', kind: c.parcel.kind, colors: c.parcel.colors } : null;
        cs.idle = idleProp(c);
        const serve = c.serve ? cashierServePose(c) : null;
        if (serve) { cs.arm = serve.arm; cs.idle = null; }
        drawPerson(gc, c.x, c.y, cs);
        if (serve) {
          // The order sits on the counter in front of the waiting customer until they take it.
          if (c.serve.kind === 'joint') roomJoint(gc, serve.jarX - 1, serve.jarY + 2, c.serve.colors, 7);
          else roomJar(gc, serve.jarX, serve.jarY, c.serve.colors, 4, 5);
        }
      } });
    }
    for (const c of customers) {
      if (c.remove || c.state === 'spawning') continue;
      actors.push({ y: c.y, draw: () => {
        const sipping = c.teaAt != null && simTime - c.teaAt < 2.4;
        let carrying = null;
        if (sipping) carrying = { type: 'cup' };
        else if (c.state === 'leaving' && c.carry) carrying = { type: c.carry.kind === 'joint' ? 'joint' : 'jar', colors: c.carry.colors };
        const cs = { ...c.pal, facing: c.facing, moving: c.moving, phase: c.phase, carrying, seed: c.seed || 0, idle: carrying ? null : idleProp(c) };
        drawCustomerFigure(gc, c.x, c.y, cs);
        if (sipping) {
          const sx = Math.round(c.x) + (c.facing >= 0 ? 3 : -6);
          const sy = Math.round(c.y) - 20 - (Math.sin(time * 5 + c.phase) > 0.2 ? 1 : 0);
          roomPx(gc, sx, sy, 1, 2, 'rgba(255,250,240,0.9)');
          if (Math.sin(time * 3.3 + c.phase) > 0.4) roomPx(gc, sx + 1, sy - 2, 1, 1, 'rgba(255,250,240,0.85)');
        }
        const topY = Math.round(c.y) - 27 + Math.round(Math.sin(time * 2.3 + c.phase));
        if (c.state === 'leaving' && c.bubble && c.bubble.type === 'coin') drawCoinBubble(gc, c.x, topY);
        else if (c.state === 'waiting' && c.want && !c.handover) {
          const live = state ? (state.orders || []).find((o) => o && o.id === c.orderId) : null;
          const ready = state && live ? orderReady(state, live) : false;
          drawOrderBubble(gc, c.want.strainId, c.want.qty, ready, c.x, topY, c.want.kind, Boolean(c.want.vip));
        }
        // The VIP tag starts once the guest has walked in and reached their spot, then lasts about 3.4 seconds.
        if (c.orderId && vipArrivals.has(c.orderId)) {
          if (c.state === 'waiting' && c.vipTagAt == null) c.vipTagAt = simTime;
          if (c.vipTagAt != null) {
            const age = simTime - c.vipTagAt;
            if (age >= 3.4) { c.vipTagAt = null; vipArrivals.delete(c.orderId); }
            else if (!sipping) drawVipTag(gc, c.x, topY - 11, Math.max(0, age));
          } else if (simTime - (vipArrivals.get(c.orderId).at || simTime) > 14) vipArrivals.delete(c.orderId);
        }
        // Special guests get a short name tag once they reach the counter.
        if (c.orderId && specialArrivals.has(c.orderId)) {
          if (c.state === 'waiting' && c.specialTagAt == null) c.specialTagAt = simTime;
          if (c.specialTagAt != null) {
            const age = simTime - c.specialTagAt;
            if (age >= 3.4) { c.specialTagAt = null; specialArrivals.delete(c.orderId); }
            else if (!sipping) drawSpecialTag(gc, c.x, topY - 13, Math.max(0, age), specialArrivals.get(c.orderId).label);
          } else if (simTime - (specialArrivals.get(c.orderId).at || simTime) > 14) specialArrivals.delete(c.orderId);
        }
      } });
    }
    if (fetcher && fetcher.visible) {
      const f = fetcher;
      const carrying = f.colors ? { type: 'jar', colors: f.colors } : null;
      const sprite = f.by === 'sous' ? sousSprite(f.facing, f.moving, f.phase, carrying) : chefSprite(f.facing, f.moving, f.phase, carrying);
      actors.push({ y: f.y, draw: () => drawPerson(gc, f.x, f.y, sprite) });
    }
    if (runnerFetch && runnerFetch.visible) {
      const f = runnerFetch;
      const carrying = f.colors ? { type: 'jar', colors: f.colors } : null;
      const sprite = { ...runnerSprite(), facing: f.facing, moving: f.moving, phase: f.phase, carrying };
      actors.push({ y: f.y, draw: () => drawPerson(gc, f.x, f.y, sprite) });
    }
    addPetActors(actors, time, false);
    actors.sort((a, b2) => a.y - b2.y);
    for (const a of actors) a.draw();
  }
  function drawStaticActors(pots) {
    const gc = g; const L = layout; const actors = [];
    let focus = pots.findIndex((p) => !p.locked && p.ripe);
    if (focus < 0) focus = 0;
    const spot = growerSpot(Math.min(focus, POT_COUNT - 1));
    const gs = { ...workerLook('grower'), facing: -1, moving: false, phase: 0.4, carrying: null };
    actors.push({ y: spot[1], draw: () => drawPerson(gc, spot[0], spot[1], gs) });
    // In reduced-motion mode the counter person wears the cashier look once the Counter Cashier is hired.
    const cashierOn = Boolean(state && (state.upgrades.cashier || 0) > 0);
    const staff = cashierOn ? L.cashier.home : L.counter.staff;
    const fb = stockColors(8)[0] || fallbackColors();
    const bs = cashierOn
      ? cashierSprite(1, false, 1.2)
      : { shirt: '#f6ead0', pants: '#5b6b58', hair: '#8a4a34', skin: '#e8b58c', ears: 'none', hat: 'bun', apron: '#3f6b55', facing: 1, moving: false, phase: 1.2, carrying: { type: 'tray', colors: fb } };
    actors.push({ y: staff[1] + 0.5, draw: () => drawPerson(gc, staff[0], staff[1], bs) });
    if (state && (state.upgrades.keeper || 0) > 0) {
      const w = L.tea.worker;
      const ks = { ...workerLook('keeper'), facing: -1, moving: false, phase: 1.4, carrying: null };
      actors.push({ y: w[1] + 0.6, draw: () => drawPerson(gc, w[0], w[1], ks) });
    }
    if (state && (state.upgrades.rider || 0) > 0) {
      const b = L.bike;
      const rs = { ...workerLook('rider'), facing: 1, moving: false, phase: 0.6, carrying: null };
      actors.push({ y: b.home[1] + 0.6, draw: () => { roomBike(gc, b.bike[0], b.bike[1], 1, 0, false, 0); drawPerson(gc, b.home[0], b.home[1], rs); } });
    }
    const orders = state ? (state.orders || []).filter((o) => o && !o.pending).slice(0, L.spots.length) : [];
    orders.forEach((o, i) => {
      const sp = L.spots[i];
      const pal = guestLook(o, roomPalFor(o, ROOM_PEOPLE[(i * 3 + 1) % ROOM_PEOPLE.length]));
      const cs = { ...pal, facing: -1, moving: false, phase: 0.8 + i, carrying: null };
      const ready = state ? orderReady(state, o) : false;
      const oKind = o.kind === 'joint' ? 'joint' : 'bud';
      actors.push({ y: sp[1], draw: () => { drawCustomerFigure(gc, sp[0], sp[1], cs); drawOrderBubble(gc, o.strainId, o.qty, ready, sp[0], sp[1] - 27, oKind, Boolean(o.vipId)); } });
    });
    const bp = L.browse[0];
    const bpal = ROOM_PEOPLE[0];
    actors.push({ y: bp[1], draw: () => drawPerson(gc, bp[0], bp[1], { ...bpal, facing: -1, moving: false, phase: 2.1, carrying: null }) });
    addPetActors(actors, 0, true);
    actors.sort((a, b2) => a.y - b2.y);
    for (const a of actors) a.draw();
  }
  function drawFx(gc) {
    for (const p of particles) {
      gc.globalAlpha = Math.max(0, Math.min(1, (p.life / p.max) * 1.5));
      roomPx(gc, p.x, p.y, p.size || 1, p.size || 1, p.color);
    }
    gc.globalAlpha = 1;
    for (const f of floats) {
      gc.globalAlpha = Math.max(0, Math.min(1, f.life / 0.5));
      const tw = roomTextWidth(f.text);
      const x = Math.round(f.x - tw / 2); const y = Math.round(f.y);
      roomText(gc, f.text, x + 1, y + 1, '#3a2c22');
      roomText(gc, f.text, x, y, f.color);
    }
    gc.globalAlpha = 1;
    for (const h of hearts) {
      gc.globalAlpha = Math.max(0, Math.min(1, h.life / 0.5));
      drawHeart(gc, Math.round(h.x), Math.round(h.y));
    }
    gc.globalAlpha = 1;
  }
  function updateAria(now, pots, staticMode) {
    if (!state) return;
    const t = performance.now();
    if (t - lastAriaAt < 900) return;
    lastAriaAt = t;
    const ripe = pots.filter((p) => !p.locked && p.ripe).length;
    const growing = pots.filter((p) => !p.locked && !p.ripe).length;
    const locked = pots.filter((p) => p.locked).length;
    const orders = (state.orders || []).filter((o) => o && !o.pending).length;
    const waitingNow = customers.filter((c) => c.kind === 'order' && !c.remove && (c.state === 'waiting' || c.state === 'toSpot' || c.state === 'waitDoor')).length;
    const waiting = staticMode ? orders : Math.min(orders, waitingNow);
    const bits = [`Grow room: ${ripe} ripe and ${growing} growing pot${growing === 1 ? '' : 's'}${locked ? `, ${locked} locked` : ''}.`];
    bits.push(waiting > 0 ? `${waiting} customer${waiting === 1 ? '' : 's'} at the counter.` : 'No customers waiting right now.');
    bits.push('A grower tends the plants and a budtender carries jars to the shop.');
    if ((state.upgrades.cashier || 0) > 0) bits.push(cashierPacksOnline(state) ? 'A cashier fills counter orders and carries online parcels to the rack.' : 'A cashier fills ready counter orders.');
    if ((state.upgrades.keeper || 0) > 0) bits.push('A tea keeper carries cups to guests at the kettle corner.');
    if ((state.upgrades.rider || 0) > 0) bits.push('A delivery rider takes online parcels out on a bike.');
    if (kitchenActive(state)) bits.push('The garden kitchen is cooking food orders below the shop.');
    if (rolleryActive(state)) {
      bits.push((state.upgrades.jarRunner || 0) > 0
        ? 'The rolling room sits below the shop, and its Jar Runner fetches jars from the shelf.'
        : 'The rolling room sits below the shop, and its rollers walk to the shelf for jars.');
    }
    bits.push(ripe > 0 ? 'Tap a glowing pot to harvest it. A growing pot is not ready yet.' : 'Tap a pot to harvest it when it is ripe.');
    const label = bits.join(' ');
    if (label !== lastAria) { lastAria = label; canvas.setAttribute('aria-label', label); }
  }
  // Slow dust motes drifting up through the grow room. Calm motion turns them off.
  function drawMotes(gc, time) {
    const L = layout;
    for (let i = 0; i < 7; i += 1) {
      const bx = L.mat.x + ((i * 47 + 13) % Math.max(1, L.mat.w - 8));
      const speed = 1.6 + (i % 3) * 0.5;
      const y = L.mat.y + 6 + ((i * 23 + time * speed * 2.2) % 40);
      const x = bx + Math.round(Math.sin(time * 0.9 + i * 1.7) * 3);
      const tw = 0.35 + 0.3 * Math.sin(time * 1.8 + i * 2.1);
      if (tw <= 0) continue;
      gc.globalAlpha = Math.max(0, Math.min(0.8, tw));
      roomPx(gc, x, y, 1, 1, i % 2 ? '#fff2c4' : '#ffe08a');
    }
    gc.globalAlpha = 1;
  }

  function drawFrame(staticMode) {
    if (!g || !bg) return;
    const now = Date.now();
    const gc = g; const time = staticMode ? 0 : simTime;
    gc.imageSmoothingEnabled = false;
    gc.clearRect(0, 0, layout.W, layout.H);
    gc.drawImage(bg, 0, 0);
    drawDynamicBack(gc);
    drawStationTops(gc, time);
    drawGardenDoors(gc);
    drawDecor(gc, time);
    const pots = readPots(now);
    for (let i = 0; i < POT_COUNT; i += 1) drawPotStation(gc, i, pots[i], time);
    // The Sun Ring hangs from the ceiling in front of the plants, so it is drawn after the pots.
    if ((state.upgrades.lamp || 0) > 0) roomSunRing(gc, layout.kind === 'wide' ? 55 : 37, 13, time);
    if (staticMode) drawStaticActors(pots);
    else { drawActors(time); drawFx(gc); }
    if (!staticMode && !reduced && !(state && state.calmMotion)) drawMotes(gc, time);
    drawPulses(gc, time);
    updateAria(now, pots, staticMode);
  }

    // ----- Public events -----

  function onHarvest(idx, strainId) {
    if (idx < 0 || idx >= POT_COUNT) return;
    dirty = true;
    lastHarvest = strainId || lastHarvest;
    const f = potFx[idx]; f.burstAt = simTime; f.boopAt = simTime - 0.18;
    if (!layout) return;
    const pot = layout.pots[idx];
    sparkleAt(pot[0], pot[1] - 8, '#ffe38a', 5, 6);
    pulses.tray = simTime;
    if (grower && grower.target === idx && !grower.path.length) { grower.timer = Math.min(grower.timer, 0.4); grower.workKind = 'water'; grower.fxAcc = 0.2; }
  }
  function onVipArrive(order) {
    if (!order || !order.id) return;
    vipArrivals.set(order.id, { at: simTime });
    dirty = true;
  }
  function onSpecialArrive(order) {
    if (!order || !order.id) return;
    const special = getSpecialGuest(order.specialId);
    const label = special ? (special.short || special.name) : (order.customer ? order.customer.name : 'Guest');
    specialArrivals.set(order.id, { at: simTime, label });
    dirty = true;
  }
  function onFulfill(order, strainId) {
    if (!order) return;
    dirty = true;
    vipArrivals.delete(order.id);
    specialArrivals.delete(order.id);
    pulses.counter = simTime;
    const strain = STRAINS[strainId] || STRAINS.lemon;
    const kind = order.kind === 'joint' ? 'joint' : 'bud';
    const reward = (order.reward || 0) + (order.tip || 0);
    let c = customers.find((x) => !x.remove && x.kind === 'order' && x.orderId === order.id && x.state !== 'leaving');
    if (!c) {
      if (customers.length >= 8) return;
      c = spawnCustomer('order', order, 0);
      c.state = 'waiting'; c.delay = 0; c.path = []; c.want = { strainId: order.strainId, qty: order.qty, kind, vip: Boolean(order.vipId) };
      const fi = freeSpot();
      const sp = layout.spots[fi >= 0 ? fi : 0];
      c.x = sp[0]; c.y = sp[1]; c.spot = -1;
    }
    // When the cashier is at the counter and free, he hands the order over the counter first.
    // While he is out packing parcels or busy with another handover, the order is filled straight away.
    const cashierReady = !reduced && cashier && state && (state.upgrades.cashier || 0) > 0
      && cashier.state === 'home' && !cashier.path.length && !cashier.parcel && !cashier.serve
      && !(state.deliver && state.deliver.cashier);
    if (cashierReady && c && c.state === 'waiting' && c.spot >= 0 && !c.handover) {
      cashier.serve = { start: simTime, kind, colors: strain.colors, put: false };
      stopIdle(cashier);
      c.handover = { at: simTime + SERVE_TAKE, strainId, reward, kind };
      return;
    }
    leaveWithJar(c, strainId, reward, kind);
    sparkleAt(layout.counter.x + Math.floor(layout.counter.w / 2), layout.counter.y + 6, strain.colors.budLight, 5, 7);
  }
  function onQuickSale(strainId, kind = 'bud') {
    dirty = true;
    pulses.counter = simTime;
    const cols = (STRAINS[strainId] || STRAINS.lemon).colors;
    let c = customers.find((x) => !x.remove && x.kind === 'browser' && x.state === 'browsing');
    if (!c) c = customers.find((x) => !x.remove && x.kind === 'browser' && x.state === 'entering');
    if (!c) {
      if (customers.length >= 8) {
        addFloat(layout.counter.x + Math.floor(layout.counter.w / 2), layout.counter.y - 6, '+', '#ffe07a');
        return;
      }
      c = spawnCustomer('browser', null, 0);
      const free = freeSpot();
      const sp = layout.spots[free >= 0 ? free : 0];
      c.x = sp[0] + 1; c.y = sp[1] + 2; c.state = 'waiting'; c.delay = 0; c.path = []; c.browseSpot = -1;
    }
    leaveWithJar(c, strainId, 0, kind);
    sparkleAt(layout.counter.x + Math.floor(layout.counter.w / 2), layout.counter.y + 5, cols.budLight, 4, 6);
  }
  function onTea(coins) {
    dirty = true;
    pulses.tea = simTime;
    if (!layout || reduced) return;
    if (!keeper || !state || (state.upgrades.keeper || 0) <= 0) return;
    teaQueue.push(coins || 0);
    if (keeper.state === 'home' && !keeper.path.length) startTeaServe();
  }
  function onRider(kind, data = {}) {
    dirty = true;
    if (!layout || reduced || !rider) return;
    const b = layout.bike;
    if (kind === 'depart') {
      if (rider.state === 'arriving') { rider.state = 'home'; rider.path = []; }
      if (rider.state !== 'home') return;
      rider.x = b.bike[0]; rider.y = b.bike[1];
      rider.path = b.out.map((p) => [p[0], p[1]]);
      rider.facing = 1; rider.state = 'leaving'; rider.moving = true;
      rider.parcels = Math.max(1, Math.min(RIDER_PARCEL_MAX, data.count || 1));
      sparkleAt(b.bike[0], b.bike[1] - 2, '#f3e3c3', 4, 5);
    } else if (kind === 'deliver') {
      const last = b.out[b.out.length - 1];
      rider.x = last[0]; rider.y = last[1];
      rider.path = b.out.slice(0, -1).reverse().map((p) => [p[0], p[1]]);
      rider.facing = -1; rider.state = 'arriving'; rider.moving = true; rider.parcels = 0;
      const c = b.crate;
      addFloat(c.x + 4, c.y - 13, `+${formatNumber(data.coins || 0)}`, '#ffe07a');
      sparkleAt(c.x + 4, c.y, '#ffe9b0', 4, 6);
    } else if (kind === 'returned') {
      rider.state = 'home'; rider.path = []; rider.moving = false; rider.parcels = 0;
      rider.x = b.home[0]; rider.y = b.home[1]; rider.facing = 1;
    }
  }
  function onPack(strainId) {
    dirty = true;
    if (!layout) return;
    pulses.pack = simTime;
    const c = layout.bike.crate;
    addFloat(c.x + 4, c.y - 12, 'Packed', '#fff0b8');
    const cols = (STRAINS[strainId] || STRAINS.lemon).colors;
    sparkleAt(c.x + 4, c.y - 2, cols.budLight, 4, 5);
  }
  function onCashierPack(order) {
    dirty = true;
    if (!layout || reduced || !cashier) return;
    if (!state || (state.upgrades.cashier || 0) <= 0) return;
    const route = layout.cashier.route;
    const home = layout.cashier.home;
    const cols = (STRAINS[order && order.strainId] || STRAINS.lemon).colors;
    cashier.serve = null;
    cashier.x = home[0]; cashier.y = home[1];
    cashier.parcel = { kind: order && order.kind === 'joint' ? 'joint' : 'bud', colors: cols };
    cashier.path = route.map((p) => [p[0], p[1]]);
    cashier.state = 'toRack'; cashier.moving = true; cashier.facing = 1; cashier.dropAt = null;
  }
  function onCashierPackDone(order) {
    dirty = true;
    if (!layout || reduced || !cashier) return;
    pulses.pack = simTime;
    const c = layout.bike.crate;
    const cols = (STRAINS[order && order.strainId] || STRAINS.lemon).colors;
    addFloat(c.x + 4, c.y - 12, 'Packed', '#fff0b8');
    sparkleAt(c.x + 4, c.y - 2, cols.budLight, 4, 5);
    if (!cashier.parcel) return;
    const route = layout.cashier.route;
    const end = route[route.length - 1];
    cashier.x = end[0]; cashier.y = end[1]; cashier.path = [];
    cashier.parcel = null; cashier.state = 'atRack'; cashier.moving = false;
    cashier.facing = 1; cashier.dropAt = simTime;
  }
  function onCashierPackCancel() {
    dirty = true;
    if (!layout || reduced || !cashier) return;
    if (cashier.state === 'home') return;
    const home = layout.cashier.home;
    const route = layout.cashier.route;
    const back = route.slice(0, -1).reverse().map((p) => [p[0], p[1]]);
    back.push([home[0], home[1]]);
    cashier.serve = null; cashier.parcel = null; cashier.state = 'toHome'; cashier.path = back;
  }
  function onReset() {
    if (!layout) return;
    resetSim();
    lastHarvest = null;
    if (reduced) drawFrame(true);
  }

  // ----- Input -----

  function potAtPoint(ev) {
    if (!wrap || !layout) return -1;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return -1;
    const wx = ((ev.clientX - rect.left) / rect.width) * layout.W;
    const wy = ((ev.clientY - rect.top) / rect.height) * layout.H;
    let best = -1; let bestD = layout.hitR;
    for (let i = 0; i < POT_COUNT; i += 1) {
      const [px, py] = layout.pots[i];
      const d = Math.hypot(wx - px, (wy - (py - 5)) * 0.85);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }
  // Workers, pets, and fixtures you can tap for their card.
  function tapTargets() {
    if (!state) return [];
    const out = [];
    if (grower) out.push({ x: grower.x, y: grower.y - 7, r: 9, key: 'grower' });
    if ((state.upgrades.cashier || 0) > 0 && cashier) out.push({ x: cashier.x, y: cashier.y - 7, r: 10, key: 'cashier' });
    if ((state.upgrades.keeper || 0) > 0) out.push({ x: layout.tea.worker[0], y: layout.tea.worker[1] - 7, r: 10, key: 'keeper' });
    if ((state.upgrades.rider || 0) > 0 && rider) out.push({ x: rider.x, y: rider.y - 7, r: 10, key: 'rider' });
    for (const id of PET_UPGRADES) {
      if ((state.upgrades[id] || 0) > 0 && pets[id]) out.push({ x: pets[id].x, y: pets[id].y - 5, r: 10, key: id });
    }
    // The counter, kettle corner, and bike stay tappable even before a helper is hired there.
    out.push({ x: layout.counter.staff[0], y: layout.counter.staff[1] - 6, r: 8, key: 'cashier' });
    out.push({ x: layout.tea.x + layout.tea.w / 2, y: layout.tea.y + 5, r: 8, key: 'keeper' });
    out.push({ x: layout.bike.bike[0], y: layout.bike.bike[1] - 6, r: 8, key: 'rider' });
    return out;
  }
  function onCanvasClick(ev) {
    if (!state) return;
    const point = roomPointFromEvent(ev, canvas, layout);
    const tap = point ? nearestTapTarget(point, tapTargets(), tapMinRadius(canvas, layout)) : null;
    const idx = potAtPoint(ev);
    if (tap) {
      // A tap on a pot, or closer to the pot than to the helper beside it, still works the pot.
      const pc = idx >= 0 ? layout.pots[idx] : null;
      const potCloser = Boolean(pc && point && Math.hypot(point.x - pc[0], point.y - pc[1]) <= Math.hypot(point.x - tap.x, point.y - tap.y));
      if (!potCloser) {
        ev.stopPropagation();
        closePotMenu(false);
        if (tap.key && PET_UPGRADES.includes(tap.key)) {
          tapPet(tap.key);
          return;
        }
        openTapTarget(tap);
        return;
      }
    }
    if (idx < 0) return;
    ev.stopPropagation();
    closePotMenu(false);
    if (idx >= state.unlockedPots) {
      activeTab = 'upgrades';
      playSound('select');
      renderTabs();
      els.sideBody.scrollTop = 0;
      renderSide();
      showToast('Cozy Pots are waiting for you in Upgrades.', { iconName: 'pot' });
      return;
    }
    const now = Date.now();
    if (isPlotRipe(state, state.plots[idx], now)) {
      harvestOne(idx, ev, canvas);
    } else {
      potFx[idx].boopAt = simTime;
      playSound('select');
      sparkleAt(layout.pots[idx][0], layout.pots[idx][1] - 8, '#bfe9f2', 2, 4);
      dirty = true;
    }
  }
  function onCanvasMove(ev) {
    const point = roomPointFromEvent(ev, canvas, layout);
    const tap = point ? nearestTapTarget(point, tapTargets(), tapMinRadius(canvas, layout)) : null;
    const idx = potAtPoint(ev);
    canvas.style.cursor = tap || idx >= 0 ? 'pointer' : 'default';
  }

  // ----- Frame loop -----

  function update(dt) {
    syncOrders();
    updateGrower(dt);
    updateBT(dt);
    updateKeeper(dt);
    updateRider(dt);
    updateCashier(dt);
    updateFetcher(dt);
    updateRunnerFetch(dt);
    updatePets(dt);
    updateCustomers(dt);
    updateBrowsers(dt);
    for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.grav || 0) * dt; p.life -= dt; }
    if (particles.some((p) => p.life <= 0)) particles = particles.filter((p) => p.life > 0);
    for (const f of floats) { f.y -= 9 * dt; f.life -= dt; }
    if (floats.some((f) => f.life <= 0)) floats = floats.filter((f) => f.life > 0);
    for (const h of hearts) { h.y -= 7 * dt; h.life -= dt; }
    if (hearts.some((h) => h.life <= 0)) hearts = hearts.filter((h) => h.life > 0);
  }
  function frame(ts) {
    if (!running) return;
    rafId = requestAnimationFrame(frame);
    if (!g || !bg) return;
    if (document.visibilityState === 'hidden') { lastTs = ts; return; }
    if (!lastTs) lastTs = ts;
    let dt = (ts - lastTs) / 1000;
    lastTs = ts;
    if (dt < 0) dt = 0;
    if (dt > 0.12) dt = 0.12;
    if (reduced) {
      if (dirty) { dirty = false; drawFrame(true); }
      return;
    }
    acc += dt;
    if (ts - lastDrawAt < 30) return;
    lastDrawAt = ts;
    const step = Math.min(0.1, acc);
    acc = 0;
    simTime += step;
    update(step);
    drawFrame(false);
  }
  function onReduceChange() {
    reduced = !!(reduceMq && reduceMq.matches);
    acc = 0; lastDrawAt = 0; lastTs = 0; dirty = true;
    if (reduced) { lastAriaAt = 0; drawFrame(true); }
  }
  function mount(node) {
    wrap = node;
    if (canvas.parentNode !== wrap) wrap.appendChild(canvas);
    if (!reduceMq && window.matchMedia) {
      reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
      reduced = reduceMq.matches;
      if (reduceMq.addEventListener) reduceMq.addEventListener('change', onReduceChange);
    }
    if (window.ResizeObserver) {
      if (resizeObs) resizeObs.disconnect();
      resizeObs = new ResizeObserver(onResize);
      resizeObs.observe(wrap);
    }
    // A scene can mount more than once (title screen, then the shop), so keep one set of pointer listeners.
    canvas.removeEventListener('click', onCanvasClick);
    canvas.removeEventListener('pointermove', onCanvasMove);
    canvas.addEventListener('click', onCanvasClick);
    canvas.addEventListener('pointermove', onCanvasMove);
    onResize();
    if (!running) { running = true; lastTs = 0; rafId = requestAnimationFrame(frame); }
  }
  function refresh() {
    onResize();
    if (bg && layout && bgSignName !== signName()) {
      bg = buildRoomBackground(layout, signName());
      bgSignName = signName();
    }
    dirty = true;
  }
  function sync(now) {
    if (reduced && now - lastStatic > 1500) { lastStatic = now; dirty = true; }
  }
  // Stop the extra title-only room when the start screen closes, so it does not keep drawing.
  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    if (resizeObs) { resizeObs.disconnect(); resizeObs = null; }
    wrap = null;
  }

  return { mount, stop, onHarvest, onFulfill, onVipArrive, onSpecialArrive, onQuickSale, onTea, onRider, onPack, onCashierPack, onCashierPackDone, onCashierPackCancel, onPetTip, onPetSleep, hasGuest, onReset, refresh, sync };
}

const room = createRoom();
// A second grow room fills the sixth tile of the start screen.
const titleRoomTwo = createRoom();

// ---------------------------------------------------------------------------
// Garden kitchen yard (second pixel canvas below the shop, joined by a path)
// ---------------------------------------------------------------------------

const KITCHEN_WIDE = {
  kind: 'wide', W: 280, H: 62, fenceY: 57,
  gate: { x0: 186, x1: 204, spot: [195, 16] },
  aisleY: 42,
  spots: { prep: [69, 42], oven: [108, 42], stove: [141, 42], pack: [172, 42], gate: [195, 16] },
  stations: {
    prep: { x: 52, y: 26, w: 34, h: 12 },
    oven: { x: 96, y: 14, w: 24, h: 24 },
    stove: { x: 128, y: 22, w: 26, h: 16 },
    pack: { x: 160, y: 28, w: 24, h: 10 },
  },
  crate: { x: 214, y: 48, w: 18, h: 8 },
  courier: { home: [240, 52], cart: [254, 53], out: [[264, 52], [286, 52]] },
  sign: { x: 36, y: 48, w: 31, h: 8 },
  tree: { x: 18, y: 19 },
  petBed: [262, 22],
};

const KITCHEN_COMPACT = {
  kind: 'compact', W: 176, H: 78, fenceY: 72,
  gate: { x0: 4, x1: 22, spot: [13, 16] },
  aisleY: 56,
  spots: { prep: [49, 56], oven: [78, 56], stove: [104, 56], pack: [131, 56], gate: [13, 16] },
  stations: {
    prep: { x: 36, y: 40, w: 26, h: 12 },
    oven: { x: 68, y: 28, w: 20, h: 24 },
    stove: { x: 94, y: 36, w: 20, h: 16 },
    pack: { x: 120, y: 42, w: 22, h: 10 },
  },
  crate: { x: 144, y: 42, w: 14, h: 8 },
  courier: { home: [148, 64], cart: [162, 66], out: [[170, 66], [188, 64]] },
  sign: { x: 28, y: 20, w: 31, h: 8 },
  tree: { x: 161, y: 16 },
  petBed: [100, 18],
};

// Waypoints for a kitchen worker walking between spots, along the stone aisle.
function kitchenRoute(L, from, to) {
  const g = L.gate.spot; const a = L.aisleY;
  const near = (p, q) => Math.abs(p[0] - q[0]) < 0.01 && Math.abs(p[1] - q[1]) < 0.01;
      if (near(from, to)) return [to];
    if (near(from, g)) return [from, [g[0], a], [to[0], a], to];
    if (near(to, g)) return [from, [from[0], a], [g[0], a], to];
    return [from, [from[0], a], [to[0], a], to];
}

function kitchenTree(gc, x, y, fenceY) {
  roomPx(gc, x - 2, y + 8, 4, fenceY - y - 8, '#8a5a3a');
  roomPx(gc, x - 1, y + 10, 1, fenceY - y - 12, '#a67248');
  roomDisc(gc, x, y, 13, '#6f9c5e');
  roomDisc(gc, x - 4, y - 4, 8, '#7fae6b');
  roomDisc(gc, x + 5, y + 1, 7, '#7fae6b');
  roomPx(gc, x - 6, y - 8, 3, 2, '#9cc786');
  roomPx(gc, x + 2, y - 3, 2, 1, '#9cc786');
  roomPx(gc, x - 8, y + 3, 2, 2, '#5f8a52');
}

function kitchenSign(gc, s) {
  roomPx(gc, s.x + 3, s.y + s.h, 2, 6, '#6b5a3f');
  roomPx(gc, s.x + s.w - 5, s.y + s.h, 2, 6, '#6b5a3f');
  roomRound(gc, s.x - 1, s.y - 1, s.w + 2, s.h + 2, '#6d4529', 2);
  roomPx(gc, s.x, s.y, s.w, s.h, '#f2e0bd');
  roomPx(gc, s.x + 2, s.y, s.w - 4, 1, '#fbf0d8');
  const tw = roomTextWidth('KITCHEN');
  roomText(gc, 'KITCHEN', s.x + Math.floor((s.w - tw) / 2), s.y + Math.floor((s.h - 5) / 2), '#7a5638');
}

// A little covered food cart. gy is the ground line under the wheels.
function roomCart(gc, cx, gy, facing = 1, boxes = 0, moving = false, spin = 0) {
  const dir = facing >= 0 ? 1 : -1;
  const fx = Math.round(cx); const gy0 = Math.round(gy);
  const wy = gy0 - 2;
  const rect = (dx, dy, w, h, color) => {
    const x = dir > 0 ? fx + dx : fx - dx - w + 1;
    roomPx(gc, x, gy0 + dy, w, h, color);
  };
  for (const dx of [-6, 5]) {
    const wx = fx + dx * dir;
    roomDisc(gc, wx, wy, 3, '#3c464c');
    roomDisc(gc, wx, wy, 2, '#e3d5b8');
    roomDisc(gc, wx, wy, 1, '#5b6870');
    if (moving) roomPx(gc, wx + Math.round(Math.cos(spin) * 2), wy + Math.round(Math.sin(spin) * 2), 1, 1, '#eef3f5');
  }
  // Cargo box with a striped awning.
  rect(-8, -10, 8, 8, '#e9d3ad');
  rect(-8, -10, 8, 1, '#fbf0d8');
  rect(-8, -3, 8, 1, '#c9ab7d');
  rect(-8, -12, 8, 2, '#c96a52');
  rect(-6, -12, 1, 2, '#f6e3c4');
  rect(-3, -12, 1, 2, '#f6e3c4');
  rect(-1, -10, 1, 8, '#c9ab7d');
  // Handlebar and seat.
  rect(3, -9, 2, 6, '#43697a');
  rect(3, -10, 4, 1, '#43697a');
  rect(0, -7, 4, 1, '#5a3a28');
  const n = Math.max(0, Math.min(3, boxes | 0));
  for (let i = 0; i < n; i += 1) {
    const bx = -8 + (i % 2) * 3; const by = -14 - Math.floor(i / 2) * 3;
    rect(bx, by, 4, 3, i % 2 ? '#d6a15f' : '#e3b172');
    rect(bx, by, 4, 1, '#f1c893');
  }
}

function createKitchenScene() {
  const canvas = document.createElement('canvas');
  canvas.className = 'room-canvas kitchen-canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Garden kitchen');
  let wrap = null; let g = null; let layout = KITCHEN_WIDE; let bg = null;
  let running = false; let rafId = 0; let lastTs = 0; let lastDrawAt = 0; let acc = 0; let simTime = 0;
  let reduced = false; let dirty = true; let resizeObs = null; let reduceMq = null; let lastStatic = 0; let lastAriaAt = 0; let lastAria = '';
  let workers = {}; let courier = null; let pet = null; let particles = []; let floats = []; let hearts = [];
  const pulses = { pack: -10, crate: -10, oven: -10, stove: -10 };

  // Cozy kitchen decor: herb planters, fairy lights, and a picnic bench.
  function drawKitchenDecor(gc, time) {
    const lvl = state ? (state.upgrades.kitchenDecor || 0) : 0;
    if (lvl <= 0) return;
    const L = layout;
    const planters = L.kind === 'wide' ? [[L.gate.x0 - 34, 8], [L.gate.x1 + 8, 8], [124, 50]] : [[26, 9], [152, 32]];
          for (const [px, py] of planters) {
      roomPx(gc, px - 1, py + 3, 15, 2, 'rgba(60,40,20,0.16)');
      roomPx(gc, px, py, 13, 4, '#b98052');
      roomPx(gc, px, py, 13, 1, '#d6a06d');
      roomPx(gc, px + 1, py + 4, 11, 1, '#8f5e39');
      for (let k = 0; k < 5; k += 1) {
        const h = 2 + ((k * 5 + px) % 3);
        const sx = px + 1 + k * 2 + (k % 2);
        roomPx(gc, sx, py - h, 1, h, k % 2 ? '#6f9c5e' : '#8fbf7a');
        roomPx(gc, sx, py - h - 1, 1, 1, k % 3 === 0 ? '#f6e2a4' : '#9cc786');
      }
      // Trailing herbs over the planter edge.
      roomPx(gc, px, py + 4, 1, 2, '#7fae6b');
      roomPx(gc, px + 12, py + 4, 1, 2, '#8fbf7a');
      // A little mushroom patch beside each planter.
      const mx = px + 15; const my = py + 4;
      roomPx(gc, mx + 1, my, 1, 2, '#fff4dc');
      roomPx(gc, mx, my - 1, 3, 1, '#e06a5a');
      roomPx(gc, mx + 1, my - 2, 1, 1, '#f08a78');
      roomPx(gc, mx + 5, my, 1, 1, '#fff4dc');
      roomPx(gc, mx + 4, my - 1, 3, 1, '#d96b5a');
    }
    if (lvl >= 2) {
      const spans = [[6, L.gate.x0 - 4], [L.gate.x1 + 4, L.W - 6]];
      const paper = ['#fff3d0', '#ffd8b0', '#ffe08a'];
      spans.forEach(([a, b], si) => {
        // The string runs high on the top wall band, with lanterns hanging just below it.
        for (let x = a; x < b; x += 1) roomPx(gc, x, 2 + Math.round(Math.sin((x - a) * 0.42) * 1.1), 1, 1, '#6b5a3f');
        for (let x = a + 3, k = 0; x < b - 2; x += 10, k += 1) {
          if ((x < 44 || x > 62) && L.kind === 'compact') continue;
          const yy = 3 + Math.round(Math.sin((x - a) * 0.42) * 1.1);
          const cx = x + 1;
          const on = Math.sin((time || 0) * 2.2 + k * 1.3 + si) > -0.4;
          const col = on ? paper[k % 3] : '#d9b884';
          // A hanging paper star lantern: diamond body, top point, and a tiny tassel.
          roomPx(gc, cx, yy, 1, 1, '#6b5a3f');
          roomPx(gc, cx, yy + 2, 3, 1, col);
          roomPx(gc, cx - 1, yy + 3, 5, 1, col);
          roomPx(gc, cx, yy + 4, 3, 1, col);
          roomPx(gc, cx, yy + 3, 1, 1, '#fffaf0');
          roomPx(gc, cx, yy + 5, 1, 1, '#c97a58');
        }
      });
    }
    if (lvl >= 3) {
      // A low table with tea and floor cushions.
      const b = L.kind === 'wide' ? { x: 214, y: 18, w: 26 } : { x: 122, y: 13, w: 20 };
      const tw = b.w - 8; const tx = b.x + 4;
      roomPx(gc, tx + 1, b.y + 9, tw, 2, 'rgba(60,40,20,0.16)');
      roomPx(gc, tx + 1, b.y + 6, 2, 3, '#8a5a36'); roomPx(gc, tx + tw - 3, b.y + 6, 2, 3, '#8a5a36');
      roomRound(gc, tx, b.y + 3, tw, 4, '#c99764', 1);
      roomPx(gc, tx, b.y + 3, tw, 1, '#e0b17c'); roomPx(gc, tx, b.y + 6, tw, 1, '#9c6b40');
      // A little tea tray on top.
      roomPx(gc, tx + 3, b.y + 3, 4, 2, '#f0d2a4');
      roomPx(gc, tx + 4, b.y + 2, 2, 1, '#fff4dc');
      // Floor cushions around the low table.
      const rx0 = L.kind === 'wide' ? 4 : 3;
      const cush = [['#d9856a', tx - rx0 * 2 - 2, b.y + 8], ['#9ab79a', tx + tw + 1, b.y + 8], ['#e3b567', tx + Math.floor(tw / 2) - rx0, b.y + 11]];
      for (const [col, cx0, cy0] of cush) {
        roomPx(gc, cx0 + 1, cy0 + 3, rx0 * 2, 1, 'rgba(60,40,20,0.15)');
        roomRound(gc, cx0, cy0, rx0 * 2 + 1, 3, col, 1);
        roomPx(gc, cx0 + 1, cy0, rx0 * 2 - 1, 1, '#fff4dc');
      }
    }
  }
  function kitchenBedSpot() {
    return Array.isArray(layout.petBed) ? layout.petBed : petSpots()[0];
  }
  function kitchenPetAtBed() {
    if (!pet) return false;
    const bed = kitchenBedSpot();
    return Math.hypot(pet.x - bed[0], pet.y - (bed[1] + 2)) < 1.2;
  }
  function drawKitchenPet(gc, time) {
    if (!state || (state.upgrades.kitchenPet || 0) <= 0 || !pet) return;
    const sleeping = Boolean(pet.resting && !pet.moving && kitchenPetAtBed());
    drawMuffin(gc, pet.x, pet.y, pet.facing, pet.phase, pet.moving, pet.happy, time, sleeping);
    if (pet.happy && Math.sin(time * 2.6) > 0.1) drawHeart(gc, Math.round(pet.x), Math.round(pet.y) - 16);
  }
  function tapKitchenPet() {
    if (!pet) return;
    hearts.push({ x: pet.x, y: pet.y - 14, life: 1.2, max: 1.2 });
    playPetSound('kitchenPet');
    dirty = true;
  }

  function petSpots() {
    return layout.kind === 'wide'
      ? [[82, 50], [104, 52], [172, 52], [195, 52]]
      : [[24, 62], [76, 66], [106, 68], [131, 60]];
  }
  function makeKitchenPet() {
    const spots = petSpots();
    return { x: spots[0][0], y: spots[0][1], facing: 1, phase: 0.6, moving: false, happy: false, target: 1, wait: 2.6,
      resting: false, restUntil: 0, nextRestAt: 9 + Math.random() * 8 };
  }
  // Muffin pads around the kitchen yard, then walks to her bed for a short nap now and then.
  // Her speed buff stays in effect the whole time, even while she rests.
  function updateKitchenPet(dt) {
    if (!pet) return;
    pet.phase += dt;
    if (!state || (state.upgrades.kitchenPet || 0) <= 0) { pet.resting = false; return; }
    const bed = kitchenBedSpot();
    const bedSpot = [bed[0], bed[1] + 2];
    if (pet.resting) {
      pet.happy = false;
      if (simTime >= pet.restUntil) {
        pet.resting = false;
        pet.nextRestAt = simTime + 16 + Math.random() * 14;
        pet.wait = 1.4 + Math.random() * 1.6;
        pet.target = 1 + Math.floor(Math.random() * Math.max(1, petSpots().length - 1));
        return;
      }
      const dx = bedSpot[0] - pet.x; const dy = bedSpot[1] - pet.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.6) {
        const stepLen = Math.min(dist, 13 * dt);
        pet.x += (dx / dist) * stepLen; pet.y += (dy / dist) * stepLen;
        if (Math.abs(dx) > 0.2) pet.facing = dx > 0 ? 1 : -1;
        pet.moving = true;
      } else {
        pet.x = bedSpot[0]; pet.y = bedSpot[1]; pet.facing = 1; pet.moving = false;
      }
      return;
    }
    if (pet.wait > 0) {
      pet.wait -= dt; pet.moving = false;
      if (simTime >= pet.nextRestAt) { pet.resting = true; pet.restUntil = simTime + 7 + Math.random() * 5; }
      return;
    }
    const spots = petSpots();
    const dest = spots[pet.target % spots.length];
    const dx = dest[0] - pet.x; const dy = dest[1] - pet.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.8) {
      pet.x = dest[0]; pet.y = dest[1]; pet.moving = false;
      pet.wait = 2.4 + Math.random() * 2.6;
      pet.target = (pet.target + 1 + Math.floor(Math.random() * (spots.length - 1))) % spots.length;
      pet.happy = Math.random() < 0.4;
      if (simTime >= pet.nextRestAt) { pet.resting = true; pet.restUntil = simTime + 7 + Math.random() * 5; }
      return;
    }
    const speed = 9;
    pet.x += (dx / dist) * speed * dt; pet.y += (dy / dist) * speed * dt;
    if (Math.abs(dx) > 0.2) pet.facing = dx > 0 ? 1 : -1;
    pet.moving = true; pet.happy = false;
  }
  function makeWorker(id) {
    const spot = id === 'chef' ? layout.spots.prep : layout.gate.spot;
    return { id, x: spot[0], y: spot[1], phase: id === 'chef' ? 0.4 : 1.1, facing: id === 'chef' ? 1 : -1, moving: false, key: '', prevJobId: null, lastStepName: '', from: null, hidden: false, carry: false, carryColors: null, working: false, progress: 0, idle: makeIdle([id === 'chef' ? 'joint' : 'book']) };
  }
  function makeCourier() {
    const c = layout.courier;
    return { x: c.home[0], y: c.home[1], phase: 0.3, facing: 1, moving: false, state: 'home', boxes: 0, path: [], idle: makeIdle(['phone']) };
  }
  function resetSim() {
    workers = { chef: makeWorker('chef'), sous: makeWorker('sous') };
    courier = makeCourier();
    pet = makeKitchenPet();
    particles = []; floats = []; hearts = [];
    pulses.pack = -10; pulses.crate = -10; pulses.oven = -10; pulses.stove = -10;
    dirty = true;
  }
  function applyLayout(kind) {
    layout = kind === 'wide' ? KITCHEN_WIDE : KITCHEN_COMPACT;
    canvas.width = layout.W; canvas.height = layout.H;
    g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    bg = buildKitchenBg(layout);
    resetSim();
  }
  function onResize() {
    if (!wrap) return;
    const w = wrap.clientWidth;
    if (!w) return;
    const forced = wrap.dataset.layout;
    const kind = forced === 'wide' || forced === 'compact' ? forced : (w >= 470 ? 'wide' : 'compact');
    if (!bg || kind !== layout.kind) applyLayout(kind);
    dirty = true;
    if (reduced) drawFrame(true);
  }

  function buildKitchenBg(L) {
    const c = document.createElement('canvas'); c.width = L.W; c.height = L.H;
    const gc = c.getContext('2d');
    // Lawn with soft mown stripes.
    roomPx(gc, 0, 0, L.W, L.H, '#a9c98a');
    for (let y = 0; y < L.fenceY; y += 8) roomPx(gc, 0, y, L.W, 4, '#b3d193');
    for (let i = 0; i < 26; i += 1) roomPx(gc, (i * 37 + 11) % L.W, (i * 23 + 7) % L.fenceY, 1, 1, '#c4dca2');
    // Top garden wall with a gate that leads up to the shop door.
    const gx0 = L.gate.x0; const gx1 = L.gate.x1;
    roomPx(gc, 0, 0, gx0, 6, '#8fbf7a');
    roomPx(gc, gx1, 0, L.W - gx1, 6, '#8fbf7a');
    roomPx(gc, 0, 0, gx0, 2, '#a9d193');
    roomPx(gc, gx1, 0, L.W - gx1, 2, '#a9d193');
    roomPx(gc, 0, 5, gx0, 1, '#6f9c5e');
    roomPx(gc, gx1, 5, L.W - gx1, 1, '#6f9c5e');
    for (let x = 6; x < gx0 - 4; x += 14) { roomDisc(gc, x, 3, 3, '#7fae6b'); roomPx(gc, x - 1, 1, 2, 1, '#9cc786'); }
    for (let x = gx1 + 8; x < L.W - 4; x += 14) { roomDisc(gc, x, 3, 3, '#7fae6b'); roomPx(gc, x - 1, 1, 2, 1, '#9cc786'); }
    roomPx(gc, gx0 - 2, 0, 2, 8, '#6b5a3f');
    roomPx(gc, gx1, 0, 2, 8, '#6b5a3f');
    // Stepping stones from the gate down to the aisle, then along the stations.
    const a = L.aisleY; const mid = Math.round((gx0 + gx1) / 2);
    for (let y = 10; y < a - 4; y += 8) roomRound(gc, mid - 3, y, 7, 5, '#e6d9bd', 2);
    roomRound(gc, mid - 3, a - 3, 7, 5, '#dccdaf', 2);
    for (let x = L.spots.prep[0] - 4; x < mid - 6; x += 10) roomRound(gc, x, a - 2, 7, 5, x % 20 === 0 ? '#dccdaf' : '#e6d9bd', 2);
    // Little flowers in the grass.
    for (const [fx2, fy2, col] of [[L.W - 14, 10, '#f6e2a4'], [L.W - 26, 20, '#f3c4c4'], [8, L.fenceY - 10, '#f6e2a4']]) {
      if (fx2 > 4 && fy2 < L.H - 4) { roomPx(gc, fx2, fy2, 1, 2, '#6f9c5e'); roomPx(gc, fx2 - 1, fy2 - 1, 3, 1, col); roomPx(gc, fx2, fy2 - 2, 1, 3, col); }
    }
    // Bottom fence.
    roomPx(gc, 0, L.fenceY, L.W, L.H - L.fenceY, '#c99a63');
    roomPx(gc, 0, L.fenceY, L.W, 1, '#e0b47d');
    roomPx(gc, 0, L.fenceY + 3, L.W, 1, '#a97c4c');
    roomPx(gc, 0, L.H - 2, L.W, 2, '#8f6338');
    for (let x = 4; x < L.W; x += 16) { roomPx(gc, x, L.fenceY - 2, 3, L.H - L.fenceY + 2, '#b98a55'); roomPx(gc, x, L.fenceY - 2, 3, 1, '#d8aa76'); }
    if (L.tree) kitchenTree(gc, L.tree.x, L.tree.y, L.fenceY);
    if (L.sign) kitchenSign(gc, L.sign);
    return c;
  }

  function addFloat(x, y, text, color) { if (floats.length < 10) floats.push({ x: Math.round(x), y: Math.round(y), text: String(text), color, life: 1.5, max: 1.5 }); }
  function sparkleAt(x, y, color, count, spread) {
    for (let i = 0; i < count; i += 1) {
      if (particles.length >= 60) return;
      particles.push({ x: x + (Math.random() - 0.5) * spread * 2, y: y + (Math.random() - 0.5) * spread, vx: (Math.random() - 0.5) * 10, vy: -8 - Math.random() * 10, grav: 14, life: 0.55 + Math.random() * 0.35, max: 0.9, color });
    }
  }

  function jobsStep(job) {
    if (!job || !Array.isArray(job.steps) || job.step < 0 || job.step >= job.steps.length) return null;
    return job.steps[job.step];
  }

  // Match each kitchen worker to the chef's current job step so their walking and work follow the rules.
  function syncWorkers(now) {
    const job = state && state.kitchen ? state.kitchen.job : null;
    const step = jobsStep(job);
    for (const id of ['chef', 'sous']) {
      const a = workers[id]; if (!a) continue;
      const hired = id === 'chef' ? (state?.upgrades.chef || 0) > 0 : (state?.upgrades.sousChef || 0) > 0;
      if (!hired) { a.hidden = true; a.working = false; a.moving = false; continue; }
      const cur = step && step.by === id ? step : null;
      const curIdx = cur ? job.step : -1;
      const key = cur ? `${job.id}:${curIdx}` : '';
      if (key !== a.key) {
        const oldName = a.lastStepName;
        if (a.prevJobId && job && a.prevJobId === job.id) {
          if (oldName === 'fetch') {
            a.carry = true;
            a.carryColors = (STRAINS[job.strainId] || STRAINS.lemon).colors;
          } else if (oldName === 'prep') {
            a.carry = false; a.carryColors = null;
          }
        }
        a.key = key;
        a.from = [a.x, a.y];
        a.prevJobId = job ? job.id : null;
        a.lastStepName = cur ? cur.name : '';
        a.moving = false; a.working = false;
        if (!cur) a.hidden = false;
      }
      if (!cur) { a.moving = false; a.working = false; if (a.id === 'sous') a.hidden = false; continue; }
      stopIdle(a);
      const target = cur.name === 'fetch' ? layout.gate.spot : layout.spots[cur.name];
      if (!target) continue;
      const total = Math.max(1, cur.endsAt - cur.startAt);
      const moveMs = Math.max(1, cur.moveMs || 0);
      const elapsed = now - cur.startAt;
      if (elapsed < moveMs) {
        const f = clamp(elapsed / moveMs, 0, 1);
        const route = kitchenRoute(layout, a.from || [a.x, a.y], target);
        const pos = pointAlong(route, f);
        if (Math.abs(pos[0] - a.x) > 0.05) a.facing = pos[0] >= a.x ? 1 : -1;
        a.x = pos[0]; a.y = pos[1]; a.moving = true; a.working = false; a.hidden = false;
      } else {
        a.x = target[0]; a.y = target[1]; a.moving = false;
        if (cur.name === 'fetch') { a.hidden = true; a.working = false; }
        else {
          a.hidden = false; a.working = true;
          a.progress = clamp((elapsed - moveMs) / Math.max(1, total - moveMs), 0, 1);
          const st = layout.stations[cur.name];
          if (st) a.facing = st.x + st.w / 2 >= a.x ? 1 : -1;
        }
      }
    }
  }
  function stepCourier(dt) {
    const c = courier; const w = layout.courier;
    c.phase += dt;
    const hired = Boolean(state && (state.upgrades.foodRider || 0) > 0);
    stepIdle(c, dt, hired && c.state === 'home' && !c.path.length);
    if (!c.path.length) return;
    let remaining = 50 * dt;
    while (remaining > 0 && c.path.length) {
      const p = c.path[0];
      const dx = p[0] - c.x; const dy = p[1] - c.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= remaining + 0.001) { c.x = p[0]; c.y = p[1]; c.path.shift(); remaining -= dist; }
      else { c.x += (dx / dist) * remaining; c.y += (dy / dist) * remaining; remaining = 0; }
      if (Math.abs(dx) > 0.3 && dist > 0) c.facing = dx > 0 ? 1 : -1;
    }
    c.moving = c.path.length > 0;
    if (!c.path.length) {
      if (c.state === 'leaving') { c.state = 'away'; c.moving = false; c.boxes = 0; }
      else if (c.state === 'arriving') { c.state = 'home'; c.moving = false; c.boxes = 0; c.facing = 1; c.x = w.home[0]; c.y = w.home[1]; }
    }
  }

  function onEvent(ev) {
    dirty = true;
    if (!ev || !layout) return;
    const w = layout.courier;
    if (ev.type === 'start') {
      sparkleAt(layout.gate.spot[0], layout.gate.spot[1] + 2, '#fff2b8', 3, 4);
    } else if (ev.type === 'packed') {
      pulses.pack = simTime; pulses.crate = simTime;
      const st = layout.stations.pack;
      addFloat(st.x + Math.floor(st.w / 2), st.y - 8, 'Boxed', '#fff0b8');
      sparkleAt(st.x + Math.floor(st.w / 2), st.y + 2, '#ffe9b0', 4, 5);
      sparkleAt(layout.crate.x + Math.floor(layout.crate.w / 2), layout.crate.y - 2, '#ffe9b0', 3, 5);
    } else if (ev.type === 'foodDeparted') {
      if (courier.state === 'arriving') { courier.state = 'home'; courier.path = []; }
      if (courier.state !== 'home') return;
      courier.x = w.cart[0]; courier.y = w.cart[1];
      courier.path = w.out.map((p) => [p[0], p[1]]);
      courier.facing = 1; courier.state = 'leaving'; courier.moving = true;
      courier.boxes = Math.max(1, Math.min(3, ev.count || 1));
      sparkleAt(w.cart[0], w.cart[1] - 2, '#f3e3c3', 4, 5);
    } else if (ev.type === 'foodDelivered') {
      const last = w.out[w.out.length - 1];
      courier.x = last[0]; courier.y = last[1];
      courier.path = [[w.cart[0], w.cart[1]], [w.home[0], w.home[1]]];
      courier.facing = -1; courier.state = 'arriving'; courier.moving = true; courier.boxes = 0;
      const cr = layout.crate;
      addFloat(cr.x + Math.floor(cr.w / 2), cr.y - 14, `+${formatNumber(ev.coins || 0)}`, '#ffe07a');
      sparkleAt(cr.x + Math.floor(cr.w / 2), cr.y, '#ffe9b0', 4, 6);
    } else if (ev.type === 'foodReturned') {
      courier.state = 'home'; courier.path = []; courier.moving = false; courier.boxes = 0;
      courier.x = w.home[0]; courier.y = w.home[1]; courier.facing = 1;
    }
  }
  function onReset() {
    if (!layout) return;
    resetSim();
    if (reduced) drawFrame(true);
  }

  // ----- Drawing -----

  function drawStations(gc, time) {
    const st = layout.stations;
    const step = jobsStep(state && state.kitchen ? state.kitchen.job : null);
    const stepName = step ? step.name : '';
    const pulse = (key) => { const dt2 = simTime - pulses[key]; return dt2 >= 0 && dt2 < 0.5 ? 1 : 0; };

    // Prep counter: cutting board and bowl.
    {
      const s = st.prep;
      roomPx(gc, s.x + 2, s.y + s.h - 1, s.w, 2, 'rgba(60,40,20,0.18)');
      roomRound(gc, s.x - 1, s.y - 1, s.w + 2, s.h + 2, '#6d4529', 2);
      roomPx(gc, s.x, s.y, s.w, s.h, '#e9d3ad');
      roomPx(gc, s.x, s.y, s.w, 1, '#fbf0d8');
      roomPx(gc, s.x, s.y + s.h - 1, s.w, 1, '#c9ab7d');
      roomRound(gc, s.x + 3, s.y + 3, 11, 6, '#c99764', 1);
      roomPx(gc, s.x + 4, s.y + 4, 9, 1, '#e0b17c');
      roomPx(gc, s.x + s.w - 11, s.y + 4, 7, 4, '#f2e6cf');
      roomPx(gc, s.x + s.w - 10, s.y + 3, 5, 1, '#d8c6a6');
      if (stepName === 'prep' && step && step.by) {
        const busy = step.by === 'sous' ? (state?.upgrades.sousChef || 0) > 0 : true;
        if (busy) { roomPx(gc, s.x + 6, s.y + 2, 3, 2, '#c96a52'); roomPx(gc, s.x + 7, s.y + 1, 1, 1, '#e38f72'); }
      }
    }
    // Brick oven with a glowing mouth and chimney.
    {
      const s = st.oven; const cx = s.x + Math.round(s.w / 2);
      const active = stepName === 'oven';
      roomPx(gc, s.x + 3, s.y, 5, 8, '#9b7a63'); roomPx(gc, s.x + 3, s.y, 5, 2, '#b8967c');
      roomRound(gc, s.x, s.y + 6, s.w, s.h - 6, '#b5674b', 4);
      roomPx(gc, s.x + 2, s.y + 10, s.w - 4, s.h - 12, '#c47b5c');
      for (let yy = s.y + 13; yy < s.y + s.h - 3; yy += 4) { roomPx(gc, s.x + 2, yy, s.w - 4, 1, '#a35b42'); roomPx(gc, s.x + 4 + Math.round((yy / 4) % 2) * 5, yy, 1, 3, '#a35b42'); }
      const mx = cx - 6; const my = s.y + s.h - 11;
      roomRound(gc, mx - 1, my - 1, 14, 11, '#5e3c2c', 3);
      roomRound(gc, mx, my, 12, 9, '#3a2a22', 2);
      roomRound(gc, mx, my + 4, 12, 5, '#4a3228', 1);
      if (active) {
        const fl = Math.floor(time * 9) % 2;
        roomPx(gc, mx + 3, my + 3 - fl, 6, 5, '#f08b3a');
        roomPx(gc, mx + 4, my + 2 - fl, 4, 4, '#ffc65a');
        roomPx(gc, mx + 5, my + 4, 2, 2, '#fff0b0');
        for (let i = 0; i < 2; i += 1) {
          const ph = (time * 0.7 + i * 0.5) % 1;
          roomPx(gc, s.x + 4 + i * 2 + Math.round(Math.sin((time + i) * 1.8)), s.y - 2 - Math.round(ph * 6), 1, 2, '#eef3ee');
        }
      } else {
        roomPx(gc, mx + 4, my + 5, 4, 2, '#6f4a36');
      }
      roomPx(gc, s.x + s.w - 2, s.y + s.h - 5, 5, 1, '#8a5a36');
      roomRound(gc, s.x + s.w + 2, s.y + s.h - 7, 5, 5, '#b98052', 1);
    }
    // Cast-iron stove with a pot and steam when cooking.
    {
      const s = st.stove;
      const active = stepName === 'stove';
      roomPx(gc, s.x + 2, s.y + s.h - 1, s.w, 2, 'rgba(60,40,20,0.18)');
      roomRound(gc, s.x, s.y + 4, s.w, s.h - 4, '#e8e2d4', 2);
      roomPx(gc, s.x, s.y + 4, s.w, 2, '#4a4f52');
      roomPx(gc, s.x + 1, s.y + s.h - 1, s.w - 2, 1, '#c9c2b2');
      roomRound(gc, s.x + 3, s.y + 9, s.w - 6, s.h - 12, '#5a6064', 1);
      roomPx(gc, s.x + 4, s.y + 10, 3, 1, '#8a9398');
      const px = s.x + Math.floor(s.w / 2) - 4;
      roomPx(gc, px, s.y, 9, 4, '#7f8f99'); roomPx(gc, px + 1, s.y - 1, 7, 1, '#9fb0ba');
      roomPx(gc, px - 2, s.y + 1, 2, 1, '#5f6d76'); roomPx(gc, px + 9, s.y + 1, 2, 1, '#5f6d76');
      if (active) {
        for (let i = 0; i < 3; i += 1) {
          const ph = (time * 0.8 + i * 0.33) % 1;
          roomPx(gc, px + 2 + (i % 2 ? 1 : 0) + Math.round(Math.sin((time + i) * 1.9)), s.y - 3 - Math.round(ph * 7), 1, 2, i === 1 ? '#ffffff' : '#eef3ee');
        }
        roomPx(gc, s.x + 6, s.y + 11, 4, 2, '#f08b3a');
      }
    }
    // Pack table with a box ready to fold.
    {
      const s = st.pack;
      const active = stepName === 'pack';
      roomPx(gc, s.x + 2, s.y + s.h - 1, s.w, 2, 'rgba(60,40,20,0.18)');
      roomRound(gc, s.x - 1, s.y - 1, s.w + 2, s.h + 2, '#6d4529', 1);
      roomPx(gc, s.x, s.y, s.w, s.h, '#c99a6a');
      roomPx(gc, s.x, s.y, s.w, 1, '#e0b685');
      roomPx(gc, s.x, s.y + s.h - 1, s.w, 1, '#a5764a');
      roomPx(gc, s.x + 4, s.y - 3, 9, 6, '#dcab70'); roomPx(gc, s.x + 4, s.y - 3, 9, 1, '#f0cb98'); roomPx(gc, s.x + 8, s.y - 3, 1, 6, '#f7efdd');
      roomPx(gc, s.x + 15, s.y - 1, 5, 3, active ? '#fff0b8' : '#b98052');
      if (pulse('pack')) roomPx(gc, s.x + 16, s.y - 3, 1, 1, '#fff6cf');
    }
  }

  function drawCrate(gc, time) {
    const c = layout.crate;
    const boxes = state && state.kitchen && state.kitchen.deliver && Array.isArray(state.kitchen.deliver.boxes) ? state.kitchen.deliver.boxes : [];
    roomPx(gc, c.x - 1, c.y - 1, c.w + 2, c.h + 2, '#6d4529');
    roomPx(gc, c.x, c.y, c.w, c.h, '#b98052');
    roomPx(gc, c.x, c.y, c.w, 1, '#d6a06d');
    roomPx(gc, c.x, c.y + c.h - 1, c.w, 1, '#8f5e39');
    for (let x = c.x + 2; x < c.x + c.w - 2; x += 3) roomPx(gc, x, c.y + 1, 1, c.h - 2, '#a5703f');
    const n = Math.min(boxes.length, KITCHEN_BOX_MAX);
    const cols = layout.kind === 'wide' ? 2 : 2;
    for (let i = 0; i < n; i += 1) {
      const order = boxes[i] || {};
      const sc = (STRAINS[order.strainId] || STRAINS.lemon).colors;
      const bw = layout.kind === 'wide' ? 5 : 4; const bh = layout.kind === 'wide' ? 4 : 3;
      const bx = c.x + 1 + (i % cols) * (bw + 1);
      const by = c.y - bh - Math.floor(i / cols) * (bh + 1) + 1;
      roomPx(gc, bx, by, bw, bh, '#e3b172');
      roomPx(gc, bx, by, bw, 1, '#f1c893');
      roomPx(gc, bx + Math.floor(bw / 2), by, 1, bh, '#f7efdd');
      roomPx(gc, bx + 1, by + bh - 1, 1, 1, sc.bud);
    }
    if (state && state.kitchen && state.kitchen.deliver && state.kitchen.deliver.load && state.kitchen.deliver.load.length && simTime - pulses.crate < 0.5) {
      const tw = Math.sin(time * 20) > 0 ? 1 : 0;
      drawStar(gc, c.x + 2 + tw, c.y - 8, '#fff2b0');
      drawStar(gc, c.x + c.w - 3 - tw, c.y - 10, '#ffe38a');
    }
  }
  function drawStar(gc, x, y, color) {
    roomPx(gc, x, y - 1, 1, 3, color);
    roomPx(gc, x - 1, y, 3, 1, color);
    roomPx(gc, x, y, 1, 1, '#fffbe8');
  }
  function drawWorkBar(gc, cx, y, prog) {
    if (prog == null) return;
    const x = Math.round(cx) - 6;
    roomPx(gc, x - 1, y - 1, 14, 5, 'rgba(47,58,46,0.35)');
    roomPx(gc, x, y, 12, 3, '#3d4a3a');
    roomPx(gc, x + 1, y + 1, 10, 1, '#6f7f68');
    const fw = Math.round(10 * clamp(prog, 0, 1));
    if (fw > 0) roomPx(gc, x + 1, y + 1, fw, 1, '#ffe08a');
  }
  // Pick a body and arm pose for each station. These run while the worker is at a station.
  function stationAction(a, time) {
    const station = a.lastStepName;
    const t = time + a.phase * 1.3;
    if (station === 'prep') {
      const chop = Math.abs(Math.sin(t * 10.5));
      const down = chop < 0.28;
      const lift = Math.round(chop * 2);
      return { station, phase: time * 3.6 + a.phase, lean: 1,
        topShift: down ? 1 : (lift >= 2 ? -1 : 0),
        arm: { dx: 4 - Math.round(chop), dy: -5 - lift }, t, down, lift };
    }
    if (station === 'oven') {
      const pull = (Math.sin(t * 3.1) + 1) / 2;
      const out = pull > 0.55;
      return { station, phase: time * 2.6 + a.phase, lean: 1, topShift: out ? 1 : 0,
        arm: { dx: 2 + Math.round(pull * 2), dy: -5 + Math.round(pull) }, t, pull, out };
    }
    if (station === 'stove') {
      return { station, phase: time * 2.2 + a.phase, lean: Math.round(Math.sin(t * 4.2) * 0.9),
        topShift: Math.sin(t * 8.4) > 0.72 ? 1 : 0,
        arm: { dx: Math.max(0, 2 + Math.round(Math.cos(t * 6) * 1.6)), dy: -5 + Math.round(Math.sin(t * 6) * 1.6) }, t };
    }
    if (station === 'pack') {
      const tap = Math.sin(t * 7.5);
      return { station, phase: time * 3.6 + a.phase, lean: 1, topShift: tap < -0.4 ? 1 : 0,
        arm: { dx: 2 + Math.round(Math.max(0, tap) * 2), dy: -4 + Math.round(Math.cos(t * 7.5)) }, t, tap };
    }
    return null;
  }

  // Draw the tools and station touches on top of the worker: knife, oven tray, spoon, tape roll.
  function drawStationAction(gc, action, pose) {
    if (!pose || !pose.hand) return;
    const s = layout.stations[action.station];
    if (!s) return;
    const [hx, hy] = pose.hand;
    const dir = pose.dir;
    const t = action.t;
    if (action.station === 'prep') {
      const boardX = s.x + s.w - 11; const boardY = s.y + 4;
      roomPx(gc, boardX + 1, boardY + 2, 3, 1, '#e6813f');
      roomPx(gc, boardX + 4, boardY + 1, 2, 1, '#8fbf6a');
      roomPx(gc, boardX + 2, boardY + 1, 1, 1, '#f2b45a');
      for (let i = 0; i < 2; i += 1) {
        const q = (t * 1.7 + i * 0.42) % 1;
        if (q < 0.6) {
          const bx2 = boardX + 1 + i * 3 + Math.round(Math.sin(q * 6 + i) * 1.5);
          const by2 = boardY - 1 - Math.round(Math.sin((q / 0.6) * Math.PI) * 3);
          roomPx(gc, bx2, by2, 1, 1, i === 0 ? '#f6c36a' : '#9cc786');
        }
      }
      // Knife: brown handle above the hand, steel blade down toward the board.
      const kx = hx + (dir > 0 ? 1 : -1);
      roomPx(gc, kx, hy - 3, 1, 2, '#6d4529');
      roomPx(gc, kx, hy - 1, 1, 1, '#b07a4c');
      roomPx(gc, kx, hy + 2, 1, 3, '#e8eef0');
      roomPx(gc, kx + (dir > 0 ? 1 : -1), hy + 3, 1, 1, '#ffffff');
      if (action.down) roomPx(gc, boardX + 3, boardY - 1, 1, 1, '#fff6cf');
      return;
    }
    if (action.station === 'oven') {
      // Oven mitt on the hand and a tray with a warm bun.
      const out = Math.round(action.pull * 4);
      const tx = hx - 6 + out; const ty = hy + 1;
      roomPx(gc, tx, ty, 8, 1, '#8a5a36');
      roomPx(gc, tx + 1, ty - 1, 6, 1, '#c99764');
      roomPx(gc, tx + 3, ty - 3, 3, 2, '#f0c16a');
      roomPx(gc, tx + 4, ty - 4, 1, 1, '#f6d78a');
      const mx = hx + (dir > 0 ? 1 : -3);
      roomPx(gc, mx, hy - 2, 3, 3, '#c96a52');
      roomPx(gc, mx + (dir > 0 ? 2 : 0), hy - 3, 1, 1, '#e38f72');
      roomPx(gc, mx, hy + 1, 3, 1, '#f7efdd');
      const mouthTop = s.y + s.h - 11;
      const puff = (t * 0.7) % 1;
      if (puff < 0.55) roomPx(gc, s.x + 4 + Math.round(Math.sin(t * 2) * 1.5), mouthTop - 1 - Math.round(puff * 7), 2, 2, 'rgba(255,236,190,0.75)');
      return;
    }
    if (action.station === 'stove') {
      // Wooden spoon moves in a circle in the pot, with bubbles and a tossed bite.
      const px = s.x + Math.floor(s.w / 2) - 4;
      const cx = px + 4; const potTop = s.y;
      const ex = cx + Math.round(Math.sin(t * 6) * 2); const ey = potTop + 2;
      roomLine(gc, hx, hy, ex, ey, '#8a5a36');
      roomLine(gc, hx + 1, hy, ex + 1, ey, '#b07a4c');
      roomPx(gc, ex - 1, ey - 1, 3, 2, '#a5703f');
      roomPx(gc, ex - 1, ey - 1, 2, 1, '#d6a06d');
      for (let i = 0; i < 2; i += 1) {
        const q = (t * 1.8 + i * 0.45) % 1;
        roomPx(gc, px + 1 + i * 4, potTop + 1 + (q < 0.5 ? 0 : 1), 2, 2, i === 0 ? '#ffe08a' : '#f6f3e2');
      }
      const hop = (t * 0.85) % 1;
      if (hop < 0.36) {
        const hx2 = cx + Math.round((hop / 0.36 - 0.5) * 10);
        const hy2 = potTop - 2 - Math.round(Math.sin((hop / 0.36) * Math.PI) * 6);
        roomPx(gc, hx2, hy2, 2, 2, '#9cc786');
        roomPx(gc, hx2, hy2, 1, 1, '#c9e8a8');
      }
      const puff = (t * 0.9 + 0.3) % 1;
      if (puff < 0.5) roomPx(gc, cx + Math.round(Math.sin(t * 3) * 2), potTop - 3 - Math.round(puff * 8), 1, 2, 'rgba(255,250,240,0.75)');
      return;
    }
    if (action.station === 'pack') {
      // Tape roll in the hand, a tape strip on the parcel, and a label that pops on.
      const rollX = hx + (dir > 0 ? 1 : -4); const rollY = hy - 3;
      roomPx(gc, dir > 0 ? rollX - 5 : rollX + 3, hy + (action.tap > 0.2 ? 0 : 1), 4, 1, '#fff6dc');
      roomPx(gc, rollX, rollY, 3, 3, '#f0cb98');
      roomPx(gc, rollX, rollY, 3, 1, '#fbf0d8');
      roomPx(gc, rollX + 1, rollY + 1, 1, 1, '#8a6a45');
      const boxX = s.x + 4; const boxTop = s.y - 3;
      const flap = action.tap > 0.3 ? 0 : 1;
      roomPx(gc, boxX + 1, boxTop - 1 + flap, 2, 1, '#f0cb98');
      if (action.tap > 0.55) {
        roomPx(gc, boxX + 2, boxTop + 1, 2, 2, '#c96a52');
        roomPx(gc, boxX + 2, boxTop + 1, 1, 1, '#ffd8c4');
      }
      if (action.tap > 0.9) roomPx(gc, rollX + 1, rollY - 2, 1, 1, '#fff6cf');
    }
  }

  function drawWorker(gc, id, a, time) {
    const carrying = a.carry && a.carryColors ? { type: 'jar', colors: a.carryColors } : null;
    const sprite = id === 'chef' ? chefSprite(a.facing, a.moving, a.phase, carrying) : sousSprite(a.facing, a.moving, a.phase, carrying);
    sprite.idle = idleProp(a);
    const action = a.working ? stationAction(a, time) : null;
    if (action) {
      sprite.phase = action.phase;
      sprite.lean = action.lean;
      sprite.topShift = action.topShift;
      sprite.arm = action.arm;
    }
    const pose = drawPerson(gc, a.x, a.y, sprite);
    if (a.working) {
      if (action) drawStationAction(gc, action, pose);
      drawWorkBar(gc, a.x, a.y - 21, a.progress);
      const st = layout.stations[a.lastStepName];
      if (st && Math.sin(time * 11) > 0.2) {
        roomPx(gc, st.x + Math.floor(st.w / 2) - 1 + Math.round(Math.sin(time * 9) * 2), st.y + 2, 2, 2, '#fffaf0');
      }
    }
  }
  function courierSprite(c, time, riding) {
    return { ...workerLook('courier'), facing: c.facing, moving: false, phase: riding ? time * 5 : time * 1.6 + 0.5, carrying: null, noShadow: riding };
  }
  function drawCourier(gc, time) {
    const c = courier; const w = layout.courier;
    if (c.state === 'home') {
      roomCart(gc, w.cart[0], w.cart[1], 1, 0, false, 0);
      const sprite = courierSprite(c, time, false);
      sprite.idle = idleProp(c);
      drawPerson(gc, c.x, c.y, sprite);
    } else {
      const bounce = c.moving ? (Math.sin(c.phase * 13) > 0 ? 0 : 1) : 0;
      roomCart(gc, c.x, c.y - bounce, c.facing, c.boxes, c.moving, c.phase * 12);
      drawPerson(gc, c.x, c.y - 2 - bounce, courierSprite(c, time, true));
      if (c.moving) {
        const back = c.facing >= 0 ? -1 : 1;
        const sx = Math.round(c.x) + back * (10 + (Math.floor(c.phase * 9) % 2) * 2);
        roomPx(gc, sx, Math.round(c.y) - 8, 2, 1, 'rgba(255,250,238,0.75)');
      }
    }
  }
  function drawFx(gc) {
    for (const p of particles) {
      gc.globalAlpha = Math.max(0, Math.min(1, (p.life / p.max) * 1.5));
      roomPx(gc, p.x, p.y, 1, 1, p.color);
    }
    gc.globalAlpha = 1;
    for (const f of floats) {
      gc.globalAlpha = Math.max(0, Math.min(1, f.life / 0.5));
      const tw = roomTextWidth(f.text);
      const x = Math.round(f.x - tw / 2); const y = Math.round(f.y);
      roomText(gc, f.text, x + 1, y + 1, '#3a2c22');
      roomText(gc, f.text, x, y, f.color);
    }
    gc.globalAlpha = 1;
    for (const h of hearts) {
      gc.globalAlpha = Math.max(0, Math.min(1, h.life / 0.5));
      drawHeart(gc, Math.round(h.x), Math.round(h.y));
    }
    gc.globalAlpha = 1;
  }
  function updateAria() {
    if (!state) return;
    const t = performance.now();
    if (t - lastAriaAt < 900) return;
    lastAriaAt = t;
    const job = state.kitchen ? state.kitchen.job : null;
    const step = jobsStep(job);
    let label = 'Garden kitchen. ';
    if (!kitchenActive(state)) label += 'The kitchen is quiet.';
    else if (job && step) {
      const dish = DISHES[job.dishId];
      const strain = STRAINS[job.strainId] || STRAINS.lemon;
      label += `Cooking ${job.qty} ${strain.short} ${job.qty === 1 ? dish.one : dish.name}. ${step.by === 'sous' ? 'Assistant' : 'Chef'} is ${KITCHEN_STEP_LABELS[step.name] || step.name}.`;
    } else label += 'No food order is cooking right now.';
    const c = state.kitchen ? state.kitchen.deliver : null;
    if (c && c.status === 'out') label += ' The courier is out delivering boxes.';
    else if (c && c.status === 'back') label += ' The courier is heading back.';
    if (label !== lastAria) { lastAria = label; canvas.setAttribute('aria-label', label); }
  }
  // Workers, Muffin, and kitchen fixtures you can tap for their card.
  function tapTargets() {
    if (!state) return [];
    const out = [];
    if ((state.upgrades.chef || 0) > 0 && workers.chef && !workers.chef.hidden) out.push({ x: workers.chef.x, y: workers.chef.y - 8, r: 12, key: 'chef' });
    if ((state.upgrades.sousChef || 0) > 0 && workers.sous && !workers.sous.hidden) out.push({ x: workers.sous.x, y: workers.sous.y - 8, r: 12, key: 'sousChef' });
    if ((state.upgrades.foodRider || 0) > 0 && courier && courier.state !== 'away') out.push({ x: courier.x, y: courier.y - 8, r: 13, key: 'foodRider' });
    if ((state.upgrades.kitchenPet || 0) > 0 && pet) out.push({ x: pet.x, y: pet.y - 5, r: 9, key: 'kitchenPet' });
    const st = layout.stations || {};
    for (const name of ['prep', 'oven', 'stove', 'pack']) {
      const s = st[name];
      if (s) out.push({ x: s.x + s.w / 2, y: s.y + s.h / 2, r: Math.max(9, Math.round(Math.max(s.w, s.h) * 0.45)), key: 'chef' });
    }
    if (layout.crate) out.push({ x: layout.crate.x + layout.crate.w / 2, y: layout.crate.y + layout.crate.h / 2, r: 9, key: 'foodRider' });
    return out;
  }
  function onCanvasClick(ev) {
    if (!state) return;
    const point = roomPointFromEvent(ev, canvas, layout);
    const tap = point ? nearestTapTarget(point, tapTargets(), tapMinRadius(canvas, layout)) : null;
    if (tap) {
      ev.stopPropagation();
      if (tap.key === 'kitchenPet') {
        tapKitchenPet();
        return;
      }
      openTapTarget(tap);
    }
  }
  function onCanvasMove(ev) {
    if (!state) return;
    const point = roomPointFromEvent(ev, canvas, layout);
    canvas.style.cursor = point && nearestTapTarget(point, tapTargets(), tapMinRadius(canvas, layout)) ? 'pointer' : 'default';
  }
  function drawFrame(staticMode) {
    if (!g || !bg) return;
    const time = staticMode ? 0 : simTime;
    const gc = g;
    gc.imageSmoothingEnabled = false;
    gc.clearRect(0, 0, layout.W, layout.H);
    gc.drawImage(bg, 0, 0);
    drawKitchenDecor(gc, time);
    drawStations(gc, time);
    drawCrate(gc, time);
    if (!state) return;
    if ((state.upgrades.kitchenPet || 0) > 0 && pet) roomPetBed(gc, kitchenBedSpot()[0], kitchenBedSpot()[1], time);
    if (staticMode) {
      if ((state.upgrades.chef || 0) > 0) drawPerson(gc, layout.spots.prep[0], layout.spots.prep[1], chefSprite(1, false, 0.4, null));
      if ((state.upgrades.sousChef || 0) > 0) drawPerson(gc, layout.gate.spot[0], layout.gate.spot[1], sousSprite(-1, false, 1.1, null));
      if ((state.upgrades.foodRider || 0) > 0) { roomCart(gc, layout.courier.cart[0], layout.courier.cart[1], 1, 0, false, 0); drawPerson(gc, layout.courier.home[0], layout.courier.home[1], courierSprite(courier, 0, false)); }
      if ((state.upgrades.kitchenPet || 0) > 0 && pet) drawKitchenPet(gc, 0);
      return;
    }
    syncWorkers(Date.now());
    const list = [];
    if ((state.upgrades.chef || 0) > 0 && workers.chef && !workers.chef.hidden) list.push({ y: workers.chef.y, draw: () => drawWorker(gc, 'chef', workers.chef, time) });
    if ((state.upgrades.sousChef || 0) > 0 && workers.sous && !workers.sous.hidden) list.push({ y: workers.sous.y, draw: () => drawWorker(gc, 'sous', workers.sous, time) });
    if ((state.upgrades.foodRider || 0) > 0 && courier && courier.state !== 'away') list.push({ y: courier.y + 0.6, draw: () => drawCourier(gc, time) });
    if ((state.upgrades.kitchenPet || 0) > 0 && pet) list.push({ y: pet.y + 0.3, draw: () => drawKitchenPet(gc, time) });
    list.sort((a, b) => a.y - b.y);
    for (const a of list) a.draw();
    drawFx(gc);
  }

  function update(dt) {
    simTime += dt;
    for (const id of ['chef', 'sous']) {
      const a = workers[id]; if (!a) continue;
      a.phase += dt;
      const hired = id === 'chef' ? (state?.upgrades.chef || 0) > 0 : (state?.upgrades.sousChef || 0) > 0;
      stepIdle(a, dt, hired && !a.hidden && !a.moving && !a.working);
    }
    if (courier) stepCourier(dt);
    updateKitchenPet(dt);
    for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.grav || 0) * dt; p.life -= dt; }
    if (particles.some((p) => p.life <= 0)) particles = particles.filter((p) => p.life > 0);
    for (const f of floats) { f.y -= 9 * dt; f.life -= dt; }
    if (floats.some((f) => f.life <= 0)) floats = floats.filter((f) => f.life > 0);
    for (const h of hearts) { h.y -= 7 * dt; h.life -= dt; }
    if (hearts.some((h) => h.life <= 0)) hearts = hearts.filter((h) => h.life > 0);
    if (state && kitchenActive(state)) {
      // Small cooking sparkles while a worker is busy at a station.
      for (const id of ['chef', 'sous']) {
        const a = workers[id];
        if (a && a.working && Math.random() < dt * 2.2) {
          const st = layout.stations[a.lastStepName];
          if (st) sparkleAt(st.x + st.w / 2, st.y + 1, '#fff0b8', 1, st.w / 2 - 2);
        }
      }
    }
  }
  function frame(ts) {
    if (!running) return;
    rafId = requestAnimationFrame(frame);
    if (!wrap || !wrap.isConnected || !g || !bg) { lastTs = ts; return; }
    if (document.visibilityState === 'hidden') { lastTs = ts; return; }
    if (!lastTs) lastTs = ts;
    let dt = (ts - lastTs) / 1000;
    lastTs = ts;
    if (dt < 0) dt = 0;
    if (dt > 0.12) dt = 0.12;
    if (reduced) {
      if (dirty) { dirty = false; drawFrame(true); }
      return;
    }
    acc += dt;
    if (ts - lastDrawAt < 30) return;
    lastDrawAt = ts;
    const step = Math.min(0.1, acc);
    acc = 0;
    update(step);
    drawFrame(false);
    updateAria();
  }
  function onReduceChange() {
    reduced = !!(reduceMq && reduceMq.matches);
    acc = 0; lastDrawAt = 0; lastTs = 0; dirty = true;
    if (reduced) { lastAriaAt = 0; drawFrame(true); }
  }
  function mount(node) {
    wrap = node;
    if (canvas.parentNode !== wrap) wrap.appendChild(canvas);
    if (!reduceMq && window.matchMedia) {
      reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
      reduced = reduceMq.matches;
      if (reduceMq.addEventListener) reduceMq.addEventListener('change', onReduceChange);
    }
    if (window.ResizeObserver) {
      if (resizeObs) resizeObs.disconnect();
      resizeObs = new ResizeObserver(onResize);
      resizeObs.observe(wrap);
    }
    // A scene can mount more than once (title screen, then the shop), so keep one set of pointer listeners.
    canvas.removeEventListener('click', onCanvasClick);
    canvas.removeEventListener('pointermove', onCanvasMove);
    canvas.addEventListener('click', onCanvasClick);
    canvas.addEventListener('pointermove', onCanvasMove);
    onResize();
    if (!running) { running = true; lastTs = 0; rafId = requestAnimationFrame(frame); }
  }
  function refresh() { onResize(); dirty = true; }
  function sync(now) {
    if (reduced && now - lastStatic > 1500) { lastStatic = now; dirty = true; }
  }
  return { mount, onEvent, onReset, refresh, sync };
}

const kitchen = createKitchenScene();


// ---------------------------------------------------------------------------
// Rolling room yard (third pixel canvas below the shop, joined by a path)
// ---------------------------------------------------------------------------

const ROLLERY_WIDE = {
  kind: 'wide', W: 280, H: 60, fenceY: 55,
  gate: { x0: 128, x1: 146, spot: [137, 6] },
  aisleY: 45,
  homes: [38, 80, 122, 164],
  tables: { y: 31, w: 30, h: 11 },
  sign: { x: 2, y: 12, w: 28, h: 8 },
  runnerHome: [137, 16],
  runner2Home: [143, 16],
  petSpots: [[230, 22], [270, 22], [204, 48], [272, 48]],
  planters: [[8, 44], [204, 18]],
  plaque: { x: 179, y: 1, w: 32, h: 12 },
  breakSpot: { x: 246, y: 34 },
  vines: [46, 60, 74, 104, 154, 174],
};

const ROLLERY_COMPACT = {
  kind: 'compact', W: 176, H: 74, fenceY: 69,
  gate: { x0: 70, x1: 88, spot: [79, 6] },
  aisleY: 56,
  homes: [40, 76, 112, 148],
  tables: { y: 41, w: 22, h: 10 },
  sign: { x: 4, y: 20, w: 28, h: 8 },
  runnerHome: [79, 16],
  runner2Home: [84, 16],
  petSpots: [[56, 28], [94, 28], [58, 64], [126, 64]],
  planters: [[12, 46], [163, 60]],
  plaque: { x: 2, y: 1, w: 29, h: 11 },
  breakSpot: { x: 146, y: 26 },
  vines: [40, 80, 104, 132],
};

// Waypoints for the Jar Runner walking between the gate and a rolling table.
function rolleryRoute(L, from, to) {
  const g = [L.gate.spot[0], L.gate.spot[1] + 2];
  const a = L.aisleY;
  const near = (p, q) => Math.abs(p[0] - q[0]) < 0.01 && Math.abs(p[1] - q[1]) < 0.01;
  if (near(from, to)) return [to];
  if (near(from, g)) return [from, [g[0], a], [to[0], a], to];
  if (near(to, g)) {
    if (from[1] < a - 1) return [from, [g[0], from[1]], to];
    return [from, [from[0], a], [g[0], a], to];
  }
  if (Math.abs(from[1] - a) < 0.01 && Math.abs(to[1] - a) < 0.01) return [from, [to[0], a]];
  return [from, [from[0], a], [to[0], a], to];
}

function rollerySign(gc, sign) {
  roomPx(gc, sign.x + 3, sign.y + sign.h, 2, 6, '#6b5a3f');
  roomPx(gc, sign.x + sign.w - 5, sign.y + sign.h, 2, 6, '#6b5a3f');
  roomRound(gc, sign.x - 1, sign.y - 1, sign.w + 2, sign.h + 2, '#6d4529', 2);
  roomPx(gc, sign.x, sign.y, sign.w, sign.h, '#f2e0bd');
  roomPx(gc, sign.x + 2, sign.y, sign.w - 4, 1, '#fbf0d8');
  const tw = roomTextWidth('ROLL');
  roomText(gc, 'ROLL', sign.x + Math.floor((sign.w - tw) / 2), sign.y + Math.floor((sign.h - 5) / 2), '#7a5638');
}

// Puff the shop pup. (x, y) is the spot under her feet.
function drawPup(gc, x, y, facing, phase, moving, happy, time) {
  const fx = Math.round(x); const fy = Math.round(y);
  const dir = facing >= 0 ? 1 : -1;
  const look = petLook('rollPet');
  const body = look.colors[0]; const dark = look.colors[1]; const cream = look.colors[2]; const nose = look.colors[3]; const collar = look.colors[4];
  const accessory = look.accessory;
  const walk = moving ? Math.sin(phase * 11) : 0;
  const bob = moving ? (walk > 0.3 ? -1 : 0) : (happy ? (Math.sin(phase * 12) > 0 ? -1 : 0) : 0);
  const top = fy - 8 + bob;
  roomPx(gc, fx - 6, fy - 1, 13, 2, 'rgba(40,30,15,0.22)');
  // Wagging tail.
  const wag = moving || happy ? Math.round(Math.sin((time || phase) * 12) * 2) : 0;
  const tx = dir > 0 ? fx - 8 : fx + 7;
  roomPx(gc, tx, top + 2, 2, 3, dark);
  roomPx(gc, tx + (dir > 0 ? -1 : 1), top - 1 + (wag > 0 ? -1 : 0), 2, 3, body);
  roomPx(gc, tx + (dir > 0 ? -1 : 1), top - 1 + (wag > 0 ? -1 : 0), 1, 1, cream);
  // Round body and patch.
  roomRound(gc, fx - 6, top, 12, 7, body, 2);
  roomRound(gc, fx - 5, top + 4, 10, 3, cream, 2);
  roomPx(gc, fx - 3, top + 1, 5, 3, dark);
  // Legs.
  const step = moving ? (walk > 0 ? 1 : -1) : 0;
  roomPx(gc, fx + dir * 2 - 1, fy - 2 + (step > 0 ? -1 : 0), 2, 2, cream);
  roomPx(gc, fx - dir * 3 - 1, fy - 2 + (step < 0 ? -1 : 0), 2, 2, body);
  // Head, floppy ear, and nose.
  const hx = dir > 0 ? fx + 1 : fx - 7;
  roomRound(gc, hx, top - 4, 6, 5, body, 1);
  roomPx(gc, dir > 0 ? hx - 1 : hx + 5, top - 4, 2, 4, dark);
  roomPx(gc, dir > 0 ? hx + 1 : hx + 1, top - 5, 3, 2, cream);
  roomPx(gc, hx + (dir > 0 ? 4 : 1), top - 1, 2, 2, cream);
  roomPx(gc, hx + (dir > 0 ? 5 : 1), top - 1, 1, 1, nose);
  if (happy) roomPx(gc, hx + (dir > 0 ? 2 : 2), top - 2, 2, 1, '#3a2c22');
  else roomPx(gc, hx + (dir > 0 ? 3 : 2), top - 2, 1, 1, '#3a2c22');
  // Collar with a tiny tag.
  roomPx(gc, dir > 0 ? hx - 1 : hx + 4, top, 2, 2, collar);
  roomPx(gc, dir > 0 ? hx - 1 : hx + 4, top + 1, 1, 1, '#f4c553');
  drawPetAccessory(gc, accessory, { x: hx, y: top - 4, w: 6, h: 5, top: top - 4, neckY: top + 1 }, dir);
}

function createRolleryScene() {
  const canvas = document.createElement('canvas');
  canvas.className = 'room-canvas rollery-canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Rolling room');
  let wrap = null; let g = null; let layout = ROLLERY_WIDE; let bg = null;
  let running = false; let rafId = 0; let lastTs = 0; let lastDrawAt = 0; let acc = 0; let simTime = 0;
  let reduced = false; let dirty = true; let resizeObs = null; let reduceMq = null; let lastStatic = 0; let lastAriaAt = 0; let lastAria = '';
  let runner = null; let runner2 = null; let pup = null; let rollerActors = []; let particles = []; let floats = []; let hearts = [];
  const pulses = Array.from({ length: ROLLERY_SLOTS }, () => -10);
  const deliverPulses = Array.from({ length: ROLLERY_SLOTS }, () => -10);

  function makeRunnerActor(home, seedPhase) {
    const h = home || layout.runnerHome;
    return { x: h[0], y: h[1], facing: 1, moving: false, phase: seedPhase || 0.4, visible: true, hidden: false, carryColors: null, key: '', from: null, spot: null, idle: makeIdle(['phone']) };
  }
  function makePup() {
    const spots = layout.petSpots;
    return { x: spots[0][0], y: spots[0][1], facing: 1, phase: 0.7, moving: false, happy: false, target: 1, wait: 2.8 };
  }
  function makeRollerActor(i) {
    return { x: layout.homes[i], y: layout.aisleY, facing: 1, moving: false, phase: 0.4 + i * 0.7, carryColors: null, key: '', from: null, hidden: false, fetching: false, idle: makeIdle(['joint', 'gameboy']) };
  }
  function resetSim() {
    runner = makeRunnerActor(layout.runnerHome, 0.4);
    runner2 = makeRunnerActor(layout.runner2Home || layout.runnerHome, 1.9);
    pup = makePup();
    rollerActors = Array.from({ length: ROLLERY_SLOTS }, (_, i) => makeRollerActor(i));
    particles = []; floats = []; hearts = [];
    for (let i = 0; i < ROLLERY_SLOTS; i += 1) { pulses[i] = -10; deliverPulses[i] = -10; }
    dirty = true;
  }
  function applyLayout(kind) {
    layout = kind === 'wide' ? ROLLERY_WIDE : ROLLERY_COMPACT;
    canvas.width = layout.W; canvas.height = layout.H;
    g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    bg = buildRolleryBg(layout);
    resetSim();
  }
  function onResize() {
    if (!wrap) return;
    const w = wrap.clientWidth;
    if (!w) return;
    const forced = wrap.dataset.layout;
    const kind = forced === 'wide' || forced === 'compact' ? forced : (w >= 470 ? 'wide' : 'compact');
    if (!bg || kind !== layout.kind) applyLayout(kind);
    dirty = true;
    if (reduced) drawFrame(true);
  }

  function buildRolleryBg(L) {
    const c = document.createElement('canvas'); c.width = L.W; c.height = L.H;
    const gc = c.getContext('2d');
    // Warm wooden porch floor with planks.
    roomPx(gc, 0, 0, L.W, L.H, '#c99f6b');
    for (let y = 6; y < L.fenceY; y += 6) {
      if (((y - 6) / 6) % 2 === 1) roomPx(gc, 0, y, L.W, 6, '#cfa675');
      roomPx(gc, 0, y, L.W, 1, '#b68a57');
      const off = (((y - 6) / 6) % 2) * 14;
      for (let x = 8 + off; x < L.W; x += 28) roomPx(gc, x, y + 1, 1, 5, '#bb8f5d');
    }
    for (let i = 0; i < 24; i += 1) roomPx(gc, (i * 41 + 9) % L.W, 7 + ((i * 17 + 3) % (L.fenceY - 8)), 2, 1, '#d8b383');
    // Top garden wall with a gate that leads up to the shop door.
    const gx0 = L.gate.x0; const gx1 = L.gate.x1;
    roomPx(gc, 0, 0, gx0, 6, '#8fbf7a');
    roomPx(gc, gx1, 0, L.W - gx1, 6, '#8fbf7a');
    roomPx(gc, 0, 0, gx0, 2, '#a9d193');
    roomPx(gc, gx1, 0, L.W - gx1, 2, '#a9d193');
    roomPx(gc, 0, 5, gx0, 1, '#6f9c5e');
    roomPx(gc, gx1, 5, L.W - gx1, 1, '#6f9c5e');
    for (let x = 6; x < gx0 - 4; x += 14) { roomDisc(gc, x, 3, 3, '#7fae6b'); roomPx(gc, x - 1, 1, 2, 1, '#9cc786'); }
    for (let x = gx1 + 8; x < L.W - 4; x += 14) { roomDisc(gc, x, 3, 3, '#7fae6b'); roomPx(gc, x - 1, 1, 2, 1, '#9cc786'); }
    roomPx(gc, gx0 - 2, 0, 2, 8, '#6b5a3f');
    roomPx(gc, gx1, 0, 2, 8, '#6b5a3f');
    // Stepping stones from the gate down to the aisle, then along the rolling tables.
    const a = L.aisleY; const mid = Math.round((gx0 + gx1) / 2);
    for (let y = 11; y < a - 5; y += 8) roomRound(gc, mid - 3, y, 7, 5, '#f0e4c8', 2);
    for (let x = L.homes[0] - 4; x < mid - 4; x += 10) roomRound(gc, x, a - 2, 7, 5, x % 20 === 0 ? '#e0d2b4' : '#f0e4c8', 2);
    // Bottom fence.
    roomPx(gc, 0, L.fenceY, L.W, L.H - L.fenceY, '#c99a63');
    roomPx(gc, 0, L.fenceY, L.W, 1, '#e0b47d');
    roomPx(gc, 0, L.fenceY + 3, L.W, 1, '#a97c4c');
    roomPx(gc, 0, L.H - 2, L.W, 2, '#8f6338');
    for (let x = 4; x < L.W; x += 16) { roomPx(gc, x, L.fenceY - 2, 3, L.H - L.fenceY + 2, '#b98a55'); roomPx(gc, x, L.fenceY - 2, 3, 1, '#d8aa76'); }
    if (L.sign) rollerySign(gc, L.sign);
    return c;
  }

  function addFloat(x, y, text, color) { if (floats.length < 10) floats.push({ x: Math.round(x), y: Math.round(y), text: String(text), color, life: 1.5, max: 1.5 }); }
  function sparkleAt(x, y, color, count, spread) {
    for (let i = 0; i < count; i += 1) {
      if (particles.length >= 60) return;
      particles.push({ x: x + (Math.random() - 0.5) * spread * 2, y: y + (Math.random() - 0.5) * spread, vx: (Math.random() - 0.5) * 10, vy: -8 - Math.random() * 10, grav: 14, life: 0.55 + Math.random() * 0.35, max: 0.9, color });
    }
  }
  function drawStar(gc, x, y, color) {
    roomPx(gc, x, y - 1, 1, 3, color);
    roomPx(gc, x - 1, y, 3, 1, color);
    roomPx(gc, x, y, 1, 1, '#fffbe8');
  }
  function drawWorkBar(gc, cx, y, prog) {
    if (prog == null) return;
    const x = Math.round(cx) - 6;
    roomPx(gc, x - 1, y - 1, 14, 5, 'rgba(47,58,46,0.35)');
    roomPx(gc, x, y, 12, 3, '#3d4a3a');
    roomPx(gc, x + 1, y + 1, 10, 1, '#6f7f68');
    const fw = Math.round(10 * clamp(prog, 0, 1));
    if (fw > 0) roomPx(gc, x + 1, y + 1, fw, 1, '#ffe08a');
  }

  function tableSpot(i) { return [layout.homes[clamp(i, 0, ROLLERY_SLOTS - 1)], layout.aisleY]; }
  function gateSpot(offset = 0) { return [layout.gate.spot[0] + offset, layout.gate.spot[1] + 2]; }
  function gateSpot2() { return gateSpot(layout.kind === 'wide' ? 7 : 5); }

  // ----- Runner and pup animation (synced to the engine timings) -----

  // One Jar Runner actor follows the engine runner state (fetch, grab, bring, hand over, wait at the gate).
  function syncRunnerActor(actor, r, gs, home, now, dt) {
    if (!actor || !r) return;
    const L = layout;
    actor.phase += dt || 0;
    if (r.status === 'fetch' && Number.isFinite(Number(r.startedAt)) && Number.isFinite(Number(r.grabAt))) {
      stopIdle(actor);
      const outMs = Math.min(900, Math.max(1, r.grabAt - r.startedAt));
      const f = clamp((now - r.startedAt) / outMs, 0, 1);
      const route = rolleryRoute(L, [actor.x, actor.y], gs);
      const p = pointAlong(route, f);
      if (Math.abs(p[0] - actor.x) > 0.1) actor.facing = p[0] >= actor.x ? 1 : -1;
      actor.x = p[0]; actor.y = p[1];
      actor.moving = f < 1; actor.carryColors = null; actor.hidden = f >= 1;
      actor.key = `f:${r.startedAt}:${r.target}`;
      return;
    }
    if (r.status === 'bring' && Number.isFinite(Number(r.startedAt)) && Number.isFinite(Number(r.bringAt))) {
      stopIdle(actor);
      const key = `b:${r.startedAt}:${r.target}`;
      if (actor.key !== key) {
        actor.key = key; actor.x = home[0]; actor.y = home[1]; actor.hidden = false;
        actor.from = [actor.x, actor.y];
      }
      const dur = Math.max(1, r.bringAt - r.startedAt);
      const f = clamp((now - r.startedAt) / dur, 0, 1);
      const dest = tableSpot(r.target);
      const route = rolleryRoute(L, actor.from || [home[0], home[1]], dest);
      const p = pointAlong(route, f);
      if (Math.abs(p[0] - actor.x) > 0.1) actor.facing = p[0] >= actor.x ? 1 : -1;
      actor.x = p[0]; actor.y = p[1];
      actor.moving = f < 1; actor.hidden = false;
      actor.carryColors = r.strainId && STRAINS[r.strainId] ? STRAINS[r.strainId].colors : null;
      return;
    }
    // Home: walk along the aisle to the gate lane and wait at the gate post.
    actor.carryColors = null;
    if (actor.hidden) { actor.hidden = false; actor.visible = true; actor.x = home[0]; actor.y = home[1]; actor.moving = false; }
    const dx = home[0] - actor.x; const dy = home[1] - actor.y; const dist = Math.hypot(dx, dy);
    if (dist > 0.8) {
      const alongAisle = actor.y > L.aisleY - 0.5 && Math.abs(dx) > 0.8;
      const tx = home[0]; const ty = alongAisle ? L.aisleY : home[1];
      const mx = tx - actor.x; const my = ty - actor.y; const md = Math.hypot(mx, my) || 1;
      const stepLen = Math.min(md, 44 * (dt || 0.016) + 0.2);
      actor.x += (mx / md) * stepLen; actor.y += (my / md) * stepLen;
      if (Math.abs(mx) > 0.1) actor.facing = mx > 0 ? 1 : -1;
      actor.moving = true;
    } else {
      actor.x = home[0]; actor.y = home[1];
      actor.moving = false; actor.facing = 1;
    }
    actor.key = '';
    stepIdle(actor, dt || 0, !actor.moving);
  }

  function hideRunnerActor(actor) {
    if (!actor) return;
    actor.hidden = true; actor.visible = false; actor.key = ''; actor.carryColors = null; actor.moving = false;
    stopIdle(actor);
  }

  function syncRunners(now, dt) {
    if (!state || !state.rollery) return;
    const hired = (state.upgrades.jarRunner || 0) > 0 && rolleryActive(state);
    const hired2 = hired && runner2Hired(state);
    if (hired) syncRunnerActor(runner, state.rollery.runner, gateSpot(), layout.runnerHome, now, dt);
    else hideRunnerActor(runner);
    if (hired2) syncRunnerActor(runner2, state.rollery.runner2, gateSpot2(), layout.runner2Home || layout.runnerHome, now, dt);
    else hideRunnerActor(runner2);
  }

  // Without a Jar Runner, a roller walks from its table to the gate, grabs jars, and walks back.
  function syncRollers(now, dt) {
    if (!state || !state.rollery || !Array.isArray(state.rollery.rollers)) return;
    const L = layout; const gs = gateSpot();
    const runnerHired = (state.upgrades.jarRunner || 0) > 0;
    const n = rollerCount(state);
    for (let i = 0; i < ROLLERY_SLOTS; i += 1) {
      const a = rollerActors[i];
      if (!a) continue;
      const home = tableSpot(i);
      const roller = i < n ? state.rollery.rollers[i] : null;
      a.phase += dt || 0;
      const trip = Boolean(roller && roller.active && !runnerHired && rollerFetching(roller)
        && Number.isFinite(Number(roller.fetchGrabAt)) && Number.isFinite(Number(roller.fetchBackAt)) && Number.isFinite(Number(roller.fetchEndsAt)));
      const working = Boolean(roller && roller.active && (roller.buds || 0) > 0 && !trip);
      stepIdle(a, dt || 0, Boolean(roller) && !trip && !working);
      if (!trip) {
        a.fetching = false; a.hidden = false; a.key = ''; a.carryColors = null; a.moving = false; a.facing = 1; a.from = null;
        a.x = home[0]; a.y = home[1];
        continue;
      }
      a.fetching = true;
      const key = `f:${roller.fetchStartedAt}`;
      if (a.key !== key) { a.key = key; a.x = home[0]; a.y = home[1]; a.from = [home[0], home[1]]; }
      if (now < roller.fetchGrabAt) {
        // Walking to the gate.
        const dur = Math.max(1, roller.fetchGrabAt - roller.fetchStartedAt);
        const f = clamp((now - roller.fetchStartedAt) / dur, 0, 1);
        const p = pointAlong(rolleryRoute(L, a.from || home, gs), f);
        if (Math.abs(p[0] - a.x) > 0.1) a.facing = p[0] >= a.x ? 1 : -1;
        a.x = p[0]; a.y = p[1]; a.moving = f < 1; a.hidden = f >= 1; a.carryColors = null;
      } else if (now < roller.fetchBackAt) {
        // At the shop shelf just above the gate, grabbing jars.
        a.x = gs[0]; a.y = gs[1]; a.moving = false; a.hidden = true; a.carryColors = null;
      } else {
        // Walking back to the table with the jars.
        const dur = Math.max(1, roller.fetchEndsAt - roller.fetchBackAt);
        const f = clamp((now - roller.fetchBackAt) / dur, 0, 1);
        const p = pointAlong(rolleryRoute(L, gs, home), f);
        if (Math.abs(p[0] - a.x) > 0.1) a.facing = p[0] >= a.x ? 1 : -1;
        a.x = p[0]; a.y = p[1]; a.moving = f < 1; a.hidden = false;
        a.carryColors = roller.fetchStrainId && STRAINS[roller.fetchStrainId] ? STRAINS[roller.fetchStrainId].colors : null;
      }
    }
  }

  function tapRollPet() {
    if (!pup) return;
    hearts.push({ x: pup.x, y: pup.y - 14, life: 1.2, max: 1.2 });
    playPetSound('rollPet');
    dirty = true;
  }

  function updatePup(dt) {
    if (!pup) return;
    pup.phase += dt;
    if (!state || (state.upgrades.rollPet || 0) <= 0) return;
    if (pup.wait > 0) { pup.wait -= dt; pup.moving = false; return; }
    const spots = layout.petSpots;
    const dest = spots[pup.target % spots.length];
    const dx = dest[0] - pup.x; const dy = dest[1] - pup.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.8) {
      pup.x = dest[0]; pup.y = dest[1]; pup.moving = false;
      pup.wait = 2.4 + Math.random() * 2.6;
      pup.target = (pup.target + 1 + Math.floor(Math.random() * (spots.length - 1))) % spots.length;
      pup.happy = Math.random() < 0.45;
      return;
    }
    const speed = 10;
    pup.x += (dx / dist) * speed * dt; pup.y += (dy / dist) * speed * dt;
    if (Math.abs(dx) > 0.2) pup.facing = dx > 0 ? 1 : -1;
    pup.moving = true; pup.happy = false;
  }

  // ----- Drawing -----

  // A little break nook: a round table, two chairs, an ashtray, a jar of weed, and a couple of joints.
  function drawBreakNook(gc, cx, cy, time) {
    const t = time || 0;
    const compact = layout.kind !== 'wide';
    // Woven floor mat and soft shadow under the nook.
    roomEllipse(gc, cx, cy + 11, compact ? 22 : 25, compact ? 6 : 7, 'rgba(60,40,20,0.16)');
    roomEllipse(gc, cx, cy + 10, compact ? 20 : 23, compact ? 5 : 6, '#d9b384');
    roomEllipse(gc, cx, cy + 10, compact ? 15 : 18, compact ? 3 : 4, '#e6c79c');
    // Two wooden chairs flank the table.
    const chairW = compact ? 8 : 9;
    for (const side of [-1, 1]) {
      const chx = cx + side * (compact ? 19 : 22) - Math.floor(chairW / 2);
      roomPx(gc, chx + 1, cy + 10, chairW, 2, 'rgba(60,40,20,0.14)');
      roomRound(gc, chx, cy - 4, chairW, 11, '#8a5a36', 2);
      roomPx(gc, chx + 1, cy - 3, chairW - 2, 3, '#b98052');
      roomPx(gc, chx + 1, cy + 1, chairW - 2, 3, '#c99764');
      roomPx(gc, chx + 2, cy + 1, chairW - 4, 1, '#e0b47d');
      roomPx(gc, chx, cy + 7, 2, 3, '#6d4529');
      roomPx(gc, chx + chairW - 2, cy + 7, 2, 3, '#6d4529');
    }
    // Round wooden table on a single post.
    const topW = compact ? 20 : 24;
    roomPx(gc, cx - 5, cy + 9, 11, 2, 'rgba(60,40,20,0.16)');
    roomPx(gc, cx - 1, cy + 3, 2, 7, '#6d4529');
    roomPx(gc, cx - 4, cy + 9, 8, 1, '#6d4529');
    roomEllipse(gc, cx, cy + 2, topW / 2 + 1, compact ? 5 : 6, '#8a5a36');
    roomEllipse(gc, cx, cy, topW / 2, compact ? 4 : 5, '#d9a76f');
    roomEllipse(gc, cx, cy - 1, topW / 2 - 2, compact ? 3 : 4, '#e8bc86');
    // Ashtray with a resting joint and a thin curl of smoke.
    roomEllipse(gc, cx - 6, cy + 1, 4, 2, '#9fb0b8');
    roomEllipse(gc, cx - 6, cy, 3, 1, '#6f8088');
    roomPx(gc, cx - 8, cy - 1, 3, 1, '#f8f0de');
    roomPx(gc, cx - 5, cy - 2, 1, 1, '#f08b3a');
    const wisp = (t * 0.45) % 1;
    if (wisp < 0.6) roomPx(gc, cx - 5 + Math.round(Math.sin(t * 2.2) * 1.4), cy - 3 - Math.round(wisp * 6), 1, 2, 'rgba(244,248,244,0.55)');
    // Jar of weed with buds inside.
    const jx = cx + 2;
    roomPx(gc, jx, cy - 6, 5, 2, '#c99764');
    roomPx(gc, jx, cy - 4, 5, 1, '#b98a55');
    roomPx(gc, jx, cy - 3, 5, 5, 'rgba(232,241,228,0.85)');
    roomPx(gc, jx + 1, cy - 2, 1, 4, 'rgba(255,255,255,0.7)');
    roomPx(gc, jx + 2, cy - 2, 2, 3, '#6f9c5e');
    roomPx(gc, jx + 3, cy - 1, 1, 2, '#8fbf7a');
    roomPx(gc, jx + 2, cy - 3, 1, 1, '#9cc786');
    roomPx(gc, jx + 1, cy, 1, 2, '#7fae6b');
    roomPx(gc, jx, cy + 2, 5, 1, '#9a8a70');
    // Two loose joints on the table top.
    roomPx(gc, cx - 8, cy + 3, 6, 1, '#f8f0de');
    roomPx(gc, cx - 3, cy + 3, 1, 1, '#f08b3a');
    roomPx(gc, cx + 1, cy + 4, 5, 1, '#fffaf0');
    roomPx(gc, cx + 5, cy + 4, 1, 1, '#f08b3a');
  }

  function drawDecorFloor(gc, time) {
    const lvl = state ? (state.upgrades.rollDecor || 0) : 0;
    if (lvl <= 0) return;
    const L = layout;
    // Lv 1: a little break nook with a table, chairs, an ashtray, a jar of weed, and joints.
    if (L.breakSpot) drawBreakNook(gc, L.breakSpot.x, L.breakSpot.y, time);
    if (lvl >= 2) {
      // Lv 2: potted plants and trailing vines on the wall.
      for (const [px, py] of L.planters) {
        roomPx(gc, px - 1, py + 4, 11, 2, 'rgba(60,40,20,0.16)');
        roomPx(gc, px, py, 9, 5, '#b5674b');
        roomPx(gc, px, py, 9, 1, '#d4856a');
        roomPx(gc, px + 1, py + 5, 7, 1, '#8f4a36');
        roomPx(gc, px + 4, py - 4, 1, 5, '#5f8a52');
        roomDisc(gc, px + 4, py - 5, 3, '#6f9c5e');
        roomDisc(gc, px + 2, py - 3, 2, '#8fbf7a');
        roomDisc(gc, px + 7, py - 3, 2, '#7fae6b');
      }
      for (const vx of L.vines) {
        for (let k = 0; k < 5; k += 1) roomPx(gc, vx + (k % 2), 6 + k * 2, 1, 2, k % 2 ? '#6f9c5e' : '#8fbf7a');
      }
      // Hanging macramé planters.
      const hangAt = L.kind === 'wide' ? [L.vines[1], L.vines[5]] : [L.vines[0], L.vines[3]];
      for (const hx of hangAt) {
        roomPx(gc, hx, 0, 1, 5, '#d9c8a4');
        const sw = Math.round(Math.sin((time || 0) * 0.9 + hx * 0.2) * 1);
        const bx = hx + sw;
        roomPx(gc, bx - 2, 5, 5, 2, '#c96a52');
        roomPx(gc, bx - 1, 5, 3, 1, '#e38f72');
        roomPx(gc, bx - 2, 7, 5, 1, '#8a4a36');
        roomPx(gc, bx, 2, 1, 2, '#6f9c5e');
        roomPx(gc, bx - 2, 3, 2, 1, '#8fbf7a');
        roomPx(gc, bx + 1, 3, 2, 1, '#8fbf7a');
        roomPx(gc, bx - 1, 1, 1, 1, '#a9c7a0');
        roomPx(gc, bx + 1, 2, 1, 1, '#7fae6b');
        for (let k = 0; k < 4; k += 1) roomPx(gc, bx + (k % 2 ? 2 : -2), 8 + k * 2, 1, 2, k % 2 ? '#6f9c5e' : '#8fbf7a');
      }
      // A little mushroom lamp on the garden wall, clear of the hanging vines.
      const mx = L.kind === 'wide' ? 96 : 62; const my = L.kind === 'wide' ? 7 : 8;
      roomDisc(gc, mx + 2, my + 1, 5, 'rgba(255,214,140,0.18)');
      roomPx(gc, mx + 1, my + 2, 3, 3, '#fff4dc');
      roomPx(gc, mx, my, 5, 2, '#e06a5a');
      roomPx(gc, mx + 1, my - 1, 3, 1, '#f08a78');
      roomPx(gc, mx + 1, my, 1, 1, '#fff4dc');
      roomPx(gc, mx + 3, my + 1, 1, 1, '#fff4dc');
    }
  }

  // Lv 3: a hand-painted wooden "breathe" plaque in warm room colors. It is still and painted, not a neon sign.
  function drawPlaque(gc, time) {
    const lvl = state ? (state.upgrades.rollDecor || 0) : 0;
    if (lvl < 3 || !layout.plaque) return;
    const p = layout.plaque;
    const cx = p.x + Math.floor(p.w / 2);
    // Cord and two little nails that hold it on the wall.
    roomPx(gc, cx - 8, p.y - 1, 1, 2, '#6b5a3f');
    roomPx(gc, cx + 8, p.y - 1, 1, 2, '#6b5a3f');
    roomPx(gc, cx - 8, p.y - 1, 2, 1, '#8a7654');
    roomPx(gc, cx + 7, p.y - 1, 2, 1, '#8a7654');
    // Soft shadow, wooden frame, and cream board.
    roomRound(gc, p.x + 1, p.y + 2, p.w + 2, p.h + 1, 'rgba(60,40,20,0.18)', 3);
    roomRound(gc, p.x - 2, p.y - 1, p.w + 4, p.h + 2, '#6d4529', 3);
    roomPx(gc, p.x - 2, p.y - 1, p.w + 4, 1, '#8a5a36');
    roomRound(gc, p.x, p.y, p.w, p.h, '#f2e0bd', 2);
    roomPx(gc, p.x + 2, p.y, p.w - 4, 1, '#fbf0d8');
    roomPx(gc, p.x + 2, p.y + p.h - 1, p.w - 4, 1, '#d6bd90');
    // Painted leaves in the lower corners.
    roomPx(gc, p.x + 3, p.y + p.h - 4, 3, 1, '#7fae6b');
    roomPx(gc, p.x + 4, p.y + p.h - 5, 1, 1, '#9cc786');
    roomPx(gc, p.x + p.w - 6, p.y + p.h - 4, 3, 1, '#7fae6b');
    roomPx(gc, p.x + p.w - 5, p.y + p.h - 5, 1, 1, '#9cc786');
    const word = 'BREATHE';
    const tw = roomTextWidth(word);
    const tx = p.x + Math.floor((p.w - tw) / 2);
    const ty = p.y + 2;
    roomText(gc, word, tx, ty + 1, '#d9b384');
    roomText(gc, word, tx, ty, '#7a5638');
    // A little painted heart under the word.
    const hx = cx; const hy = p.y + p.h - 3;
    roomPx(gc, hx - 1, hy - 1, 1, 1, '#c96a52');
    roomPx(gc, hx + 1, hy - 1, 1, 1, '#c96a52');
    roomPx(gc, hx - 1, hy, 3, 1, '#c96a52');
    roomPx(gc, hx, hy + 1, 1, 1, '#c96a52');
    roomPx(gc, hx, hy, 1, 1, '#e38f72');
    // Lv 3 fairy lights run high along the wall band, above the vines and plaque.
    for (let x = 6; x < layout.gate.x0 - 4; x += 1) roomPx(gc, x, 2 + Math.round(Math.sin(x * 0.4) * 1.1), 1, 1, '#6b5a3f');
    for (let x = 12, k = 0; x < layout.gate.x0 - 8; x += 11, k += 1) {
      const yy = 3 + Math.round(Math.sin(x * 0.4) * 1.1);
      const on = Math.sin((time || 0) * 2.3 + k * 1.4) > -0.4;
      roomPx(gc, x, yy, 2, 2, on ? '#ffe08a' : '#c9a35a');
      if (on) roomPx(gc, x, yy, 1, 1, '#fff6cf');
    }
  }

  function drawTables(gc, time) {
    if (!state) return;
    const L = layout; const n = rollerCount(state);
    for (let i = 0; i < n; i += 1) {
      const cx = L.homes[i]; const t = L.tables;
      const x = cx - Math.floor(t.w / 2); const y = t.y;
      const roller = state.rollery && state.rollery.rollers ? state.rollery.rollers[i] : null;
      roomPx(gc, x + 2, y + t.h - 1, t.w, 2, 'rgba(60,40,20,0.18)');
      roomRound(gc, x - 1, y - 1, t.w + 2, t.h + 2, '#6d4529', 2);
      roomPx(gc, x, y, t.w, t.h, '#e2bd8c');
      roomPx(gc, x, y, t.w, 1, '#f4d6aa');
      roomPx(gc, x, y + t.h - 1, t.w, 1, '#b98a55');
      roomPx(gc, x + 2, y + 2, 7, 4, '#fffaf0');
      roomPx(gc, x + 3, y + 3, 5, 1, '#e9dcc2');
      const cols = roller && roller.strainId && STRAINS[roller.strainId] ? STRAINS[roller.strainId].colors : null;
      if (cols) {
        roomJoint(gc, x + 3, y + 6, cols, 7);
        // A little jar on the tray for each jar waiting there.
        const buds = Math.min(5, roller.buds || 0);
        const jw = t.w >= 28 ? 3 : 2; const gap = t.w >= 28 ? 3 : 2;
        for (let k = 0; k < buds; k += 1) roomJar(gc, x + t.w - 3 - 5 * gap + k * gap, y + 4, cols, jw, 4);
        if ((roller.buds || 0) < 1 && roller.active) {
          roomPx(gc, x + t.w - 17, y + 4, 10, 1, '#d9c8a8');
          roomPx(gc, x + t.w - 17, y + 5, 1, 3, '#d9c8a8');
          roomPx(gc, x + t.w - 8, y + 5, 1, 3, '#d9c8a8');
          roomPx(gc, x + t.w - 17, y + 8, 10, 1, '#d9c8a8');
        }
      }
      if (simTime - deliverPulses[i] < 0.5) {
        const tw = Math.sin(time * 20) > 0 ? 1 : 0;
        drawStar(gc, x + 2 + tw, y - 4, '#fff2b0');
        drawStar(gc, x + t.w - 3 - tw, y - 5, '#ffe38a');
      }
    }
  }

  function drawRollers(gc, time) {
    if (!state || !state.rollery) return;
    const n = rollerCount(state); const ms = rollerJointMs(state); const now = Date.now();
    const list = [];
    for (let i = 0; i < n; i += 1) {
      const roller = state.rollery.rollers[i]; if (!roller) continue;
      const spot = tableSpot(i);
      const actor = rollerActors[i] || null;
      const away = Boolean(actor && actor.fetching);
      const working = Boolean(roller.active && (roller.buds || 0) > 0 && !away);
      const waiting = Boolean(roller.active && (roller.buds || 0) < 1 && !away);
      const ax = actor && away ? actor.x : spot[0];
      const ay = actor && away ? actor.y : spot[1];
      const moving = Boolean(away && actor.moving && !actor.hidden);
      const sprite = rollerSprite(i, away ? actor.facing : 1, moving, actor ? actor.phase : 1.2 + i * 0.7, working);
      if (away && actor.carryColors && !actor.hidden) sprite.carrying = { type: 'jar', colors: actor.carryColors };
      const idle = !away && !working ? idleProp(actor) : null;
      if (idle) sprite.idle = idle;
      list.push({ y: ay + 0.2, draw: () => {
        if (!(away && actor.hidden)) drawPerson(gc, ax, ay, sprite);
        if (away) return;
        if (working) {
          const px = spot[0] + (Math.sin(time * 8 + i) > 0 ? 3 : 4);
          roomPx(gc, px, spot[1] - 17, 3, 2, '#fffaf0');
          roomPx(gc, px + 1, spot[1] - 16, 2, 1, '#e9dcc2');
          const prog = ms > 0 && Number.isFinite(Number(roller.nextAt)) ? clamp(1 - ((roller.nextAt || 0) - now) / ms, 0, 1) : 0;
          drawWorkBar(gc, spot[0], spot[1] - 25, prog);
        } else if (waiting && !idle) {
          const bx = Math.round(spot[0]) - 5; const by = Math.round(spot[1]) - 35 + Math.round(Math.sin(time * 2.4 + i));
          roomRound(gc, bx - 1, by - 1, 12, 10, '#6d5a3f', 3);
          roomRound(gc, bx, by, 10, 8, '#fffaf0', 2);
          const sc = roller.strainId && STRAINS[roller.strainId] ? STRAINS[roller.strainId].colors : STRAINS.lemon.colors;
          roomPx(gc, bx + 3, by + 1, 4, 1, '#9a8a70');
          roomPx(gc, bx + 3, by + 2, 4, 4, '#e6dcc8');
          roomPx(gc, bx + 4, by + 3, 2, 2, sc.bud);
          roomPx(gc, bx + 1, by + 8, 2, 2, '#6d5a3f');
        }
      } });
    }
    // Jar Runners, one or two.
    const runnerHired = (state.upgrades.jarRunner || 0) > 0 && rolleryActive(state);
    const runnerList = runnerHired ? [runner, runner2Hired(state) ? runner2 : null] : [];
    for (const rActor of runnerList) {
      if (!rActor || rActor.hidden) continue;
      list.push({ y: rActor.y + 0.35 + (rActor === runner2 ? 0.02 : 0), draw: () => {
        const carrying = rActor.carryColors ? { type: 'jar', colors: rActor.carryColors } : null;
        const sprite = runnerSprite(rActor.facing, rActor.moving, rActor.phase, carrying);
        sprite.idle = idleProp(rActor);
        drawPerson(gc, rActor.x, rActor.y, sprite);
      } });
    }
    // Puff the pup.
    if (pup && (state.upgrades.rollPet || 0) > 0) {
      list.push({ y: pup.y + 0.25, draw: () => {
        drawPup(gc, pup.x, pup.y, pup.facing, pup.phase, pup.moving, pup.happy, time);
        if (pup.happy && Math.sin(time * 2.6) > 0.1) drawHeart(gc, Math.round(pup.x), Math.round(pup.y) - 14);
      } });
    }
    list.sort((a, b) => a.y - b.y);
    for (const a of list) a.draw();
  }

  function drawFx(gc) {
    for (const p of particles) {
      gc.globalAlpha = Math.max(0, Math.min(1, (p.life / p.max) * 1.5));
      roomPx(gc, p.x, p.y, 1, 1, p.color);
    }
    gc.globalAlpha = 1;
    for (const f of floats) {
      gc.globalAlpha = Math.max(0, Math.min(1, f.life / 0.5));
      const tw = roomTextWidth(f.text);
      const x = Math.round(f.x - tw / 2); const y = Math.round(f.y);
      roomText(gc, f.text, x + 1, y + 1, '#3a2c22');
      roomText(gc, f.text, x, y, f.color);
    }
    gc.globalAlpha = 1;
    for (const h of hearts) {
      gc.globalAlpha = Math.max(0, Math.min(1, h.life / 0.5));
      drawHeart(gc, Math.round(h.x), Math.round(h.y));
    }
    gc.globalAlpha = 1;
  }

  function updateAria() {
    if (!state) return;
    const t = performance.now();
    if (t - lastAriaAt < 900) return;
    lastAriaAt = t;
    const n = rollerCount(state);
    let label = 'Rolling room. ';
    if (!rolleryActive(state)) label += 'The rolling room is quiet.';
    else {
      label += `${n} roller${n === 1 ? '' : 's'} on the crew.`;
      const parts = [];
      for (let i = 0; i < n; i += 1) {
        const roller = state.rollery && state.rollery.rollers ? state.rollery.rollers[i] : null;
        if (!roller) continue;
        const s = STRAINS[roller.strainId];
        const fetching = (state.upgrades.jarRunner || 0) <= 0 && rollerFetching(roller);
        if (!roller.active) parts.push(`Roller ${i + 1} is idle`);
        else if (fetching) parts.push(`Roller ${i + 1} is fetching jars from the shop shelf`);
        else if ((roller.buds || 0) < 1) parts.push(`Roller ${i + 1} is waiting for jars`);
        else parts.push(`Roller ${i + 1} is rolling ${s ? s.name : 'joints'}`);
      }
      if (parts.length) label += ` ${parts.join('. ')}.`;
      const r = state.rollery ? state.rollery.runner : null;
      const r2 = state.rollery ? state.rollery.runner2 : null;
      const r2on = runner2Hired(state);
      if ((state.upgrades.jarRunner || 0) > 0 && r) {
        if (r.status === 'fetch') label += r2on ? ' Jar Runner 1 is fetching jars from the shop shelf.' : ' The Jar Runner is fetching jars from the shop shelf.';
        else if (r.status === 'bring') label += r2on ? ` Jar Runner 1 is bringing jars to Roller ${r.target + 1}.` : ` The Jar Runner is bringing jars to Roller ${r.target + 1}.`;
        else label += r2on ? ' Jar Runner 1 is waiting at the gate.' : ' The Jar Runner is waiting at the gate.';
        if (r2on && r2) {
          if (r2.status === 'fetch') label += ' Jar Runner 2 is fetching jars from the shop shelf.';
          else if (r2.status === 'bring') label += ` Jar Runner 2 is bringing jars to Roller ${r2.target + 1}.`;
          else label += ' Jar Runner 2 is waiting at the gate.';
        }
      } else label += ' Hire a Jar Runner so your rollers can stay at their tables.';
    }
    if ((state.upgrades.rollPet || 0) > 0) label += ' Puff the pup keeps the crew quick.';
    if (label !== lastAria) { lastAria = label; canvas.setAttribute('aria-label', label); }
  }

  // Rollers, the Jar Runner, Puff, and the rolling tables you can tap.
  function tapTargets() {
    if (!state) return [];
    const out = [];
    const n = rollerCount(state);
    for (let i = 0; i < n; i += 1) {
      const a = rollerActors[i];
      if (a && !a.hidden) out.push({ x: a.x, y: a.y - 8, r: 12, roller: i });
    }
    if ((state.upgrades.jarRunner || 0) > 0 && runner && !runner.hidden) out.push({ x: runner.x, y: runner.y - 8, r: 12, key: 'jarRunner' });
    if (runner2Hired(state) && runner2 && !runner2.hidden) out.push({ x: runner2.x, y: runner2.y - 8, r: 12, key: 'jarRunner2' });
    if ((state.upgrades.rollPet || 0) > 0 && pup) out.push({ x: pup.x, y: pup.y - 5, r: 12, key: 'rollPet' });
    for (let i = 0; i < ROLLERY_SLOTS; i += 1) {
      if (i < n) out.push({ x: layout.homes[i], y: layout.aisleY - 5, r: 11, roller: i });
      else out.push({ x: layout.homes[i], y: layout.aisleY - 5, r: 11, key: 'roller' });
    }
    return out;
  }
  function onCanvasClick(ev) {
    if (!state) return;
    const point = roomPointFromEvent(ev, canvas, layout);
    const tap = point ? nearestTapTarget(point, tapTargets(), tapMinRadius(canvas, layout)) : null;
    if (tap) {
      ev.stopPropagation();
      if (tap.key === 'rollPet') {
        tapRollPet();
        return;
      }
      openTapTarget(tap);
    }
  }
  function onCanvasMove(ev) {
    if (!state) return;
    const point = roomPointFromEvent(ev, canvas, layout);
    canvas.style.cursor = point && nearestTapTarget(point, tapTargets(), tapMinRadius(canvas, layout)) ? 'pointer' : 'default';
  }

  function drawFrame(staticMode) {
    if (!g || !bg) return;
    const time = staticMode ? 0 : simTime;
    const gc = g;
    gc.imageSmoothingEnabled = false;
    gc.clearRect(0, 0, layout.W, layout.H);
    gc.drawImage(bg, 0, 0);
    drawDecorFloor(gc, time);
    drawTables(gc, time);
    if (!state) return;
    if (staticMode) {
      const n = rollerCount(state);
      for (let i = 0; i < n; i += 1) {
        const spot = tableSpot(i);
        drawPerson(gc, spot[0], spot[1], rollerSprite(i, 1, false, 0.4 + i * 0.5, false));
      }
      if ((state.upgrades.jarRunner || 0) > 0 && rolleryActive(state)) {
        const gs = gateSpot(0);
        drawPerson(gc, gs[0], gs[1], runnerSprite(1, false, 0.4, null));
        if (runner2Hired(state)) {
          const gs2 = gateSpot2();
          drawPerson(gc, gs2[0], gs2[1], runnerSprite(1, false, 0.9, null));
        }
      }
      if ((state.upgrades.rollPet || 0) > 0 && pup) drawPup(gc, layout.petSpots[0][0], layout.petSpots[0][1], 1, 0.7, false, true, 0);
      drawPlaque(gc, 0);
      return;
    }
    drawPlaque(gc, time);
    drawRollers(gc, time);
    drawFx(gc);
  }

  function update(dt) {
    simTime += dt;
    if (runner) runner.phase += dt;
    if (runner2) runner2.phase += dt;
    updatePup(dt);
    for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.grav || 0) * dt; p.life -= dt; }
    if (particles.some((p) => p.life <= 0)) particles = particles.filter((p) => p.life > 0);
    for (const f of floats) { f.y -= 9 * dt; f.life -= dt; }
    if (floats.some((f) => f.life <= 0)) floats = floats.filter((f) => f.life > 0);
    for (const h of hearts) { h.y -= 7 * dt; h.life -= dt; }
    if (hearts.some((h) => h.life <= 0)) hearts = hearts.filter((h) => h.life > 0);
  }
  function frame(ts) {
    if (!running) return;
    rafId = requestAnimationFrame(frame);
    if (!wrap || !wrap.isConnected || !g || !bg) { lastTs = ts; return; }
    if (document.visibilityState === 'hidden') { lastTs = ts; return; }
    if (!lastTs) lastTs = ts;
    let dt = (ts - lastTs) / 1000;
    lastTs = ts;
    if (dt < 0) dt = 0;
    if (dt > 0.12) dt = 0.12;
    if (reduced) {
      if (dirty) { dirty = false; drawFrame(true); }
      return;
    }
    acc += dt;
    if (ts - lastDrawAt < 30) return;
    lastDrawAt = ts;
    const step = Math.min(0.1, acc);
    acc = 0;
    update(step);
    const nowMs = Date.now();
    syncRunners(nowMs, step);
    syncRollers(nowMs, step);
    drawFrame(false);
    updateAria();
  }
  function onReduceChange() {
    reduced = !!(reduceMq && reduceMq.matches);
    acc = 0; lastDrawAt = 0; lastTs = 0; dirty = true;
    if (reduced) { lastAriaAt = 0; drawFrame(true); }
  }
  function mount(node) {
    wrap = node;
    if (canvas.parentNode !== wrap) wrap.appendChild(canvas);
    if (!reduceMq && window.matchMedia) {
      reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
      reduced = reduceMq.matches;
      if (reduceMq.addEventListener) reduceMq.addEventListener('change', onReduceChange);
    }
    if (window.ResizeObserver) {
      if (resizeObs) resizeObs.disconnect();
      resizeObs = new ResizeObserver(onResize);
      resizeObs.observe(wrap);
    }
    // A scene can mount more than once (title screen, then the shop), so keep one set of pointer listeners.
    canvas.removeEventListener('click', onCanvasClick);
    canvas.removeEventListener('pointermove', onCanvasMove);
    canvas.addEventListener('click', onCanvasClick);
    canvas.addEventListener('pointermove', onCanvasMove);
    onResize();
    if (!running) { running = true; lastTs = 0; rafId = requestAnimationFrame(frame); }
  }
  function refresh() { onResize(); dirty = true; }

  function onEvent(ev) {
    dirty = true;
    if (!ev || !layout) return;
    if (ev.type === 'rolled' && ev.made > 0) {
      const i = clamp(ev.index | 0, 0, ROLLERY_SLOTS - 1);
      const spot = tableSpot(i);
      pulses[i] = simTime;
      addFloat(spot[0], layout.tables.y - 9, `+${ev.made}`, '#fff0b8');
      const cols = ev.strainId && STRAINS[ev.strainId] ? STRAINS[ev.strainId].colors : STRAINS.lemon.colors;
      sparkleAt(spot[0] + (i % 2 ? -5 : 5), layout.tables.y + 2, cols.budLight, 3 + Math.min(3, ev.made), 6);
    } else if (ev.type === 'runnerDelivered') {
      const i = clamp(ev.index | 0, 0, ROLLERY_SLOTS - 1);
      const spot = tableSpot(i);
      deliverPulses[i] = simTime;
      const cols = ev.strainId && STRAINS[ev.strainId] ? STRAINS[ev.strainId].colors : STRAINS.lemon.colors;
      addFloat(spot[0], layout.tables.y - 4, `+${ev.qty} jars`, '#e6f0ff');
      sparkleAt(spot[0], layout.tables.y + 4, cols.budLight, 4, 7);
    } else if (ev.type === 'runnerBack' || ev.type === 'rollerGrabbed') {
      const gs = gateSpot();
      sparkleAt(gs[0], gs[1] - 2, '#e6f0ff', 3, 4);
    } else if (ev.type === 'waiting') {
      const i = clamp(ev.index | 0, 0, ROLLERY_SLOTS - 1);
      const spot = tableSpot(i);
      sparkleAt(spot[0], layout.tables.y - 6, '#d9c8a8', 2, 5);
    }
  }
  function onReset() {
    if (!layout) return;
    resetSim();
    if (reduced) drawFrame(true);
  }
  function sync(now) {
    if (reduced && now - lastStatic > 1500) { lastStatic = now; dirty = true; }
  }
  return { mount, onEvent, onReset, refresh, sync };
}

// ---------------------------------------------------------------------------
// Head shop room: shelves, a drink machine, a glass case, a counter, and a truck dock
// ---------------------------------------------------------------------------

const HEAD_WIDE = {
  kind: 'wide', W: 280, H: 80, wallH: 13,
  laneY: 55,
  sign: { x: 196, y: 2, w: 60, h: 8 },
  decor: {
    lights: [4, 190], shelf: { x: 12, y: 7, w: 34 }, hang: { x: 140, y: 2, w: 18, h: 10 },
    lanterns: [62, 76, 90], plants: [[182, 22], [234, 24]], mat: { x: 256, y: 65, w: 16, h: 7 },
  },
  fixtures: {
    papers: { x: 8, y: 14, w: 46, h: 24, spot: [31, 44] },
    lighters: { x: 58, y: 14, w: 28, h: 24, spot: [72, 44] },
    drinks: { x: 90, y: 14, w: 36, h: 28, spot: [108, 48] },
    glass: { x: 130, y: 14, w: 42, h: 26, spot: [151, 46] },
  },
  counter: { x: 206, y: 26, w: 14, h: 28, staff: [200, 47], regs: [[208, 35], [208, 44]], waits: [[230, 51], [230, 65], [242, 57]] },
  door: { x0: 254, x1: 274, inside: [263, 69], start: [263, 86] },
  storage: { x: 8, y: 60, w: 40, h: 15, spot: [30, 61] },
  truck: { x: 56, y: 60, w: 56, h: 17, dock: [84, 62] },
  petBed: [170, 70], petSpots: [[122, 64], [138, 72], [150, 62], [196, 66], [212, 72]],
  mascotSpots: [[66, 56], [94, 56], [122, 57], [148, 58], [184, 58], [194, 68], [142, 68]],
};

const HEAD_COMPACT = {
  kind: 'compact', W: 176, H: 92, wallH: 13,
  laneY: 57,
  sign: { x: 104, y: 2, w: 62, h: 8 },
  decor: {
    lights: [2, 100], shelf: { x: 6, y: 7, w: 26 }, hang: { x: 78, y: 2, w: 18, h: 10 },
    lanterns: [50, 64], plants: [[118, 21], [164, 26]], mat: { x: 152, y: 76, w: 16, h: 7 },
  },
  fixtures: {
    papers: { x: 4, y: 14, w: 30, h: 22, spot: [19, 42] },
    lighters: { x: 36, y: 14, w: 20, h: 22, spot: [46, 42] },
    drinks: { x: 58, y: 14, w: 26, h: 26, spot: [71, 46] },
    glass: { x: 86, y: 14, w: 30, h: 24, spot: [101, 44] },
  },
  counter: { x: 126, y: 26, w: 12, h: 24, staff: [121, 43], regs: [[128, 33], [128, 41]], waits: [[144, 46], [144, 60], [157, 50]] },
  door: { x0: 150, x1: 170, inside: [160, 80], start: [160, 96] },
  storage: { x: 4, y: 68, w: 32, h: 15, spot: [20, 69] },
  truck: { x: 42, y: 72, w: 46, h: 14, dock: [65, 73] },
  petBed: [108, 76], petSpots: [[90, 66], [118, 68], [78, 66], [122, 74]],
  mascotSpots: [[40, 56], [64, 58], [84, 56], [104, 60], [116, 68], [76, 68]],
};

const HEAD_GUEST_LOOKS = [
  { shirt: '#e7a86b', pants: '#5b6b7a', hair: '#4a3324', skin: '#f0c39a', hat: 'none' },
  { shirt: '#9fc4b0', pants: '#55506b', hair: '#8a4a34', skin: '#e8b58c', hat: 'none' },
  { shirt: '#e8c95c', pants: '#4f5a52', hair: '#2f2a26', skin: '#c68e63', hat: 'bun' },
  { shirt: '#c99ac2', pants: '#4b5563', hair: '#b06a3c', skin: '#f0c39a', hat: 'none' },
  { shirt: '#8fb3d9', pants: '#6a5648', hair: '#3b2f28', skin: '#d9a47c', hat: 'none' },
  { shirt: '#e58f7c', pants: '#3f4c5a', hair: '#d9b26a', skin: '#f4d0ae', hat: 'straw' },
  { shirt: '#a8b87a', pants: '#5d4a5a', hair: '#1f1f2a', skin: '#a9734f', hat: 'cap', hatColor: '#7f8f5a' },
  { shirt: '#f0d9a8', pants: '#4f5f4c', hair: '#7a5233', skin: '#f0c39a', hat: 'none' },
];

function headGuestSprite(look, facing = 1, moving = false, phase = 0.4) {
  const list = HEAD_GUEST_LOOKS;
  const base = list[((Math.floor(Number(look) || 0) % list.length) + list.length) % list.length];
  return { ...base, facing, moving, phase, carrying: null };
}

function createHeadShopScene() {
  const canvas = document.createElement('canvas');
  canvas.className = 'room-canvas headshop-canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Head shop');
  let wrap = null; let g = null; let layout = HEAD_WIDE; let bg = null;
  let running = false; let rafId = 0; let lastTs = 0; let lastDrawAt = 0; let acc = 0; let simTime = 0;
  let reduced = false; let dirty = true; let resizeObs = null; let reduceMq = null; let lastStatic = 0; let lastAriaAt = 0; let lastAria = '';
  let particles = []; let floats = []; let hearts = []; let cashierActor = null; let stockerActor = null;
  let guestActors = new Map();
  let pet = null;
  let mascot = null;

  function resetSim() {
    cashierActor = { phase: 0.4, idle: makeIdle(['phone']) };
    stockerActor = { phase: 0.9, idle: makeIdle(['phone', 'sweep', 'doze']) };
    pet = makeHeadPet();
    mascot = makeHeadMascot();
    particles = []; floats = []; hearts = [];
    guestActors = new Map();
    dirty = true;
  }
  function applyLayout(kind) {
    layout = kind === 'wide' ? HEAD_WIDE : HEAD_COMPACT;
    canvas.width = layout.W; canvas.height = layout.H;
    g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    bg = buildHeadBg(layout);
    resetSim();
  }
  function onResize() {
    if (!wrap) return;
    const w = wrap.clientWidth;
    if (!w) return;
    const forced = wrap.dataset.layout;
    const kind = forced === 'wide' || forced === 'compact' ? forced : (w >= 470 ? 'wide' : 'compact');
    if (!bg || kind !== layout.kind) applyLayout(kind);
    dirty = true;
    if (reduced) drawFrame(true);
  }

  function buildHeadBg(L) {
    const c = document.createElement('canvas'); c.width = L.W; c.height = L.H;
    const gc = c.getContext('2d');
    // Warm plaster wall with wood trim, then plank floor.
    roomPx(gc, 0, 0, L.W, L.wallH, '#efe1c6');
    roomPx(gc, 0, 0, L.W, 2, '#f8eed8');
    roomPx(gc, 0, L.wallH - 2, L.W, 2, '#b98a55');
    roomPx(gc, 0, L.wallH - 1, L.W, 1, '#8f6338');
    roomPx(gc, 0, L.wallH, L.W, L.H - L.wallH, '#cfa675');
    for (let y = L.wallH + 4; y < L.H; y += 7) {
      roomPx(gc, 0, y, L.W, 1, '#b98c5b');
      const off = ((y - L.wallH) / 7 | 0) % 2 ? 12 : 0;
      for (let x = 8 + off; x < L.W; x += 26) roomPx(gc, x, y + 1, 1, 6, '#c29766');
    }
    for (let i = 0; i < 20; i += 1) roomPx(gc, (i * 43 + 11) % L.W, L.wallH + 3 + ((i * 19 + 5) % (L.H - L.wallH - 6)), 2, 1, '#dcb584');
    // A soft rug in front of the counter.
    const cx = L.counter.x + L.counter.w / 2 + 12; const cy = L.counter.y + L.counter.h + 8;
    roomEllipse(gc, cx, cy, L.kind === 'wide' ? 22 : 16, L.kind === 'wide' ? 9 : 7, '#b5674b');
    roomEllipse(gc, cx, cy, L.kind === 'wide' ? 18 : 13, L.kind === 'wide' ? 6 : 5, '#e8b95c');
    roomEllipse(gc, cx, cy, L.kind === 'wide' ? 10 : 7, 3, '#7fb0a4');
    // Door mat.
    roomPx(gc, L.door.x0 + 2, L.door.inside[1] - 4, L.door.x1 - L.door.x0 - 4, 7, '#8a6a4e');
    roomPx(gc, L.door.x0 + 3, L.door.inside[1] - 3, L.door.x1 - L.door.x0 - 6, 5, '#a3835f');
    // The shop sign is drawn each frame so it can show the custom head shop name.
    // Back-room shelf and truck bay marks.
    const st = L.storage;
    roomPx(gc, st.x - 2, st.y - 2, st.w + 4, st.h + 4, 'rgba(60,40,20,0.16)');
    roomPx(gc, st.x, st.y, st.w, 2, '#8a6a4e');
    const tr = L.truck;
    for (let x = tr.x; x < tr.x + tr.w; x += 6) roomPx(gc, x, tr.y + tr.h - 1, 3, 1, '#f0e4c8');
    return c;
  }

  // Head shop sign above the counter. It uses the same auto-shortening as the main shop sign.
  function drawHeadShopSign(gc) {
    const s = layout.sign;
    const name = (state && state.shop && state.shop.headName) || 'Head Shop';
    roomRound(gc, s.x - 1, s.y - 1, s.w + 2, s.h + 2, '#6d4529', 2);
    roomPx(gc, s.x, s.y, s.w, s.h, '#f2e0bd');
    roomPx(gc, s.x + 2, s.y, s.w - 4, 1, '#fbf0d8');
    const maxChars = Math.max(1, Math.floor((s.w - 4) / 4));
    const shown = roomSignText(name, maxChars, 'HEAD SHOP');
    const tw = roomTextWidth(shown);
    roomText(gc, shown, s.x + Math.floor((s.w - tw) / 2), s.y + Math.floor((s.h - 5) / 2), '#7a5638');
  }

  function addFloat(x, y, text, color) { if (floats.length < 10) floats.push({ x: Math.round(x), y: Math.round(y), text: String(text), color, life: 1.5, max: 1.5 }); }
  function sparkleAt(x, y, color, count, spread) {
    for (let i = 0; i < count; i += 1) {
      if (particles.length >= 60) return;
      particles.push({ x: x + (Math.random() - 0.5) * spread * 2, y: y + (Math.random() - 0.5) * spread, vx: (Math.random() - 0.5) * 10, vy: -8 - Math.random() * 10, grav: 14, life: 0.55 + Math.random() * 0.35, max: 0.9, color });
    }
  }

  // ----- Fixture and prop art -----

  function drawFixtureBody(gc, id, f, count) {
    const x = f.x; const y = f.y; const w = f.w; const h = f.h;
    if (id === 'papers') {
      // Wooden papers shelf: side posts, a warm header rail, and two rows of colorful packs.
      roomPx(gc, x, y + h - 2, w, 2, '#8a6a4e');
      roomPx(gc, x + 2, y + 5, w - 4, h - 7, '#c99764');
      roomPx(gc, x + 2, y + 5, w - 4, 1, '#b98a55');
      roomPx(gc, x + 1, y + 2, 2, h - 4, '#8a5a36');
      roomPx(gc, x + w - 3, y + 2, 2, h - 4, '#8a5a36');
      roomPx(gc, x + 1, y + 1, w - 2, 2, '#a9794c');
      roomPx(gc, x + 1, y + 1, w - 2, 1, '#d6a06d');
      // Painted header dots and a little sun mark.
      for (let i = 4; i < w - 6; i += 6) roomPx(gc, x + i, y + 3, 2, 1, i % 12 === 4 ? '#e8b95c' : '#e8d2a8');
      roomPx(gc, x + Math.floor(w / 2) - 1, y, 3, 2, '#7fb0a4');
      const shelfMid = y + Math.floor(h * 0.55);
      roomPx(gc, x + 2, shelfMid, w - 4, 1, '#8f6338');
      roomPx(gc, x + 2, shelfMid + 1, w - 4, 1, '#e0b47d');
      const packCols = ['#fbf3e2', '#efe0c2', '#fff7e8', '#cfe0c8'];
      const bandCols = ['#e2685a', '#e8b95c', '#7fb0a4', '#b56a8a'];
      for (let i = 0; i < 4; i += 1) {
        const px = x + 4 + i * Math.floor((w - 6) / 4);
        // Top row packs, each with a colored band and a tiny logo square.
        roomPx(gc, px, y + 8, 6, 6, packCols[i % 4]);
        roomPx(gc, px, y + 8, 6, 1, bandCols[i % 4]);
        roomPx(gc, px + 1, y + 10, 2, 2, bandCols[(i + 1) % 4]);
        roomPx(gc, px + 3, y + 11, 2, 1, '#b8a184');
        // Bottom row packs, slightly taller.
        const by = shelfMid + 3;
        roomPx(gc, px, by, 6, 6, packCols[(i + 2) % 4]);
        roomPx(gc, px, by, 6, 1, bandCols[(i + 2) % 4]);
        roomPx(gc, px + 1, by + 2, 2, 1, '#b8a184');
        roomPx(gc, px + 1, by + 4, 4, 1, '#c9b594');
      }
      // A tiny price card tucked on the shelf lip.
      roomPx(gc, x + w - 8, shelfMid - 3, 5, 3, '#fff6dc');
      roomPx(gc, x + w - 7, shelfMid - 2, 3, 1, '#c96a52');
    } else if (id === 'lighters') {
      // A tiered spinner rack of lighters under a little coral cap.
      roomPx(gc, x + w / 2 - 1, y + h - 3, 2, 3, '#6b5a3f');
      roomPx(gc, x + 2, y + h - 5, w - 4, 2, '#8a6a4e');
      roomRound(gc, x + 2, y + 3, w - 4, 7, '#a9c1c9', 2);
      roomPx(gc, x + 4, y + 4, w - 8, 2, '#e8f1f3');
      roomPx(gc, x + 5, y + 6, w - 10, 1, '#c9dde3');
      roomPx(gc, Math.floor(x + w / 2) - 1, y + 1, 2, 4, '#8a6a4e');
      roomRound(gc, Math.floor(x + w / 2) - 6, y - 2, 12, 4, '#c96a52', 2);
      roomPx(gc, Math.floor(x + w / 2) - 4, y - 1, 8, 1, '#e8896f');
      const cols = ['#e2685a', '#e8b95c', '#7fb0a4', '#b56a8a', '#6f93d1', '#e39a5c'];
      const rows = h >= 24 ? 2 : 1;
      const per = rows === 2 ? 3 : 4;
      const gap = Math.floor((w - 6) / per);
      for (let i = 0; i < rows * per; i += 1) {
        const lx = x + 4 + (i % per) * gap;
        const ly = y + (rows === 2 ? 9 : 10) + Math.floor(i / per) * 7;
        roomPx(gc, lx, ly, 4, 6, cols[i % cols.length]);
        roomPx(gc, lx, ly, 4, 1, '#fbf6e8');
        roomPx(gc, lx + 1, ly - 2, 2, 2, '#cfd8dc');
        roomPx(gc, lx + 1, ly - 1, 1, 1, '#fff6cf');
        roomPx(gc, lx + 1, ly + 2, 2, 1, 'rgba(255,255,255,0.4)');
      }
    } else if (id === 'drinks') {
      // A glass-front drink cooler with a glowing header, two shelves of cans, buttons, and a pickup slot.
      roomRound(gc, x, y + 3, w, h - 3, '#4f7b98', 3);
      roomPx(gc, x + 1, y + 4, w - 2, 2, '#7fa8c6');
      roomRound(gc, x + 3, y, w - 6, 5, '#e8c95c', 1);
      roomPx(gc, x + 4, y + 1, w - 8, 1, '#fff3c0');
      roomPx(gc, x + 5, y + 3, w - 12, 1, '#c9a35a');
      roomPx(gc, x + 3, y + 7, w - 6, h - 13, '#dfeef5');
      roomPx(gc, x + 3, y + 7, w - 6, 1, '#f4fbfd');
      roomPx(gc, x + 3, y + 7, 1, h - 13, '#f4fbfd');
      roomPx(gc, x + w - 4, y + 7, 1, h - 13, '#b9d6e3');
      const cols = ['#f2d06a', '#b9a0dc', '#f2a37c', '#8fc9a8', '#e88a9a'];
      const per = 3;
      const gap = Math.floor((w - 8) / per);
      for (let r = 0; r < 2; r += 1) {
        const sy = y + 9 + r * 6;
        for (let i = 0; i < per; i += 1) {
          const cx2 = x + 5 + i * gap;
          roomPx(gc, cx2, sy, 5, 5, cols[(i + r * 2) % cols.length]);
          roomPx(gc, cx2, sy, 5, 1, '#fbf6e8');
          roomPx(gc, cx2 + 1, sy + 2, 3, 1, 'rgba(255,255,255,0.5)');
        }
        roomPx(gc, x + 4, sy + 5, w - 8, 1, '#a9cdd6');
      }
      // Back-lit buttons and the pickup slot.
      roomPx(gc, x + w - 10, y + 9, 5, 2, '#3d4a52');
      roomPx(gc, x + w - 10, y + 12, 2, 2, '#ffe08a');
      roomPx(gc, x + w - 7, y + 12, 2, 2, '#e88a7a');
      roomPx(gc, x + w - 8, y + h - 7, 5, 4, '#3d4a52');
      roomPx(gc, x + w - 7, y + h - 6, 3, 2, '#1f2a30');
      // Side stripe.
      roomPx(gc, x + 1, y + Math.floor(h * 0.5), 2, h - Math.floor(h * 0.5) - 4, '#e8c95c');
    } else if (id === 'glass') {
      // A framed glass display case on a wooden base, with shelves of pipes and jars.
      roomPx(gc, x, y + h - 5, w, 5, '#8a6a4e');
      roomPx(gc, x, y + h - 5, w, 1, '#b08a5c');
      roomPx(gc, x + 2, y + h - 3, 8, 2, '#a9794c');
      roomPx(gc, x + w - 10, y + h - 3, 8, 2, '#a9794c');
      roomRound(gc, x, y + 1, w, h - 5, '#6d4529', 2);
      roomPx(gc, x + 1, y + 2, w - 2, h - 7, '#d7eef2');
      roomPx(gc, x + 1, y + 2, w - 2, 1, '#f4fbfc');
      roomPx(gc, x + 1, y + 2, 1, h - 7, '#f4fbfc');
      roomPx(gc, x + w - 2, y + 2, 1, h - 7, '#a9cdd6');
      // Glass shine streaks.
      roomPx(gc, x + 4, y + 5, 1, 2, '#ffffff');
      roomPx(gc, x + 5, y + 4, 1, 2, 'rgba(255,255,255,0.75)');
      roomPx(gc, x + w - 6, y + 6, 1, 2, 'rgba(255,255,255,0.6)');
      const shelfY = y + Math.floor(h * 0.55);
      roomPx(gc, x + 2, shelfY, w - 4, 1, '#a9cdd6');
      roomPx(gc, x + 2, shelfY + 1, w - 4, 1, '#c6e4ea');
      const cols = ['#7fb0a4', '#e8b95c', '#b56a8a', '#8f9bd1'];
      for (let i = 0; i < 3; i += 1) {
        const gx = x + 5 + i * Math.floor((w - 10) / 3);
        // Top shelf: a tall bubbler, a round pipe, and a little jar.
        if (i === 0) {
          roomPx(gc, gx + 1, y + 5, 2, 5, cols[0]);
          roomPx(gc, gx + 2, y + 9, 3, 2, cols[0]);
          roomPx(gc, gx + 1, y + 5, 1, 2, '#d7f0e6');
          roomPx(gc, gx, y + 10, 5, 1, cols[0]);
        } else if (i === 1) {
          roomRound(gc, gx, y + 7, 6, 4, cols[1], 2);
          roomPx(gc, gx + 1, y + 6, 3, 2, cols[1]);
          roomPx(gc, gx + 2, y + 8, 2, 1, '#fff3c0');
        } else {
          roomPx(gc, gx + 1, y + 6, 4, 1, '#b98a55');
          roomPx(gc, gx + 1, y + 7, 4, 3, 'rgba(232,241,228,0.9)');
          roomPx(gc, gx + 2, y + 8, 2, 2, cols[2]);
        }
        // Bottom shelf: varied pieces on the lower deck.
        const ly = shelfY + 2;
        if (i === 0) {
          roomPx(gc, gx, ly + 1, 5, 2, cols[3]);
          roomPx(gc, gx + 1, ly - 1, 2, 3, cols[3]);
          roomPx(gc, gx + 2, ly + 1, 1, 1, '#fff3c0');
        } else if (i === 1) {
          roomPx(gc, gx + 1, ly - 1, 2, 4, cols[2]);
          roomPx(gc, gx + 2, ly + 2, 3, 1, cols[2]);
          roomPx(gc, gx + 1, ly - 1, 1, 1, '#f4d6e0');
        } else {
          roomRound(gc, gx, ly, 6, 3, '#c99764', 1);
          roomPx(gc, gx + 1, ly, 4, 1, '#e8b95c');
          roomPx(gc, gx + 2, ly + 1, 2, 1, '#8f6338');
        }
      }
    }
    // Count pill on the fixture: soft and see-through so the shelves stay the star.
    const text = String(count);
    const tw = roomTextWidth(text);
    const tx = Math.round(x + w / 2 - tw / 2);
    const ty = y + h - 8;
    roomPx(gc, tx - 2, ty - 2, tw + 4, 9, count > 0 ? 'rgba(47,58,46,0.36)' : 'rgba(140,60,50,0.42)');
    roomPx(gc, tx - 2, ty - 2, tw + 4, 1, 'rgba(255,255,255,0.12)');
    roomText(gc, text, tx, ty, count > 0 ? 'rgba(255,244,214,0.82)' : 'rgba(255,224,214,0.84)');
  }

  function drawCounter(gc) {
    const c = layout.counter;
    roomPx(gc, c.x, c.y, c.w, c.h, '#a9794c');
    roomPx(gc, c.x, c.y, c.w, 2, '#e0b47d');
    roomPx(gc, c.x, c.y + 2, c.w, 1, '#8f6338');
    roomPx(gc, c.x + 1, c.y + 8, c.w - 2, 1, '#8f6338');
    roomPx(gc, c.x + 1, c.y + 16, c.w - 2, 1, '#8f6338');
    const regs = Math.max(1, state ? headCashierRegisters(state) : 1);
    for (let i = 0; i < regs; i += 1) {
      const r = c.regs[i] || c.regs[0];
      roomPx(gc, r[0], r[1], 9, 7, '#5c6b73');
      roomPx(gc, r[0] + 1, r[1] + 1, 7, 3, '#cfe0e6');
      roomPx(gc, r[0] + 2, r[1] - 2, 5, 2, '#3d4a52');
      roomPx(gc, r[0] + 1, r[1] + 5, 7, 1, '#3d4a52');
    }
    // A small plant on the counter corner.
    roomPx(gc, c.x + 2, c.y - 4, 5, 4, '#b5674b');
    roomDisc(gc, c.x + 4, c.y - 6, 3, '#6f9c5e');
    roomDisc(gc, c.x + 7, c.y - 4, 2, '#8fbf7a');
  }

  function drawStorage(gc, now) {
    const st = layout.storage;
    const total = state ? headStorageTotal(state) : 0;
    const boxes = Math.min(4, Math.ceil(total / 40));
    for (let i = 0; i < boxes; i += 1) {
      const bx = st.x + 2 + (i % 2) * 13; const by = st.y + 3 - Math.floor(i / 2) * 6;
      roomPx(gc, bx, by, 11, 8, '#c99a63');
      roomPx(gc, bx, by, 11, 1, '#e0b47d');
      roomPx(gc, bx + 5, by, 1, 8, '#a97c4c');
    }
    if (boxes === 0) {
      roomPx(gc, st.x + 4, st.y + 4, 13, 7, 'rgba(90,60,30,0.25)');
    }
    const text = `${total}/${HEAD_STORAGE_CAP}`;
    const tw = roomTextWidth(text);
    roomPx(gc, st.x - 1, st.y + st.h - 7, Math.max(tw + 4, 22), 9, 'rgba(47,58,46,0.82)');
    roomText(gc, text, st.x + 1, st.y + st.h - 5, '#fff4d6');
  }

  function drawTruck(gc, now) {
    const tr = layout.truck;
    const H = state ? state.head : null;
    if (!H) return;
    const status = H.truck.status;
    if (status === 'away') {
      roomText(gc, 'TRUCK', tr.x + 6, tr.y + 6, 'rgba(110,80,45,0.45)');
      return;
    }
    const x = tr.x; const y = tr.y;
    // A boxy delivery truck with the cab on the right.
    roomRound(gc, x, y, tr.w - 14, tr.h, '#e8dcc2', 2);
    roomPx(gc, x + 2, y + 1, tr.w - 18, 2, '#fbf3df');
    roomPx(gc, x + 4, y + 5, 12, 6, '#b5674b');
    roomPx(gc, x + 5, y + 6, 10, 1, '#e8b95c');
    roomPx(gc, x + 18, y + 5, 10, 6, '#d9ccae');
    roomPx(gc, x + 20, y + 6, 8, 1, '#c2b392');
    const cx = x + tr.w - 16;
    roomPx(gc, cx, y + 3, 12, tr.h - 6, '#7fa8a0');
    roomPx(gc, cx + 2, y + 5, 8, 5, '#cfe6e6');
    roomPx(gc, cx + 2, y + 5, 8, 1, '#eef8f8');
    roomPx(gc, x + tr.w - 4, y + tr.h - 7, 4, 3, '#e8b95c');
    roomPx(gc, x + 8, y + tr.h, 8, 1, '#ffd6a0');
    for (const wx of [x + 9, cx + 5]) roomDisc(gc, wx, y + tr.h, 4, '#3c464c'), roomDisc(gc, wx, y + tr.h, 2, '#9aa8b1');
    const boxes = H.truck.boxes ? H.truck.boxes.length : 0;
    const text = status === 'coming' ? 'SOON' : String(boxes);
    const tw = roomTextWidth(text);
    roomPx(gc, x + 3, y - 8, Math.max(tw + 4, 16), 8, status === 'coming' ? 'rgba(91,134,166,0.9)' : 'rgba(47,58,46,0.82)');
    roomText(gc, text, x + 5, y - 6, '#fff4d6');
  }

  // ----- Actor positions from the live game state -----

  function fixtureSpot(id) {
    const f = layout.fixtures[id];
    return f ? f.spot : layout.counter.waits[0];
  }

  // The counter and the cashier stand between the shelves and the till queue. Walkers go around them
  // on the open floor in front, so nobody steps through the counter or the cashier.
  function counterWalkBlock() {
    const c = layout.counter;
    const staffX = Array.isArray(c.staff) ? c.staff[0] : c.x - 6;
    return { left: Math.min(staffX, c.x) - 10, right: c.x + c.w + 5, lane: c.y + c.h + 14 };
  }

  // Walk a route that drops down to the open aisle lane, crosses the shop floor, and steps up to the shelf or counter.
  // When the aisle crosses the counter, the route dips to the front lane and goes around it.
  function routeViaLane(from, to, laneOverride = null) {
    const lane = laneOverride != null ? laneOverride : (layout.laneY || 55);
    const pts = [[from[0], from[1]]];
    const add = (p) => { const last = pts[pts.length - 1]; if (Math.abs(last[0] - p[0]) > 0.01 || Math.abs(last[1] - p[1]) > 0.01) pts.push(p); };
    if (Math.abs(to[0] - from[0]) < 0.6) { add([to[0], to[1]]); return pts; }
    const block = counterWalkBlock();
    const dir = to[0] > from[0] ? 1 : -1;
    const lowFrom = from[1] > lane + 0.6;
    const lowTo = to[1] > lane + 0.6;
    const crossesBlock = Math.min(from[0], to[0]) < block.right && Math.max(from[0], to[0]) > block.left;
    // Both ends are below the aisle (the till queue and the door): stay on the front lane.
    if (lowFrom && lowTo) {
      add([from[0], block.lane]);
      add([to[0], block.lane]);
      add([to[0], to[1]]);
      return pts;
    }
    // From below the aisle and past the counter (the door to the shelves): start on the front lane.
    if (lowFrom && crossesBlock) {
      const farX = dir > 0 ? block.right : block.left;
      add([from[0], block.lane]);
      add([farX, block.lane]);
      add([farX, lane]);
      add([to[0], lane]);
      add([to[0], to[1]]);
      return pts;
    }
    if (Math.abs(from[1] - lane) > 0.6) add([from[0], lane]);
    if (crossesBlock) {
      // Dip to the front lane on this side of the counter, cross in front of it, then step back up.
      const nearX = dir > 0 ? block.left : block.right;
      const farX = dir > 0 ? block.right : block.left;
      add([nearX, lane]);
      add([nearX, block.lane]);
      add([farX, block.lane]);
      if (lowTo) {
        add([to[0], block.lane]);
        add([to[0], to[1]]);
        return pts;
      }
      add([farX, lane]);
    }
    if (Math.abs(to[1] - lane) > 0.6) add([to[0], lane]);
    add([to[0], to[1]]);
    return pts;
  }
  // ----- Guests: walkers laid out like the customers in the main shop -----
  // Each guest walks its own route at the same speed as the shop customers. The shop rules
  // pass the walk times from this layout, so a guest arrives right when its next stop starts.

  function fixtureForItem(itemId) {
    const item = HEAD_ITEMS[itemId];
    return item && layout.fixtures[item.fixture] ? item.fixture : 'papers';
  }
  function guestWaitSpot(guest, index = 0) {
    const waits = layout.counter.waits;
    const raw = guest && Number.isInteger(guest.wait) ? guest.wait : index;
    return waits[Math.abs(raw) % waits.length];
  }
  function guestWalkPath(from, to) {
    return routeViaLane([from[0], from[1]], to).slice(1);
  }
  function guestExitPath(from) {
    const d = layout.door;
    return [...routeViaLane([from[0], from[1]], [d.inside[0], d.inside[1] + 2]), [d.start[0], d.start[1]]].slice(1);
  }
  function pathMs(pts) {
    let px = 0;
    for (let i = 1; i < pts.length; i += 1) px += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    return Math.round((px / HEAD_GUEST_SPEED) * 1000);
  }
  function guestPace() {
    const fromDoor = layout.door.start;
    const wait = (idx) => guestWaitSpot({ wait: idx });
    return {
      waitCount: layout.counter.waits.length,
      enterMs: (fixtureId) => pathMs([fromDoor, ...guestWalkPath(fromDoor, fixtureSpot(fixtureId))]),
      hopMs: (fromId, toId) => pathMs(routeViaLane(fixtureSpot(fromId), fixtureSpot(toId))),
      counterMs: (fromId, waitIdx) => pathMs(routeViaLane(fixtureSpot(fromId), wait(waitIdx))),
      leaveMs: (fromId) => pathMs([fixtureSpot(fromId), ...guestExitPath(fixtureSpot(fromId))]),
      counterLeaveMs: (waitIdx) => pathMs([wait(waitIdx), ...guestExitPath(wait(waitIdx))]),
    };
  }

  function guestTargetFor(guest, index) {
    if (guest.state === 'leaving') return { key: 'exit', exit: true };
    if (guest.state === 'toCounter' || guest.state === 'waiting' || guest.state === 'paying') {
      const ws = guestWaitSpot(guest, index);
      return { key: `wait:${ws[0]}:${ws[1]}`, dest: [ws[0], ws[1]] };
    }
    const list = Array.isArray(guest.list) ? guest.list : [];
    const stop = clamp(Number(guest.stop) | 0, 0, Math.max(0, list.length - 1));
    return { key: `shelf:${fixtureForItem(list[stop])}`, dest: fixtureSpot(fixtureForItem(list[stop])) };
  }
  function setGuestTarget(actor, target) {
    if (actor.targetKey === target.key) return;
    actor.targetKey = target.key;
    stopIdle(actor);
    actor.dest = target.dest || null;
    actor.exiting = Boolean(target.exit);
    actor.path = target.exit ? guestExitPath([actor.x, actor.y]) : guestWalkPath([actor.x, actor.y], target.dest);
  }
  function onGuestArrive(actor) {
    // Like the shop customers, a guest faces left when it stops at a shelf or in line.
    actor.facing = -1;
    actor.moving = false;
  }
  function stepGuests(dt) {
    const H = state && state.head ? state.head : null;
    const live = H && Array.isArray(H.guests) ? H.guests : [];
    const liveIds = new Set();
    live.forEach((guest, index) => {
      if (!guest || guest.id == null) return;
      liveIds.add(guest.id);
      let a = guestActors.get(guest.id);
      if (!a) {
        a = {
          id: guest.id, x: layout.door.start[0], y: layout.door.start[1], path: [],
          targetKey: '', dest: null, exiting: false, moving: false, facing: -1,
          phase: Math.random() * 6, seed: Math.random() * 6, idle: makeIdle(['phone', 'book']), guest,
        };
        guestActors.set(guest.id, a);
      }
      a.guest = guest;
      setGuestTarget(a, guestTargetFor(guest, index));
    });
    for (const a of guestActors.values()) {
      const g = a.guest;
      // A guest that is gone from the rules still walks out of the door instead of popping away.
      const gone = !liveIds.has(a.id);
      if ((gone || (g && g.state === 'leaving')) && !a.exiting) {
        a.exiting = true; a.targetKey = 'exit'; a.dest = null;
        stopIdle(a);
        a.path = guestExitPath([a.x, a.y]);
      }
      a.phase += dt;
      if (a.path.length) {
        stopIdle(a);
        stepWalker(a, HEAD_GUEST_SPEED, dt);
        if (!a.path.length) onGuestArrive(a);
      } else {
        a.moving = false;
        stepIdle(a, dt, !a.exiting && Boolean(g && (g.state === 'browse' || g.state === 'waiting')));
      }
    }
    for (const [id, a] of guestActors) {
      if (!liveIds.has(id) && !a.path.length) guestActors.delete(id);
    }
  }
  function guestPos(guest) {
    const a = guest && guest.id != null ? guestActors.get(guest.id) : null;
    return a ? [a.x, a.y] : [layout.door.inside[0], layout.door.inside[1]];
  }

  function stockerPosition(now) {
    const H = state ? state.head : null;
    const L = layout;
    const home = L.storage.spot;
    if (!H || !H.stocker || !H.stocker.job) return { pos: home, carrying: null, moving: false };
    const job = H.stocker.job;
    const f = clamp((now - job.startedAt) / Math.max(1, job.endsAt - job.startedAt), 0, 1);
    const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * clamp(t, 0, 1), a[1] + (b[1] - a[1]) * clamp(t, 0, 1)];
    if (job.kind === 'unload') {
      // First half: carry a box from the truck dock to the back room. Second half: walk back empty to the truck.
      const dock = L.truck.dock;
      const pos = f < 0.5 ? lerp(dock, home, f * 2) : lerp(home, dock, (f - 0.5) * 2);
      return { pos, carrying: f < 0.5 ? { type: 'foodbox' } : null, moving: true };
    }
    const fx = L.fixtures[job.fixture];
    const target = fx ? [fx.spot[0] - 6, fx.spot[1]] : home;
    if (f < 0.45) return { pos: lerp(home, target, f / 0.45), carrying: { type: 'foodbox' }, moving: true };
    if (f < 0.6) return { pos: target, carrying: null, moving: false };
    return { pos: lerp(target, home, (f - 0.6) / 0.4), carrying: null, moving: true };
  }

  function cashierPaying() {
    const H = state ? state.head : null;
    if (!H || !Array.isArray(H.guests)) return 0;
    return H.guests.filter((guest) => guest.state === 'paying').length;
  }

  // ----- Nibbles the head shop hamster -----
  function headPetSpots() {
    return layout.petSpots || [[120, 64]];
  }
  function headPetBedSpot() {
    return Array.isArray(layout.petBed) ? layout.petBed : headPetSpots()[0];
  }
  function headPetAtBed() {
    if (!pet) return false;
    const bed = headPetBedSpot();
    return Math.hypot(pet.x - bed[0], pet.y - (bed[1] + 2)) < 1.2;
  }
  function makeHeadPet() {
    const spots = headPetSpots();
    return { x: spots[0][0], y: spots[0][1], facing: 1, phase: 0.6, moving: false, happy: false, target: 1, wait: 2.4,
      resting: false, restUntil: 0, nextRestAt: simTime + 12 + Math.random() * 10, smoking: false, smokeT: 0, smokeEnds: 0,
      nextSmokeAt: simTime + 6 + Math.random() * 8 };
  }
  function drawHeadPet(gc, time) {
    if (!state || (state.upgrades.headPet || 0) <= 0 || !pet) return;
    const sleeping = Boolean(pet.resting && !pet.moving && headPetAtBed());
    drawHamster(gc, pet.x, pet.y, pet.facing, pet.phase, pet.moving, pet.happy, time, sleeping, pet.smoking ? pet.smokeT : -1);
    if (pet.happy && !sleeping && Math.sin(time * 2.6) > 0.1) drawHeart(gc, Math.round(pet.x), Math.round(pet.y) - 17);
  }
  function tapHeadPet() {
    if (!pet) return;
    hearts.push({ x: pet.x, y: pet.y - 16, life: 1.2, max: 1.2 });
    playPetSound('headPet');
    dirty = true;
  }
  // Nibbles pads between his favorite spots by the counter, takes smoke breaks while he waits,
  // and now and then curls up for a nap in his bed. His speed buff stays on the whole time.
  function updateHeadPet(dt) {
    if (!pet) return;
    pet.phase += dt;
    if (!state || (state.upgrades.headPet || 0) <= 0) { pet.resting = false; pet.smoking = false; pet.moving = false; return; }
    if (pet.smoking) {
      pet.moving = false; pet.happy = false;
      pet.smokeT += dt;
      if (simTime >= pet.smokeEnds) {
        pet.smoking = false; pet.smokeT = 0;
        pet.wait = 0.8 + Math.random() * 1.2;
        pet.nextSmokeAt = simTime + 15 + Math.random() * 15;
      }
      return;
    }
    const bed = headPetBedSpot();
    const bedSpot = [bed[0], bed[1] + 2];
    if (pet.resting) {
      pet.happy = false;
      if (simTime >= pet.restUntil) {
        pet.resting = false;
        pet.nextRestAt = simTime + 18 + Math.random() * 14;
        pet.wait = 1.2 + Math.random() * 1.6;
        pet.target = 1 + Math.floor(Math.random() * Math.max(1, headPetSpots().length - 1));
        return;
      }
      const dx = bedSpot[0] - pet.x; const dy = bedSpot[1] - pet.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.6) {
        const stepLen = Math.min(dist, 13 * dt);
        pet.x += (dx / dist) * stepLen; pet.y += (dy / dist) * stepLen;
        if (Math.abs(dx) > 0.2) pet.facing = dx > 0 ? 1 : -1;
        pet.moving = true;
      } else {
        pet.x = bedSpot[0]; pet.y = bedSpot[1]; pet.facing = 1; pet.moving = false;
      }
      return;
    }
    if (pet.wait > 0) {
      pet.wait -= dt; pet.moving = false;
      if (simTime >= pet.nextSmokeAt) {
        pet.smoking = true; pet.smokeT = 0; pet.smokeEnds = simTime + 4.2 + Math.random() * 1.8;
        return;
      }
      if (simTime >= pet.nextRestAt) { pet.resting = true; pet.restUntil = simTime + 7 + Math.random() * 5; }
      return;
    }
    const spots = headPetSpots();
    const dest = spots[pet.target % spots.length];
    const dx = dest[0] - pet.x; const dy = dest[1] - pet.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.8) {
      pet.x = dest[0]; pet.y = dest[1]; pet.moving = false;
      pet.wait = 2.2 + Math.random() * 2.6;
      pet.target = (pet.target + 1 + Math.floor(Math.random() * Math.max(1, spots.length - 1))) % spots.length;
      pet.happy = Math.random() < 0.4;
      if (simTime >= pet.nextRestAt) { pet.resting = true; pet.restUntil = simTime + 7 + Math.random() * 5; }
      return;
    }
    const speed = 10;
    pet.x += (dx / dist) * speed * dt; pet.y += (dy / dist) * speed * dt;
    if (Math.abs(dx) > 0.2) pet.facing = dx > 0 ? 1 : -1;
    pet.moving = true; pet.happy = false;
  }

  // ----- The Dancing Joint Mascot -----
  function headMascotSpots() {
    return Array.isArray(layout.mascotSpots) && layout.mascotSpots.length ? layout.mascotSpots : layout.petSpots || [[120, 64]];
  }
  function makeHeadMascot() {
    const spots = headMascotSpots();
    return { x: spots[0][0], y: spots[0][1], facing: 1, phase: 0.4, moving: false, target: spots.length > 1 ? 1 : 0, wait: 1.2 };
  }
  // The mascot walks between open floor spots, then stops to dance for a moment before moving on.
  function updateMascot(dt) {
    if (!mascot) return;
    mascot.phase += dt;
    if (!state || (state.upgrades.headMascot || 0) <= 0) { mascot.moving = false; return; }
    const spots = headMascotSpots();
    if (mascot.wait > 0) { mascot.wait -= dt; mascot.moving = false; return; }
    const dest = spots[mascot.target % spots.length];
    const dx = dest[0] - mascot.x; const dy = dest[1] - mascot.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.8) {
      mascot.x = dest[0]; mascot.y = dest[1]; mascot.moving = false;
      mascot.wait = 1.5 + Math.random() * 1.8;
      mascot.target = (mascot.target + 1 + Math.floor(Math.random() * Math.max(1, spots.length - 1))) % spots.length;
      return;
    }
    const speed = 12;
    mascot.x += (dx / dist) * speed * dt; mascot.y += (dy / dist) * speed * dt;
    if (Math.abs(dx) > 0.2) mascot.facing = dx > 0 ? 1 : -1;
    mascot.moving = true;
  }
  function drawHeadMascot(gc, time) {
    if (!state || (state.upgrades.headMascot || 0) <= 0 || !mascot) return;
    drawDancingJoint(gc, mascot.x, mascot.y, mascot.facing, mascot.phase, mascot.moving, time);
  }

  function drawGuestBag(gc, x, y, facing) {
    const bx = Math.round(x) + (facing >= 0 ? 4 : -8);
    roomPx(gc, bx, Math.round(y) - 8, 5, 5, '#d9b98a');
    roomPx(gc, bx, Math.round(y) - 8, 5, 1, '#f0d9b0');
    roomPx(gc, bx + 1, Math.round(y) - 10, 3, 2, '#b98f61');
  }

  // ----- Decor upgrades -----

  // Head shop decor: fairy lights, a leafy plant, and a striped door mat (lv 1);
  // a tie-dye wall hanging and a jar shelf (lv 2); paper lanterns and a second plant (lv 3).
  function drawHeadDecor(gc, time) {
    if (!state || !state.head) return;
    const lvl = state.upgrades.headDecor || 0;
    if (lvl <= 0) return;
    const d = layout.decor;
    if (!d) return;
    const t = time || 0;
    // Lv 1: warm fairy lights along the top of the wall.
    const [la, lb] = d.lights;
    for (let x = la; x <= lb; x += 1) roomPx(gc, x, 3 + Math.round(Math.sin(x * 0.3) * 1.4), 1, 1, '#8a6a4e');
    for (let x = la + 5, k = 0; x < lb - 2; x += 9, k += 1) {
      const yy = 4 + Math.round(Math.sin(x * 0.3) * 1.4);
      const on = Math.sin(t * 1.9 + k * 1.2) > -0.45;
      if (on) roomDisc(gc, x + 1, yy + 1, 3, 'rgba(255,224,138,0.16)');
      roomPx(gc, x, yy, 2, 2, on ? '#ffe08a' : '#c9a35a');
      if (on) roomPx(gc, x, yy, 1, 1, '#fff6cf');
    }
    // Striped welcome mat at the door.
    const m = d.mat;
    for (let i = 0; i < m.w; i += 4) roomPx(gc, m.x + i, m.y, Math.min(3, m.w - i), m.h, (i / 4) % 2 ? '#f0e4c8' : '#7fb0a4');
    roomPx(gc, m.x, m.y, m.w, 1, 'rgba(255,255,255,0.22)');
    roomPx(gc, m.x, m.y + m.h - 1, m.w, 1, 'rgba(60,40,20,0.25)');
    // Leafy floor plants in terracotta pots.
    const plants = lvl >= 3 ? d.plants : [d.plants[0]];
    for (const [px, py] of plants) {
      roomPx(gc, px - 3, py + 7, 14, 2, 'rgba(60,40,20,0.18)');
      roomPx(gc, px, py, 9, 7, '#b5674b');
      roomPx(gc, px, py, 9, 1, '#d4856a');
      roomPx(gc, px + 1, py + 3, 7, 1, '#9c5a3f');
      roomPx(gc, px + 1, py + 7, 7, 1, '#8f4a36');
      roomPx(gc, px + 4, py - 6, 1, 7, '#5f8a52');
      roomDisc(gc, px + 4, py - 7, 4, '#6f9c5e');
      roomDisc(gc, px + 1, py - 3, 3, '#8fbf7a');
      roomDisc(gc, px + 7, py - 4, 3, '#7fae6b');
      roomPx(gc, px + 3, py - 10, 1, 2, '#8fbf7a');
      roomPx(gc, px + 6, py - 8, 2, 1, '#a9d193');
      roomPx(gc, px + 1, py - 6, 1, 2, '#7fae6b');
    }
    if (lvl >= 2) {
      // Tie-dye wall hanging on a wooden dowel, with tassels.
      const h = d.hang;
      const hx = h.x + Math.floor(h.w / 2);
      const hy = h.y + 2 + Math.floor((h.h - 1) / 2);
      roomPx(gc, h.x - 1, h.y, h.w + 2, 2, '#8a5a36');
      roomPx(gc, h.x - 1, h.y, h.w + 2, 1, '#b5774c');
      roomRound(gc, h.x, h.y + 2, h.w, h.h - 1, '#f6ead6', 1);
      roomDisc(gc, hx, hy, 4, '#d9856a');
      roomDisc(gc, hx, hy, 2, '#e8b95c');
      roomPx(gc, hx - 1, hy, 3, 1, '#7fb0a4');
      roomPx(gc, h.x + 2, h.y + 3, 1, 2, '#b58ac9');
      roomPx(gc, h.x + h.w - 3, h.y + 3, 1, 2, '#b58ac9');
      roomPx(gc, h.x + 2, h.y + h.h - 2, 1, 2, '#7fb0a4');
      roomPx(gc, h.x + h.w - 3, h.y + h.h - 2, 1, 2, '#d9856a');
      for (let i = 1; i < h.w; i += 3) roomPx(gc, h.x + i, h.y + h.h + 1, 1, 2, '#e0c9a4');
      // Little wall shelf of jars above the papers shelf.
      const s = d.shelf;
      roomPx(gc, s.x, s.y + 5, s.w, 2, '#8a5a36');
      roomPx(gc, s.x, s.y + 5, s.w, 1, '#b5774c');
      const jarCols = ['#7fb0a4', '#e8b95c', '#c96a52', '#9ab79a', '#b58ac9'];
      for (let i = 0, k = 0; i + 5 < s.w; i += 6, k += 1) {
        const jx = s.x + 2 + i;
        roomPx(gc, jx, s.y + 2, 4, 1, '#b98a55');
        roomPx(gc, jx, s.y + 3, 4, 2, 'rgba(232,241,228,0.85)');
        roomPx(gc, jx + 1, s.y + 3, 2, 2, jarCols[k % jarCols.length]);
      }
    }
    if (lvl >= 3) {
      // Paper lanterns in warm colors hanging from the top of the wall.
      const cols = ['#f2a868', '#ec96a8', '#a6c49b'];
      d.lanterns.forEach((lx, i) => {
        const sw = Math.round(Math.sin(t * 1.1 + i * 1.6) * 1.2);
        const bx = lx + sw;
        roomDisc(gc, bx, 9, 6, 'rgba(255,214,140,0.18)');
        roomPx(gc, lx, 0, 1, 5, '#6b5a3f');
        roomPx(gc, bx - 2, 5, 5, 1, '#7a5638');
        roomRound(gc, bx - 3, 6, 7, 6, cols[i % 3], 2);
        roomPx(gc, bx - 2, 7, 5, 1, '#fff1d6');
        roomPx(gc, bx - 2, 8, 1, 2, '#fff1d6');
        roomPx(gc, bx + 2, 8, 1, 2, '#fff1d6');
        roomPx(gc, bx, 12, 1, 2, '#c97a58');
      });
    }
  }

  // ----- Drawing -----

  function drawWorld(gc, time, staticMode) {
    if (!state || !state.head) return;
    const L = layout;
    // Fixtures stay lit only when built.
    const open = headShopBuilt(state) ? headOpenFixtures(state) : [];
    for (const id of HEAD_FIXTURE_ORDER) {
      const f = L.fixtures[id];
      if (!f) continue;
      if (!open.includes(id)) {
        roomPx(gc, f.x, f.y + f.h - 14, f.w, 14, 'rgba(120,95,70,0.28)');
        roomText(gc, 'SOON', f.x + 4, f.y + f.h - 9, 'rgba(90,70,50,0.5)');
        continue;
      }
      drawFixtureBody(gc, id, f, headShelfCount(state, id));
    }
    drawCounter(gc);
    drawStorage(gc, time);
    drawTruck(gc, time);
    // Nibbles' bed sits on the open floor by the counter once he moves in.
    if (headShopBuilt(state) && (state.upgrades.headPet || 0) > 0 && L.petBed) roomPetBed(gc, L.petBed[0], L.petBed[1], time);
    const c = L.counter;
    const cashierKey = headShopBuilt(state) && (state.upgrades.hsCashier || 0) > 0 ? 'hsCashier' : null;
    const stockerKey = headShopBuilt(state) && (state.upgrades.hsStocker || 0) > 0 ? 'hsStocker' : null;
    const stockerPos = stockerPosition(staticMode ? Date.now() : time);
    if (staticMode) {
      if (cashierKey) drawPerson(gc, c.staff[0], c.staff[1], { ...workerLook(cashierKey), facing: 1, moving: false, phase: 0.4, arm: { dx: 3, dy: 0 }, idle: null });
      if (stockerKey) drawPerson(gc, stockerPos.pos[0], stockerPos.pos[1], { ...workerLook(stockerKey), facing: 1, moving: false, phase: 0.8, idle: null });
      if ((state.upgrades.headPet || 0) > 0 && pet) drawHeadPet(gc, 0);
      drawHeadMascot(gc, 0);
      return;
    }
  }

  function drawActors(gc, time, now) {
    if (!state || !state.head) return;
    const L = layout;
    const cashierKey = headShopBuilt(state) && (state.upgrades.hsCashier || 0) > 0 ? 'hsCashier' : null;
    const stockerKey = headShopBuilt(state) && (state.upgrades.hsStocker || 0) > 0 ? 'hsStocker' : null;
    // Draw guests, crew, and Nibbles sorted by y, so whoever stands lower on screen overlaps whoever is behind.
    const paying = cashierKey ? cashierPaying() > 0 : false;
    if (cashierKey) stepIdle(cashierActor, 0.016, !paying);
    const stockerInfo = stockerKey ? stockerPosition(now) : null;
    if (stockerKey) stepIdle(stockerActor, 0.016, !stockerInfo.moving && !stockerInfo.carrying);
    const petOn = (state.upgrades.headPet || 0) > 0 && pet;
    const mascotOn = (state.upgrades.headMascot || 0) > 0 && mascot;
    const sorted = Array.from(guestActors.values()).map((a) => ({ y: a.y, a }));
    if (petOn) sorted.push({ y: pet.y, pet: true });
    if (mascotOn) sorted.push({ y: mascot.y, mascot: true });
    if (cashierKey) sorted.push({ y: L.counter.staff[1], cashier: true });
    if (stockerKey) sorted.push({ y: stockerInfo.pos[1], stocker: true });
    sorted.sort((a, b) => a.y - b.y);
    for (const item of sorted) {
      if (item.pet) { drawHeadPet(gc, time); continue; }
      if (item.mascot) { drawHeadMascot(gc, time); continue; }
      if (item.cashier) {
        drawPerson(gc, L.counter.staff[0], L.counter.staff[1], { ...workerLook(cashierKey), facing: 1, moving: false, phase: simTime, arm: paying ? { dx: 4, dy: 0 } : null, idle: paying ? null : idleProp(cashierActor) });
        continue;
      }
      if (item.stocker) {
        const home = L.storage.spot;
        const facing = Math.abs(stockerInfo.pos[0] - home[0]) > 0.5 ? (stockerInfo.pos[0] >= home[0] ? 1 : -1) : 1;
        drawPerson(gc, stockerInfo.pos[0], stockerInfo.pos[1], { ...workerLook(stockerKey), facing, moving: stockerInfo.moving, phase: simTime, carrying: stockerInfo.carrying, idle: stockerInfo.moving || stockerInfo.carrying ? null : idleProp(stockerActor) });
        continue;
      }
      const a = item.a;
      const guest = a.guest;
      if (!guest) continue;
      const look = guest.look | 0;
      const idle = a.exiting ? null : idleProp(a);
      const special = guest.specialId ? getSpecialGuest(guest.specialId) : null;
      const sprite = special
        ? { special: special.id, facing: a.facing, moving: a.moving, phase: a.phase, idle, seed: a.seed }
        : { ...headGuestSprite(look, a.facing, a.moving, a.phase), idle, seed: a.seed };
      drawCustomerFigure(gc, a.x, a.y, sprite);
      const leaving = guest.state === 'leaving';
      if (!leaving && !a.exiting && guest.picked && guest.picked.length) drawGuestBag(gc, a.x, a.y, a.facing);
      // Patience bubble while waiting in line.
      if (!a.exiting && guest.state === 'waiting' && guest.queuedAt != null) {
        const left = clamp(1 - (now - guest.queuedAt) / HEAD_PATIENCE_MS, 0, 1);
        const bx = Math.round(a.x) - 5; const by = Math.round(a.y) - 19;
        roomPx(gc, bx, by, 11, 3, 'rgba(47,58,46,0.5)');
        if (left > 0.02) roomPx(gc, bx + 1, by + 1, Math.max(1, Math.round(9 * left)), 1, left > 0.4 ? '#ffe08a' : '#f08a78');
      }
    }
  }

  function drawFx(gc) {
    for (const p of particles) {
      gc.globalAlpha = clamp(p.life / p.max, 0, 1);
      roomPx(gc, p.x, p.y, 1, 1, p.color);
    }
    gc.globalAlpha = 1;
    for (const f of floats) {
      gc.globalAlpha = clamp(f.life / f.max, 0, 1);
      const tw = roomTextWidth(f.text);
      roomText(gc, f.text, f.x - tw / 2, f.y, 'rgba(47,58,46,0.55)');
      roomText(gc, f.text, f.x - tw / 2, f.y - 1, f.color);
    }
    gc.globalAlpha = 1;
    for (const h of hearts) {
      gc.globalAlpha = clamp(h.life / 0.5, 0, 1);
      drawHeart(gc, Math.round(h.x), Math.round(h.y));
    }
    gc.globalAlpha = 1;
  }

  function updateAria() {
    if (!state) return;
    const t = performance.now();
    if (t - lastAriaAt < 900) return;
    lastAriaAt = t;
    let label = 'Head shop. ';
    if (!headShopBuilt(state)) label += 'The head shop is not built.';
    else {
      const parts = headOpenFixtures(state).map((id) => `${HEAD_FIXTURES[id].short}: ${headShelfCount(state, id)}`);
      label += `Shelves: ${parts.join(', ')}. Back room: ${headStorageTotal(state)} of ${HEAD_STORAGE_CAP} items.`;
      if (!headShopActive(state)) label += ' Hire a cashier and a stocker to open the shop.';
      else {
        const waiting = (state.head.guests || []).filter((guest) => guest.state === 'waiting').length;
        label += ` ${waiting} guest${waiting === 1 ? '' : 's'} waiting to pay.`;
      }
      if ((state.upgrades.headPet || 0) > 0) label += ' Nibbles the hamster pads around the shop.';
      if ((state.upgrades.headMascot || 0) > 0) label += ' The Dancing Joint mascot dances around the shop.';
      const status = state.head.truck.status;
      if (status === 'coming') label += ' A truck load is on the way.';
      else if (status === 'here') label += ' The truck is at the dock.';
    }
    if (label !== lastAria) { lastAria = label; canvas.setAttribute('aria-label', label); }
  }

  // The fixtures, counter, workers, and truck can be tapped.
  function tapTargets() {
    if (!state) return [];
    const out = [];
    const L = layout;
    if (headShopBuilt(state)) {
      for (const id of headOpenFixtures(state)) {
        const f = L.fixtures[id];
        if (f) out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, r: 12, key: id === 'drinks' ? 'headDrinks' : id === 'glass' ? 'headGlass' : 'headshop' });
      }
      out.push({ x: L.counter.x + L.counter.w / 2, y: L.counter.y + L.counter.h / 2, r: 12, key: 'hsCashier' });
      const c = L.counter.staff;
      if ((state.upgrades.hsCashier || 0) > 0) out.push({ x: c[0], y: c[1] - 8, r: 12, key: 'hsCashier' });
      if ((state.upgrades.hsStocker || 0) > 0) {
        const info = stockerPosition(Date.now());
        out.push({ x: info.pos[0], y: info.pos[1] - 8, r: 12, key: 'hsStocker' });
      }
      if ((state.upgrades.headPet || 0) > 0 && pet) out.push({ x: pet.x, y: pet.y - 5, r: 12, key: 'headPet' });
      if ((state.upgrades.headMascot || 0) > 0 && mascot) out.push({ x: mascot.x, y: mascot.y - 6, r: 12, key: 'headMascot' });
      out.push({ x: L.truck.x + L.truck.w / 2, y: L.truck.y + L.truck.h / 2, r: 12, key: 'headshop' });
    }
    return out;
  }
  function onCanvasClick(ev) {
    if (!state) return;
    const point = roomPointFromEvent(ev, canvas, layout);
    const tap = point ? nearestTapTarget(point, tapTargets(), tapMinRadius(canvas, layout)) : null;
    if (tap) {
      ev.stopPropagation();
      if (tap.key === 'headPet') {
        tapHeadPet();
        return;
      }
      openTapTarget(tap);
    }
  }
  function onCanvasMove(ev) {
    if (!state) return;
    const point = roomPointFromEvent(ev, canvas, layout);
    canvas.style.cursor = point && nearestTapTarget(point, tapTargets(), tapMinRadius(canvas, layout)) ? 'pointer' : 'default';
  }

  function drawFrame(staticMode) {
    if (!g || !bg) return;
    const time = staticMode ? 0 : simTime;
    const gc = g;
    gc.imageSmoothingEnabled = false;
    gc.clearRect(0, 0, layout.W, layout.H);
    gc.drawImage(bg, 0, 0);
    drawHeadShopSign(gc);
    drawHeadDecor(gc, staticMode ? 0 : time);
    drawWorld(gc, staticMode ? Date.now() : time, staticMode);
    if (!state || staticMode) return;
    drawActors(gc, time, Date.now());
    drawFx(gc);
  }

  function update(dt) {
    simTime += dt;
    stepGuests(dt);
    updateHeadPet(dt);
    updateMascot(dt);
    for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.grav || 0) * dt; p.life -= dt; }
    if (particles.some((p) => p.life <= 0)) particles = particles.filter((p) => p.life > 0);
    for (const f of floats) { f.y -= 9 * dt; f.life -= dt; }
    if (floats.some((f) => f.life <= 0)) floats = floats.filter((f) => f.life > 0);
    for (const h of hearts) { h.y -= 7 * dt; h.life -= dt; }
    if (hearts.some((h) => h.life <= 0)) hearts = hearts.filter((h) => h.life > 0);
  }
  function frame(ts) {
    if (!running) return;
    rafId = requestAnimationFrame(frame);
    if (!wrap || !wrap.isConnected || !g || !bg) { lastTs = ts; return; }
    if (document.visibilityState === 'hidden') { lastTs = ts; return; }
    if (!lastTs) lastTs = ts;
    let dt = (ts - lastTs) / 1000;
    lastTs = ts;
    if (dt < 0) dt = 0;
    if (dt > 0.12) dt = 0.12;
    if (reduced) {
      if (dirty) { dirty = false; drawFrame(true); }
      return;
    }
    acc += dt;
    if (ts - lastDrawAt < 30) return;
    lastDrawAt = ts;
    const step = Math.min(0.1, acc);
    acc = 0;
    update(step);
    drawFrame(false);
    updateAria();
  }
  function onReduceChange() {
    reduced = !!(reduceMq && reduceMq.matches);
    acc = 0; lastDrawAt = 0; lastTs = 0; dirty = true;
    if (reduced) { lastAriaAt = 0; drawFrame(true); }
  }
  function mount(node) {
    wrap = node;
    if (canvas.parentNode !== wrap) wrap.appendChild(canvas);
    if (!reduceMq && window.matchMedia) {
      reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
      reduced = reduceMq.matches;
      if (reduceMq.addEventListener) reduceMq.addEventListener('change', onReduceChange);
    }
    if (window.ResizeObserver) {
      if (resizeObs) resizeObs.disconnect();
      resizeObs = new ResizeObserver(onResize);
      resizeObs.observe(wrap);
    }
    // A scene can mount more than once (title screen, then the shop), so keep one set of pointer listeners.
    canvas.removeEventListener('click', onCanvasClick);
    canvas.removeEventListener('pointermove', onCanvasMove);
    canvas.addEventListener('click', onCanvasClick);
    canvas.addEventListener('pointermove', onCanvasMove);
    onResize();
    if (!running) { running = true; lastTs = 0; rafId = requestAnimationFrame(frame); }
  }
  function refresh() { onResize(); dirty = true; }

  function onEvent(ev) {
    dirty = true;
    if (!ev || !layout) return;
    const L = layout;
    const cx = L.counter.x + L.counter.w / 2;
    if (ev.type === 'sale' && ev.coins > 0) {
      addFloat(cx + 8, L.counter.y - 4, `+${formatNumber(ev.coins)}`, '#ffe08a');
      sparkleAt(cx + 2, L.counter.y, '#ffe08a', 4 + Math.min(4, ev.items ? ev.items.length : 1), 7);
    } else if (ev.type === 'picked' && ev.fixtureId) {
      const f = L.fixtures[ev.fixtureId];
      if (f) sparkleAt(f.x + f.w / 2, f.y + f.h - 8, '#fff0c8', 3, 6);
    } else if (ev.type === 'soldOut') {
      const pos = guestPos(ev.guest);
      addFloat(pos[0], pos[1] - 18, 'SOLD OUT', '#ffd9d0');
    } else if (ev.type === 'walkout') {
      const pos = guestPos(ev.guest);
      addFloat(pos[0], pos[1] - 18, 'HMPH', '#ffd9d0');
    } else if (ev.type === 'filled') {
      const f = L.fixtures[ev.fixture];
      if (f) { addFloat(f.x + f.w / 2, f.y - 2, 'FULL', '#dff3d2'); sparkleAt(f.x + f.w / 2, f.y + f.h - 8, '#dff3d2', 4, 8); }
    } else if (ev.type === 'unloaded') {
      sparkleAt(L.storage.spot[0], L.storage.spot[1] - 2, '#f0d9b0', 4, 7);
    } else if (ev.type === 'truckArrived') {
      addFloat(L.truck.x + 18, L.truck.y - 10, 'TRUCK', '#dff3d2');
    } else if (ev.type === 'payStart') {
      sparkleAt(cx + 8, L.counter.y + 6, '#fff0c8', 2, 4);
    }
  }
  function onReset() {
    if (!layout) return;
    resetSim();
    if (reduced) drawFrame(true);
  }
  function sync(now) {
    if (reduced && now - lastStatic > 1500) { lastStatic = now; dirty = true; }
  }
  return { mount, onEvent, onReset, refresh, sync, pace: guestPace };
}

const headshop = createHeadShopScene();

// ---------------------------------------------------------------------------
// Garden Lounge: a fenced golden-hour patio with a koi pond, fish food machine, tip jar, and cozy guests
// ---------------------------------------------------------------------------

const LOUNGE_WIDE = {
  kind: 'wide', W: 280, H: 88, deckY: 23,
  sign: { x: 105, y: 2, w: 70, h: 9 },
  stringAnchors: [4, 101, 179, 224], stringY: 7, sag: 7, lightPost: 224,
  door: { x: 152, y: 88, outY: 91 }, corridorY: 69,
  // Chairs sit beside the tables, outside the cloth, so a seated guest is never tucked under it.
  // Seat pairs 0-1 and 2-3 share a table. Seats 4-5 are on the bench by the tip jar.
  seats: [
    { x: 97, y: 59, dir: 1, table: 0 }, { x: 135, y: 59, dir: -1, table: 0 },
    { x: 172, y: 58, dir: 1, table: 1 }, { x: 210, y: 58, dir: -1, table: 1 },
    { x: 23, y: 51, dir: 1, bench: true }, { x: 36, y: 51, dir: -1, bench: true },
  ],
  tables: [
    { cx: 116, topY: 51, w: 26, h: 8, legY: 65, cloth: 0 },
    { cx: 191, topY: 50, w: 26, h: 8, legY: 64, cloth: 1 },
  ],
  pond: { cx: 48, cy: 72, rx: 39, ry: 10 },
  // Moved below table A so the left chair never covers it. Feed spots sit by the machine and the pond.
  machine: { x: 112, y: 75, w: 13, h: 11 }, foodSign: { x: 108, y: 66 },
  feedSpots: [[96, 84], [106, 84], [134, 84]], smokeSpots: [[234, 69], [218, 83], [250, 77]], viewSpots: [[67, 60], [79, 61], [72, 86]],
  // Bench guests walk around the right side of the pond and along the strip in front of the tip jar.
  seatLanes: { 4: { x: 96, y: 57 }, 5: { x: 96, y: 57 } },
  tipJar: { x: 55, y: 38 },
  tree: { trunkX: 268, trunkTop: 36, cx: 255, cy: 25, rx: 25, ry: 16 },
  fireBowl: { x: 150, y: 44 }, lanterns: [46, 212], hangPlants: [8, 97], chime: { x: 181, top: 0 },
  decorPots: [[5, 37], [72, 39]], bench: { x: 14, y: 40, w: 31, h: 8 }, smokeStump: [238, 67], monkey: { x: 239, y: 38 },
};

const LOUNGE_COMPACT = {
  kind: 'compact', W: 176, H: 108, deckY: 23,
  sign: { x: 53, y: 2, w: 69, h: 9 },
  stringAnchors: [3, 50, 125, 139], stringY: 7, sag: 4, lightPost: 139,
  door: { x: 98, y: 108, outY: 111 }, corridorY: 83,
  seats: [
    { x: 50, y: 70, dir: 1, table: 0 }, { x: 85, y: 70, dir: -1, table: 0 },
    { x: 98, y: 70, dir: 1, table: 1 }, { x: 133, y: 69, dir: -1, table: 1 },
    { x: 9, y: 72, dir: 1, bench: true }, { x: 19, y: 72, dir: -1, bench: true },
  ],
  tables: [
    { cx: 68, topY: 66, w: 24, h: 7, legY: 80, cloth: 0 },
    { cx: 116, topY: 65, w: 24, h: 7, legY: 79, cloth: 1 },
  ],
  pond: { cx: 40, cy: 95, rx: 35, ry: 9 },
  machine: { x: 84, y: 86, w: 12, h: 12 }, foodSign: { x: 81, y: 76 },
  feedSpots: [[88, 104], [74, 103], [75, 83]], smokeSpots: [[148, 96], [134, 92], [159, 98]], viewSpots: [[50, 85], [38, 85], [28, 85]],
  tipJar: { x: 36, y: 57 },
  tree: { trunkX: 170, trunkTop: 44, cx: 162, cy: 27, rx: 18, ry: 15 },
  fireBowl: { x: 146, y: 54 }, lanterns: [27, 44], hangPlants: [6, 124], chime: { x: 88, top: 10 },
  decorPots: [[55, 47], [135, 80]], bench: { x: 3, y: 61, w: 23, h: 8 }, smokeStump: [152, 95], monkey: { x: 154, y: 36 },
  // This lane passes just above the pond rim and in front of the tip stand. Seat 0 uses it too.
  seatLanes: { 0: { x: 58, y: 81 }, 4: { x: 58, y: 81 }, 5: { x: 58, y: 81 } },
};
const LOUNGE_KOI_COLORS = [['#f0954e', '#d2722f'], ['#f6ead6', '#e0b89a'], ['#ef8a54', '#fff3e2'], ['#4a3a30', '#f0a45a'], ['#f2c25a', '#d98c3c'], ['#e8744a', '#fbe6cc']];

function createLoungeScene() {
  const canvas = document.createElement('canvas');
  canvas.className = 'room-canvas lounge-canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Garden Lounge');
  let wrap = null; let g = null; let layout = LOUNGE_WIDE; let bg = null;
  let running = false; let rafId = 0; let lastTs = 0; let lastDrawAt = 0; let acc = 0; let simTime = 0;
  let reduced = false; let dirty = true; let resizeObs = null; let reduceMq = null; let lastStatic = 0; let lastAriaAt = 0; let lastAria = '';
  let actors = new Map(); let particles = []; let floats = []; let hearts = []; let pellets = []; let ripples = [];
  let feedUntil = 0; let jarBounce = 0; let monkeyT = -1; const monkeyDur = 6.4;

  function resetSim() {
    actors = new Map(); particles = []; floats = []; hearts = []; pellets = []; ripples = [];
    feedUntil = 0; jarBounce = 0; monkeyT = -1; dirty = true;
  }

  function applyLayout(kind) {
    layout = kind === 'wide' ? LOUNGE_WIDE : LOUNGE_COMPACT;
    canvas.width = layout.W; canvas.height = layout.H;
    g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    bg = buildLoungeBg(layout);
    resetSim();
  }

  function onResize() {
    if (!wrap) return;
    const w = wrap.clientWidth;
    if (!w) return;
    const forced = wrap.dataset.layout;
    const kind = forced === 'wide' || forced === 'compact' ? forced : (w >= 470 ? 'wide' : 'compact');
    if (!bg || kind !== layout.kind) applyLayout(kind);
    dirty = true;
    if (reduced) drawFrame(true);
  }

  function buildLoungeBg(L) {
    const c = document.createElement('canvas'); c.width = L.W; c.height = L.H;
    const gc = c.getContext('2d');
    // Golden-hour sky above the fence, with low sun and thin clouds.
    const sky = ['#f8cd94', '#f6bc83', '#f0a982', '#e59882'];
    for (let y = 0; y < L.deckY; y += 1) roomPx(gc, 0, y, L.W, 1, sky[Math.min(sky.length - 1, Math.floor(y / 2))]);
    roomDisc(gc, Math.round(L.W * 0.2), 7, 6, 'rgba(255,236,186,0.85)');
    for (let i = 0; i < 5; i += 1) {
      const cx = Math.round((i * 59 + 17) % L.W);
      roomPx(gc, cx, 2 + (i % 2), 15, 1, 'rgba(255,244,224,0.45)');
      roomPx(gc, cx + 4, 1 + (i % 2), 8, 1, 'rgba(255,244,224,0.35)');
    }
    // Cream picket fence with warm rails and posts.
    roomPx(gc, 0, 8, L.W, 14, '#c9a374');
    for (let x = 0; x < L.W; x += 6) {
      roomPx(gc, x, 7, 5, 15, x % 12 === 0 ? '#ead2ae' : '#e2c59d');
      roomPx(gc, x, 7, 5, 1, '#f6e5c6');
      roomPx(gc, x + 4, 8, 1, 13, '#cfb087');
    }
    roomPx(gc, 0, 12, L.W, 2, '#c29a6b');
    roomPx(gc, 0, 12, L.W, 1, '#d9b485');
    roomPx(gc, 0, 19, L.W, 2, '#b58d60');
    for (let x = 24; x < L.W; x += 52) {
      roomPx(gc, x, 6, 4, 17, '#b18659'); roomPx(gc, x, 6, 4, 1, '#d8b183'); roomPx(gc, x + 3, 7, 1, 15, '#95704a');
    }
    // Climbing vines and tiny blossoms along the fence.
    for (let i = 0; i < 12; i += 1) {
      const vx = Math.round((i * 47 + 19) % L.W); const vy = 9 + (i % 4) * 2;
      roomPx(gc, vx, vy, 8, 1, i % 2 ? '#7fa96a' : '#6a965c');
      roomPx(gc, vx + 3, vy + 1, 5, 1, '#5d884f');
      roomPx(gc, vx + 5, vy - 1, 1, 1, '#96c47c');
      if (i % 3 === 0) { roomPx(gc, vx + 4, vy, 2, 1, '#f3a6b8'); roomPx(gc, vx + 5, vy - 1, 1, 1, '#ffe2c2'); }
      if (i % 4 === 1) { roomPx(gc, vx + 1, vy + 1, 1, 1, '#ffe08a'); }
    }
    // Warm wooden deck with long plank lines and offset joints.
    roomPx(gc, 0, L.deckY, L.W, L.H - L.deckY, '#c99b69');
    roomPx(gc, 0, L.deckY, L.W, 2, '#e2bc8a');
    roomPx(gc, 0, L.deckY + 2, L.W, 1, '#9d7449');
    for (let y = L.deckY + 7; y < L.H; y += 7) {
      roomPx(gc, 0, y, L.W, 1, '#b48759');
      roomPx(gc, 0, y + 1, L.W, 1, '#d3a877');
      const off = ((y - L.deckY) / 7 | 0) % 2 ? 16 : 0;
      for (let x = 10 + off; x < L.W; x += 34) roomPx(gc, x, y + 1, 1, 6, '#b98d5e');
    }
    for (let i = 0; i < 26; i += 1) roomPx(gc, (i * 37 + 13) % L.W, L.deckY + 5 + ((i * 23 + 7) % (L.H - L.deckY - 7)), 2, 1, '#d9b07e');
    // Dappled golden light across the deck.
    roomEllipse(gc, Math.round(L.W * 0.43), Math.round(L.H * 0.62), Math.round(L.W * 0.2), Math.round(L.H * 0.11), 'rgba(255,228,166,0.10)');
    roomEllipse(gc, Math.round(L.W * 0.74), Math.round(L.H * 0.78), Math.round(L.W * 0.15), Math.round(L.H * 0.09), 'rgba(255,228,166,0.08)');
    // Door mat at the open entrance.
    const dx = L.door.x; const dy = L.door.inside ? L.door.inside[1] : L.door.outY - 11;
    roomPx(gc, dx - 8, Math.min(L.H - 5, dy - 1), 16, 5, '#a77a52');
    roomPx(gc, dx - 7, Math.min(L.H - 4, dy), 14, 3, '#c79b6a');
    roomPx(gc, dx - 6, Math.min(L.H - 4, dy), 1, 3, '#e8c69a'); roomPx(gc, dx + 5, Math.min(L.H - 4, dy), 1, 3, '#e8c69a');
    // Hand-painted GARDEN LOUNGE sign hung on the fence.
    const s = L.sign;
    roomPx(gc, s.x + 10, 0, 1, s.y, '#7a5638'); roomPx(gc, s.x + s.w - 11, 0, 1, s.y, '#7a5638');
    roomRound(gc, s.x - 2, s.y - 1, s.w + 4, s.h + 3, 'rgba(60,35,15,0.25)', 3);
    roomRound(gc, s.x - 2, s.y - 2, s.w + 4, s.h + 2, '#7b5233', 3);
    roomRound(gc, s.x, s.y, s.w, s.h - 2, '#f8e8c8', 2);
    roomPx(gc, s.x + 3, s.y, s.w - 6, 1, '#fff6e2');
    roomPx(gc, s.x + 3, s.y + s.h - 4, s.w - 6, 1, '#e2cba4');
    const label = 'GARDEN LOUNGE';
    const tw = roomTextWidth(label);
    roomText(gc, label, s.x + Math.floor((s.w - tw) / 2), s.y + 3, '#d6c19b');
    roomText(gc, label, s.x + Math.floor((s.w - tw) / 2), s.y + 2, '#4f6b3e');
    // Little leaf and flower marks on the sign ends.
    roomPx(gc, s.x + 3, s.y + 4, 2, 1, '#7fa96a'); roomPx(gc, s.x + 5, s.y + 5, 1, 1, '#7fa96a');
    roomPx(gc, s.x + s.w - 5, s.y + 4, 2, 1, '#f3a6b8'); roomPx(gc, s.x + s.w - 5, s.y + 5, 1, 1, '#ffe08a');
    return c;
  }

  // ----- Small scene helpers -----
  function addFloat(x, y, text, color) { if (floats.length < 10) floats.push({ x: Math.round(x), y: Math.round(y), text: String(text), color, life: 1.6, max: 1.6 }); }
  function addHeart(x, y) { if (hearts.length < 24) hearts.push({ x: Math.round(x), y: Math.round(y), life: 1.15, vx: (Math.random() - 0.5) * 7 }); }
  function addRipple(x, y) { if (ripples.length < 22) ripples.push({ x: x + (Math.random() - 0.5) * 5, y: y + (Math.random() - 0.5) * 3, r: 1, life: 0.95, max: 0.95 }); }
  function sparkleAt(x, y, color, count, spread) {
    for (let i = 0; i < count; i += 1) {
      if (particles.length >= 70) return;
      particles.push({ x: x + (Math.random() - 0.5) * spread * 2, y: y + (Math.random() - 0.5) * spread, vx: (Math.random() - 0.5) * 12, vy: -7 - Math.random() * 10, grav: 16, life: 0.5 + Math.random() * 0.35, max: 0.85, color, size: Math.random() < 0.35 ? 2 : 1 });
    }
  }
  // Each walking action has nearby free spots. The engine picks a free spot number, and the guest walks to that one.
  function spotFor(guest) {
    const kind = guest.action || guest.spotKind;
    const list = kind === 'feed' ? layout.feedSpots : kind === 'smoke' ? layout.smokeSpots : kind === 'view' ? layout.viewSpots : null;
    if (list) return list[Math.abs(guest.spot | 0) % list.length] || list[0];
    return layout.seats[0];
  }
  function facingFor(guest, seat) {
    if (guest && (guest.spotKind === 'feed' || guest.spotKind === 'smoke' || guest.spotKind === 'view')) return -1;
    return seat.dir || 1;
  }
  function tableKeyForSeat(seat) {
    const s = seat | 0;
    return s >= 0 && s < 4 ? Math.floor(s / 2) : -1;
  }
  // True while someone is seated in the other chair at this guest's table. Chat needs a listener.
  function partnerAtTable(guest) {
    const table = tableKeyForSeat(guest.seat);
    if (table < 0 || !state?.lounge) return false;
    return (state.lounge.guests || []).some((o) => o && o.id !== guest.id && tableKeyForSeat(o.seat) === table
      && o.atSeat && (o.state === 'act' || o.state === 'linger' || o.state === 'waitChat'));
  }
  // Walking guests take the open lane below the tables, so they go around the cloth instead of through it.
  function lanePath(a, x, y) {
    const c = layout.corridorY;
    return [[a.x, c], [x, c], [x, y]];
  }

  function ensureActor(guest) {
    let a = actors.get(guest.id);
    if (!a) {
      const seat = layout.seats[guest.seat] || layout.seats[0];
      const walkIn = guest.state === 'arrive';
      const atSeat = Boolean(guest.atSeat) || guest.state === 'sit' || guest.state === 'toSeat' || guest.state === 'waitChat';
      const start = (guest.state === 'toAction' || (!atSeat && !walkIn)) ? spotFor(guest) : [seat.x, seat.y];
      a = {
        id: guest.id, guest, x: walkIn ? layout.door.x : start[0], y: walkIn ? layout.door.outY : start[1],
        facing: seat.dir || 1, phase: (guest.id * 0.63) % 3, moving: false, path: [], goal: '',
        bubbleT: 0, bubbleNext: 0.25 + Math.random() * 0.5, bubbleKind: 'heart', feedBurst: 0, pelletTick: 0, actAt: simTime, exiting: false,
      };
      actors.set(guest.id, a);
    }
    a.guest = guest;
    return a;
  }

  // ----- Back-of-house props -----

  function drawAmbientBack(gc, time) {
    const W = layout.W; const H = layout.H;
    // Drifting petals and a few soft green leaves.
    for (let i = 0; i < 6; i += 1) {
      const q = (time * 0.035 + i * 0.17) % 1;
      const x = ((i * 53 + 21) + Math.sin(time * 0.9 + i * 1.9) * 10 + q * 16) % (W - 3);
      const y = 24 + q * (H - 30);
      roomPx(gc, x, y, 2, 1, i % 3 === 0 ? '#f6b8c8' : i % 3 === 1 ? '#fbe0c0' : '#f2d69a');
      roomPx(gc, x + 1, y + 1, 1, 1, 'rgba(255,255,255,0.35)');
    }
    for (let i = 0; i < 3; i += 1) {
      const q = (time * 0.05 + i * 0.31) % 1;
      const x = ((i * 79 + 46) - q * 24 + Math.sin(time * 1.2 + i * 2.2) * 8 + W) % (W - 4);
      const y = 26 + q * (H - 34);
      roomPx(gc, x, y, 3, 1, i % 2 ? '#8fbf7a' : '#d9b26a');
      roomPx(gc, x + 1, y + 1, 1, 1, '#6f9c5e');
    }
  }

  // One shared sway value for the canopy, so the monkey and the leaves around him move with the tree.
  function treeSwayAt(time) { return Math.round(Math.sin(time * 0.65) * 0.8 * 2) / 2; }
  function drawTree(gc, time, staticMode) {
    const tr = layout.tree; const sway = staticMode ? 0 : treeSwayAt(time);
    roomEllipse(gc, tr.trunkX, layout.H - 2, 11, 2, 'rgba(45,30,15,0.2)');
    // Trunk and roots. The trunk runs at the same width up into the canopy.
    const trunkUp = Math.min(tr.trunkTop, tr.cy + 2);
    roomPx(gc, tr.trunkX - 3, trunkUp, 6, layout.H - trunkUp, '#8a623e');
    roomPx(gc, tr.trunkX - 2, trunkUp, 2, layout.H - trunkUp, '#a67a50');
    roomPx(gc, tr.trunkX + 2, trunkUp, 1, layout.H - trunkUp, '#6f4d30');
    roomPx(gc, tr.trunkX - 5, layout.H - 5, 3, 4, '#8a623e'); roomPx(gc, tr.trunkX + 3, layout.H - 5, 3, 4, '#7a5536');
    roomPx(gc, tr.trunkX - 2, tr.trunkTop + 8, 1, 5, '#6f4d30'); roomPx(gc, tr.trunkX + 1, tr.trunkTop + 19, 1, 6, '#6f4d30'); roomPx(gc, tr.trunkX - 1, tr.trunkTop + 32, 1, 4, '#6f4d30');
    // Layered leafy canopy.
    const sc = tr.rx / 25;
    const blobs = [[0, 0, 16], [-16, 3, 11], [15, 4, 11], [-8, -8, 11], [9, -7, 10], [-20, -3, 7], [19, -2, 7], [0, 9, 11]];
    for (const [bx, by, br] of blobs) roomDisc(gc, tr.cx + bx * sc + sway, tr.cy + by * sc, br * sc, '#4f7a46');
    for (const [bx, by, br] of blobs.slice(0, 6)) roomDisc(gc, tr.cx + bx * sc - 2 * sc + sway, tr.cy + by * sc - 2 * sc, br * sc * 0.68, '#6a9a56');
    for (const [bx, by, br] of [[-6, -10, 5], [8, -8, 4], [-18, -2, 4], [15, 2, 3], [1, 4, 4]]) roomDisc(gc, tr.cx + bx * sc + sway, tr.cy + by * sc, br * sc, '#8fbf6d');
    // A few bright leaf glints and tiny blossoms.
    for (const [bx, by] of [[-11, -6], [3, -4], [13, 0], [-3, 7], [-18, 4]]) roomPx(gc, tr.cx + bx * sc + sway, tr.cy + by * sc, 2, 1, '#b1d58c');
    roomPx(gc, tr.cx - 9 * sc + sway, tr.cy + 2 * sc, 1, 1, '#f6b8c8'); roomPx(gc, tr.cx + 11 * sc + sway, tr.cy - 5 * sc, 1, 1, '#fbe0c0');
  }

  function drawStringLights(gc, time, deco) {
    if (deco < 1) return;
    const cols = deco >= 2 ? ['#ffd27a', '#ffb3a0', '#b9e0c0', '#fff0b8', '#f6c0dc'] : ['#ffd27a', '#fff0b8'];
    const a = layout.stringAnchors; const y0 = layout.stringY; const sag = layout.sag;
    // A tall wooden post holds the right end of the lights before the tree, so no bulb or wire touches the leaves.
    if (layout.lightPost != null) {
      const px = layout.lightPost; const bottom = layout.deckY + 1;
      roomPx(gc, px - 1, bottom, 3, 1, 'rgba(60,40,20,0.2)');
      roomPx(gc, px - 2, 3, 5, bottom - 3, '#9a7048');
      roomPx(gc, px - 2, 3, 2, bottom - 3, '#bd905f');
      roomPx(gc, px + 1, 3, 1, bottom - 3, '#7a5536');
      roomPx(gc, px - 3, 2, 7, 2, '#c49a68');
      roomPx(gc, px - 3, 2, 7, 1, '#e2bc8a');
      roomPx(gc, px - 1, 2, 3, 1, '#d9b07e');
    }
    for (let s = 0; s < a.length - 1; s += 1) {
      const x0 = a[s]; const x1 = a[s + 1]; const span = x1 - x0;
      const n = Math.max(2, Math.round(span / 10));
      let prev = null;
      for (let i = 0; i <= n; i += 1) {
        const t = i / n; const x = x0 + span * t; const y = y0 + sag * 4 * t * (1 - t);
        if (prev) roomLine(gc, prev[0], prev[1], x, y, '#6b4a30');
        prev = [x, y];
      }
      for (let i = 1; i < n; i += 1) {
        const t = i / n; const x = Math.round(x0 + span * t); const y = Math.round(y0 + sag * 4 * t * (1 - t));
        const col = cols[i % cols.length];
        const pulse = 0.11 + 0.035 * Math.sin(time * 1.7 + i + s * 2);
        roomDisc(gc, x + 1, y + 4, 4, `rgba(255,214,130,${pulse.toFixed(3)})`);
        roomPx(gc, x, y + 1, 1, 1, '#7b5a3e');
        roomPx(gc, x - 1, y + 2, 3, 3, col);
        roomPx(gc, x, y + 2, 1, 1, '#fff8dc');
        roomPx(gc, x - 1, y + 4, 3, 1, 'rgba(255,255,255,0.28)');
      }
    }
  }

  function drawHangPlant(gc, x, time, seed) {
    const sway = Math.round(Math.sin(time * 1.15 + seed * 1.7) * 0.8);
    roomPx(gc, x, 0, 5, 1, '#8a5a36'); roomPx(gc, x + 4, 0, 1, 3, '#8a5a36');
    roomPx(gc, x + 2, 1, 1, 2, '#7a5233');
    roomRound(gc, x - 1 + sway, 3, 7, 4, '#c9775a', 1);
    roomPx(gc, x - 1 + sway, 3, 7, 1, '#e29a76'); roomPx(gc, x + 4 + sway, 4, 1, 3, '#a85e44');
    for (let i = 0; i < 4; i += 1) {
      const vx = x - 2 + i * 2 + sway; const len = 5 + ((i * 2 + seed) % 4);
      roomPx(gc, vx, 7, 1, len, i % 2 ? '#5f8a52' : '#6f9c5e');
      roomPx(gc, vx + (i % 2 ? -1 : 1), 8 + (i % 3), 2, 1, i % 2 ? '#96c47c' : '#7fae6b');
      roomPx(gc, vx + (i % 2 ? -1 : 1), 8 + ((i + 2) % 4) + 2, 2, 1, '#8fbf7a');
      if (i === 1) roomPx(gc, vx - 1, 7 + len, 2, 1, '#f6b8c8');
    }
  }

  function drawWindChimes(gc, time) {
    if ((state?.upgrades?.loungeDecor || 0) < 3) return;
    const x = layout.chime.x; const top = layout.chime.top; const sway = Math.sin(time * 1.4) * 0.9;
    roomPx(gc, x, top, 1, 11, '#7a5638');
    roomPx(gc, x - 3, top + 10, 8, 1, '#b07a4c'); roomPx(gc, x - 3, top + 10, 1, 2, '#b07a4c'); roomPx(gc, x + 4, top + 10, 1, 2, '#b07a4c');
    for (let i = 0; i < 4; i += 1) {
      const tx = Math.round(x - 2 + i * 2 + sway * (1 + i * 0.25)); const len = 5 + (i % 2) * 2 + (i === 1 ? 1 : 0);
      roomPx(gc, tx, top + 11, 1, len, i % 2 ? '#d9c49c' : '#c2a978');
      roomPx(gc, tx, top + 11 + len, 1, 1, '#fff2c8');
    }
  }

  function drawPond(gc, time, staticMode) {
    const p = layout.pond; const cx = p.cx; const cy = p.cy; const rx = p.rx; const ry = p.ry;
    roomEllipse(gc, cx, cy + 2, rx + 5, ry + 4, 'rgba(55,38,18,0.2)');
    roomEllipse(gc, cx, cy + 1, rx + 5, ry + 4, '#a9987e');
    roomEllipse(gc, cx, cy, rx + 4, ry + 3, '#d6c7a8');
    roomEllipse(gc, cx, cy, rx + 1, ry + 1, '#7f7464');
    roomEllipse(gc, cx, cy, rx, ry, '#77b6b3');
    roomEllipse(gc, cx, cy + 2, rx - 3, ry - 2, '#5c9ca2');
    roomEllipse(gc, cx - 3, cy - 2, rx - 9, Math.max(2, ry - 5), '#6babb0');
    // Shimmering highlights.
    for (let i = 0; i < 5; i += 1) {
      const hx = cx - rx * 0.55 + i * rx * 0.28 + Math.sin(time * 1.3 + i * 2) * 4;
      const hy = cy - ry * 0.3 + (i % 2) * ry * 0.42;
      roomPx(gc, hx, hy, 5 + (i % 2) * 2, 1, 'rgba(220,246,240,0.35)');
    }
    // Koi gather near the feeding spot when a guest has a cup, and wander otherwise.
    const feedPoint = [cx + rx * 0.52, cy + 1];
    const remaining = feedUntil - time;
    const gather = (remaining > 0 && remaining < 4.4) ? clamp(Math.min(remaining / 0.7, (4.4 - remaining) / 0.7, 1), 0, 1) : 0;
    for (let i = 0; i < 6; i += 1) {
      const ang = time * (0.28 + (i % 3) * 0.05) + i * 1.57;
      const nx = cx + Math.cos(ang) * rx * 0.62;
      const ny = cy + Math.sin(ang * 1.25 + i) * ry * 0.46;
      const fa = time * 2.1 + i * 2.3;
      const gx = feedPoint[0] + Math.cos(fa + i) * (4 + (i % 3) * 2.4);
      const gy = feedPoint[1] + Math.sin(fa * 1.15 + i) * 2.6;
      const fx = Math.round(nx + (gx - nx) * gather); const fy = Math.round(ny + (gy - ny) * gather);
      const dir = (Math.cos(ang) * (1 - gather) + Math.sin(fa) * gather) >= 0 ? 1 : -1;
      const col = LOUNGE_KOI_COLORS[i % LOUNGE_KOI_COLORS.length];
      roomPx(gc, fx - 2, fy, 5, 2, col[0]);
      roomPx(gc, fx - 1, fy, 4, 1, col[1]);
      roomPx(gc, fx + (dir > 0 ? -3 : 3), fy, 2, 2, col[0]);
      roomPx(gc, fx + (dir > 0 ? 2 : -2), fy, 1, 1, '#2f2a26');
      if (i === 0) roomPx(gc, fx, fy + 1, 2, 1, 'rgba(255,255,255,0.45)');
    }
    // Expanding ripples from pellets hitting the water.
    for (const r of ripples) {
      const a = clamp(r.life / r.max, 0, 1);
      gc.save(); gc.strokeStyle = `rgba(230,248,242,${(a * 0.8).toFixed(3)})`; gc.lineWidth = 1;
      gc.beginPath(); gc.ellipse(Math.round(r.x), Math.round(r.y), r.r, Math.max(0.6, r.r * 0.42), 0, 0, Math.PI * 2); gc.stroke(); gc.restore();
    }
    // Lily pads and one pink lotus.
    const pads = [[-0.5, 0.08, 5], [-0.2, -0.38, 4], [0.28, 0.22, 5], [0.52, -0.25, 3]];
    for (let i = 0; i < pads.length; i += 1) {
      const [ox, oy, pr] = pads[i]; const bob = staticMode ? 0 : Math.round(Math.sin(time * 1.2 + i * 1.7) * 0.6);
      const px = Math.round(cx + ox * rx); const py = Math.round(cy + oy * ry + bob);
      roomEllipse(gc, px, py, pr, Math.max(1, Math.round(pr * 0.45)), '#6fa85e');
      roomPx(gc, px, py, Math.max(2, pr - 1), 1, '#93c174');
      roomPx(gc, px, py, 2, 1, '#5a8f52');
      if (i === 2) { roomPx(gc, px - 1, py - 2, 1, 2, '#fbe0ea'); roomPx(gc, px, py - 2, 1, 2, '#f6b8c8'); roomPx(gc, px + 1, py - 2, 1, 2, '#fbe0ea'); roomPx(gc, px, py - 1, 1, 1, '#ffe08a'); }
    }
    // Warm stones around the rim.
    const colors = ['#cbbba0', '#a99984', '#d9cab0', '#b8a78f'];
    for (let i = 0; i < 20; i += 1) {
      const a = (i / 20) * Math.PI * 2; const sx = Math.round(cx + Math.cos(a) * (rx + 3)); const sy = Math.round(cy + Math.sin(a) * (ry + 2.5));
      roomEllipse(gc, sx, sy, 3, 2, colors[i % colors.length]);
      roomPx(gc, sx - 1, sy - 1, 2, 1, 'rgba(255,250,236,0.35)');
    }
    // Tiny reeds at the pond edge.
    const rxs = cx - rx + 5;
    for (let i = 0; i < 3; i += 1) {
      const sway = staticMode ? 0 : Math.round(Math.sin(time * 1.5 + i) * 0.7);
      roomPx(gc, rxs + i * 2, cy - 9 + (i % 2), 1, 8, '#6f9c5e');
      roomPx(gc, rxs + i * 2 + sway, cy - 11 + (i % 2), 1, 2, '#8a623e');
    }
  }

  function drawBench(gc) {
    const b = layout.bench;
    roomEllipse(gc, b.x + b.w / 2, b.y + b.h + 3, b.w / 2 + 2, 2, 'rgba(45,30,15,0.18)');
    // Backrest.
    roomPx(gc, b.x + 2, b.y, 2, b.h, '#8f6338'); roomPx(gc, b.x + b.w - 4, b.y, 2, b.h, '#8f6338');
    roomPx(gc, b.x + 3, b.y, b.w - 6, 2, '#b9885a'); roomPx(gc, b.x + 3, b.y + 3, b.w - 6, 2, '#b9885a');
    roomPx(gc, b.x + 3, b.y, b.w - 6, 1, '#d9b07e'); roomPx(gc, b.x + 3, b.y + 3, b.w - 6, 1, '#d9b07e');
    // Seat and legs.
    roomPx(gc, b.x, b.y + 5, b.w, 3, '#a9794c'); roomPx(gc, b.x, b.y + 5, b.w, 1, '#d9b07e'); roomPx(gc, b.x, b.y + 7, b.w, 1, '#7a5233');
    roomPx(gc, b.x + 2, b.y + 8, 2, 3, '#8f6338'); roomPx(gc, b.x + b.w - 4, b.y + 8, 2, 3, '#8f6338');
  }

  // A roomy wooden plaque with a clear border around the 4-letter label.
  function drawSignPlaque(gc, x, y, label) {
    const w = 21; const h = 9;
    roomPx(gc, x, y, w, h, '#7b5233');
    roomPx(gc, x + 1, y + 1, w - 2, h - 2, '#fff1d6');
    roomPx(gc, x + 1, y + 1, w - 2, 1, '#fffaf0');
    roomPx(gc, x + 1, y + h - 2, w - 2, 1, '#e4cfab');
    const tw = roomTextWidth(label);
    roomText(gc, label, x + Math.floor((w - tw) / 2), y + 2, '#b8573c');
  }

  function drawTipStand(gc, time) {
    const t = layout.tipJar; const topY = t.y + 6;
    const bounce = jarBounce > 0 ? Math.round(Math.abs(Math.sin((0.6 - jarBounce) * 20)) * -1.2) : 0;
    roomEllipse(gc, t.x, topY + 11, 10, 2, 'rgba(45,30,15,0.18)');
    roomPx(gc, t.x - 8, topY + 2, 2, 9, '#8f6338'); roomPx(gc, t.x + 6, topY + 2, 2, 9, '#8f6338');
    roomPx(gc, t.x - 6, topY + 7, 12, 1, '#8f6338');
    roomPx(gc, t.x - 9, topY, 18, 2, '#a9794c'); roomPx(gc, t.x - 9, topY, 18, 1, '#d9b07e'); roomPx(gc, t.x - 9, topY + 2, 18, 1, '#7a5233');
    // Wide TIPS plaque, centered over the jar with 2 pixels of padding on each side.
    drawSignPlaque(gc, t.x - 10, t.y - 9, 'TIPS');
    roomPx(gc, t.x - 6, topY + 1, 12, 3, '#f2d18a'); roomPx(gc, t.x - 6, topY + 1, 12, 1, '#ffe8b0');
    // Glass jar with a few shiny coins.
    const jx = t.x - 3; const jy = t.y + bounce;
    roomRound(gc, jx, jy, 7, 8, 'rgba(205,232,226,0.92)', 1);
    roomPx(gc, jx + 1, jy + 4, 5, 3, 'rgba(242,209,138,0.95)');
    roomPx(gc, jx + 2, jy + 5, 1, 1, '#e8b84a'); roomPx(gc, jx + 4, jy + 4, 1, 1, '#e8b84a');
    roomPx(gc, jx, jy + 1, 1, 5, 'rgba(255,255,255,0.7)');
    roomPx(gc, jx - 1, jy - 1, 9, 1, '#b98a55'); roomPx(gc, jx, jy, 7, 1, '#8f6338');
    roomPx(gc, t.x - 1, jy - 1, 3, 1, '#e8c77a');
    if (jarBounce > 0) roomPx(gc, t.x + 5, jy - 4, 1, 1, '#fff2b8');
  }

  function drawMachine(gc, time) {
    const m = layout.machine; const baseY = m.y + m.h;
    const bob = Math.round(Math.sin(time * 2.2) * 0.5);
    // Roomier FOOD plaque on short posts above the machine. The layout places it so tables never clip it.
    const fs = layout.foodSign || { x: m.x + Math.floor(m.w / 2) - 10, y: m.y - 9 };
    drawSignPlaque(gc, fs.x, fs.y, 'FOOD');
    const postH = Math.max(2, m.y - (fs.y + 9));
    roomPx(gc, fs.x + 4, fs.y + 9, 1, postH, '#7b5233');
    roomPx(gc, fs.x + 16, fs.y + 9, 1, postH, '#7b5233');
    roomEllipse(gc, m.x + m.w / 2, baseY + 1, m.w / 2 + 2, 2, 'rgba(45,30,15,0.22)');
    // Teal cabinet with rounded top and glass window full of fish food flakes.
    roomRound(gc, m.x, m.y + 1, m.w, m.h - 1, '#4f7f78', 2);
    roomRound(gc, m.x, m.y, m.w, m.h - 3, '#5f968d', 2);
    roomPx(gc, m.x + 1, m.y, m.w - 2, 1, '#8cc0b4');
    roomPx(gc, m.x + 1, m.y + 1, 1, m.h - 4, '#7fb3a8');
    roomPx(gc, m.x + 2, m.y + 3, m.w - 4, m.h - 7, '#2f4b48');
    roomPx(gc, m.x + 3, m.y + 4, m.w - 6, m.h - 9, '#bfe0d6');
    roomPx(gc, m.x + 3, m.y + 4, m.w - 6, 1, '#e8f6f0');
    // Tiny orange fish icon and drifting flakes inside the window.
    roomPx(gc, m.x + 5, m.y + 6, 3, 2, '#f0954e'); roomPx(gc, m.x + 4, m.y + 6, 1, 2, '#d2722f'); roomPx(gc, m.x + 8, m.y + 6, 1, 1, '#2f2a26');
    roomPx(gc, m.x + 4, m.y + 9 + (bob > 0 ? 0 : 1), 1, 1, '#f2c25a'); roomPx(gc, m.x + 7, m.y + 10 - (bob > 0 ? 1 : 0), 1, 1, '#e8744a'); roomPx(gc, m.x + 9, m.y + 8, 1, 1, '#b98a55');
    // Coin knob, cup slot, and base strip.
    roomPx(gc, m.x + m.w - 4, m.y + 5, 3, 2, '#f2c86a'); roomPx(gc, m.x + m.w - 4, m.y + 5, 3, 1, '#fff0b8');
    roomPx(gc, m.x + 3, m.y + m.h - 5, 7, 3, '#3a5451'); roomPx(gc, m.x + 4, m.y + m.h - 4, 5, 1, '#1f302e');
    roomPx(gc, m.x - 1, m.y + m.h - 1, m.w + 2, 2, '#7a5233'); roomPx(gc, m.x, m.y + m.h - 1, m.w, 1, '#a9794c');
  }

  function drawFlowerPot(gc, x, y, variant) {
    const bloom = variant % 2 === 0 ? '#f4a6b8' : '#f6d06a';
    roomEllipse(gc, x + 4, y + 9, 6, 1, 'rgba(45,30,15,0.16)');
    roomRound(gc, x, y + 4, 8, 5, '#c9775a', 1); roomPx(gc, x, y + 4, 8, 1, '#e29a76'); roomPx(gc, x + 6, y + 5, 2, 4, '#a85e44');
    roomPx(gc, x - 1, y + 3, 10, 2, '#d98768'); roomPx(gc, x - 1, y + 3, 10, 1, '#efa886');
    roomPx(gc, x + 3, y, 2, 4, '#6f9c5e'); roomPx(gc, x + 1, y + 1, 2, 2, '#8fbf7a'); roomPx(gc, x + 5, y + 1, 2, 2, '#7fae6b');
    roomPx(gc, x, y + 3, 2, 1, '#6f9c5e'); roomPx(gc, x + 6, y + 3, 2, 1, '#6f9c5e');
    roomPx(gc, x + 2, y - 1, 3, 2, bloom); roomPx(gc, x + 3, y - 1, 1, 1, '#fff3c4'); roomPx(gc, x + 6, y + 1, 2, 1, variant % 2 ? '#fff3e2' : '#ffe08a');
    roomPx(gc, x, y + 1, 2, 1, variant % 2 ? '#f4a6b8' : '#fff3e2');
  }

  function drawChairBack(gc, seat, deco, index) {
    const x = seat.x; const y = seat.y;
    // Wooden chair with a rounded top rail.
    roomPx(gc, x - 5, y - 12, 2, 9, '#8f6338'); roomPx(gc, x + 3, y - 12, 2, 9, '#8f6338');
    roomPx(gc, x - 5, y - 12, 10, 2, '#b9885a'); roomPx(gc, x - 5, y - 12, 10, 1, '#dcb281');
    roomPx(gc, x - 3, y - 10, 1, 5, '#a9794c'); roomPx(gc, x + 2, y - 10, 1, 5, '#a9794c');
    roomPx(gc, x - 6, y - 4, 12, 2, '#a9794c'); roomPx(gc, x - 6, y - 4, 12, 1, '#d0a676');
    roomPx(gc, x - 6, y - 2, 2, 2, '#7a5233'); roomPx(gc, x + 4, y - 2, 2, 2, '#7a5233');
    if (deco >= 2) {
      const pads = ['#e9a0ae', '#e8c77a', '#a8c89a', '#f0c0a0'];
      roomRound(gc, x - 4, y - 11, 8, 4, pads[index % pads.length], 1);
      roomPx(gc, x - 3, y - 11, 6, 1, 'rgba(255,255,255,0.35)');
      roomPx(gc, x - 5, y - 4, 10, 2, pads[(index + 1) % pads.length]);
      roomPx(gc, x - 4, y - 4, 8, 1, 'rgba(255,255,255,0.3)');
    }
  }

  function drawFireBowl(gc, time, staticMode) {
    if ((state?.upgrades?.loungeDecor || 0) < 3) return;
    const f = layout.fireBowl; const cx = f.x; const top = f.y;
    const flick = staticMode ? 0 : Math.sin(time * 6.5);
    roomDisc(gc, cx, top - 2, 16, 'rgba(255,166,84,0.10)');
    roomDisc(gc, cx, top - 2, 10, `rgba(255,190,100,${(0.10 + 0.04 * flick).toFixed(3)})`);
    roomEllipse(gc, cx, top + 6, 10, 2, 'rgba(45,28,15,0.22)');
    roomEllipse(gc, cx, top + 5, 9, 3, '#6f6157');
    roomEllipse(gc, cx, top + 4, 9, 3, '#a69584');
    roomEllipse(gc, cx, top + 3, 7, 2, '#7f7063');
    roomPx(gc, cx - 6, top + 3, 13, 1, '#6b5c52');
    roomPx(gc, cx - 4, top + 2, 3, 2, '#7a4a2c'); roomPx(gc, cx + 1, top + 2, 3, 2, '#6b3f24');
    // Small legs under the bowl.
    roomPx(gc, cx - 8, top + 6, 2, 2, '#5c5046'); roomPx(gc, cx + 7, top + 6, 2, 2, '#5c5046');
    for (let i = -2; i <= 2; i += 1) {
      const h = 3 + ((i + 3) % 2) + Math.sin(time * 7.5 + i * 1.7) * 1.2;
      roomPx(gc, cx + i * 2 - 1, top + 2 - Math.round(h), 2, Math.round(h), '#f08b3a');
      if (Math.abs(i) < 2) roomPx(gc, cx + i * 2, top + 2 - Math.round(h * 0.6), 1, Math.round(h * 0.6), '#ffe08a');
      roomPx(gc, cx + i * 2, top + 2 - Math.round(h) - 1, 1, 1, '#ffb45a');
    }
    for (let i = 0; i < 2; i += 1) {
      const q = (time * 0.5 + i * 0.5) % 1;
      roomPx(gc, cx - 2 + i * 4 + Math.round(Math.sin(time * 2 + i * 2) * 2), top - 4 - Math.round(q * 11), 1, 1, q > 0.6 ? 'rgba(255,196,110,0.4)' : '#ffd27a');
    }
  }

  function drawSmokeStump(gc) {
    const [sx, sy] = layout.smokeStump;
    roomEllipse(gc, sx + 3, sy + 4, 7, 2, 'rgba(45,30,15,0.18)');
    roomRound(gc, sx, sy, 7, 4, '#8f6338', 1); roomPx(gc, sx, sy, 7, 1, '#c99b69');
    // An ashtray with a curl of smoke on the little log table.
    roomPx(gc, sx + 1, sy - 3, 5, 1, '#cbbba0'); roomPx(gc, sx + 2, sy - 3, 3, 1, '#7f7464');
  }

  // ----- Front-of-house tables and props -----

  function drawTableFront(gc, ti, time) {
    const t = layout.tables[ti]; const cx = t.cx; const xx = cx - t.w / 2;
    const deco = state?.upgrades?.loungeDecor || 0;
    const cloth = deco >= 1 && (t.cloth === 1 || deco >= 3);
    roomEllipse(gc, cx, t.legY + 1, t.w / 2 + 3, 2, 'rgba(45,30,15,0.18)');
    roomPx(gc, xx + 3, t.topY + 4, 2, t.legY - t.topY - 4, '#8f6338'); roomPx(gc, xx + t.w - 5, t.topY + 4, 2, t.legY - t.topY - 4, '#8f6338');
    roomPx(gc, xx + 4, t.topY + 4, 1, t.legY - t.topY - 4, '#ab7f52'); roomPx(gc, xx + t.w - 4, t.topY + 4, 1, t.legY - t.topY - 4, '#ab7f52');
    roomPx(gc, cx - 1, t.topY + 8, 2, 2, '#7a5233');
    roomRound(gc, xx, t.topY - 1, t.w, 4, '#8f6338', 2);
    roomRound(gc, xx, t.topY - 1, t.w, 3, '#dcb281', 2);
    roomPx(gc, xx + 2, t.topY - 1, t.w - 4, 1, '#f2d6a8');
    if (cloth) {
      roomRound(gc, xx - 1, t.topY + 2, t.w + 2, t.h + 3, '#d98a84', 1);
      roomRound(gc, xx, t.topY + 2, t.w, t.h + 2, '#fbf0e4', 1);
      for (let gy = 0; gy < t.h + 2; gy += 4) {
        for (let gx = 0; gx < t.w; gx += 4) {
          if (((gx / 4) + (gy / 4)) % 2 === 0) roomPx(gc, xx + gx, t.topY + 2 + gy, 4, 4, 'rgba(224,150,140,0.55)');
        }
      }
      roomPx(gc, xx, t.topY + 2, t.w, 1, '#e9b0a6');
      for (let gx = 1; gx < t.w; gx += 3) roomPx(gc, xx + gx, t.topY + t.h + 4, 1, 2, '#f7e2d6');
    } else {
      roomRound(gc, xx + 1, t.topY + 3, t.w - 2, t.h - 1, '#b08252', 1);
      roomPx(gc, xx + 2, t.topY + 4, t.w - 4, 1, '#c99b69');
      for (let gx = xx + 5; gx < xx + t.w - 3; gx += 7) roomPx(gc, gx, t.topY + 6, 1, t.h - 4, '#96704a');
      roomPx(gc, xx + 1, t.topY + 3, t.w - 2, 1, '#d9b07e');
    }
    // Plates, burgers, drinks, and steam for guests who are eating or sipping.
    for (const a of actors.values()) {
      const guest = a.guest; if (!guest || guest.state !== 'act') continue;
      const seat = layout.seats[guest.seat]; if (!seat || seat.table !== ti) continue;
      // Put the plate or glass near the diner's side of the table.
      const fx = seat.dir > 0 ? Math.min(cx, seat.x + 10) : Math.max(cx, seat.x - 10);
      const fy = t.topY;
      if (guest.action === 'eat') {
        roomEllipse(gc, fx, fy + 1, 5, 2, '#fff4e2'); roomEllipse(gc, fx, fy + 1, 3, 1, '#e9dcc2');
        const lift = Math.round(Math.abs(Math.sin(time * 2.6 + a.id)) * 1.2);
        roomRound(gc, fx - 3, fy - 3 - lift, 7, 2, '#e2a45c', 1); roomPx(gc, fx - 2, fy - 3 - lift, 5, 1, '#f4c886');
        roomPx(gc, fx - 4, fy - 1 - lift, 9, 1, '#7a4a2c'); roomPx(gc, fx - 3, fy - 1 - lift, 1, 1, '#8fbf6d');
        roomRound(gc, fx - 3, fy - lift, 7, 2, '#d98b4a', 1); roomPx(gc, fx - 2, fy - lift, 4, 1, '#f0b26a');
        roomPx(gc, fx, fy - 4 - lift, 1, 1, '#fff0c8');
      } else if (guest.action === 'drink') {
        roomEllipse(gc, fx, fy + 1, 4, 1, '#f7e2c2');
        const col = ti === 0 ? '#f2a868' : '#e98eaa';
        const lift = Math.round(Math.abs(Math.sin(time * 2.2 + a.id)) * 0.8);
        roomPx(gc, fx - 2, fy - 4 - lift, 5, 5, 'rgba(236,248,246,0.92)');
        roomPx(gc, fx - 1, fy - 3 - lift, 3, 3, col); roomPx(gc, fx - 1, fy - 3 - lift, 1, 1, '#fff4e2');
        roomPx(gc, fx + 2, fy - 6 - lift, 1, 3, '#e8744a'); roomPx(gc, fx - 2, fy - 4 - lift, 1, 4, 'rgba(255,255,255,0.7)');
        for (let s = 0; s < 2; s += 1) {
          const q = (time * 0.55 + s * 0.5 + a.id * 0.17) % 1;
          roomPx(gc, fx + Math.round(Math.sin(q * 6 + s) * 1.4), fy - 6 - Math.round(q * 9), 1, 2, `rgba(255,250,240,${(0.7 - q * 0.5).toFixed(2)})`);
        }
      }
    }
  }

  function drawAmbientFx(gc, time, staticMode) {
    // Fireflies drifting over the deck.
    const W = layout.W; const H = layout.H; const n = 8;
    for (let i = 0; i < n; i += 1) {
      const fx = (W * (0.1 + (i * 0.137) % 0.82) + Math.sin(time * 0.55 + i * 2.1) * 9);
      const fy = 27 + ((i * 0.173 + 0.1) % 0.72) * (H - 36) + Math.cos(time * 0.7 + i * 1.3) * 5;
      const a = 0.35 + 0.35 * Math.sin(time * 2.1 + i * 1.7);
      if (a > 0.12) roomPx(gc, fx, fy, 1, 1, `rgba(255,232,150,${a.toFixed(2)})`);
    }
    if ((state?.upgrades?.loungeDecor || 0) >= 3) {
      for (let i = 0; i < 2; i += 1) {
        const bx = Math.round(W * (0.26 + i * 0.36) + Math.sin(time * 0.55 + i * 2.3) * 16);
        const by = Math.round(30 + Math.cos(time * 0.8 + i * 1.4) * 11 + (i % 2) * 4);
        const flap = Math.sin(time * 13 + i * 2) > 0 ? 1 : -1;
        const c1 = i === 0 ? '#f6b8c8' : '#f6d06a';
        roomPx(gc, bx - 2, by - (flap > 0 ? 1 : 0), 2, 2, c1); roomPx(gc, bx + 1, by - (flap > 0 ? 1 : 0), 2, 2, c1);
        roomPx(gc, bx, by, 1, 2, '#6b4a30'); roomPx(gc, bx - 2, by - 1, 1, 1, '#fff4e2'); roomPx(gc, bx + 2, by - 1, 1, 1, '#fff4e2');
      }
    }
  }

  // ----- Guest actors and their little animations -----

  function updateActors(dt) {
    if (!state || !state.lounge) return;
    const live = new Set();
    const guests = state.lounge.guests || [];
    for (const guest of guests) {
      live.add(guest.id);
      const a = ensureActor(guest); const seat = layout.seats[guest.seat] || layout.seats[0];
      const lane = layout.seatLanes && layout.seatLanes[guest.seat];
      if (guest.state === 'arrive' || guest.state === 'sit') {
        if (a.goal !== 'seat') {
          a.goal = 'seat'; a.exiting = false;
          a.path = lane
            ? [[layout.door.x, layout.corridorY], [lane.x, layout.corridorY], [lane.x, lane.y], [seat.x, lane.y], [seat.x, seat.y]]
            : [[layout.door.x, layout.corridorY], [seat.x, layout.corridorY], [seat.x, seat.y]];
        }
      } else if (guest.state === 'toAction') {
        const key = `to:${guest.actionIndex}:${guest.action}`;
        if (a.goal !== key) { a.goal = key; a.exiting = false; const sp = spotFor(guest); a.path = lanePath(a, sp[0], sp[1]); }
      } else if (guest.state === 'toSeat') {
        // Walk back to the chair around the tables, never through the cloth.
        const key = `toseat:${guest.actionIndex}:${guest.action}`;
        if (a.goal !== key) { a.goal = key; a.exiting = false; a.path = lanePath(a, seat.x, seat.y); }
      } else if (guest.state === 'act' || guest.state === 'linger' || guest.state === 'waitChat') {
        const key = `stay:${guest.actionIndex}:${guest.state}:${guest.action}`;
        if (a.goal !== key) {
          a.goal = key; a.exiting = false; a.actAt = simTime;
          // Snap to the place the rules give this guest: their chair, bench, or standing spot.
          // This keeps plates, drinks, and books off an empty seat if a frame or tab ran late.
          const dest = guest.atSeat ? [seat.x, seat.y] : spotFor(guest);
          a.x = dest[0]; a.y = dest[1]; a.path = []; a.moving = false;
        }
        a.moving = false;
        a.facing = guest.state === 'act' ? facingFor(guest, seat) : (guest.atSeat ? (seat.dir || 1) : -1);
      } else if (guest.state === 'leave') {
        if (a.goal !== 'leave') {
          a.goal = 'leave'; a.exiting = true;
          // Bench guests step back to the pond-side lane and leave the way they came, around the water.
          a.path = lane
            ? [[a.x, lane.y], [lane.x, lane.y], [lane.x, layout.corridorY], [layout.door.x, layout.corridorY], [layout.door.x, layout.door.outY]]
            : [[a.x, layout.corridorY], [layout.door.x, layout.corridorY], [layout.door.x, layout.door.outY]];
        }
      }
      stepWalker(a, 56, dt);
      a.phase += dt * (a.moving ? 1.1 : 0.4);
      const chatting = guest.state === 'act' && guest.action === 'chat' && partnerAtTable(guest);
      if (chatting) {
        if (a.bubbleT > 0) a.bubbleT -= dt;
        else {
          a.bubbleNext -= dt;
          if (a.bubbleNext <= 0) {
            const kinds = ['heart', 'leaf', 'note', 'laugh'];
            a.bubbleKind = kinds[(guest.id + guest.actionIndex + Math.floor(simTime / 1.2)) % kinds.length];
            a.bubbleT = 1.2; a.bubbleNext = 0.45 + Math.random() * 0.5;
          }
        }
      } else a.bubbleT = 0;
      if (guest.state === 'act' && guest.action === 'eat' && Math.random() < dt * 6) {
        const dir = seat.dir || 1;
        if (particles.length < 70) particles.push({ x: a.x + dir * 5, y: a.y - 10, vx: dir * (3 + Math.random() * 4), vy: -7 - Math.random() * 5, grav: 38, life: 0.55, max: 0.55, color: Math.random() < 0.5 ? '#f0b26a' : '#c98a4a', size: 1 });
      }
      if (guest.state === 'act' && guest.action === 'feed' && a.feedBurst > 0) {
        a.feedBurst -= dt; a.pelletTick -= dt;
        if (a.pelletTick <= 0) {
          a.pelletTick = 0.1;
          const handX = a.x + (a.facing >= 0 ? 3 : -3); const handY = a.y - 9;
          const tx = layout.pond.cx + layout.pond.rx * 0.52 + (Math.random() - 0.5) * 12;
          const ty = layout.pond.cy + (Math.random() - 0.5) * 7;
          if (pellets.length < 40) pellets.push({ x0: handX, y0: handY, x1: tx, y1: ty, t: -Math.random() * 0.22, dur: 0.42 + Math.random() * 0.2, color: Math.random() < 0.5 ? '#e8b04a' : '#c9774a' });
        }
      }
    }
    for (const id of Array.from(actors.keys())) if (!live.has(id)) actors.delete(id);
  }

  function updateMonkey(dt) {
    if (monkeyT < 0) return;
    monkeyT += dt;
    if (monkeyT >= monkeyDur) monkeyT = -1;
  }

  function updateFx(dt) {
    for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.grav || 0) * dt; p.life -= dt; }
    if (particles.some((p) => p.life <= 0)) particles = particles.filter((p) => p.life > 0);
    for (const f of floats) { f.y -= 8 * dt; f.life -= dt; }
    if (floats.some((f) => f.life <= 0)) floats = floats.filter((f) => f.life > 0);
    for (const h of hearts) { h.x += (h.vx || 0) * dt; h.y -= 7 * dt; h.life -= dt; }
    if (hearts.some((h) => h.life <= 0)) hearts = hearts.filter((h) => h.life > 0);
    for (const r of ripples) { r.life -= dt; r.r += dt * 8.5; }
    if (ripples.some((r) => r.life <= 0)) ripples = ripples.filter((r) => r.life > 0);
    for (const p of pellets) {
      p.t += dt;
      if (p.t >= p.dur) addRipple(p.x1, p.y1);
    }
    if (pellets.some((p) => p.t >= p.dur)) {
      for (const p of pellets) if (p.t >= p.dur && Math.random() < 0.22) addHeart(p.x1, p.y1 - 4);
      pellets = pellets.filter((p) => p.t < p.dur);
    }
    if (jarBounce > 0) jarBounce = Math.max(0, jarBounce - dt);
  }

  function drawMoveProps(gc, a, guest, seat, s, time) {
    const dir = s.facing >= 0 ? 1 : -1;
    const walk = a.moving ? Math.sin(a.phase * 11) : 0;
    const bob = a.moving ? (walk > 0.2 ? -1 : 0) : (Math.sin(a.phase * 2.2) > 0.72 ? -1 : 0);
    const special = s.special || null;
    const topOff = special ? (special === 'yoda' ? 10 : special === 'bmo' ? 11 : special === 'steamboat-mickey' ? 14 : 13) : 13;
    const fx = Math.round(a.x);
    const bx = fx - 4; const top = Math.round(a.y) - topOff + bob;
    const skin = s.skin || '#c68e63';
    if (guest.state === 'act' && guest.action === 'read') {
      const p = Math.max(0, simTime - a.actAt);
      drawIdleProp(gc, { kind: 'book', t: 1.2 + (p % 2.4), dur: 4.2 }, bx, top, { ...s, facing: dir, skin });
    } else if (guest.state === 'act' && guest.action === 'eat') {
      if (!special) {
        const look = dir < 0 ? -1 : 0;
        // Closed, happy eyes while munching.
        roomPx(gc, bx + 3 + look, top + 3, 1, 1, skin); roomPx(gc, bx + 5 + look, top + 3, 1, 1, skin);
        roomPx(gc, bx + 3 + look, top + 4, 1, 1, '#5a3f2c'); roomPx(gc, bx + 5 + look, top + 4, 1, 1, '#5a3f2c');
      }
    } else if (guest.state === 'act' && guest.action === 'smoke') {
      const p = Math.max(0, simTime - a.actAt);
      const mouthX = special ? fx + dir * 3 : bx + (dir > 0 ? 7 : 2); const mouthY = top + 4;
      const drag = clamp(p / 0.7, 0, 1);
      const tipX = mouthX + dir * (2 + Math.round(drag * 2)); const tipY = mouthY - 1 + Math.round((1 - drag) * 2);
      roomLine(gc, mouthX, mouthY, tipX, tipY, '#f8f0de'); roomLine(gc, mouthX, mouthY + 1, tipX, tipY + 1, '#fffaf0');
      roomPx(gc, tipX, tipY, 1, 2, Math.sin(p * 7) > 0.2 ? '#ffb45a' : '#f08b3a');
      if (special) roomPx(gc, fx + dir * 2, top + 7, 2, 2, skin);
      else roomPx(gc, bx + (dir > 0 ? 6 : 0), top + 6, 2, 2, skin);
      const puffT = p % 2.5;
      if (puffT > 0.55 && puffT < 1.95) {
        const q = (puffT - 0.55) / 1.4;
        const px = mouthX + dir * (2 + Math.round(q * 10)); const py = mouthY - 2 - Math.round(q * 4) - Math.round(Math.sin(q * Math.PI) * 2);
        const size = q < 0.22 ? 1 : (q < 0.68 ? 2 : 3);
        gc.globalAlpha = clamp(1 - q * 0.55, 0.25, 0.95);
        roomPx(gc, px, py, size + 1, size, '#f7faf7'); roomPx(gc, px + dir, py - 1, Math.max(1, size - 1), 1, '#ffffff');
        roomPx(gc, px + dir * 2, py + (size > 1 ? 1 : 0), 1, 1, 'rgba(244,248,244,0.78)');
        roomPx(gc, px - dir, py + size - 1, 1, 1, 'rgba(244,248,244,0.65)');
        gc.globalAlpha = 1;
      } else if (drag > 0.4 && Math.sin(p * 5) > 0.3) roomPx(gc, tipX, tipY - 2 - (Math.floor(p * 6) % 2), 1, 1, 'rgba(244,248,244,0.7)');
    } else if (guest.state === 'act' && guest.action === 'chat' && a.bubbleT > 0 && partnerAtTable(guest)) {
      drawChatBubble(gc, Math.round(a.x) - 6, top - 20, a.bubbleKind, a.bubbleT);
    } else if (guest.state === 'act' && guest.action === 'feed' && special) {
      // Special guests do not use the standard person sprite, so draw the little fish food cup here.
      const cx = dir > 0 ? fx + 5 : fx - 8;
      const cy = top + 7;
      roomPx(gc, cx, cy + 2, 4, 3, '#fffaf0'); roomPx(gc, cx, cy + 2, 4, 1, '#f1e2c4');
      roomPx(gc, cx + 1, cy + 3, 2, 1, '#c97a58'); roomPx(gc, cx - 1, cy + 5, 6, 1, '#e9dcc2');
    } else if (guest.state === 'linger' && guest.action === null) {
      // A soft contented sigh mark while a guest lingers before heading out.
      const q = (simTime * 0.6 + a.id * 0.4) % 1;
      roomPx(gc, bx + (dir > 0 ? 9 : -2), top + 2 - Math.round(q * 5), 1, 1, `rgba(255,246,224,${(0.6 - q * 0.5).toFixed(2)})`);
    }
  }

  function drawChatBubble(gc, x, y, kind, t) {
    const bob = Math.round(Math.sin((1.2 - t) * 9) * 0.7);
    const yy = y + bob;
    roomRound(gc, x - 1, yy - 2, 14, 13, '#7a5638', 4);
    roomRound(gc, x, yy - 1, 12, 11, '#fff8ea', 3);
    roomPx(gc, x + 3, yy + 9, 3, 1, '#7a5638'); roomPx(gc, x + 3, yy + 10, 2, 1, '#7a5638'); roomPx(gc, x + 3, yy + 9, 2, 1, '#fff8ea');
    if (kind === 'heart') {
      drawHeart(gc, x + 3, yy, '#ef8fa0', '#ffc2cc');
    } else if (kind === 'leaf') {
      roomPx(gc, x + 2, yy + 4, 6, 2, '#7fae6b'); roomPx(gc, x + 3, yy + 3, 4, 1, '#96c47c'); roomPx(gc, x + 4, yy + 5, 4, 1, '#5f8a52'); roomPx(gc, x + 1, yy + 5, 2, 1, '#8fbf7a'); roomPx(gc, x + 7, yy + 2, 1, 2, '#6f9c5e');
    } else if (kind === 'note') {
      roomPx(gc, x + 4, yy + 2, 1, 6, '#5a6f96'); roomPx(gc, x + 7, yy + 1, 1, 6, '#5a6f96'); roomPx(gc, x + 4, yy + 1, 4, 1, '#7a8fba'); roomPx(gc, x + 2, yy + 6, 2, 2, '#5a6f96'); roomPx(gc, x + 5, yy + 5, 2, 2, '#5a6f96');
    } else {
      roomText(gc, 'HA', x + 2, yy + 2, '#c96a52');
    }
  }

  function drawActorFigure(gc, a, time) {
    const guest = a.guest; if (!guest) return;
    const seat = layout.seats[guest.seat] || layout.seats[0];
    const acting = guest.state === 'act';
    const tableAct = acting && !seat.bench && Boolean(guest.atSeat) && (guest.action === 'eat' || guest.action === 'drink' || guest.action === 'chat');
    let arm = null;
    if (tableAct) {
      if (guest.action === 'eat') arm = { dx: 2, dy: Math.round(-1 + Math.sin(time * 2.6 + a.id) * 0.7) };
      else if (guest.action === 'drink') arm = { dx: 2, dy: Math.round(-2 + Math.abs(Math.sin(time * 2.2 + a.id)) * 1.6) };
      else arm = { dx: Math.round(1 + Math.abs(Math.sin(time * 3.1 + a.id * 1.7)) * 2), dy: Math.round(-2 + Math.sin(time * 2.3 + a.id) * 1.2) };
    }
    const carrying = acting && guest.action === 'feed' ? { type: 'cup' } : null;
    const special = guest.specialId ? getSpecialGuest(guest.specialId) : null;
    if (special) {
      const sprite = { special: special.id, facing: a.facing, moving: a.moving, phase: a.phase, seed: (a.id * 0.71) % 6.28, skin: '#c68e63' };
      drawSpecialGuest(gc, a.x, a.y, sprite);
      drawMoveProps(gc, a, guest, seat, sprite, time);
      return;
    }
    const look = HEAD_GUEST_LOOKS[((guest.look | 0) % HEAD_GUEST_LOOKS.length + HEAD_GUEST_LOOKS.length) % HEAD_GUEST_LOOKS.length];
    const sprite = {
      ...look, facing: a.facing, moving: a.moving, phase: a.phase, seed: (a.id * 0.71) % 6.28,
      carrying, arm: carrying ? null : arm, lean: (tableAct || acting || guest.atSeat) ? 0 : null, idle: null,
    };
    drawPerson(gc, a.x, a.y, sprite);
    drawMoveProps(gc, a, guest, seat, sprite, time);
  }

  // Bongo the lounge monkey peeks out from the canopy leaves, lifts a joint to his mouth,
  // takes a drag, blows a puff, then sinks back behind the leaves.
  function drawMonkey(gc, time) {
    const lvl = state?.upgrades?.loungePet || 0;
    if (lvl <= 0 || monkeyT < 0) return;
    const m = layout.monkey; const x = Math.round(m.x + treeSwayAt(time)); const ay = Math.round(m.y);
    const rise = clamp(Math.min(monkeyT / 0.9, (monkeyDur - monkeyT) / 0.8), 0, 1);
    const off = Math.round((1 - rise) * 11);
    if (rise <= 0.02) return;
    const y = ay + off;
    // Smoking beat: lift the joint to the lips, drag, puff, lower it. One beat every 2.25s.
    const sp = Math.max(0, monkeyT - 0.9);
    const cp = sp % 2.25;
    let lift = clamp(cp / 0.5, 0, 1);
    if (cp > 2.15) lift = clamp(1 - (cp - 2.15) / 0.1, 0, 1);
    const drag = cp > 0.5 && cp < 1.35 ? clamp((cp - 0.5) / 0.3, 0, 1) : 0;
    const puff = cp >= 1.35 && cp < 2.15 ? clamp((cp - 1.35) / 0.8, 0, 1) : 0;
    // Lower the joint as he starts to sink back into the leaves.
    lift *= clamp((monkeyDur - monkeyT) / 0.85, 0, 1);
    // Everything below the leaf line is clipped, so his body never shows under the bush.
    gc.save();
    gc.beginPath(); gc.rect(x - 24, ay - 30, 48, 32); gc.clip();
    // Head, ears, and body rise from inside the leaves.
    roomPx(gc, x - 4, y + 1, 9, 5, '#7a5236');
    roomRound(gc, x - 4, y - 5, 9, 9, '#8a5a3a', 2);
    roomPx(gc, x - 3, y - 4, 5, 5, '#a86e44');
    roomPx(gc, x - 4, y - 2, 2, 3, '#6f452c'); roomPx(gc, x + 3, y - 2, 2, 3, '#6f452c');
    roomPx(gc, x - 4, y - 2, 1, 2, '#e6b98a'); roomPx(gc, x + 4, y - 2, 1, 2, '#e6b98a');
    roomRound(gc, x - 3, y - 5, 7, 6, '#e6b98a', 2);
    roomPx(gc, x - 3, y - 5, 7, 2, '#c98f5c');
    if (Math.sin(time * 2.3) > 0.93) roomPx(gc, x - 2, y - 3, 4, 1, '#2f2118');
    else { roomPx(gc, x - 2, y - 3, 1, 1, '#2f2118'); roomPx(gc, x + 1, y - 3, 1, 1, '#2f2118'); }
    // Cheeks pull in a little while he takes a drag.
    const mouthW = drag > 0.4 ? 2 : 3;
    roomPx(gc, x - 1, y - 1, mouthW, 1, '#6b3f2a');
    // Left hand rests on the leaves. The right hand brings the joint up to his mouth.
    roomPx(gc, x - 6, y + 1, 3, 2, '#8a5a3a');
    const endX = Math.round((x - 6) + ((x - 1) - (x - 6)) * lift);
    const endY = Math.round((y + 4) + ((y - 1) - (y + 4)) * lift);
    const tipX = endX - 3; const tipY = endY + 1;
    const handX = tipX; const handY = tipY + 1;
    roomLine(gc, x - 2, y + 1, handX, handY, '#8a5a3a');
    roomLine(gc, endX, endY, tipX, tipY, '#f8f0de');
    roomLine(gc, endX, endY + 1, tipX, tipY + 1, '#fffaf0');
    const emberHot = (drag > 0.15 || (puff > 0 && puff < 0.45)) && Math.sin(time * 8) > 0.1;
    roomPx(gc, tipX, tipY, 2, 2, emberHot ? '#ffb45a' : '#f08b3a');
    roomPx(gc, tipX, tipY, 1, 1, '#fff3c4');
    roomPx(gc, handX, handY, 2, 2, '#e6b98a');
    if (lift > 0.82 && drag > 0) {
      // A thin curl from the ember while he draws in.
      const w = Math.floor(cp * 7) % 2;
      roomPx(gc, tipX - 1, tipY - 2 - w, 1, 1, 'rgba(244,248,244,0.78)');
      roomPx(gc, tipX - 2 + (w ? 1 : 0), tipY - 4 - w, 1, 1, 'rgba(244,248,244,0.48)');
    }
    if (puff > 0.06) {
      // Soft puffs drift left from his mouth into the lounge.
      for (let i = 0; i < 4; i += 1) {
        const q = (puff * 0.95 + i * 0.24) % 1;
        const px = Math.round((x - 5) - q * 10 + Math.sin((puff + i) * 4.2) * 1.6);
        const py = Math.round((y - 2) - q * 11 - Math.sin(q * Math.PI) * 1.2);
        const sz = q < 0.22 ? 1 : (q < 0.6 ? 2 : 3);
        gc.globalAlpha = clamp(1 - q * 0.55, 0.25, 0.9);
        roomPx(gc, px, py, sz + 1, sz, '#f7faf7');
        roomPx(gc, px + 1, py - 1, Math.max(1, sz - 1), 1, '#ffffff');
        roomPx(gc, px - 1, py + (sz > 1 ? 1 : 0), 1, 1, 'rgba(244,248,244,0.75)');
        gc.globalAlpha = 1;
      }
    }
    // Upgrade touches: a gold chain at level 2 and a tiny leaf crown at level 3.
    if (lvl >= 2) { roomPx(gc, x - 2, y, 5, 1, '#f2c64d'); roomPx(gc, x, y + 1, 1, 1, '#ffe58a'); }
    if (lvl >= 3) { roomPx(gc, x - 2, y - 6, 2, 1, '#8fbf6d'); roomPx(gc, x, y - 7, 2, 1, '#f6d06a'); roomPx(gc, x + 2, y - 6, 2, 1, '#8fbf6d'); }
    gc.restore();
    // A fixed leaf fringe sits over his lower body where the clip ends.
    for (const [dx, dy, r] of [[-6, 4, 4], [-1, 5, 4], [5, 4, 3]]) roomDisc(gc, x + dx, ay + dy, r, '#4f7a46');
    roomDisc(gc, x - 4, ay + 3, 2, '#6a9a56'); roomDisc(gc, x + 2, ay + 3, 2, '#6a9a56');
    roomPx(gc, x - 5, ay + 2, 2, 1, '#b1d58c'); roomPx(gc, x + 3, ay + 2, 2, 1, '#b1d58c');
  }

  function drawProjectiles(gc) {
    for (const p of pellets) {
      if (p.t < 0) continue;
      const q = clamp(p.t / p.dur, 0, 1);
      const x = p.x0 + (p.x1 - p.x0) * q; const y = p.y0 + (p.y1 - p.y0) * q - Math.sin(q * Math.PI) * 8;
      roomPx(gc, x, y, 2, 1, p.color); roomPx(gc, x + 1, y + 1, 1, 1, '#fbe6a6');
    }
  }

  function drawFx(gc, time, staticMode) {
    drawProjectiles(gc);
    for (const p of particles) {
      gc.globalAlpha = clamp(p.life / p.max, 0, 1);
      roomPx(gc, p.x, p.y, p.size || 1, p.size || 1, p.color);
    }
    gc.globalAlpha = 1;
    for (const f of floats) {
      gc.globalAlpha = clamp(f.life / f.max, 0, 1);
      const tw = roomTextWidth(f.text); const tx = Math.round(f.x - tw / 2); let ty = Math.round(f.y);
      roomText(gc, f.text, tx, ty, 'rgba(47,58,46,0.55)'); roomText(gc, f.text, tx, ty - 1, f.color);
    }
    gc.globalAlpha = 1;
    for (const h of hearts) {
      gc.globalAlpha = clamp(h.life / 1.0, 0, 1);
      drawHeart(gc, Math.round(h.x), Math.round(h.y));
    }
    gc.globalAlpha = 1;
    drawAmbientFx(gc, time, staticMode);
  }

  function drawFrame(staticMode) {
    if (!g || !bg) return;
    const time = staticMode ? 0 : simTime;
    const gc = g; const deco = state?.upgrades?.loungeDecor || 0;
    gc.imageSmoothingEnabled = false;
    gc.clearRect(0, 0, layout.W, layout.H);
    gc.drawImage(bg, 0, 0);
    drawAmbientBack(gc, time);
    drawTree(gc, time, staticMode);
    drawStringLights(gc, time, deco);
    if (deco >= 2) {
      for (let i = 0; i < layout.lanterns.length; i += 1) roomLantern(gc, layout.lanterns[i], 20 + i * 2, time, i + 1);
      for (let i = 0; i < layout.hangPlants.length; i += 1) drawHangPlant(gc, layout.hangPlants[i], time, i + 2);
    }
    drawWindChimes(gc, time);
    drawPond(gc, time, staticMode);
    drawBench(gc);
    drawSmokeStump(gc);
    drawTipStand(gc, time);
    drawMachine(gc, time);
    const potCount = deco >= 3 ? layout.decorPots.length : (deco >= 1 ? 1 : 0);
    for (let i = 0; i < potCount; i += 1) drawFlowerPot(gc, layout.decorPots[i][0], layout.decorPots[i][1], i);
    if (deco >= 3) {
      // Extra window-box flowers along the fence for the top decor level.
      for (let i = 0; i < 3; i += 1) {
        const fx = Math.round(layout.W * (0.34 + i * 0.17)); if (fx > layout.sign.x - 10 && fx < layout.sign.x + layout.sign.w + 10) continue;
        roomPx(gc, fx, 21, 10, 2, '#a9794c'); roomPx(gc, fx + 1, 20, 2, 2, '#7fae6b'); roomPx(gc, fx + 5, 20, 2, 2, '#6f9c5e'); roomPx(gc, fx + 3, 19, 2, 2, '#f6b8c8'); roomPx(gc, fx + 7, 19, 2, 1, '#f6d06a');
      }
    }
    for (let i = 0; i < layout.seats.length; i += 1) {
      if (!layout.seats[i].bench) drawChairBack(gc, layout.seats[i], deco, i);
    }
    drawFireBowl(gc, time, staticMode);
    // Draw guests and the table fronts together in depth order. A guest walking in front of a
    // table is drawn over the cloth. A seated guest is drawn behind their own table front.
    const drawList = [];
    if (state) for (const a of actors.values()) if (a.guest) drawList.push({ y: a.y, actor: a });
    for (let i = 0; i < layout.tables.length; i += 1) drawList.push({ y: layout.tables[i].legY + 0.5, table: i });
    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) {
      if (item.actor) drawActorFigure(gc, item.actor, time);
      else drawTableFront(gc, item.table, time);
    }
    if (!staticMode) drawMonkey(gc, time);
    drawFx(gc, time, staticMode);
  }

  function update(dt) {
    simTime += dt;
    updateActors(dt);
    updateMonkey(dt);
    updateFx(dt);
  }

  function frame(ts) {
    if (!running) return;
    rafId = requestAnimationFrame(frame);
    if (!wrap || !wrap.isConnected || !g || !bg) { lastTs = ts; return; }
    if (document.visibilityState === 'hidden') { lastTs = ts; return; }
    if (!lastTs) lastTs = ts;
    let dt = (ts - lastTs) / 1000; lastTs = ts;
    if (dt < 0) dt = 0;
    if (dt > 0.12) dt = 0.12;
    if (reduced) { if (dirty) { dirty = false; drawFrame(true); } return; }
    acc += dt;
    if (ts - lastDrawAt < 30) return;
    lastDrawAt = ts;
    const step = Math.min(0.1, acc); acc = 0;
    update(step); drawFrame(false); updateAria();
  }

  function onReduceChange() {
    reduced = !!(reduceMq && reduceMq.matches);
    acc = 0; lastDrawAt = 0; lastTs = 0; dirty = true;
    if (reduced) { lastAriaAt = 0; drawFrame(true); }
  }

  function updateAria() {
    if (!state) return;
    const t = performance.now(); if (t - lastAriaAt < 900) return; lastAriaAt = t;
    let label = 'Garden Lounge. ';
    if (!loungeBuilt(state)) label += 'The lounge is not built.';
    else {
      const guests = (state.lounge && state.lounge.guests) || [];
      const names = { eat: 'eating a treat', drink: 'sipping a drink', smoke: 'having a smoke', chat: 'chatting', feed: 'feeding the koi', view: 'enjoying the pond view', read: 'reading a book' };
      if (!guests.length) label += 'A quiet patio with a koi pond, fish food machine, and tip jar.';
      else label += guests.map((guest) => roomAriaGuest(guest, names)).join(' ');
      if (monkeyT >= 0 && (state.upgrades?.loungePet || 0) > 0) label += ' Bongo the monkey is peeking out of the tree.';
    }
    if (label !== lastAria) { lastAria = label; canvas.setAttribute('aria-label', label); }
  }
  function roomAriaGuest(guest, names) {
    const special = guest.specialId ? getSpecialGuest(guest.specialId) : null;
    const who = special ? special.name : 'A guest';
    if (guest.state === 'act' && names[guest.action]) return `${who} is ${names[guest.action]}.`;
    if (guest.state === 'waitChat') return `${who} is waiting for a friend to chat.`;
    if (guest.state === 'leave') return `${who} is heading home.`;
    if (guest.state === 'toAction' || guest.state === 'toSeat') return `${who} is walking across the patio.`;
    return `${who} is settling in at a table.`;
  }

  // Taps open the matching lounge upgrade card.
  function tapTargets() {
    if (!state || !loungeBuilt(state)) return [];
    const L = layout; const out = [];
    out.push({ x: L.sign.x + L.sign.w / 2, y: L.sign.y + 4, r: 14, key: 'lounge' });
    out.push({ x: L.machine.x + L.machine.w / 2, y: L.machine.y + L.machine.h / 2, r: 12, key: 'loungeTreats' });
    out.push({ x: L.tipJar.x, y: L.tipJar.y + 2, r: 11, key: 'loungeTreats' });
    for (const t of L.tables) out.push({ x: t.cx, y: t.topY + 3, r: 12, key: 'loungeDecor' });
    if ((state.upgrades.loungeDecor || 0) >= 3) out.push({ x: L.fireBowl.x, y: L.fireBowl.y, r: 11, key: 'loungeDecor' });
    if ((state.upgrades.loungePet || 0) > 0) out.push({ x: L.monkey.x + treeSwayAt(simTime), y: L.monkey.y, r: 10, key: 'loungePet' });
    out.push({ x: L.pond.cx, y: L.pond.cy, r: 18, key: 'lounge' });
    return out;
  }
  function onCanvasClick(ev) {
    if (!state) return;
    const point = roomPointFromEvent(ev, canvas, layout);
    const tap = point ? nearestTapTarget(point, tapTargets(), tapMinRadius(canvas, layout)) : null;
    if (tap) { ev.stopPropagation(); openTapTarget(tap); }
  }
  function onCanvasMove(ev) {
    if (!state) return;
    const point = roomPointFromEvent(ev, canvas, layout);
    canvas.style.cursor = point && nearestTapTarget(point, tapTargets(), tapMinRadius(canvas, layout)) ? 'pointer' : 'default';
  }

  function onEvent(ev) {
    dirty = true;
    if (!ev || !layout) return;
    if (ev.type === 'feed') {
      feedUntil = simTime + 5.4; jarBounce = Math.max(jarBounce, 0.25);
      const guest = state?.lounge?.guests?.find((x) => x.id === ev.id);
      const a = guest ? ensureActor(guest) : actors.get(ev.id);
      if (a) { a.feedBurst = 1.15; a.pelletTick = 0.02; }
      const m = layout.machine;
      addFloat(m.x + m.w / 2, m.y - 8, `+${formatNumber(ev.coins)}`, '#ffe08a');
      sparkleAt(m.x + m.w / 2, m.y + 4, '#fff0c8', 4, 6);
    } else if (ev.type === 'tip') {
      const t = layout.tipJar;
      addFloat(t.x, t.y - 9, `+${formatNumber(ev.coins)}`, '#ffe08a');
      sparkleAt(t.x, t.y + 2, '#ffe08a', 5, 7);
      addHeart(t.x - 2, t.y - 3); addHeart(t.x + 4, t.y - 5);
      jarBounce = 0.6;
    } else if (ev.type === 'actionStart') {
      if (ev.action === 'view' && state) {
        const p = layout.pond; addHeart(p.cx + 6, p.cy - p.ry - 4);
        const guest = state.lounge.guests.find((x) => x.id === ev.id); if (guest) ensureActor(guest);
      }
      if (ev.action === 'feed') feedUntil = Math.max(feedUntil, simTime + 5.4);
    } else if (ev.type === 'monkey') {
      monkeyT = 0;
      const mp = layout.monkey;
      addFloat(mp.x, mp.y - 10, `+${formatNumber(ev.coins || 0)}`, '#ffe08a');
      sparkleAt(mp.x, mp.y - 4, '#ffe08a', 5, 6);
      jarBounce = Math.max(jarBounce, 0.35);
    } else if (ev.type === 'arrived') {
      sparkleAt(layout.door.x, layout.corridorY, '#fff0c8', 2, 4);
    } else if (ev.type === 'left') {
      actors.delete(ev.id);
    }
    if (reduced) drawFrame(true);
  }

  function mount(node) {
    wrap = node;
    if (canvas.parentNode !== wrap) wrap.appendChild(canvas);
    if (!reduceMq && window.matchMedia) { reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)'); reduced = reduceMq.matches; if (reduceMq.addEventListener) reduceMq.addEventListener('change', onReduceChange); }
    if (window.ResizeObserver) { if (resizeObs) resizeObs.disconnect(); resizeObs = new ResizeObserver(onResize); resizeObs.observe(wrap); }
    canvas.removeEventListener('click', onCanvasClick);
    canvas.removeEventListener('pointermove', onCanvasMove);
    canvas.addEventListener('click', onCanvasClick);
    canvas.addEventListener('pointermove', onCanvasMove);
    onResize();
    if (!running) { running = true; lastTs = 0; rafId = requestAnimationFrame(frame); }
  }
  function refresh() { onResize(); dirty = true; }
  function onReset() { if (!layout) return; resetSim(); if (reduced) drawFrame(true); }
  function sync(now) { if (reduced && now - lastStatic > 1500) { lastStatic = now; dirty = true; } }
  return { mount, onEvent, onReset, refresh, sync };
}

const lounge = createLoungeScene();

const rollery = createRolleryScene();

function plotHTML(idx, now, popping) {
  if (idx >= state.unlockedPots) {
    return `<button class="plot is-locked" type="button" data-action="plot" data-plot="${idx}" aria-label="Locked cozy pot. Open Upgrades to unlock it.">
      <span class="locked-badge">${icon('lock')}</span>
      <strong class="locked-title">Cozy pot</strong>
      <span class="locked-sub">Unlock in Upgrades</span>
    </button>`;
  }

  const plot = state.plots[idx];
  const strain = STRAINS[plot.strainId] || STRAINS.lemon;
  const nextId = nextStrainForPlot(state, plot);
  const nextStrain = STRAINS[nextId] || STRAINS.lemon;
  const queued = nextId !== plot.strainId;
  const progress = plotProgress(state, plot, now);
  const ripe = progress >= 1;
  const pct = ripe ? 100 : Math.min(99, Math.floor(progress * 100));
  const yieldQty = harvestYield(state, plot.strainId);
  const popped = popping.has(idx) ? ' is-harvested' : '';
  const secondsLeft = Math.max(1, Math.ceil(growSeconds(state, plot.strainId) * (1 - progress)));
  const aria = ripe
    ? `${strain.name}, ripe. Press to harvest ${yieldQty} buds and plant ${nextStrain.name} next.`
    : `${strain.name}, ${pct} percent grown. About ${secondsLeft} seconds left. Next seed: ${nextStrain.name}.`;
  const title = ripe
    ? `Harvest ${yieldQty} buds. ${nextStrain.name} grows next.`
    : `Growing ${strain.name}. Use the strain button to pick its next strain.`;
  const nextTitle = queued
    ? `Next: ${nextStrain.name} in about ${secondsLeft}s. The current ${strain.name} plant finishes first.`
    : `Next strain for this pot: ${nextStrain.name}`;
  const keepNote = plot.keep ? ' Kept when you use Sow all.' : '';
  const expanded = potMenu && potMenu.idx === idx ? 'true' : 'false';
  return `<div class="plot${ripe ? ' is-ripe' : ''}${popped}" data-plot="${idx}" style="--bud:${strain.colors.bud};--bud-soft:${strain.colors.budSoft};--leaf:${strain.colors.leaf};--phase:${-(idx * 0.73).toFixed(2)}s;--sway:${(4.3 + (idx % 3) * 0.55).toFixed(2)}s">
    <div class="plot-top">
      <button class="strain-tag" type="button" data-action="pot-menu" data-pot="${idx}" aria-haspopup="dialog" aria-expanded="${expanded}" title="Growing now: ${escapeHTML(strain.name)}. Pick the next strain for this pot." aria-label="Pot ${idx + 1} is growing ${escapeHTML(strain.name)}. Pick the next strain."><i class="strain-dot"></i><span>${escapeHTML(strain.short)}</span><i class="tag-caret" aria-hidden="true"></i></button>
      <span class="plot-status">
        ${plot.keep ? `<span class="pot-keep-badge" title="Kept when you use Sow all" aria-hidden="true">${icon('lock')}</span>` : ''}
        <span class="plot-pct" data-plot-pct="${idx}">${ripe ? 'Ripe' : `${pct}%`}</span>
      </span>
    </div>
    <button class="plot-body" type="button" data-action="plot" data-plot="${idx}" aria-label="${escapeHTML(aria + keepNote)}" title="${escapeHTML(title)}">
      <span class="plot-art">${plantSVG(plot.strainId, ripe, ripe ? 1 : progress, `p${idx}`, plot.potStyle, isStrainTopTier(state, plot.strainId))}</span>
    </button>
    <div class="plot-foot">
      <button class="pot-next${queued ? ' is-queued' : ''}" type="button" data-action="pot-menu" data-pot="${idx}" aria-haspopup="dialog" aria-expanded="${expanded}" title="${escapeHTML(nextTitle)}${keepNote}" aria-label="Next strain for pot ${idx + 1}: ${escapeHTML(nextStrain.name)}. Growing ${escapeHTML(strain.name)} now. Pick a strain.">
        <i class="strain-dot pot-next-dot" style="--dot:${nextStrain.colors.bud}" aria-hidden="true"></i>
        <span class="pot-next-name">${escapeHTML(nextStrain.short)}</span>
        <i class="pot-caret" aria-hidden="true"></i>
      </button>
      <span class="plot-yield" title="${yieldQty} buds from this plant"><span>+${yieldQty}</span><span class="yield-word">buds</span></span>
    </div>
    <span class="plot-next-line${queued ? ' is-queued' : ''}" data-plot-next="${idx}" aria-hidden="true">${queued ? (ripe ? 'Harvest to sow next' : `Next in ${formatGrow(secondsLeft)}`) : ''}</span>
    <span class="plot-bar" aria-hidden="true"><i data-plot-bar="${idx}" style="width:${ripe ? 100 : Math.floor(progress * 100)}%"></i></span>
  </div>`;
}

// One shared pop-up menu for choosing the next strain in a pot.
function closePotMenu(restoreFocus = false) {
  if (!potMenu) return;
  const idx = potMenu.idx;
  const anchor = potMenu.anchor;
  potMenu = null;
  const menu = document.getElementById('pot-menu');
  if (menu) menu.remove();
  document.querySelectorAll('[data-action="pot-menu"]').forEach((el) => el.setAttribute('aria-expanded', 'false'));
  if (restoreFocus) {
    const live = anchor && anchor.isConnected && anchor.tagName !== 'CANVAS'
      ? anchor
      : document.querySelector(`[data-action="pot-menu"][data-pot="${idx}"]`);
    if (live && live.isConnected) {
      try { live.focus({ preventScroll: true }); } catch { live.focus(); }
    }
  }
}

function openPotMenu(idx, anchor, anchorRect = null, focusSelector = null) {
  if (!state || !anchor) return;
  if (!Number.isInteger(idx) || idx < 0 || idx >= state.unlockedPots) return;
  const plot = state.plots[idx];
  if (!plot) return;
  const current = STRAINS[plot.strainId] || STRAINS.lemon;
  const nextId = nextStrainForPlot(state, plot);
  const kept = Boolean(plot.keep);
  const styleId = POT_STYLES[plot.potStyle] ? plot.potStyle : 'clay';
  const nextLockedStyle = POT_STYLE_ORDER.map((id) => POT_STYLES[id]).find((style) => !potStyleUnlocked(state, style.id)) || null;
  const styleButtons = POT_STYLE_ORDER.map((id) => {
    const style = POT_STYLES[id];
    const unlockedStyle = potStyleUnlocked(state, id);
    const active = id === styleId;
    const label = unlockedStyle ? style.name : `${style.name} unlocks at level ${style.unlockLevel}`;
    return `<button class="pot-style-btn${active ? ' is-selected' : ''}" type="button" role="radio" aria-checked="${active}" aria-label="${escapeHTML(label)}" title="${escapeHTML(label)}" data-pot-style="${id}" data-pot-style-pick="${idx}"${unlockedStyle ? '' : ' disabled'}>
      <span class="pot-swatch" style="--sw-b:${style.body[1]};--sw-r:${style.rim[0]}" aria-hidden="true">${unlockedStyle ? '' : icon('lock')}</span>
      <span class="pot-style-name">${escapeHTML(style.short)}</span>
    </button>`;
  }).join('');
  const options = STRAIN_ORDER
    .filter((id) => state.unlocked[id])
    .map((id) => {
      const strain = STRAINS[id];
      const picked = id === nextId;
      const growing = id === plot.strainId && !picked;
      return `<button class="pot-menu-item${picked ? ' is-selected' : ''}" type="button" role="option" aria-selected="${picked}" data-pot-pick="${idx}" data-strain="${id}">
        <i class="strain-dot" style="--dot:${strain.colors.bud}"></i>
        <span class="pot-menu-name">${escapeHTML(strain.name)}</span>
        ${growing ? '<span class="pot-menu-tag">Growing</span>' : ''}
        ${picked ? `<span class="pot-menu-check">${icon('check')}<span>Next</span></span>` : ''}
      </button>`;
    })
    .join('');
  closePotMenu(false);
  const menu = document.createElement('div');
  menu.className = 'pot-menu';
  menu.id = 'pot-menu';
  menu.setAttribute('role', 'dialog');
  menu.setAttribute('aria-label', `Next seed for pot ${idx + 1}`);
  menu.innerHTML = `<div class="pot-menu-head">
      <span class="pot-menu-title">Next seed · Pot ${idx + 1}</span>
      <span class="pot-menu-sub">Growing ${escapeHTML(current.name)}</span>
    </div>
    <div class="pot-menu-list" role="listbox" aria-label="Strains for pot ${idx + 1}">${options}</div>
    <p class="pot-menu-note">${isPlotRipe(state, plot, Date.now()) ? 'This plant is ripe. Harvest it to sow your pick.' : nextId === plot.strainId ? 'Pick the strain to plant after this one.' : `${escapeHTML(current.name)} finishes first, then your pick grows next.`}${kept ? ' Kept when you use Sow all.' : ''}</p>
    <div class="pot-style-block">
      <div class="pot-style-head"><span>Pot style</span><small>Pot ${idx + 1}</small></div>
      <div class="pot-style-grid" role="radiogroup" aria-label="Pot style for pot ${idx + 1}">${styleButtons}</div>
      ${nextLockedStyle ? `<p class="pot-style-hint">Next style: ${escapeHTML(nextLockedStyle.name)} at level ${nextLockedStyle.unlockLevel}.</p>` : ''}
    </div>
    <button class="pot-menu-keep${kept ? ' is-on' : ''}" type="button" role="switch" aria-checked="${kept}" data-pot-keep="${idx}">
      <span class="pot-menu-keep-ico" aria-hidden="true">${icon(kept ? 'check' : 'lock')}</span>
      <span class="pot-menu-keep-copy"><strong>Keep this strain</strong><small>${kept ? 'Sow all skips this pot.' : 'Hold this pot when you use Sow all.'}</small></span>
    </button>`;
  document.body.appendChild(menu);
  const rect = anchorRect || anchor.getBoundingClientRect();
  const mw = menu.offsetWidth;
  const mh = menu.offsetHeight;
  const margin = 8;
  const left = clamp(rect.left, margin, Math.max(margin, window.innerWidth - mw - margin));
  let top = rect.bottom + 6;
  if (top + mh > window.innerHeight - margin) top = Math.max(margin, rect.top - mh - 6);
  menu.style.left = `${Math.round(left)}px`;
  menu.style.top = `${Math.round(top)}px`;
  potMenu = { idx, anchor };
  document.querySelectorAll('[data-action="pot-menu"]').forEach((el) => {
    el.setAttribute('aria-expanded', el.dataset.pot === String(idx) ? 'true' : 'false');
  });
  const focusTarget = (focusSelector && menu.querySelector(focusSelector)) || menu.querySelector('.pot-menu-item.is-selected') || menu.querySelector('.pot-menu-item');
  if (focusTarget) {
    try { focusTarget.focus({ preventScroll: true }); } catch { focusTarget.focus(); }
    try { focusTarget.scrollIntoView({ block: 'nearest' }); } catch { /* the menu still works without scrolling */ }
  }
}

function handlePotMenu(idx, anchor, anchorRect = null) {
  if (!state) return;
  const unlockedCount = STRAIN_ORDER.filter((id) => state.unlocked[id]).length;
  if (!guideSeen('keep') && unlockedCount >= 2) {
    if (potMenu && potMenu.idx === idx) closePotMenu(false);
    queueGuide('keep', 0);
    return;
  }
  if (potMenu && potMenu.idx === idx) {
    closePotMenu(true);
    return;
  }
  openPotMenu(idx, anchor, anchorRect);
}

function renderGarden(now = Date.now()) {
  const growerLevel = state.upgrades.grower || 0;
  const cashierLevel = state.upgrades.cashier || 0;
  const onlinePackingLevel = state.upgrades.onlinePacking || 0;
  const rollerLevel = state.upgrades.roller || 0;
  const keeperLevel = state.upgrades.keeper || 0;
  const riderLevel = state.upgrades.rider || 0;
  const kitchenBuilt = (state.upgrades.kitchen || 0) > 0;
  const chefLevel = state.upgrades.chef || 0;
  const foodRiderLevel = state.upgrades.foodRider || 0;
  const kitchenPetLevel = state.upgrades.kitchenPet || 0;
  const rolleryBuilt = (state.upgrades.rollery || 0) > 0;
  const headBuilt = headShopBuilt(state);
  const loungeOpen = loungeBuilt(state);
  const loungeDecor = state.upgrades.loungeDecor || 0;
  const loungeTreats = state.upgrades.loungeTreats || 0;
  const headPetLevel = state.upgrades.headPet || 0;
  const headMascotLevel = state.upgrades.headMascot || 0;
  const runnerLevel = state.upgrades.jarRunner || 0;
  const rollPetLevel = state.upgrades.rollPet || 0;
  const ripe = ripePlotIndices(state, now);
  const selected = STRAINS[state.selectedStrain] || STRAINS.lemon;
  const options = STRAIN_ORDER
    .filter((id) => state.unlocked[id])
    .map((id) => `<option value="${id}"${id === state.selectedStrain ? ' selected' : ''}>${escapeHTML(STRAINS[id].name)}</option>`)
    .join('');

  const popping = recentHarvests;
  recentHarvests = new Set();
  const plots = Array.from({ length: POT_COUNT }, (_, i) => plotHTML(i, now, popping)).join('');

  const duties = [];
  if (growerLevel > 0) duties.push('your grower trims ripe plants');
  if (cashierLevel > 0) duties.push('your cashier fills ready orders');
  if (onlinePackingLevel > 0) duties.push('your cashier carries online parcels to the rack');
  if (rollerLevel > 0) duties.push('your rollers turn jars into joints');
  if (keeperLevel > 0) duties.push('your tea keeper pours cups for guests');
  if (riderLevel > 0) duties.push('your rider bikes out online orders');
  if (kitchenBuilt && chefLevel > 0) duties.push('your chef cooks food orders in the garden kitchen');
  if (headShopActive(state)) duties.push('your head shop crew sells papers, drinks, and glass');
  if (loungeOpen) duties.push('lounge guests relax by the koi pond, feed the fish, and leave tips');
  let sub = 'Tap a ripe plant to harvest it.';
  if (duties.length === 1) {
    const duty = duties[0];
    sub = `${duty.charAt(0).toUpperCase()}${duty.slice(1)} for you. You can still lend a hand anytime.`;
  } else if (duties.length > 1) {
    const joined = `${duties.slice(0, -1).join(', ')} and ${duties[duties.length - 1]}`;
    sub = `${joined.charAt(0).toUpperCase()}${joined.slice(1)}. Enjoy the greenery.`;
  }

  const rolleryRow = rolleryBuilt ? `<div class="kitchen-row rollery-row">
        <div class="kitchen-bar rollery-bar">
          <span class="mini-label">${icon('joint')} The rolling room</span>
          <span class="kitchen-chips">
            ${rollerLevel > 0 ? `<span class="chip chip-auto chip-roller" title="Your rollers turn jars into joints at the rolling tables.">${icon('joint')}<span class="chip-auto-text">${rollerLevel} roller${rollerLevel === 1 ? '' : 's'}</span></span>` : `<span class="chip chip-kitchen-idle">${icon('joint')}<span class="chip-auto-text">Hire a Roller</span></span>`}
            ${runnerLevel > 0 ? `<span class="chip chip-auto chip-runner" title="Your Jar Runner fetches jars from the shop shelf and stocks the rollers.">${icon('jar')}<span class="chip-auto-text">Runner stocks jars</span></span>` : ''}
            ${rollPetLevel > 0 ? `<span class="chip chip-auto chip-pet" title="Puff the rolling pup speeds up the rolling crew.">${icon('pets')}<span class="chip-auto-text">Puff +${Math.round((ROLL_PET_SPEED[rollPetLevel] - 1) * 100)}%</span></span>` : ''}
          </span>
        </div>
        <div class="room-wrap rollery-wrap" data-rollery data-scene="rollery"></div>
      </div>` : '';

  patchHTML(els.garden, `
    <div class="garden-head">
      <div class="garden-title">
        <span class="mini-label">${icon('leaf')} The greenhouse</span>
        <h1>Grow something gentle</h1>
        <p class="garden-sub">${sub}</p>
      </div>
      <button class="btn btn-harvest" type="button" data-action="harvest-all" ${ripe.length === 0 ? 'disabled' : ''} aria-label="Harvest all ripe plants">
        ${icon('shears')}<span>Harvest all</span>${ripe.length > 0 ? `<span class="btn-badge">${ripe.length}</span>` : ''}
      </button>
    </div>
    <div class="scene scene-room">
      <div class="scene-top">
        <label class="seed-picker" title="Set the next strain for every pot that is not kept. Each pot also has its own small menu.">
          <span class="seed-icon">${icon('sprout')}</span>
          <span class="seed-text">
            <span class="seed-label">Sow all</span>
            <span class="seed-select-wrap">
              <i class="strain-dot" style="--dot:${selected.colors.bud}"></i>
              <select id="strain-select" aria-label="Strain to sow in all pots next">${options}</select>
            </span>
          </span>
        </label>
        <div class="scene-chips">
          <span class="chip chip-climate">${icon('sun')} 24° · sunny</span>
          ${growerLevel > 0 ? `<span class="chip chip-auto" role="note" aria-label="Grower trims ripe plants for you" title="Your Greenhouse Grower trims ripe plants.">${icon('shears')}<span class="chip-auto-text">Grower trims</span></span>` : ''}
          ${cashierLevel > 0 ? `<span class="chip chip-auto chip-cashier" role="note" aria-label="${onlinePackingLevel > 0 ? 'Cashier fills counter orders and carries online parcels to the rack' : 'Cashier fills ready orders for you'}" title="${onlinePackingLevel > 0 ? 'Your Counter Cashier fills counter orders and carries ready online parcels to the rack.' : 'Your Counter Cashier packs ready orders.'}">${icon('bell')}<span class="chip-auto-text">${onlinePackingLevel > 0 ? 'Cashier packs online' : 'Cashier fills'}</span></span>` : ''}
          ${keeperLevel > 0 ? `<span class="chip chip-auto chip-keeper" role="note" aria-label="Tea keeper pours tea for visitors" title="Your Tea Keeper pours warm cups for visitors at the kettle corner.">${icon('teacup')}<span class="chip-auto-text">Keeper pours</span></span>` : ''}
          ${riderLevel > 0 ? `<span class="chip chip-auto chip-rider" role="note" aria-label="Delivery rider bikes online orders out for you" title="Your Delivery Rider carries packed online orders out on the bike.">${icon('bike')}<span class="chip-auto-text">Rider delivers</span></span>` : ''}
        </div>
      </div>
      <div class="room-wrap" data-room data-scene="room"></div>
      ${kitchenBuilt ? `<div class="kitchen-row">
        <div class="kitchen-bar">
          <span class="mini-label">${icon('kitchen')} The garden kitchen</span>
          <span class="kitchen-chips">
            ${chefLevel > 0 ? `<span class="chip chip-auto chip-chef" title="Your Head Chef walks between the prep counter, oven, stove, and pack table.">${icon('chef')}<span class="chip-auto-text">Chef cooks</span></span>` : `<span class="chip chip-kitchen-idle">${icon('chef')}<span class="chip-auto-text">Hire a Head Chef</span></span>`}
            ${foodRiderLevel > 0 ? `<span class="chip chip-auto chip-courier" title="Your Kitchen Courier carries boxed treats out on the cart.">${icon('courier')}<span class="chip-auto-text">Courier delivers</span></span>` : ''}
            ${kitchenPetLevel > 0 ? `<span class="chip chip-auto chip-pet" title="Muffin the kitchen cat speeds up the kitchen crew.">${icon('cat')}<span class="chip-auto-text">Muffin +${Math.round((KITCHEN_PET_SPEED[kitchenPetLevel] - 1) * 100)}%</span></span>` : ''}
          </span>
        </div>
        <div class="room-wrap kitchen-wrap" data-kitchen data-scene="kitchen"></div>
      </div>` : ''}
      ${rolleryRow}
      ${headBuilt ? `<div class="kitchen-row headshop-row">
        <div class="kitchen-bar headshop-bar">
          <span class="mini-label">${icon('store')} The head shop</span>
          <span class="kitchen-chips">
            ${(state.upgrades.hsCashier || 0) > 0 ? `<span class="chip chip-auto chip-headcashier" title="Your Head Shop Cashier rings up guests at the counter.">${icon('register')}<span class="chip-auto-text">Cashier rings up</span></span>` : `<span class="chip chip-kitchen-idle">${icon('register')}<span class="chip-auto-text">Hire a Cashier</span></span>`}
            ${(state.upgrades.hsStocker || 0) > 0 ? `<span class="chip chip-auto chip-headstocker" title="Your Head Shop Stocker unloads trucks and fills empty shelves.">${icon('box')}<span class="chip-auto-text">Stocker stocks</span></span>` : `<span class="chip chip-kitchen-idle">${icon('box')}<span class="chip-auto-text">Hire a Stocker</span></span>`}
            ${(state.upgrades.headDrinks || 0) > 0 ? `<span class="chip chip-auto chip-headdrink" title="The drink machine holds 18 cold cans.">${icon('drink')}<span class="chip-auto-text">Drink machine</span></span>` : ''}
            ${(state.upgrades.headGlass || 0) > 0 ? `<span class="chip chip-auto chip-headglass" title="The glass display holds 8 glass pieces.">${icon('bong')}<span class="chip-auto-text">Glass display</span></span>` : ''}
            ${headPetLevel > 0 ? `<span class="chip chip-auto chip-pet" title="Nibbles the hamster speeds up the head shop crew.">${icon('hamster')}<span class="chip-auto-text">Nibbles +${Math.round((HEAD_PET_SPEED[headPetLevel] - 1) * 100)}%</span></span>` : ''}
            ${headMascotLevel > 0 ? `<span class="chip chip-auto chip-mascot" title="The Dancing Joint Mascot adds coins to every head shop sale.">${icon('mascot')}<span class="chip-auto-text">Mascot +${Math.round(HEAD_MASCOT_BONUS[headMascotLevel] * 100)}%</span></span>` : ''}
          </span>
        </div>
        <div class="room-wrap headshop-wrap" data-headshop data-scene="headshop"></div>
      </div>` : ''}
      ${loungeOpen ? `<div class="kitchen-row lounge-row">
        <div class="kitchen-bar lounge-bar">
          <span class="mini-label">${icon('lantern')} The garden lounge</span>
          <span class="kitchen-chips">
            <span class="chip chip-auto chip-lounge" title="Guests relax, feed the koi, drop tips in the jar, and add a little XP and shop reputation.">${icon('heart')}<span class="chip-auto-text">Guests relax</span></span>
            <span class="chip chip-auto chip-loungefish" title="A fish food cup costs ${loungeCupPrice(state)} coins. Guests buy one to feed the koi.">${icon('fish')}<span class="chip-auto-text">Food ${loungeCupPrice(state)}c</span></span>
            <span class="chip chip-auto chip-loungetip" title="Happy guests leave ${loungeTipCoins(state)} coins in the jar and a little XP when they go.">${icon('coin')}<span class="chip-auto-text">Tips +${loungeTipCoins(state)}</span></span>
            ${loungeDecor > 0 ? `<span class="chip chip-auto chip-loungedecor" title="${escapeHTML(LOUNGE_DECOR_EFFECTS[loungeDecor])}">${icon('lantern')}<span class="chip-auto-text">Decor ${loungeDecor}/3</span></span>` : ''}
            <span class="chip chip-auto chip-loungestats" title="Lounge guests who visited so far.">${icon('user')}<span class="chip-auto-text">${formatNumber(state.lounge?.stats?.guests || 0)} guest${(state.lounge?.stats?.guests || 0) === 1 ? '' : 's'}</span></span>
          </span>
        </div>
        <div class="room-wrap lounge-wrap" data-lounge data-scene="lounge"></div>
      </div>` : ''}
      <div class="plots">${plots}</div>
    </div>`);

  // Mount each canvas scene once, when its wrap first appears. On the title screen the scenes live in the street background instead.
  if (!titleOpen) {
    const freshRoom = els.garden.querySelector('[data-room]');
    if (freshRoom && freshRoom !== roomWrap) { roomWrap = freshRoom; room.mount(freshRoom); }
    const freshKitchen = els.garden.querySelector('[data-kitchen]');
    if (freshKitchen) {
      if (freshKitchen !== kitchenWrap) { kitchenWrap = freshKitchen; kitchen.mount(freshKitchen); }
    } else kitchenWrap = null;
    const freshRollery = els.garden.querySelector('[data-rollery]');
    if (freshRollery) {
      if (freshRollery !== rolleryWrap) { rolleryWrap = freshRollery; rollery.mount(freshRollery); }
    } else rolleryWrap = null;
    const freshHead = els.garden.querySelector('[data-headshop]');
    if (freshHead) {
      if (freshHead !== headshopWrap) { headshopWrap = freshHead; headshop.mount(freshHead); }
    } else headshopWrap = null;
    const freshLounge = els.garden.querySelector('[data-lounge]');
    if (freshLounge) {
      if (freshLounge !== loungeWrap) { loungeWrap = freshLounge; lounge.mount(freshLounge); }
    } else loungeWrap = null;
  }
}

// ---------------------------------------------------------------------------
// Tabs
// ---------------------------------------------------------------------------

function getTabDots() {
  const level = levelInfo(state.xp).level;
  const parcelRackFull = ((state.deliver && state.deliver.parcels) ? state.deliver.parcels.length : 0) >= RIDER_PARCEL_MAX;
  // With the top rider level or Online Packing, online orders are packed for you, so only counter orders light the Shop dot.
  const onlineHelp = !riderAutoPacks(state) && !cashierPacksOnline(state) && !parcelRackFull
    && (state.online || []).some((o) => o && !o.pending && orderHave(state, o) >= o.qty);
  const vipHere = (state.orders || []).some((o) => o && !o.pending && o.vipId);
  const nowMs = Date.now();
  const readyOrders = onlineHelp || vipHere || state.orders.some((o) => orderReady(state, o) && orderArrived(state, o, nowMs));
  const anyUpgrade = UPGRADE_ORDER.some((key) => {
    const cost = upgradeCost(state, key);
    return cost != null && !upgradeLevelLocked(state, key) && state.coins >= cost;
  });
  const anyStrain = STRAIN_ORDER.some((id) => {
    const strain = STRAINS[id];
    return !state.unlocked[id] && level >= strain.unlockLevel && state.coins >= strain.cost;
  });
  const journalReady = getJournalOverview(state, Date.now()).claimable > 0 || getMarketOverview(state, Date.now()).canSend;
  return { shop: readyOrders, upgrades: anyUpgrade, strains: anyStrain, journal: journalReady };
}

function renderTabs() {
  const dots = getTabDots();
  patchHTML(els.tabs, TABS.map((tab) => `
    <button class="tab${activeTab === tab.id ? ' is-active' : ''}" type="button" role="tab" id="tab-${tab.id}" aria-selected="${activeTab === tab.id}" aria-controls="side-body" data-action="tab" data-tab="${tab.id}">
      ${icon(tab.icon)}<span>${tab.label}</span>${dots[tab.id] ? '<i class="tab-dot" aria-hidden="true"></i>' : ''}
    </button>`).join(''));
}

// ---------------------------------------------------------------------------
// Side panel: shop
// ---------------------------------------------------------------------------

function pendingCardHTML() {
  return `<article class="order-card order-slim is-pending" aria-label="A new neighbor is on the way">
    <span class="order-avatar pending-avatar" aria-hidden="true">${icon('bell')}</span>
    <div class="order-slim-copy">
      <div class="order-slim-name"><strong>A new friend is on the way…</strong></div>
      <div class="order-slim-meta"><span>The shop bell will jingle in a moment.</span></div>
    </div>
    <span class="pending-dots" aria-hidden="true"><i></i><i></i><i></i></span>
  </article>`;
}

function orderCardHTML(order, now) {
  if (!order || order.pending) return pendingCardHTML();
  const strain = STRAINS[order.strainId];
  if (!strain) return pendingCardHTML();
  const kind = order.kind === 'joint' ? 'joint' : 'bud';
  const basket = order.kind === 'basket' ? orderBasketNeeds(order) : null;
  const have = orderHave(state, order);
  const stockReady = orderReady(state, order);
  const arrived = orderArrived(state, order, now);
  const can = stockReady && arrived;
  const short = orderShort(state, order);
  const totalMs = Math.max(1, order.windowMs || 120000);
  const left = Math.max(0, order.expiresAt - now);
  const pct = clamp((left / totalMs) * 100, 0, 100);
  const low = pct < 25;
  const orderId = escapeHTML(order.id);
  const vip = order.vipId ? getVip(order.vipId) : null;
  const special = !vip && order.specialId ? getSpecialGuest(order.specialId) : null;
  const tip = Math.max(0, Math.floor(Number(order.tip) || 0));
  const cashierMs = cashierDelayMs(state);
  const cashierOn = can && cashierMs > 0;
  const cashierSince = cashierOn ? cashierTimers.get(order.id) : null;
  const cashierLeft = cashierOn ? Math.max(0, cashierMs - (cashierSince == null ? 0 : Math.max(0, now - cashierSince))) : 0;
  // Waiting orders stay as one slim row. Ready orders open into a full card with a big button.
  // An order whose goods are ready opens too, but its Fulfill button waits until the customer walks to the counter.
  if (!stockReady) {
    const shortText = basket ? `Still need ${short} more item${short === 1 ? '' : 's'}` : `Need ${short} more`;
    const want = basket
      ? `${basket.jars} × ${escapeHTML(strain.short)} jars · ${basket.joints} joint${basket.joints === 1 ? '' : 's'} · ${basket.treats} × ${escapeHTML(basket.dish.name)}`
      : `${order.qty} × ${escapeHTML(strain.name)}${kind === 'joint' ? ' joints' : ''}`;
    return `<article class="order-card order-slim${vip ? ' is-vip' : ''}${special ? ' is-special' : ''}${basket ? ' is-basket' : ''}">
      ${customerAvatarHTML(order)}
      <div class="order-slim-copy">
        <div class="order-slim-name"><strong>${escapeHTML(order.customer.name)}</strong> would love <span class="order-slim-want"><span class="strain-dot" style="--dot:${strain.colors.bud}"></span>${want}</span></div>
        <div class="order-slim-meta">
          <strong class="order-pay-inline">${icon('coin')}${formatNumber(order.reward)}</strong>
          <span class="order-xp">+${formatNumber(order.xp)} XP</span>
          ${tip > 0 ? `<span class="order-tip">+${formatNumber(tip)} tip</span>` : ''}
          ${vip ? `<span class="vip-role">${icon('star')} VIP</span>` : ''}
          ${special ? `<span class="guest-role is-slim">${escapeHTML(special.emoji)} ${escapeHTML(special.role)}</span>` : ''}
          ${basket ? `<span class="order-short">${shortText}</span>` : ''}
        </div>
      </div>
      <div class="order-slim-side">
        <div class="patience${low ? ' is-low' : ''}" aria-hidden="true"><i data-order-timer="${orderId}" style="width:${pct.toFixed(1)}%"></i></div>
        <span class="order-time" aria-label="Time left for this order">${formatCountdown(left)}</span>
        <span class="order-slim-need">${shortText}</span>
      </div>
    </article>`;
  }
  const wantLine = basket
    ? `<div class="order-want"><span class="strain-dot" style="--dot:${strain.colors.bud}"></span><span>${basket.jars} × ${escapeHTML(strain.name)} jars</span></div>
        <div class="order-kind order-kind-basket">${icon('joint')} ${basket.joints} joint${basket.joints === 1 ? '' : 's'}</div>
        <div class="order-kind order-kind-basket">${icon(basket.dish.icon)} ${basket.treats} × ${escapeHTML(basket.dish.name)}</div>`
    : `<div class="order-want"><span class="strain-dot" style="--dot:${strain.colors.bud}"></span><span>${order.qty} × ${escapeHTML(strain.name)}</span></div>
        ${kind === 'joint' ? `<div class="order-kind">${icon('joint')} Joints</div>` : ''}`;

  return `<article class="order-card is-ready${vip ? ' is-vip' : ''}${special ? ' is-special' : ''}${basket ? ' is-basket' : ''}">
    <div class="order-top">
      ${customerAvatarHTML(order)}
      <div class="order-copy">
        <div class="order-name"><strong>${escapeHTML(order.customer.name)}</strong> would love</div>
        ${vip ? `<div class="vip-role">${icon('star')} VIP guest · ${escapeHTML(vip.role)}</div>` : ''}
        ${special ? `<div class="guest-role">${escapeHTML(special.emoji)} Special guest · ${escapeHTML(special.role)}</div>` : ''}
        ${wantLine}
        <div class="order-note">“${escapeHTML(order.note)}”</div>
        ${cashierOn ? `<div class="order-auto" data-order-auto="${orderId}" data-delay="${cashierMs}">${icon('bell')}<span data-order-auto-text>Cashier packs in ${formatAutoLeft(cashierLeft)}</span></div>` : ''}
      </div>
      <div class="order-pay">
        <strong>${icon('coin')}${formatNumber(order.reward)}</strong>
        <span class="order-xp">+${formatNumber(order.xp)} XP</span>
        ${tip > 0 ? `<span class="order-tip">+${formatNumber(tip)} tip</span>` : ''}
      </div>
    </div>
    <div class="order-bottom">
      <div class="patience${low ? ' is-low' : ''}" aria-hidden="true"><i data-order-timer="${orderId}" style="width:${pct.toFixed(1)}%"></i></div>
      <span class="order-time" aria-label="Time left for this order">${formatCountdown(left)}</span>
      <button class="btn btn-order${can ? '' : ' is-waiting'}" type="button" data-action="fulfill" data-order-id="${orderId}" ${can ? '' : 'disabled'}>${can ? 'Fulfill' : (stockReady ? 'Walking in…' : `Need ${short} more`)}</button>
    </div>
  </article>`;
}

// One compact chip for a strain on the shelf. Tap it to sell all of that strain.
function stockChipHTML(kind, id, surplus = null, needs = null) {
  const joint = kind === 'joint';
  const strain = STRAINS[id];
  const store = joint ? state.joints : state.stock;
  const count = store[id] || 0;
  const unit = joint ? jointPrice(state, id) : jarPrice(state, id);
  const total = count * unit;
  const needMap = joint ? (needs ? needs.joints : null) : (needs ? needs.buds : null);
  const reserved = needMap ? Math.min(count, needMap[id] || 0) : 0;
  const spare = surplus ? ((joint ? surplus.joints[id] : surplus.buds[id]) || 0) : 0;
  const spareValue = spare * unit;
  const iconSVG = joint ? jointSVG(id) : jarSVG(id, count);
  if (count <= 0) {
    return `<div class="stock-cell"><button class="stock-chip is-empty" type="button" disabled aria-label="${escapeHTML(strain.name)} ${joint ? 'joints' : 'jar'} is empty">
      <span class="stock-ico">${iconSVG}</span>
      <span class="stock-name">${escapeHTML(strain.short)}</span>
      <span class="stock-num">0</span>
      <span class="stock-coins">empty</span>
    </button></div>`;
  }
  const keptNote = reserved > 0 ? ` ${formatNumber(reserved)} kept for open ${joint ? 'orders' : 'work'}.` : '';
  return `<div class="stock-cell">
    <button class="stock-chip" type="button" data-action="${joint ? 'sell-joints' : 'sell-jar'}" data-strain="${id}" title="${formatNumber(unit)} coin${unit === 1 ? '' : 's'} each" aria-label="Sell all ${formatNumber(count)} ${escapeHTML(strain.name)} ${joint ? 'joints' : 'buds'} for ${formatNumber(total)} coins.${keptNote}">
      <span class="stock-ico">${iconSVG}</span>
      <span class="stock-name">${escapeHTML(strain.short)}</span>
      <span class="stock-num">${formatNumber(count)}</span>
      <span class="stock-coins">+${formatNumber(total)} ${icon('coin')}</span>
      ${reserved > 0 ? `<span class="stock-kept" title="${formatNumber(reserved)} kept for open ${joint ? 'orders' : 'work'}">${icon('lock')}${formatNumber(reserved)}</span>` : ''}
    </button>
    ${spare > 0 && reserved > 0 ? `<button class="text-btn stock-surplus" type="button" data-action="${joint ? 'sell-joints-surplus' : 'sell-jar-surplus'}" data-strain="${id}" aria-label="Sell ${formatNumber(spare)} extra ${escapeHTML(strain.name)} ${joint ? 'joints' : 'buds'} for ${formatNumber(spareValue)} coins and keep ${formatNumber(reserved)} for open ${joint ? 'orders' : 'work'}">Sell ${formatNumber(spare)} extra +${formatNumber(spareValue)}</button>` : ''}
  </div>`;
}

function jointsShelfHTML() {
  if (!(state.upgrades.roller || 0) && totalJoints(state) <= 0) return '';
  const ids = STRAIN_ORDER.filter((id) => state.unlocked[id] && (state.joints[id] || 0) > 0);
  const total = totalJoints(state);
  const surplus = getStockSurplus(state);
  const needs = getStockNeeds(state);
  return `<div class="shelf-subhead">
      <span class="shelf-sub-label">${icon('joint')} Rolled joints</span>
      <span class="shelf-actions">
        ${surplus.totalJoints > 0 ? `<button class="text-btn" type="button" data-action="sell-all-joints-surplus">Sell surplus (${formatNumber(surplus.totalJoints)})</button>` : ''}
        <button class="text-btn" type="button" data-action="sell-all-joints" ${total <= 0 ? 'disabled' : ''}>Sell all joints</button>
      </span>
    </div>
    ${ids.length
      ? `<div class="stock-grid">${ids.map((id) => stockChipHTML('joint', id, surplus, needs)).join('')}</div>`
      : '<p class="tiny-note tiny-note-tight">No joints in stock yet. Start a roller to roll a batch.</p>'}`;
}

// Live status line for one roller, used in the shop card and the roller window.
function rollerStatusText(i) {
  const R = state.rollery; const roller = R && R.rollers ? R.rollers[i] : null;
  if (!roller) return 'Idle';
  const strain = roller.strainId && STRAINS[roller.strainId] ? STRAINS[roller.strainId] : null;
  if (roller.batch != null && roller.remaining === 0 && strain) return `Batch done: ${roller.batch} ${strain.short} joint${roller.batch === 1 ? '' : 's'}`;
  if (!roller.active || !strain) return 'Idle · tap to set up';
  const runnerHired = (state.upgrades.jarRunner || 0) > 0;
  if (!runnerHired && rollerFetching(roller)) return `Fetching jars · ${strain.short}`;
  const waiting = (roller.buds || 0) < 1 && (runnerHired || (state.stock[strain.id] || 0) < 1);
  if (waiting) return `Waiting for jars · ${strain.short}`;
  if (roller.mode === 'count') return `Rolling ${strain.short} · ${Math.max(0, (roller.batch || 0) - (roller.remaining || 0))} of ${roller.batch || 0} done`;
  return `Rolling ${strain.short} · ${roller.buds || 0} jar${(roller.buds || 0) === 1 ? '' : 's'} on the tray`;
}

function runnerStatusText() {
  const lvl = state.upgrades.jarRunner || 0;
  const runner = state.rollery ? state.rollery.runner : null;
  const runner2 = state.rollery ? state.rollery.runner2 : null;
  if (lvl <= 0) return 'No Jar Runner yet. Each roller walks to the shop shelf for its own jars.';
  const two = runner2Hired(state);
  const part = (r, tag) => {
    if (!r || r.status === 'home') return '';
    const strain = STRAINS[r.strainId] || STRAINS.lemon;
    if (r.status === 'fetch') return `${tag} fetching ${strain.short} jars from the shop shelf.`;
    return `${tag} bringing ${r.qty || 0} ${strain.short} jar${(r.qty || 0) === 1 ? '' : 's'} to Roller ${(r.target | 0) + 1}.`;
  };
  const bits = [part(runner, two ? 'Jar Runner 1:' : 'Jar Runner:'), two ? part(runner2, 'Jar Runner 2:') : ''].filter(Boolean);
  if (bits.length) return bits.join(' ');
  return two ? 'Jar Runners: both waiting at the gate for the next jar run.' : 'Jar Runner: waiting at the gate for the next jar run.';
}

// One slim row for a working corner. Tap the row to open its details.
function cornerHTML(id, opts) {
  const open = openCorners.has(id);
  const extra = opts.attrs ? ` ${opts.attrs}` : '';
  return `<article class="corner${open ? ' is-open' : ''}${opts.ready ? ' is-ready' : ''}" data-corner-card="${id}"${extra}>
    <button class="corner-head" type="button" data-action="corner-toggle" data-corner="${id}" aria-expanded="${open}" aria-controls="corner-${id}">
      <span class="corner-ico tint-${opts.tint}" aria-hidden="true">${icon(opts.icon)}</span>
      <span class="corner-copy">
        <span class="mini-label">${opts.label}</span>
        <strong>${opts.title}</strong>
        <span class="corner-sum">${opts.summary}</span>
      </span>
      <span class="corner-side">
        ${opts.badge ? `<span class="corner-badge">${opts.badge}</span>` : ''}
        <span class="corner-chev" aria-hidden="true"><i></i></span>
      </span>
    </button>
    ${open ? `<div class="corner-body" id="corner-${id}">${opts.body}</div>` : ''}
  </article>`;
}

function rolleryCardHTML() {
  const built = (state.upgrades.rollery || 0) > 0;
  const n = rollerCount(state);
  const total = totalJoints(state);
  const base = { icon: 'joint', tint: 'roller', label: 'The rolling room', title: 'Roll joints to order' };
  if (!built) {
    return cornerHTML('roll', { ...base, summary: `Opens at level ${upgradeLevelRequirement(state, 'rollery')}`, body: `
      <p class="station-locked">Build the Rolling Room to open the rolling yard.</p>
      ${upgradeCardHTML('rollery')}` });
  }
  if (n <= 0) {
    return cornerHTML('roll', { ...base, summary: `Opens at level ${upgradeLevelRequirement(state, 'roller')}`, body: `
      <p class="station-locked">Hire a Joint Roller to open the rolling tables.</p>
      ${upgradeCardHTML('roller')}` });
  }
  const runnerLevel = state.upgrades.jarRunner || 0;
  const rollers = state.rollery && Array.isArray(state.rollery.rollers) ? state.rollery.rollers : [];
  let activeCount = 0;
  for (let i = 0; i < n; i += 1) if (rollers[i] && rollers[i].active) activeCount += 1;
  const summary = activeCount > 0
    ? `${activeCount} rolling · ${formatNumber(total)} joint${total === 1 ? '' : 's'} in stock`
    : `${n} roller${n === 1 ? '' : 's'} · ${formatNumber(total)} joint${total === 1 ? '' : 's'} in stock`;
  const badge = `${n} roller${n === 1 ? '' : 's'}`;
  const rows = [];
  for (let i = 0; i < n; i += 1) {
    const roller = state.rollery && state.rollery.rollers ? state.rollery.rollers[i] : null;
    const on = Boolean(roller && roller.active);
    const cols = roller && roller.strainId && STRAINS[roller.strainId] ? STRAINS[roller.strainId].colors : null;
    rows.push(`<button class="roller-row${on ? ' is-on' : ''}" type="button" data-action="roller-open" data-roller="${i}" aria-label="Roller ${i + 1}: ${escapeHTML(rollerStatusText(i))}. Open its controls.">
      <span class="roller-num">${i + 1}</span>
      <span class="roller-copy">
        <strong>Roller ${i + 1}${cols ? ` <i class="strain-dot" style="--dot:${cols.bud}"></i>` : ''}</strong>
        <span data-roller-status="${i}">${escapeHTML(rollerStatusText(i))}</span>
      </span>
      <span class="roller-go">${icon('sliders')}</span>
    </button>`);
  }
  return cornerHTML('roll', { ...base, badge, summary, body: `
    <div class="station-status is-rolling" data-runner-wrap><span class="runner-ico">${icon('jar')}</span><span data-runner-line>${escapeHTML(runnerStatusText())}</span></div>
    <div class="roller-list">${rows.join('')}</div>
    ${runnerLevel <= 0 ? upgradeCardHTML('jarRunner') : (!runner2Hired(state) ? upgradeCardHTML('jarRunner2') : '')}
    <p class="station-note">Tap a roller to pick its strain and how long to roll. One bud makes one joint.</p>` });
}

// One line that says what the head shop is doing right now.
function headShopStatusLine(now = Date.now()) {
  const H = state.head;
  if (!H) return '';
  if (!headShopActive(state)) return 'Hire a cashier and a stocker to open the shop.';
  const truck = H.truck;
  if (truck.status === 'coming') return `Truck load on the way · arrives in <span data-head-arrive>${formatAutoLeft(Math.max(0, (truck.arriveAt || now) - now))}</span>`;
  if (truck.status === 'here') return `Truck at the dock · ${truck.boxes.length} box${truck.boxes.length === 1 ? '' : 'es'} to unload`;
  const guests = Array.isArray(H.guests) ? H.guests.length : 0;
  const job = H.stocker ? H.stocker.job : null;
  let line = guests > 0 ? `${guests} guest${guests === 1 ? '' : 's'} in the shop.` : 'Waiting for the next guest.';
  if (job) {
    if (job.kind === 'unload') line += ` Stocker is carrying ${job.boxes.length} box${job.boxes.length === 1 ? '' : 'es'} to the back room.`;
    else {
      const fixture = HEAD_FIXTURES[job.fixture];
      line += ` Stocker is filling the ${fixture ? fixture.name.toLowerCase() : 'shelf'}.`;
    }
  }
  return line;
}

function headShopCardHTML(now = Date.now()) {
  const base = { icon: 'store', tint: 'headshop', label: 'The head shop', title: 'Papers, lighters, drinks, and glass' };
  if (!headShopBuilt(state)) {
    return cornerHTML('head', { ...base, attrs: 'id="need-anchor-head"', summary: `Opens at level ${upgradeLevelRequirement(state, 'headshop')}`, body: `
      <p class="station-locked">Build the Head Shop to open it.</p>
      ${upgradeCardHTML('headshop')}` });
  }
  const H = state.head;
  const open = headOpenFixtures(state);
  const shelfChips = open.map((id) => {
    const fixture = HEAD_FIXTURES[id];
    const n = headShelfCount(state, id);
    return `<span class="head-chip${n === 0 ? ' is-empty' : ''}">${icon(fixture.icon)}<span>${escapeHTML(fixture.short)} ${n}/${fixture.capacity}</span></span>`;
  }).join('');
  const storage = headStorageTotal(state);
  const cashierLevel = state.upgrades.hsCashier || 0;
  const stockerLevel = state.upgrades.hsStocker || 0;
  const crewMissing = cashierLevel <= 0 || stockerLevel <= 0;
  const truck = H.truck;
  const busy = truck.status === 'coming';
  const atDock = truck.status === 'here';
  const price = headLoadPrice(state);
  const restockUnits = headLoadUnits();
  const truckLabel = busy
    ? `Arrives in <span data-head-arrive>${formatAutoLeft(Math.max(0, (truck.arriveAt || now) - now))}</span>`
    : atDock
      ? `${icon('truck')} Truck at the dock`
      : `${icon('truck')} Call restock · ${formatNumber(price)}`;
  const badge = headShopActive(state) ? `${(H.guests || []).length}/${HEAD_GUEST_MAX} guests` : 'Needs crew';
  const priceNote = stockerLevel >= 4 ? ' Your top stocker saves 15% on every restock.' : '';
  return cornerHTML('head', { ...base, attrs: 'id="need-anchor-head"', badge, summary: `Back room ${storage}/${HEAD_STORAGE_CAP} · ${headShopStatusLine(now)}`, body: `
    <div class="head-shelf-row">${shelfChips}<span class="head-chip head-chip-store">${icon('box')}<span>Back room ${storage}/${HEAD_STORAGE_CAP}</span></span></div>
    <div class="head-truck-row">
      <button class="btn btn-soft btn-head-truck" type="button" data-action="head-truck" ${busy || atDock || stockerLevel <= 0 ? 'disabled' : ''} aria-label="${escapeHTML(`Call a restock truck for ${formatNumber(price)} coins`)}">${truckLabel}</button>
      <button class="head-auto-toggle${H.autoOrder ? ' is-on' : ''}" type="button" role="switch" aria-checked="${H.autoOrder}" data-action="head-auto">${icon(H.autoOrder ? 'check' : 'truck')}<span>Auto-restock ${H.autoOrder ? 'on' : 'off'}</span></button>
    </div>
    <p class="station-note">Restock: ${formatNumber(restockUnits)} shared items for ${formatNumber(price)} coins. Any back-room stock can fill any shelf, and any shelf with stock can sell any item it carries.${priceNote}</p>
    <p class="station-note">Guests browse the shelves and pay at the counter. The stocker starts filling a shelf or machine as soon as its count reaches 0. On auto-restock, a truck comes when the back room has ${HEAD_TRUCK_ORDER_AT} items or fewer.</p>
    ${crewMissing ? `<div class="head-hire">${cashierLevel <= 0 ? upgradeCardHTML('hsCashier') : ''}${stockerLevel <= 0 ? upgradeCardHTML('hsStocker') : ''}</div>` : ''}` });
}

function teaCardHTML() {
  const level = state.upgrades.keeper || 0;
  const base = { icon: 'teacup', tint: 'keeper', label: 'The kettle corner', title: 'A warm cup for visitors' };
  if (!(level > 0)) {
    return cornerHTML('tea', { ...base, summary: `Opens at level ${upgradeLevelRequirement(state, 'keeper')}`, body: `
      <p class="station-locked">Hire a Tea Keeper to start pouring.</p>
      ${upgradeCardHTML('keeper')}` });
  }
  return cornerHTML('tea', { ...base, badge: `+${TEA_TIPS[level]} a cup`, summary: `Tea is on · every ${TEA_SECONDS[level]}s`, body: `
    <div class="station-status is-running">${icon('teacup')}<span>Tea is on</span><span class="station-count" data-tea-next>Next cup in ${formatAutoLeft(keeperTeaMs(state))}</span></div>
    <p class="station-note">Every cup earns +${TEA_TIPS[level]} coin${TEA_TIPS[level] === 1 ? '' : 's'} and a little XP from a guest, poured every ${TEA_SECONDS[level]}s while your shop is open.</p>` });
}

function onlineRowHTML(order, now) {
  const strain = STRAINS[order.strainId];
  if (!strain) return '';
  const kind = order.kind === 'joint' ? 'joint' : 'bud';
  const have = orderHave(state, order);
  const short = Math.max(0, order.qty - have);
  const parcels = state.deliver && Array.isArray(state.deliver.parcels) ? state.deliver.parcels.length : 0;
  const full = parcels >= RIDER_PARCEL_MAX;
  const packing = Boolean(state.deliver && state.deliver.cashier && state.deliver.cashier.orderId === order.id);
  const can = have >= order.qty && !full && !packing;
  const id = escapeHTML(order.id);
  const name = escapeHTML(order.customer.name);
  const itemWord = kind === 'joint' ? 'joint' : 'bud';
  const left = Math.max(0, order.expiresAt - now);
  let label = 'Pack';
  if (packing) label = 'Packing…';
  else if (full) label = 'Rack full';
  else if (have < order.qty) label = `Need ${short} more`;
  let aria = `Pack ${name}'s online order: ${order.qty} ${escapeHTML(strain.name)} ${itemWord}${order.qty === 1 ? '' : 's'}. Pays ${formatNumber(order.reward)} coins and ${formatNumber(order.xp)} XP on delivery.`;
  if (packing) aria = `Your cashier is carrying ${name}'s order to the parcel rack.`;
  else if (full && have >= order.qty) aria = `The parcel crate is full. Wait for the rider to come back before packing ${name}'s order.`;
  else if (have < order.qty) aria = `Need ${short} more ${itemWord}${short === 1 ? '' : 's'} for ${name}'s online order.`;

  return `<div class="online-row${can ? ' is-ready' : ''}" data-online-row="${id}">
    ${customerAvatarHTML(order)}
    <div class="online-copy">
      <div class="online-name"><strong>${name}</strong><span class="order-kind order-kind-online">${icon('bike')} Online</span></div>
      <div class="online-want"><span class="strain-dot" style="--dot:${strain.colors.bud}"></span><span>${order.qty} × ${escapeHTML(strain.name)}</span>${kind === 'joint' ? `<span class="order-kind">${icon('joint')} Joints</span>` : ''}</div>
      <div class="online-meta">${icon('coin')} ${formatNumber(order.reward)} · +${formatNumber(order.xp)} XP · <span class="online-time" data-online-time="${id}">${formatCountdown(left)}</span></div>
      ${packing ? `<div class="order-auto online-auto">${icon('bell')}<span>Cashier is bringing this to the rack</span></div>` : ''}
    </div>
    <button class="btn btn-pack" type="button" data-action="pack-online" data-order-id="${id}" aria-label="${escapeHTML(aria)}" ${can ? '' : 'disabled'}>${label}</button>
  </div>`;
}

function onlineCardHTML(now) {
  const level = state.upgrades.rider || 0;
  const hired = level > 0;
  const online = hired && Array.isArray(state.online) ? state.online.filter((o) => o && !o.pending) : [];
  const deliver = state.deliver || { status: 'home', parcels: [], load: [] };
  const parcels = Array.isArray(deliver.parcels) ? deliver.parcels.length : 0;
  const away = hired && (deliver.status === 'out' || deliver.status === 'back');
  const cashierOn = cashierPacksOnline(state);
  const job = cashierOn && deliver.cashier && deliver.cashier.orderId ? deliver.cashier : null;
  const base = { icon: 'bike', tint: 'rider', label: 'Online orders', title: 'Parcels for the road', attrs: 'id="need-anchor-online"' };
  if (!hired) {
    return cornerHTML('online', { ...base, summary: `Opens at level ${upgradeLevelRequirement(state, 'rider')}`, body: `
      <p class="station-locked">Hire a Delivery Rider to start delivering.</p>
      ${upgradeCardHTML('rider')}` });
  }
  let summary = 'Rider is in';
  if (away) summary = 'Rider is out on the road';
  else if (job) summary = 'Cashier is carrying a parcel';
  else if (parcels > 0) summary = `${parcels} parcel${parcels === 1 ? '' : 's'} packed`;
  else if (online.length) summary = `${online.length} online order${online.length === 1 ? '' : 's'} waiting`;
  const auto = riderAutoPacks(state);
  let statusClass = 'is-idle';
  let statusHTML = auto && cashierOn
    ? `${icon('bike')}<span>Rider is in. Your cashier and rider pack ready orders.</span>`
    : auto
      ? `${icon('bike')}<span>Rider is in and packs ready orders for you.</span>`
      : `${icon('bike')}<span>Rider is in. Pack a parcel and he will head out.</span>`;
  if (away) {
    statusClass = 'is-riding';
    const left = formatAutoLeft(riderBackInMs(state, now));
    const load = Array.isArray(deliver.load) ? deliver.load.length : 0;
    statusHTML = deliver.status === 'out'
      ? `${icon('bike')}<span>On the road · ${load} parcel${load === 1 ? '' : 's'}</span><span class="station-count" data-rider-next>Back in ${left}</span>`
      : `${icon('bike')}<span>Heading back to the shop</span><span class="station-count" data-rider-next>Back in ${left}</span>`;
  } else if (job) {
    statusClass = 'is-running';
    const strain = STRAINS[job.strainId] || STRAINS.lemon;
    statusHTML = `${icon('bell')}<span>Cashier is carrying a ${escapeHTML(strain.short)} parcel to the rack.</span>`;
  } else if (parcels > 0) {
    statusClass = 'is-running';
    statusHTML = `${icon('bike')}<span>${parcels} parcel${parcels === 1 ? '' : 's'} packed. The rider is loading up.</span>`;
  }
  const cap = riderCapacity(state);
  const rows = online.length
    ? online.map((order) => onlineRowHTML(order, now)).join('')
    : '<p class="tiny-note tiny-note-tight">No online orders right now. Fresh ones arrive in a moment.</p>';
  const packNote = auto && cashierOn
    ? `Your cashier carries ready orders to the rack, and your top-level rider packs any others about every ${AUTO_PACK_SECONDS} seconds.`
    : auto
      ? `Your top-level rider packs ready orders for you about every ${AUTO_PACK_SECONDS} seconds.`
      : cashierOn
        ? 'Your cashier packs ready online orders and carries them to the rack for the rider.'
        : 'Pack a parcel to set stock aside.';
  return cornerHTML('online', { ...base, summary, badge: away ? 'On the road' : undefined, body: `
    <div class="station-status ${statusClass}">${statusHTML}</div>
    <div class="online-orders">${rows}</div>
    ${!cashierOn ? upgradeCardHTML('onlinePacking') : ''}
    <p class="station-note">${packNote} Each trip carries ${cap} parcel${cap === 1 ? '' : 's'} and takes ${RIDER_TRIP_SECONDS[level]}s round trip.</p>` });
}

const KITCHEN_RECIPE_NOTE = 'Brownies use 2 buds and go prep → oven → pack. Pancakes use 2 buds and go prep → stove → pack. Burgers use 3 buds and go prep → oven → stove → pack.';

function foodRowHTML(order, now) {
  const dish = DISHES[order.dishId];
  const strain = STRAINS[order.strainId];
  if (!dish || !strain) return '';
  const stock = state.stock[order.strainId] || 0;
  const missing = Math.max(0, dish.buds * order.qty - stock);
  const ready = missing <= 0;
  const id = escapeHTML(order.id);
  const name = escapeHTML(order.customer.name);
  const left = Math.max(0, order.expiresAt - now);
  const dishName = order.qty === 1 ? dish.one : dish.name;
  const vip = order.vipId ? getVip(order.vipId) : null;
  const tip = Math.max(0, Math.floor(Number(order.tip) || 0));
  return `<div class="online-row food-row${ready ? ' is-ready' : ''}${vip ? ' is-vip' : ''}" data-food-row="${id}">
    ${customerAvatarHTML(order)}
    <div class="online-copy">
      <div class="online-name"><strong>${name}</strong><span class="order-kind order-kind-food">${icon(dish.icon)} ${escapeHTML(dish.name)}</span></div>
      ${vip ? `<div class="vip-role">${icon('star')} VIP guest · ${escapeHTML(vip.role)}</div>` : ''}
      <div class="online-want"><span class="strain-dot" style="--dot:${strain.colors.bud}"></span><span>${order.qty} × ${escapeHTML(strain.short)} ${escapeHTML(dishName)}</span></div>
      <div class="online-meta">${icon('coin')} ${formatNumber(order.reward)}${tip > 0 ? ` <span class="order-tip">+${formatNumber(tip)} tip</span>` : ''} · +${formatNumber(order.xp)} XP · <span class="online-time" data-food-time="${id}">${formatCountdown(left)}</span></div>
    </div>
    <span class="food-tag${ready ? ' is-ready' : ''}">${ready ? 'Up next' : `Need ${missing} bud${missing === 1 ? '' : 's'}`}</span>
  </div>`;
}

function kitchenCardHTML(now) {
  const built = (state.upgrades.kitchen || 0) > 0;
  const chefLevel = state.upgrades.chef || 0;
  const riderLevel = state.upgrades.foodRider || 0;
  const k = state.kitchen || { orders: [], job: null, deliver: { boxes: [], load: [], status: 'home' } };
  const deliver = k.deliver || { boxes: [], load: [], status: 'home' };
  const boxes = Array.isArray(deliver.boxes) ? deliver.boxes.length : 0;
  const away = deliver.status === 'out' || deliver.status === 'back';
  const job = k.job;
  const step = job && Array.isArray(job.steps) ? job.steps[job.step] : null;
  const base = { icon: 'kitchen', tint: 'kitchen', label: 'The garden kitchen', title: 'Infused treats to order' };
  if (!built) {
    return cornerHTML('kitchen', { ...base, summary: `Opens at level ${upgradeLevelRequirement(state, 'kitchen')}`, body: `
      <p class="station-locked">Build the Garden Kitchen to open the kitchen yard.</p>
      ${upgradeCardHTML('kitchen')}` });
  }
  if (!chefLevel) {
    return cornerHTML('kitchen', { ...base, summary: `Hire a Head Chef at level ${upgradeLevelRequirement(state, 'chef')}`, body: `
      <p class="station-locked">Hire a Head Chef to start cooking.</p>
      ${upgradeCardHTML('chef')}` });
  }
  let summary = 'Kitchen is quiet';
  if (job) { const jd = DISHES[job.dishId] || DISHES.brownies; summary = `Cooking ${job.qty} × ${jd.one}`; }
  else if (away) summary = 'Courier is out on the road';
  else if (boxes > 0) summary = `${boxes} box${boxes === 1 ? '' : 'es'} packed`;
  const orders = Array.isArray(k.orders) ? k.orders.filter((o) => o && !o.pending) : [];
  const anyReady = orders.some((o) => orderHave(state, o) >= o.qty);
  let statusHTML = '';
  if (job && step) {
    const dish = DISHES[job.dishId];
    const strain = STRAINS[job.strainId] || STRAINS.lemon;
    const dishName = job.qty === 1 ? dish.one : dish.name;
    statusHTML = `<div class="station-status is-running">${icon(dish.icon)}<span>Cooking ${job.qty} × ${escapeHTML(strain.short)} ${escapeHTML(dishName)}</span><span class="station-count">${KITCHEN_STEP_LABELS[step.name] || ''}</span></div>`;
  } else if (boxes >= KITCHEN_BOX_MAX) {
    statusHTML = `<div class="station-status is-waiting">${icon('kitchen')}<span>The box crate is full. The courier will clear it soon.</span></div>`;
  } else if (orders.length && !anyReady) {
    statusHTML = `<div class="station-status is-idle">${icon('jar')}<span>Waiting for buds. The next food order needs more stock.</span></div>`;
  } else {
    statusHTML = `<div class="station-status is-idle">${icon('kitchen')}<span>Kitchen is quiet. New food orders arrive in a moment.</span></div>`;
  }
  const rows = orders.length
    ? orders.map((order) => foodRowHTML(order, now)).join('')
    : '<p class="tiny-note tiny-note-tight">No food orders right now. Fresh ones arrive in a moment.</p>';

  let courierHTML = '';
  if (riderLevel > 0) {
    const load = Array.isArray(deliver.load) ? deliver.load.length : 0;
    let isClass = 'is-idle';
    let line = `${icon('courier')}<span>Courier is in. Boxes leave as soon as they are packed.</span>`;
    if (deliver.status === 'out') {
      isClass = 'is-riding';
      line = `${icon('courier')}<span>Courier is out · ${load} box${load === 1 ? '' : 'es'}</span><span class="station-count" data-food-rider-next>Back in ${formatAutoLeft(foodRiderBackInMs(state, now))}</span>`;
    } else if (deliver.status === 'back') {
      isClass = 'is-riding';
      line = `${icon('courier')}<span>Heading back to the kitchen</span><span class="station-count" data-food-rider-next>Back in ${formatAutoLeft(foodRiderBackInMs(state, now))}</span>`;
    } else if (boxes > 0) {
      isClass = 'is-running';
      line = `${icon('courier')}<span>${boxes} box${boxes === 1 ? '' : 'es'} packed. The courier is loading up.</span>`;
    }
    courierHTML = `<div class="station-status ${isClass}">${line}</div>`;
  }
  return cornerHTML('kitchen', { ...base, summary, badge: job ? 'Cooking' : undefined, body: `
    ${statusHTML}
    <div class="online-orders">${rows}</div>
    ${courierHTML}
    ${riderLevel <= 0 ? upgradeCardHTML('foodRider') : ''}
    <p class="station-note">${KITCHEN_RECIPE_NOTE} ${riderLevel > 0 ? 'Coins and XP arrive when the courier delivers.' : 'Boxed treats wait until you hire a courier.'}</p>` });
}

function stationsHTML(now) {
  const roll = upgradeAvailable(state, 'rollery');
  const tea = upgradeAvailable(state, 'keeper');
  const online = upgradeAvailable(state, 'rider');
  const kitchenAvailable = upgradeAvailable(state, 'kitchen');
  const headAvailable = upgradeAvailable(state, 'headshop');
  if (!roll && !tea && !online && !kitchenAvailable && !headAvailable) return '';
  return `<section class="stations-section" aria-label="Shop stations">
    <div class="shelf-heading stations-heading">
      <div>
        <span class="mini-label">${icon('store')} The shop floor</span>
        <h3>Working corners</h3>
      </div>
    </div>
    <div class="stations">${roll ? rolleryCardHTML() : ''}${tea ? teaCardHTML() : ''}${online ? onlineCardHTML(now) : ''}${kitchenAvailable ? kitchenCardHTML(now) : ''}${headAvailable ? headShopCardHTML(now) : ''}</div>
  </section>`;
}

function shopTabHTML(now) {
  const activeOrders = state.orders.filter((o) => o && !o.pending).length;
  const stockValue = totalStockValue(state);
  const unlocked = STRAIN_ORDER.filter((id) => state.unlocked[id]);
  const stockIds = unlocked.filter((id) => (state.stock[id] || 0) > 0 || showEmptyJars);
  const emptyJarCount = unlocked.filter((id) => (state.stock[id] || 0) <= 0).length;
  const surplus = getStockSurplus(state);
  const needs = getStockNeeds(state);
  const keptJars = Math.max(0, totalBuds(state) - surplus.totalBuds);
  return `
    <div class="panel-heading">
      <div>
        <span class="mini-label">${icon('store')} The counter</span>
        <h2>Neighbors at the door</h2>
      </div>
      <span class="shelf-actions">
        ${state.orders.some((o) => o && !o.pending && o.vipId) ? `<span class="soft-chip chip-vip">${icon('star')} VIP here</span>` : ''}
        <span class="soft-chip">${activeOrders} browsing</span>
      </span>
    </div>
    <div class="orders" id="need-anchor-orders">${state.orders.map((order) => orderCardHTML(order, now)).join('')}</div>
    ${stationsHTML(now)}
    <div class="shelf-heading">
      <div>
        <span class="mini-label">${icon('jar')} The shelf</span>
        <h3>Jars &amp; quick sales</h3>
      </div>
      <span class="shelf-actions">
        ${surplus.totalBuds > 0 && keptJars > 0 ? `<button class="text-btn" type="button" data-action="sell-all-jars-surplus">Sell surplus (${formatNumber(surplus.totalBuds)})</button>` : ''}
        <button class="text-btn" type="button" data-action="sell-all-jars" ${stockValue <= 0 ? 'disabled' : ''}>Sell all jars</button>
      </span>
    </div>
    <div class="stock-grid">${stockIds.map((id) => stockChipHTML('bud', id, surplus, needs)).join('')}</div>
    ${emptyJarCount > 0 ? `<button class="text-btn shelf-empty-toggle" type="button" data-action="toggle-empty-jars" aria-expanded="${showEmptyJars}">${showEmptyJars ? 'Hide empty strains' : `Show empty strains (${emptyJarCount})`}</button>` : ''}
    ${stockIds.length === 0 && emptyJarCount > 0 ? '<p class="tiny-note tiny-note-tight">Your shelf is empty. Harvest a ripe plant to fill a jar.</p>' : ''}
    ${keptJars > 0 ? `<p class="tiny-note tiny-note-tight">${icon('lock')} ${formatNumber(keptJars)} jar${keptJars === 1 ? '' : 's'} kept for open orders, food, rollers, or the weekly market. Use Sell surplus to keep them safe.</p>` : ''}
    ${jointsShelfHTML()}`;
}

// ---------------------------------------------------------------------------
// Side panel: upgrades
// ---------------------------------------------------------------------------

const UPGRADE_GROUPS = [
  { id: 'crew', label: 'Crew', icon: 'store', keys: ['grower', 'cashier', 'keeper', 'rider', 'onlinePacking'] },
  { id: 'rolling', label: 'Rolling', icon: 'joint', keys: ['rollery', 'roller', 'jarRunner', 'jarRunner2', 'rollDecor', 'rollPet'] },
  { id: 'kitchen', label: 'Kitchen', icon: 'kitchen', keys: ['kitchen', 'chef', 'sousChef', 'foodRider', 'kitchenDecor', 'kitchenPet'] },
  { id: 'headshop', label: 'Head shop', icon: 'store', keys: HEAD_SHOP_UPGRADES },
  { id: 'lounge', label: 'Lounge', icon: 'lantern', keys: LOUNGE_UPGRADES },
  { id: 'comforts', label: 'Comforts', icon: 'sun', keys: ['lamp', 'pots', 'bloom', 'jars', 'sign'] },
  { id: 'pets', label: 'Shop pets', icon: 'pets', keys: PET_UPGRADES },
  { id: 'decor', label: 'Shop decor', icon: 'lantern', keys: ['lanterns', 'gallery', 'tank', 'jukebox'] },
];

function upgradeGroupCounts() {
  const counts = {};
  for (const group of UPGRADE_GROUPS) {
    counts[group.id] = group.keys.filter((key) => {
      const cost = upgradeCost(state, key);
      return cost != null && !upgradeLevelLocked(state, key) && state.coins >= cost;
    }).length;
  }
  return counts;
}

function upgradeCardHTML(key) {
  const upgrade = UPGRADES[key];
  const level = state.upgrades[key] || 0;
  const maxed = level >= upgrade.max;
  const cost = upgradeCost(state, key);
  const locked = upgradeLevelLocked(state, key);
  const reqLevel = upgradeLevelRequirement(state, key);
  const missing = upgradeMissingRequirement(state, key);
  const missingName = missing ? (UPGRADES[missing].shortName || UPGRADES[missing].name) : '';
  const affordable = !maxed && !locked && state.coins >= cost;
  const single = upgrade.max === 1;
  const buttonClass = maxed ? 'is-maxed' : locked ? 'is-locked' : affordable ? '' : 'is-unaffordable';
  const label = maxed
    ? (single ? (upgrade.ownedLabel || 'Owned') : 'All set')
    : missing
      ? `${icon('lock')} ${escapeHTML(missingName)}`
      : locked
        ? `${icon('lock')} Lv ${reqLevel}`
        : `${icon('coin')} ${formatNumber(cost)}`;
  const title = maxed ? '' : missing ? ` title="Needs ${escapeHTML(UPGRADES[missing].name)} first"` : locked ? ` title="Unlocks at level ${reqLevel}"` : '';
  const ariaLabel = maxed
    ? `${upgrade.name}: ${single ? 'already owned' : 'fully upgraded'}`
    : missing
      ? `${upgrade.name} needs ${UPGRADES[missing].name} first`
      : locked
        ? `${upgrade.name} unlocks at level ${reqLevel}`
        : `Buy ${upgrade.name} for ${formatNumber(cost)} coins`;
  const lvlText = single ? (level > 0 ? (upgrade.ownedLabel || 'Owned') : 'One-time') : `Lv ${level}/${upgrade.max}`;
  const nowText = upgrade.effect(level);
  const nextText = !maxed && !single ? upgrade.effect(level + 1) : '';
  const pips = single || upgrade.max > 8 ? '' : `<span class="pips" aria-hidden="true">${Array.from({ length: upgrade.max }, (_, i) => `<i class="${i < level ? 'on' : ''}"></i>`).join('')}</span>`;

  const tipText = `${upgrade.tagline}${nextText ? ` Next: ${nextText}` : ''}`;
  return `<article class="upgrade-card${maxed ? ' is-maxed' : ''}${locked ? ' is-level-locked' : ''}${affordable ? ' is-affordable' : ''}" data-upgrade-card="${key}" title="${escapeHTML(tipText)}">
    <button class="upgrade-main" type="button" data-action="upgrade-open" data-upgrade="${key}" aria-label="Details for ${escapeHTML(upgrade.name)}. ${escapeHTML(nowText)}${nextText ? `. Next: ${escapeHTML(nextText)}` : ''}">
      <span class="upgrade-icon tint-${key}" aria-hidden="true">${icon(upgrade.icon)}</span>
      <span class="upgrade-copy">
        <span class="upgrade-title"><strong>${escapeHTML(upgrade.name)}</strong><span class="upgrade-lvl">${lvlText}</span></span>
        <span class="upgrade-foot">${pips}<span class="upgrade-effect">${escapeHTML(nowText)}</span></span>
      </span>
    </button>
    <button class="btn btn-upgrade ${buttonClass}" type="button" data-action="buy-upgrade" data-upgrade="${key}" aria-label="${escapeHTML(ariaLabel)}" ${maxed ? 'disabled' : ''}${title}>${label}</button>
  </article>`;
}

// One line that says what a helper or place is doing right now, for the tap card.
function upgradeStatusText(key) {
  const level = state.upgrades[key] || 0;
  const status = state.deliver?.status;
  const kdeliver = state.kitchen?.deliver?.status;
  if (key === 'grower') return level > 0 ? 'Trimming ripe plants for you.' : 'Not hired yet.';
  if (key === 'cashier') return level > 0 ? (state.upgrades.onlinePacking ? 'Filling orders and carrying online parcels.' : 'Filling ready orders at the counter.') : 'Not hired yet.';
  if (key === 'keeper') return level > 0 ? 'Pouring warm tea for guests.' : 'Not hired yet.';
  if (key === 'rider') return level > 0 ? (status === 'out' ? 'On the road with online parcels.' : status === 'back' ? 'Heading back to the shop.' : 'In the shop, ready for parcels.') : 'Not hired yet.';
  if (key === 'onlinePacking') return level > 0 ? 'Your cashier carries online parcels to the rack.' : 'Not set up yet.';
  if (key === 'rollery') return level > 0 ? 'The rolling room is built.' : 'Not built yet.';
  if (key === 'roller') {
    if (level <= 0) return 'Not hired yet.';
    const rollers = state.rollery && Array.isArray(state.rollery.rollers) ? state.rollery.rollers : [];
    const active = rollers.slice(0, rollerCount(state)).filter((r) => r && r.active).length;
    return active > 0 ? `${active} roller${active === 1 ? '' : 's'} rolling right now.` : `${level} roller${level === 1 ? '' : 's'} at the tables, ready to roll.`;
  }
  if (key === 'jarRunner') return level > 0 ? 'Fetching jars from the shop shelf for the rollers.' : 'Not hired yet.';
  if (key === 'jarRunner2') {
    if (level <= 0) return 'Not hired yet.';
    const r2 = state.rollery ? state.rollery.runner2 : null;
    if (r2 && r2.status === 'fetch') return 'Fetching jars from the shop shelf.';
    if (r2 && r2.status === 'bring') return `Bringing jars to Roller ${(r2.target | 0) + 1}.`;
    return 'Waiting at the gate, ready to share jar runs.';
  }
  if (key === 'rollDecor') return level > 0 ? 'A break nook and cozy touches in the rolling room.' : 'Plain for now.';
  if (key === 'rollPet') return level > 0 ? 'Puff is curled up by the rolling tables.' : 'Not home yet.';
  if (key === 'kitchen') return level > 0 ? 'The garden kitchen is built.' : 'Not built yet.';
  if (key === 'chef') return level > 0 ? (state.kitchen?.job ? 'Cooking a food order right now.' : 'At the kitchen, waiting for food orders.') : 'Not hired yet.';
  if (key === 'sousChef') return level > 0 ? 'Fetching jars, prepping, and packing boxes.' : 'Not hired yet.';
  if (key === 'foodRider') return level > 0 ? (kdeliver === 'out' ? 'Out delivering food boxes.' : kdeliver === 'back' ? 'Heading back to the kitchen.' : 'At the kitchen, ready for boxes.') : 'Not hired yet.';
  if (key === 'kitchenDecor') return level > 0 ? 'Cozy touches in the kitchen yard.' : 'Plain for now.';
  if (key === 'kitchenPet') return level > 0 ? 'Muffin pads around the kitchen and naps in her bed.' : 'Not home yet.';
  if (key === 'headshop') return level > 0 ? 'The head shop is open.' : 'Not built yet.';
  if (key === 'headDrinks') return level > 0 ? 'The drink machine is plugged in.' : 'Not in place yet.';
  if (key === 'headGlass') return level > 0 ? 'The glass display is set up.' : 'Not in place yet.';
  if (key === 'hsCashier') {
    if (level <= 0) return 'Not hired yet.';
    const H = state.head;
    const paying = H && Array.isArray(H.guests) ? H.guests.filter((guest) => guest.state === 'paying').length : 0;
    return paying > 0 ? `Ringing up ${paying} guest${paying === 1 ? '' : 's'} at the counter.` : 'At the head shop counter, ready for guests.';
  }
  if (key === 'hsStocker') {
    if (level <= 0) return 'Not hired yet.';
    const job = state.head && state.head.stocker ? state.head.stocker.job : null;
    if (!job) {
      const h = state.head;
      if (h && h.truck.status === 'here') return 'At the dock, ready to unload.';
      if (h && h.truck.status === 'coming') return 'Waiting for the restock truck.';
      const emptyShelf = headOpenFixtures(state).some((id) => headShelfCount(state, id) === 0);
      if (emptyShelf) return headStorageTotal(state) > 0 ? 'Heading out to fill an empty shelf.' : 'In the back room, waiting for stock.';
      return 'In the back room, keeping an eye on the shelves.';
    }
    if (job.kind === 'unload') return `Carrying ${job.boxes.length} box${job.boxes.length === 1 ? '' : 'es'} to the back room.`;
    const fixture = HEAD_FIXTURES[job.fixture];
    return `Filling the ${fixture ? fixture.name.toLowerCase() : 'shelf'}.`;
  }
  if (key === 'headDecor') {
    if (level <= 0) return 'Plain for now.';
    return level >= 3 ? 'Fairy lights, plants, a wall hanging, a jar shelf, and lanterns.' : level === 2 ? 'Fairy lights, a plant, a wall hanging, and a jar shelf.' : 'Fairy lights, a plant, and a striped welcome mat.';
  }
  if (key === 'headPet') {
    return level > 0 ? 'Nibbles pads around the shop, smokes on his breaks, and naps in his bed.' : 'Not home yet.';
  }
  if (key === 'headMascot') {
    return level > 0 ? 'Dancing around the head shop and adding coins to every sale.' : 'Not home yet.';
  }
  if (key === 'lounge') {
    return level > 0 ? 'The Garden Lounge is open. Guests relax, feed the koi, leave tips, and add a little XP and shop reputation.' : 'Not built yet.';
  }
  if (key === 'loungeDecor') {
    if (level <= 0) return 'Plain patio for now.';
    if (level === 1) return 'String lights, flower pots, and a gingham picnic cloth are in place.';
    if (level === 2) return 'String lights, paper lanterns, soft cushions, hanging plants, and a picnic cloth are in place.';
    return 'String lights, lanterns, cushions, plants, a fire bowl, wind chimes, and butterflies are in place.';
  }
  if (key === 'loungeTreats') {
    return `Fish food cups: ${loungeCupPrice(state)} coins. Tips: ${loungeTipCoins(state)} coin${loungeTipCoins(state) === 1 ? '' : 's'}.`;
  }
  if (key === 'loungePet') {
    if (level <= 0) return 'Not in the tree yet.';
    const bongoCoins = loungePetCoins(state);
    if (level === 1) return `Bongo peeks out of the tree and leaves ${bongoCoins} coins in the tip jar.`;
    return level === 2 ? `Bongo visits more often and leaves ${bongoCoins} coins in the tip jar.` : `Bongo visits often and leaves ${bongoCoins} coins in the tip jar.`;
  }
  if (PET_UPGRADES.includes(key)) {
    if (level <= 0) return 'Not home yet.';
    const tip = petTipFor(state, key);
    const r = state.pets ? state.pets[key] : null;
    if (r && r.asleep) return `Napping in his bed. Pet tips: +${formatNumber(tip)} coin${tip === 1 ? '' : 's'}.`;
    return `At home, greeting guests. Pet tips: +${formatNumber(tip)} coin${tip === 1 ? '' : 's'}.`;
  }
  if (DECOR_UPGRADES.includes(key)) return level > 0 ? 'In place in the shop.' : 'Not in place yet.';
  if (key === 'lamp') return level > 0 ? 'A warm halo lamp over the grow room.' : 'Off for now.';
  if (key === 'pots') return `${state.unlockedPots} pot${state.unlockedPots === 1 ? '' : 's'} on the bench.`;
  if (key === 'bloom') return level > 0 ? `+${level} bud${level === 1 ? '' : 's'} per harvest.` : 'Plain water for now.';
  if (key === 'jars') return level > 0 ? 'Tie-dye labels and wax seals on your jars.' : 'Plain jars for now.';
  if (key === 'sign') return level > 0 ? 'A hand-painted sun sign above the counter.' : 'A plain sign for now.';
  return level > 0 ? 'Up and running.' : 'Not started yet.';
}

// Shared tap card for any helper, pet, station, or upgrade.
function upgradeModalHTML(key) {
  const upgrade = UPGRADES[key];
  if (!upgrade) return '';
  const level = state.upgrades[key] || 0;
  const maxed = level >= upgrade.max;
  const cost = upgradeCost(state, key);
  const locked = upgradeLevelLocked(state, key);
  const reqLevel = upgradeLevelRequirement(state, key);
  const missing = upgradeMissingRequirement(state, key);
  const missingName = missing ? (UPGRADES[missing].shortName || UPGRADES[missing].name) : '';
  const single = upgrade.max === 1;
  const affordable = !maxed && !locked && !missing && state.coins >= cost;
  const lvlText = single ? (level > 0 ? (upgrade.ownedLabel || 'Owned') : 'One-time') : `Level ${level} of ${upgrade.max}`;
  const nowText = upgrade.effect(level);
  const nextText = !maxed && !single ? upgrade.effect(level + 1) : '';
  const pips = single || upgrade.max > 8 ? '' : `<span class="pips" aria-hidden="true">${Array.from({ length: upgrade.max }, (_, i) => `<i class="${i < level ? 'on' : ''}"></i>`).join('')}</span>`;
  const group = UPGRADE_GROUPS.find((g) => g.keys.includes(key));
  let action = '';
  if (maxed) {
    action = `<div class="up-done">${icon('check')} ${single ? (upgrade.ownedLabel || 'Owned') : 'All set for now'}</div>`;
  } else {
    const lockedNote = missing ? `${escapeHTML(UPGRADES[missing].name)} comes first.` : locked ? `Opens at level ${reqLevel}.` : affordable ? 'You have enough coins.' : `Needs ${formatNumber(cost - state.coins)} more coin${cost - state.coins === 1 ? '' : 's'}.`;
    const label = missing ? `${icon('lock')} Needs ${escapeHTML(missingName)}` : locked ? `${icon('lock')} Opens at level ${reqLevel}` : `${icon('coin')} ${formatNumber(cost)}`;
    action = `<button class="btn btn-primary btn-wide btn-buy-card${missing || locked ? ' is-locked' : affordable ? '' : ' is-unaffordable'}" type="button" data-action="buy-upgrade" data-upgrade="${key}" ${missing || locked ? 'disabled' : ''}>${label}</button>
      <p class="up-hint">${lockedNote}</p>`;
  }
  return `
    <button class="icon-btn modal-close" type="button" data-action="close-modal" aria-label="Close ${escapeHTML(upgrade.name)}">${icon('close')}</button>
    <span class="modal-mark tint-${key}">${icon(upgrade.icon)}</span>
    <h2 class="modal-title" id="modal-title">${escapeHTML(upgrade.name)}</h2>
    <p class="modal-sub">${escapeHTML(upgrade.tagline)}</p>
    <div class="up-card">
      <div class="up-card-top"><span class="up-lvl">${lvlText}</span>${pips}</div>
      <div class="up-line"><span class="up-line-label">Doing now</span><span>${escapeHTML(upgradeStatusText(key))}</span></div>
      <div class="up-line"><span class="up-line-label">${level > 0 ? 'Effect' : single ? 'Gives' : 'First level'}</span><strong>${escapeHTML(nowText)}</strong></div>
      ${nextText ? `<div class="up-line up-line-next"><span class="up-line-label">Next level</span><span>${escapeHTML(nextText)}</span></div>` : ''}
    </div>
    ${action}
    <div class="modal-actions">
      ${group ? `<button class="btn btn-soft" type="button" data-action="upgrade-see-all" data-upgrade="${key}">See all upgrades</button>` : ''}
      <button class="btn btn-soft" type="button" data-action="close-modal">Back to the shop</button>
    </div>`;
}

function upgradesTabHTML() {
  const counts = upgradeGroupCounts();
  if (!upgradeGroupPicked) {
    const firstReady = UPGRADE_GROUPS.find((g) => counts[g.id] > 0);
    if (firstReady) upgradeGroup = firstReady.id;
  }
  const group = UPGRADE_GROUPS.find((g) => g.id === upgradeGroup) || UPGRADE_GROUPS[0];
  const readyTotal = Object.values(counts).reduce((a, b) => a + b, 0);
  const pills = UPGRADE_GROUPS.map((g) => `<button class="upgrade-pill${g.id === group.id ? ' is-on' : ''}" type="button" role="tab" aria-selected="${g.id === group.id}" data-action="upgrade-group" data-group="${g.id}">
      ${icon(g.icon)}<span>${g.label}</span>${counts[g.id] > 0 ? `<i class="pill-dot" aria-label="${counts[g.id]} available">${counts[g.id]}</i>` : ''}
    </button>`).join('');
  return `
    <div class="panel-heading panel-heading-compact">
      <div>
        <span class="mini-label">${icon('upCircle')} Level up</span>
        <h2>Upgrades</h2>
      </div>
      <span class="soft-chip">${readyTotal > 0 ? `${readyTotal} ready` : 'Your team'}</span>
    </div>
    <div class="upgrade-pills" role="tablist" aria-label="Upgrade groups">${pills}</div>
    <div class="upgrade-list">${group.keys.map(upgradeCardHTML).join('')}</div>
    <p class="tiny-note tiny-note-tight">Tap any card to see what it does now and what the next level adds.</p>`;
}

// ---------------------------------------------------------------------------
// Side panel: strains
// ---------------------------------------------------------------------------

function masteryBadge(id) {
  const entry = state.mastery && state.mastery[id];
  const count = Math.max(0, Number(entry?.count) || 0);
  const claimed = Array.isArray(entry?.claimed) ? entry.claimed : [Boolean(entry?.claimed)];
  const nextIndex = MASTERY_TIERS.findIndex((_, i) => !claimed[i]);
  if (nextIndex === -1) return { text: 'Top tier', title: 'All mastery goals claimed. This strain\'s plants wear a gold crown.' };
  const spec = MASTERY_TIERS[nextIndex];
  return {
    text: `${formatNumber(Math.min(count, spec.target))}/${formatNumber(spec.target)}`,
    title: `Mastery tier ${spec.tier}: sell ${formatNumber(spec.target)} ${STRAINS[id].name} buds for a reward.`,
  };
}

function strainsTabHTML() {
  const level = levelInfo(state.xp).level;
  const unlockedCount = STRAIN_ORDER.filter((id) => state.unlocked[id]).length;

  const cards = STRAIN_ORDER.map((id) => {
    const strain = STRAINS[id];
    const owned = Boolean(state.unlocked[id]);
    const selected = state.selectedStrain === id;
    const levelOk = level >= strain.unlockLevel;
    const mastery = masteryBadge(id);
    let action = '';

    if (selected) {
      action = `<span class="sowing-mark">${icon('check')} Selected</span>`;
    } else if (owned) {
      action = `<button class="btn btn-small btn-select" type="button" data-action="select-strain" data-strain="${id}" aria-label="Sow ${escapeHTML(strain.name)} in all unlocked pots next">Sow all</button>`;
    } else if (levelOk) {
      const affordable = state.coins >= strain.cost;
      action = `<button class="btn btn-unlock${affordable ? '' : ' is-unaffordable'}" type="button" data-action="unlock-strain" data-strain="${id}"><span>Unlock</span><strong>${icon('coin')} ${formatNumber(strain.cost)}</strong></button>`;
    } else {
      action = `<span class="lock-note">${icon('lock')} Level ${strain.unlockLevel}</span>`;
    }

    return `<article class="strain-card${selected ? ' is-selected' : ''}${owned ? '' : ' is-locked'}${!owned && !levelOk ? ' is-level-locked' : ''}" style="--bud:${strain.colors.bud};--bud-soft:${strain.colors.budSoft}">
      <div class="strain-art">${nugSVG(id)}</div>
      <div class="strain-copy">
        <div class="strain-title"><strong>${escapeHTML(strain.name)}</strong></div>
        <p class="strain-tagline">${escapeHTML(strain.tagline)}</p>
        <div class="strain-stats">
          <span>${icon('clock')} ${formatGrow(growSeconds(state, id))}</span>
          <span>${icon('sprout')} +${formatNumber(harvestYield(state, id))} buds</span>
          <span>${icon('coin')} ${formatNumber(jarPrice(state, id))} ea</span>
          ${owned ? `<span title="${escapeHTML(mastery.title)}">${icon('star')} ${escapeHTML(mastery.text)}</span>` : ''}
        </div>
      </div>
      <div class="strain-action">${action}</div>
    </article>`;
  }).join('');

  return `
    <div class="panel-heading">
      <div>
        <span class="mini-label">${icon('sprout')} The seed box</span>
        <h2>Pick your next strains</h2>
      </div>
      <span class="soft-chip">${unlockedCount}/${STRAIN_ORDER.length} unlocked</span>
    </div>
    <p class="panel-intro">Pick a strain to sow it in every pot next. Kept pots stay on their own strain. To mix strains, use the little menu on each pot. Pot menus also change each pot's style. Unlock more with coins when you reach the right level.</p>
    <div class="strain-list">${cards}</div>
    <p class="tiny-note">Unlocking a strain sows it in every pot next, except kept pots. Plants already growing finish their current batch first. New pot styles unlock as your shop levels up.</p>`;
}

// ---------------------------------------------------------------------------
// Side panel: journal
// ---------------------------------------------------------------------------

function journalRewardsHTML(reward) {
  const parts = [];
  if (reward.coins) {
    parts.push(`<span class="reward-chip is-coins">${icon('coin')} +${formatNumber(reward.coins)} ${reward.coins === 1 ? 'coin' : 'coins'}</span>`);
  }
  if (reward.xp) {
    parts.push(`<span class="reward-chip is-xp">${icon('star')} +${formatNumber(reward.xp)} XP</span>`);
  }
  return `<span class="journal-rewards">${parts.join('')}</span>`;
}

function journalGoalHTML(goal, kind) {
  const pct = clamp((goal.progress / goal.target) * 100, 0, 100);
  const ready = goal.done && !goal.claimed;
  const cardClass = goal.claimed ? 'is-claimed' : ready ? 'is-ready' : '';
  const countText = goal.claimed ? 'Done' : `${formatNumber(goal.progress)} / ${formatNumber(goal.target)}`;
  let action = '';
  if (goal.claimed) {
    action = `<span class="journal-check" aria-label="Claimed">${icon('check')}</span>`;
  } else if (ready) {
    const actionName = kind === 'daily' ? 'claim-daily' : kind === 'mastery' ? 'claim-mastery' : 'claim-milestone';
    const extra = kind === 'mastery' ? ` data-strain="${goal.strainId}"` : '';
    action = `<button class="btn btn-claim" type="button" data-action="${actionName}" data-goal="${goal.id}"${extra} aria-label="Claim reward for ${escapeHTML(goal.title)}">Claim</button>`;
  }

  return `<article class="journal-goal ${cardClass}" data-goal-card="${goal.id}">
    <span class="journal-icon j-tint-${goal.tint}" aria-hidden="true">${icon(goal.icon)}</span>
    <div class="journal-copy">
      <strong class="journal-name">${escapeHTML(goal.title)}</strong>
      <span class="journal-desc">${escapeHTML(goal.desc)}</span>
      <div class="journal-meta">
        <span class="journal-count">${countText}</span>
        ${goal.claimed ? '' : journalRewardsHTML(goal.reward)}
      </div>
      <div class="journal-bar" role="progressbar" aria-label="${escapeHTML(goal.title)}" aria-valuemin="0" aria-valuemax="${goal.target}" aria-valuenow="${goal.progress}" aria-valuetext="${formatNumber(goal.progress)} of ${formatNumber(goal.target)}"><i style="width:${pct.toFixed(0)}%"></i></div>
    </div>
    ${action ? `<div class="journal-action">${action}</div>` : ''}
  </article>`;
}

function marketCardHTML(now = Date.now()) {
  const market = getMarketOverview(state, now);
  const unit = market.kind === 'joint' ? 'joint' : 'jar';
  const pct = clamp((market.have / Math.max(1, market.qty)) * 100, 0, 100);
  const short = Math.max(0, market.qty - market.have);
  let action = '';
  if (market.claimed) {
    action = `<span class="journal-check" aria-label="Delivered">${icon('check')}</span>`;
  } else if (market.canSend) {
    action = `<button class="btn btn-claim" type="button" data-action="deliver-market" aria-label="Send this week's market order for ${formatNumber(market.reward)} coins and ${formatNumber(market.xp)} XP">Send</button>`;
  } else {
    action = `<button class="btn btn-claim is-waiting" type="button" disabled>Need ${short}</button>`;
  }
  return `<article class="journal-goal market-card${market.canSend ? ' is-ready' : ''}${market.claimed ? ' is-claimed' : ''}" data-market-card>
    <span class="journal-icon j-tint-b" aria-hidden="true">${icon(market.kind === 'joint' ? 'joint' : 'jar')}</span>
    <div class="journal-copy">
      <strong class="journal-name">${escapeHTML(market.title)}</strong>
      <span class="journal-desc">${market.claimed ? 'Delivered! A new request arrives next week.' : `${market.strain.name} · you have ${formatNumber(market.have)} of ${formatNumber(market.qty)} ${unit}${market.qty === 1 ? '' : 's'}.`}</span>
      <div class="journal-meta">
        <span class="journal-count">${market.claimed ? 'Done' : `${Math.min(market.have, market.qty)} / ${market.qty}`}</span>
        ${market.claimed ? '' : journalRewardsHTML({ coins: market.reward, xp: market.xp })}
      </div>
      <div class="journal-bar" role="progressbar" aria-label="${escapeHTML(market.title)}" aria-valuemin="0" aria-valuemax="${market.qty}" aria-valuenow="${Math.min(market.have, market.qty)}"><i style="width:${pct.toFixed(0)}%"></i></div>
    </div>
    <div class="journal-action">${action}</div>
  </article>`;
}

// Closed row + open body. One Journal section opens at a time, and anything ready to claim opens first.
function journalFoldHTML(id, opts) {
  const open = journalFold.open === id;
  return `<section class="journal-section jfold${open ? ' is-open' : ''}${opts.ready ? ' is-ready' : ''}" aria-label="${escapeHTML(opts.aria || opts.title)}">
    <button class="jfold-head" type="button" data-action="journal-fold" data-fold="${id}" aria-expanded="${open}" aria-controls="jfold-${id}">
      <span class="journal-icon j-tint-${opts.tint || 'b'}" aria-hidden="true">${icon(opts.icon)}</span>
      <span class="jfold-copy"><span class="mini-label">${opts.label}</span><strong>${opts.title}</strong></span>
      <span class="jfold-side"><span class="jfold-meta">${opts.meta}</span>${opts.ready ? `<span class="jfold-ready" aria-label="Reward ready">${icon('star')}</span>` : ''}<i class="jfold-chev" aria-hidden="true"></i></span>
    </button>
    ${open ? `<div class="jfold-body" id="jfold-${id}">${opts.body}</div>` : ''}
  </section>`;
}

// One strip at the top of the Journal with every claim that is ready right now.
function journalClaimsHTML(now, overview) {
  const market = getMarketOverview(state, now);
  const items = [];
  if (market.canSend) items.push(`<button class="btn btn-claim" type="button" data-action="deliver-market">${icon('sun')} Send market order · +${formatNumber(market.reward)} ${icon('coin')} · +${formatNumber(market.xp)} XP</button>`);
  for (const goal of overview.daily) if (goal.done && !goal.claimed) items.push(`<button class="btn btn-claim" type="button" data-action="claim-daily" data-goal="${goal.id}">${icon(goal.icon)} ${escapeHTML(goal.title)}</button>`);
  if (overview.bonus.ready) items.push(`<button class="btn btn-claim" type="button" data-action="claim-daily-bonus">${icon('star')} Daily bonus · +${formatNumber(overview.bonus.reward.coins)} ${icon('coin')}</button>`);
  for (const goal of overview.milestones) if (goal.done && !goal.claimed) items.push(`<button class="btn btn-claim" type="button" data-action="claim-milestone" data-goal="${goal.id}">${icon(goal.icon)} ${escapeHTML(goal.title)}</button>`);
  for (const goal of overview.mastery) if (goal.done && !goal.claimed) items.push(`<button class="btn btn-claim" type="button" data-action="claim-mastery" data-strain="${goal.strainId}">${icon(goal.icon || 'star')} ${escapeHTML(goal.title)}</button>`);
  return `<section class="claim-strip${items.length ? ' has-claims' : ''}" aria-label="Ready to claim">
    <div class="claim-strip-head">
      <span class="mini-label">${icon('star')} Claim first</span>
      <span class="soft-chip">${items.length ? `${items.length} ready` : 'All caught up'}</span>
    </div>
    ${items.length ? `<div class="claim-strip-list">${items.join('')}</div>` : '<p class="claim-clear">Nothing waits for you right now. Keep growing at your own pace.</p>'}
  </section>`;
}

function pickJournalFold(now, overview) {
  const market = getMarketOverview(state, now);
  if (market.canSend) return 'market';
  if (overview.daily.some((g) => g.done && !g.claimed) || overview.bonus.ready) return 'daily';
  if (overview.milestones.some((g) => g.done && !g.claimed)) return 'milestones';
  if (overview.mastery.some((g) => g.done && !g.claimed)) return 'mastery';
  return 'daily';
}

function reputationCardHTML() {
  const rep = getReputation(state);
  const badge = getShopBadge(state);
  const nextLine = rep.next
    ? `${formatNumber(rep.need - rep.into)} reputation to ${rep.next.name}`
    : 'Top rank reached';
  const copy = rep.next
    ? `The ${rep.next.name} badge unlocks at ${formatNumber(rep.next.threshold)} reputation.`
    : 'Your shop is a local legend. Every order still adds to your story.';
  return `<div class="rep-card">
      <span class="rep-badge" aria-hidden="true">${icon(badge.badge)}</span>
      <div class="rep-copy">
        <strong>${escapeHTML(nextLine)}</strong>
        <span>${escapeHTML(copy)}</span>
        <div class="journal-bar" role="progressbar" aria-label="Progress to the next shop reputation rank" aria-valuemin="0" aria-valuemax="${rep.next ? rep.need : 1}" aria-valuenow="${rep.next ? rep.into : 1}"><i style="width:${rep.pct.toFixed(0)}%"></i></div>
      </div>
    </div>`;
}

function journalTabHTML(now = Date.now()) {
  const overview = getJournalOverview(state, now);
  const market = getMarketOverview(state, now);
  if (!journalFold.picked) journalFold.open = pickJournalFold(now, overview);
  const dateLabel = new Date(now).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const dailyCards = overview.daily.map((goal) => journalGoalHTML(goal, 'daily')).join('');
  const milestoneCards = overview.milestones.map((milestone) => journalGoalHTML(milestone, 'milestone')).join('');
  const masteryCards = overview.mastery.map((goal) => journalGoalHTML(goal, 'mastery')).join('');
  const bonus = overview.bonus;
  const rep = getReputation(state);
  const lvl = levelInfo(state.xp);
  const vipList = getVipBook(state, now);
  const fund = getTownFund(state);
  const fundOpen = lvl.level >= TOWN_FUND_LEVEL || fund.tier > 0 || fund.donated > 0;
  const masteryTiers = overview.mastery.reduce((sum, goal) => sum + (goal.claimed ? (goal.claimed.filter ? goal.claimed.filter(Boolean).length : 1) : 0), 0);
  const masteryTotal = overview.mastery.length * MASTERY_TIERS.length;
  const milestonesDone = overview.milestones.filter((m) => m.done).length;
  const marketReady = market.canSend;
  const dailyReady = overview.daily.some((g) => g.done && !g.claimed) || bonus.ready;
  const milestoneReady = overview.milestones.some((m) => m.done && !m.claimed);
  const masteryReady = overview.mastery.some((g) => g.done && !g.claimed);

  let bonusAction = '';
  if (bonus.claimed) {
    bonusAction = `<span class="journal-check" aria-label="Claimed">${icon('check')}</span>`;
  } else if (bonus.ready) {
    bonusAction = `<button class="btn btn-claim" type="button" data-action="claim-daily-bonus" aria-label="Claim daily bonus of ${formatNumber(bonus.reward.coins)} coins">Claim</button>`;
  }
  const bonusTitle = bonus.claimed
    ? 'Daily page complete!'
    : bonus.ready
      ? 'Your daily bonus is ready!'
      : `Finish all ${overview.daily.length} for a little extra`;
  const bonusSub = bonus.claimed
    ? 'A fresh page waits for you tomorrow.'
    : `Bonus reward: +${formatNumber(bonus.reward.coins)} coins`;
  const dailyBody = `<p class="jfold-note">${escapeHTML(dateLabel)} · Fresh goals arrive at midnight.</p>
    <div class="journal-list">${dailyCards}</div>
    <div class="journal-bonus${bonus.claimed ? ' is-claimed' : bonus.ready ? ' is-ready' : ''}" data-bonus-card>
      <span class="journal-bonus-icon" aria-hidden="true">${icon(bonus.claimed ? 'check' : 'star')}</span>
      <div class="journal-bonus-copy"><strong>${bonusTitle}</strong><span>${bonusSub}</span></div>
      ${bonusAction ? `<div class="journal-action">${bonusAction}</div>` : ''}
    </div>`;
  const masteryBody = `${masteryCards ? `<div class="journal-list">${masteryCards}</div>
    <p class="tiny-note">Mastery counts the buds you sell: in jars, as joints, in orders, and at the weekly market. Buds used for cooking do not count.</p>` : '<p class="claim-clear">Unlock a strain to start its mastery.</p>'}`;

  return `
    <div class="panel-heading panel-heading-compact">
      <div>
        <span class="mini-label">${icon('book')} The goal journal</span>
        <h2>A cozy next step</h2>
      </div>
      <span class="soft-chip">${overview.dailyClaimedCount}/${overview.daily.length} today</span>
    </div>
    ${journalClaimsHTML(now, overview)}
    <div class="journal-folds">
      ${journalFoldHTML('market', { icon: market.kind === 'joint' ? 'joint' : 'jar', tint: 'b', label: 'Weekly market', title: escapeHTML(market.season.name), meta: market.claimed ? 'Done' : `${Math.min(market.have, market.qty)} / ${market.qty}`, ready: marketReady, aria: "This week's market", body: `<div class="journal-list">${marketCardHTML(now)}</div>` })}
      ${journalFoldHTML('daily', { icon: 'sun', tint: 'a', label: "Today's page", title: 'Tiny goals for today', meta: `${overview.dailyClaimedCount}/${overview.daily.length} done`, ready: dailyReady, aria: "Today's goals", body: dailyBody })}
      ${journalFoldHTML('road', { icon: 'star', tint: 'c', label: 'The road ahead', title: 'What each level brings', meta: `Lv ${lvl.level} / ${MAX_LEVEL}`, aria: 'The road ahead', body: roadSectionHTML() })}
      ${journalFoldHTML('milestones', { icon: 'book', tint: 'd', label: 'Little milestones', title: 'For the slower road', meta: `${milestonesDone} / ${overview.milestones.length}`, ready: milestoneReady, aria: 'Milestones', body: `<div class="journal-list">${milestoneCards}</div>` })}
      ${journalFoldHTML('mastery', { icon: 'sprout', tint: 'a', label: 'Strain mastery', title: 'Master each strain', meta: `${masteryTiers} / ${masteryTotal} tiers`, ready: masteryReady, aria: 'Strain mastery', body: masteryBody })}
      ${journalFoldHTML('vip', { icon: 'star', tint: 'c', label: 'VIP guest book', title: 'Stars of the shop', meta: `${vipList.filter((v) => v.met).length}/${vipList.length} met`, aria: 'VIP guest book', body: vipBookHTML(now) })}
      ${fundOpen ? journalFoldHTML('fund', { icon: 'store', tint: 'b', label: 'Town Fund', title: 'Build the town together', meta: `${fund.tier}/${fund.max} built`, aria: 'Town Fund', body: townFundHTML() }) : ''}
      ${journalFoldHTML('rep', { icon: getShopBadge(state).badge, tint: 'd', label: 'Shop reputation', title: escapeHTML(rep.rank.name), meta: `${formatNumber(rep.points)} rep`, aria: 'Shop reputation', body: reputationCardHTML() })}
    </div>`;
}

// The road ahead: what opens at the next few levels, so every level up has a visible next step.
function roadSectionHTML() {
  const lvl = levelInfo(state.xp);
  const upcoming = getUpcomingUnlocks(state, 4);
  const rows = upcoming.map((gain) => `<li class="road-item">
      <span class="road-lv" aria-hidden="true">${gain.level}</span>
      <div class="road-copy">
        <strong>${escapeHTML(gain.title)}</strong>
        <span>${gain.items.map((item) => escapeHTML(item.label)).join(' · ')}</span>
      </div>
    </li>`).join('');
  return `${lvl.isMax
    ? `<p class="road-done">You reached the top level! The whole garden is yours. Keep growing for mastery, the Town Fund, and your guest book.</p>`
    : `<ol class="road-list">${rows}</ol>`}`;
}

// VIP guest book: a silhouette until a VIP visits, then visits, tips, favorite strain, and their regular perk.
function vipBookHTML(now = Date.now()) {
  const list = getVipBook(state, now);
  const met = list.filter((v) => v.met).length;
  const cards = list.map((v) => {
    const when = v.season ? `${v.seasonName} guest` : 'Year-round guest';
    let line;
    if (!v.met) line = levelInfo(state.xp).level >= VIP_MIN_LEVEL ? 'Not met yet. Keep the shop cozy and they may stop by.' : `Not met yet. VIP guests start visiting at level ${VIP_MIN_LEVEL}.`;
    else if (v.regular) line = `Regular · ${v.visits} visit${v.visits === 1 ? '' : 's'} · ${formatNumber(v.tips)} coins in tips`;
    else line = `${v.visits} visit${v.visits === 1 ? '' : 's'} · ${v.visitsToRegular} more to become a regular`;
    const fav = v.met && v.favorite ? `<span class="vipbook-fav">${icon('jar')} Favorite strain: ${escapeHTML(v.favorite.name)}</span>` : '';
    const tag = v.regular ? 'Regular' : v.inSeason ? when : `${v.seasonName} only`;
    return `<article class="vipbook-card${v.met ? '' : ' is-unmet'}${v.regular ? ' is-regular' : ''}${v.inSeason ? '' : ' is-offseason'}">
        ${customerAvatarHTML({ vipId: v.id, customer: { color: v.color } })}
        <div class="vipbook-copy">
          <div class="vipbook-name"><strong>${v.met ? escapeHTML(v.name) : 'Mystery guest'}</strong><span class="vipbook-tag">${escapeHTML(tag)}</span></div>
          <span class="vipbook-role">${v.met ? escapeHTML(v.role) : 'A mystery VIP guest'}</span>
          <span class="vipbook-line">${escapeHTML(line)}</span>
          ${fav}
          <span class="vipbook-perk">${icon('star')} Regular perk: ${escapeHTML(v.perk ? v.perk.label : '')}</span>
        </div>
      </article>`;
  }).join('');
  return `<p class="vipbook-intro">Serve a VIP ${VIP_REGULAR_VISITS} times and they become a regular with a small perk that lasts.</p>
    <div class="vipbook-list">${cards}</div>`;
}

// Town Fund: a place for late-game coins. Each project adds a small permanent perk.
function townFundHTML() {
  const fund = getTownFund(state);
  const level = levelInfo(state.xp).level;
  if (level < TOWN_FUND_LEVEL && fund.tier === 0 && fund.donated === 0) return '';
  const rows = fund.tiers.map((t) => {
    const done = t.tier <= fund.tier;
    const current = Boolean(fund.next && fund.next.tier === t.tier);
    return `<li class="fund-tier${done ? ' is-done' : current ? ' is-next' : ''}">
        <span class="fund-tier-mark" aria-hidden="true">${icon(done ? 'check' : current ? 'star' : 'lock')}</span>
        <span class="fund-tier-copy"><strong>${escapeHTML(t.name)}</strong><span>${escapeHTML(t.perk.label)}</span></span>
        <span class="fund-tier-cost">${done ? 'Built' : `${formatNumber(t.cost)} ${icon('coin')}`}</span>
      </li>`;
  }).join('');
  const headline = fund.done
    ? 'Every town project is built!'
    : `${escapeHTML(fund.next.name)} · ${formatNumber(fund.progress)} / ${formatNumber(fund.cost)} coins`;
  const blurb = fund.done
    ? 'The whole town is glowing. Thank you for every coin.'
    : 'Give a little at a time. When a project is paid for, its perk is yours for good.';
  const actions = fund.done ? '' : `<div class="fund-actions">
        <button class="btn btn-claim" type="button" data-action="give-fund" data-amount="${fund.step}" ${fund.canGive ? '' : 'disabled'}>Give ${formatNumber(fund.step)} ${icon('coin')}</button>
        <button class="text-btn" type="button" data-action="give-fund" data-amount="${fund.step * 10}" ${fund.canGiveBig ? '' : 'disabled'}>Give ${formatNumber(fund.step * 10)}</button>
      </div>`;
  const bar = fund.done
    ? ''
    : `<div class="journal-bar" role="progressbar" aria-label="Progress to the next town project" aria-valuemin="0" aria-valuemax="${fund.cost}" aria-valuenow="${Math.min(fund.progress, fund.cost)}"><i style="width:${fund.pct.toFixed(0)}%"></i></div>`;
  return `<div class="rep-card fund-card">
      <span class="rep-badge" aria-hidden="true">${icon('store')}</span>
      <div class="rep-copy">
        <strong>${headline}</strong>
        <span>${blurb}</span>
        ${bar}
        ${actions}
      </div>
    </div>
    <ul class="fund-list">${rows}</ul>`;
}

function needsYouHTML(now = Date.now()) {
  const all = getNeedsYou(state, now);
  if (!all.length) {
    return `<section class="needs-you is-clear" aria-label="What needs you">
      <span class="needs-label">Needs you</span>
      <span class="needs-clear-text">${icon('check')} All cozy for now</span>
    </section>`;
  }
  const min = Boolean(state.needsMin);
  const toggle = `<button class="needs-min-btn" type="button" data-action="toggle-needs" aria-expanded="${min ? 'false' : 'true'}" aria-label="${min ? `Show the list. ${all.length} thing${all.length === 1 ? '' : 's'} need you.` : 'Minimize the needs you list'}" title="${min ? 'Show the list' : 'Minimize'}">${icon('chevron')}</button>`;
  if (min) {
    // Minimized: one slim bar with the count, so the panel does not jump around.
    return `<section class="needs-you is-min" aria-label="What needs you">
      <span class="needs-label">Needs you</span>
      <span class="needs-min-count">${all.length} thing${all.length === 1 ? '' : 's'} to do</span>
      ${toggle}
    </section>`;
  }
  const shown = all.slice(0, 4);
  const more = all.length - shown.length;
  const chips = shown.map((item) => `<button class="need-chip" type="button" data-action="need-go" data-target="${escapeHTML(item.target || 'shop')}"${item.anchor ? ` data-anchor="${escapeHTML(item.anchor)}"` : ''}${item.roller != null ? ` data-roller="${Number(item.roller)}"` : ''}${item.upgradeGroup ? ` data-group="${escapeHTML(item.upgradeGroup)}"` : ''}>${icon(item.icon)}<span>${escapeHTML(item.text)}</span></button>`).join('');
  return `<section class="needs-you" aria-label="What needs you">
      <span class="needs-label">Needs you</span>
      <div class="needs-chips">${chips}${more > 0 ? `<span class="needs-more">+${more} more</span>` : ''}</div>
      ${toggle}
    </section>`;
}

function renderSide(now = Date.now()) {
  let html = '';
  if (activeTab === 'shop') html = shopTabHTML(now);
  else if (activeTab === 'upgrades') html = upgradesTabHTML();
  else if (activeTab === 'strains') html = strainsTabHTML();
  else html = journalTabHTML(now);
  patchHTML(els.sideBody, `${needsYouHTML(now)}${html}`);
  paintCustomerAvatars();
}

// ---------------------------------------------------------------------------
// Render all and live updates
// ---------------------------------------------------------------------------

function renderAll(now = Date.now()) {
  const previous = lastHeader;
  renderHeader(previous);
  renderGarden(now);
  renderTabs();
  renderSide(now);
  lastHeader = { coins: state.coins, buds: totalBuds(state) };
  lastRipeKey = getRipeKey(now);
}

function updateLive(now) {
  for (let i = 0; i < state.unlockedPots; i += 1) {
    const plotEl = document.querySelector(`.plot[data-plot="${i}"]`);
    if (!plotEl || plotEl.classList.contains('is-locked') || plotEl.classList.contains('is-ripe')) continue;
    const plot = state.plots[i];
    if (!plot) continue;
    const progress = plotProgress(state, plot, now);
    const pct = Math.min(99, Math.floor(progress * 100));
    const bar = plotEl.querySelector('[data-plot-bar]');
    if (bar) bar.style.width = `${(progress * 100).toFixed(1)}%`;
    const pctEl = plotEl.querySelector('[data-plot-pct]');
    setText(pctEl, `${pct}%`);
    const strain = STRAINS[plot.strainId] || STRAINS.lemon;
    const nextStrain = STRAINS[nextStrainForPlot(state, plot)] || STRAINS.lemon;
    const secondsLeft = Math.max(1, Math.ceil(growSeconds(state, plot.strainId) * (1 - progress)));
    const nextLine = plotEl.querySelector('[data-plot-next]');
    if (nextLine) setText(nextLine, nextStrain.id !== strain.id ? `Next in ${formatGrow(secondsLeft)}` : '');
    const keepNote = plot.keep ? ' Kept when you use Sow all.' : '';
    const body = plotEl.querySelector('.plot-body');
    if (body) body.setAttribute('aria-label', `${strain.name}, ${pct} percent grown. About ${secondsLeft} seconds left. Next seed: ${nextStrain.name}.${keepNote}`);
  }

  const timers = document.querySelectorAll('[data-order-timer]');
  timers.forEach((el) => {
    const id = el.getAttribute('data-order-timer');
    const order = state.orders.find((o) => o && !o.pending && o.id === id);
    if (!order) return;
    const left = Math.max(0, order.expiresAt - now);
    const total = Math.max(1, order.windowMs || 120000);
    const pct = clamp((left / total) * 100, 0, 100);
    el.style.width = `${pct.toFixed(2)}%`;
    const patience = el.parentElement;
    if (patience) patience.classList.toggle('is-low', pct < 25);
    const card = el.closest('.order-card');
    const timeEl = card ? card.querySelector('.order-time') : null;
    setText(timeEl, formatCountdown(left));
  });

  const autoEls = document.querySelectorAll('[data-order-auto]');
  autoEls.forEach((el) => {
    const id = el.getAttribute('data-order-auto');
    const delay = Number(el.getAttribute('data-delay')) || 0;
    const since = cashierTimers.get(id);
    const left = since == null ? delay : Math.max(0, delay - (now - since));
    const textEl = el.querySelector('[data-order-auto-text]');
    setText(textEl, `Cashier packs in ${formatAutoLeft(left)}`);
  });

  // Rolling room: live roller rows, runner line, and the open roller window.
  const rollerRows = document.querySelectorAll('[data-roller-status]');
  if (rollerRows.length && state.rollery) {
    rollerRows.forEach((el) => {
      const i = Number(el.getAttribute('data-roller-status')) || 0;
      const text = rollerStatusText(i);
      setText(el, text);
      const row = el.closest('.roller-row');
      const roller = state.rollery.rollers ? state.rollery.rollers[i] : null;
      if (row) row.classList.toggle('is-on', Boolean(roller && roller.active));
    });
  }
  const runnerLine = document.querySelector('[data-runner-line]');
  if (runnerLine) {
    const text = runnerStatusText();
    setText(runnerLine, text);
  }
  const rollNextEl = document.querySelector('[data-roll-next]');
  if (rollNextEl && modal && modal.type === 'roller') {
    const mi = clamp(Number(modal.data && modal.data.index) || 0, 0, ROLLERY_SLOTS - 1);
    const roller = state.rollery && state.rollery.rollers ? state.rollery.rollers[mi] : null;
    if (roller && roller.active) {
      const ms = rollerJointMs(state);
      const runnerHired = (state.upgrades.jarRunner || 0) > 0;
      const fetching = !runnerHired && rollerFetching(roller);
      const waiting = (roller.buds || 0) < 1 && !fetching && (runnerHired || (state.stock[roller.strainId] || 0) < 1);
      const text = fetching ? '' : waiting ? 'Waiting for jars' : (ms > 0 ? `Next in ${formatAutoLeft(Math.max(0, (roller.nextAt || 0) - now))}` : '');
      setText(rollNextEl, text);
    }
  }
  const trayEl = document.querySelector('[data-roller-tray]');
  if (trayEl && modal && modal.type === 'roller') {
    const mi = clamp(Number(modal.data && modal.data.index) || 0, 0, ROLLERY_SLOTS - 1);
    const roller = state.rollery && state.rollery.rollers ? state.rollery.rollers[mi] : null;
    if (roller) {
      const ms = rollerJointMs(state);
      const pick = document.getElementById('roll-strain');
      const strainId = roller.strainId || (pick && pick.value) || null;
      const stock = strainId ? (state.stock[strainId] || 0) : 0;
      const tray = roller.buds || 0;
      const text = `${tray} jar${tray === 1 ? '' : 's'} on the tray · ${stock} bud${stock === 1 ? '' : 's'} in the shop · ${(ms / 1000).toFixed(ms % 1000 === 0 ? 0 : 1)}s each`;
      setText(trayEl, text);
    }
  }
  const teaNextEl = document.querySelector('[data-tea-next]');
  if (teaNextEl && (state.upgrades.keeper || 0) > 0 && state.kettle) {
    setText(teaNextEl, `Next cup in ${formatAutoLeft(Math.max(0, (state.kettle.nextAt || 0) - now))}`);
  }
  const onlineEls = document.querySelectorAll('[data-online-time]');
  onlineEls.forEach((el) => {
    const id = el.getAttribute('data-online-time');
    const order = (state.online || []).find((o) => o && !o.pending && o.id === id);
    if (!order) return;
    setText(el, formatCountdown(Math.max(0, order.expiresAt - now)));
  });
  const foodEls = document.querySelectorAll('[data-food-time]');
  foodEls.forEach((el) => {
    const id = el.getAttribute('data-food-time');
    const order = (state.kitchen && Array.isArray(state.kitchen.orders) ? state.kitchen.orders : []).find((o) => o && !o.pending && o.id === id);
    if (!order) return;
    setText(el, formatCountdown(Math.max(0, order.expiresAt - now)));
  });
  const foodNextEl = document.querySelector('[data-food-rider-next]');
  if (foodNextEl) {
    const fd = state.kitchen && state.kitchen.deliver;
    if (fd && fd.status !== 'home') setText(foodNextEl, `Back in ${formatAutoLeft(foodRiderBackInMs(state, now))}`);
  }
  const riderNextEl = document.querySelector('[data-rider-next]');
  if (riderNextEl) {
    const d = state.deliver;
    if (d && d.status !== 'home') setText(riderNextEl, `Back in ${formatAutoLeft(riderBackInMs(state, now))}`);
  }
  const headNextEls = document.querySelectorAll('[data-head-arrive]');
  if (headNextEls.length) {
    const truck = state.head && state.head.truck;
    const text = truck && truck.status === 'coming' && truck.arriveAt ? formatAutoLeft(Math.max(0, truck.arriveAt - now)) : '';
    headNextEls.forEach((el) => setText(el, text));
  }
}

// ---------------------------------------------------------------------------
// Modals
// ---------------------------------------------------------------------------

const UI_THEMES = [
  { id: 'meadow', name: 'Meadow', desc: 'Warm cream and moss green.', colors: ['#31533f', '#6f996c', '#f8efdd', '#f6c9a8'] },
  { id: 'sunrise', name: 'Sunrise', desc: 'Soft peach and clay tones.', colors: ['#8a4f32', '#d98a5f', '#fbe8d3', '#f6d0b5'] },
  { id: 'lavender', name: 'Lavender', desc: 'Calm lilac and plum tones.', colors: ['#57457e', '#8a76b3', '#f2e9fa', '#d9c4f2'] },
  { id: 'tide', name: 'Tide', desc: 'Cool sea blue and soft mist.', colors: ['#264f63', '#5f93a6', '#e3f1f3', '#b7dfe8'] },
  { id: 'rose', name: 'Rose', desc: 'Gentle berry and blush pink.', colors: ['#7a3953', '#c47996', '#fbe9ee', '#f5bfd0'] },
  { id: 'contrast', name: 'Clear Day', desc: 'Strong contrast and crisp borders.', colors: ['#1f4d36', '#143726', '#f7f4ea', '#ffffff'] },
];
const UI_ACCENTS = [
  { id: 'default', name: 'Theme colour', color: 'var(--forest)', desc: 'Use the theme colour.' },
  { id: 'honey', name: 'Honey', color: '#b47a1f', desc: 'Warm golden buttons.' },
  { id: 'berry', name: 'Berry', color: '#a8436d', desc: 'Jammy berry buttons.' },
  { id: 'sky', name: 'Sky', color: '#377b98', desc: 'Cool blue buttons.' },
  { id: 'clover', name: 'Clover', color: '#3f7b49', desc: 'Fresh green buttons.' },
];
const UI_TEXTS = [
  { id: 'normal', name: 'Normal', desc: 'The usual text size.' },
  { id: 'large', name: 'Large', desc: 'Text ten percent bigger.' },
  { id: 'xlarge', name: 'Extra large', desc: 'Text twenty percent bigger.' },
];
const UI_CORNERS = [
  { id: 'round', name: 'Rounded', desc: 'Soft pill corners.' },
  { id: 'soft', name: 'Soft', desc: 'Gentler, smaller corners.' },
  { id: 'crisp', name: 'Crisp', desc: 'Tidy square corners.' },
];
const UI_FONTS = [
  { id: 'cozy', name: 'Cozy', desc: 'Warm Fraunces titles with Nunito text.' },
  { id: 'classic', name: 'Classic', desc: 'Book serif titles with Trebuchet text.' },
  { id: 'simple', name: 'Simple', desc: 'Clean, soft sans-serif text.' },
];
let customizeTab = 'ui';
let customizeWorker = 'grower';
let customizePet = 'sloth';

function applyUiPrefs() {
  const root = document.documentElement;
  if (!state || !state.ui) return;
  root.dataset.uiTheme = UI_THEME_IDS.includes(state.ui.theme) ? state.ui.theme : 'meadow';
  root.dataset.uiCorners = UI_CORNER_IDS.includes(state.ui.corners) ? state.ui.corners : 'round';
  root.dataset.uiFont = UI_FONT_IDS.includes(state.ui.font) ? state.ui.font : 'cozy';
  root.dataset.uiGlow = state.ui.glow === false ? 'off' : 'on';
  root.dataset.uiAccent = UI_ACCENT_IDS.includes(state.ui.accent) ? state.ui.accent : 'default';
  root.dataset.uiText = UI_TEXT_IDS.includes(state.ui.textSize) ? state.ui.textSize : 'normal';
  const shopName = state.shop?.name || 'Moss & Mellow';
  document.title = shopName === 'Moss & Mellow' ? 'Moss & Mellow — A Cozy Bud Farm & Shop' : `${shopName} — A Cozy Bud Farm & Shop`;
}

function defaultWorkerLook() {
  return { outfit: 'default', hair: 'default', skin: 'default', hat: 'default' };
}

function openCustomizeModal(tab = null) {
  if (!state) return;
  if (tab === 'ui' || tab === 'workers' || tab === 'pets') customizeTab = tab;
  if (!WORKER_CUSTOMIZATION.some((w) => w.id === customizeWorker)) customizeWorker = 'grower';
  if (!PET_CUSTOMIZATION.some((p) => p.id === customizePet)) customizePet = 'sloth';
  openModal('customize', { tab: customizeTab, worker: customizeWorker, pet: customizePet });
}

function customizeUiHTML() {
  const ui = state.ui || {};
  const shop = state.shop || { name: 'Moss & Mellow', badge: 'auto', headName: 'Head Shop' };
  const themeCards = UI_THEMES.map((theme) => {
    const on = ui.theme === theme.id;
    return `<button class="theme-card${on ? ' is-on' : ''}" type="button" data-action="set-ui-theme" data-theme="${theme.id}" aria-pressed="${on}">
      <span class="theme-swatches" aria-hidden="true">${theme.colors.map((c) => `<i style="background:${c}"></i>`).join('')}</span>
      <strong>${escapeHTML(theme.name)}</strong>
      <span>${escapeHTML(theme.desc)}</span>
    </button>`;
  }).join('');
  const accents = UI_ACCENTS.map((option) => {
    const on = (ui.accent || 'default') === option.id;
    return `<button class="look-chip look-chip-accent${on ? ' is-on' : ''}" type="button" data-action="set-ui-option" data-field="accent" data-value="${option.id}" aria-pressed="${on}" title="${escapeHTML(option.desc)}"><i class="accent-dot" style="background:${option.color}" aria-hidden="true"></i>${escapeHTML(option.name)}</button>`;
  }).join('');
  const texts = UI_TEXTS.map((option) => {
    const on = (ui.textSize || 'normal') === option.id;
    return `<button class="look-chip${on ? ' is-on' : ''}" type="button" data-action="set-ui-option" data-field="textSize" data-value="${option.id}" aria-pressed="${on}" title="${escapeHTML(option.desc)}">${escapeHTML(option.name)}</button>`;
  }).join('');
  const corners = UI_CORNERS.map((option) => {
    const on = ui.corners === option.id;
    return `<button class="look-chip${on ? ' is-on' : ''}" type="button" data-action="set-ui-option" data-field="corners" data-value="${option.id}" aria-pressed="${on}" title="${escapeHTML(option.desc)}">${escapeHTML(option.name)}</button>`;
  }).join('');
  const fonts = UI_FONTS.map((option) => {
    const on = ui.font === option.id;
    return `<button class="look-chip${on ? ' is-on' : ''}" type="button" data-action="set-ui-option" data-field="font" data-value="${option.id}" aria-pressed="${on}" title="${escapeHTML(option.desc)}">${escapeHTML(option.name)}</button>`;
  }).join('');
  const currentFont = UI_FONTS.find((f) => f.id === ui.font) || UI_FONTS[0];
  const glow = ui.glow !== false;
  const rep = getReputation(state);
  const unlockedBadgeIds = new Set(rep.badges.map((rank) => rank.id));
  const badgeChips = [{ id: 'auto', name: 'Top badge', icon: rep.rank.badge, locked: false }, ...REPUTATION_RANKS.map((rank) => ({ id: rank.id, name: rank.name, icon: rank.badge, locked: !unlockedBadgeIds.has(rank.id) }))]
    .map((badge) => {
      const on = badge.id === 'auto' ? shop.badge === 'auto' : shop.badge === badge.id;
      const hint = badge.id === 'auto' ? 'Show the badge for your current rank.' : (badge.locked ? `Earn this badge at ${formatNumber((REPUTATION_RANKS.find((r) => r.id === badge.id) || {}).threshold || 0)} reputation.` : `Show the ${badge.name} badge.`);
      return `<button class="look-chip badge-chip${on ? ' is-on' : ''}${badge.locked ? ' is-locked' : ''}" type="button" data-action="set-shop-badge" data-badge="${badge.id}" aria-pressed="${on}" title="${escapeHTML(hint)}" ${badge.locked ? 'disabled' : ''}>${icon(badge.locked ? 'lock' : badge.icon)}${escapeHTML(badge.name)}</button>`;
    }).join('');
  const repLine = rep.next
    ? `${rep.rank.name} · ${formatNumber(rep.next.threshold - rep.points)} more reputation to ${rep.next.name}.`
    : `${rep.rank.name} · top rank reached.`;
  return `
    <div class="look-section">
      <h3 class="settings-heading">Theme</h3>
      <div class="theme-grid">${themeCards}</div>
    </div>
    <div class="look-section">
      <h3 class="settings-heading">Accent colour</h3>
      <div class="look-options" role="group" aria-label="Accent colour">${accents}</div>
    </div>
    <div class="look-section">
      <h3 class="settings-heading">Text size</h3>
      <div class="look-options" role="group" aria-label="Text size">${texts}</div>
    </div>
    <div class="look-section">
      <h3 class="settings-heading">Corner style</h3>
      <div class="look-options" role="group" aria-label="Corner style">${corners}</div>
    </div>
    <div class="look-section">
      <h3 class="settings-heading">Font style</h3>
      <div class="look-options" role="group" aria-label="Font style">${fonts}</div>
      <p class="look-note">${escapeHTML(currentFont.desc)}</p>
    </div>
    <div class="look-section">
      <h3 class="settings-heading">Background glow</h3>
      <div class="audio-row look-row">
        <span class="audio-ico">${icon('sun')}</span>
        <div class="audio-copy"><strong>Soft colour glows</strong><span>Turn off for a calm, plain backdrop.</span></div>
        <button class="btn audio-toggle${glow ? ' is-on' : ''}" type="button" data-action="toggle-ui-glow" aria-pressed="${glow}">${glow ? 'On' : 'Off'}</button>
      </div>
    </div>
    <div class="look-section shop-identity">
      <h3 class="settings-heading">Shop name</h3>
      <label class="shop-name-field" for="shop-name-input">
        <span class="shop-name-ico">${icon('sign')}</span>
        <input id="shop-name-input" class="text-input" type="text" maxlength="24" value="${escapeHTML(shop.name)}" placeholder="Moss &amp; Mellow" autocomplete="off" spellcheck="false" aria-label="Shop name">
      </label>
      <p class="look-note">Shows on the shop wall sign, in the top bar, the guide, and your photo postcard. Long names are shortened with two dots on the wall sign. Press Enter or tap away to save it.</p>
      <h3 class="settings-heading">Head shop name</h3>
      <label class="shop-name-field" for="head-name-input">
        <span class="shop-name-ico">${icon('store')}</span>
        <input id="head-name-input" class="text-input" type="text" maxlength="24" value="${escapeHTML(shop.headName || 'Head Shop')}" placeholder="Head Shop" autocomplete="off" spellcheck="false" aria-label="Head shop name">
      </label>
      <p class="look-note">Shows on the sign inside the head shop. Long names are shortened with two dots, the same way as your main shop sign. Press Enter or tap away to save it.</p>
      <h3 class="settings-heading shop-badge-heading">Shop badge</h3>
      <div class="look-options badge-options" role="group" aria-label="Shop badge">${badgeChips}</div>
      <p class="look-note">${escapeHTML(repLine)} Reputation grows as your shop fills orders, delivers parcels, rolls joints, cooks food, serves tea, runs the head shop and lounge, and sends market orders.</p>
    </div>
    <div class="look-footer-actions">
      <button class="btn btn-soft btn-slim" type="button" data-action="reset-ui">Reset interface</button>
    </div>`;
}

function customizeWorkersHTML(workerId) {
  const worker = WORKER_CUSTOMIZATION.find((w) => w.id === workerId) || WORKER_CUSTOMIZATION[0];
  const d = WORKER_LOOK_DEFAULTS[worker.id] || WORKER_LOOK_DEFAULTS.grower;
  const saved = state.workers && state.workers[worker.id] ? state.workers[worker.id] : defaultWorkerLook();
  const cur = {
    outfit: WORKER_OUTFIT_IDS.includes(saved.outfit) ? saved.outfit : 'default',
    hair: WORKER_HAIR_IDS.includes(saved.hair) ? saved.hair : 'default',
    skin: WORKER_SKIN_IDS.includes(saved.skin) ? saved.skin : 'default',
    hat: WORKER_HAT_IDS.includes(saved.hat) ? saved.hat : 'default',
  };
  const isDefault = cur.outfit === 'default' && cur.hair === 'default' && cur.skin === 'default' && cur.hat === 'default';
  const hired = workerHired(worker.id);
  const swatch = (field, option, c1, c2, solid) => {
    const on = cur[field] === option.id;
    return `<button class="look-swatch-btn${on ? ' is-on' : ''}" type="button" data-action="set-worker-look" data-worker="${worker.id}" data-field="${field}" data-value="${option.id}" aria-pressed="${on}" aria-label="${escapeHTML(option.name)} ${field}" title="${escapeHTML(option.name)}">
      <span class="look-swatch${solid ? ' is-solid' : ''}" style="--c1:${c1};--c2:${c2}"></span>
    </button>`;
  };
  const defaultAccent = d.hatColor || d.apron || '#8a76b3';
  const outfits = WORKER_OUTFITS.map((o) => (o.id === 'default' ? swatch('outfit', o, d.shirt, d.apron || defaultAccent, false) : swatch('outfit', o, o.shirt, o.apron, false))).join('');
  const hairs = WORKER_HAIRS.map((h) => (h.id === 'default' ? swatch('hair', h, d.hair, d.hair, true) : swatch('hair', h, h.color, h.color, true))).join('');
  const skins = WORKER_SKINS.map((s) => (s.id === 'default' ? swatch('skin', s, d.skin, d.skin, true) : swatch('skin', s, s.color, s.color, true))).join('');
  const hats = WORKER_HATS.map((h) => {
    const on = cur.hat === h.id;
    return `<button class="look-chip${on ? ' is-on' : ''}" type="button" data-action="set-worker-look" data-worker="${worker.id}" data-field="hat" data-value="${h.id}" aria-pressed="${on}">${escapeHTML(h.name)}</button>`;
  }).join('');
  const outfitName = (WORKER_OUTFITS.find((o) => o.id === cur.outfit) || WORKER_OUTFITS[0]).name;
  const hairName = (WORKER_HAIRS.find((h) => h.id === cur.hair) || WORKER_HAIRS[0]).name;
  const skinName = (WORKER_SKINS.find((s) => s.id === cur.skin) || WORKER_SKINS[0]).name;
  const workerButtons = WORKER_CUSTOMIZATION.map((w) => {
    const on = w.id === worker.id;
    const owns = workerHired(w.id);
    return `<button class="look-worker-btn${on ? ' is-on' : ''}" type="button" data-action="pick-worker" data-worker="${w.id}" aria-pressed="${on}">
      <span class="look-worker-ico">${icon(w.icon)}</span>
      <span class="look-worker-text"><strong>${escapeHTML(w.short)}</strong><span>${owns ? 'Hired' : 'Not hired yet'}</span></span>
    </button>`;
  }).join('');
  return `
    <div class="look-section">
      <h3 class="settings-heading">Pick a worker</h3>
      <div class="look-worker-grid" role="group" aria-label="Pick a worker">${workerButtons}</div>
    </div>
    <div class="look-worker-panel">
      <div class="look-preview-card">
        <canvas id="worker-preview" class="look-preview-canvas" width="48" height="40" data-worker="${worker.id}" role="img" aria-label="Preview of ${escapeHTML(worker.name)}"></canvas>
        <div class="look-preview-copy">
          <strong>${escapeHTML(worker.name)}</strong>
          <span>${escapeHTML(worker.role)}</span>
          <em class="look-hired${hired ? ' is-hired' : ''}">${hired ? 'Hired' : 'Not hired yet'}</em>
        </div>
        <button class="btn btn-soft btn-slim" type="button" data-action="reset-worker" data-worker="${worker.id}" ${isDefault ? 'disabled' : ''}>Reset</button>
      </div>
      <div class="look-group-head"><h3 class="settings-heading">Outfit</h3><span class="look-current">${escapeHTML(outfitName)}</span></div>
      <div class="look-swatches" role="group" aria-label="Outfit colour">${outfits}</div>
      <div class="look-group-head"><h3 class="settings-heading">Hair</h3><span class="look-current">${escapeHTML(hairName)}</span></div>
      <div class="look-swatches" role="group" aria-label="Hair colour">${hairs}</div>
      <div class="look-group-head"><h3 class="settings-heading">Skin tone</h3><span class="look-current">${escapeHTML(skinName)}</span></div>
      <div class="look-swatches" role="group" aria-label="Skin tone">${skins}</div>
      <div class="look-group-head"><h3 class="settings-heading">Hat</h3><span class="look-current">${escapeHTML((WORKER_HATS.find((h) => h.id === cur.hat) || WORKER_HATS[0]).name)}</span></div>
      <div class="look-options" role="group" aria-label="Hat">${hats}</div>
      <p class="look-note">Classic keeps this worker's usual look. Cap colour follows the outfit.</p>
    </div>
    <div class="look-footer-actions">
      <button class="btn btn-soft btn-slim" type="button" data-action="reset-all-workers">Reset all workers</button>
    </div>`;
}

function customizePetsHTML(petId) {
  const pet = PET_CUSTOMIZATION.find((p) => p.id === petId) || PET_CUSTOMIZATION[0];
  const hired = (state.upgrades[pet.id] || 0) > 0;
  const look = petLook(pet.id);
  const isDefault = look.coatId === 'default' && look.accessory === 'none';
  const petButtons = PET_CUSTOMIZATION.map((p) => {
    const on = p.id === pet.id;
    const owns = (state.upgrades[p.id] || 0) > 0;
    return `<button class="look-worker-btn${on ? ' is-on' : ''}" type="button" data-action="pick-pet" data-pet="${p.id}" aria-pressed="${on}">
      <span class="look-worker-ico">${icon(p.icon)}</span>
      <span class="look-worker-text"><strong>${escapeHTML(p.short)}</strong><span>${owns ? 'At home' : 'Not home yet'}</span></span>
    </button>`;
  }).join('');
  const coats = PET_COATS[pet.id].map((coat) => {
    const on = look.coatId === coat.id;
    return `<button class="look-swatch-btn${on ? ' is-on' : ''}" type="button" data-action="set-pet-look" data-pet="${pet.id}" data-field="coat" data-value="${coat.id}" aria-pressed="${on}" aria-label="${escapeHTML(coat.name)} coat" title="${escapeHTML(coat.name)}">
      <span class="look-swatch" style="--c1:${coat.colors[0]};--c2:${coat.colors[1]}"></span>
    </button>`;
  }).join('');
  const accessories = PET_ACCESSORY_OPTIONS.map((item) => {
    const on = look.accessory === item.id;
    return `<button class="look-chip${on ? ' is-on' : ''}" type="button" data-action="set-pet-look" data-pet="${pet.id}" data-field="accessory" data-value="${item.id}" aria-pressed="${on}">${escapeHTML(item.name)}</button>`;
  }).join('');
  const accessoryName = (PET_ACCESSORY_OPTIONS.find((item) => item.id === look.accessory) || PET_ACCESSORY_OPTIONS[0]).name;
  return `
    <div class="look-section">
      <h3 class="settings-heading">Pick a shop pet</h3>
      <div class="look-worker-grid" role="group" aria-label="Pick a shop pet">${petButtons}</div>
    </div>
    <div class="look-worker-panel">
      <div class="look-preview-card">
        <canvas id="pet-preview" class="look-preview-canvas" width="48" height="40" data-pet="${pet.id}" role="img" aria-label="Preview of ${escapeHTML(pet.name)}"></canvas>
        <div class="look-preview-copy">
          <strong>${escapeHTML(pet.name)}</strong>
          <span>${escapeHTML(pet.role)}</span>
          <em class="look-hired${hired ? ' is-hired' : ''}">${hired ? 'At home' : 'Not home yet'}</em>
        </div>
        <button class="btn btn-soft btn-slim" type="button" data-action="reset-pet" data-pet="${pet.id}" ${isDefault ? 'disabled' : ''}>Reset</button>
      </div>
      <div class="look-group-head"><h3 class="settings-heading">Coat</h3><span class="look-current">${escapeHTML(look.coatName)}</span></div>
      <div class="look-swatches" role="group" aria-label="Coat colour">${coats}</div>
      <div class="look-group-head"><h3 class="settings-heading">Accessory</h3><span class="look-current">${escapeHTML(accessoryName)}</span></div>
      <div class="look-options" role="group" aria-label="Accessory">${accessories}</div>
      <p class="look-note">Pets keep their look in the shop and in your photo postcard. Buy a pet in Upgrades if they are not home yet.</p>
    </div>
    <div class="look-footer-actions">
      <button class="btn btn-soft btn-slim" type="button" data-action="reset-all-pets">Reset all pets</button>
    </div>`;
}

// Draw any shop pet with its saved coat and accessory. Used by the look preview.
function drawPetFigure(gc, id, x, y, facing, phase, moving, happy, time) {
  if (id === 'kitchenPet') drawMuffin(gc, x, y, facing, phase, moving, happy, time);
  else if (id === 'rollPet') drawPup(gc, x, y, facing, phase, moving, happy, time);
  else if (id === 'headPet') drawHamster(gc, x, y, facing, phase, moving, happy, time);
  else drawPet(gc, 'sloth', x, y, facing, phase, moving, happy, time);
}

function drawPetPreview() {
  const canvas = document.getElementById('pet-preview');
  if (!canvas || !state) return;
  const id = PET_LOOK_IDS.includes(canvas.dataset.pet) ? canvas.dataset.pet : 'sloth';
  const gc = canvas.getContext('2d');
  if (!gc) return;
  gc.clearRect(0, 0, canvas.width, canvas.height);
  gc.imageSmoothingEnabled = false;
  roomDisc(gc, 24, 31, 10, '#d9c9ad');
  roomDisc(gc, 24, 30, 9, '#efe3cb');
  roomPx(gc, 11, 32, 26, 1, 'rgba(60,45,25,0.12)');
  drawPetFigure(gc, id, 24, 34, 1, 0.8, false, false, 0.5);
}

function customizeModalHTML(tab, workerId, petId) {
  const active = tab === 'workers' || tab === 'pets' ? tab : 'ui';
  return `
    <button class="icon-btn modal-close" type="button" data-action="close-modal" aria-label="Close customize">${icon('close')}</button>
    <span class="modal-mark modal-mark-look">${icon('palette')}</span>
    <h2 class="modal-title" id="modal-title">Make it yours</h2>
    <p class="modal-sub">Pick a look for your shop, then dress each worker and pet your own way.</p>
    <div class="customize-tabs" role="tablist" aria-label="Customize">
      <button class="seg-btn${active === 'ui' ? ' is-on' : ''}" type="button" role="tab" aria-selected="${active === 'ui'}" data-action="customize-tab" data-tab="ui">${icon('palette')} Interface</button>
      <button class="seg-btn${active === 'workers' ? ' is-on' : ''}" type="button" role="tab" aria-selected="${active === 'workers'}" data-action="customize-tab" data-tab="workers">${icon('user')} Workers</button>
      <button class="seg-btn${active === 'pets' ? ' is-on' : ''}" type="button" role="tab" aria-selected="${active === 'pets'}" data-action="customize-tab" data-tab="pets">${icon('pets')} Pets</button>
    </div>
    ${active === 'pets' ? customizePetsHTML(petId) : active === 'workers' ? customizeWorkersHTML(workerId) : customizeUiHTML()}
    <button class="btn btn-primary btn-wide" type="button" data-action="close-modal">Back to the shop</button>`;
}

function drawWorkerPreview() {
  const canvas = document.getElementById('worker-preview');
  if (!canvas || !state) return;
  const id = canvas.dataset.worker;
  const gc = canvas.getContext('2d');
  if (!gc) return;
  gc.clearRect(0, 0, canvas.width, canvas.height);
  gc.imageSmoothingEnabled = false;
  roomDisc(gc, 24, 31, 10, '#d9c9ad');
  roomDisc(gc, 24, 30, 9, '#efe3cb');
  roomPx(gc, 11, 32, 26, 1, 'rgba(60,45,25,0.12)');
  drawPerson(gc, 24, 30, { ...workerLook(id), facing: 1, moving: false, phase: 0.4, carrying: null, idle: null });
}

function customizeRerender(focusSelector = null, scroll = null) {
  const old = els.modalRoot.querySelector('.modal');
  const top = scroll == null ? (old ? old.scrollTop : 0) : scroll;
  renderModal();
  const modalEl = els.modalRoot.querySelector('.modal');
  if (modalEl) modalEl.scrollTop = top;
  if (focusSelector) {
    const focusEl = els.modalRoot.querySelector(focusSelector);
    if (focusEl && !focusEl.disabled) focusEl.focus({ preventScroll: true });
  }
  drawWorkerPreview();
  drawPetPreview();
}

function refreshWorkerScenes() {
  for (const scene of [room, kitchen, rollery, headshop, lounge]) {
    try { if (scene && typeof scene.refresh === 'function') scene.refresh(); } catch { /* scenes repaint on their next frame */ }
  }
}

const SYSTEM_GUIDES = {
  rollery: {
    mark: 'joint',
    title: 'The Rolling Room is open',
    sub: 'Turn buds into joints for a new way to earn coins.',
    steps: [
      { tone: 'a', icon: 'joint', title: '1. Hire a Joint Roller', text: 'Buy Joint Rollers in Upgrades. Each level adds one more rolling table.' },
      { tone: 'b', icon: 'sliders', title: '2. Start a batch', text: 'Open the rolling room below the shop. Pick a strain and start a roll.' },
      { tone: 'c', icon: 'coin', title: '3. Sell or fill orders', text: 'Sell joints in the Shop tab, or fill orders that ask for joints.' },
    ],
  },
  kitchen: {
    mark: 'kitchen',
    title: 'The Garden Kitchen is open',
    sub: 'Cook warm treats for friends around the garden.',
    steps: [
      { tone: 'a', icon: 'chef', title: '1. Hire a Head Chef', text: 'Buy a Head Chef in Upgrades to start cooking food orders.' },
      { tone: 'b', icon: 'kitchen', title: '2. Watch the kitchen', text: 'The chef gets a jar, cooks the dish, and packs it in a box.' },
      { tone: 'c', icon: 'courier', title: '3. Send the boxes', text: 'Hire a Kitchen Courier in Upgrades to carry boxes to hungry friends.' },
    ],
  },
  online: {
    mark: 'bike',
    title: 'Online orders are here',
    sub: 'Friends far away can order from your shop now.',
    steps: [
      { tone: 'a', icon: 'parcel', title: '1. Pack an order', text: 'Open the Shop tab. Online orders wait on the right. Pack one when you have the jars or joints.' },
      { tone: 'b', icon: 'bike', title: '2. Let the rider go', text: 'Your Delivery Rider bikes packed parcels out and brings back the coins.' },
      { tone: 'c', icon: 'bell', title: '3. Add a helper', text: 'Hire Online Packing in Upgrades. Your Counter Cashier then packs and carries parcels for the rider.' },
    ],
  },
  headshop: {
    mark: 'store',
    title: 'The Head Shop is open',
    sub: 'Guests pick papers, lighters, drinks, and glass off the shelves and pay at the counter. Every sale adds coins, XP, and shop reputation.',
    steps: [
      { tone: 'a', icon: 'register', title: '1. Hire the crew', text: 'Buy a Head Shop Cashier and a Stocker in Upgrades. Guests only walk in when both are on the job.' },
      { tone: 'b', icon: 'box', title: '2. Watch the stock', text: 'Open the head shop below the garden. Trucks bring shared stock to the back room. The stocker fills a shelf or machine as soon as it reaches 0.' },
      { tone: 'c', icon: 'truck', title: '3. Call a restock', text: `One truck restock brings shared stock for every shelf and item. On auto-restock, a truck comes when the back room has ${HEAD_TRUCK_ORDER_AT} items or fewer.` },
    ],
  },
  lounge: {
    mark: 'lantern',
    title: 'The Garden Lounge is open',
    sub: 'A warm patio behind the shop where guests relax, feed the koi, and add coins, XP, and shop reputation.',
    steps: [
      { tone: 'a', icon: 'lantern', title: '1. Watch guests arrive', text: 'Guests sit at a table, or on the bench by the tip jar to read or smoke. They do two or three cozy things before heading home. A chat starts only when someone sits beside them.' },
      { tone: 'b', icon: 'fish', title: '2. Feed the koi', text: 'A guest with a fish food cup buys it from the machine, then tosses pellets to the koi in the pond. Special guests visit the lounge too and follow the same rules.' },
      { tone: 'c', icon: 'coin', title: '3. Collect tips and upgrade', text: 'Happy guests drop coins in the tip jar and add a little XP and shop reputation. In Upgrades, buy Lounge Decor, Lounge Treats, and Bongo the Lounge Monkey. Bongo peeks out of the tree to smoke and leaves coins in the jar.' },
    ],
  },
  keep: {
    mark: 'pot',
    title: 'Mix strains in your pots',
    sub: 'Keep one pot on its own strain while Sow all changes the rest.',
    steps: [
      { tone: 'a', icon: 'sprout', title: '1. Pick a pot', text: 'Open the small menu on a pot card or right in the room.' },
      { tone: 'b', icon: 'leaf', title: '2. Choose its strain', text: 'Pick the strain you want that pot to grow next.' },
      { tone: 'c', icon: 'lock', title: '3. Turn on Keep', text: 'Tap Keep this strain. Sow all and new unlocks will skip that pot.' },
    ],
  },
};

const SYSTEM_GUIDE_ORDER = [
  { id: 'rollery', label: 'Rolling Room' },
  { id: 'kitchen', label: 'Garden Kitchen' },
  { id: 'online', label: 'Online orders' },
  { id: 'headshop', label: 'Head Shop' },
  { id: 'lounge', label: 'Garden Lounge' },
  { id: 'keep', label: 'Keep a strain' },
];

function systemGuideModalHTML(id) {
  const guide = SYSTEM_GUIDES[id];
  if (!guide) return '';
  const steps = guide.steps.map((step) => `<div class="guide-step">
      <span class="step-badge step-${step.tone}">${icon(step.icon)}</span>
      <div><strong>${escapeHTML(step.title)}</strong><p>${escapeHTML(step.text)}</p></div>
    </div>`).join('');
  return `
    <button class="icon-btn modal-close" type="button" data-action="close-modal" aria-label="Close guide">${icon('close')}</button>
    <span class="modal-mark">${icon(guide.mark)}</span>
    <h2 class="modal-title" id="modal-title">${escapeHTML(guide.title)}</h2>
    <p class="modal-sub">${escapeHTML(guide.sub)}</p>
    <div class="guide-grid">${steps}</div>
    <p class="tiny-note tiny-note-tight">You can read this guide again from the ? button.</p>
    <button class="btn btn-primary btn-wide" type="button" data-action="close-modal">Got it</button>`;
}

function ensureGuidesSeen() {
  if (!state.guidesSeen || typeof state.guidesSeen !== 'object') state.guidesSeen = {};
  return state.guidesSeen;
}

function guideSeen(id) {
  return Boolean(state && state.guidesSeen && state.guidesSeen[id]);
}

// Show a one-time guide after a short pause. If another modal is open, wait for it to close.
function queueGuide(id, delay = 0) {
  if (!state || !SYSTEM_GUIDES[id]) return;
  const seen = ensureGuidesSeen();
  if (seen[id]) return;
  let tries = 0;
  const open = () => {
    if (seen[id]) return;
    if (modal && tries < 20) {
      tries += 1;
      setTimeout(open, 500);
      return;
    }
    seen[id] = true;
    openModal('system-guide', { id });
    save();
  };
  if (delay > 0) setTimeout(open, delay); else open();
}

function helpModalHTML() {
  return `
    <button class="icon-btn modal-close" type="button" data-action="close-modal" aria-label="Close guide">${icon('close')}</button>
    <span class="modal-mark">${icon('leaf')}</span>
    <h2 class="modal-title" id="modal-title">A little guide to ${escapeHTML(state.shop?.name || 'Moss & Mellow')}</h2>
    <p class="modal-sub">No rush. Your garden is happy to wait.</p>
    <div class="guide-grid">
      <div class="guide-step">
        <span class="step-badge step-a">${icon('sprout')}</span>
        <div><strong>1. Let it grow</strong><p>Each pot plants itself and grows on its own. A plant glows when it is ripe.</p></div>
      </div>
      <div class="guide-step">
        <span class="step-badge step-b">${icon('shears')}</span>
        <div><strong>2. Trim and jar</strong><p>Tap a glowing pot in the grow room, or use <b>Harvest all</b>. Each pot has a little menu below it to choose what grows there next. Every harvest fills your jars and adds a little XP.</p></div>
      </div>
      <div class="guide-step">
        <span class="step-badge step-c">${icon('store')}</span>
        <div><strong>3. Run the shop</strong><p>Quick-sell jars for coins, or fill a neighbor's order for extra coins and XP. Higher levels unlock helpers: tea and online delivery, the Counter Cashier, up to four Joint Rollers in the Rolling Room, and the Garden Kitchen with its Head Chef and courier. Spend coins on upgrades, new strains, shop pets, and room decor.</p></div>
      </div>
      <div class="guide-step">
        <span class="step-badge step-d">${icon('moon')}</span>
        <div><strong>4. Relax</strong><p>Your garden and crew keep working while you are away, for up to 8 hours. Your grower trims ripe plants, and your hired helpers keep a short queue moving.</p></div>
      </div>
      <div class="guide-step">
        <span class="step-badge step-e">${icon('palette')}</span>
        <div><strong>5. Make it yours</strong>
          <ul class="guide-list">
            <li><b>Tap a helper or a card:</b> Tap any worker or pet in a room, or any card in Upgrades, to see what it is doing now, what the next level adds, and a Buy button.</li>
            <li><b>Shop tab:</b> “Needs you” lists jobs that wait for you. Working corners are slim rows; tap one to open its controls. Waiting orders show as one slim row, and ready orders open into a full card. The shelf hides empty strains behind a small link.</li>
            <li><b>Journal:</b> The “Claim first” strip lists every reward that is ready. Tap a closed row to open that page: weekly market, today's goals, the road ahead, milestones, strain mastery, the VIP guest book, the Town Fund, and shop reputation.</li>
            <li><b>Crew and corners:</b> Helpers are permanent. Your shop helpers and built rooms work while the game is open. While you are away, for up to 8 hours, your grower trims plants and your hired crew keeps a short queue moving. Stock for open orders, food, active rollers, and the weekly market stays set aside; use Sell surplus to keep it safe.</li>
            <li><b>Rolling, online, and kitchen:</b> One bud makes one joint. Without a Jar Runner, each roller walks to the shelf for its own jars. Your cashier or a top-level rider packs online parcels. Brownies use 2 buds and go prep, oven, pack. Pancakes use 2 buds and go prep, stove, pack. Burgers use 3 buds and go prep, oven, stove, pack. A Kitchen Courier carries boxed treats out.</li>
            <li><b>Palette button:</b> Change theme, contrast, accent colour, text size, corners, worker looks, pet looks, shop badge, shop name, and head shop name.</li>
            <li><b>Shop name:</b> It appears on the grow room wall sign, in the top bar, in this guide, and on your photo postcard. Long names end with two dots on the wall sign.</li>
            <li><b>Head shop name:</b> It appears on the sign inside the head shop. Long names end with two dots, just like your main shop sign.</li>
            <li><b>Settings:</b> Adjust sound effects, pet sounds, record player music, volume sliders, and five tracks. Open Backup &amp; restore or Cloud sync to keep a copy. Restart game clears progress, looks, sounds, and the sync code in this browser.</li>
            <li><b>Camera button:</b> Take a photo postcard of any room you have built. Your shop name, badge, theme colours, worker looks, and pet looks are in the picture.</li>
          </ul>
        </div>
      </div>
    </div>
    <div class="guide-more">
      <span class="mini-label">More little guides</span>
      <div class="guide-more-buttons">
        ${SYSTEM_GUIDE_ORDER.map((guide) => `<button class="btn btn-soft btn-guide-more" type="button" data-action="open-guide" data-guide="${guide.id}">${escapeHTML(guide.label)}</button>`).join('')}
      </div>
    </div>
    <button class="btn btn-primary btn-wide" type="button" data-action="close-modal">${titleOpen ? 'Back to the menu' : 'Back to the garden'}</button>`;
}

function offlineModalHTML(summary) {
  const crew = summary.crew || {};
  const crewWork = (crew.ordersFilled || 0) > 0 || (crew.onlineDelivered || 0) > 0 || (crew.jointsRolled || 0) > 0
    || (crew.foodBoxes || 0) > 0 || (crew.teaCups || 0) > 0 || (crew.headSold || 0) > 0 || (crew.loungeGuests || 0) > 0 || (crew.coins || 0) > 0;
  const autoWork = summary.auto && summary.harvests > 0;
  const stats = [];
  if (autoWork) {
    stats.push({ value: `+${formatNumber(summary.buds)}`, label: 'buds jarred' });
    stats.push({ value: `+${formatNumber(summary.xp)}`, label: 'grower XP' });
    stats.push({ value: formatNumber(summary.harvests), label: 'plants trimmed' });
  }
  if (crewWork) {
    if (crew.coins > 0) stats.push({ value: `+${formatNumber(crew.coins)}`, label: 'coins earned' });
    if (crew.ordersFilled > 0) stats.push({ value: formatNumber(crew.ordersFilled), label: 'orders filled' });
    if (crew.onlineDelivered > 0) stats.push({ value: formatNumber(crew.onlineDelivered), label: 'online orders sent' });
    if (crew.jointsRolled > 0) stats.push({ value: formatNumber(crew.jointsRolled), label: 'joints rolled' });
    if (crew.foodBoxes > 0) stats.push({ value: formatNumber(crew.foodBoxes), label: 'food boxes sent' });
    if (crew.teaCups > 0) stats.push({ value: formatNumber(crew.teaCups), label: 'cups of tea poured' });
    if (crew.headSold > 0) stats.push({ value: formatNumber(crew.headSold), label: 'items sold at the head shop' });
    if (crew.loungeGuests > 0) stats.push({ value: formatNumber(crew.loungeGuests), label: 'lounge guests' });
  }
  let body = '';
  if (stats.length) {
    body += `<div class="offline-stats">${stats.map((stat) => `<div><strong>${stat.value}</strong><span>${escapeHTML(stat.label)}</span></div>`).join('')}</div>`;
  }
  if (autoWork) body += '<p class="offline-note">Your grower kept trimming while you were away. The jars are stocked and ready for the shop.</p>';
  if (crewWork) body += '<p class="offline-note">Your crew kept a short queue moving while you were away.</p>';
  if (!autoWork && summary.ripePlots > 0) {
    body += `<div class="offline-ripe">
        <span class="ripe-dot" aria-hidden="true"></span>
        <strong>${summary.ripePlots} ${summary.ripePlots === 1 ? 'plant is' : 'plants are'} ripe and waiting for a trim.</strong>
      </div>
      <p class="offline-note">Open the greenhouse and give the glowing ones a little snip.</p>`;
  }
  if (summary.vipKept) {
    body += `<p class="offline-note offline-vip">${icon('star')} <strong>${escapeHTML(summary.vipKept.name)} (VIP)</strong> is still waiting at the counter for you.</p>`;
  }
  if (!stats.length && !(summary.ripePlots > 0 && !autoWork) && !summary.vipKept) {
    body = '<p class="offline-note">Everything is just as you left it. The kettle is still warm.</p>';
  }

  const levelLine = summary.levelsGained > 0
    ? `<div class="level-up-callout">${icon('star')} Level up! You are now level ${summary.levelAfter}, ${escapeHTML(levelTitle(summary.levelAfter))}.</div>`
    : '';
  const capNote = summary.capped
    ? '<p class="offline-cap">The garden and crew rest after 8 hours, so only your first 8 cozy hours were counted.</p>'
    : '';

  return `
    <button class="icon-btn modal-close" type="button" data-action="close-modal" aria-label="Close">${icon('close')}</button>
    <span class="modal-mark modal-mark-sun">${icon('sun')}</span>
    <h2 class="modal-title" id="modal-title">Welcome back, gardener</h2>
    <p class="modal-sub">You were away for ${formatAway(summary.rawAway)}. Here is what happened in the shop.</p>
    ${body}${levelLine}${capNote}
    <button class="btn btn-primary btn-wide" type="button" data-action="close-modal" data-autofocus>Cozy, thanks</button>`;
}

function settingsModalHTML() {
  const hasJukebox = (state.upgrades.jukebox || 0) > 0;
  const track = state.audio?.track || 'porch';
  const trackOn = hasJukebox && state.audio?.music && state.sound;
  const toggle = (key, on, disabled = false) => `<button class="btn audio-toggle${on ? ' is-on' : ''}" type="button" data-action="audio-toggle" data-audio-key="${key}" aria-pressed="${on}" ${disabled ? 'disabled' : ''}>${on ? 'On' : 'Off'}</button>`;
  const tracks = MUSIC_TRACK_IDS.map((id) => {
    const t = MUSIC_TRACKS[id];
    const on = track === id;
    return `<button class="audio-track${on ? ' is-on' : ''}" type="button" role="radio" aria-checked="${on}" data-action="audio-track" data-track="${id}" ${trackOn ? '' : 'disabled'}>
      <span class="audio-track-ico">${icon(t.icon)}</span>
      <strong>${escapeHTML(t.name)}</strong>
      <span>${escapeHTML(t.desc)}</span>
    </button>`;
  }).join('');
  const note = !hasJukebox
    ? `<p class="tiny-note tiny-note-tight">Buy the Vinyl Lounge in Upgrades (level ${upgradeLevelRequirement(state, 'jukebox')}) to hear music while you play.</p>`
    : !state.sound
      ? '<p class="tiny-note tiny-note-tight">All sound is muted. Turn sound on to hear music.</p>'
      : !state.audio?.music
        ? '<p class="tiny-note tiny-note-tight">Record player music is off. Turn it on to pick a track.</p>'
        : '';
  const sfxVol = clamp(Number(state.audio?.sfxVolume ?? 0.7), 0, 1);
  const musicVol = clamp(Number(state.audio?.musicVolume ?? 0.55), 0, 1);
  const volumeRow = (key, label, desc, value, disabled) => `<div class="audio-volume-row">
      <div class="audio-volume-copy"><strong>${label}</strong><span>${desc}</span></div>
      <input class="audio-range" type="range" min="0" max="100" step="5" value="${Math.round(value * 100)}" data-audio-volume="${key}" aria-label="${label}" ${disabled ? 'disabled' : ''}>
      <output class="audio-range-val" data-audio-volume-label="${key}">${Math.round(value * 100)}%</output>
    </div>`;
  return `
    <button class="icon-btn modal-close" type="button" data-action="close-modal" aria-label="Close settings">${icon('close')}</button>
    <span class="modal-mark modal-mark-audio">${icon('sliders')}</span>
    <h2 class="modal-title" id="modal-title">Settings</h2>
    <p class="modal-sub">Sounds, saves, style, and a fresh start if you want one.</p>
    <div class="audio-list">
      <div class="audio-row">
        <span class="audio-ico tint-rider">${icon('soundOn')}</span>
        <div class="audio-copy"><strong>Sound effects</strong><span>Harvests, coins, orders, upgrades, and pet sounds.</span></div>
        ${toggle('sfx', state.sound)}
      </div>
      <div class="audio-row">
        <span class="audio-ico tint-cat">${icon('pets')}</span>
        <div class="audio-copy"><strong>Pet sounds</strong><span>Soft meows, hums, and chirps when you pet them or they get a tip.</span></div>
        ${toggle('pets', Boolean(state.audio?.pets), !state.sound)}
      </div>
      <div class="audio-row">
        <span class="audio-ico tint-jukebox">${icon('music')}</span>
        <div class="audio-copy"><strong>Record player music</strong><span>${hasJukebox ? 'Plays softly while the vinyl lounge sits in the corner.' : 'Needs the Vinyl Lounge in the shop.'}</span></div>
        ${toggle('music', Boolean(state.audio?.music), !hasJukebox || !state.sound)}
      </div>
      <div class="audio-row">
        <span class="audio-ico tint-grower">${icon('soundOn')}</span>
        <div class="audio-copy"><strong>Sound check</strong><span id="audio-test-status" role="status">Play a short chime to test your speakers.</span></div>
        <button class="btn btn-soft btn-slim" type="button" data-action="audio-test" ${state.sound ? '' : 'disabled'}>Play chime</button>
      </div>
      <div class="audio-row">
        <span class="audio-ico tint-grower">${icon('leaf')}</span>
        <div class="audio-copy"><strong>Calm motion</strong><span>On pauses drifting dust motes and soft glows in the rooms.</span></div>
        <button class="btn audio-toggle${state.calmMotion ? ' is-on' : ''}" type="button" data-action="toggle-calm" aria-pressed="${Boolean(state.calmMotion)}">${state.calmMotion ? 'On' : 'Off'}</button>
      </div>
    </div>
    <div class="audio-volume">
      ${volumeRow('sfx', 'Sound volume', 'Sound effects and pet sounds.', sfxVol, !state.sound)}
      ${volumeRow('music', 'Music volume', 'Music from the vinyl lounge.', musicVol, !state.sound)}
    </div>
    <div class="audio-tracks" role="radiogroup" aria-label="Music track">${tracks}</div>
    ${note}
    <div class="settings-section">
      <h3 class="settings-heading">Your save</h3>
      <div class="audio-list">
        <div class="audio-row">
          <span class="audio-ico tint-roller">${icon('download')}</span>
          <div class="audio-copy"><strong>Backup &amp; restore</strong><span>Save a copy, or bring your garden to another browser.</span></div>
          <button class="btn btn-soft btn-slim" type="button" data-action="open-backup">Open</button>
        </div>
        <div class="audio-row">
          <span class="audio-ico tint-jukebox">${icon('cloud')}</span>
          <div class="audio-copy"><strong>Cloud sync</strong><span>${syncCode ? `Sync code: ${escapeHTML(syncCode)}` : 'Save to this game\'s server and load it with a sync code.'}</span></div>
          <button class="btn btn-soft btn-slim" type="button" data-action="open-sync">Open</button>
        </div>
      </div>
    </div>
    <div class="settings-section">
      <h3 class="settings-heading">Look and style</h3>
      <div class="audio-row">
        <span class="audio-ico tint-roller">${icon('palette')}</span>
        <div class="audio-copy"><strong>Customize</strong><span>Theme, contrast, accent, text size, corners, shop name, head shop name and badge, plus worker and pet looks.</span></div>
        <button class="btn btn-soft btn-slim" type="button" data-action="customize" data-tab="ui">Open</button>
      </div>
    </div>
    <div class="settings-section">
      <h3 class="settings-heading">Start over</h3>
      <div class="audio-row settings-row-danger">
        <span class="audio-ico tint-danger">${icon('refresh')}</span>
        <div class="audio-copy"><strong>Restart game</strong><span>Start again from level 1. Progress, style, sounds, and the sync code in this browser are cleared.</span></div>
        <button class="btn btn-danger btn-slim" type="button" data-action="reset">Restart</button>
      </div>
    </div>
    <button class="btn btn-primary btn-wide" type="button" data-action="close-modal">${titleOpen ? 'Back to the menu' : 'Back to the shop'}</button>`;
}

function rollerModalHTML(index) {
  const i = clamp(Math.floor(Number(index) || 0), 0, ROLLERY_SLOTS - 1);
  const built = (state.upgrades.rollery || 0) > 0;
  const hired = built && i < rollerCount(state);
  const roller = state.rollery && state.rollery.rollers ? state.rollery.rollers[i] : null;
  const runnerHired = (state.upgrades.jarRunner || 0) > 0;
  const head = `
    <button class="icon-btn modal-close" type="button" data-action="close-modal" aria-label="Close roller controls">${icon('close')}</button>
    <span class="modal-mark modal-mark-roller">${icon('joint')}</span>
    <h2 class="modal-title" id="modal-title">Roller ${i + 1}</h2>
    <p class="modal-sub">Pick a strain and how long to roll. ${runnerHired ? 'The Jar Runner keeps the tray stocked.' : 'This roller walks to the shop shelf for jars and only rolls when it has jars on its tray.'}</p>`;
  if (!hired || !roller) {
    return `${head}
    <p class="station-locked">Hire Joint Rollers in Upgrades to open this rolling table.</p>
    <button class="btn btn-primary btn-wide" type="button" data-action="close-modal" data-autofocus>Back to the shop</button>`;
  }
  const active = Boolean(roller.active);
  const unlocked = STRAIN_ORDER.filter((id) => state.unlocked[id]);
  const withBuds = unlocked.filter((id) => (state.stock[id] || 0) > 0);
  let chosen = null;
  if (active && roller.strainId && STRAINS[roller.strainId]) chosen = roller.strainId;
  else if (roller.strainId && STRAINS[roller.strainId] && state.unlocked[roller.strainId]) chosen = roller.strainId;
  else if (withBuds.length) chosen = withBuds[0];
  else if (unlocked.length) chosen = unlocked[0];
  const chosenStrain = chosen ? STRAINS[chosen] : null;
  const stock = chosen ? (state.stock[chosen] || 0) : 0;
  const tray = roller.buds || 0;
  const ms = rollerJointMs(state);
  const mode = roller.mode === 'count' ? 'count' : 'endless';
  const canStart = Boolean(chosen) && (stock > 0 || tray > 0) && !active;

  const options = unlocked.map((id) => {
    const buds = state.stock[id] || 0;
    const disabled = buds < 1 && id !== chosen;
    return `<option value="${id}"${id === chosen ? ' selected' : ''}${disabled ? ' disabled' : ''}>${escapeHTML(STRAINS[id].name)} · ${buds} bud${buds === 1 ? '' : 's'}</option>`;
  }).join('');
  const strainOptions = withBuds.length || chosen ? options : '<option value="">No buds in stock</option>';

  const fetching = active && !runnerHired && rollerFetching(roller);
  const waiting = active && chosenStrain && tray < 1 && !fetching && (runnerHired || stock < 1);
  let statusClass = 'is-idle';
  let statusHTML = `${icon('clock')}<span>Ready to roll. Pick a strain and start.</span>`;
  if (active && chosenStrain && fetching) {
    statusClass = 'is-running';
    statusHTML = `${icon('jar')}<span>Fetching ${escapeHTML(chosenStrain.short)} jars from the shop shelf</span><span class="station-count" data-roll-next></span>`;
  } else if (active && chosenStrain) {
    statusClass = waiting ? 'is-waiting' : 'is-running';
    const base = mode === 'count'
      ? `Rolling ${escapeHTML(chosenStrain.short)} · ${Math.max(0, (roller.batch || 0) - (roller.remaining || 0))} of ${roller.batch || 0} done`
      : `Rolling ${escapeHTML(chosenStrain.short)} · keep rolling`;
    statusHTML = `${icon(waiting ? 'clock' : 'joint')}<span>${base}</span><span class="station-count" data-roll-next>${waiting ? 'Waiting for jars' : (ms > 0 ? `Next in ${formatAutoLeft(Math.max(0, (roller.nextAt || 0) - Date.now()))}` : '')}</span>`;
  } else if (roller.batch != null && roller.remaining === 0 && STRAINS[roller.strainId]) {
    statusClass = 'is-done';
    statusHTML = `${icon('check')}<span>Batch done: ${roller.batch} ${escapeHTML(STRAINS[roller.strainId].short)} joint${roller.batch === 1 ? '' : 's'}.</span>`;
  }

  return `${head}
    <div class="station-status ${statusClass}">${statusHTML}</div>
    <div class="roll-row">
      <label class="roll-select-wrap" title="Only strains with buds in the shop can be rolled.">
        <span class="strain-dot" style="--dot:${chosenStrain ? chosenStrain.colors.bud : '#b9b09d'}"></span>
        <select id="roll-strain" data-roller="${i}" aria-label="Strain for roller ${i + 1}" ${active || !withBuds.length ? 'disabled' : ''}>${strainOptions}</select>
      </label>
    </div>
    <div class="roll-row">
      <div class="roll-seg" role="group" aria-label="How many joints to roll">
        <button class="seg-btn${mode === 'endless' ? ' is-on' : ''}" type="button" data-action="roll-mode" data-mode="endless" data-roller="${i}" aria-pressed="${mode === 'endless'}" ${active ? 'disabled' : ''}>Keep rolling</button>
        <button class="seg-btn${mode === 'count' ? ' is-on' : ''}" type="button" data-action="roll-mode" data-mode="count" data-roller="${i}" aria-pressed="${mode === 'count'}" ${active ? 'disabled' : ''}>Set number</button>
      </div>
      ${mode === 'count' ? `<div class="roll-count">
        <button class="count-btn" type="button" data-action="roll-count-step" data-delta="-1" data-roller="${i}" aria-label="One fewer joint" ${active || roller.count <= ROLL_MIN ? 'disabled' : ''}>−</button>
        <input class="roll-count-input" id="roll-count-input" data-roller="${i}" type="number" inputmode="numeric" min="${ROLL_MIN}" max="${ROLL_MAX}" step="1" value="${roller.count}" aria-label="How many joints to roll" ${active ? 'disabled' : ''}>
        <button class="count-btn" type="button" data-action="roll-count-step" data-delta="1" data-roller="${i}" aria-label="One more joint" ${active || roller.count >= ROLL_MAX ? 'disabled' : ''}>+</button>
      </div>` : ''}
    </div>
    <div class="roll-row roll-actions">
      <span class="roll-stock${stock > 0 || tray > 0 ? '' : ' is-empty'}" data-roller-tray>${tray} jar${tray === 1 ? '' : 's'} on the tray · ${stock} bud${stock === 1 ? '' : 's'} in the shop · ${(ms / 1000).toFixed(ms % 1000 === 0 ? 0 : 1)}s each</span>
      ${active
        ? `<button class="btn btn-roll is-stop" type="button" data-action="roll-stop" data-roller="${i}">Stop rolling</button>`
        : `<button class="btn btn-roll" type="button" data-action="roll-start" data-roller="${i}" ${canStart ? '' : 'disabled'}>${mode === 'count' ? `Roll ${roller.count}` : 'Start rolling'}</button>`}
    </div>
    <p class="station-note">One bud makes one joint. A joint quick-sells for ${chosenStrain ? `${formatNumber(jointPrice(state, chosen))} coins` : 'twice a jar'}, and neighbors may ask for joints in orders.${mode === 'count' && roller.count > stock + tray && !active ? ' The roller waits if jars run out.' : ''}${runnerHired ? '' : ' Hire a Jar Runner so this roller can stay at its table.'}</p>
    <button class="btn btn-soft btn-wide" type="button" data-action="close-modal">Back to the shop</button>`;
}

function modalRerender(focusSelector = null, scroll = null) {
  const old = els.modalRoot.querySelector('.modal');
  const top = scroll == null ? (old ? old.scrollTop : 0) : scroll;
  renderModal();
  const modalEl = els.modalRoot.querySelector('.modal');
  if (modalEl) modalEl.scrollTop = top;
  if (focusSelector) {
    const focusEl = els.modalRoot.querySelector(focusSelector);
    if (focusEl && !focusEl.disabled) focusEl.focus({ preventScroll: true });
  }
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function formatSavedStamp(value) {
  const time = typeof value === 'string' || typeof value === 'number' ? new Date(value).getTime() : NaN;
  if (!Number.isFinite(time)) return 'unknown date';
  return new Date(time).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}

function realStateForSave() {
  return titleOpen && titleBackState ? titleBackState : state;
}

function backupEnvelope() {
  return { app: 'moss-mellow', kind: 'backup', version: 1, exportedAt: new Date().toISOString(), save: realStateForSave() };
}

function backupFilename() {
  return `moss-and-mellow-backup-${new Date().toISOString().slice(0, 10)}.json`;
}

function previewFromState(saveState, extra = {}) {
  const lvl = levelInfo(saveState.xp);
  return {
    name: saveState.shop?.name || 'Moss & Mellow',
    level: lvl.level,
    levelTitle: lvl.title,
    coins: saveState.coins || 0,
    strains: STRAIN_ORDER.filter((id) => saveState.unlocked?.[id]).length,
    savedAt: saveState.lastSeen || Date.now(),
    ...extra,
  };
}

function parseBackupText(text) {
  const rawText = String(text || '').replace(/^\uFEFF/, '').trim();
  if (!rawText) return { error: 'Paste a backup first, or choose a backup file.' };
  if (rawText.length > 2000000) return { error: 'That backup is too large to read.' };
  let obj;
  try { obj = JSON.parse(rawText); } catch { return { error: 'That text is not valid backup data.' }; }
  let raw = obj;
  if (obj && typeof obj === 'object' && !Array.isArray(obj) && obj.kind === 'backup' && obj.save && typeof obj.save === 'object') raw = obj.save;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !Array.isArray(raw.plots) || !raw.upgrades || typeof raw.upgrades !== 'object') {
    return { error: 'That does not look like a Moss & Mellow backup.' };
  }
  try {
    const hydrated = hydrateState(raw, Date.now());
    return { pending: { save: hydrated, preview: previewFromState(hydrated) } };
  } catch {
    return { error: 'That backup could not be read. Try another copy.' };
  }
}

function backupPreviewHTML(pending, extra = {}) {
  const p = pending.preview;
  return `<div class="save-preview">
      <span class="save-preview-ico">${icon('sign')}</span>
      <div class="save-preview-copy">
        <strong>${escapeHTML(p.name)}</strong>
        <span>Level ${p.level} · ${escapeHTML(p.levelTitle)} · ${formatNumber(p.coins)} coins · ${p.strains} strain${p.strains === 1 ? '' : 's'}</span>
        ${p.source ? `<span class="save-preview-source">${escapeHTML(p.source)}</span>` : ''}
        <em>Saved ${escapeHTML(formatSavedStamp(p.savedAt))}</em>
      </div>
    </div>`;
}

function backupModalHTML() {
  const data = modal && modal.data && typeof modal.data === 'object' ? modal.data : {};
  const pending = data.pending || null;
  const main = pending
    ? `${backupPreviewHTML(pending)}
      <div class="modal-actions">
        <button class="btn btn-soft" type="button" data-action="backup-cancel-pending">Pick another</button>
        <button class="btn btn-primary" type="button" data-action="backup-confirm-restore" data-autofocus>Restore this garden</button>
      </div>`
    : `<div class="save-grid">
        <button class="save-card" type="button" data-action="backup-download">
          <span class="save-card-ico">${icon('download')}</span>
          <strong>Download a backup file</strong>
          <span>Save a small .json file you can keep safe.</span>
        </button>
        <button class="save-card" type="button" data-action="backup-copy">
          <span class="save-card-ico">${icon('upload')}</span>
          <strong>Copy backup text</strong>
          <span>Keep the text in a note or send it to yourself.</span>
        </button>
      </div>
      <div class="settings-section">
        <h3 class="settings-heading">Restore from a file</h3>
        <label class="file-drop" for="backup-file">${icon('upload')}<span>Choose a backup file (.json)</span>
          <input id="backup-file" type="file" accept=".json,application/json">
        </label>
      </div>
      <div class="settings-section">
        <h3 class="settings-heading">Or paste backup text</h3>
        <textarea id="backup-text" class="text-area" rows="3" placeholder="Paste your backup text here" aria-label="Backup text">${escapeHTML(data.pasteText || '')}</textarea>
        <button class="btn btn-soft btn-wide save-check-btn" type="button" data-action="backup-check-paste">Check backup</button>
      </div>`;
  return `
    <button class="icon-btn modal-close" type="button" data-action="close-modal" aria-label="Close backup">${icon('close')}</button>
    <span class="modal-mark">${icon('download')}</span>
    <h2 class="modal-title" id="modal-title">Backup &amp; restore</h2>
    <p class="modal-sub">Keep a copy of your garden safe. Restoring replaces the garden in this browser.</p>
    ${main}
    ${data.error ? `<p class="form-error" role="alert">${escapeHTML(data.error)}</p>` : ''}
    <p class="tiny-note tiny-note-tight">Backups hold your whole save. Keep the file or text private.</p>
    ${pending ? '' : '<button class="btn btn-soft btn-wide" type="button" data-action="close-modal">Back to the shop</button>'}`;
}

function formatSyncCodeInput(value) {
  const chars = String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
  return (chars.match(/.{1,4}/g) || []).join('-');
}

function persistSyncCode() {
  try {
    if (syncCode) localStorage.setItem(SYNC_CODE_KEY, syncCode);
    else localStorage.removeItem(SYNC_CODE_KEY);
  } catch { /* The code still works for this visit. */ }
}

function syncErrorMessage(status, reason, action) {
  if (reason === 'code') return 'That sync code does not look right. Use the 16 letters and numbers from your code.';
  if (reason === 'size') return 'That save is too large for cloud sync.';
  if (reason === 'missing') return action === 'save' ? 'That code was not found. Leave the box empty to make a new code.' : 'No cloud save was found for that code. Check the code and try again.';
  if (status === 0) return "Cloud sync needs the game server. Check that it is running, then try again.";
  return 'Cloud sync could not finish. Try again in a moment.';
}

async function syncRequest(method, code, save) {
  const options = { method, headers: {} };
  if (method === 'POST') {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(code ? { code, save } : { save });
  }
  let response;
  try {
    response = await fetch(method === 'GET' ? `/api/sync?code=${encodeURIComponent(code)}` : '/api/sync', options);
  } catch {
    return { ok: false, status: 0, payload: { ok: false, reason: 'network' } };
  }
  let payload = null;
  try { payload = await response.json(); } catch { /* Static hosts return HTML for missing API routes. */ }
  return { ok: response.ok && Boolean(payload && payload.ok), status: response.status, payload: payload || { ok: false, reason: 'server' } };
}

function syncModalHTML() {
  const data = modal && modal.data && typeof modal.data === 'object' ? modal.data : {};
  const pending = data.pending || null;
  const busy = data.busy || '';
  const codeValue = data.codeInput != null ? data.codeInput : syncCode;
  const actions = pending
    ? `${backupPreviewHTML(pending)}
      <p class="save-warning">Loading replaces the garden in this browser with this cloud save.</p>
      <div class="modal-actions">
        <button class="btn btn-soft" type="button" data-action="sync-cancel-load">Keep this garden</button>
        <button class="btn btn-primary" type="button" data-action="sync-confirm-load" data-autofocus>Load this save</button>
      </div>`
    : `<label class="field-label" for="sync-code">Sync code</label>
      <input id="sync-code" class="text-input code-input" type="text" maxlength="19" value="${escapeHTML(codeValue)}" placeholder="XXXX-XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Sync code" data-autofocus>
      <p class="look-note">Leave the box empty and choose Save to cloud to make a new code. Enter a code to load it on another browser.</p>
      <div class="modal-actions">
        <button class="btn btn-primary" type="button" data-action="sync-save" ${busy ? 'disabled' : ''}>${busy === 'save' ? 'Saving…' : 'Save to cloud'}</button>
        <button class="btn btn-soft" type="button" data-action="sync-load" ${busy ? 'disabled' : ''}>${busy === 'load' ? 'Loading…' : 'Load from cloud'}</button>
      </div>`;
  return `
    <button class="icon-btn modal-close" type="button" data-action="close-modal" aria-label="Close cloud sync">${icon('close')}</button>
    <span class="modal-mark modal-mark-save">${icon('cloud')}</span>
    <h2 class="modal-title" id="modal-title">Cloud sync</h2>
    <p class="modal-sub">Keep a copy of your garden on this game's server. Load it from another browser with your sync code.</p>
    ${actions}
    ${data.notice ? `<p class="form-notice" role="status">${icon('check')}<span>${escapeHTML(data.notice)}</span></p>` : ''}
    ${data.error ? `<p class="form-error" role="alert">${escapeHTML(data.error)}</p>` : ''}
    <p class="tiny-note tiny-note-tight">Anyone with your code can load or replace this cloud save. Keep it private. Loading replaces the garden in this browser.</p>
    <button class="btn btn-soft btn-wide" type="button" data-action="close-modal">Back to the shop</button>`;
}

function canvasRoundRect(g, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + rr, y);
  g.arcTo(x + w, y, x + w, y + h, rr);
  g.arcTo(x + w, y + h, x, y + h, rr);
  g.arcTo(x, y + h, x, y, rr);
  g.arcTo(x, y, x + w, y, rr);
  g.closePath();
}

function photoRooms() {
  const rooms = [{ id: 'shop', label: 'Grow room & shop' }];
  if ((state.upgrades.kitchen || 0) > 0) rooms.push({ id: 'kitchen', label: 'Garden kitchen' });
  if ((state.upgrades.rollery || 0) > 0) rooms.push({ id: 'rollery', label: 'Rolling room' });
  if ((state.upgrades.headshop || 0) > 0) rooms.push({ id: 'headshop', label: 'Head shop' });
  if ((state.upgrades.lounge || 0) > 0) rooms.push({ id: 'lounge', label: 'Garden lounge' });
  return rooms;
}

function activePhotoRoom(value) {
  const rooms = photoRooms();
  return rooms.some((room) => room.id === value) ? value : 'shop';
}

function photoSourceCanvas(roomId) {
  let wrap = roomWrap;
  if (roomId === 'kitchen' && kitchenWrap) wrap = kitchenWrap;
  else if (roomId === 'rollery' && rolleryWrap) wrap = rolleryWrap;
  else if (roomId === 'headshop' && headshopWrap) wrap = headshopWrap;
  else if (roomId === 'lounge' && loungeWrap) wrap = loungeWrap;
  return wrap ? wrap.querySelector('canvas') : null;
}

function buildPostcardCanvas(roomId = 'shop') {
  const room = activePhotoRoom(roomId);
  const source = photoSourceCanvas(room);
  const W = 1200; const H = 760;
  const out = document.createElement('canvas');
  out.width = W; out.height = H;
  const g = out.getContext('2d');
  if (!g) return out;
  const css = getComputedStyle(document.documentElement);
  const cssVar = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
  const pageA = cssVar('--ui-page-a', '#f5ecd9');
  const pageB = cssVar('--ui-page-b', '#efe4cf');
  const card = cssVar('--ui-card-a', '#fffbf2');
  const soft = cssVar('--ink-soft', '#5f6958');
  const ink = cssVar('--forest-deep', '#243f31');
  const accentA = cssVar('--ui-accent-a', '#3f6a53');
  const accentB = cssVar('--ui-accent-b', '#2e523f');
  const line = cssVar('--line-strong', 'rgba(55,70,50,0.2)');
  const shopName = state.shop?.name || 'Moss & Mellow';
  const rep = getReputation(state);
  const badge = getShopBadge(state);
  const lvl = levelInfo(state.xp);

  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, pageA); bg.addColorStop(1, pageB);
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.globalAlpha = 0.24;
  g.fillStyle = accentB;
  g.beginPath(); g.arc(1050, 80, 220, 0, Math.PI * 2); g.fill();
  g.fillStyle = accentA;
  g.beginPath(); g.arc(100, 720, 190, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 1;

  g.save();
  g.shadowColor = 'rgba(35, 30, 20, 0.22)'; g.shadowBlur = 36; g.shadowOffsetY = 14;
  g.fillStyle = card;
  canvasRoundRect(g, 26, 26, W - 52, H - 52, 42); g.fill();
  g.restore();
  g.strokeStyle = line; g.lineWidth = 2;
  canvasRoundRect(g, 26, 26, W - 52, H - 52, 42); g.stroke();

  let titleSize = 54;
  g.textBaseline = 'alphabetic';
  g.font = `600 ${titleSize}px Fraunces, Georgia, serif`;
  while (g.measureText(shopName).width > 740 && titleSize > 28) {
    titleSize -= 2;
    g.font = `600 ${titleSize}px Fraunces, Georgia, serif`;
  }
  g.fillStyle = ink; g.textAlign = 'left';
  g.fillText(shopName, 78, 108);
  g.font = '600 23px Nunito, Trebuchet MS, sans-serif';
  g.fillStyle = soft;
  g.fillText(`Level ${lvl.level} · ${lvl.title}`, 78, 148);

  g.font = '800 21px Nunito, Trebuchet MS, sans-serif';
  const badgeText = badge.name;
  const bw = Math.min(360, g.measureText(badgeText).width + 54);
  const bx = W - 78 - bw;
  const badgeGrad = g.createLinearGradient(bx, 62, bx + bw, 112);
  badgeGrad.addColorStop(0, accentA); badgeGrad.addColorStop(1, accentB);
  g.fillStyle = badgeGrad;
  canvasRoundRect(g, bx, 62, bw, 50, 25); g.fill();
  g.fillStyle = '#fffdf7'; g.textAlign = 'center';
  g.fillText(badgeText, bx + bw / 2, 94, bw - 28);

  const sx = 40; const sy = 172; const sw = W - 80; const sh = 430;
  g.save();
  canvasRoundRect(g, sx, sy, sw, sh, 26); g.clip();
  g.fillStyle = '#efe3cb'; g.fillRect(sx, sy, sw, sh);
  if (source && source.width > 0 && source.height > 0) {
    const scale = Math.min(sw / source.width, sh / source.height);
    const dw = source.width * scale; const dh = source.height * scale;
    g.imageSmoothingEnabled = false;
    g.drawImage(source, sx + (sw - dw) / 2, sy + (sh - dh) / 2, dw, dh);
  } else {
    g.fillStyle = soft; g.textAlign = 'center';
    g.font = '600 26px Nunito, Trebuchet MS, sans-serif';
    g.fillText('This room is not built yet.', W / 2, sy + sh / 2);
  }
  g.restore();
  g.strokeStyle = line; g.lineWidth = 2;
  canvasRoundRect(g, sx, sy, sw, sh, 26); g.stroke();

  g.textAlign = 'left'; g.font = '600 22px Nunito, Trebuchet MS, sans-serif'; g.fillStyle = soft;
  const stamp = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  g.fillText(`${getMarketOverview(state).season.name} · ${stamp}`, 78, 674);
  g.textAlign = 'right'; g.fillStyle = ink;
  g.fillText(`${shopName} · a cozy bud farm & shop`, W - 78, 674);
  return out;
}

function drawPhotoPreview() {
  const preview = document.getElementById('photo-preview');
  if (!preview || !state) return;
  const room = activePhotoRoom(modal && modal.data ? modal.data.room : 'shop');
  const out = buildPostcardCanvas(room);
  const g = preview.getContext('2d');
  if (!g) return;
  g.clearRect(0, 0, preview.width, preview.height);
  g.drawImage(out, 0, 0);
}

function photoModalHTML(roomId) {
  const active = activePhotoRoom(roomId);
  const rooms = photoRooms();
  const chips = rooms.map((room) => `<button class="look-chip${room.id === active ? ' is-on' : ''}" type="button" data-action="photo-room" data-room="${room.id}" aria-pressed="${room.id === active}">${escapeHTML(room.label)}</button>`).join('');
  return `
    <button class="icon-btn modal-close" type="button" data-action="close-modal" aria-label="Close photo">${icon('close')}</button>
    <span class="modal-mark">${icon('camera')}</span>
    <h2 class="modal-title" id="modal-title">Photo postcard</h2>
    <p class="modal-sub">Pick a room. Your shop name, badge, theme colours, worker looks, and pet looks are in the picture.</p>
    <div class="look-options photo-rooms" role="group" aria-label="Pick a room">${chips}</div>
    <div class="photo-preview-wrap">
      <canvas id="photo-preview" class="photo-preview" width="1200" height="760" role="img" aria-label="Photo postcard preview of the room you picked"></canvas>
    </div>
    <p class="look-note">The picture hides menus, pop-ups, and buttons. Saving downloads a PNG image.</p>
    <div class="modal-actions">
      <button class="btn btn-soft" type="button" data-action="close-modal">Back to the shop</button>
      <button class="btn btn-primary" type="button" data-action="save-photo" data-autofocus>Save postcard</button>
    </div>`;
}

function confirmSellModalHTML(data) {
  const kind = data.kind === 'joint' ? 'joint' : 'bud';
  const strainId = data.strainId && STRAINS[data.strainId] ? data.strainId : null;
  const needs = getStockNeeds(state);
  const stocks = kind === 'joint' ? state.joints : state.stock;
  const needMap = kind === 'joint' ? needs.joints : needs.buds;
  const ids = strainId ? [strainId] : STRAIN_ORDER;
  let count = 0; let reserved = 0; let coins = 0;
  for (const id of ids) {
    const have = stocks[id] || 0;
    if (have <= 0) continue;
    count += have;
    reserved += Math.min(have, needMap[id] || 0);
    coins += have * (kind === 'joint' ? jointPrice(state, id) : jarPrice(state, id));
  }
  const item = kind === 'joint' ? 'joint' : 'jar';
  const what = strainId ? `${STRAINS[strainId].name} ${item}${count === 1 ? '' : 's'}` : `all ${item}s`;
  return `
    <button class="icon-btn modal-close" type="button" data-action="close-modal" aria-label="Close sell warning">${icon('close')}</button>
    <span class="modal-mark modal-mark-warn">${icon('lock')}</span>
    <h2 class="modal-title" id="modal-title">Sell ${escapeHTML(what)}?</h2>
    <p class="modal-sub">${reserved > 0 ? `${formatNumber(reserved)} of these ${item}${reserved === 1 ? ' is' : 's are'} set aside for open orders, food, active rollers, or the weekly market. Selling all will use them first.` : 'This sells everything in the shelf right now.'}</p>
    ${reserved > 0 ? `<p class="save-warning">${icon('lock')} You may miss an order or stop a roller. Sell surplus instead to keep what is set aside.</p>` : ''}
    <div class="sell-total"><span>${formatNumber(count)} ${item}${count === 1 ? '' : 's'}</span><strong>+${formatNumber(coins)} ${icon('coin')}</strong></div>
    <div class="modal-actions">
      <button class="btn btn-soft" type="button" data-action="close-modal" data-autofocus>Keep my stock</button>
      <button class="btn btn-danger" type="button" data-action="confirm-sell" data-kind="${kind}" data-strain="${strainId || ''}">Sell all</button>
    </div>`;
}

function resetModalHTML(newGame = false) {
  return `
    <button class="icon-btn modal-close" type="button" data-action="close-modal" aria-label="Close">${icon('close')}</button>
    <span class="modal-mark modal-mark-warn">${icon('refresh')}</span>
    <h2 class="modal-title" id="modal-title">${newGame ? 'Start a new game?' : 'Restart the game?'}</h2>
    <p class="modal-sub">This clears your progress, style, sounds, shop name, and the sync code in this browser. You will start again from level 1. Your cloud save on the server is not deleted.</p>
    <div class="modal-actions">
      <button class="btn btn-soft" type="button" data-action="close-modal" data-autofocus>Keep my garden</button>
      <button class="btn btn-danger" type="button" data-action="confirm-reset">${newGame ? 'Start fresh' : 'Restart game'}</button>
    </div>`;
}

function renderModal() {
  if (!modal) {
    els.modalRoot.innerHTML = '';
    return;
  }
  let content = '';
  if (modal.type === 'help') content = helpModalHTML();
  else if (modal.type === 'offline') content = offlineModalHTML(modal.data);
  else if (modal.type === 'reset') content = resetModalHTML(Boolean(modal.data && modal.data.newGame));
  else if (modal.type === 'audio') content = settingsModalHTML();
  else if (modal.type === 'customize') content = customizeModalHTML(modal.data ? modal.data.tab : 'ui', modal.data ? modal.data.worker : 'grower', modal.data ? modal.data.pet : 'sloth');
  else if (modal.type === 'roller') content = rollerModalHTML(modal.data ? modal.data.index : 0);
  else if (modal.type === 'upgrade') content = upgradeModalHTML(modal.data ? modal.data.key : '');
  else if (modal.type === 'system-guide') content = systemGuideModalHTML(modal.data ? modal.data.id : null);
  else if (modal.type === 'backup') content = backupModalHTML();
  else if (modal.type === 'sync') content = syncModalHTML();
  else if (modal.type === 'photo') content = photoModalHTML(modal.data ? modal.data.room : 'shop');
  else if (modal.type === 'confirm-sell') content = confirmSellModalHTML(modal.data || {});

  els.modalRoot.innerHTML = `<div class="modal-backdrop" data-action="backdrop">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1">${content}</div>
  </div>`;
  if (modal.type === 'customize' && modal.data && modal.data.tab === 'workers') requestAnimationFrame(drawWorkerPreview);
  if (modal.type === 'customize' && modal.data && modal.data.tab === 'pets') requestAnimationFrame(drawPetPreview);
  if (modal.type === 'photo') requestAnimationFrame(drawPhotoPreview);
}

function setBackgroundInert(inert) {
  const app = document.querySelector('.app');
  if (app) app.inert = Boolean(inert);
  const title = document.getElementById('title-screen');
  if (title && !title.hidden) title.inert = Boolean(inert);
}

// Turn a pointer event into room pixels, then find the nearest worker, pet, or fixture.
function roomPointFromEvent(ev, canvasEl, layoutObj) {
  if (!ev || !canvasEl || !layoutObj) return null;
  const rect = canvasEl.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  return { x: ((ev.clientX - rect.left) / rect.width) * layoutObj.W, y: ((ev.clientY - rect.top) / rect.height) * layoutObj.H };
}

// Smallest tap radius in room units, so a helper is at least 44 CSS px across on a phone.
function tapMinRadius(canvasEl, layoutObj) {
  if (!canvasEl || !layoutObj) return 0;
  const w = canvasEl.getBoundingClientRect().width;
  if (!w) return 0;
  return 22 / (w / layoutObj.W);
}

function nearestTapTarget(point, targets, minR = 0) {
  let best = null; let bestD = Infinity;
  for (const t of targets) {
    if (!t) continue;
    const d = Math.hypot(point.x - t.x, point.y - t.y);
    if (d <= Math.max(t.r || 11, minR) && d < bestD) { bestD = d; best = t; }
  }
  return best;
}

function openTapTarget(target) {
  if (!target) return false;
  if (target.key && PET_TAP_KEYS.includes(target.key)) return false;
  if (target.roller != null) {
    playSound('select');
    openModal('roller', { index: clamp(Math.floor(Number(target.roller) || 0), 0, ROLLERY_SLOTS - 1) });
    return true;
  }
  if (target.key && UPGRADES[target.key]) {
    playSound('select');
    openModal('upgrade', { key: target.key });
    return true;
  }
  return false;
}

function openModal(type, data = null) {
  closePotMenu(false);
  // Keep the opener of the first dialog so closing a nested dialog returns there too.
  if (!modal) lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  modal = { type, data };
  renderModal();
  document.body.classList.add('modal-open');
  setBackgroundInert(true);
  requestAnimationFrame(() => {
    const focusTarget = els.modalRoot.querySelector('[data-autofocus]') || els.modalRoot.querySelector('button');
    if (focusTarget) focusTarget.focus({ preventScroll: true });
  });
}

function closeModal() {
  if (!modal) return;
  modal = null;
  renderModal();
  document.body.classList.remove('modal-open');
  setBackgroundInert(false);
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  lastFocus = null;
}

function trapModalFocus(ev) {
  const root = els.modalRoot.querySelector('.modal');
  if (!root) return;
  const focusables = Array.from(root.querySelectorAll('button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'))
    .filter((el) => el.getClientRects().length > 0);
  if (!focusables.length) {
    ev.preventDefault();
    root.focus();
    return;
  }
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement;
  if (!root.contains(active)) {
    ev.preventDefault();
    (ev.shiftKey ? last : first).focus();
  } else if (ev.shiftKey && active === first) {
    ev.preventDefault();
    last.focus();
  } else if (!ev.shiftKey && active === last) {
    ev.preventDefault();
    first.focus();
  }
}

function handleArrowGroup(ev) {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement)) return;
  if (active.getAttribute('role') !== 'tab' && active.getAttribute('role') !== 'radio') return;
  const group = active.closest('[role="tablist"], [role="radiogroup"]');
  if (!group) return;
  const items = Array.from(group.querySelectorAll('[role="tab"], [role="radio"]'))
    .filter((el) => !el.disabled && el.getClientRects().length > 0);
  const index = items.indexOf(active);
  if (index < 0) return;
  let next = null;
  if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') next = items[(index + 1) % items.length];
  else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') next = items[(index - 1 + items.length) % items.length];
  else if (ev.key === 'Home') next = items[0];
  else if (ev.key === 'End') next = items[items.length - 1];
  if (!next) return;
  ev.preventDefault();
  next.focus();
  if (next.dataset.action) {
    const action = next.dataset.action;
    const extra = {};
    for (const [key, value] of Object.entries(next.dataset)) {
      if (key !== 'action') extra[key.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())] = value;
    }
    next.click();
    requestAnimationFrame(() => {
      let selector = `[data-action="${action}"]`;
      for (const [key, value] of Object.entries(extra)) selector += `[data-${key}="${String(value).replace(/"/g, '\\"')}"]`;
      const live = document.querySelector(selector);
      if (live && !live.disabled) live.focus({ preventScroll: true });
    });
  }
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

function harvestOne(idx, ev, target) {
  const now = Date.now();
  const result = harvestPlot(state, idx, now);
  if (!result) return;
  recentHarvests.add(idx);
  room.onHarvest(idx, result.strainId);
  const strain = STRAINS[result.strainId] || STRAINS.lemon;
  const point = pointFromEvent(ev, target);
  playSound('harvest');
  floatText(point.x, point.y - 14, `+${formatNumber(result.qty)} ${escapeHTML(strain.short)} buds`, 'gold', 'jar');
  burstLeaves(point.x, point.y, strain.colors);
  announceLevels(result.levelBefore, result.levelAfter);
  renderAll(now);
  save();
}

function harvestEveryRipe(ev, target) {
  const now = Date.now();
  const before = levelInfo(state.xp).level;
  const results = harvestAll(state, now);
  if (!results.length) return;
  const totalQty = results.reduce((sum, r) => sum + r.qty, 0);
  const totalXp = results.reduce((sum, r) => sum + r.xp, 0);
  const after = levelInfo(state.xp).level;
  results.forEach((r) => { recentHarvests.add(r.idx); room.onHarvest(r.idx, r.strainId); });
  const strain = STRAINS[results[0].strainId] || STRAINS.lemon;
  const point = pointFromEvent(ev, target);
  playSound('harvest');
  floatText(point.x, point.y - 14, `+${formatNumber(totalQty)} buds · +${formatNumber(totalXp)} XP`, 'gold', 'jar');
  burstLeaves(point.x, point.y, strain.colors);
  announceLevels(before, after);
  renderAll(now);
  save();
}

function handleFulfill(orderId, ev, target) {
  const now = Date.now();
  const point = pointFromEvent(ev, target);
  const result = fulfillOrder(state, orderId, now);
  if (!result.ok) {
    if (result.reason === 'stock') {
      playSound('error');
      if (result.kind === 'basket') showToast('A VIP basket needs its jars, rolled joints, and treats ready at the same time.', { tone: 'warn', iconName: 'star' });
      else if (result.kind === 'joint') showToast('Those joints are not rolled yet. Start a batch at the rolling table.', { tone: 'warn', iconName: 'joint' });
      else showToast('That jar needs a few more buds first.', { tone: 'warn', iconName: 'jar' });
    } else if (result.reason === 'walking') {
      showToast('They are still walking to the counter.', { iconName: 'store' });
    }
    renderAll(now);
    return;
  }
  const strain = STRAINS[result.order.strainId] || STRAINS.lemon;
  const tip = Math.max(0, Math.floor(Number(result.tip) || 0));
  cashierTimers.delete(result.order.id);
  playSound('order');
  floatText(point.x, point.y - 14, `+${formatNumber(result.order.reward + tip)} coins${tip > 0 ? ` (${formatNumber(tip)} tip)` : ''} · +${formatNumber(result.order.xp)} XP`, 'gold', 'coin');
  burstLeaves(point.x, point.y, strain.colors);
  room.onFulfill(result.order, result.order.strainId);
  announceLevels(result.levelBefore, result.levelAfter);
  if (tip > 0) {
    const vip = result.order.vipId ? getVip(result.order.vipId) : null;
    showToast(`<strong>${escapeHTML(result.order.customer.name)} left a ${formatNumber(tip)} coin tip!</strong>${vip ? ` ${escapeHTML(vip.tipLine)}` : ''}`, { tone: 'vip', iconName: 'star', duration: 4600 });
    playSound('coin');
  }
  if (result.vip) showVipRegularToast(result.vip);
  renderAll(now);
  save();
}

function handleGiveFund(amount, ev, target) {
  const now = Date.now();
  const point = pointFromEvent(ev, target);
  const result = donateToTownFund(state, amount);
  if (!result.ok) {
    playSound('error');
    if (result.reason === 'coins') showToast(`You need ${formatNumber(result.short)} more coin${result.short === 1 ? '' : 's'} to give to the Town Fund.`, { tone: 'warn', iconName: 'coin' });
    else if (result.reason === 'level') showToast(`The Town Fund opens at level ${result.reqLevel}.`, { tone: 'warn', iconName: 'lock' });
    renderAll(now);
    return;
  }
  playSound('coin');
  floatText(point.x, point.y - 14, `Town Fund +${formatNumber(result.given)}`, 'gold', 'coin');
  if (result.done.length) {
    for (const t of result.done) {
      showToast(`<strong>Town project finished: ${escapeHTML(t.name)}!</strong> ${escapeHTML(t.perk.label)}.`, { tone: 'gold', iconName: 'star', duration: 5400 });
    }
    celebrate(20);
  } else if (result.next) {
    showToast(`Gave <strong>${formatNumber(result.given)} coins</strong> to the Town Fund for ${escapeHTML(result.next.name)}.`, { iconName: 'store', duration: 3000 });
  }
  renderAll(now);
  save();
}

function sellHasReserved(kind, strainId) {
  const needs = getStockNeeds(state);
  const needMap = kind === 'joint' ? needs.joints : needs.buds;
  const stocks = kind === 'joint' ? state.joints : state.stock;
  const ids = strainId ? [strainId] : STRAIN_ORDER;
  return ids.some((id) => (needMap[id] || 0) > 0 && (stocks[id] || 0) > 0);
}

function requestSell(kind, strainId, ev, target) {
  const point = pointFromEvent(ev, target);
  if (sellHasReserved(kind, strainId)) {
    playSound('select');
    openModal('confirm-sell', { kind, strainId, point });
    return;
  }
  doSell(kind, strainId, point);
}

function doSell(kind, strainId, point) {
  const now = Date.now();
  const joint = kind === 'joint';
  let result;
  if (strainId) result = joint ? sellJoint(state, strainId, null, now) : sellJar(state, strainId, null, now);
  else result = joint ? sellAllJoints(state, now) : sellAllJars(state, now);
  if (!result || !result.count) return;
  playSound('coin');
  if (strainId) room.onQuickSale(strainId, joint ? 'joint' : undefined);
  else for (const id of Object.keys(result.byStrain || {})) room.onQuickSale(id, joint ? 'joint' : undefined);
  floatText(point.x, point.y - 14, `+${formatNumber(result.coins)} coins`, 'gold', 'coin');
  renderAll(now);
  save();
}

function handleSellJar(strainId, ev, target) { requestSell('bud', strainId, ev, target); }
function handleSellAll(ev, target) { requestSell('bud', null, ev, target); }
function handleSellJoints(strainId, ev, target) { requestSell('joint', strainId, ev, target); }
function handleSellAllJoints(ev, target) { requestSell('joint', null, ev, target); }

function handleSellSurplus(kind, strainId, ev, target) {
  const now = Date.now();
  const joint = kind === 'joint';
  let result;
  let ids = [];
  if (strainId) {
    result = joint ? sellJointSurplus(state, strainId, now) : sellJarSurplus(state, strainId, now);
    if (result) ids = [strainId];
  } else {
    result = joint ? sellAllJointSurplus(state, now) : sellAllJarSurplus(state, now);
    ids = result ? Object.keys(result.byStrain || {}) : [];
  }
  if (!result || (!result.count && !result.coins)) return;
  const point = pointFromEvent(ev, target);
  playSound('coin');
  for (const id of ids) room.onQuickSale(id, joint ? 'joint' : undefined);
  floatText(point.x, point.y - 14, `+${formatNumber(result.coins)} coins`, 'gold', 'coin');
  showToast(`Sold ${formatNumber(result.count)} surplus ${joint ? 'joint' : 'jar'}${result.count === 1 ? '' : 's'} and kept stock for open work.`, { iconName: 'coin', duration: 2600 });
  renderAll(now);
  save();
}

function handleConfirmSell(target) {
  if (!modal || modal.type !== 'confirm-sell') return;
  const data = modal.data || {};
  const kind = target.dataset.kind === 'joint' ? 'joint' : 'bud';
  const strainId = target.dataset.strain || null;
  const point = data.point || { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  closeModal();
  doSell(kind, strainId, point);
}

function handleRollStart(ev, target) {
  const now = Date.now();
  const index = clamp(Math.floor(Number(target && target.dataset ? target.dataset.roller : 0) || 0), 0, ROLLERY_SLOTS - 1);
  const select = document.getElementById('roll-strain');
  if (select && select.value && STRAINS[select.value]) configureRoll(state, { strainId: select.value }, index);
  const result = startRoll(state, now, index);
  if (!result.ok) {
    playSound('error');
    if (result.reason === 'worker') showToast('Hire a Joint Roller in Upgrades to start rolling.', { tone: 'warn', iconName: 'joint' });
    else if (result.reason === 'active') showToast(`Roller ${index + 1} is already rolling.`, { tone: 'warn', iconName: 'joint' });
    else showToast('No buds in stock for that strain. Harvest a plant first.', { tone: 'warn', iconName: 'jar' });
    renderAll(now);
    if (modal && modal.type === 'roller') renderModal();
    return;
  }
  playSound('upgrade');
  const strain = STRAINS[result.strainId];
  const lead = result.mode === 'count'
    ? `Roller ${index + 1} starts on ${result.count} ${escapeHTML(strain.short)} joint${result.count === 1 ? '' : 's'}.`
    : `Roller ${index + 1} starts on ${escapeHTML(strain.short)} joints and keeps going while jars last.`;
  showToast(lead, { iconName: 'joint', duration: 3200 });
  renderAll(now);
  if (modal && modal.type === 'roller') renderModal();
  save();
}

function handleRollStop(target) {
  const index = clamp(Math.floor(Number(target && target.dataset ? target.dataset.roller : 0) || 0), 0, ROLLERY_SLOTS - 1);
  stopRoll(state, index);
  playSound('pop');
  renderAll();
  if (modal && modal.type === 'roller') renderModal();
  save();
}

function handleRollChoice(patch, index = 0) {
  const result = configureRoll(state, patch, index);
  if (!result.ok) {
    playSound('error');
    return;
  }
  playSound('select');
  renderSide();
  if (modal && modal.type === 'roller') renderModal();
  save();
}

function handlePackOnline(orderId, ev, target) {
  const now = Date.now();
  const result = packOnlineOrder(state, orderId, now);
  if (!result.ok) {
    playSound('error');
    if (result.reason === 'stock') {
      if (result.kind === 'joint') showToast('Those joints are not rolled yet. Start a batch at the rolling table.', { tone: 'warn', iconName: 'joint' });
      else showToast('That online order needs a few more buds first.', { tone: 'warn', iconName: 'jar' });
    } else if (result.reason === 'full') {
      showToast('The parcel crate is full. The rider will be back for more soon.', { tone: 'warn', iconName: 'bike' });
    } else if (result.reason === 'worker') {
      showToast('Hire a Delivery Rider in Upgrades to send parcels.', { tone: 'warn', iconName: 'bike' });
    } else if (result.reason === 'packing') {
      showToast('Your cashier is already carrying this order to the rack.', { tone: 'warn', iconName: 'bell' });
    }
    renderAll(now);
    return;
  }
  const order = result.order;
  const strain = STRAINS[order.strainId] || STRAINS.lemon;
  const point = pointFromEvent(ev, target);
  playSound('order');
  floatText(point.x, point.y - 14, 'Parcel packed', 'soft', 'bike');
  burstLeaves(point.x, point.y, strain.colors);
  showToast(`Parcel packed for ${escapeHTML(order.customer.name)}. <strong>+${formatNumber(order.reward)} coins</strong> when it arrives.`, { iconName: 'bike', duration: 2600 });
  renderAll(now);
  save();
}

function handleBuyUpgrade(key, ev, target) {
  if (!UPGRADES[key]) return;
  const now = Date.now();
  const point = pointFromEvent(ev, target);
  const result = buyUpgrade(state, key, now);
  if (!result.ok) {
    if (result.reason === 'coins') {
      playSound('error');
      showToast(`You need ${formatNumber(result.short)} more coin${result.short === 1 ? '' : 's'} for ${escapeHTML(UPGRADES[key].name)}.`, { tone: 'warn', iconName: 'coin' });
    } else if (result.reason === 'level') {
      playSound('error');
      showToast(`${escapeHTML(UPGRADES[key].name)} unlocks at level ${result.reqLevel}.`, { tone: 'warn', iconName: 'lock' });
    } else if (result.reason === 'requires') {
      playSound('error');
      const need = UPGRADES[result.requires];
      showToast(`${escapeHTML(UPGRADES[key].name)} needs ${escapeHTML(need ? need.name : 'another upgrade')} first.`, { tone: 'warn', iconName: 'lock' });
    }
    return;
  }

  playSound('upgrade');
  if (key === 'jukebox') syncMusic();
  const single = UPGRADES[key].max === 1;
  floatText(point.x, point.y - 14, single ? escapeHTML(UPGRADES[key].name) : `${escapeHTML(UPGRADES[key].name)} · Lv ${result.level}`, 'soft', single ? UPGRADES[key].icon : null);
  if (key === 'pots') {
    const full = result.potCount >= POT_COUNT;
    showToast(full ? 'A new cozy pot joined the bench. The greenhouse is full!' : `A new cozy pot joined the bench! ${result.potCount} pots are growing now.`, { tone: 'gold', iconName: 'pot' });
  } else if (key === 'grower') {
    if (result.level === 1) {
      showToast('Your Greenhouse Grower is on the job. Ripe plants get trimmed for you.', { tone: 'level', iconName: 'shears', duration: 4600 });
      celebrate(14);
    } else {
      showToast(`Your grower is quicker now. Ripe plants are trimmed after ${GROWER_TRIM_SECONDS[result.level]} seconds.`, { iconName: 'shears' });
      celebrate(8);
    }
  } else if (key === 'cashier') {
    if (result.level === 1) {
      showToast('Your Counter Cashier is ready. Ready orders get packed at the counter.', { tone: 'level', iconName: 'bell', duration: 4600 });
      celebrate(14);
    } else {
      showToast(`Your cashier is quicker now. Ready orders are packed in ${CASHIER_DELAY_SECONDS[result.level]} seconds.`, { iconName: 'bell' });
      celebrate(8);
    }
  } else if (key === 'onlinePacking') {
    showToast(UPGRADES[key].welcome, { tone: 'level', iconName: 'parcel', duration: 4800 });
    celebrate(14);
  } else if (key === 'rollery') {
    showToast(UPGRADES[key].welcome, { tone: 'level', iconName: 'joint', duration: 4800 });
    celebrate(18);
  } else if (key === 'roller') {
    if (result.level === 1) {
      showToast('Your first Joint Roller is at a rolling table in the rolling room! Open it in the Shop tab to start a job.', { tone: 'level', iconName: 'joint', duration: 4800 });
      celebrate(14);
    } else {
      showToast(`Roller ${result.level} joined the crew! Joints now take ${ROLLER_SECONDS[result.level]} seconds each.`, { iconName: 'joint' });
      celebrate(10);
    }
  } else if (key === 'jarRunner') {
    if (result.level === 1) {
      showToast('Your Jar Runner is ready. Rollers stay at their tables while the runner fetches jars and keeps every tray stocked.', { tone: 'level', iconName: 'jar', duration: 4600 });
      celebrate(14);
    } else {
      showToast(`Jar Runner upgraded. Now fetches ${RUNNER_CARRY[result.level]} jar${RUNNER_CARRY[result.level] === 1 ? '' : 's'} a trip and runs faster.`, { iconName: 'jar' });
      celebrate(8);
    }
  } else if (key === 'rollDecor') {
    showToast(`Rolling Room Decor: ${ROLL_DECOR_EFFECTS[result.level]}.`, { tone: 'gold', iconName: 'lantern', duration: 4200 });
    celebrate(8);
  } else if (key === 'rollPet') {
    if (result.level === 1) {
      showToast(UPGRADES[key].welcome, { tone: 'level', iconName: 'pets', duration: 4600 });
      celebrate(14);
    } else {
      showToast(`Puff is happier now. The rolling crew works +${Math.round((ROLL_PET_SPEED[result.level] - 1) * 100)}% faster.`, { iconName: 'pets' });
      celebrate(8);
    }
  } else if (key === 'kitchenDecor') {
    showToast(`Kitchen Garden Decor: ${KITCHEN_DECOR_EFFECTS[result.level]}.`, { tone: 'gold', iconName: 'bloom', duration: 4200 });
    celebrate(8);
  } else if (key === 'kitchenPet') {
    if (result.level === 1) {
      showToast(UPGRADES[key].welcome, { tone: 'level', iconName: 'cat', duration: 4600 });
      celebrate(14);
    } else {
      showToast(`Muffin is purring louder. The kitchen crew works +${Math.round((KITCHEN_PET_SPEED[result.level] - 1) * 100)}% faster.`, { iconName: 'cat' });
      celebrate(8);
    }
  } else if (key === 'keeper') {
    if (result.level === 1) {
      showToast(`Your Tea Keeper has the kettle on. Every cup earns +${TEA_TIPS[1]} coins from a visitor.`, { tone: 'level', iconName: 'teacup', duration: 4600 });
      celebrate(14);
    } else {
      showToast(`Your tea keeper is quicker now. A fresh cup every ${TEA_SECONDS[result.level]} seconds for +${TEA_TIPS[result.level]} coins.`, { iconName: 'teacup' });
      celebrate(8);
    }
  } else if (key === 'rider') {
    if (result.level === 1) {
      showToast('Your Delivery Rider is ready. Pack online orders in the Shop tab and he will bike them out.', { tone: 'level', iconName: 'bike', duration: 4600 });
      celebrate(14);
    } else if (result.level >= 4) {
      showToast(`Rider upgraded! Now carries ${RIDER_CAPACITY[result.level]} parcels, finishes a round trip in ${RIDER_TRIP_SECONDS[result.level]} seconds, and auto-packs ready online orders.`, { tone: 'level', iconName: 'bike', duration: 4800 });
      celebrate(18);
    } else {
      showToast(`Rider upgraded. Now carries ${RIDER_CAPACITY[result.level]} parcel${RIDER_CAPACITY[result.level] === 1 ? '' : 's'} and the round trip takes ${RIDER_TRIP_SECONDS[result.level]} seconds.`, { iconName: 'bike' });
      celebrate(8);
    }
  } else if (key === 'kitchen') {
    showToast(UPGRADES[key].welcome, { tone: 'level', iconName: 'kitchen', duration: 4800 });
    celebrate(18);
  } else if (key === 'chef') {
    if (result.level === 1) {
      showToast('Your Head Chef is in the garden kitchen! Food orders will start coming in.', { tone: 'level', iconName: 'chef', duration: 4600 });
      celebrate(14);
    } else {
      showToast(`Your chef is quicker now. Station time is ${Math.round(CHEF_COOK_MULT[result.level] * 100)}% and the walk between stations is faster.`, { iconName: 'chef' });
      celebrate(8);
    }
  } else if (key === 'sousChef') {
    if (result.level === 1) {
      showToast('Your Assistant Chef is ready. They fetch jars from the shop shelf and help with prep and packing.', { tone: 'level', iconName: 'sous', duration: 4800 });
      celebrate(14);
    } else {
      showToast('Your assistant chef is quicker now. Jar runs, prep and packing all go faster.', { iconName: 'sous' });
      celebrate(8);
    }
  } else if (key === 'foodRider') {
    if (result.level === 1) {
      showToast('Your Kitchen Courier is ready. Boxed treats head out as soon as they are packed.', { tone: 'level', iconName: 'courier', duration: 4600 });
      celebrate(14);
    } else {
      showToast(`Courier upgraded. Now carries ${FOOD_RIDER_CAPACITY[result.level]} box${FOOD_RIDER_CAPACITY[result.level] === 1 ? '' : 'es'} and the round trip takes ${FOOD_RIDER_TRIP_SECONDS[result.level]} seconds.`, { iconName: 'courier' });
      celebrate(8);
    }
  } else if (key === 'headshop' || key === 'headDrinks' || key === 'headGlass') {
    showToast(UPGRADES[key].welcome, { tone: 'level', iconName: UPGRADES[key].icon, duration: 4800 });
    celebrate(18);
  } else if (key === 'hsCashier') {
    if (result.level === 1) {
      showToast('Your Head Shop Cashier is at the counter. Hire a Head Shop Stocker too, and guests will start walking in.', { tone: 'level', iconName: 'register', duration: 4800 });
      celebrate(14);
    } else {
      showToast(`Shop cashier upgraded. ${UPGRADES.hsCashier.effect(result.level)}.`, { iconName: 'register' });
      celebrate(8);
    }
  } else if (key === 'hsStocker') {
    if (result.level === 1) {
      showToast('Your Head Shop Stocker is on the job. Trucks unload to the back room, and empty shelves get filled again.', { tone: 'level', iconName: 'box', duration: 4800 });
      celebrate(14);
    } else {
      showToast(`Stocker upgraded. ${UPGRADES.hsStocker.effect(result.level)}.`, { iconName: 'box' });
      celebrate(8);
    }
  } else if (key === 'headPet') {
    if (result.level === 1) {
      showToast(UPGRADES[key].welcome, { tone: 'level', iconName: 'hamster', duration: 4600 });
      celebrate(14);
    } else {
      showToast(`Nibbles is in a great mood. The head shop crew works +${Math.round((HEAD_PET_SPEED[result.level] - 1) * 100)}% faster.`, { iconName: 'hamster' });
      celebrate(8);
    }
  } else if (key === 'headMascot') {
    if (result.level === 1) {
      showToast(UPGRADES[key].welcome, { tone: 'level', iconName: 'mascot', duration: 4800 });
      celebrate(14);
    } else {
      showToast(`The mascot is dancing harder! Head shop sales now earn +${Math.round(HEAD_MASCOT_BONUS[result.level] * 100)}% coins.`, { tone: 'gold', iconName: 'mascot' });
      celebrate(8);
    }
  } else if (key === 'lounge') {
    showToast(UPGRADES[key].welcome, { tone: 'level', iconName: 'lantern', duration: 5000 });
    celebrate(18);
  } else if (key === 'loungeDecor') {
    showToast(`Lounge Decor: ${LOUNGE_DECOR_EFFECTS[result.level]}.`, { tone: 'gold', iconName: 'lantern', duration: 4200 });
    celebrate(10);
  } else if (key === 'loungeTreats') {
    showToast(`Lounge Treats: ${UPGRADES[key].effect(result.level)}.`, { tone: 'gold', iconName: 'fish', duration: 4200 });
    celebrate(8);
  } else if (key === 'loungePet') {
    if (result.level === 1) showToast(UPGRADES[key].welcome, { tone: 'level', iconName: 'pets', duration: 4800 });
    else showToast(`Bongo upgraded! ${UPGRADES[key].effect(result.level)}.`, { tone: 'gold', iconName: 'pets', duration: 4200 });
    celebrate(result.level === 1 ? 14 : 8);
  } else if (PET_UPGRADES.includes(key)) {
    showToast(UPGRADES[key].welcome, { tone: 'level', iconName: UPGRADES[key].icon, duration: 4600 });
    celebrate(14);
  } else if (DECOR_UPGRADES.includes(key)) {
    showToast(UPGRADES[key].welcome, { tone: 'gold', iconName: UPGRADES[key].icon, duration: 4200 });
    celebrate(10);
  } else {
    showToast(`${escapeHTML(UPGRADES[key].name)} is now level ${result.level}.`, { iconName: UPGRADES[key].icon });
  }
  let guideId = null;
  if (result.level === 1) {
    if (key === 'rollery') guideId = 'rollery';
    else if (key === 'kitchen') guideId = 'kitchen';
    else if (key === 'rider' || key === 'onlinePacking') guideId = 'online';
    else if (key === 'headshop') guideId = 'headshop';
    else if (key === 'lounge') guideId = 'lounge';
  }
  renderAll(now);
  save();
  if (modal && modal.type === 'upgrade') modalRerender(`[data-action="buy-upgrade"][data-upgrade="${key}"]`);
  if (guideId) queueGuide(guideId, 300);
}

function handleSelectStrain(id) {
  const result = selectStrain(state, id);
  if (!result.ok) return;
  playSound('select');
  if (result.open === 0) {
    showToast(`Every pot is kept, so ${escapeHTML(result.strain.name)} was not sown. Unkeep a pot to use Sow all.`, { iconName: 'lock', duration: 3400 });
  } else {
    const target = result.kept > 0 ? 'every pot that is not kept' : 'every pot';
    const keptNote = result.kept > 0 ? ` (${result.kept} kept pot${result.kept === 1 ? '' : 's'} stayed as ${result.kept === 1 ? 'it was' : 'they were'}.)` : '';
    showToast(`${escapeHTML(result.strain.name)} is now next for ${target}.${keptNote} Plants finish their current batch first.`, { iconName: 'sprout', duration: 3400 });
  }
  renderAll();
  save();
}

function handlePotStrain(idx, id) {
  const result = setPotStrain(state, idx, id);
  if (!result.ok) {
    playSound('error');
    renderAll();
    return;
  }
  const plot = state.plots[idx];
  const current = STRAINS[plot.strainId] || STRAINS.lemon;
  if (result.changed) {
    playSound('select');
    const ripe = isPlotRipe(state, plot, Date.now());
    const finishes = current.id !== result.strain.id
      ? (ripe ? ' Harvest the ripe plant to sow it.' : ' The current plant finishes first.')
      : '';
    showToast(`${escapeHTML(result.strain.name)} is next in pot ${idx + 1}.${finishes}`, { iconName: 'sprout', duration: 2800 });
  } else {
    playSound('pop');
  }
  renderAll();
  save();
}

function handleUnlockStrain(id, ev, target) {
  const strain = STRAINS[id];
  if (!strain) return;
  const point = pointFromEvent(ev, target);
  const result = unlockStrain(state, id);
  if (!result.ok) {
    playSound('error');
    if (result.reason === 'coins') {
      showToast(`You need ${formatNumber(result.short)} more coin${result.short === 1 ? '' : 's'} to unlock ${escapeHTML(strain.name)}.`, { tone: 'warn', iconName: 'coin' });
    } else if (result.reason === 'level') {
      showToast(`${escapeHTML(strain.name)} unlocks at level ${result.reqLevel}.`, { tone: 'warn', iconName: 'lock' });
    }
    return;
  }
  playSound('upgrade');
  celebrate(22);
  floatText(point.x, point.y - 14, 'New strain!', 'gold', 'sprout');
  if (result.open === 0) {
    showToast(`<strong>${escapeHTML(result.strain.name)}</strong> unlocked! Every pot is kept, so no pot changed. It is ready in the seed box.`, { tone: 'level', iconName: 'lock', duration: 4400 });
  } else {
    const potTarget = result.kept > 0 ? 'every pot that is not kept' : 'every pot';
    showToast(`<strong>${escapeHTML(result.strain.name)}</strong> unlocked and sown in ${potTarget} next!`, { tone: 'level', iconName: 'star', duration: 4400 });
  }
  renderAll();
  save();
  if (STRAIN_ORDER.filter((id) => state.unlocked[id]).length >= 2) queueGuide('keep', 420);
}

function rewardText(result) {
  const parts = [];
  if (result.coins) parts.push(`+${formatNumber(result.coins)} coin${result.coins === 1 ? '' : 's'}`);
  if (result.xp) parts.push(`+${formatNumber(result.xp)} XP`);
  return parts.join(' and ');
}

function handleJournalClaim(kind, id, ev, target) {
  const now = Date.now();
  const point = pointFromEvent(ev, target);
  const result = kind === 'daily'
    ? claimDailyGoal(state, id, now)
    : kind === 'bonus'
      ? claimDailyBonus(state, now)
      : kind === 'mastery'
        ? claimMastery(state, id)
        : claimMilestone(state, id, now);
  if (!result.ok) {
    playSound('error');
    renderAll(now);
    return;
  }
  const reward = rewardText(result);
  const lead = kind === 'daily'
    ? 'Daily goal claimed!'
    : kind === 'bonus'
      ? 'Daily bonus claimed!'
      : kind === 'mastery'
        ? `Strain mastery reached: ${escapeHTML(result.title)}!`
        : `Milestone reached: ${escapeHTML(result.title)}!`;
  playSound('order');
  floatText(point.x, point.y - 14, reward, 'gold', 'coin');
  showToast(`${lead} <strong>${escapeHTML(reward)}</strong>${kind === 'mastery' && result.topTier ? ' Top tier! Its plants now wear a gold crown.' : ''}`, { tone: 'gold', iconName: kind === 'milestone' ? 'book' : 'star', duration: 3600 });
  if (result.levelsGained > 0) announceLevels(result.levelBefore, result.levelAfter);
  else celebrate(kind === 'milestone' ? 18 : kind === 'mastery' ? 14 : 10);
  renderAll(now);
  save();
  refreshWorkerScenes();
}

function handleToggleSound(target) {
  state.sound = !state.sound;
  if (state.sound) {
    ensureAudio();
    playSound('select');
  }
  const label = state.sound ? 'Mute sound' : 'Turn sound on';
  if (target) {
    target.innerHTML = icon(state.sound ? 'soundOn' : 'soundOff');
    target.setAttribute('aria-label', label);
    target.title = label;
    target.setAttribute('aria-pressed', String(state.sound));
  } else {
    renderHeader(lastHeader);
  }
  if (modal && modal.type === 'audio') renderModal();
  syncMusic();
  save();
}

function handleAudioToggle(key) {
  if (key === 'sfx') { handleToggleSound(null); return; }
  if (key !== 'pets' && key !== 'music') return;
  state.audio[key] = !state.audio[key];
  if (state.audio[key]) {
    ensureAudio();
    if (key === 'pets') playPetSound('cat');
    else playSound('select');
  }
  syncMusic();
  if (modal && modal.type === 'audio') renderModal();
  save();
}

function handleAudioTrack(trackId) {
  if (!MUSIC_TRACK_IDS.includes(trackId)) return;
  state.audio.track = trackId;
  ensureAudio();
  playSound('select');
  syncMusic();
  if (modal && modal.type === 'audio') renderModal();
  save();
}

function handleCustomizeTab(tab) {
  if (tab !== 'ui' && tab !== 'workers' && tab !== 'pets') return;
  customizeTab = tab;
  if (!modal || modal.type !== 'customize') return;
  modal.data = { ...(modal.data || {}), tab, worker: customizeWorker, pet: customizePet };
  playSound('select');
  customizeRerender(`[data-action="customize-tab"][data-tab="${tab}"]`, 0);
}

function handlePickWorker(workerId) {
  if (!WORKER_CUSTOMIZATION.some((w) => w.id === workerId)) return;
  customizeWorker = workerId;
  if (!modal || modal.type !== 'customize') return;
  modal.data = { ...(modal.data || {}), tab: 'workers', worker: workerId, pet: customizePet };
  playSound('select');
  customizeRerender(`[data-action="pick-worker"][data-worker="${workerId}"]`);
}

function handlePickPet(petId) {
  if (!PET_CUSTOMIZATION.some((p) => p.id === petId)) return;
  customizePet = petId;
  if (!modal || modal.type !== 'customize') return;
  modal.data = { ...(modal.data || {}), tab: 'pets', pet: petId, worker: customizeWorker };
  playSound('select');
  customizeRerender(`[data-action="pick-pet"][data-pet="${petId}"]`);
}

function handleSetPetLook(petId, field, value) {
  if (!state || !PET_LOOK_IDS.includes(petId)) return;
  if (!state.petLooks) state.petLooks = {};
  if (!state.petLooks[petId]) state.petLooks[petId] = { coat: 'default', accessory: 'none' };
  const allowed = field === 'coat' ? PET_COAT_IDS[petId] : field === 'accessory' ? PET_ACCESSORY_IDS : null;
  if (!allowed || !allowed.includes(value)) return;
  state.petLooks[petId][field] = value;
  playSound('select');
  refreshWorkerScenes();
  save();
  if (modal && modal.type === 'customize') customizeRerender(`[data-action="set-pet-look"][data-pet="${petId}"][data-field="${field}"][data-value="${value}"]`);
}

function handleResetPet(petId) {
  if (!state || !PET_LOOK_IDS.includes(petId)) return;
  if (!state.petLooks) state.petLooks = {};
  state.petLooks[petId] = { coat: 'default', accessory: 'none' };
  playSound('select');
  refreshWorkerScenes();
  save();
  if (modal && modal.type === 'customize') customizeRerender(`[data-action="set-pet-look"][data-pet="${petId}"][data-field="coat"][data-value="default"]`);
}

function handleResetAllPets() {
  if (!state) return;
  state.petLooks = {};
  for (const id of PET_LOOK_IDS) state.petLooks[id] = { coat: 'default', accessory: 'none' };
  playSound('select');
  refreshWorkerScenes();
  save();
  if (modal && modal.type === 'customize') customizeRerender(`[data-action="pick-pet"][data-pet="${customizePet}"]`);
}

function handleSetWorkerLook(workerId, field, value) {
  if (!state || !WORKER_IDS.includes(workerId) || !state.workers || !state.workers[workerId]) return;
  const allowed = field === 'outfit' ? WORKER_OUTFIT_IDS : field === 'hair' ? WORKER_HAIR_IDS : field === 'skin' ? WORKER_SKIN_IDS : field === 'hat' ? WORKER_HAT_IDS : null;
  if (!allowed || !allowed.includes(value)) return;
  state.workers[workerId][field] = value;
  playSound('select');
  refreshWorkerScenes();
  save();
  if (modal && modal.type === 'customize') customizeRerender(`[data-action="set-worker-look"][data-worker="${workerId}"][data-field="${field}"][data-value="${value}"]`);
}

function handleResetWorker(workerId) {
  if (!state || !WORKER_IDS.includes(workerId) || !state.workers) return;
  state.workers[workerId] = defaultWorkerLook();
  playSound('select');
  refreshWorkerScenes();
  save();
  if (modal && modal.type === 'customize') customizeRerender(`[data-action="set-worker-look"][data-worker="${workerId}"][data-field="outfit"][data-value="default"]`);
}

function handleResetAllWorkers() {
  if (!state) return;
  for (const id of WORKER_IDS) state.workers[id] = defaultWorkerLook();
  playSound('select');
  refreshWorkerScenes();
  save();
  if (modal && modal.type === 'customize') customizeRerender(`[data-action="pick-worker"][data-worker="${customizeWorker}"]`);
}

function handleSetUiTheme(theme) {
  if (!state || !UI_THEME_IDS.includes(theme)) return;
  state.ui.theme = theme;
  applyUiPrefs();
  playSound('select');
  save();
  if (modal && modal.type === 'customize') customizeRerender(`[data-action="set-ui-theme"][data-theme="${theme}"]`);
}

function handleSetUiOption(field, value) {
  if (!state || !state.ui) return;
  const allowed = field === 'corners' ? UI_CORNER_IDS : field === 'font' ? UI_FONT_IDS : field === 'accent' ? UI_ACCENT_IDS : field === 'textSize' ? UI_TEXT_IDS : null;
  if (!allowed || !allowed.includes(value)) return;
  state.ui[field] = value;
  applyUiPrefs();
  playSound('select');
  save();
  if (modal && modal.type === 'customize') customizeRerender(`[data-action="set-ui-option"][data-field="${field}"][data-value="${value}"]`);
}

function handleToggleUiGlow() {
  if (!state || !state.ui) return;
  state.ui.glow = state.ui.glow === false;
  applyUiPrefs();
  playSound('select');
  save();
  if (modal && modal.type === 'customize') customizeRerender('[data-action="toggle-ui-glow"]');
}

function handleResetUi() {
  if (!state) return;
  state.ui = { theme: 'meadow', corners: 'round', font: 'cozy', glow: true, accent: 'default', textSize: 'normal' };
  applyUiPrefs();
  playSound('select');
  save();
  if (modal && modal.type === 'customize') customizeRerender('[data-action="set-ui-theme"][data-theme="meadow"]');
}

function handleSetShopName(value) {
  if (!state) return;
  const cleaned = String(value || '').trim().replace(/\s+/g, ' ').slice(0, 24);
  const next = cleaned || 'Moss & Mellow';
  if (!state.shop) state.shop = { name: next, badge: 'auto', headName: 'Head Shop' };
  const input = document.getElementById('shop-name-input');
  if (state.shop.name === next) {
    if (input && input.value !== next) input.value = next;
    return;
  }
  state.shop.name = next;
  applyUiPrefs();
  renderHeader(lastHeader);
  refreshWorkerScenes();
  playSound('select');
  save();
  if (input && document.activeElement !== input) input.value = next;
  showToast(`Shop name set to ${escapeHTML(next)}.`, { iconName: 'sign', duration: 2800 });
}

function handleSetHeadShopName(value) {
  if (!state) return;
  const cleaned = String(value || '').trim().replace(/\s+/g, ' ').slice(0, 24);
  const next = cleaned || 'Head Shop';
  if (!state.shop) state.shop = { name: 'Moss & Mellow', badge: 'auto', headName: next };
  const input = document.getElementById('head-name-input');
  if ((state.shop.headName || 'Head Shop') === next) {
    if (input && input.value !== next) input.value = next;
    return;
  }
  state.shop.headName = next;
  refreshWorkerScenes();
  playSound('select');
  save();
  if (input && document.activeElement !== input) input.value = next;
  showToast(`Head shop name set to ${escapeHTML(next)}.`, { iconName: 'sign', duration: 2800 });
}

function handleSetShopBadge(badge) {
  if (!state || !state.shop) return;
  if (badge !== 'auto') {
    const id = String(badge || '');
    if (!getReputation(state).badges.some((rank) => rank.id === id)) return;
    state.shop.badge = id;
  } else {
    state.shop.badge = 'auto';
  }
  renderHeader(lastHeader);
  playSound('select');
  save();
  if (modal && modal.type === 'customize') customizeRerender(`[data-action="set-shop-badge"][data-badge="${state.shop.badge}"]`);
}

function handleAudioVolume(key, percent) {
  if (!state || (key !== 'sfx' && key !== 'music')) return;
  const value = clamp(Number(percent) / 100, 0, 1);
  if (!Number.isFinite(value)) return;
  state.audio[key + 'Volume'] = value;
  if (key === 'sfx' && state.sound && value > 0) playSound('pop');
  if (key === 'music') syncMusic();
  save();
}

function handleDeliverMarket(ev, target) {
  const now = Date.now();
  const point = pointFromEvent(ev, target);
  const result = deliverMarket(state, now);
  if (!result.ok) {
    playSound('error');
    if (result.reason === 'stock') showToast('This week\'s market order needs more stock first.', { tone: 'warn', iconName: result.kind === 'joint' ? 'joint' : 'jar' });
    else if (result.reason === 'claimed') showToast('This week\'s market order is already sent.', { iconName: 'check' });
    renderAll(now);
    return;
  }
  const strain = STRAINS[result.market.strainId] || STRAINS.lemon;
  playSound('order');
  burstLeaves(point.x, point.y, strain.colors);
  floatText(point.x, point.y - 14, `+${formatNumber(result.coins)} coins · +${formatNumber(result.xp)} XP`, 'gold', 'coin');
  showToast(`Weekly market order sent! <strong>+${formatNumber(result.coins)} coins and +${formatNumber(result.xp)} XP</strong>`, { tone: 'gold', iconName: 'sun', duration: 3800 });
  if (result.levelsGained > 0) announceLevels(result.levelBefore, result.levelAfter);
  else celebrate(16);
  renderAll(now);
  save();
}

function handleNeedGo(target) {
  if (!target) return;
  const now = Date.now();
  const dest = target.dataset.target || 'shop';
  closePotMenu(false);
  if (dest === 'garden') {
    playSound('pop');
    const plotEl = document.querySelector('.plot.is-ripe');
    if (plotEl) {
      plotEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      plotEl.classList.remove('boop');
      void plotEl.offsetWidth;
      plotEl.classList.add('boop');
    }
    return;
  }
  if (dest === 'shop' || dest === 'journal') {
    activeTab = dest;
    playSound('select');
    const anchor = dest === 'shop' ? target.dataset.anchor : null;
    if (dest === 'shop' && (anchor === 'online' || anchor === 'head')) openCorners.add(anchor);
    if (dest === 'journal') journalFold.picked = false;
    renderTabs();
    els.sideBody.scrollTop = 0;
    renderSide(now);
    requestAnimationFrame(() => {
      let node = anchor ? document.getElementById(`need-anchor-${anchor}`) : null;
      if (!node) node = document.querySelector('#side-body .market-card.is-ready') || document.querySelector('#side-body .claim-strip .btn-claim') || document.querySelector('#side-body .journal-goal.is-ready') || document.querySelector('#side-body .journal-goal');
      if (!node) return;
      node.scrollIntoView({ block: 'nearest' });
      node.classList.remove('need-flash');
      void node.offsetWidth;
      node.classList.add('need-flash');
      setTimeout(() => node.classList.remove('need-flash'), 1500);
      const focusTarget = node.querySelector('button:not(:disabled)');
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    });
    return;
  }
  if (dest === 'roller') {
    const index = clamp(Math.floor(Number(target.dataset.roller) || 0), 0, ROLLERY_SLOTS - 1);
    playSound('select');
    openModal('roller', { index });
    return;
  }
  if (dest === 'upgrades') {
    activeTab = 'upgrades';
    if (target.dataset.group && UPGRADE_GROUPS.some((g) => g.id === target.dataset.group)) {
      upgradeGroup = target.dataset.group;
      upgradeGroupPicked = true;
    }
    playSound('select');
    renderTabs();
    els.sideBody.scrollTop = 0;
    renderSide();
    requestAnimationFrame(() => {
      const node = document.querySelector('[data-upgrade-card="foodRider"]') || document.querySelector('#side-body .upgrade-card');
      if (!node) return;
      node.scrollIntoView({ block: 'center' });
      node.classList.remove('need-flash');
      void node.offsetWidth;
      node.classList.add('need-flash');
      setTimeout(() => node.classList.remove('need-flash'), 1500);
    });
  }
}

function handlePhotoRoom(room) {
  if (!modal || modal.type !== 'photo') return;
  modal.data = { ...(modal.data || {}), room: activePhotoRoom(room) };
  playSound('select');
  modalRerender(`[data-action="photo-room"][data-room="${modal.data.room}"]`);
  requestAnimationFrame(drawPhotoPreview);
}

function handleSavePhoto() {
  const room = activePhotoRoom(modal && modal.type === 'photo' && modal.data ? modal.data.room : 'shop');
  const out = buildPostcardCanvas(room);
  const filename = `moss-and-mellow-${room}-${new Date().toISOString().slice(0, 10)}.png`;
  const deliver = (blob) => {
    if (!blob) {
      showToast('The postcard could not be saved. Try another room.', { tone: 'warn', iconName: 'camera' });
      return;
    }
    downloadBlob(blob, filename);
    playSound('coin');
    showToast('Postcard saved as a PNG file.', { iconName: 'camera', duration: 3200 });
  };
  if (typeof out.toBlob === 'function') {
    out.toBlob(deliver, 'image/png');
  } else {
    try {
      const link = document.createElement('a');
      link.href = out.toDataURL('image/png');
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      deliver(new Blob([], { type: 'image/png' }));
    } catch {
      deliver(null);
    }
  }
}

function handleBackupCopy() {
  const text = JSON.stringify(backupEnvelope());
  const fallbackCopy = () => {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand && document.execCommand('copy');
      area.remove();
      if (ok) showToast('Backup text copied. Paste it somewhere safe.', { iconName: 'check', duration: 3200 });
      else showToast('Copy did not work here. Use Download or select the pasted text instead.', { tone: 'warn', iconName: 'download', duration: 3600 });
    } catch {
      showToast('Copy did not work here. Use Download a backup file instead.', { tone: 'warn', iconName: 'download' });
    }
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('Backup text copied. Paste it somewhere safe.', { iconName: 'check', duration: 3200 });
    }).catch(fallbackCopy);
  } else {
    fallbackCopy();
  }
}

function backupSetData(next) {
  if (!modal || modal.type !== 'backup') return;
  modal.data = { ...(modal.data || {}), ...next };
}

function handleBackupCheckPaste() {
  const area = document.getElementById('backup-text');
  const text = area ? area.value : '';
  const result = parseBackupText(text);
  if (result.error) {
    backupSetData({ pending: null, error: result.error, pasteText: text });
    modalRerender('#backup-text');
    playSound('error');
    return;
  }
  backupSetData({ pending: result.pending, error: '', pasteText: text });
  playSound('select');
  modalRerender('[data-action="backup-confirm-restore"]');
}

async function handleBackupFile(input) {
  const file = input && input.files ? input.files[0] : null;
  if (!file) return;
  if (file.size > 2000000) {
    backupSetData({ pending: null, error: 'That backup file is too large to read.' });
    modalRerender();
    return;
  }
  let text = '';
  try { text = await file.text(); } catch {
    backupSetData({ pending: null, error: 'That file could not be read. Try another copy.' });
    modalRerender();
    return;
  }
  if (!modal || modal.type !== 'backup') return;
  const result = parseBackupText(text);
  if (result.error) {
    backupSetData({ pending: null, error: result.error });
    modalRerender();
    playSound('error');
    return;
  }
  backupSetData({ pending: result.pending, error: '' });
  playSound('select');
  modalRerender('[data-action="backup-confirm-restore"]');
}

function refreshRankTracking(announce = false) {
  if (!state) return false;
  const rep = getReputation(state);
  const changed = lastRepRankIndex >= 0 && rep.rankIndex > lastRepRankIndex;
  if (announce && changed) {
    showToast(`New shop rank: ${escapeHTML(rep.rank.name)}! A new badge is ready in Look and style.`, { tone: 'level', iconName: rep.rank.badge, duration: 5200 });
    playSound('level');
    celebrate(22);
  }
  lastRepRankIndex = rep.rankIndex;
  return changed;
}

function adoptSaveState(nextState, sourceLabel = 'backup') {
  const now = Date.now();
  state = nextState;
  if (titleOpen) {
    hideTitleOverlay();
    titleBackState = null;
    titleOffline = null;
  }
  state.lastSeen = now;
  ensureJournal(state, now);
  ensureMarket(state, now);
  lastHeader = { coins: state.coins, buds: totalBuds(state) };
  lastRipeKey = '';
  recentHarvests = new Set();
  cashierTimers.clear();
  lastArrivalsKey = '';
  upgradeGroup = 'crew';
  upgradeGroupPicked = false;
  activeTab = 'shop';
  refreshRankTracking(false);
  lastMarketWeek = weekKey(now);
  initKnownOrders();
  applyUiPrefs();
  room.onReset();
  kitchen.onReset();
  rollery.onReset();
  headshop.onReset();
  lounge.onReset();
  refreshWorkerScenes();
  syncMusic();
  modal = null;
  renderModal();
  document.body.classList.remove('modal-open');
  setBackgroundInert(false);
  lastFocus = null;
  els.sideBody.scrollTop = 0;
  renderAll(now);
  updateLive(now);
  save();
  showToast(sourceLabel === 'cloud' ? 'Cloud save loaded. Welcome back!' : 'Backup restored. Welcome back!', { tone: 'level', iconName: 'check', duration: 3600 });
  celebrate(14);
}

function handleOpenBackup() {
  playSound('select');
  openModal('backup', { pending: null, error: '' });
}

function handleOpenSync() {
  playSound('select');
  openModal('sync', { codeInput: syncCode || '', pending: null, busy: '', error: '', notice: '' });
}

function syncModalSetData(next, focusSelector = null) {
  if (!modal || modal.type !== 'sync') return;
  modal.data = { ...(modal.data || {}), ...next };
  modalRerender(focusSelector);
}

async function handleSyncSave() {
  if (!modal || modal.type !== 'sync') return;
  const data = modal.data || {};
  const input = document.getElementById('sync-code');
  const raw = input ? input.value : (data.codeInput || '');
  const normalized = formatSyncCodeInput(raw);
  const chars = normalized.replace(/-/g, '');
  if (raw.trim() && chars.length !== 16) {
    playSound('error');
    syncModalSetData({ codeInput: raw, pending: null, error: 'A sync code has 16 letters and numbers, like ABCD-EFGH-JKLM-NPQR.', notice: '' }, '#sync-code');
    return;
  }
  syncModalSetData({ codeInput: normalized, pending: null, busy: 'save', error: '', notice: '' });
  const res = await syncRequest('POST', normalized || null, realStateForSave());
  if (!modal || modal.type !== 'sync') return;
  if (!res.ok) {
    playSound('error');
    syncModalSetData({ busy: '', codeInput: raw, error: syncErrorMessage(res.status, res.payload && res.payload.reason, 'save') }, '#sync-code');
    return;
  }
  const code = formatSyncCodeInput(res.payload.code || '') || normalized;
  syncCode = code;
  persistSyncCode();
  playSound('order');
  syncModalSetData({
    busy: '', codeInput: code, pending: null, error: '',
    notice: res.payload.created ? `Saved to the cloud. Your new sync code is ${code}. Keep it safe.` : `Cloud save updated for ${code}.`,
  }, '#sync-code');
}

async function handleSyncLoad() {
  if (!modal || modal.type !== 'sync') return;
  const data = modal.data || {};
  const input = document.getElementById('sync-code');
  const raw = input ? input.value : (data.codeInput || '');
  const normalized = formatSyncCodeInput(raw);
  if (!normalized || normalized.replace(/-/g, '').length !== 16) {
    playSound('error');
    syncModalSetData({ codeInput: raw, pending: null, error: raw.trim() ? 'A sync code has 16 letters and numbers, like ABCD-EFGH-JKLM-NPQR.' : 'Enter a sync code first, or leave the box empty and save to make a new one.', notice: '' }, '#sync-code');
    return;
  }
  syncModalSetData({ codeInput: normalized, pending: null, busy: 'load', error: '', notice: '' });
  const res = await syncRequest('GET', normalized);
  if (!modal || modal.type !== 'sync') return;
  if (!res.ok) {
    playSound('error');
    syncModalSetData({ busy: '', codeInput: normalized, error: syncErrorMessage(res.status, res.payload && res.payload.reason, 'load') }, '#sync-code');
    return;
  }
  const save = res.payload.save;
  if (!save || typeof save !== 'object' || Array.isArray(save) || !Array.isArray(save.plots) || !save.upgrades || typeof save.upgrades !== 'object') {
    playSound('error');
    syncModalSetData({ busy: '', codeInput: normalized, error: 'That cloud save could not be read. Save again from the other browser and try once more.' }, '#sync-code');
    return;
  }
  let hydrated;
  try { hydrated = hydrateState(save, Date.now()); } catch {
    playSound('error');
    syncModalSetData({ busy: '', codeInput: normalized, error: 'That cloud save could not be read. Save again from the other browser and try once more.' }, '#sync-code');
    return;
  }
  const code = formatSyncCodeInput(res.payload.code || normalized) || normalized;
  const preview = previewFromState(hydrated, { source: `Cloud save · code ${code}` });
  playSound('select');
  syncModalSetData({ busy: '', codeInput: code, pending: { code, save: hydrated, preview }, error: '', notice: '' }, '[data-action="sync-confirm-load"]');
}

function handleSyncConfirmLoad() {
  if (!modal || modal.type !== 'sync' || !modal.data || !modal.data.pending) return;
  const pending = modal.data.pending;
  syncCode = pending.code;
  persistSyncCode();
  adoptSaveState(pending.save, 'cloud');
}

function confirmReset() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be blocked; the in-memory reset still works.
  }
  syncCode = '';
  persistSyncCode();
  const now = Date.now();
  state = createInitialState(now);
  if (titleOpen) {
    hideTitleOverlay();
    titleBackState = null;
    titleOffline = null;
  }
  state.lastSeen = now;
  ensureJournal(state, now);
  ensureMarket(state, now);
  refreshRankTracking(false);
  lastMarketWeek = weekKey(now);
  initKnownOrders();
  applyUiPrefs();
  customizeTab = 'ui';
  customizeWorker = 'grower';
  customizePet = 'sloth';
  lastHeader = { coins: state.coins, buds: totalBuds(state) };
  recentHarvests = new Set();
  cashierTimers.clear();
  lastArrivalsKey = '';
  upgradeGroup = 'crew';
  upgradeGroupPicked = false;
  room.onReset();
  kitchen.onReset();
  rollery.onReset();
  headshop.onReset();
  lounge.onReset();
  refreshWorkerScenes();
  syncMusic();
  lastRipeKey = '';
  activeTab = 'shop';
  modal = null;
  renderModal();
  document.body.classList.remove('modal-open');
  setBackgroundInert(false);
  lastFocus = null;
  els.sideBody.scrollTop = 0;
  renderAll(now);
  updateLive(now);
  save();
  showToast('A fresh garden is ready. Take your time.', { iconName: 'sprout' });
}

// ---------------------------------------------------------------------------
// Events and game loop
// ---------------------------------------------------------------------------

function onClick(ev) {
  const source = ev.target instanceof Element ? ev.target : null;
  const menuEl = document.getElementById('pot-menu');
  const trigger = source ? source.closest('[data-action="pot-menu"]') : null;
  const insideMenu = Boolean(menuEl && source && menuEl.contains(source));
  const pick = insideMenu && source ? source.closest('[data-pot-pick]') : null;
  if (pick) {
    const idx = Number(pick.dataset.potPick);
    const strainId = pick.dataset.strain;
    closePotMenu(false);
    if (Number.isInteger(idx) && strainId) {
      handlePotStrain(idx, strainId);
      const live = document.querySelector(`[data-action="pot-menu"][data-pot="${idx}"]`);
      if (live) { try { live.focus({ preventScroll: true }); } catch { live.focus(); } }
    }
    return;
  }
  const stylePick = insideMenu && source ? source.closest('[data-pot-style-pick]') : null;
  if (stylePick) {
    const idx = Number(stylePick.dataset.potStylePick);
    const styleId = stylePick.dataset.potStyle;
    if (Number.isInteger(idx) && styleId) {
      const result = setPotStyle(state, idx, styleId);
      if (result.ok) {
        playSound(result.changed ? 'select' : 'pop');
        if (result.changed) showToast(`Pot ${idx + 1} now wears ${escapeHTML(result.style.name)}.`, { iconName: 'pot', duration: 2600 });
        renderAll();
        save();
        refreshWorkerScenes();
        const live = document.querySelector(`[data-action="pot-menu"][data-pot="${idx}"]`);
        if (live) openPotMenu(idx, live, null, `[data-pot-style="${styleId}"]`);
      } else {
        playSound('error');
      }
    }
    return;
  }
  const keepToggle = insideMenu && source ? source.closest('[data-pot-keep]') : null;
  if (keepToggle) {
    const idx = Number(keepToggle.dataset.potKeep);
    if (Number.isInteger(idx)) {
      const result = setPotKeep(state, idx);
      if (result.ok) {
        playSound('select');
        showToast(result.keep ? `Pot ${idx + 1} keeps its strain when you use Sow all.` : `Pot ${idx + 1} follows Sow all again.`, { iconName: result.keep ? 'lock' : 'sprout', duration: 2800 });
        renderAll();
        save();
        const live = document.querySelector(`[data-action="pot-menu"][data-pot="${idx}"]`);
        if (live) openPotMenu(idx, live, null, '.pot-menu-keep');
      }
    }
    return;
  }
  if (menuEl && !insideMenu && !trigger) closePotMenu(false);
  const target = source ? source.closest('[data-action]') : null;
  if (!target) return;
  const action = target.dataset.action;

  if (action === 'title-continue') {
    if (!titleOpen || !titleHasSave) return;
    unlockAudio();
    closeTitleScreen();
    return;
  }
  if (action === 'title-new') {
    if (!titleOpen) return;
    unlockAudio();
    if (titleHasSave) openModal('reset', { newGame: true });
    else confirmReset();
    return;
  }
  if (action === 'title-settings') {
    if (!titleOpen) return;
    unlockAudio();
    openModal('audio');
    return;
  }
  if (action === 'title-help') {
    if (!titleOpen) return;
    unlockAudio();
    openModal('help');
    return;
  }
  if (action === 'pot-menu') {
    handlePotMenu(Number(target.dataset.pot), target);
    return;
  }
  if (action === 'backdrop') {
    if (ev.target === target) closeModal();
    return;
  }
  if (action === 'close-modal') {
    closeModal();
    return;
  }
  if (action === 'confirm-sell') {
    handleConfirmSell(target);
    return;
  }
  if (action === 'deliver-market') {
    handleDeliverMarket(ev, target);
    return;
  }
  if (action === 'need-go') {
    handleNeedGo(target);
    return;
  }
  if (action === 'open-backup') {
    handleOpenBackup();
    return;
  }
  if (action === 'open-sync') {
    handleOpenSync();
    return;
  }
  if (action === 'backup-download') {
    const blob = new Blob([JSON.stringify(backupEnvelope(), null, 2)], { type: 'application/json' });
    downloadBlob(blob, backupFilename());
    playSound('select');
    showToast('Backup file downloaded. Keep it somewhere safe.', { iconName: 'download', duration: 3200 });
    return;
  }
  if (action === 'backup-copy') {
    handleBackupCopy();
    return;
  }
  if (action === 'backup-check-paste') {
    handleBackupCheckPaste();
    return;
  }
  if (action === 'backup-cancel-pending') {
    backupSetData({ pending: null, error: '' });
    playSound('select');
    modalRerender('[data-action="backup-download"]');
    return;
  }
  if (action === 'backup-confirm-restore') {
    if (modal && modal.type === 'backup' && modal.data && modal.data.pending) adoptSaveState(modal.data.pending.save, 'backup');
    return;
  }
  if (action === 'sync-save') {
    handleSyncSave();
    return;
  }
  if (action === 'sync-load') {
    handleSyncLoad();
    return;
  }
  if (action === 'sync-cancel-load') {
    syncModalSetData({ pending: null, error: '', codeInput: syncCode || '' }, '#sync-code');
    return;
  }
  if (action === 'sync-confirm-load') {
    handleSyncConfirmLoad();
    return;
  }
  if (action === 'photo') {
    unlockAudio();
    playSound('select');
    openModal('photo', { room: 'shop' });
    return;
  }
  if (action === 'photo-room') {
    handlePhotoRoom(target.dataset.room);
    return;
  }
  if (action === 'save-photo') {
    handleSavePhoto();
    return;
  }
  if (action === 'confirm-reset') {
    confirmReset();
    return;
  }
  if (action === 'help') {
    openModal('help');
    return;
  }
  if (action === 'open-guide') {
    const guideId = target.dataset.guide;
    if (SYSTEM_GUIDES[guideId]) openModal('system-guide', { id: guideId });
    return;
  }
  if (action === 'reset') {
    openModal('reset');
    return;
  }
  if (action === 'sound') {
    unlockAudio();
    handleToggleSound(target);
    return;
  }
  if (action === 'audio') {
    unlockAudio();
    openModal('audio');
    return;
  }
  if (action === 'customize') {
    unlockAudio();
    playSound('select');
    openCustomizeModal(target.dataset.tab || null);
    return;
  }
  if (action === 'customize-tab') {
    handleCustomizeTab(target.dataset.tab);
    return;
  }
  if (action === 'pick-worker') {
    handlePickWorker(target.dataset.worker);
    return;
  }
  if (action === 'set-worker-look') {
    handleSetWorkerLook(target.dataset.worker, target.dataset.field, target.dataset.value);
    return;
  }
  if (action === 'reset-worker') {
    handleResetWorker(target.dataset.worker);
    return;
  }
  if (action === 'reset-all-workers') {
    handleResetAllWorkers();
    return;
  }
  if (action === 'pick-pet') {
    handlePickPet(target.dataset.pet);
    return;
  }
  if (action === 'set-pet-look') {
    handleSetPetLook(target.dataset.pet, target.dataset.field, target.dataset.value);
    return;
  }
  if (action === 'reset-pet') {
    handleResetPet(target.dataset.pet);
    return;
  }
  if (action === 'reset-all-pets') {
    handleResetAllPets();
    return;
  }
  if (action === 'set-ui-theme') {
    handleSetUiTheme(target.dataset.theme);
    return;
  }
  if (action === 'set-ui-option') {
    handleSetUiOption(target.dataset.field, target.dataset.value);
    return;
  }
  if (action === 'set-shop-badge') {
    handleSetShopBadge(target.dataset.badge);
    return;
  }
  if (action === 'toggle-ui-glow') {
    handleToggleUiGlow();
    return;
  }
  if (action === 'reset-ui') {
    handleResetUi();
    return;
  }
  if (action === 'audio-test') {
    runSoundCheck();
    return;
  }
  if (action === 'audio-toggle') {
    unlockAudio();
    handleAudioToggle(target.dataset.audioKey);
    return;
  }
  if (action === 'audio-track') {
    unlockAudio();
    handleAudioTrack(target.dataset.track);
    return;
  }
  if (action === 'tab') {
    const tab = target.dataset.tab;
    if (!tab || tab === activeTab || !TABS.some((t) => t.id === tab)) return;
    activeTab = tab;
    playSound('select');
    renderTabs();
    els.sideBody.scrollTop = 0;
    renderSide();
    return;
  }
  if (action === 'goto-upgrades') {
    activeTab = 'upgrades';
    playSound('select');
    renderTabs();
    els.sideBody.scrollTop = 0;
    renderSide();
    return;
  }
  if (action === 'plot') {
    const idx = Number(target.dataset.plot);
    if (!Number.isInteger(idx) || idx < 0 || idx >= POT_COUNT) return;
    if (idx >= state.unlockedPots) {
      activeTab = 'upgrades';
      playSound('select');
      renderTabs();
      els.sideBody.scrollTop = 0;
      renderSide();
      showToast('Cozy Pots are waiting for you in Upgrades.', { iconName: 'pot' });
      return;
    }
    const now = Date.now();
    if (isPlotRipe(state, state.plots[idx], now)) {
      harvestOne(idx, ev, target);
    } else {
      const card = target.closest('.plot') || target;
      card.classList.remove('boop');
      void card.offsetWidth;
      card.classList.add('boop');
      playSound('pop');
    }
    return;
  }
  if (action === 'harvest-all') {
    harvestEveryRipe(ev, target);
    return;
  }
  if (action === 'fulfill') {
    handleFulfill(target.dataset.orderId, ev, target);
    return;
  }
  if (action === 'give-fund') {
    handleGiveFund(Number(target.dataset.amount) || TOWN_FUND_STEP, ev, target);
    return;
  }
  if (action === 'sell-jar') {
    handleSellJar(target.dataset.strain, ev, target);
    return;
  }
  if (action === 'sell-all-jars') {
    handleSellAll(ev, target);
    return;
  }
  if (action === 'sell-jar-surplus') {
    handleSellSurplus('bud', target.dataset.strain, ev, target);
    return;
  }
  if (action === 'sell-all-jars-surplus') {
    handleSellSurplus('bud', null, ev, target);
    return;
  }
  if (action === 'buy-upgrade') {
    handleBuyUpgrade(target.dataset.upgrade, ev, target);
    return;
  }
  if (action === 'select-strain') {
    handleSelectStrain(target.dataset.strain);
    return;
  }
  if (action === 'unlock-strain') {
    handleUnlockStrain(target.dataset.strain, ev, target);
    return;
  }
  if (action === 'claim-daily') {
    handleJournalClaim('daily', target.dataset.goal, ev, target);
    return;
  }
  if (action === 'claim-daily-bonus') {
    handleJournalClaim('bonus', null, ev, target);
    return;
  }
  if (action === 'claim-milestone') {
    handleJournalClaim('milestone', target.dataset.goal, ev, target);
    return;
  }
  if (action === 'claim-mastery') {
    handleJournalClaim('mastery', target.dataset.strain, ev, target);
    return;
  }
  if (action === 'sell-joints') {
    handleSellJoints(target.dataset.strain, ev, target);
    return;
  }
  if (action === 'sell-all-joints') {
    handleSellAllJoints(ev, target);
    return;
  }
  if (action === 'sell-joints-surplus') {
    handleSellSurplus('joint', target.dataset.strain, ev, target);
    return;
  }
  if (action === 'sell-all-joints-surplus') {
    handleSellSurplus('joint', null, ev, target);
    return;
  }
  if (action === 'roll-start') {
    handleRollStart(ev, target);
    return;
  }
  if (action === 'roll-stop') {
    handleRollStop(target);
    return;
  }
  if (action === 'roll-mode') {
    handleRollChoice({ mode: target.dataset.mode === 'count' ? 'count' : 'endless' }, Number(target.dataset.roller) || 0);
    return;
  }
  if (action === 'roll-count-step') {
    const delta = Number(target.dataset.delta) || 0;
    const ri = clamp(Math.floor(Number(target.dataset.roller) || 0), 0, ROLLERY_SLOTS - 1);
    const roller = state.rollery && state.rollery.rollers ? state.rollery.rollers[ri] : null;
    handleRollChoice({ count: (roller ? roller.count : 5) + delta }, ri);
    return;
  }
  if (action === 'roller-open') {
    playSound('select');
    openModal('roller', { index: clamp(Math.floor(Number(target.dataset.roller) || 0), 0, ROLLERY_SLOTS - 1) });
    return;
  }
  if (action === 'head-auto') {
    const res = setHeadAutoOrder(state, !(state.head && state.head.autoOrder));
    if (!res.ok) return;
    playSound('select');
    showToast(res.autoOrder
      ? `Auto-restock is on. A truck comes when the back room has ${HEAD_TRUCK_ORDER_AT} items or fewer.`
      : 'Auto-restock is off. Call the truck yourself when you need stock.', { iconName: 'truck' });
    renderAll();
    save();
    return;
  }
  if (action === 'head-truck') {
    const res = callHeadTruck(state, Date.now());
    if (!res.ok) {
      playSound('error');
      if (res.reason === 'coins') showToast(`You need ${formatNumber(res.short)} more coin${res.short === 1 ? '' : 's'} for a shop restock.`, { tone: 'warn', iconName: 'coin' });
      else if (res.reason === 'busy') showToast(state.head && state.head.truck.status === 'here' ? 'The restock truck is already at the dock.' : 'A restock truck is already on the way.', { iconName: 'truck' });
      else if (res.reason === 'stocker') showToast('Hire a Head Shop Stocker first. They unload the truck for you.', { tone: 'warn', iconName: 'lock' });
      return;
    }
    playSound('coin');
    showToast(`Truck called! A shop restock arrives in ${Math.round(HEAD_TRUCK_DELAY_MS / 1000)} seconds.`, { iconName: 'truck' });
    renderAll();
    save();
    return;
  }
  if (action === 'corner-toggle') {
    const id = target.dataset.corner;
    if (!id) return;
    if (openCorners.has(id)) openCorners.delete(id); else openCorners.add(id);
    playSound('select');
    renderSide();
    const live = document.querySelector(`[data-action="corner-toggle"][data-corner="${id}"]`);
    if (live) { try { live.focus({ preventScroll: true }); } catch { live.focus(); } }
    return;
  }
  if (action === 'toggle-empty-jars') {
    showEmptyJars = !showEmptyJars;
    playSound('select');
    renderSide();
    return;
  }
  if (action === 'journal-fold') {
    const id = target.dataset.fold;
    if (!id) return;
    journalFold.picked = true;
    journalFold.open = journalFold.open === id ? null : id;
    playSound('select');
    renderSide();
    const live = document.querySelector(`[data-action="journal-fold"][data-fold="${id}"]`);
    if (live) { try { live.focus({ preventScroll: true }); } catch { live.focus(); } }
    return;
  }
  if (action === 'upgrade-open') {
    const key = target.dataset.upgrade;
    if (!UPGRADES[key]) return;
    playSound('select');
    openModal('upgrade', { key });
    return;
  }
  if (action === 'upgrade-see-all') {
    const key = target.dataset.upgrade;
    const group = UPGRADE_GROUPS.find((g) => g.keys.includes(key));
    closeModal();
    activeTab = 'upgrades';
    if (group) { upgradeGroup = group.id; upgradeGroupPicked = true; }
    playSound('select');
    renderTabs();
    els.sideBody.scrollTop = 0;
    renderSide();
    return;
  }
  if (action === 'toggle-calm') {
    state.calmMotion = !state.calmMotion;
    playSound('select');
    save();
    refreshWorkerScenes();
    if (modal && modal.type === 'audio') modalRerender('[data-action="toggle-calm"]');
    return;
  }
  if (action === 'toggle-needs') {
    state.needsMin = !state.needsMin;
    playSound('select');
    save();
    renderSide();
    const btn = els.sideBody.querySelector('[data-action="toggle-needs"]');
    if (btn) btn.focus({ preventScroll: true });
    return;
  }
  if (action === 'upgrade-group') {
    const group = target.dataset.group;
    if (!UPGRADE_GROUPS.some((g) => g.id === group)) return;
    upgradeGroup = group;
    upgradeGroupPicked = true;
    playSound('select');
    els.sideBody.scrollTop = 0;
    renderSide();
    return;
  }
  if (action === 'pack-online') {
    handlePackOnline(target.dataset.orderId, ev, target);
    return;
  }
}

function onChange(ev) {
  const el = ev.target;
  if (!el) return;
  if (el.id === 'strain-select') {
    handleSelectStrain(el.value);
    return;
  }
  if (el.id === 'roll-strain') {
    handleRollChoice({ strainId: el.value }, Number(el.dataset.roller) || 0);
    return;
  }
  if (el.id === 'roll-count-input') {
    handleRollChoice({ count: el.value === '' ? 1 : el.value }, Number(el.dataset.roller) || 0);
    return;
  }
  if (el.id === 'shop-name-input') {
    handleSetShopName(el.value);
    return;
  }
  if (el.id === 'head-name-input') {
    handleSetHeadShopName(el.value);
    return;
  }
  if (el.id === 'backup-file') {
    handleBackupFile(el);
    el.value = '';
    return;
  }
  if (el.id === 'sync-code') {
    el.value = formatSyncCodeInput(el.value);
  }
}

// The cashier packs each ready order after a short wait that shrinks with each upgrade level.
function tickCashier(now) {
  const delay = cashierDelayMs(state);
  const filled = [];
  if (delay <= 0) {
    if (cashierTimers.size) cashierTimers.clear();
    return filled;
  }
  for (const order of state.orders) {
    if (!order || order.pending) continue;
    // The cashier only starts packing once the customer has reached the counter.
    const ready = orderReady(state, order) && orderArrived(state, order, now);
    if (!ready) { cashierTimers.delete(order.id); continue; }
    const since = cashierTimers.get(order.id);
    if (since == null) { cashierTimers.set(order.id, now); continue; }
    if (now - since < delay) continue;
    const result = fulfillOrder(state, order.id, now);
    cashierTimers.delete(order.id);
    if (result.ok) filled.push(result);
  }
  const ids = new Set(state.orders.filter((o) => o && !o.pending).map((o) => o.id));
  for (const id of [...cashierTimers.keys()]) if (!ids.has(id)) cashierTimers.delete(id);
  return filled;
}

function tick() {
  if (!state) return;
  const now = Date.now();
  state.lastSeen = now;
  let needsRender = false;

  const waitingVip = (state.orders || []).filter((o) => o && !o.pending && o.vipId);
  if (tickOrders(state, now)) needsRender = true;
  for (const o of waitingVip) {
    const still = state.orders.some((x) => x && !x.pending && x.id === o.id);
    if (!still && now >= o.expiresAt) {
      cashierTimers.delete(o.id);
      showToast(`<strong>${escapeHTML(o.customer.name)} (VIP) left without an order.</strong> They will come back another time.`, { tone: 'warn', iconName: 'star', duration: 4400 });
    }
  }
  noteOrderArrivals();

  if (ensureJournal(state, now)) {
    needsRender = true;
    showToast('A fresh page is ready in your goal journal.', { iconName: 'book', duration: 3600 });
  }
  if (ensureMarket(state, now)) needsRender = true;
  const currentWeek = weekKey(now);
  if (currentWeek !== lastMarketWeek) {
    if (lastMarketWeek) {
      showToast('A new weekly market order is ready in your journal.', { iconName: 'sun', duration: 4000 });
      needsRender = true;
    }
    lastMarketWeek = currentWeek;
  }
  if (refreshRankTracking(true)) needsRender = true;

  let autoStart = null;
  let autoEnd = null;
  let headerOnly = false;
  let sideOnly = false;
  const noteLevels = (before, after) => {
    if (autoStart === null) autoStart = before;
    autoEnd = after;
  };

  // When a customer reaches the counter, refresh the order cards so the Fulfill button and cashier timer switch on.
  const arrivalsKey = state.orders.map((o) => (o && !o.pending ? (orderArrived(state, o, now) ? 'a' : 'w') : 'p')).join('|');
  if (arrivalsKey !== lastArrivalsKey) { lastArrivalsKey = arrivalsKey; sideOnly = true; }

  // Counter Cashier: fills ready orders automatically.
  const fills = tickCashier(now);
  if (fills.length) {
    needsRender = true;
    let coinsGained = 0;
    let xpGained = 0;
    for (const fill of fills) {
      coinsGained += (fill.order.reward || 0) + (fill.tip || 0);
      xpGained += fill.order.xp || 0;
      room.onFulfill(fill.order, fill.order.strainId);
      noteLevels(fill.levelBefore, fill.levelAfter);
    }
    const lead = fills.length === 1
      ? `Cashier filled ${escapeHTML(fills[0].order.customer.name)}'s order!`
      : `Cashier filled ${fills.length} orders!`;
    showToast(`${lead} <strong>+${formatNumber(coinsGained)} coins and +${formatNumber(xpGained)} XP</strong>`, { tone: 'gold', iconName: 'bell', duration: 3600 });
    playSound('order');
    // A VIP tip gets its own little toast so it never gets lost in the group message.
    for (const fill of fills) {
      if (fill.tip > 0) {
        const vip = fill.order.vipId ? getVip(fill.order.vipId) : null;
        showToast(`<strong>${escapeHTML(fill.order.customer.name)} left a ${formatNumber(fill.tip)} coin tip!</strong>${vip ? ` ${escapeHTML(vip.tipLine)}` : ''}`, { tone: 'vip', iconName: 'star', duration: 4600 });
        playSound('coin');
      }
      if (fill.vip) showVipRegularToast(fill.vip);
    }
  }

  // Rolling room: rollers turn jars on their trays into joints. Without a Jar Runner they fetch their own jars.
  const rolleryRes = (state.upgrades.rollery || 0) > 0 ? tickRollery(state, now) : { changed: false, events: [] };
  if (rolleryRes.changed) sideOnly = true;
  for (const ev of rolleryRes.events) {
    rollery.onEvent(ev);
    if (ev.type === 'rolled') {
      noteLevels(ev.levelBefore, ev.levelAfter);
      if (ev.finishedNow) {
        const strain = STRAINS[ev.strainId] || STRAINS.lemon;
        const count = ev.batch || ev.made;
        playSound('order');
        showToast(`Roller ${ev.index + 1} finished ${count} ${escapeHTML(strain.short)} joint${count === 1 ? '' : 's'}!`, { tone: 'gold', iconName: 'joint', duration: 3200 });
      }
    }
  }
  if (modal && modal.type === 'roller' && rolleryRes.events.some((ev) => {
    if (!['rolled', 'waiting', 'stocked', 'rollerFetch', 'rollerGrabbed', 'runnerDelivered'].includes(ev.type)) return false;
    const idx = ev.index != null ? ev.index : ev.target;
    return idx === (modal.data ? modal.data.index : 0);
  })) {
    renderModal();
  }

  // Tea Keeper: pours a cup for a visitor every few seconds.
  const teaRes = tickKettle(state, now);
  if (teaRes && teaRes.cups > 0) {
    room.onTea(teaRes.coins);
    noteLevels(teaRes.levelBefore, teaRes.levelAfter);
    headerOnly = true;
  }

  // Online orders: fresh requests come in while a Delivery Rider is hired.
  if (tickOnline(state, now)) needsRender = true;

  // Counter Cashier: with Online Packing, carries ready online orders to the parcel rack for the rider.
  const cashierPackEvents = tickCashierPack(state, now);
  for (const ev of cashierPackEvents) {
    needsRender = true;
    if (ev.type === 'cashierStart') room.onCashierPack(ev.order);
    else if (ev.type === 'cashierPacked') room.onCashierPackDone(ev.order);
    else if (ev.type === 'cashierCancel') room.onCashierPackCancel();
  }

  // Top-level Delivery Rider: packs ready online orders by himself. The room shows a "Packed" pop at the crate.
  const autoPack = tickAutoPack(state, now);
  if (autoPack) {
    needsRender = true;
    room.onPack(autoPack.order.strainId);
  }

  // Shop pets: a guest stops to pet an owned pet now and then for a small tip.
  const petEvents = tickPets(state, now, room.hasGuest());
  if (petEvents.length) {
    for (const ev of petEvents) {
      if (ev.sleep != null) room.onPetSleep(ev.pet, ev.sleep);
      else { room.onPetTip(ev.pet, ev.coins); playPetSound(ev.pet); }
    }
    headerOnly = true;
  }

  // Garden kitchen: the chef fetches jars, cooks through stations, and boxes food orders.
  const vipFoodBefore = state.kitchen ? (state.kitchen.orders || []).filter((o) => o && !o.pending && o.vipId) : [];
  const kitchenRes = tickKitchen(state, now);
  if (kitchenRes.changed) sideOnly = true;
  for (const ev of kitchenRes.events) kitchen.onEvent(ev);
  for (const o of vipFoodBefore) {
    const still = (state.kitchen.orders || []).some((x) => x && !x.pending && x.id === o.id);
    if (!still && now >= o.expiresAt) {
      showToast(`<strong>${escapeHTML(o.customer.name)} (VIP) left without an order.</strong> They will come back another time.`, { tone: 'warn', iconName: 'star', duration: 4400 });
    }
  }
  noteFoodVipArrivals();

  // Kitchen Courier: loads boxed food, rides out, pays on delivery, and rides back.
  const foodEvents = tickFoodDeliver(state, now);
  if (foodEvents.length) {
    needsRender = true;
    for (const ev of foodEvents) {
      kitchen.onEvent(ev);
      if (ev.type === 'foodDelivered') {
        noteLevels(ev.levelBefore, ev.levelAfter);
        if (ev.coins > 0) playSound('coin');
        if (ev.count > 0) showToast(`Courier delivered ${ev.count} food box${ev.count === 1 ? '' : 'es'}! <strong>+${formatNumber(ev.coins)} coins and +${formatNumber(ev.xp)} XP</strong>`, { tone: 'gold', iconName: 'courier', duration: 3400 });
        const vipRecs = Array.isArray(ev.vip) ? ev.vip : [];
        for (const rec of vipRecs) {
          const vip = getVip(rec.vipId);
          if (rec.tip > 0) {
            showToast(`<strong>${escapeHTML(rec.name || (vip ? vip.name : 'A VIP'))} left a ${formatNumber(rec.tip)} coin tip!</strong>${vip ? ` ${escapeHTML(vip.tipLine)}` : ''}`, { tone: 'vip', iconName: 'star', duration: 4600 });
            playSound('coin');
          }
          showVipRegularToast(rec);
        }
      }
    }
  }

  // Head shop: guests pick items off the shelves, pay the cashier, and the stocker fills shelves.
  const headRes = tickHeadShop(state, now, undefined, headshop.pace());
  if (headRes.changed) { /* counts update live through renderSide on the events below */ }
  for (const ev of headRes.events) {
    headshop.onEvent(ev);
    if (ev.type === 'sale') {
      headerOnly = true;
      sideOnly = true;
      noteLevels(ev.levelBefore, ev.levelAfter);
      if (ev.coins > 0) playSound('coin');
    } else if (ev.type === 'truckOrdered') {
      headerOnly = true;
      sideOnly = true;
    } else if (ev.type === 'truckArrived' || ev.type === 'truckLeft' || ev.type === 'filled' || ev.type === 'fillStart' || ev.type === 'unloadStart' || ev.type === 'unloaded') {
      sideOnly = true;
    } else if (ev.type === 'picked' || ev.type === 'skipped' || ev.type === 'queued' || ev.type === 'soldOut' || ev.type === 'walkout' || ev.type === 'arrived' || ev.type === 'left' || ev.type === 'payStart') {
      sideOnly = true;
    }
  }

  // Garden Lounge: guests arrive, feed koi, relax at tables, and drop tips in the jar.
  const loungeRes = loungeBuilt(state) ? tickLounge(state, now) : { changed: false, events: [] };
  for (const ev of loungeRes.events) {
    lounge.onEvent(ev);
    if (ev.type === 'feed' || ev.type === 'tip' || ev.type === 'monkey') {
      headerOnly = true; sideOnly = true;
      noteLevels(ev.levelBefore, ev.levelAfter);
      if (ev.coins > 0) playSound('coin');
    } else if (ev.type === 'arrived' || ev.type === 'left') sideOnly = true;
  }

  // Delivery Rider: loads packed parcels, rides out, pays on delivery, and rides back.
  const riderEvents = tickDeliver(state, now);
  if (riderEvents.length) {
    needsRender = true;
    for (const ev of riderEvents) {
      if (ev.type === 'departed') {
        room.onRider('depart', { count: ev.count });
      } else if (ev.type === 'delivered') {
        room.onRider('deliver', { count: ev.count, coins: ev.coins, xp: ev.xp });
        noteLevels(ev.levelBefore, ev.levelAfter);
        if (ev.coins > 0) playSound('coin');
        if (ev.count > 0) showToast(`Delivered ${ev.count} online order${ev.count === 1 ? '' : 's'}! <strong>+${formatNumber(ev.coins)} coins and +${formatNumber(ev.xp)} XP</strong>`, { tone: 'gold', iconName: 'bike', duration: 3400 });
      } else if (ev.type === 'returned') {
        room.onRider('returned');
      }
    }
  }

  // Greenhouse Grower: trims plants that have been ripe for a moment.
  const growerLevel = state.upgrades.grower || 0;
  const trimMs = growerTrimMs(state);
  if (growerLevel > 0) {
    for (let i = 0; i < state.unlockedPots; i += 1) {
      const result = catchUpPlot(state, i, now, trimMs);
      if (!result) continue;
      room.onHarvest(i, result.strainId);
      needsRender = true;
      noteLevels(result.levelBefore, result.levelAfter);
    }
  }

  const key = getRipeKey(now);
  if (key !== lastRipeKey) {
    lastRipeKey = key;
    needsRender = true;
  }

  // A new level can unlock helpers and strains, so refresh every panel when that happens.
  if (autoStart !== null && autoEnd !== null && autoEnd > autoStart) needsRender = true;

  if (titleOpen) {
    // Title screen: the demo street runs on the game loop, but the shop panels stay still and the save stays clean.
    room.sync(now); kitchen.sync(now); rollery.sync(now); headshop.sync(now); lounge.sync(now);
    syncMusic();
    return;
  }

  if (needsRender) {
    renderAll(now);
    if (autoStart !== null && autoEnd !== null && autoEnd > autoStart) {
      announceLevels(autoStart, autoEnd);
    }
  } else {
    if (headerOnly) {
      renderHeader(lastHeader);
      renderTabs();
      lastHeader = { coins: state.coins, buds: totalBuds(state) };
    }
    if (sideOnly) renderSide(now);
  }
  updateLive(now);
  room.sync(now);
  kitchen.sync(now);
  rollery.sync(now);
  headshop.sync(now);
  lounge.sync(now);
  syncMusic();

  saveAccumulator += 1;
  if (saveAccumulator >= 20) {
    saveAccumulator = 0;
    save();
  }
}

function save() {
  if (titleOpen || !storageOk || !state) return;
  try {
    state.lastSeen = Date.now();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    storageOk = false;
  }
}

// ---------------------------------------------------------------------------
// Title screen
// ---------------------------------------------------------------------------

// A full, lively street for the title background. Scenes read the live game state, so the title shows a shop where every room is built and staffed.
function makeTitleDemoState(now, real) {
  const demo = createInitialState(now);
  for (const key of Object.keys(demo.upgrades)) {
    const def = UPGRADES[key];
    if (def && Number.isFinite(def.max) && def.max > 0) demo.upgrades[key] = def.max;
  }
  demo.unlockedPots = POT_COUNT;
  for (const id of STRAIN_ORDER) {
    demo.unlocked[id] = true;
    demo.stock[id] = 120;
    demo.joints[id] = 24;
  }
  demo.plots = Array.from({ length: POT_COUNT }, (_, i) => ({
    strainId: STRAIN_ORDER[(i * 2 + 1) % STRAIN_ORDER.length],
    nextStrainId: STRAIN_ORDER[(i * 2 + 3) % STRAIN_ORDER.length],
    startedAt: now - [4000, 41000, 18000, 52000, 9000, 30000][i % 6],
    keep: false,
    potStyle: POT_STYLE_ORDER[i % POT_STYLE_ORDER.length] || 'clay',
  }));
  demo.selectedStrain = STRAIN_ORDER[2] || 'lemon';
  demo.coins = 999999;
  demo.xp = 5000000;
  demo.rollery.rollers.forEach((roller, i) => {
    roller.strainId = STRAIN_ORDER[(i + 1) % STRAIN_ORDER.length];
    roller.mode = 'endless';
    roller.active = true;
    roller.nextAt = now + 900 + i * 650;
    roller.buds = ROLLERY_JAR_MAX;
  });
  for (const fixtureId of HEAD_FIXTURE_ORDER) {
    const fixture = HEAD_FIXTURES[fixtureId];
    demo.head.shelf[fixtureId] = { units: fixture ? fixture.capacity : 12 };
  }
  demo.head.storage = { units: HEAD_STORAGE_CAP };
  demo.head.autoOrder = true;
  demo.kitchen.staff = { chef: 'prep', sous: 'gate' };
  demo.pets = { sloth: { nextAt: null, sleepUntil: null, nextSleepAt: null, asleep: false } };
  // Share the player's own settings, so changes made in Settings on the title screen go to their save.
  demo.ui = real.ui;
  demo.workers = real.workers;
  demo.petLooks = real.petLooks;
  demo.shop = real.shop;
  demo.audio = real.audio;
  demo.sound = real.sound;
  demo.calmMotion = real.calmMotion;
  demo.needsMin = real.needsMin;
  demo.bornAt = now;
  return demo;
}

function applyTitleMenu() {
  const cont = document.getElementById('title-continue');
  const fresh = document.getElementById('title-new');
  const note = document.getElementById('title-note');
  if (cont) {
    cont.disabled = !titleHasSave;
    cont.classList.toggle('is-primary', titleHasSave);
  }
  if (fresh) fresh.classList.toggle('is-primary', !titleHasSave);
  if (note) {
    note.hidden = titleHasSave;
    note.textContent = titleHasSave ? '' : 'No saved shop yet. Start a new game.';
  }
}

function showTitleScreen(hasSave, offlineSummary) {
  const screen = document.getElementById('title-screen');
  if (!screen || !state) return;
  titleHasSave = Boolean(hasSave);
  titleOffline = offlineSummary || null;
  titleBackState = state;
  titleOpen = true;
  state = makeTitleDemoState(Date.now(), titleBackState);
  document.body.classList.add('title-open');
  screen.hidden = false;
  screen.inert = false;
  applyTitleMenu();
  for (const [key, scene] of [['room', room], ['kitchen', kitchen], ['rollery', rollery], ['headshop', headshop], ['lounge', lounge], ['room-2', titleRoomTwo]]) {
    const holder = document.getElementById(`title-scene-${key}`);
    if (holder) scene.mount(holder);
  }
  syncMusic();
  requestAnimationFrame(() => {
    if (!titleOpen) return;
    const first = document.querySelector('#title-screen .title-btn.is-primary:not(:disabled)') || document.querySelector('#title-screen .title-btn:not(:disabled)');
    if (first) first.focus({ preventScroll: true });
  });
}

// Take the street off the screen. The scenes stay alive and mount again in the shop.
function hideTitleOverlay() {
  titleOpen = false;
  const screen = document.getElementById('title-screen');
  if (screen) { screen.hidden = true; screen.inert = false; }
  document.body.classList.remove('title-open');
  document.querySelectorAll('#title-street .room-wrap').forEach((el) => el.replaceChildren());
  titleRoomTwo.stop();
  roomWrap = null; kitchenWrap = null; rolleryWrap = null; headshopWrap = null; loungeWrap = null;
}

// Continue (or start) from the title screen: put the player's own save back and show the shop.
function closeTitleScreen() {
  if (!titleOpen) return;
  const demo = state;
  const real = titleBackState;
  hideTitleOverlay();
  titleBackState = null;
  state = real || demo;
  if (real && demo) {
    // Carry over anything changed in Settings or Customize while the title was open.
    real.ui = demo.ui;
    real.workers = demo.workers;
    real.petLooks = demo.petLooks;
    real.shop = demo.shop;
    real.audio = demo.audio;
    real.sound = demo.sound;
    real.calmMotion = demo.calmMotion;
    real.needsMin = demo.needsMin;
  }
  const now = Date.now();
  state.lastSeen = now;
  ensureJournal(state, now);
  ensureMarket(state, now);
  initKnownOrders();
  refreshRankTracking(false);
  lastMarketWeek = weekKey(now);
  lastHeader = { coins: state.coins, buds: totalBuds(state) };
  lastRipeKey = '';
  lastArrivalsKey = '';
  cashierTimers.clear();
  for (const scene of [room, kitchen, rollery, headshop, lounge]) scene.onReset();
  applyUiPrefs();
  renderAll(now);
  updateLive(now);
  syncMusic();
  save();
  const offline = titleOffline;
  titleOffline = null;
  if (offline) setTimeout(() => openModal('offline', offline), 260);
}

function boot() {
  let raw = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    storageOk = false;
  }

  let saved = null;
  if (raw) {
    try {
      saved = JSON.parse(raw);
    } catch {
      saved = null;
    }
  }

  const now = Date.now();
  let offlineSummary = null;
  if (saved) {
    const seen = Number(saved && saved.lastSeen);
    const awayMs = Number.isFinite(seen) ? Math.max(0, now - seen) : 0;
    const hydrateAt = awayMs >= 30000 ? offlineWindowStart(saved.lastSeen, now) : now;
    state = hydrateState(saved, hydrateAt);
    ensureJournal(state, now);
    ensureMarket(state, now);
    offlineSummary = applyOffline(state, now);
  } else {
    state = createInitialState(now);
    state.lastSeen = now;
    ensureJournal(state, now);
    ensureMarket(state, now);
  }
  try {
    syncCode = formatSyncCodeInput(localStorage.getItem(SYNC_CODE_KEY) || '') || null;
  } catch {
    syncCode = null;
  }
  lastRepRankIndex = getReputation(state).rankIndex;
  lastMarketWeek = weekKey(now);
  initKnownOrders();
  applyUiPrefs();

  lastHeader = { coins: state.coins, buds: totalBuds(state) };
  lastRipeKey = getRipeKey(now);
  bindEvents();
  renderAll(now);
  updateLive(now);
  save();
  showTitleScreen(Boolean(saved), offlineSummary);
}

function bindEvents() {
  document.addEventListener('click', onClick);
  document.addEventListener('change', onChange);
  document.addEventListener('input', (ev) => {
    const el = ev.target;
    if (!(el instanceof HTMLInputElement) || !el.matches('[data-audio-volume]')) return;
    handleAudioVolume(el.dataset.audioVolume, el.value);
    const out = document.querySelector(`[data-audio-volume-label="${el.dataset.audioVolume}"]`);
    if (out) out.textContent = `${Math.round(Number(el.value))}%`;
  });
  document.addEventListener('keydown', (ev) => {
    const typed = document.activeElement;
    if (typed && (typed.id === 'shop-name-input' || typed.id === 'head-name-input')) {
      if (ev.key === 'Enter') { ev.preventDefault(); typed.blur(); return; }
      if (ev.key === 'Escape') {
        ev.preventDefault();
        typed.value = typed.id === 'shop-name-input' ? (state.shop?.name || 'Moss & Mellow') : (state.shop?.headName || 'Head Shop');
        typed.blur();
        return;
      }
    }
    if (modal && ev.key === 'Tab') {
      trapModalFocus(ev);
      return;
    }
    handleArrowGroup(ev);
    if (ev.defaultPrevented) return;
    if (potMenu) {
      if (ev.key === 'Escape') { ev.preventDefault(); closePotMenu(true); return; }
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        const items = Array.from(document.querySelectorAll('#pot-menu .pot-menu-item'));
        if (items.length) {
          ev.preventDefault();
          const at = items.indexOf(document.activeElement);
          const next = ev.key === 'ArrowDown' ? (at + 1) % items.length : (at - 1 + items.length) % items.length;
          try { items[next].focus({ preventScroll: true }); } catch { items[next].focus(); }
        }
        return;
      }
    }
    if (ev.key === 'Escape' && modal) { ev.preventDefault(); closeModal(); }
  });
  document.addEventListener('scroll', (ev) => {
    if (!potMenu) return;
    const menu = document.getElementById('pot-menu');
    if (ev.target instanceof Node && menu && menu.contains(ev.target)) return;
    closePotMenu(false);
  }, true);
  window.addEventListener('resize', () => { if (potMenu) closePotMenu(false); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { save(); syncMusic(); }
    else { tick(); syncMusic(); }
  });
  window.addEventListener('pagehide', save);
  window.addEventListener('beforeunload', save);
  // Browsers need a tap or key press before audio can play. Unlock sound and music on the first one.
  document.addEventListener('pointerdown', unlockAudio, { passive: true });
  document.addEventListener('touchend', unlockAudio, { passive: true });
  document.addEventListener('click', unlockAudio);
  document.addEventListener('keydown', unlockAudio);

  // One steady loop: the screen patch keeps nodes steady, so this no longer flickers.
  setInterval(tick, 100);
}

boot();
