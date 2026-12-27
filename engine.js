// Moss & Mellow — pure game rules.
// This file has no browser dependencies, so the same rules run in the page and in checks.

export const POT_COUNT = 6;
export const STARTING_POTS = 3;
export const OFFLINE_CAP_SECONDS = 8 * 60 * 60;
export const OFFLINE_STEP_MS = 5000;
export const MAX_LEVEL = 20;
export const TOWN_FUND_LEVEL = 14;
export const SYSTEM_GUIDE_IDS = ['rollery', 'kitchen', 'online', 'headshop', 'lounge', 'keep'];
export const UI_THEME_IDS = ['meadow', 'sunrise', 'lavender', 'tide', 'rose', 'contrast'];
export const UI_CORNER_IDS = ['round', 'soft', 'crisp'];
export const UI_FONT_IDS = ['cozy', 'classic', 'simple'];
export const UI_ACCENT_IDS = ['default', 'honey', 'berry', 'sky', 'clover'];
export const UI_TEXT_IDS = ['normal', 'large', 'xlarge'];
export const WORKER_IDS = ['grower', 'cashier', 'keeper', 'rider', 'chef', 'sous', 'courier', 'runner', 'roller1', 'roller2', 'roller3', 'roller4', 'hsCashier', 'hsStocker'];
export const WORKER_OUTFIT_IDS = ['default', 'moss', 'terra', 'berry', 'lavender', 'ocean', 'honey', 'rose', 'ink'];
export const WORKER_HAIR_IDS = ['default', 'chestnut', 'cocoa', 'gold', 'auburn', 'ink', 'silver', 'plum', 'mint'];
export const WORKER_SKIN_IDS = ['default', 'porcelain', 'peach', 'honey', 'tan', 'brown', 'deep'];
export const WORKER_HAT_IDS = ['default', 'none', 'bun', 'cap', 'straw', 'chef'];
export const PET_LOOK_IDS = ['sloth', 'rollPet', 'kitchenPet', 'headPet'];
export const PET_COAT_IDS = {
  sloth: ['default', 'cocoa', 'cloud', 'moss', 'rose'],
  rollPet: ['default', 'cocoa', 'cloud', 'moss', 'rose'],
  kitchenPet: ['default', 'cocoa', 'cloud', 'moss', 'rose'],
  headPet: ['default', 'cocoa', 'cloud', 'moss', 'rose'],
};
export const PET_ACCESSORY_IDS = ['none', 'bandana', 'flower', 'bow', 'crown', 'shades', 'peace', 'leaf'];
// Pot variations are cosmetic. Each pot can wear its own style, and new styles open as the shop levels up.
export const POT_STYLE_ORDER = ['clay', 'sage', 'sunset', 'honey', 'midnight', 'frost', 'lilac', 'gilded'];
export const POT_STYLES = {
  clay: {
    id: 'clay', name: 'Classic Clay', short: 'Clay', unlockLevel: 1,
    body: ['#e5a580', '#d58e69', '#b97454'], rim: ['#edb590', '#c98662'],
    shade: 'rgba(122,65,42,.14)', shine: 'rgba(255,255,255,.25)', accent: '#fff3df',
    room: ['#a9623a', '#cf8a57', '#8a6a4b'], motif: 'leaf',
  },
  sage: {
    id: 'sage', name: 'Sage Glaze', short: 'Sage', unlockLevel: 3,
    body: ['#c3d4b6', '#9db68f', '#79946f'], rim: ['#dbe6d1', '#adc39f'],
    shade: 'rgba(58,84,56,.16)', shine: 'rgba(255,255,255,.3)', accent: '#f4f1de',
    room: ['#6d8a63', '#9db68f', '#c3d4b6'], motif: 'dots',
  },
  sunset: {
    id: 'sunset', name: 'Sunset Stripe', short: 'Sunset', unlockLevel: 5,
    body: ['#eba57b', '#d77d56', '#b25b3d'], rim: ['#f6c29b', '#dc8d66'],
    shade: 'rgba(112,50,30,.16)', shine: 'rgba(255,255,255,.28)', accent: '#ffe2bb',
    room: ['#a85438', '#d77d56', '#f6c29b'], motif: 'bands',
  },
  honey: {
    id: 'honey', name: 'Honeycomb Pot', short: 'Honey', unlockLevel: 7,
    body: ['#f3cd77', '#dfa944', '#b9822d'], rim: ['#fae1a2', '#e7b95c'],
    shade: 'rgba(128,82,20,.16)', shine: 'rgba(255,255,255,.32)', accent: '#fff5cf',
    room: ['#b9822d', '#dfa944', '#fae1a2'], motif: 'comb',
  },
  midnight: {
    id: 'midnight', name: 'Midnight Stars', short: 'Midnight', unlockLevel: 9,
    body: ['#7470a8', '#545188', '#3b3963'], rim: ['#918ec2', '#65629c'],
    shade: 'rgba(24,22,52,.2)', shine: 'rgba(255,255,255,.26)', accent: '#f2e7b8',
    room: ['#3b3963', '#545188', '#918ec2'], motif: 'stars',
  },
  frost: {
    id: 'frost', name: 'Frosted Rim', short: 'Frost', unlockLevel: 11,
    body: ['#c2dde9', '#9bc4d6', '#759fb8'], rim: ['#dceef5', '#accfdd'],
    shade: 'rgba(44,84,104,.16)', shine: 'rgba(255,255,255,.42)', accent: '#ffffff',
    room: ['#759fb8', '#9bc4d6', '#dceef5'], motif: 'flakes',
  },
  lilac: {
    id: 'lilac', name: 'Lilac Dusk', short: 'Lilac', unlockLevel: 14,
    body: ['#cbb6e6', '#a98bd8', '#8266b3'], rim: ['#e2d4f6', '#b99fe0'],
    shade: 'rgba(60,42,96,.16)', shine: 'rgba(255,255,255,.3)', accent: '#fbf3ff',
    room: ['#6f5a96', '#a98bd8', '#e2d4f6'], motif: 'vines',
  },
  gilded: {
    id: 'gilded', name: 'Gilded Garden', short: 'Gilded', unlockLevel: 20,
    body: ['#f3d98a', '#dfb455', '#b5882d'], rim: ['#fbeab5', '#e7c56f'],
    shade: 'rgba(120,78,16,.16)', shine: 'rgba(255,255,255,.46)', accent: '#fffaf0',
    room: ['#b5882d', '#dfb455', '#fbeab5'], motif: 'sun',
  },
};

// Shop reputation is a long-term track derived from work you have already done.
// Each rank unlocks its badge as a small cosmetic choice for the shop.
export const REPUTATION_RANKS = [
  { id: 'seed-swap', name: 'Seed Swap', threshold: 0, badge: 'sprout' },
  { id: 'corner-shop', name: 'Corner Shop', threshold: 60, badge: 'store' },
  { id: 'local-favorite', name: 'Local Favorite', threshold: 180, badge: 'bell' },
  { id: 'busy-hive', name: 'Busy Little Hive', threshold: 420, badge: 'star' },
  { id: 'neighborhood-gem', name: 'Neighborhood Gem', threshold: 900, badge: 'sun' },
  { id: 'garden-destination', name: 'Garden Destination', threshold: 1800, badge: 'leaf' },
  { id: 'town-treasure', name: 'Town Treasure', threshold: 3200, badge: 'sign' },
  { id: 'moss-mellow-legend', name: 'Moss & Mellow Legend', threshold: 5200, badge: 'bloom' },
];

export const MARKET_SEASONS = [
  { id: 'winter', name: 'Winter Market' },
  { id: 'spring', name: 'Spring Market' },
  { id: 'summer', name: 'Summer Market' },
  { id: 'autumn', name: 'Autumn Market' },
];

function freshWorkerLooks() {
  return Object.fromEntries(WORKER_IDS.map((id) => [id, { outfit: 'default', hair: 'default', skin: 'default', hat: 'default' }]));
}

function freshPetLooks() {
  return Object.fromEntries(PET_LOOK_IDS.map((id) => [id, { coat: 'default', accessory: 'none' }]));
}

export const STRAIN_ORDER = ['lemon', 'lavender', 'peach', 'mint', 'midnight', 'ember', 'golden', 'frost', 'berry', 'starlight'];
// Each strain has four mastery goals. Higher tiers ask for many more buds sold and pay a lot more.
// The top tier is the crown: its plants wear a small gold crown in the greenhouse.
export const MASTERY_TIERS = [
  { tier: 1, target: 100, coinMin: 30, coinRate: 3, xpBase: 20, xpStep: 4 },
  { tier: 2, target: 500, coinMin: 90, coinRate: 8, xpBase: 60, xpStep: 8 },
  { tier: 3, target: 1500, coinMin: 250, coinRate: 20, xpBase: 180, xpStep: 14 },
  { tier: 4, target: 4000, coinMin: 700, coinRate: 50, xpBase: 480, xpStep: 38 },
];

// demand is a shop preference weight. Higher means this strain shows up in orders more often.
// tier drives order patience, order XP, and mastery rewards. It stays fixed when the list order changes.
export const STRAINS = {
  lemon: {
    id: 'lemon', name: 'Lemon Haze', short: 'Lemon',
    tagline: 'Sunny, zesty, easygoing.',
    note: 'A bright little classic. Fast to grow and always welcome.',
    baseTime: 18, baseYield: 2, price: 5, demand: 1.5, tier: 0,
    unlockLevel: 1, cost: 0,
    colors: {
      bud: '#f2c64d', budLight: '#ffe99b', budDark: '#c8922f', budSoft: '#fbe9b8', hair: '#a8672c',
      leaf: '#629a62', leafDark: '#417250', leafLight: '#b6d493',
    },
  },
  lavender: {
    id: 'lavender', name: 'Lavender Dream', short: 'Lavender',
    tagline: 'Soft, floral, and a little sleepy.',
    note: 'A gentle purple strain for slow afternoons and warm blankets.',
    baseTime: 28, baseYield: 3, price: 9, demand: 1.25, tier: 1,
    unlockLevel: 2, cost: 60,
    colors: {
      bud: '#a98bd8', budLight: '#e2d4fa', budDark: '#7660ab', budSoft: '#e9e0f7', hair: '#d6a3d8',
      leaf: '#5d926b', leafDark: '#3e6d57', leafLight: '#a8ccb2',
    },
  },
  peach: {
    id: 'peach', name: 'Peach Rings', short: 'Peach',
    tagline: 'Juicy, rosy, and bright.',
    note: 'Smells like ripe peaches and feels like a sunny kitchen window.',
    baseTime: 42, baseYield: 4, price: 14, demand: 1.1, tier: 2,
    unlockLevel: 4, cost: 180,
    colors: {
      bud: '#f1a27b', budLight: '#ffd9b0', budDark: '#c8704d', budSoft: '#fbe0cd', hair: '#b55b45',
      leaf: '#689c5d', leafDark: '#47764b', leafLight: '#bad48e',
    },
  },
  mint: {
    id: 'mint', name: 'Minty Morning', short: 'Mint',
    tagline: 'Cool, crisp, and quick to finish.',
    note: 'A fast little bloom with a fresh finish. Shops ask for it most mornings.',
    baseTime: 32, baseYield: 3, price: 16, demand: 1.3, tier: 2,
    unlockLevel: 5, cost: 280,
    colors: {
      bud: '#7fd6b2', budLight: '#d2f7e6', budDark: '#3f9a78', budSoft: '#e4f6ee', hair: '#e9a36c',
      leaf: '#4f9a78', leafDark: '#33735a', leafLight: '#a8dbc7',
    },
  },
  midnight: {
    id: 'midnight', name: 'Midnight Mochi', short: 'Midnight',
    tagline: 'Deep plum with a sweet finish.',
    note: 'A rich indigo bloom for quiet evenings and good playlists.',
    baseTime: 60, baseYield: 6, price: 22, demand: 0.95, tier: 3,
    unlockLevel: 6, cost: 520,
    colors: {
      bud: '#7771bd', budLight: '#c5b3ef', budDark: '#4c4785', budSoft: '#dfd9f2', hair: '#f0a3c6',
      leaf: '#4f8468', leafDark: '#345e4e', leafLight: '#9ac4b1',
    },
  },
  ember: {
    id: 'ember', name: 'Ember Spice', short: 'Ember',
    tagline: 'Warm spice with a slow golden burn.',
    note: 'A slow, generous bloom with a cozy spice. Orders come in steady and pay well.',
    baseTime: 74, baseYield: 9, price: 30, demand: 0.85, tier: 4,
    unlockLevel: 7, cost: 760,
    colors: {
      bud: '#ef7c52', budLight: '#ffc39f', budDark: '#b34a2b', budSoft: '#fbe0cd', hair: '#ffd27a',
      leaf: '#7b9a55', leafDark: '#566f3e', leafLight: '#c8d58f',
    },
  },
  golden: {
    id: 'golden', name: 'Golden Hour', short: 'Golden',
    tagline: 'Warm honey and a golden glow.',
    note: 'The crown jewel of the greenhouse. Slow to grow, worth the wait.',
    baseTime: 90, baseYield: 8, price: 38, demand: 0.7, tier: 4,
    unlockLevel: 8, cost: 1300,
    colors: {
      bud: '#eba93f', budLight: '#ffe6a2', budDark: '#b77823', budSoft: '#f8e1b4', hair: '#a25d25',
      leaf: '#819c50', leafDark: '#5a753e', leafLight: '#cbd890',
    },
  },
  frost: {
    id: 'frost', name: 'Frosted Moon', short: 'Frost',
    tagline: 'Cool silver petals that take their time.',
    note: 'A slow, cool bloom with a generous yield and a high price.',
    baseTime: 112, baseYield: 12, price: 54, demand: 0.55, tier: 5,
    unlockLevel: 10, cost: 2400,
    colors: {
      bud: '#8fc5ea', budLight: '#e0f3ff', budDark: '#4e7cab', budSoft: '#e3f0fa', hair: '#d7e8ff',
      leaf: '#5e8e9a', leafDark: '#3d6570', leafLight: '#a9cfd6',
    },
  },
  berry: {
    id: 'berry', name: 'Berry Breeze', short: 'Berry',
    tagline: 'Sweet, bubbly, and a little wild.',
    note: 'A bright berry bloom with a fizzy finish. A favorite for slow Sunday parties.',
    baseTime: 126, baseYield: 14, price: 66, demand: 0.6, tier: 5,
    unlockLevel: 13, cost: 9000,
    colors: {
      bud: '#e06a9a', budLight: '#ffc4dc', budDark: '#a23d68', budSoft: '#f9dbe6', hair: '#ffd27a',
      leaf: '#5f9a70', leafDark: '#3f7355', leafLight: '#b2d8bd',
    },
  },
  starlight: {
    id: 'starlight', name: 'Starlight Silk', short: 'Starlight',
    tagline: 'Cool, dreamy, and slow to fade.',
    note: 'The rarest bloom in the seed box. It takes its time, then pays like a dream.',
    baseTime: 142, baseYield: 16, price: 80, demand: 0.5, tier: 6,
    unlockLevel: 17, cost: 20000,
    colors: {
      bud: '#6f7fd6', budLight: '#d9e2ff', budDark: '#404d9a', budSoft: '#e2e7fb', hair: '#f5efc8',
      leaf: '#568a8f', leafDark: '#396469', leafLight: '#a9d3d6',
    },
  },
};

export const WORKER_UPGRADES = ['grower', 'cashier', 'keeper', 'rider', 'onlinePacking'];
export const ROLLERY_UPGRADES = ['rollery', 'roller', 'jarRunner', 'jarRunner2', 'rollDecor', 'rollPet'];
export const KITCHEN_UPGRADES = ['kitchen', 'chef', 'sousChef', 'foodRider', 'kitchenDecor', 'kitchenPet'];
export const HEAD_SHOP_UPGRADES = ['headshop', 'headDrinks', 'headGlass', 'hsCashier', 'hsStocker', 'headDecor', 'headPet', 'headMascot'];
export const LOUNGE_UPGRADES = ['lounge', 'loungeDecor', 'loungeTreats', 'loungePet'];
export const COMFORT_UPGRADES = ['lamp', 'pots', 'bloom', 'jars', 'sign'];
export const PET_UPGRADES = ['sloth'];
export const DECOR_UPGRADES = ['lanterns', 'gallery', 'tank', 'jukebox'];
export const UPGRADE_ORDER = [...WORKER_UPGRADES, ...ROLLERY_UPGRADES, ...KITCHEN_UPGRADES, ...HEAD_SHOP_UPGRADES, ...LOUNGE_UPGRADES, ...COMFORT_UPGRADES, ...PET_UPGRADES, ...DECOR_UPGRADES];
export const MUSIC_TRACK_IDS = ['porch', 'lullaby', 'rainy', 'morning', 'embers'];

// Seconds one job takes at each worker level. Index 0 means no helper is hired yet.
export const GROWER_TRIM_SECONDS = [0, 6, 4, 2];
export const CASHIER_DELAY_SECONDS = [0, 5, 3, 1.5];
export const ROLLER_SECONDS = [0, 6, 5, 4, 3];
export const TEA_SECONDS = [0, 9, 6.5, 4, 3];
export const TEA_TIPS = [0, 3, 5, 8, 12];
export const TEA_XP_PER_CUP = 1;
export const JOINT_XP = 2;
export const JOINT_ORDER_MULT = 2;
export const ROLL_MIN = 1;
export const ROLL_MAX = 99;
// Rolling room: up to four rollers, each with a small tray of jars. Without a Jar Runner, each roller walks to the shop shelf for its own jars.
export const ROLLERY_SLOTS = 4;
export const ROLLERY_JAR_MAX = 6;
export const RUNNER_SPEED = [0, 22, 27, 33, 40];
export const RUNNER_CARRY = [0, 2, 3, 4, 5];
export const RUNNER_LEG_PX = 95;
export const RUNNER_GRAB_SECONDS = 0.6;
export const RUNNER_WALK_PX = [58, 84, 110, 136];
// Section pets work like little helpers: they make the crew in their room quicker.
export const ROLL_PET_SPEED = [0, 1.08, 1.16, 1.26];
export const KITCHEN_PET_SPEED = [0, 1.08, 1.16, 1.26];
export const HEAD_PET_SPEED = [0, 1.08, 1.16, 1.26];
export const HEAD_MASCOT_BONUS = [0, 0.05, 0.10, 0.15];
export const ROLL_DECOR_EFFECTS = ['Adds cozy decor', 'A little break nook with a table, chairs, an ashtray, and a jar of weed', 'A break nook, hanging planters, and a warm mushroom lamp', 'A break nook, planters, a mushroom lamp, a painted "breathe" sign, and fairy lights'];
export const KITCHEN_DECOR_EFFECTS = ['Adds cozy decor', 'Herb planters and a mushroom patch', 'Planters and paper star lanterns', 'Planters, star lanterns, and a low table with cushions'];
export const HEAD_DECOR_EFFECTS = ['Adds cozy decor', 'Fairy lights, a leafy plant, and a striped welcome mat', 'Fairy lights, plant, a tie-dye wall hanging, and a jar shelf', 'Fairy lights, plants, a wall hanging, a jar shelf, and paper lanterns'];
export const LOUNGE_DECOR_EFFECTS = ['Cozy touches', 'String lights, flower pots, and a gingham picnic cloth', 'String lights, paper lanterns, soft cushions, hanging plants, and a picnic cloth', 'All that, plus a glowing fire bowl, wind chimes, butterflies, and extra flowers'];
// Garden Lounge: a self-running patio. Guests arrive, take 2 to 3 cozy actions, then leave a tip.
export const LOUNGE_GUEST_MAX = 4;
// Four chairs sit in two pairs at the tables. Two more seats are on the bench by the tip jar.
export const LOUNGE_TABLE_SEATS = 4;
export const LOUNGE_BENCH_SEATS = 2;
export const LOUNGE_SEATS = LOUNGE_TABLE_SEATS + LOUNGE_BENCH_SEATS;
export const LOUNGE_ARRIVE_MS = 2600;
export const LOUNGE_SETTLE_MS = 1200;
export const LOUNGE_WALK_MS = 3500;
export const LOUNGE_LINGER_MS = 1600;
export const LOUNGE_LEAVE_MS = 3200;
export const LOUNGE_CHAT_WAIT_MS = 8000;
export const LOUNGE_ACTION_MS = { eat: 6500, drink: 5400, smoke: 6300, chat: 6200, feed: 5600, view: 5400, read: 6400 };
// Three nearby standing spots per walking action, so guests never share the same spot.
export const LOUNGE_ACTION_SPOTS = { feed: 3, smoke: 3, view: 3 };
export const LOUNGE_ACTION_NAMES = { eat: 'eating a treat', drink: 'sipping a drink', smoke: 'having a smoke', chat: 'chatting with a friend', feed: 'feeding the koi', view: 'enjoying the pond view', read: 'reading a book' };
// Bongo the lounge monkey peeks out of the tree, has a smoke, and drops coins in the tip jar.
export const LOUNGE_PET_INTERVAL_MS = [0, 22000, 16000, 11000];
export const LOUNGE_PET_COINS = [0, 5, 9, 15];
export const LOUNGE_PET_EFFECTS = ['No lounge pet yet', 'Bongo peeks out every 22s and leaves 5 coins in the tip jar', 'Bongo visits every 16s and leaves 9 coins in the tip jar', 'Bongo visits every 11s and leaves 15 coins in the tip jar'];
// Guests also add a little XP to your garden: one visit (a tip), one fish food cup, and each Bongo visit.
export const LOUNGE_XP = { visit: 8, cup: 4, pet: 4 };
export function loungePetIntervalMs(state) { return LOUNGE_PET_INTERVAL_MS[clamp(state?.upgrades?.loungePet || 0, 0, 3)] || 0; }
export function loungePetCoins(state) { return LOUNGE_PET_COINS[clamp(state?.upgrades?.loungePet || 0, 0, 3)] || 0; }
export function loungeBuilt(state) { return (state?.upgrades?.lounge || 0) > 0; }
export function loungeCupPrice(state) {
  const lvl = clamp(state?.upgrades?.loungeTreats || 0, 0, 3);
  return 6 + lvl * 3;
}
export function loungeTipCoins(state) {
  const lvl = clamp(state?.upgrades?.loungeTreats || 0, 0, 3);
  return 2 + lvl;
}
export function loungeGuestIntervalMs(state) {
  return 9600 - (state?.upgrades?.loungeTreats || 0) * 700;
}
export function loungeDecorLevel(state) { return state?.upgrades?.loungeDecor || 0; }
export const JOINT_QTY_RANGES = {
  lemon: [1, 3], lavender: [1, 3], peach: [1, 2], mint: [1, 3], midnight: [1, 2], ember: [1, 2], golden: [1, 2], frost: [1, 2], berry: [1, 2], starlight: [1, 2],
};

export const RIDER_TRIP_SECONDS = [0, 14, 11, 8, 7];
export const RIDER_CAPACITY = [0, 1, 2, 3, 4];
export const RIDER_PARCEL_MAX = 4;
export const RIDER_AUTO_PACK_LEVEL = 4;
export const AUTO_PACK_SECONDS = 3;
// Online packing: the Counter Cashier walks a parcel from the counter to the rack, then walks back.
export const CASHIER_PACK_SECONDS = 3;
export const CASHIER_PACK_GAP_SECONDS = 3;
export const ONLINE_SLOTS = 2;
export const ONLINE_ORDER_MULTS = [1.9, 2.0, 2.1];
export const PET_TIP = 1;
export const PET_TIP_BY_LEVEL = [0, 1, 2, 3, 5];
export const PET_TIP_SECONDS = { sloth: 22 };
// Snooze naps in his bed now and then. A sleeping sloth cannot be petted, so no tip is earned during a nap.
export const PET_SLEEP_SECONDS = { sloth: { first: 22, nap: 10, every: 40 } };

// Garden kitchen: the chef walks between stations, and each station job takes time.
export const KITCHEN_ORDER_SLOTS = 2;
export const KITCHEN_BOX_MAX = 6;
export const KITCHEN_GRAB_SECONDS = 0.7;
export const CHEF_SPEED = [0, 20, 25, 31, 38, 46];
export const CHEF_COOK_MULT = [0, 1, 0.8, 0.64, 0.5, 0.42];
export const SOUS_SPEED = [0, 24, 30, 37, 45];
export const SOUS_PREP_MULT = [0, 0.7, 0.52, 0.38, 0.28];
export const SOUS_PACK_MULT = [0, 0.64, 0.46, 0.32, 0.24];
export const FOOD_RIDER_CAPACITY = [0, 1, 2, 3, 4];
export const FOOD_RIDER_TRIP_SECONDS = [0, 16, 13, 10, 8];
// Walk distances between kitchen stops, in room pixels at level 1 speed.
export const KITCHEN_LEGS = {
  shelf: 60, gate: 18,
  gatePrep: 84, gateOven: 78, gateStove: 76, gatePack: 72,
  prepOven: 26, prepStove: 42, prepPack: 46,
  ovenStove: 34, ovenPack: 44, stovePack: 36, packCrate: 10,
};
export const DISH_ORDER = ['brownies', 'pancakes', 'burger'];
export const DISHES = {
  brownies: { id: 'brownies', name: 'Brownies', one: 'brownie', icon: 'brownie', buds: 2, steps: [{ station: 'prep', sec: 1.8 }, { station: 'oven', sec: 3.6 }, { station: 'pack', sec: 1.4 }] },
  pancakes: { id: 'pancakes', name: 'Pancakes', one: 'pancake', icon: 'pancake', buds: 2, steps: [{ station: 'prep', sec: 1.6 }, { station: 'stove', sec: 3.0 }, { station: 'pack', sec: 1.3 }] },
  burger: { id: 'burger', name: 'Burgers', one: 'burger', icon: 'burger', buds: 3, steps: [{ station: 'prep', sec: 2.0 }, { station: 'oven', sec: 2.2 }, { station: 'stove', sec: 2.8 }, { station: 'pack', sec: 1.4 }] },
};
export const KITCHEN_STEP_LABELS = {
  fetch: 'Fetching a jar', prep: 'At the prep counter', oven: 'In the oven', stove: 'On the stove', pack: 'Packing a box',
};

// ---------- Head shop: shelves, a drink machine, a glass case, and a truck ----------
// Guests pick items from the fixtures they can reach, carry them to the counter, and pay the cashier.
// The stocker unloads trucks to the back room and fills a fixture again when its count reaches 0.
export const HEAD_TRUCK_ORDER_AT = 48;
export const HEAD_STORAGE_CAP = 160;
export const HEAD_TRUCK_DELAY_MS = 30000;
export const HEAD_GUEST_MAX = 3;
export const HEAD_PATIENCE_MS = 12000;
// Guests walk the shop at the same speed as the shop customers, in room pixels per second.
export const HEAD_GUEST_SPEED = 24;
// A pause at each shelf while the guest looks at the stock, in milliseconds.
export const HEAD_GUEST_LOOK_MS = 600;
// Every head shop sale also adds shop reputation: one point for every two items sold.
export const HEAD_XP_PER_ITEM = 3;
export const HEAD_SALE_TIP = 4;
export const HEAD_CASHIER_MS = [0, 6000, 4000, 3200, 2400];
export const HEAD_CASHIER_REGISTERS = [0, 1, 1, 1, 2];
export const HEAD_STOCKER_CARRY = [0, 1, 2, 2, 3];
export const HEAD_STOCKER_SPEED = [0, 1, 1, 1.25, 1.25];
export const HEAD_STOCKER_DISCOUNT = 0.15;
export const HEAD_ITEMS = {
  papers: { id: 'papers', name: 'Rolling papers', short: 'Papers', fixture: 'papers', price: 30, icon: 'papers' },
  cones: { id: 'cones', name: 'Cones', short: 'Cones', fixture: 'papers', price: 40, icon: 'papers' },
  wraps: { id: 'wraps', name: 'Hemp wraps', short: 'Wraps', fixture: 'papers', price: 50, icon: 'papers' },
  lighter: { id: 'lighter', name: 'Lighter', short: 'Lighter', fixture: 'lighters', price: 35, icon: 'lighter' },
  lemonade: { id: 'lemonade', name: 'Infused lemonade', short: 'Lemonade', fixture: 'drinks', price: 70, icon: 'drink' },
  lavtea: { id: 'lavtea', name: 'Lavender iced tea', short: 'Iced tea', fixture: 'drinks', price: 80, icon: 'drink' },
  peachfizz: { id: 'peachfizz', name: 'Peach fizz', short: 'Peach fizz', fixture: 'drinks', price: 90, icon: 'drink' },
  pipe: { id: 'pipe', name: 'Hand pipe', short: 'Pipe', fixture: 'glass', price: 200, icon: 'bong' },
  grinder: { id: 'grinder', name: 'Grinder', short: 'Grinder', fixture: 'glass', price: 300, icon: 'bong' },
  beaker: { id: 'beaker', name: 'Beaker bong', short: 'Beaker', fixture: 'glass', price: 500, icon: 'bong' },
  bubble: { id: 'bubble', name: 'Bubble bong', short: 'Bubble', fixture: 'glass', price: 800, icon: 'bong' },
};
export const HEAD_ITEM_ORDER = ['papers', 'cones', 'wraps', 'lighter', 'lemonade', 'lavtea', 'peachfizz', 'pipe', 'grinder', 'beaker', 'bubble'];
// Each fixture holds a total count. One fill draws this mix from the back room, up to the fixture's size.
export const HEAD_FIXTURES = {
  papers: { id: 'papers', name: 'Paper shelf', short: 'Papers', icon: 'papers', capacity: 24, fill: { papers: 12, cones: 6, wraps: 6 } },
  lighters: { id: 'lighters', name: 'Lighter spinner', short: 'Lighters', icon: 'lighter', capacity: 12, fill: { lighter: 12 } },
  drinks: { id: 'drinks', name: 'Drink machine', short: 'Drinks', icon: 'drink', capacity: 18, fill: { lemonade: 6, lavtea: 6, peachfizz: 6 } },
  glass: { id: 'glass', name: 'Glass display', short: 'Glass', icon: 'bong', capacity: 8, fill: { pipe: 3, grinder: 2, beaker: 2, bubble: 1 } },
};
export const HEAD_FIXTURE_ORDER = ['papers', 'lighters', 'drinks', 'glass'];
// One shared restock truck feeds every shelf and item. There is no per-shelf load choice.
export const HEAD_LOADS = {
  mixed: {
    id: 'mixed', name: 'Shop restock', short: 'Restock', price: 2000, units: 112,
    desc: 'One shared restock for every shelf and item.',
  },
};
export const HEAD_START_STOCK = 96;
export const ONLINE_QTY_RANGES = {
  lemon: [1, 4], lavender: [1, 3], peach: [1, 3], mint: [1, 3], midnight: [1, 2], ember: [1, 2], golden: [1, 2], frost: [1, 2], berry: [1, 2], starlight: [1, 2],
};

export const UPGRADES = {
  grower: {
    name: 'Greenhouse Grower', icon: 'shears', max: 3, reqLevel: 3, reqLevels: [3, 5, 7],
    costs: [190, 480, 1100],
    tagline: 'A helper who trims ripe plants for you, even while you are away.',
    effect: (lvl) => (lvl > 0 ? `Auto-trims after ${GROWER_TRIM_SECONDS[lvl]}s` : 'Auto-trims when hired'),
  },
  cashier: {
    name: 'Counter Cashier', icon: 'bell', max: 3, reqLevel: 4, reqLevels: [4, 6, 8],
    costs: [260, 620, 1400],
    tagline: 'A friendly face who packs ready orders at the counter.',
    effect: (lvl) => (lvl > 0 ? `Fills orders in ${CASHIER_DELAY_SECONDS[lvl]}s` : 'Auto-fills when hired'),
  },
  rollery: {
    name: 'Rolling Room', shortName: 'Rolling Room', icon: 'joint', max: 1, reqLevel: 5, costs: [700], ownedLabel: 'Built',
    tagline: 'Build a cozy rolling room beside the shop with its own path and rolling tables.',
    effect: (lvl) => (lvl > 0 ? 'Rolling room is open' : 'Opens the rolling room'),
    welcome: 'The Rolling Room is built! Hire Joint Rollers in Upgrades to start rolling.',
  },
  roller: {
    name: 'Joint Rollers', shortName: 'Roller', icon: 'joint', max: 4, reqLevels: [5, 7, 9, 11],
    costs: [340, 820, 1900, 3600], requires: ['rollery'],
    tagline: 'A steady hand at a rolling table. Each level hires one more roller, up to four. A roller with no Jar Runner walks to the shop shelf for its own jars.',
    effect: (lvl) => (lvl > 0 ? `${lvl} roller${lvl === 1 ? '' : 's'} · 1 joint in ${ROLLER_SECONDS[lvl]}s` : 'Hires your first Joint Roller'),
  },
  jarRunner: {
    name: 'Jar Runner', shortName: 'Jar Runner', icon: 'jar', max: 4, reqLevels: [5, 7, 9, 11],
    costs: [420, 980, 2200, 4200], requires: ['rollery', 'roller'],
    tagline: 'Takes over jar runs from your rollers: fetches from the shop shelf and keeps every tray stocked, so rollers can stay at their tables.',
    effect: (lvl) => (lvl > 0 ? `Fetches ${RUNNER_CARRY[lvl]} jar${RUNNER_CARRY[lvl] === 1 ? '' : 's'} a trip · quicker runs` : 'Fetches jars for the rollers when hired'),
  },
  jarRunner2: {
    name: 'Second Jar Runner', shortName: 'Runner 2', icon: 'jar', max: 1, reqLevel: 9, costs: [2600], requires: ['rollery', 'roller', 'jarRunner'], ownedLabel: 'Hired',
    tagline: 'A second runner who shares the jar trips. Two runners fetch from the shop shelf at the same time, so every tray stays full.',
    effect: (lvl) => (lvl > 0 ? 'Two Jar Runners fetch jars together' : 'Adds a second Jar Runner'),
    welcome: 'A second Jar Runner joined the rolling room! Two runners now fetch jars side by side.',
  },
  rollDecor: {
    name: 'Rolling Room Decor', shortName: 'Rolling Decor', icon: 'lantern', max: 3, reqLevels: [6, 8, 10],
    costs: [260, 520, 980], requires: ['rollery'],
    tagline: 'Cozy touches for the rolling room: a break nook with a table, chairs, and a jar of weed, hanging planters, a warm mushroom lamp, a painted "breathe" sign, and fairy lights.',
    effect: (lvl) => ROLL_DECOR_EFFECTS[clamp(lvl, 0, 3)],
    welcome: 'A little break nook now sits in the rolling room: a table, chairs, an ashtray, and a jar of weed.',
  },
  rollPet: {
    name: 'Puff the Rolling Pup', shortName: 'Puff', icon: 'pets', max: 3, reqLevels: [6, 8, 10],
    costs: [480, 1100, 2300], requires: ['rollery'],
    tagline: 'A sleepy shop dog who curls up by the rolling tables. Her calm mood keeps rollers and the runner quick.',
    effect: (lvl) => (lvl > 0 ? `Rolling crew +${Math.round((ROLL_PET_SPEED[lvl] - 1) * 100)}% speed` : 'Speeds up the rolling crew'),
    welcome: 'Puff the pup moved into the rolling room! The rolling crew works faster.',
  },
  keeper: {
    name: 'Tea Keeper', icon: 'teacup', max: 4, reqLevel: 6, reqLevels: [6, 8, 10, 14],
    costs: [420, 1000, 2300, 5200],
    tagline: 'Keeps a warm pot on for visitors. Every cup earns a small tip.',
    effect: (lvl) => (lvl > 0 ? `+${TEA_TIPS[lvl]} coins every ${TEA_SECONDS[lvl]}s` : 'Pours tea when hired'),
  },
  rider: {
    name: 'Delivery Rider', icon: 'bike', max: 4, reqLevel: 7, reqLevels: [7, 9, 11, 12],
    costs: [560, 1300, 2900, 26000],
    tagline: 'A cheerful courier who bikes online orders to faraway friends. At top level he packs ready parcels by himself.',
    effect: (lvl) => {
      if (lvl <= 0) return 'Delivers online orders when hired';
      const base = `Carries ${RIDER_CAPACITY[lvl]} parcel${RIDER_CAPACITY[lvl] === 1 ? '' : 's'} · ${RIDER_TRIP_SECONDS[lvl]}s round trip`;
      return lvl >= RIDER_AUTO_PACK_LEVEL ? `${base} · Auto-packs orders` : base;
    },
  },
  onlinePacking: {
    name: 'Online Packing', shortName: 'Online Packing', icon: 'parcel', max: 1, reqLevel: 8, costs: [900], requires: ['cashier', 'rider'],
    tagline: 'Your Counter Cashier also packs ready online orders and carries them to the rack for the Delivery Rider.',
    effect: (lvl) => (lvl > 0 ? 'Cashier carries parcels to the rack' : 'Cashier packs online orders when bought'),
    welcome: 'Your Counter Cashier now packs ready online orders and carries them to the rack for the Delivery Rider!',
  },
  kitchen: {
    name: 'Garden Kitchen', shortName: 'Kitchen', icon: 'kitchen', max: 1, reqLevel: 8, costs: [1500], ownedLabel: 'Built',
    tagline: 'Build a sunny outdoor kitchen beside the shop.',
    effect: (lvl) => (lvl > 0 ? 'Kitchen yard is open' : 'Opens the outdoor kitchen'),
    welcome: 'The Garden Kitchen is built! Hire a Head Chef in Upgrades to start cooking.',
  },
  chef: {
    name: 'Head Chef', shortName: 'Head Chef', icon: 'chef', max: 5, reqLevels: [8, 9, 10, 11, 14],     costs: [900, 1900, 3600, 6200, 60000], requires: ['kitchen'],
    tagline: 'Cooks infused treats to order. Walks from the jar shelf to each station: prep, oven, stove, and pack.',
    effect: (lvl) => (lvl > 0 ? `Station time ${Math.round(CHEF_COOK_MULT[lvl] * 100)}% · quicker walks` : 'Cooks food orders when hired'),
  },
  sousChef: {
    name: 'Assistant Chef', shortName: 'Assistant', icon: 'sous', max: 4, reqLevels: [9, 10, 11, 16],     costs: [1500, 3000, 5600, 55000], requires: ['kitchen', 'chef'],
    tagline: 'Fetches the right jar from the shop shelf, then handles prep and packing so the chef can stay at the oven and stove.',
    effect: (lvl) => (lvl > 0 ? `Prep and pack ${Math.round((1 - SOUS_PREP_MULT[lvl]) * 100)}% faster` : 'Fetches jars and helps prep and pack'),
  },
  foodRider: {
    name: 'Kitchen Courier', shortName: 'Courier', icon: 'courier', max: 4, reqLevels: [9, 10, 11, 15],     costs: [1100, 2300, 4400, 45000], requires: ['kitchen', 'chef'],
    tagline: 'A cheerful courier who carries boxed treats from the kitchen to hungry friends.',
    effect: (lvl) => {
      if (lvl <= 0) return 'Delivers food boxes when hired';
      return `Carries ${FOOD_RIDER_CAPACITY[lvl]} box${FOOD_RIDER_CAPACITY[lvl] === 1 ? '' : 'es'} · ${FOOD_RIDER_TRIP_SECONDS[lvl]}s round trip`;
    },
  },
  kitchenDecor: {
    name: 'Kitchen Garden Decor', shortName: 'Kitchen Decor', icon: 'bloom', max: 3, reqLevels: [8, 10, 11],
    costs: [380, 760, 1400], requires: ['kitchen'],
    tagline: 'Herb planters, paper star lanterns, and a low table with cushions to make the kitchen yard feel like home.',
    effect: (lvl) => KITCHEN_DECOR_EFFECTS[clamp(lvl, 0, 3)],
    welcome: 'Herb planters and a little mushroom patch now sit by the kitchen counter.',
  },
  kitchenPet: {
    name: 'Muffin the Kitchen Cat', shortName: 'Muffin', icon: 'cat', max: 3, reqLevels: [8, 10, 11],
    costs: [520, 1200, 2500], requires: ['kitchen'],
    tagline: 'A chubby black cat with big shiny eyes who naps in her own little bed by the oven. The kitchen crew works quicker while she purrs.',
    effect: (lvl) => (lvl > 0 ? `Kitchen crew +${Math.round((KITCHEN_PET_SPEED[lvl] - 1) * 100)}% speed` : 'Speeds up the kitchen crew'),
    welcome: 'Muffin the kitchen cat moved in! The kitchen crew works faster.',
  },
  headshop: {
    name: 'Head Shop', shortName: 'Head Shop', icon: 'store', max: 1, reqLevel: 10, costs: [2400], ownedLabel: 'Built',
    tagline: 'Open a head shop beside the greenhouse. Guests pick items from the shelves and machines, then pay at the counter.',
    effect: (lvl) => (lvl > 0 ? 'The head shop is open' : 'Opens the head shop'),
    welcome: 'The Head Shop is open! Hire a Head Shop Cashier and Stocker in Upgrades. A free starter stock case waits in the back room.',
  },
  headDrinks: {
    name: 'Drink Machine', shortName: 'Drink Machine', icon: 'drink', max: 1, reqLevel: 11, costs: [1300], requires: ['headshop'], ownedLabel: 'In place',
    tagline: 'A cold machine full of infused lemonade, lavender iced tea, and peach fizz.',
    effect: (lvl) => (lvl > 0 ? 'Holds 18 cold cans' : 'Adds the drink machine'),
    welcome: 'The drink machine is plugged in. It holds 18 cans and brings in more guests.',
  },
  headGlass: {
    name: 'Glass Display', shortName: 'Glass Display', icon: 'bong', max: 1, reqLevel: 12, costs: [2200], requires: ['headshop'], ownedLabel: 'In place',
    tagline: 'A glass case with hand pipes, grinders, and bongs. Big tickets that sell slowly.',
    effect: (lvl) => (lvl > 0 ? 'Holds 8 glass pieces' : 'Adds the glass display'),
    welcome: 'The glass display is set up. Guests can now pick hand pipes, grinders, and bongs.',
  },
  hsCashier: {
    name: 'Head Shop Cashier', shortName: 'Shop Cashier', icon: 'register', max: 4, reqLevels: [10, 11, 13, 15], costs: [600, 1200, 2300, 4200], requires: ['headshop'],
    tagline: 'Rings up guests at the head shop counter. Each level makes the line move faster and adds a perk.',
    effect: (lvl) => {
      if (lvl <= 0) return 'Rings up guests when hired';
      if (lvl === 1) return `1 register · ${HEAD_CASHIER_MS[1] / 1000}s a sale`;
      if (lvl === 2) return `1 register · ${HEAD_CASHIER_MS[2] / 1000}s a sale`;
      if (lvl === 3) return `${HEAD_CASHIER_MS[3] / 1000}s a sale · 1 in 3 sales adds a small item`;
      return `2 registers · ${HEAD_CASHIER_MS[4] / 1000}s a sale · +${HEAD_SALE_TIP} coin tip`;
    },
  },
  hsStocker: {
    name: 'Head Shop Stocker', shortName: 'Stocker', icon: 'box', max: 4, reqLevels: [10, 11, 13, 15], costs: [500, 1100, 2100, 3800], requires: ['headshop'],
    tagline: 'Unloads trucks, fills the back room, and restocks a shelf or machine when it runs out.',
    effect: (lvl) => {
      if (lvl <= 0) return 'Unloads trucks and fills shelves when hired';
      if (lvl === 1) return 'Carries 1 box a trip';
      if (lvl === 2) return 'Carries 2 boxes a trip';
      if (lvl === 3) return '2 boxes a trip · walks faster · fills glass first';
      return '3 boxes a trip · truck loads cost 15% less';
    },
  },
  headDecor: {
    name: 'Head Shop Decor', shortName: 'Shop Decor', icon: 'lantern', max: 3, reqLevels: [10, 12, 14],
    costs: [380, 760, 1400], requires: ['headshop'],
    tagline: 'Cozy touches for the head shop: warm fairy lights, leafy plants, a tie-dye wall hanging, a little jar shelf, and paper lanterns.',
    effect: (lvl) => HEAD_DECOR_EFFECTS[clamp(lvl, 0, 3)],
    welcome: 'Warm fairy lights, a leafy plant, and a striped welcome mat now dress the head shop.',
  },
  headPet: {
    name: 'Nibbles the Shop Hamster', shortName: 'Nibbles', icon: 'hamster', max: 3, reqLevels: [10, 12, 14],
    costs: [640, 1400, 2800], requires: ['headshop'],
    tagline: 'A plump little hamster in a blue knit beanie who lives in the head shop. He has his own bed by the counter, takes smoke breaks now and then, and keeps the head shop crew moving.',
    effect: (lvl) => (lvl > 0 ? `Head shop crew +${Math.round((HEAD_PET_SPEED[lvl] - 1) * 100)}% speed` : 'Speeds up the head shop crew'),
    welcome: 'Nibbles the hamster moved in! His bed is by the counter, and the head shop crew works faster.',
  },
  headMascot: {
    name: 'Dancing Joint Mascot', shortName: 'Mascot', icon: 'mascot', max: 3, reqLevels: [10, 12, 14],
    costs: [720, 1600, 3200], requires: ['headshop'],
    tagline: 'A cheerful dancing joint with a big smiling face who walks around the head shop. His happy dance adds extra coins to every sale.',
    effect: (lvl) => (lvl > 0 ? `Head shop sales +${Math.round(HEAD_MASCOT_BONUS[lvl] * 100)}% coins` : 'Adds coins to every head shop sale'),
    welcome: 'The Dancing Joint Mascot moved in! He dances around the head shop and adds 5% to every sale.',
  },
  lounge: {
    name: 'Garden Lounge', shortName: 'Lounge', icon: 'lantern', max: 1, reqLevel: 11, costs: [2200], ownedLabel: 'Built',
    tagline: 'Build a cozy golden-hour patio behind the shop with a koi pond, fish food machine, and tip jar. Guests relax on their own, leave tips, and add a little XP and shop reputation.',
    effect: (lvl) => (lvl > 0 ? 'The Garden Lounge is open' : 'Opens the Garden Lounge'),
    welcome: 'The Garden Lounge is open! Guests will wander in, feed the koi, relax, drop tips in the jar, and add a little XP and shop reputation.',
  },
  loungeDecor: {
    name: 'Lounge Decor', shortName: 'Lounge Decor', icon: 'lantern', max: 3, reqLevels: [11, 13, 15], costs: [360, 760, 1500], requires: ['lounge'],
    tagline: 'String lights, paper lanterns, soft cushions, flowers, hanging plants, and a warm fire bowl for the patio.',
    effect: (lvl) => LOUNGE_DECOR_EFFECTS[clamp(lvl, 0, 3)],
    welcome: 'Warm string lights, flower pots, and a gingham picnic cloth now dress the Garden Lounge.',
  },
  loungeTreats: {
    name: 'Lounge Treats', shortName: 'Lounge Treats', icon: 'fish', max: 3, reqLevels: [11, 13, 15], costs: [440, 920, 1800], requires: ['lounge'],
    tagline: 'Fancier fish food cups and a nicer tip jar. Guests also come a little more often.',
    effect: (lvl) => {
      if (lvl <= 0) return 'Fish food cups: 6 coins · tips: 2 coins';
      if (lvl === 1) return 'Fish food cups: 9 coins · tips: 3 coins · guests come a little more often';
      if (lvl === 2) return 'Fish food cups: 12 coins · tips: 4 coins · more koi feeding · guests come more often';
      return 'Fish food cups: 15 coins · tips: 5 coins · guests come most often';
    },
    welcome: 'Lounge Treats upgraded! Fish food cups now earn 9 coins and tips give 3 coins.',
  },
  loungePet: {
    name: 'Bongo the Lounge Monkey', shortName: 'Bongo', icon: 'pets', max: 3, reqLevels: [11, 13, 15], costs: [700, 1500, 3000], requires: ['lounge'],
    tagline: 'A little monkey who lives in the lounge tree. He pops out now and then for a smoke and leaves coins in the tip jar.',
    effect: (lvl) => LOUNGE_PET_EFFECTS[clamp(lvl, 0, 3)],
    welcome: 'Bongo the monkey moved into the lounge tree! He peeks out to smoke and leaves 5 coins in the tip jar.',
  },
  lamp: {
    name: 'Sun Ring', icon: 'sun', max: 12, reqLevel: 1, reqLevels: [1, 1, 1, 1, 1, 1, 1, 1, 13, 15, 17, 19],
    costs: [35, 70, 130, 230, 400, 680, 1100, 1750, 16000, 28000, 46000, 75000],
    tagline: 'A round halo lamp that glows warm and speeds up every plant.',
    effect: (lvl) => `+${lvl * 20}% grow speed`,
  },
  pots: {
    name: 'Cozy Pots', icon: 'pot', max: 3, reqLevel: 1,
    costs: [75, 250, 740],
    tagline: 'Make room for another friend on the bench.',
    effect: (lvl) => `${STARTING_POTS + lvl} pots on the bench`,
  },
  bloom: {
    name: 'Bloom Tonic', icon: 'bloom', max: 10, reqLevel: 1, reqLevels: [1, 1, 1, 1, 1, 1, 14, 16, 18, 20],
    costs: [55, 115, 220, 400, 700, 1200, 12000, 21000, 36000, 60000],
    tagline: 'A little extra love in the watering can.',
    effect: (lvl) => `${lvl === 1 ? '+1 bud' : `+${lvl} buds`} per harvest`,
  },
  jars: {
    name: 'Pretty Jars', icon: 'jar', max: 9, reqLevel: 1, reqLevels: [1, 1, 1, 1, 1, 12, 16, 17, 19],
    costs: [45, 100, 210, 410, 760, 9000, 18000, 34000, 60000],
    tagline: 'Tie-dye labels and wax seals on your jars. A nicer shelf means a better quick-sell price.',
    effect: (lvl) => `+${lvl * 10}% jar coins`,
  },
  sign: {
    name: 'Hand-Painted Sign', icon: 'sign', max: 9, reqLevel: 1, reqLevels: [1, 1, 1, 1, 1, 12, 15, 18, 19],
    costs: [50, 115, 240, 470, 860, 11000, 21000, 38000, 65000],
    tagline: 'A sun-painted wooden sign. Neighbors spot your orders and pay a little extra.',
    effect: (lvl) => `+${lvl * 15}% order coins`,
  },
  sloth: {
    name: 'Snooze the Sloth', icon: 'sloth', max: 4, reqLevel: 5, reqLevels: [5, 8, 11, 14], costs: [620, 1500, 3200, 6500],
    tagline: 'A slow, smiley sloth who takes the long way around the shop. He naps in his own little bed now and then, and each level brings bigger pet tips.',
    effect: (lvl) => (lvl > 0 ? `Pet tips: +${PET_TIP_BY_LEVEL[Math.min(lvl, PET_TIP_BY_LEVEL.length - 1)]} coin${PET_TIP_BY_LEVEL[Math.min(lvl, PET_TIP_BY_LEVEL.length - 1)] === 1 ? '' : 's'} · naps in his bed` : 'Guests pet him for a 1 coin tip'),
    welcome: 'Snooze the sloth moved in! Guests will pet him for a 1 coin tip.',
  },
  lanterns: {
    name: 'Tie-Dye Lanterns', icon: 'lantern', max: 1, reqLevel: 2, costs: [180], ownedLabel: 'In place',
    tagline: 'Soft tie-dye paper lanterns that sway and glow in amber, rose, and sage over the greenhouse.',
    effect: (lvl) => (lvl > 0 ? 'Swaying in amber, rose, and sage' : 'A warm glow for the room'),
    welcome: 'Tie-dye lanterns now sway and glow over the greenhouse.',
  },
  gallery: {
    name: 'Macramé Wall', icon: 'art', max: 1, reqLevel: 4, costs: [380], ownedLabel: 'In place',
    tagline: 'A woven wall hanging, sun and mushroom prints, and a trailing pothos for the shop wall.',
    effect: (lvl) => (lvl > 0 ? 'Weaving and art on the shop wall' : 'Adds macramé and art to the shop wall'),
    welcome: 'The macramé wall is up. A woven hanging, sun and mushroom prints, and a trailing pothos now dress the shop wall.',
  },
  tank: {
    name: 'Zen Water Garden', icon: 'fish', max: 1, reqLevel: 6, costs: [780], ownedLabel: 'In place',
    tagline: 'A little glass pond with two fish, bamboo, river stones, and a floating lotus.',
    effect: (lvl) => (lvl > 0 ? 'Two fish swim by the bamboo and lotus' : 'Adds a zen water garden to the shop'),
    welcome: 'A zen water garden joined the shop. Two little fish swim between bamboo and lotus.',
  },
  jukebox: {
    name: 'Vinyl Lounge', icon: 'music', max: 1, reqLevel: 8, costs: [1150], ownedLabel: 'In place',
    tagline: 'A record player corner with a lava lamp and a shag rug, playing soft tunes while you run the shop.',
    effect: (lvl) => (lvl > 0 ? 'Spinning soft tunes by the lava lamp' : 'Adds a vinyl corner to the shop'),
    welcome: 'The vinyl lounge is in. A record player, lava lamp, and shag rug now warm the corner. Pick a track in Settings.',
  },
};

// Saved customers keep their look. Older saves find it again by the customer's name.
function customerLook(src) {
  if (src && src.look !== null && src.look !== undefined && Number.isFinite(Number(src.look))) return wholeNumber(src.look, 0, 0, 11);
  const byName = src && typeof src.name === 'string' ? CUSTOMERS.find((c) => c.name === src.name) : null;
  return byName ? byName.look : 0;
}

// Each neighbor has a fixed look (0-11) that matches one palette in the shop room, so their picture and the person at the door match.
export const CUSTOMERS = [
  { name: 'Maple', emoji: '🦊', color: '#f8d7b9', look: 0 },
  { name: 'Fern', emoji: '🐢', color: '#d5e8c7', look: 1 },
  { name: 'Pip', emoji: '🐰', color: '#f7d6cf', look: 2 },
  { name: 'Juniper', emoji: '🦉', color: '#ded4f0', look: 3 },
  { name: 'Otis', emoji: '🐻', color: '#f5dfb2', look: 4 },
  { name: 'Clover', emoji: '🐹', color: '#f3d1c0', look: 5 },
  { name: 'Sage', emoji: '🐱', color: '#cfe6df', look: 6 },
  { name: 'Basil', emoji: '🦌', color: '#e8dcc1', look: 7 },
  { name: 'Wren', emoji: '🐦', color: '#d8e3f1', look: 8 },
  { name: 'Poppy', emoji: '🐸', color: '#d9ebc4', look: 9 },
  { name: 'Moss', emoji: '🦥', color: '#d3e2cd', look: 10 },
  { name: 'Honey', emoji: '🐝', color: '#fbe4ad', look: 11 },
];

// Special guests are familiar faces who stop by now and then for a normal order. They are not VIPs:
// no big basket, no tip, and no guest book entry. Each one has its own look in the room and on cards.
export const SPECIAL_GUEST_CHANCE = 0.12;
export const SPECIAL_GUESTS = [
  { id: 'bmo', name: 'BMO', short: 'BMO', role: 'Game console buddy', emoji: '🎮', color: '#bfe8de', note: 'for a cozy game night' },
  { id: 'link', name: 'Link', short: 'Link', role: 'Hero of Hyrule', emoji: '🗡️', color: '#d7e8c4', note: 'for the road to the next shrine' },
  { id: 'yoda', name: 'Yoda', short: 'Yoda', role: 'Wise Jedi master', emoji: '🌿', color: '#d6ebc8', note: 'a calm evening, he seeks' },
  { id: 'cheech-chong', name: 'Cheech & Chong', short: 'Cheech & Chong', role: 'Comedy duo', emoji: '💨', color: '#f3dfb6', note: 'for a long, laughing afternoon' },
  { id: 'mordecai-rigby', name: 'Mordecai & Rigby', short: 'Mordecai & Rigby', role: 'Grounds crew', emoji: '🐦', color: '#d5e5f5', note: 'for a break from work' },
  { id: 'steamboat-mickey', name: 'Steamboat Mickey', short: 'Steamboat Mickey', role: 'Riverboat captain', emoji: '🚢', color: '#e8e5dc', note: 'for the riverboat crew' },
];
const SPECIAL_GUEST_BY_ID = Object.fromEntries(SPECIAL_GUESTS.map((guest) => [guest.id, guest]));
export function getSpecialGuest(id) {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(SPECIAL_GUEST_BY_ID, id) ? SPECIAL_GUEST_BY_ID[id] : null;
}
// Only one special guest visits at a time across counter orders, kitchen orders, the head shop, and the lounge.
function specialGuestActive(state, others = []) {
  if (others.some((o) => o && !o.pending && o.specialId)) return true;
  if ((state.orders || []).some((o) => o && !o.pending && o.specialId)) return true;
  if ((state.kitchen?.orders || []).some((o) => o && !o.pending && o.specialId)) return true;
  if ((state.head?.guests || []).some((g) => g && g.specialId)) return true;
  return (state.lounge?.guests || []).some((g) => g && g.specialId);
}

// VIP guests are special characters who drop in now and then. They order more and leave a nice tip.
// Two of them only visit in their market season. After enough visits a VIP becomes a regular and shares a small perk.
export const VIP_CHANCE = 0.16;
export const VIP_MIN_LEVEL = 2;
export const VIP_REGULAR_VISITS = 3;
export const VIPS = [
  { id: 'mc-haze', name: 'MC Haze', role: 'Gangster rapper', emoji: '🎤', color: '#e6d9f2', season: null, note: 'for the whole crew tonight', tipLine: 'Keep the change, boss.', perk: { id: 'orderCoins', amount: 0.10, label: '+10% order coins' } },
  { id: 'sir-sterling', name: 'Sir Sterling', role: 'Rich businessman', emoji: '💼', color: '#f7e6b0', season: null, note: 'for my penthouse party', tipLine: 'A pleasure doing business.', perk: { id: 'sellPrice', amount: 0.10, label: '+10% jar and joint sales' } },
  { id: 'willie-pines', name: 'Willie Pines', role: 'Country legend', emoji: '🎸', color: '#f4d8c4', season: null, note: 'for the tour bus', tipLine: 'Much obliged, friend.', perk: { id: 'teaTip', amount: 1, label: '+1 coin from every cup of tea' } },
  { id: 'snoop-bud', name: 'Snoop Bud', role: 'West Coast rapper', emoji: '🕶️', color: '#d4ecd2', season: null, note: 'for the west side cookout', tipLine: 'That was smooth. Real smooth.', perk: { id: 'orderXp', amount: 0.10, label: '+10% order XP' } },
  { id: 'dr-beak', name: 'Dr. Beak', role: 'Plague doctor', emoji: '🕯️', color: '#e5e0ea', season: null, note: 'for my patients. Do not ask.', tipLine: 'Your shop is safe from the plague. For now.', perk: { id: 'growSpeed', amount: 0.05, label: 'Plants grow 5% faster' } },
  { id: 'prof-pockets', name: 'Professor Pockets', role: 'Super nerd', emoji: '🤓', color: '#dbe9f7', season: null, note: 'for the science fair after-party', tipLine: 'Statistically, your shop is the best in town.', perk: { id: 'harvestXp', amount: 0.15, label: '+15% harvest XP' } },
  { id: 'sol-breeze', name: 'Sol Breeze', role: 'Beach DJ', emoji: '🏄', color: '#cfeaf2', season: 'summer', note: 'for the beach bonfire', tipLine: 'Stay cool, shopkeep.', perk: { id: 'tipBonus', amount: 0.15, label: '+15% VIP tips' } },
  { id: 'frost-finn', name: 'Frosty Finn', role: 'Snow bard', emoji: '⛄', color: '#e3f0fa', season: 'winter', note: 'for the ski lodge', tipLine: 'Warm hands, warm heart.', perk: { id: 'sellPrice', amount: 0.10, label: '+10% jar and joint sales' } },
];
const VIP_BY_ID = Object.fromEntries(VIPS.map((vip) => [vip.id, vip]));
export const ANNUAL_VIPS = VIPS.filter((vip) => !vip.season);
export function getVip(id) {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(VIP_BY_ID, id) ? VIP_BY_ID[id] : null;
}
// The VIPs who can visit in the current market season: the yearly guests plus that season's guest.
export function vipsForSeason(state, now = Date.now()) {
  const season = seasonFor(now).id;
  return VIPS.filter((vip) => !vip.season || vip.season === season);
}

// ---------- VIP guest book and regulars ----------

function freshVipBook() {
  return Object.fromEntries(VIPS.map((vip) => [vip.id, { visits: 0, tips: 0, strains: {} }]));
}

function ensureVipBook(state) {
  if (!state.vipBook || typeof state.vipBook !== 'object') state.vipBook = {};
  for (const vip of VIPS) {
    const src = state.vipBook[vip.id] && typeof state.vipBook[vip.id] === 'object' ? state.vipBook[vip.id] : {};
    const strains = {};
    for (const id of STRAIN_ORDER) {
      const n = wholeNumber(src.strains?.[id], 0, 0);
      if (n > 0) strains[id] = n;
    }
    state.vipBook[vip.id] = { visits: wholeNumber(src.visits, 0, 0), tips: wholeNumber(src.tips, 0, 0), strains };
  }
  return state.vipBook;
}

export function isVipRegular(state, vipId) {
  const entry = state && state.vipBook && typeof state.vipBook === 'object' ? state.vipBook[vipId] : null;
  return Boolean(entry && wholeNumber(entry.visits, 0, 0) >= VIP_REGULAR_VISITS);
}

// Count every regular VIP perk and Town Fund perk that shares this id.
export function perkTotal(state, perkId) {
  if (!state) return 0;
  let total = 0;
  for (const vip of VIPS) {
    if (vip.perk && vip.perk.id === perkId && isVipRegular(state, vip.id)) total += vip.perk.amount;
  }
  const fundTier = wholeNumber(state.fund?.tier, 0, 0, TOWN_FUND_TIERS.length);
  for (const tier of TOWN_FUND_TIERS) {
    if (tier.tier <= fundTier && tier.perk.id === perkId) total += tier.perk.amount;
  }
  return total;
}

function perkMult(state, perkId) {
  return 1 + Math.max(0, perkTotal(state, perkId));
}

function orderXpGain(state, xp) {
  return Math.max(0, Math.round(wholeNumber(xp, 0, 0) * perkMult(state, 'orderXp')));
}

function harvestXpGain(state, qty) {
  return Math.max(0, Math.round(qty * 2 * perkMult(state, 'harvestXp')));
}

function recordVipServe(state, vipId, strainId, tip, now) {
  const vip = getVip(vipId);
  if (!vip) return null;
  const book = ensureVipBook(state);
  const entry = book[vip.id];
  const wasRegular = entry.visits >= VIP_REGULAR_VISITS;
  entry.visits += 1;
  entry.tips += wholeNumber(tip, 0, 0);
  if (STRAINS[strainId]) entry.strains[strainId] = (entry.strains[strainId] || 0) + 1;
  state.stats.vipServed = (state.stats.vipServed || 0) + 1;
  state.stats.vipTips = (state.stats.vipTips || 0) + wholeNumber(tip, 0, 0);
  trackDaily(state, now, 'vip', 1);
  return {
    vipId: vip.id, visits: entry.visits,
    regular: entry.visits >= VIP_REGULAR_VISITS,
    regularNow: !wasRegular && entry.visits >= VIP_REGULAR_VISITS,
    perk: vip.perk || null,
  };
}

export function getVipBook(state, now = Date.now()) {
  const book = ensureVipBook(state);
  const season = seasonFor(now).id;
  return VIPS.map((vip) => {
    const entry = book[vip.id];
    const favoriteId = Object.keys(entry.strains).sort((a, b) => entry.strains[b] - entry.strains[a])[0] || null;
    const seasonInfo = vip.season ? MARKET_SEASONS.find((s) => s.id === vip.season) : null;
    return {
      ...vip,
      visits: entry.visits,
      tips: entry.tips,
      met: entry.visits > 0,
      regular: entry.visits >= VIP_REGULAR_VISITS,
      visitsToRegular: Math.max(0, VIP_REGULAR_VISITS - entry.visits),
      favorite: favoriteId && STRAINS[favoriteId] ? STRAINS[favoriteId] : null,
      inSeason: !vip.season || vip.season === season,
      seasonName: seasonInfo ? seasonInfo.name : '',
    };
  });
}

// How many of the yearly VIPs have visited the shop at least once.
function vipsMetCount(state) {
  let count = 0;
  for (const vip of ANNUAL_VIPS) {
    if (state.vipBook && state.vipBook[vip.id] && wholeNumber(state.vipBook[vip.id].visits, 0, 0) > 0) count += 1;
  }
  return count;
}

// ---------- Town Fund: a place for coins after the last upgrade ----------

// Each project adds a small permanent perk and gives late-game coins a cozy place to go.
export const TOWN_FUND_STEP = 10000;
export const TOWN_FUND_TIERS = [
  { tier: 1, name: 'Fresh Paint', cost: 20000, perk: { id: 'sellPrice', amount: 0.05, label: '+5% jar and joint sales' } },
  { tier: 2, name: 'Flower Boxes', cost: 50000, perk: { id: 'orderCoins', amount: 0.05, label: '+5% order coins' } },
  { tier: 3, name: 'Little Library', cost: 120000, perk: { id: 'orderXp', amount: 0.10, label: '+10% order XP' } },
  { tier: 4, name: 'Town Lanterns', cost: 250000, perk: { id: 'teaTip', amount: 1, label: '+1 coin from every cup of tea' } },
  { tier: 5, name: 'Welcome Arch', cost: 450000, perk: { id: 'growSpeed', amount: 0.05, label: 'Plants grow 5% faster' } },
  { tier: 6, name: 'Town Treasure', cost: 800000, perk: { id: 'orderCoins', amount: 0.10, label: '+10% order coins' } },
  { tier: 7, name: 'Town Mural', cost: 1300000, perk: { id: 'sellPrice', amount: 0.10, label: '+10% jar and joint sales' } },
  { tier: 8, name: 'Town Festival', cost: 2000000, perk: { id: 'harvestXp', amount: 0.15, label: '+15% harvest XP' } },
];

export function ensureTownFund(state) {
  if (!state.fund || typeof state.fund !== 'object') state.fund = { tier: 0, progress: 0 };
  state.fund.tier = wholeNumber(state.fund.tier, 0, 0, TOWN_FUND_TIERS.length);
  state.fund.progress = wholeNumber(state.fund.progress, 0, 0);
  if (state.fund.tier >= TOWN_FUND_TIERS.length) state.fund.progress = 0;
  return state.fund;
}

// The fund opens at level 14, and stays open for saves that already gave to it.
function townFundOpen(state, fund) {
  return levelInfo(state?.xp || 0).level >= TOWN_FUND_LEVEL || fund.tier > 0 || wholeNumber(state.stats?.donated, 0, 0) > 0;
}

export function getTownFund(state) {
  const fund = ensureTownFund(state);
  const next = TOWN_FUND_TIERS[fund.tier] || null;
  const open = townFundOpen(state, fund);
  return {
    tier: fund.tier,
    tiers: TOWN_FUND_TIERS,
    max: TOWN_FUND_TIERS.length,
    next,
    progress: fund.progress,
    cost: next ? next.cost : 0,
    pct: next ? clamp((fund.progress / next.cost) * 100, 0, 100) : 100,
    donated: wholeNumber(state.stats?.donated, 0, 0),
    step: TOWN_FUND_STEP,
    canGive: Boolean(next) && open && wholeNumber(state.coins, 0, 0) >= TOWN_FUND_STEP,
    canGiveBig: Boolean(next) && open && wholeNumber(state.coins, 0, 0) >= TOWN_FUND_STEP * 10,
    done: !next,
  };
}

export function donateToTownFund(state, amount = TOWN_FUND_STEP) {
  const fund = ensureTownFund(state);
  const next = TOWN_FUND_TIERS[fund.tier] || null;
  if (!next) return { ok: false, reason: 'done' };
  if (!townFundOpen(state, fund)) return { ok: false, reason: 'level', reqLevel: TOWN_FUND_LEVEL };
  let give = Math.max(TOWN_FUND_STEP, Math.floor(wholeNumber(amount, TOWN_FUND_STEP, 0) / TOWN_FUND_STEP) * TOWN_FUND_STEP);
  // Never take more than the coins still needed to finish every project.
  const remaining = TOWN_FUND_TIERS.slice(fund.tier).reduce((sum, t) => sum + t.cost, 0) - fund.progress;
  if (remaining > 0) give = Math.min(give, remaining);
  if (wholeNumber(state.coins, 0, 0) < give) return { ok: false, reason: 'coins', short: give - wholeNumber(state.coins, 0, 0) };
  state.coins -= give;
  state.stats.donated = wholeNumber(state.stats.donated, 0, 0) + give;
  fund.progress += give;
  const done = [];
  while (fund.tier < TOWN_FUND_TIERS.length) {
    const current = TOWN_FUND_TIERS[fund.tier];
    if (fund.progress < current.cost) break;
    fund.progress -= current.cost;
    fund.tier += 1;
    done.push(current);
  }
  if (fund.tier >= TOWN_FUND_TIERS.length) fund.progress = 0;
  return { ok: true, given: give, done, tier: fund.tier, progress: fund.progress, next: TOWN_FUND_TIERS[fund.tier] || null };
}

export const ORDER_NOTES = [
  'for a slow Sunday', 'for a picnic in the park', 'for a cozy movie night',
  'to share with a friend', 'for a rainy afternoon', 'for a garden party',
  'for a long walk', 'for a creative evening', 'for a good book',
  'to celebrate a tiny win', 'for a quiet morning', 'for a sunset on the porch',
];

export const FOOD_NOTES = [
  'for a slow brunch', 'for a picnic in the park', 'for a cozy movie night',
  'to share with a friend', 'for a rainy afternoon', 'for a garden party',
  'for a sweet study break', 'to celebrate a tiny win', 'for a sunset on the porch',
];

export const QTY_RANGES = {
  lemon: [2, 5], lavender: [2, 4], peach: [2, 4], mint: [2, 4], midnight: [2, 3], ember: [1, 3], golden: [2, 3], frost: [1, 2], berry: [1, 2], starlight: [1, 2],
};

export const LEVEL_TITLES = [
  'Seedling', 'Sprout Whisperer', 'Pot Tender', 'Budtender',
  'Green Thumb', 'Shopkeeper', 'Bloom Connoisseur', 'Mellow Maker',
  'Haze Curator', 'Moss & Mellow Legend', 'Garden Oracle', 'Cloud Nine Regular',
  'Master Grower', 'Haze Artisan', 'Rolling Legend', 'Kitchen Virtuoso',
  'Neighborhood Icon', 'Greenhouse Sage', 'Town Treasure', 'Moss & Mellow Grand Legend',
];

const UPGRADE_KEYS = UPGRADE_ORDER;
const STRAIN_KEYS = STRAIN_ORDER;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function wholeNumber(value, fallback, min = 0, max = Number.MAX_SAFE_INTEGER) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return clamp(Math.floor(n), min, max);
}

function pick(list, rng) {
  const index = Math.floor(rng() * list.length) % list.length;
  return list[index];
}

export function strainTier(strainId) {
  const strain = STRAINS[strainId];
  if (strain && Number.isFinite(Number(strain.tier))) return Math.max(0, Math.floor(Number(strain.tier)));
  return Math.max(0, STRAIN_ORDER.indexOf(strainId));
}

// ---------- Shop reputation: a long-term track derived from work you have done ----------

export function reputationPoints(state) {
  const s = state?.stats || {};
  return wholeNumber(s.orders, 0, 0) * 2
    + wholeNumber(s.deliveries, 0, 0) * 3
    + wholeNumber(s.foodBoxes, 0, 0) * 4
    + wholeNumber(s.jointsRolled, 0, 0)
    + wholeNumber(s.teaServed, 0, 0)
    + Math.floor(wholeNumber(s.headSold, 0, 0) / 2)
    + wholeNumber(s.loungeGuests, 0, 0)
    + wholeNumber(s.marketDays, 0, 0) * 8;
}

export function getReputation(state) {
  const points = reputationPoints(state);
  let rankIndex = 0;
  for (let i = 0; i < REPUTATION_RANKS.length; i += 1) {
    if (points >= REPUTATION_RANKS[i].threshold) rankIndex = i;
  }
  const rank = REPUTATION_RANKS[rankIndex];
  const next = REPUTATION_RANKS[rankIndex + 1] || null;
  const into = points - rank.threshold;
  const need = next ? next.threshold - rank.threshold : 0;
  const pct = next ? clamp((into / need) * 100, 0, 100) : 100;
  const badges = REPUTATION_RANKS.filter((r) => r.threshold <= points);
  return { points, rankIndex, rank, next, into, need, pct, ranks: REPUTATION_RANKS, badges };
}

// The badge shown for the shop: the chosen unlocked badge, or the current rank badge.
export function getShopBadge(state) {
  const rep = getReputation(state);
  const wantedId = state?.shop?.badge;
  const wanted = REPUTATION_RANKS.find((rank) => rank.id === wantedId);
  if (wanted && rep.badges.some((rank) => rank.id === wanted.id)) return wanted;
  return rep.rank;
}

// ---------- Weekly market request ----------

function isoWeekInfo(now = Date.now()) {
  const d = new Date(now);
  // Use the player's local calendar date, then run the ISO week math in UTC.
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const year = date.getUTCFullYear();
  const yearStart = new Date(Date.UTC(year, 0, 1));
  const week = Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return { year, week, key: `${year}-W${String(week).padStart(2, '0')}` };
}

export function weekKey(now = Date.now()) {
  return isoWeekInfo(now).key;
}

export function seasonFor(now = Date.now()) {
  const month = new Date(now).getMonth();
  if (month === 11 || month <= 1) return MARKET_SEASONS[0];
  if (month <= 4) return MARKET_SEASONS[1];
  if (month <= 7) return MARKET_SEASONS[2];
  return MARKET_SEASONS[3];
}

function marketReward(state, strainId, kind, qty) {
  const strain = STRAINS[strainId] || STRAINS.lemon;
  const tier = strainTier(strain.id);
  const unitPrice = kind === 'joint' ? jointPrice(state, strain.id) : jarPrice(state, strain.id);
  const reward = Math.max(30, Math.round(unitPrice * qty * (kind === 'joint' ? 1.9 : 3.2)));
  const xp = kind === 'joint' ? 32 + qty * 4 + tier * 6 : 25 + qty * 3 + tier * 6;
  return { reward, xp };
}

function marketEntryIsValid(state, entry, week) {
  if (!entry || typeof entry !== 'object' || entry.week !== week) return false;
  const strain = STRAINS[entry.strainId];
  if (!strain || !state.unlocked?.[entry.strainId]) return false;
  if (entry.kind !== 'bud' && entry.kind !== 'joint') return false;
  if (entry.kind === 'joint' && !((state.upgrades?.roller || 0) > 0)) return false;
  const qty = Number(entry.qty);
  const minQty = entry.kind === 'joint' ? 5 : 8;
  const maxQty = entry.kind === 'joint' ? 14 : 24;
  return Number.isInteger(qty) && qty >= minQty && qty <= maxQty;
}

function createWeeklyMarket(state, now, week) {
  const info = isoWeekInfo(now);
  const unlocked = STRAIN_ORDER.filter((id) => state.unlocked?.[id]);
  const pool = unlocked.length ? unlocked : ['lemon'];
  const strainId = pool[info.week % pool.length];
  const strain = STRAINS[strainId] || STRAINS.lemon;
  const tier = strainTier(strain.id);
  const kind = (state.upgrades?.roller || 0) > 0 && info.week % 3 === 0 ? 'joint' : 'bud';
  const qty = kind === 'joint'
    ? clamp(5 + tier + (info.week % 2) * 2, 5, 14)
    : clamp(8 + tier * 2 + (info.week % 3) * 2, 8, 24);
  const { reward, xp } = marketReward(state, strain.id, kind, qty);
  return { week, kind, strainId: strain.id, qty, reward, xp, claimed: false };
}

// Keep one market request per ISO week. Returns true when a new week starts or saved data is repaired.
export function ensureMarket(state, now = Date.now()) {
  if (!state || typeof state !== 'object') return false;
  const week = weekKey(now);
  const current = state.market;
  if (marketEntryIsValid(state, current, week)) {
    // Keep the saved request (unlocks can change mid-week) but never trust saved payouts.
    const canon = marketReward(state, current.strainId, current.kind, current.qty);
    let changed = false;
    if (current.reward !== canon.reward) { current.reward = canon.reward; changed = true; }
    if (current.xp !== canon.xp) { current.xp = canon.xp; changed = true; }
    const claimed = Boolean(current.claimed);
    if (current.claimed !== claimed) { current.claimed = claimed; changed = true; }
    return changed;
  }
  state.market = createWeeklyMarket(state, now, week);
  return true;
}

export function getMarketOverview(state, now = Date.now()) {
  ensureMarket(state, now);
  const m = state.market;
  const strain = STRAINS[m.strainId] || STRAINS.lemon;
  const season = seasonFor(now);
  const kind = m.kind === 'joint' ? 'joint' : 'bud';
  const have = kind === 'joint' ? (state.joints?.[m.strainId] || 0) : (state.stock?.[m.strainId] || 0);
  const unit = kind === 'joint' ? (m.qty === 1 ? 'joint' : 'joints') : (m.qty === 1 ? 'jar' : 'jars');
  return {
    week: m.week,
    season,
    kind,
    strainId: m.strainId,
    strain,
    qty: m.qty,
    have,
    canSend: !m.claimed && have >= m.qty,
    reward: m.reward,
    xp: m.xp,
    claimed: Boolean(m.claimed),
    title: `${season.name}: ${m.qty} ${strain.short} ${unit}`,
  };
}

export function deliverMarket(state, now = Date.now()) {
  ensureMarket(state, now);
  const m = state.market;
  if (!m) return { ok: false, reason: 'missing' };
  if (m.claimed) return { ok: false, reason: 'claimed' };
  const kind = m.kind === 'joint' ? 'joint' : 'bud';
  const have = kind === 'joint' ? (state.joints?.[m.strainId] || 0) : (state.stock?.[m.strainId] || 0);
  if (have < m.qty) return { ok: false, reason: 'stock', kind };
  if (kind === 'joint') state.joints[m.strainId] -= m.qty;
  else state.stock[m.strainId] -= m.qty;
  addStrainMasterySold(state, m.strainId, m.qty);
  state.coins += m.reward;
  state.stats.coinsEarned = (state.stats.coinsEarned || 0) + m.reward;
  state.stats.marketDays = (state.stats.marketDays || 0) + 1;
  const before = levelInfo(state.xp).level;
  addXp(state, m.xp);
  const after = levelInfo(state.xp).level;
  m.claimed = true;
  return {
    ok: true,
    market: { ...m },
    coins: m.reward,
    xp: m.xp,
    levelBefore: before,
    levelAfter: after,
    levelsGained: after - before,
  };
}

// Pick a strain for an order. Strains with a higher demand weight show up more often.
function pickStrainWeighted(strainPool, rng) {
  const weightOf = (id) => Math.max(0.05, Number(STRAINS[id]?.demand) || 1);
  const total = strainPool.reduce((sum, id) => sum + weightOf(id), 0);
  let roll = rng() * total;
  for (const id of strainPool) {
    roll -= weightOf(id);
    if (roll < 0) return id;
  }
  return strainPool[strainPool.length - 1];
}

// ---------- Levels ----------

export function xpNeededFor(level) {
  if (level >= MAX_LEVEL) return Infinity;
  const base = 35 * Math.pow(level, 1.45);
  // Levels 1-11 keep the gentle curve. Later levels ask for much more each time.
  const late = level >= 12 ? Math.pow(1.55, level - 11) : 1;
  return Math.round(base * late);
}

export function levelTitle(level) {
  return LEVEL_TITLES[clamp(level, 1, MAX_LEVEL) - 1] || LEVEL_TITLES[0];
}

export function levelInfo(xp) {
  let level = 1;
  let spent = 0;
  let safeXp = Number.isFinite(xp) ? Math.max(0, xp) : 0;
  while (level < MAX_LEVEL) {
    const need = xpNeededFor(level);
    if (safeXp - spent >= need) {
      spent += need;
      level += 1;
    } else {
      break;
    }
  }
  const need = xpNeededFor(level);
  return {
    level,
    into: safeXp - spent,
    need,
    isMax: level >= MAX_LEVEL,
    title: levelTitle(level),
  };
}

export function addXp(state, amount) {
  const before = levelInfo(state.xp).level;
  state.xp += Math.max(0, amount);
  const after = levelInfo(state.xp).level;
  return { before, after, gained: after - before };
}

// ---------- What opens at each level ----------

// A label for one copy of an upgrade: the first copy uses the plain name, later copies add the level.
function upgradeCopyLabel(upgrade, index) {
  if (upgrade.max === 1 || index === 0) return upgrade.name;
  return `${upgrade.shortName || upgrade.name} Lv ${index + 1}`;
}

// Everything that opens at one level, in plain words. Used by the level-up toast and the journal road ahead.
export function levelUnlocks(level) {
  const n = Math.floor(Number(level) || 0);
  const out = [];
  if (n < 2 || n > MAX_LEVEL) return out;
  for (const id of STRAIN_ORDER) {
    const strain = STRAINS[id];
    if (strain.unlockLevel === n) out.push({ kind: 'strain', id, label: `${strain.name} seeds` });
  }
  for (const key of UPGRADE_ORDER) {
    const upgrade = UPGRADES[key];
    if (!upgrade) continue;
    if (Array.isArray(upgrade.reqLevels) && upgrade.reqLevels.length) {
      for (let i = 0; i < upgrade.max; i += 1) {
        const req = upgrade.reqLevels[i] || upgrade.reqLevel || 1;
        if (req === n) out.push({ kind: 'upgrade', key, label: upgradeCopyLabel(upgrade, i) });
      }
    } else if ((upgrade.reqLevel || 1) === n) {
      out.push({ kind: 'upgrade', key, label: upgrade.name });
    }
  }
  for (const id of POT_STYLE_ORDER) {
    const style = POT_STYLES[id];
    if (style.unlockLevel === n) out.push({ kind: 'style', id, label: `${style.name} pot style` });
  }
  if (n === TOWN_FUND_LEVEL) out.push({ kind: 'fund', label: 'Town Fund opens in the Journal' });
  if (n === VIP_MIN_LEVEL) out.push({ kind: 'vip', label: 'VIP guests can visit' });
  return out;
}

// Levels reached between two values that bring something new.
export function unlocksBetween(before, after) {
  const from = Math.max(2, Math.floor(Number(before) || 0) + 1);
  const to = Math.min(MAX_LEVEL, Math.floor(Number(after) || 0));
  const out = [];
  for (let level = from; level <= to; level += 1) {
    const items = levelUnlocks(level);
    if (items.length) out.push({ level, title: levelTitle(level), items });
  }
  return out;
}

// The next few levels that bring something new, for the journal road ahead.
export function getUpcomingUnlocks(state, count = 4) {
  const current = levelInfo(state?.xp || 0).level;
  const out = [];
  for (let level = current + 1; level <= MAX_LEVEL && out.length < count; level += 1) {
    const items = levelUnlocks(level);
    if (items.length) out.push({ level, title: levelTitle(level), items });
  }
  return out;
}

// ---------- Journal: gentle daily goals and milestones ----------

export const DAILY_GOALS = [
  {
    id: 'harvests', title: 'Trim 5 plants', desc: 'A little snip, a little jar.',
    icon: 'shears', tint: 'a', target: 5, reward: { coins: 20 },
  },
  {
    id: 'orders', title: 'Fill 2 neighbor orders', desc: "Make someone's afternoon.",
    icon: 'store', tint: 'b', target: 2, reward: { coins: 30 },
  },
  {
    id: 'sold', title: 'Quick-sell 10 buds', desc: 'Clear a little shelf space.',
    icon: 'jar', tint: 'c', target: 10, reward: { coins: 15 },
  },
  {
    id: 'vip', title: 'Serve 2 VIP guests', desc: 'A little star treatment.',
    icon: 'star', tint: 'd', target: 2, reward: { coins: 40 },
  },
];

export const DAILY_BONUS_REWARD = { coins: 20 };

export const MILESTONES = [
  {
    id: 'first_trim', title: 'First little trim', desc: 'Harvest 3 plants',
    icon: 'sprout', tint: 'a', stat: 'harvests', target: 3, reward: { coins: 20 },
  },
  {
    id: 'full_shelf', title: 'A fuller shelf', desc: 'Jar 25 buds in total',
    icon: 'jar', tint: 'c', stat: 'buds', target: 25, reward: { coins: 50, xp: 20 },
  },
  {
    id: 'new_leaf', title: 'A new leaf', desc: 'Unlock a second strain',
    icon: 'leaf', tint: 'd', stat: 'strains', target: 2, reward: { coins: 40 },
  },
  {
    id: 'warm_counter', title: 'Warm counter', desc: 'Fill 5 neighbor orders',
    icon: 'store', tint: 'b', stat: 'orders', target: 5, reward: { coins: 80, xp: 30 },
  },
  {
    id: 'greenhouse_full', title: 'A full greenhouse', desc: 'Unlock all 6 cozy pots',
    icon: 'pot', tint: 'a', stat: 'pots', target: 6, reward: { coins: 120, xp: 40 },
  },
  {
    id: 'strain_scholar', title: 'A full seed box', desc: `Unlock all ${STRAIN_ORDER.length} strains`,
    icon: 'book', tint: 'd', stat: 'strains', target: STRAIN_ORDER.length, reward: { coins: 260, xp: 90 },
  },
  {
    id: 'vip_guest_list', title: 'The whole guest list', desc: 'Serve every VIP guest once',
    icon: 'star', tint: 'd', stat: 'vipKinds', target: ANNUAL_VIPS.length, reward: { coins: 320, xp: 100 },
  },
  {
    id: 'busy_counter', title: 'A busy counter', desc: 'Fill 40 neighbor orders',
    icon: 'store', tint: 'b', stat: 'orders', target: 40, reward: { coins: 700, xp: 240 },
  },
  {
    id: 'star_regulars', title: 'A room full of stars', desc: 'Serve 20 VIP guests',
    icon: 'star', tint: 'd', stat: 'vipServed', target: 20, reward: { coins: 1100, xp: 340 },
  },
];

const DAILY_KEYS = DAILY_GOALS.map((goal) => goal.id);
const MILESTONE_KEYS = MILESTONES.map((milestone) => milestone.id);

export function dayKey(now = Date.now()) {
  const d = new Date(now);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

function freshDaily() {
  return { harvests: 0, orders: 0, sold: 0, vip: 0 };
}

function freshDailyClaimed() {
  return { harvests: false, orders: false, sold: false, vip: false };
}

function freshMilestoneClaims() {
  const out = {};
  for (const milestone of MILESTONES) out[milestone.id] = false;
  return out;
}

export function createJournal(now = Date.now()) {
  return {
    day: dayKey(now),
    daily: freshDaily(),
    dailyClaimed: freshDailyClaimed(),
    dailyBonusClaimed: false,
    milestones: freshMilestoneClaims(),
  };
}

// Returns true when the date changed and the daily page was reset.
export function ensureJournal(state, now = Date.now()) {
  if (!state.journal || typeof state.journal !== 'object') state.journal = createJournal(now);
  const j = state.journal;
  if (!j.daily || typeof j.daily !== 'object') j.daily = freshDaily();
  if (!j.dailyClaimed || typeof j.dailyClaimed !== 'object') j.dailyClaimed = freshDailyClaimed();
  if (!j.milestones || typeof j.milestones !== 'object') j.milestones = freshMilestoneClaims();
  for (const key of DAILY_KEYS) {
    if (typeof j.daily[key] !== 'number') j.daily[key] = wholeNumber(j.daily[key], 0, 0);
    if (typeof j.dailyClaimed[key] !== 'boolean') j.dailyClaimed[key] = Boolean(j.dailyClaimed[key]);
  }
  for (const key of MILESTONE_KEYS) {
    if (typeof j.milestones[key] !== 'boolean') j.milestones[key] = false;
  }
  const today = dayKey(now);
  if (j.day !== today) {
    j.day = today;
    j.daily = freshDaily();
    j.dailyClaimed = freshDailyClaimed();
    j.dailyBonusClaimed = false;
    return true;
  }
  return false;
}

function trackDaily(state, now, key, amount = 1) {
  if (!DAILY_KEYS.includes(key)) return;
  ensureJournal(state, now);
  const add = wholeNumber(amount, 0, 0);
  state.journal.daily[key] = wholeNumber(state.journal.daily[key], 0, 0) + add;
}

function milestoneRawProgress(state, milestone) {
  if (milestone.stat === 'strains') return STRAIN_ORDER.filter((id) => state.unlocked?.[id]).length;
  if (milestone.stat === 'pots') return state.unlockedPots || STARTING_POTS;
  if (milestone.stat === 'vipKinds') return vipsMetCount(state);
  return wholeNumber(state.stats?.[milestone.stat], 0, 0);
}

function grantReward(state, reward) {
  const before = levelInfo(state.xp).level;
  const coins = wholeNumber(reward?.coins, 0, 0);
  const xp = wholeNumber(reward?.xp, 0, 0);
  if (coins) {
    state.coins += coins;
    state.stats.coinsEarned = (state.stats.coinsEarned || 0) + coins;
  }
  if (xp) addXp(state, xp);
  const after = levelInfo(state.xp).level;
  return { coins, xp, levelBefore: before, levelAfter: after, levelsGained: after - before };
}

export function getJournalOverview(state, now = Date.now()) {
  ensureJournal(state, now);
  const j = state.journal;
  const daily = DAILY_GOALS.map((goal) => {
    const raw = wholeNumber(j.daily[goal.id], 0, 0);
    return {
      ...goal,
      progress: Math.min(goal.target, raw),
      done: raw >= goal.target,
      claimed: Boolean(j.dailyClaimed[goal.id]),
    };
  });
  const allClaimed = daily.every((goal) => goal.claimed);
  const bonus = {
    reward: DAILY_BONUS_REWARD,
    ready: allClaimed && !j.dailyBonusClaimed,
    claimed: Boolean(j.dailyBonusClaimed),
  };
  const milestones = MILESTONES.map((milestone) => {
    const raw = milestoneRawProgress(state, milestone);
    return {
      ...milestone,
      progress: Math.min(milestone.target, raw),
      done: raw >= milestone.target,
      claimed: Boolean(j.milestones[milestone.id]),
    };
  });
  const mastery = getMasteryOverview(state);
  const claimable = daily.filter((goal) => goal.done && !goal.claimed).length
    + (bonus.ready ? 1 : 0)
    + milestones.filter((milestone) => milestone.done && !milestone.claimed).length
    + mastery.filter((goal) => goal.done && !goal.claimed).length;
  return {
    day: j.day,
    daily,
    bonus,
    milestones,
    mastery,
    claimable,
    dailyClaimedCount: daily.filter((goal) => goal.claimed).length,
  };
}

// ---------- Strain mastery: four goals per strain, counted in buds sold ----------

function freshMasteryEntry() {
  return { count: 0, claimed: MASTERY_TIERS.map(() => false) };
}

function freshMastery() {
  const out = {};
  for (const id of STRAIN_ORDER) out[id] = freshMasteryEntry();
  return out;
}

function normalizeMasteryEntry(src) {
  const out = src && typeof src === 'object' ? { ...src } : {};
  out.count = wholeNumber(src?.count, 0, 0);
  const oldClaimed = src?.claimed;
  const claims = Array.isArray(oldClaimed) ? oldClaimed : oldClaimed === true ? [true] : [];
  out.claimed = MASTERY_TIERS.map((_, i) => Boolean(claims[i]));
  // Saves from the three-tier era keep the crown: three old claims count as all four new ones.
  if (Array.isArray(oldClaimed) && oldClaimed.length === 3 && oldClaimed.every(Boolean)) out.claimed = MASTERY_TIERS.map(() => true);
  return out;
}

function isCleanMasteryEntry(entry) {
  return Boolean(entry && typeof entry === 'object'
    && Number.isInteger(entry.count) && entry.count >= 0
    && Array.isArray(entry.claimed) && entry.claimed.length === MASTERY_TIERS.length
    && entry.claimed.every((value) => typeof value === 'boolean'));
}

export function ensureMastery(state) {
  if (!state.mastery || typeof state.mastery !== 'object') state.mastery = {};
  for (const id of STRAIN_ORDER) {
    if (!isCleanMasteryEntry(state.mastery[id])) state.mastery[id] = normalizeMasteryEntry(state.mastery[id]);
  }
  return state.mastery;
}

// Count buds sold for one strain. A joint is made from one bud, so a joint sale counts as one bud.
function addStrainMasterySold(state, strainId, buds = 1) {
  if (!STRAINS[strainId]) return;
  const mastery = ensureMastery(state);
  mastery[strainId].count += wholeNumber(buds, 0, 0);
}

// The highest mastery tier a strain has claimed so far.
export function strainMasteryTier(state, strainId) {
  const entry = state?.mastery && typeof state.mastery === 'object' ? state.mastery[strainId] : null;
  const claimed = Array.isArray(entry?.claimed) ? entry.claimed : [];
  let tier = 0;
  for (let i = 0; i < MASTERY_TIERS.length; i += 1) {
    if (claimed[i]) tier = i + 1;
  }
  return tier;
}

// Top-tier strains have claimed every mastery goal, so their plants show a gold crown.
export function isStrainTopTier(state, strainId) {
  return strainMasteryTier(state, strainId) >= MASTERY_TIERS.length;
}

export function masteryReward(strainId, tierNumber = 1) {
  const strain = STRAINS[strainId] || STRAINS.lemon;
  const index = clamp(Math.floor(Number(tierNumber) || 1) - 1, 0, MASTERY_TIERS.length - 1);
  const spec = MASTERY_TIERS[index];
  const tier = strainTier(strain.id);
  return {
    coins: Math.max(spec.coinMin, Math.round(strain.price * spec.coinRate)),
    xp: spec.xpBase + tier * spec.xpStep,
  };
}

export function getMasteryOverview(state) {
  ensureMastery(state);
  return STRAIN_ORDER.filter((id) => state.unlocked?.[id]).map((id) => {
    const strain = STRAINS[id];
    const entry = state.mastery[id];
    const raw = entry.count;
    const nextIndex = MASTERY_TIERS.findIndex((_, i) => !entry.claimed[i]);
    const base = {
      strainId: id,
      title: `${strain.name} mastery`,
      icon: 'star',
      tint: ['a', 'b', 'c', 'd'][STRAIN_ORDER.indexOf(id) % 4],
      tierCount: MASTERY_TIERS.length,
    };
    if (nextIndex === -1) {
      const last = MASTERY_TIERS[MASTERY_TIERS.length - 1];
      return {
        ...base,
        id: `mastery-${id}-done`,
        tier: last.tier,
        desc: `All ${MASTERY_TIERS.length} mastery goals claimed`,
        target: last.target,
        progress: last.target,
        done: true,
        claimed: true,
        reward: masteryReward(id, last.tier),
      };
    }
    const spec = MASTERY_TIERS[nextIndex];
    return {
      ...base,
      id: `mastery-${id}-t${spec.tier}`,
      tier: spec.tier,
      title: spec.tier === 1 ? `${strain.name} mastery` : `${strain.name} mastery tier ${spec.tier}`,
      desc: `Sell ${spec.target} ${strain.name} buds`,
      target: spec.target,
      progress: Math.min(spec.target, raw),
      done: raw >= spec.target,
      claimed: false,
      reward: masteryReward(id, spec.tier),
    };
  });
}

// Claim the lowest mastery tier that is not claimed yet and has reached its target.
export function claimMastery(state, strainId) {
  const strain = STRAINS[strainId];
  if (!strain) return { ok: false, reason: 'missing' };
  if (!state.unlocked?.[strainId]) return { ok: false, reason: 'locked' };
  ensureMastery(state);
  const entry = state.mastery[strainId];
  const index = MASTERY_TIERS.findIndex((_, i) => !entry.claimed[i]);
  if (index === -1) return { ok: false, reason: 'claimed' };
  const spec = MASTERY_TIERS[index];
  if (entry.count < spec.target) return { ok: false, reason: 'unfinished' };
  entry.claimed[index] = true;
  const title = spec.tier === 1 ? `${strain.name} mastery` : `${strain.name} tier ${spec.tier} mastery`;
  return {
    ok: true,
    id: `mastery-${strainId}-t${spec.tier}`,
    strainId,
    tier: spec.tier,
    topTier: index === MASTERY_TIERS.length - 1,
    title,
    ...grantReward(state, masteryReward(strainId, spec.tier)),
  };
}

export function claimDailyGoal(state, id, now = Date.now()) {
  const goal = DAILY_GOALS.find((g) => g.id === id);
  if (!goal) return { ok: false, reason: 'missing' };
  ensureJournal(state, now);
  if (state.journal.dailyClaimed[id]) return { ok: false, reason: 'claimed' };
  if (wholeNumber(state.journal.daily[id], 0, 0) < goal.target) return { ok: false, reason: 'unfinished' };
  state.journal.dailyClaimed[id] = true;
  return { ok: true, id, title: goal.title, ...grantReward(state, goal.reward) };
}

export function claimDailyBonus(state, now = Date.now()) {
  ensureJournal(state, now);
  if (state.journal.dailyBonusClaimed) return { ok: false, reason: 'claimed' };
  if (!DAILY_GOALS.every((goal) => state.journal.dailyClaimed[goal.id])) return { ok: false, reason: 'unfinished' };
  state.journal.dailyBonusClaimed = true;
  return { ok: true, id: 'daily_bonus', title: 'Daily page complete', ...grantReward(state, DAILY_BONUS_REWARD) };
}

export function claimMilestone(state, id, now = Date.now()) {
  const milestone = MILESTONES.find((m) => m.id === id);
  if (!milestone) return { ok: false, reason: 'missing' };
  ensureJournal(state, now);
  if (state.journal.milestones[id]) return { ok: false, reason: 'claimed' };
  if (milestoneRawProgress(state, milestone) < milestone.target) return { ok: false, reason: 'unfinished' };
  state.journal.milestones[id] = true;
  return { ok: true, id, title: milestone.title, ...grantReward(state, milestone.reward) };
}

// ---------- Numbers that depend on upgrades ----------

export function growSeconds(state, strainId) {
  const strain = STRAINS[strainId] || STRAINS.lemon;
  const lampLevel = state.upgrades?.lamp || 0;
  return strain.baseTime / ((1 + 0.2 * lampLevel) * perkMult(state, 'growSpeed'));
}

export function harvestYield(state, strainId) {
  const strain = STRAINS[strainId] || STRAINS.lemon;
  const bloomLevel = state.upgrades?.bloom || 0;
  return strain.baseYield + bloomLevel;
}

export function jarPrice(state, strainId) {
  const strain = STRAINS[strainId] || STRAINS.lemon;
  const jarLevel = state.upgrades?.jars || 0;
  return Math.max(1, Math.round(strain.price * (1 + 0.1 * jarLevel) * perkMult(state, 'sellPrice')));
}

export function orderReward(state, strainId, qty, mult = 1.6) {
  const strain = STRAINS[strainId] || STRAINS.lemon;
  const signLevel = state.upgrades?.sign || 0;
  return Math.max(1, Math.round(strain.price * qty * mult * (1 + 0.15 * signLevel) * perkMult(state, 'orderCoins')));
}

export function upgradeCost(state, key) {
  const upgrade = UPGRADES[key];
  if (!upgrade) return null;
  const level = state.upgrades?.[key] || 0;
  if (level >= upgrade.max) return null;
  return upgrade.costs[level];
}

// Player level needed for the next level of an upgrade.
export function upgradeLevelRequirement(state, key) {
  const upgrade = UPGRADES[key];
  if (!upgrade) return 1;
  const level = state.upgrades?.[key] || 0;
  if (level >= upgrade.max) return upgrade.reqLevel || 1;
  if (Array.isArray(upgrade.reqLevels) && upgrade.reqLevels[level]) return upgrade.reqLevels[level];
  return upgrade.reqLevel || 1;
}

export function upgradeLevelLocked(state, key) {
  if (!UPGRADES[key]) return true;
  return levelInfo(state.xp).level < upgradeLevelRequirement(state, key) || Boolean(upgradeMissingRequirement(state, key));
}

// How long the grower takes to trim one ripe plant, in milliseconds. 0 means no grower.
export function growerTrimMs(state) {
  return (GROWER_TRIM_SECONDS[state?.upgrades?.grower || 0] || 0) * 1000;
}

// How long the cashier takes to pack one ready order, in milliseconds. 0 means no cashier.
export function cashierDelayMs(state) {
  return (CASHIER_DELAY_SECONDS[state?.upgrades?.cashier || 0] || 0) * 1000;
}

// True once the Counter Cashier, the Delivery Rider, and the Online Packing upgrade are all hired.
export function cashierPacksOnline(state) {
  return (state?.upgrades?.cashier || 0) > 0
    && (state?.upgrades?.rider || 0) > 0
    && (state?.upgrades?.onlinePacking || 0) > 0;
}

// Speed boost for the rolling room crew from its pet.
export function rollPetSpeed(state) {
  return ROLL_PET_SPEED[state?.upgrades?.rollPet || 0] || 1;
}

// Speed boost for the kitchen crew from its pet.
export function kitchenPetSpeed(state) {
  return KITCHEN_PET_SPEED[state?.upgrades?.kitchenPet || 0] || 1;
}

// Speed boost for the head shop crew from Nibbles the hamster.
export function headPetSpeed(state) {
  return HEAD_PET_SPEED[state?.upgrades?.headPet || 0] || 1;
}

// Share of each head shop sale added by the Dancing Joint Mascot.
export function headMascotBonus(state) {
  return HEAD_MASCOT_BONUS[clamp(state?.upgrades?.headMascot || 0, 0, HEAD_MASCOT_BONUS.length - 1)] || 0;
}

// How long a joint roller takes to roll one joint, in milliseconds. 0 means no roller.
export function rollerJointMs(state) {
  const base = (ROLLER_SECONDS[state?.upgrades?.roller || 0] || 0) * 1000;
  return base ? Math.max(400, Math.round(base / rollPetSpeed(state))) : 0;
}

// True once the Rolling Room is built and at least one roller is hired.
export function rolleryActive(state) {
  return (state?.upgrades?.rollery || 0) > 0 && (state?.upgrades?.roller || 0) > 0;
}

// How many rollers are on the crew right now.
export function rollerCount(state) {
  return clamp(state?.upgrades?.roller || 0, 0, ROLLERY_SLOTS);
}

// Walking speed for the Jar Runner in pixels per second, with the section pet boost.
export function runnerSpeed(state) {
  return (RUNNER_SPEED[state?.upgrades?.jarRunner || 0] || 0) * rollPetSpeed(state);
}

// How many jars the Jar Runner can carry in one trip.
export function runnerCarry(state) {
  return RUNNER_CARRY[state?.upgrades?.jarRunner || 0] || 0;
}

// True once the second Jar Runner is hired.
export function runner2Hired(state) {
  return (state?.upgrades?.jarRunner2 || 0) > 0;
}

// How long the tea keeper takes to pour one cup, in milliseconds. 0 means no keeper.
export function keeperTeaMs(state) {
  return (TEA_SECONDS[state?.upgrades?.keeper || 0] || 0) * 1000;
}

// How long the delivery rider's full round trip takes, in milliseconds. 0 means no rider.
export function riderTripMs(state) {
  return (RIDER_TRIP_SECONDS[state?.upgrades?.rider || 0] || 0) * 1000;
}

// How many packed parcels the delivery bike carries in one trip.
export function riderCapacity(state) {
  return RIDER_CAPACITY[state?.upgrades?.rider || 0] || 0;
}

// True once the Delivery Rider has the top level and packs ready online orders by himself.
export function riderAutoPacks(state) {
  return (state?.upgrades?.rider || 0) >= RIDER_AUTO_PACK_LEVEL;
}

// How long one pet waits between petting guests, in milliseconds.
export function petTipMs(petId) {
  return (PET_TIP_SECONDS[petId] || 0) * 1000;
}

// How many coins one petting earns at the pet's current level.
export function petTipFor(state, petId) {
  const lvl = clamp(state?.upgrades?.[petId] || 0, 0, PET_TIP_BY_LEVEL.length - 1);
  return PET_TIP_BY_LEVEL[lvl] || 0;
}

// True while a pet is taking a nap in its bed. A sleeping pet cannot be petted.
export function petAsleep(state, petId) {
  return Boolean(state?.pets?.[petId]?.asleep);
}

// Time left until the rider is back at the shop, in milliseconds. 0 while home.
export function riderBackInMs(state, now = Date.now()) {
  const d = state?.deliver;
  if (!d || d.status === 'home') return 0;
  const trip = riderTripMs(state);
  const outMs = Math.round(trip * 0.52);
  const backMs = trip - outMs;
  if (d.status === 'out') {
    const at = Number.isFinite(Number(d.deliverAt)) ? Number(d.deliverAt) : now;
    return Math.max(0, at + backMs - now);
  }
  const at = Number.isFinite(Number(d.backAt)) ? Number(d.backAt) : now;
  return Math.max(0, at - now);
}

// ---------- Garden kitchen helpers ----------

// True once the Garden Kitchen is built and a Head Chef is hired.
export function kitchenActive(state) {
  return (state?.upgrades?.kitchen || 0) > 0 && (state?.upgrades?.chef || 0) > 0;
}

// How long the food courier's full round trip takes, in milliseconds. 0 means no courier.
export function foodRiderTripMs(state) {
  const base = (FOOD_RIDER_TRIP_SECONDS[state?.upgrades?.foodRider || 0] || 0) * 1000;
  return base ? Math.round(base / kitchenPetSpeed(state)) : 0;
}

// How many food boxes the courier carries in one trip.
export function foodRiderCapacity(state) {
  return FOOD_RIDER_CAPACITY[state?.upgrades?.foodRider || 0] || 0;
}

// Time left until the food courier is back at the kitchen, in milliseconds. 0 while in.
export function foodRiderBackInMs(state, now = Date.now()) {
  const d = state?.kitchen?.deliver;
  if (!d || d.status === 'home') return 0;
  const trip = foodRiderTripMs(state);
  const outMs = Math.round(trip * 0.52);
  const backMs = trip - outMs;
  if (d.status === 'out') {
    const at = Number.isFinite(Number(d.deliverAt)) ? Number(d.deliverAt) : now;
    return Math.max(0, at + backMs - now);
  }
  const at = Number.isFinite(Number(d.backAt)) ? Number(d.backAt) : now;
  return Math.max(0, at - now);
}

// The first upgrade this one needs that the player does not own yet, or null.
export function upgradeMissingRequirement(state, key) {
  const req = UPGRADES[key]?.requires;
  if (!Array.isArray(req)) return null;
  return req.find((id) => !((state?.upgrades?.[id] || 0) > 0)) || null;
}

// True once the player is high enough level to see and hire this worker (or already has them).
export function upgradeAvailable(state, key) {
  const upgrade = UPGRADES[key];
  if (!upgrade) return false;
  if ((state.upgrades?.[key] || 0) > 0) return true;
  const first = Array.isArray(upgrade.reqLevels) && upgrade.reqLevels[0] ? upgrade.reqLevels[0] : (upgrade.reqLevel || 1);
  return levelInfo(state.xp).level >= first;
}

// How many of the item an order (or a waiting customer) asks for are in stock right now.
export function orderHave(state, item) {
  if (!item || !item.strainId) return 0;
  if (item.kind === 'joint') return state.joints?.[item.strainId] || 0;
  if (item.kind === 'food') {
    const dish = DISHES[item.dishId];
    return dish ? Math.floor((state.stock?.[item.strainId] || 0) / dish.buds) : 0;
  }
  return state.stock?.[item.strainId] || 0;
}

// A VIP basket holds jars, rolled joints, and treats from the kitchen, all from one strain.
export function orderBasketNeeds(order) {
  if (!order || order.kind !== 'basket') return null;
  const dish = DISHES[order.dishId];
  const jars = wholeNumber(order.qty, 0, 1, 99);
  const treats = wholeNumber(order.treatQty, 0, 1, 3);
  const joints = wholeNumber(order.jointQty, 0, 1, 99);
  if (!dish || !jars || !joints) return null;
  return { jars, treats, joints, buds: jars + dish.buds * treats, dish };
}

// True when everything an order needs is in stock. Baskets need jars and joints at the same time.
export function orderReady(state, order) {
  if (!order || order.pending) return false;
  if (order.kind === 'basket') {
    const need = orderBasketNeeds(order);
    if (!need) return false;
    return (state.stock?.[order.strainId] || 0) >= need.buds && (state.joints?.[order.strainId] || 0) >= need.joints;
  }
  return orderHave(state, order) >= order.qty;
}

// How many items are still missing for an order.
export function orderShort(state, order) {
  if (!order || order.pending) return 0;
  if (order.kind === 'basket') {
    const need = orderBasketNeeds(order);
    if (!need) return 0;
    const shortBuds = Math.max(0, need.buds - (state.stock?.[order.strainId] || 0));
    const shortJoints = Math.max(0, need.joints - (state.joints?.[order.strainId] || 0));
    return shortBuds + shortJoints;
  }
  return Math.max(0, order.qty - orderHave(state, order));
}

// ---------- Orders ----------

// Strains with a plant in an open pot right now. Counter orders stay inside what the shop has or is growing.
function growingStrainSet(state) {
  const out = new Set();
  const plots = Array.isArray(state.plots) ? state.plots : [];
  const open = Math.max(0, Math.min(plots.length, wholeNumber(state.unlockedPots, 0, 0)));
  for (let i = 0; i < open; i += 1) {
    const plot = plots[i];
    if (plot && STRAINS[plot.strainId]) out.add(plot.strainId);
  }
  return out;
}

// True while a roller works on this strain with jars in its tray or on the shelf, so more joints are on the way.
function jointBatchActive(state, strainId) {
  const rollers = state.rollery && Array.isArray(state.rollery.rollers) ? state.rollery.rollers : [];
  return rollers.some((r) => r && r.active && r.strainId === strainId
    && ((r.buds || 0) > 0 || (state.stock?.[strainId] || 0) > 0));
}

// A neighbor reaches the counter a few seconds after their order shows up. Orders are only filled once they arrive.
export const ORDER_ARRIVE_MS = 3600;

// True once the customer for this order has had time to walk in and reach the counter.
export function orderArrived(state, order, now = Date.now()) {
  if (!order || order.pending) return false;
  const at = Number(order.arriveAt);
  return !Number.isFinite(at) || now >= at;
}

// Picks a strain the shop can actually supply right now: jars or joints in stock, or a strain growing in an open pot.
// Joints count when joints are in stock or a roller is rolling that strain. Falls back to unlocked strains only when nothing qualifies.
function pickSupplyStrain(state, poolAll, usedStrains, rng) {
  const growing = growingStrainSet(state);
  const rollerOn = (state.upgrades?.roller || 0) > 0;
  const supply = {};
  for (const id of poolAll) {
    supply[id] = {
      buds: (state.stock?.[id] || 0) > 0 || growing.has(id),
      joints: rollerOn && ((state.joints?.[id] || 0) > 0 || jointBatchActive(state, id)),
    };
  }
  const readyPool = poolAll.filter((id) => supply[id].buds || supply[id].joints);
  let strainPool = readyPool.filter((id) => !usedStrains.has(id));
  if (!strainPool.length) strainPool = readyPool;
  if (!strainPool.length) strainPool = poolAll.filter((id) => !usedStrains.has(id));
  if (!strainPool.length) strainPool = poolAll;
  const strainId = pickStrainWeighted(strainPool, rng);
  return { strainId, have: supply[strainId] || { buds: true, joints: false }, rollerOn };
}

export function createOrder(state, now, rng = Math.random, others = []) {
  const unlockedIds = STRAIN_ORDER.filter((id) => state.unlocked?.[id]);
  const poolAll = unlockedIds.length ? unlockedIds : ['lemon'];

  // Only ask for jars or joints the shop has in stock, or a strain that is growing in an open pot right now.
  const usedStrains = new Set(others.filter((o) => o && !o.pending && o.strainId).map((o) => o.strainId));
  const { strainId, have, rollerOn } = pickSupplyStrain(state, poolAll, usedStrains, rng);

  // Joint orders only show up once a Joint Roller works at the rolling table, and only when joints are in stock or on the way.
  const wantsJoint = rollerOn && rng() < 0.4;
  const kind = have.joints && (!have.buds || wantsJoint) ? 'joint' : 'bud';
  const [minQty, maxQty] = (kind === 'joint' ? JOINT_QTY_RANGES[strainId] : QTY_RANGES[strainId]) || [2, 4];
  const baseQty = minQty + (Math.floor(rng() * (maxQty - minQty + 1)) % (maxQty - minQty + 1));

  // One VIP at a time across the shop, counter and kitchen. VIPs start at level 2, and their orders grow with your level.
  const vipLevel = levelInfo(state.xp).level;
  const hasVip = others.some((o) => o && !o.pending && o.vipId)
    || (state.kitchen?.orders || []).some((o) => o && !o.pending && o.vipId);
  const vipPool = vipLevel >= VIP_MIN_LEVEL ? vipsForSeason(state, now) : [];
  const vip = !hasVip && vipPool.length && rng() < VIP_CHANCE ? pick(vipPool, rng) : null;
  // One special guest at a time. They get a normal order and never count as a VIP.
  const hasSpecial = specialGuestActive(state, others);
  const special = !vip && !hasSpecial && rng() < SPECIAL_GUEST_CHANCE ? pick(SPECIAL_GUESTS, rng) : null;

  const tier = strainTier(strainId);
  const usedNames = new Set(others.filter((o) => o && !o.pending && o.customer).map((o) => o.customer.name));
  let customerPool = CUSTOMERS.filter((c) => !usedNames.has(c.name));
  if (!customerPool.length) customerPool = CUSTOMERS;
  const customer = vip
    ? { name: vip.name, emoji: vip.emoji, color: vip.color, look: 0 }
    : special
      ? { name: special.name, emoji: special.emoji, color: special.color, look: 0, specialId: special.id }
      : { ...pick(customerPool, rng) };
  const seq = state.orderSeq || 1;

  // Once the rolling room and the garden kitchen both run, a VIP may bring a party basket: jars, joints, and treats.
  if (vip && have.buds && have.joints && rolleryActive(state) && kitchenActive(state) && rng() < 0.4) {
    const dishId = pick(DISH_ORDER, rng);
    const dish = DISHES[dishId];
    const treats = rng() < 0.5 ? 1 : 2;
    const jointQty = 1 + (Math.floor(rng() * 2) % 2);
    const qty = Math.min(6, baseQty);
    const units = qty + dish.buds * treats;
    const mult = pick([2.4, 2.6, 2.8], rng);
    const reward = orderReward(state, strainId, units + Math.round(jointQty * 2.5), mult);
    const tip = Math.max(5, Math.round(reward * 0.3 * perkMult(state, 'tipBonus')));
    const patience = 240 + (units + jointQty * 2) * 10 + tier * 14;
    const xp = 26 + (units + jointQty) * 3 + tier * 3;
    state.orderSeq = seq + 1;
    return {
      id: `order-${seq}`, pending: false, online: false,
      kind: 'basket', customer, vipId: vip.id, tip,
      strainId, qty, dishId, treatQty: treats, jointQty, reward, xp, mult,
      note: vip.note, createdAt: now, arriveAt: now + ORDER_ARRIVE_MS, expiresAt: now + patience * 1000, windowMs: patience * 1000,
    };
  }

  const mult = vip ? pick([2.2, 2.4, 2.6], rng) : pick([1.5, 1.6, 1.7, 1.8], rng);
  // VIP orders are about 80% bigger at first, then grow a little with each level up to 130%.
  const vipScale = vip ? Math.min(1.3, 0.8 + Math.max(0, vipLevel - VIP_MIN_LEVEL) * 0.05) : 0;
  let qty = vip ? baseQty + Math.max(1, Math.round(baseQty * vipScale)) : baseQty;
  if (vip && tier >= 3 && vipLevel >= 6) qty += 1;
  if (vip) qty = Math.min(12, qty);
  const patience = vip
    ? 160 + qty * 16 + tier * 14 + (kind === 'joint' ? 25 : 0)
    : 105 + qty * 14 + tier * 12 + (kind === 'joint' ? 20 : 0);
  const reward = orderReward(state, strainId, qty, mult * (kind === 'joint' ? JOINT_ORDER_MULT : 1));
  const tip = vip ? Math.max(5, Math.round(reward * 0.3 * perkMult(state, 'tipBonus'))) : 0;
  const xp = vip ? 14 + qty * 3 + tier * 2 : (kind === 'joint' ? 8 + qty * 4 + tier * 2 : 8 + qty * 3 + tier * 2);
  state.orderSeq = seq + 1;

  return {
    id: `order-${seq}`,
    pending: false,
    kind,
    customer,
    vipId: vip ? vip.id : null,
    specialId: special ? special.id : null,
    tip,
    strainId,
    qty,
    reward,
    xp,
    mult,
    note: vip ? vip.note : special ? special.note : pick(ORDER_NOTES, rng),
    createdAt: now,
    arriveAt: now + ORDER_ARRIVE_MS,
    expiresAt: now + patience * 1000,
    windowMs: patience * 1000,
  };
}

// Online orders come in through the shop's page. They pay a little more than a neighbor at the counter.
export function createOnlineOrder(state, now, rng = Math.random, others = []) {
  const unlockedIds = STRAIN_ORDER.filter((id) => state.unlocked?.[id]);
  const poolAll = unlockedIds.length ? unlockedIds : ['lemon'];

  const takenStrains = new Set(others.filter((o) => o && !o.pending && o.strainId).map((o) => o.strainId));
  // Online orders follow the same rule as the counter: only goods in stock now, or a strain growing in an open pot.
  const { strainId, have, rollerOn } = pickSupplyStrain(state, poolAll, takenStrains, rng);

  const wantsJoint = rollerOn && rng() < 0.4;
  const kind = have.joints && (!have.buds || wantsJoint) ? 'joint' : 'bud';
  const [minQty, maxQty] = (kind === 'joint' ? JOINT_QTY_RANGES[strainId] : ONLINE_QTY_RANGES[strainId]) || [1, 3];
  const qty = minQty + (Math.floor(rng() * (maxQty - minQty + 1)) % (maxQty - minQty + 1));

  const usedNames = new Set(others.filter((o) => o && !o.pending && o.customer).map((o) => o.customer.name));
  let customerPool = CUSTOMERS.filter((c) => !usedNames.has(c.name));
  if (!customerPool.length) customerPool = CUSTOMERS;
  const customer = pick(customerPool, rng);

  const mult = pick(ONLINE_ORDER_MULTS, rng);
  const tier = strainTier(strainId);
  const patience = 150 + qty * 16 + tier * 14 + (kind === 'joint' ? 25 : 0);
  const reward = orderReward(state, strainId, qty, mult * (kind === 'joint' ? JOINT_ORDER_MULT : 1));
  const xp = kind === 'joint' ? 10 + qty * 4 + tier * 2 : 10 + qty * 3 + tier * 2;
  const seq = state.orderSeq || 1;
  state.orderSeq = seq + 1;

  return {
    id: `online-${seq}`,
    pending: false,
    online: true,
    kind,
    customer: { ...customer },
    vipId: null,
    tip: 0,
    strainId,
    qty,
    reward,
    xp,
    mult,
    note: pick(ORDER_NOTES, rng),
    createdAt: now,
    expiresAt: now + patience * 1000,
    windowMs: patience * 1000,
  };
}

// Keep the online order slots filled while a Delivery Rider is hired.
function ensureOnlineOrders(state, now, rng = Math.random) {
  if (!Array.isArray(state.online)) state.online = [];
  if (!((state.upgrades?.rider || 0) > 0)) { state.online = []; return; }
  for (let i = 0; i < ONLINE_SLOTS; i += 1) {
    const order = state.online[i];
    if (!order || order.pending || !(order.expiresAt > now)) {
      const others = state.online.filter((o, j) => j !== i && o && !o.pending);
      state.online[i] = createOnlineOrder(state, now, rng, others);
    }
  }
  if (state.online.length > ONLINE_SLOTS) state.online.length = ONLINE_SLOTS;
}

// Returns true when an online request expired or a slot got a fresh one.
export function tickOnline(state, now = Date.now(), rng = Math.random) {
  const hired = (state.upgrades?.rider || 0) > 0;
  if (!hired) {
    if (!Array.isArray(state.online)) { state.online = []; return true; }
    if (state.online.length) { state.online = []; return true; }
    return false;
  }
  const before = Array.isArray(state.online) ? state.online.slice(0, ONLINE_SLOTS) : [];
  ensureOnlineOrders(state, now, rng);
  if (before.length !== state.online.length) return true;
  for (let i = 0; i < ONLINE_SLOTS; i += 1) if (before[i] !== state.online[i]) return true;
  return false;
}

function freshDeliver() {
  return { parcels: [], load: [], status: 'home', deliverAt: null, backAt: null, autoPackAt: null, cashier: null, cashierCooldownAt: 0 };
}

// Pack an online order into a parcel. Stock is set aside now; the rider delivers it and pays out on the road.
export function packOnlineOrder(state, orderId, now = Date.now(), rng = Math.random) {
  if (!((state.upgrades?.rider || 0) > 0)) return { ok: false, reason: 'worker' };
  if (!state.deliver || typeof state.deliver !== 'object') state.deliver = freshDeliver();
  const deliver = state.deliver;
  if (!Array.isArray(deliver.parcels)) deliver.parcels = [];
  const index = (Array.isArray(state.online) ? state.online : []).findIndex((o) => o && !o.pending && o.id === orderId);
  if (index < 0) return { ok: false, reason: 'missing' };
  const order = state.online[index];
  if (deliver.cashier && deliver.cashier.orderId === order.id) return { ok: false, reason: 'packing' };
  const kind = order.kind === 'joint' ? 'joint' : 'bud';
  if (deliver.parcels.length >= RIDER_PARCEL_MAX) return { ok: false, reason: 'full', max: RIDER_PARCEL_MAX };
  if (orderHave(state, order) < order.qty) return { ok: false, reason: 'stock', kind };

  if (kind === 'joint') state.joints[order.strainId] -= order.qty;
  else state.stock[order.strainId] -= order.qty;
  addStrainMasterySold(state, order.strainId, order.qty);
  deliver.parcels.push({ ...order, online: true, packedAt: now });

  const others = state.online.filter((o, j) => j !== index && o && !o.pending);
  state.online.splice(index, 1, createOnlineOrder(state, now, rng, others));
  return { ok: true, order, parcels: deliver.parcels.length };
}

// With the top rider upgrade, ready online orders are packed into the crate without a tap.
// The order the Counter Cashier is carrying stays with the cashier.
export function tickAutoPack(state, now = Date.now(), rng = Math.random) {
  if (!riderAutoPacks(state)) return null;
  const d = state.deliver;
  if (!d || typeof d !== 'object') return null;
  if (!Array.isArray(d.parcels)) d.parcels = [];
  if (d.parcels.length >= RIDER_PARCEL_MAX) { d.autoPackAt = null; return null; }
  if (d.autoPackAt == null || !Number.isFinite(Number(d.autoPackAt))) {
    d.autoPackAt = now + AUTO_PACK_SECONDS * 1000;
    return null;
  }
  if (now < d.autoPackAt) return null;
  const online = Array.isArray(state.online) ? state.online : [];
  const busyId = d.cashier && d.cashier.orderId;
  const ready = online.find((o) => o && !o.pending && o.id !== busyId && orderHave(state, o) >= o.qty);
  if (!ready) { d.autoPackAt = now + 500; return null; }
  const result = packOnlineOrder(state, ready.id, now, rng);
  d.autoPackAt = now + AUTO_PACK_SECONDS * 1000;
  if (!result.ok) return null;
  return { type: 'packed', order: result.order, parcels: result.parcels };
}

// With Online Packing, the Counter Cashier carries one ready online order at a time from the counter to the rack.
// The parcel enters the rack when the cashier arrives, so the rider only leaves once it is really there.
export function tickCashierPack(state, now = Date.now(), rng = Math.random) {
  const events = [];
  const d = state.deliver;
  if (!d || typeof d !== 'object') return events;
  if (!Array.isArray(d.parcels)) d.parcels = [];
  const job = d.cashier && typeof d.cashier === 'object' ? d.cashier : null;
  const cancel = () => {
    d.cashier = null;
    d.cashierCooldownAt = now + CASHIER_PACK_GAP_SECONDS * 1000;
    events.push({ type: 'cashierCancel' });
    return events;
  };
  if (!cashierPacksOnline(state)) return job ? cancel() : events;
  const online = Array.isArray(state.online) ? state.online : [];
  if (job) {
    const order = online.find((o) => o && !o.pending && o.id === job.orderId);
    const packAt = Number(job.packAt);
    const packOk = job.packAt != null && Number.isFinite(packAt);
    const rackRoom = d.parcels.length < RIDER_PARCEL_MAX;
    if (!order || orderHave(state, order) < order.qty || !rackRoom || !packOk) return cancel();
    if (now < packAt) return events;
    d.cashier = null;
    const result = packOnlineOrder(state, order.id, now, rng);
    if (!result.ok) return cancel();
    d.cashierCooldownAt = now + CASHIER_PACK_GAP_SECONDS * 1000;
    events.push({ type: 'cashierPacked', order: result.order });
    return events;
  }
  if (d.cashierCooldownAt && now < d.cashierCooldownAt) return events;
  if (d.parcels.length >= RIDER_PARCEL_MAX) return events;
  const ready = online.find((o) => o && !o.pending && orderHave(state, o) >= o.qty);
  if (!ready) return events;
  d.cashier = { orderId: ready.id, strainId: ready.strainId, packAt: now + CASHIER_PACK_SECONDS * 1000 };
  events.push({ type: 'cashierStart', order: ready });
  return events;
}

// Drive the delivery bike: load packed parcels, ride out, pay on delivery, then ride back.
export function tickDeliver(state, now = Date.now()) {
  const level = state.upgrades?.rider || 0;
  const d = state.deliver;
  if (level <= 0 || !d || typeof d !== 'object') return [];
  const events = [];
  const trip = riderTripMs(state);
  if (!trip) return events;
  const outMs = Math.round(trip * 0.52);
  const backMs = trip - outMs;
  if (!Array.isArray(d.parcels)) d.parcels = [];
  if (!Array.isArray(d.load)) d.load = [];

  if (d.status === 'out') {
    if (!Number.isFinite(Number(d.deliverAt))) d.deliverAt = now + outMs;
    if (now >= d.deliverAt) {
      const before = levelInfo(state.xp).level;
      const orders = d.load.slice();
      let coins = 0;
      let xp = 0;
      for (const parcel of orders) {
        coins += wholeNumber(parcel.reward, 0, 0);
        xp += wholeNumber(parcel.xp, 0, 0);
      }
      if (coins) {
        state.coins += coins;
        state.stats.coinsEarned = (state.stats.coinsEarned || 0) + coins;
      }
      const gainedXp = orderXpGain(state, xp);
      if (gainedXp) addXp(state, gainedXp);
      state.stats.deliveries = (state.stats.deliveries || 0) + orders.length;
      const after = levelInfo(state.xp).level;
      d.load = [];
      d.status = 'back';
      d.deliverAt = null;
      d.backAt = now + backMs;
      events.push({ type: 'delivered', count: orders.length, coins, xp: gainedXp, orders, levelBefore: before, levelAfter: after });
    }
  } else if (d.status === 'back') {
    if (!Number.isFinite(Number(d.backAt))) d.backAt = now + backMs;
    if (now >= d.backAt) {
      d.status = 'home';
      d.backAt = null;
      events.push({ type: 'returned' });
    }
  } else {
    d.status = 'home';
    d.deliverAt = null;
    d.backAt = null;
  }

  if (d.status === 'home' && d.parcels.length) {
    const cap = riderCapacity(state);
    if (cap > 0) {
      d.load = d.parcels.splice(0, cap);
      d.status = 'out';
      d.deliverAt = now + outMs;
      d.backAt = null;
      events.push({ type: 'departed', count: d.load.length });
    }
  }
  return events;
}

// ---------- Garden kitchen ----------

function freshKitchenDeliver() {
  return { boxes: [], load: [], status: 'home', deliverAt: null, backAt: null };
}

function freshKitchen() {
  return { orders: [], job: null, deliver: freshKitchenDeliver(), staff: { chef: 'prep', sous: 'gate' } };
}

const KITCHEN_SPOT_IDS = ['prep', 'oven', 'stove', 'pack', 'gate'];

// Where each kitchen worker stands after the last finished step. Jobs walk on from there.
function kitchenStaffPos(state) {
  const k = state && state.kitchen && typeof state.kitchen === 'object' ? state.kitchen : null;
  const src = k && k.staff && typeof k.staff === 'object' ? k.staff : {};
  const chef = KITCHEN_SPOT_IDS.includes(src.chef) ? src.chef : 'prep';
  const sous = KITCHEN_SPOT_IDS.includes(src.sous) ? src.sous : 'gate';
  const out = { chef, sous };
  if (k) k.staff = out;
  return out;
}

// Food orders ask for a dish made with buds from one strain. Each dish uses a set number of buds per portion.
export function createFoodOrder(state, now, rng = Math.random, others = []) {
  const unlockedIds = STRAIN_ORDER.filter((id) => state.unlocked?.[id]);
  const poolAll = unlockedIds.length ? unlockedIds : ['lemon'];
  const usedStrains = new Set(others.filter((o) => o && !o.pending && o.strainId).map((o) => o.strainId));
  // Kitchen orders only ask for strains whose buds are in stock or growing in an open pot right now.
  const growing = growingStrainSet(state);
  const readyPool = poolAll.filter((id) => (state.stock?.[id] || 0) > 0 || growing.has(id));
  let strainPool = readyPool.filter((id) => !usedStrains.has(id));
  if (!strainPool.length) strainPool = readyPool;
  if (!strainPool.length) strainPool = poolAll.filter((id) => !usedStrains.has(id));
  if (!strainPool.length) strainPool = poolAll;
  const strainId = pickStrainWeighted(strainPool, rng);
  const dishId = pick(DISH_ORDER, rng);
  const dish = DISHES[dishId];

  // A VIP can place a kitchen order too, as long as no other VIP is in the shop.
  const vipLevel = levelInfo(state.xp).level;
  const hasVip = others.some((o) => o && !o.pending && o.vipId)
    || (state.orders || []).some((o) => o && !o.pending && o.vipId);
  const vipPool = vipLevel >= VIP_MIN_LEVEL ? vipsForSeason(state, now) : [];
  const vip = !hasVip && vipPool.length && rng() < VIP_CHANCE ? pick(vipPool, rng) : null;
  const qty = vip ? (rng() < 0.5 ? 2 : 3) : (rng() < 0.45 ? 1 : 2);

  const usedNames = new Set(others.filter((o) => o && !o.pending && o.customer).map((o) => o.customer.name));
  let customerPool = CUSTOMERS.filter((c) => !usedNames.has(c.name));
  if (!customerPool.length) customerPool = CUSTOMERS;
  const customer = vip ? { name: vip.name, emoji: vip.emoji, color: vip.color, look: 0 } : { ...pick(customerPool, rng) };

  const strain = STRAINS[strainId];
  const mult = vip ? pick([3.2, 3.4, 3.6], rng) : pick([2.6, 2.8, 3.0, 3.2], rng);
  const tier = strainTier(strainId);
  const reward = orderReward(state, strainId, dish.buds * qty, mult);
  const tip = vip ? Math.max(5, Math.round(reward * 0.3 * perkMult(state, 'tipBonus'))) : 0;
  const xp = vip ? 22 + qty * (10 + dish.buds * 2) + tier * 3 : 12 + qty * (8 + dish.buds * 2) + tier * 3;
  const patience = vip ? 240 + qty * 50 + tier * 16 : 200 + qty * 45 + tier * 16;
  const seq = state.orderSeq || 1;
  state.orderSeq = seq + 1;

  return {
    id: `food-${seq}`,
    pending: false,
    food: true,
    kind: 'food',
    dishId,
    customer,
    vipId: vip ? vip.id : null,
    tip,
    strainId,
    qty,
    reward,
    xp,
    mult,
    note: vip ? vip.note : pick(FOOD_NOTES, rng),
    createdAt: now,
    expiresAt: now + patience * 1000,
    windowMs: patience * 1000,
  };
}

function sanitizeFoodOrder(state, candidate, now) {
  if (!candidate || typeof candidate !== 'object' || candidate.pending) return null;
  const dish = DISHES[candidate.dishId];
  const strain = STRAINS[candidate.strainId];
  if (!dish || !strain || !state.unlocked[candidate.strainId]) return null;
  const vip = getVip(candidate.vipId);
  if (!vip && (!candidate.customer || typeof candidate.customer.name !== 'string')) return null;
  const qty = wholeNumber(candidate.qty, 0, 1, 3);
  const reward = wholeNumber(candidate.reward, 0, 1);
  const xp = wholeNumber(candidate.xp, 0, 1);
  const expiresAt = Number(candidate.expiresAt);
  const windowMs = Number(candidate.windowMs);
  if (!qty || !reward || !Number.isFinite(expiresAt)) return null;
  return {
    id: typeof candidate.id === 'string' ? candidate.id : `food-${state.orderSeq++}`,
    pending: false,
    food: true,
    kind: 'food',
    dishId: candidate.dishId,
    customer: vip
      ? { name: vip.name, emoji: vip.emoji, color: vip.color, look: 0 }
      : {
        name: candidate.customer.name.slice(0, 24),
        emoji: typeof candidate.customer.emoji === 'string' ? candidate.customer.emoji.slice(0, 8) : '🌿',
        color: typeof candidate.customer.color === 'string' ? candidate.customer.color : '#efe2c8',
        look: customerLook(candidate.customer),
      },
    vipId: vip ? vip.id : null,
    tip: vip ? wholeNumber(candidate.tip, 0, 0, 100000) : 0,
    strainId: candidate.strainId,
    qty,
    reward,
    xp,
    mult: Number(candidate.mult) || 2.6,
    note: vip ? vip.note : (typeof candidate.note === 'string' ? candidate.note.slice(0, 80) : 'for a cozy evening'),
    createdAt: Number(candidate.createdAt) || now,
    expiresAt,
    windowMs: Number.isFinite(windowMs) && windowMs > 0 ? windowMs : 180000,
  };
}

// Keep the food order slots filled while the kitchen is open.
function ensureFoodOrders(state, now, rng = Math.random) {
  const k = state.kitchen;
  if (!Array.isArray(k.orders)) k.orders = [];
  if (!kitchenActive(state)) {
    if (!k.orders.length) return false;
    k.orders = [];
    return true;
  }
  const before = k.orders.slice(0, KITCHEN_ORDER_SLOTS);
  const next = [];
  for (const order of before) {
    if (order && !order.pending && order.expiresAt > now) next.push(order);
  }
  while (next.length < KITCHEN_ORDER_SLOTS) {
    const others = next.slice();
    next.push(createFoodOrder(state, now, rng, others));
  }
  k.orders = next;
  if (before.length !== next.length) return true;
  for (let i = 0; i < KITCHEN_ORDER_SLOTS; i += 1) if (before[i] !== next[i]) return true;
  return false;
}

const KITCHEN_LEG_KEYS = {
  prepOven: 'prepOven', ovenPrep: 'prepOven', prepStove: 'prepStove', stovePrep: 'prepStove', prepPack: 'prepPack', packPrep: 'prepPack',
  ovenStove: 'ovenStove', stoveOven: 'ovenStove', ovenPack: 'ovenPack', packOven: 'ovenPack', stovePack: 'stovePack', packStove: 'stovePack',
  prepGate: 'gatePrep', gatePrep: 'gatePrep', ovenGate: 'gateOven', gateOven: 'gateOven',
  stoveGate: 'gateStove', gateStove: 'gateStove', packGate: 'gatePack', gatePack: 'gatePack',
};

// Walk distance between two kitchen stops, in pixels.
export function kitchenLegPx(from, to) {
  if (from === to) return 0;
  const key = KITCHEN_LEG_KEYS[`${from}${to}`];
  return key ? KITCHEN_LEGS[key] : KITCHEN_LEGS.prepPack;
}

// Build the timed steps for one food order: fetch a jar, then visit each station for the dish.
function buildKitchenSteps(state, now, dish, qty) {
  const chefLevel = state.upgrades?.chef || 0;
  const sousLevel = state.upgrades?.sousChef || 0;
  const cookMult = CHEF_COOK_MULT[chefLevel] || 1;
  const hasSous = sousLevel > 0;
  const pet = kitchenPetSpeed(state);
  const speedOf = (by) => ((by === 'sous' ? SOUS_SPEED[sousLevel] : CHEF_SPEED[chefLevel]) || 1) * pet;
  const walkMs = (by, from, to) => Math.round((kitchenLegPx(from, to) / speedOf(by)) * 1000);
  // Start each worker where the last order left them, so their walk back to the gate shows on screen.
  const pos = kitchenStaffPos(state);
  const steps = [];
  let t = now;

  const fetcher = hasSous ? 'sous' : 'chef';
  const toGate = walkMs(fetcher, pos[fetcher], 'gate');
  const legMs = Math.round((KITCHEN_LEGS.shelf / speedOf(fetcher)) * 1000);
  const grabMs = Math.round(KITCHEN_GRAB_SECONDS * 1000);
  const fetchMs = toGate + legMs * 2 + grabMs;
  steps.push({ name: 'fetch', station: 'gate', by: fetcher, startAt: t, endsAt: t + fetchMs, moveMs: toGate, fetch: { toGate, legMs, grabMs } });
  pos[fetcher] = 'gate';
  t += fetchMs;

  for (const def of dish.steps) {
    const helped = hasSous && (def.station === 'prep' || def.station === 'pack');
    const by = helped ? 'sous' : 'chef';
    let mult = cookMult;
    if (helped) mult *= def.station === 'prep' ? SOUS_PREP_MULT[sousLevel] : SOUS_PACK_MULT[sousLevel];
    const workMs = Math.max(120, Math.round((def.sec * 1000 * qty * mult) / pet));
    const moveMs = walkMs(by, pos[by], def.station);
    steps.push({ name: def.station, station: def.station, by, startAt: t, endsAt: t + moveMs + workMs, moveMs });
    pos[by] = def.station;
    t += moveMs + workMs;
  }
  return steps;
}

function refundKitchenJob(state, job) {
  const dish = DISHES[job?.dishId];
  if (!dish || !STRAINS[job.strainId]) return;
  state.stock[job.strainId] = (state.stock[job.strainId] || 0) + dish.buds * (job.qty || 1);
}

// The chef works through food orders in turn. Each order is fetched, cooked through its stations, boxed, and waits for the courier.
export function tickKitchen(state, now = Date.now(), rng = Math.random) {
  const events = [];
  if (!state.kitchen || typeof state.kitchen !== 'object') state.kitchen = freshKitchen();
  const k = state.kitchen;
  const staff = kitchenStaffPos(state);
  if (!k.deliver || typeof k.deliver !== 'object') k.deliver = freshKitchenDeliver();
  if (!Array.isArray(k.deliver.boxes)) k.deliver.boxes = [];
  if (!Array.isArray(k.deliver.load)) k.deliver.load = [];
  let changed = ensureFoodOrders(state, now, rng);
  if (!kitchenActive(state)) {
    if (k.job) {
      refundKitchenJob(state, k.job);
      k.job = null;
      changed = true;
    }
    return { changed, events };
  }

  let guard = 0;
  while (guard < 8) {
    guard += 1;
    const job = k.job;
    if (job) {
      if (!Array.isArray(job.steps) || job.step >= job.steps.length) { k.job = null; changed = true; continue; }
      const step = job.steps[job.step];
      if (now < step.endsAt) break;
      if ((step.by === 'chef' || step.by === 'sous') && KITCHEN_SPOT_IDS.includes(step.station)) staff[step.by] = step.station;
      job.step += 1;
      changed = true;
      events.push({ type: 'stepDone', job, stepIndex: job.step - 1, step });
      if (job.step >= job.steps.length) {
        const box = { id: job.id, dishId: job.dishId, strainId: job.strainId, qty: job.qty, reward: job.reward, xp: job.xp, customer: job.customer, vipId: job.vipId || null, tip: wholeNumber(job.tip, 0, 0), packedAt: now };
        k.deliver.boxes.push(box);
        events.push({ type: 'packed', job, box });
        k.job = null;
      }
      continue;
    }

    if (k.deliver.boxes.length >= KITCHEN_BOX_MAX) break;
    const orders = k.orders;
    const readyIdx = orders.map((o, j) => (o && !o.pending && orderHave(state, o) >= o.qty ? j : -1)).filter((j) => j >= 0);
    if (!readyIdx.length) break;
    // Only one VIP in the shop at a time, so a VIP cook waits while another VIP is still around.
    const vipBusy = Boolean(k.job && k.job.vipId) || k.deliver.boxes.some((b) => b && b.vipId)
      || (state.orders || []).some((o) => o && !o.pending && o.vipId);
    const idx = readyIdx.find((j) => !(orders[j].vipId && vipBusy)) ?? readyIdx[0];
    const order = orders[idx];
    const dish = DISHES[order.dishId];
    state.stock[order.strainId] = Math.max(0, (state.stock[order.strainId] || 0) - dish.buds * order.qty);
    const others = orders.filter((_, j) => j !== idx && orders[j]);
    orders.splice(idx, 1, createFoodOrder(state, now, rng, others));
    const seq = state.orderSeq || 1;
    state.orderSeq = seq + 1;
    const steps = buildKitchenSteps(state, now, dish, order.qty);
    k.job = {
      id: `cook-${seq}`, dishId: order.dishId, strainId: order.strainId, qty: order.qty,
      reward: order.reward, xp: order.xp, customer: order.customer, note: order.note,
      vipId: order.vipId || null, tip: wholeNumber(order.tip, 0, 0),
      step: 0, startedAt: now, endsAt: steps[steps.length - 1].endsAt, steps,
    };
    events.push({ type: 'start', job: k.job });
    changed = true;
    break;
  }
  return { changed, events };
}

// Drive the kitchen courier: load boxed food, ride out, pay on delivery, then ride back.
export function tickFoodDeliver(state, now = Date.now()) {
  const level = state.upgrades?.foodRider || 0;
  const k = state.kitchen;
  const d = k && k.deliver;
  const events = [];
  if (level <= 0 || !d || typeof d !== 'object') return events;
  const trip = foodRiderTripMs(state);
  if (!trip) return events;
  const outMs = Math.round(trip * 0.52);
  const backMs = trip - outMs;
  if (!Array.isArray(d.boxes)) d.boxes = [];
  if (!Array.isArray(d.load)) d.load = [];

  if (d.status === 'out') {
    if (!Number.isFinite(Number(d.deliverAt))) d.deliverAt = now + outMs;
    if (now >= d.deliverAt) {
      const before = levelInfo(state.xp).level;
      const boxes = d.load.slice();
      let coins = 0;
      let tips = 0;
      let xp = 0;
      for (const box of boxes) {
        coins += wholeNumber(box.reward, 0, 0);
        tips += wholeNumber(box.tip, 0, 0);
        xp += wholeNumber(box.xp, 0, 0);
      }
      const paid = coins + tips;
      if (paid) {
        state.coins += paid;
        state.stats.coinsEarned = (state.stats.coinsEarned || 0) + paid;
      }
      const gainedXp = orderXpGain(state, xp);
      if (gainedXp) addXp(state, gainedXp);
      state.stats.foodBoxes = (state.stats.foodBoxes || 0) + boxes.length;
      // VIP kitchen guests become regulars and add to the guest book when their box is delivered.
      const vip = [];
      for (const box of boxes) {
        if (!box.vipId) continue;
        const rec = recordVipServe(state, box.vipId, box.strainId, wholeNumber(box.tip, 0, 0), now);
        if (rec) vip.push({ ...rec, tip: wholeNumber(box.tip, 0, 0), name: box.customer && box.customer.name ? box.customer.name : '' });
      }
      const after = levelInfo(state.xp).level;
      d.load = [];
      d.status = 'back';
      d.deliverAt = null;
      d.backAt = now + backMs;
      events.push({ type: 'foodDelivered', count: boxes.length, coins: paid, tips, xp: gainedXp, boxes, vip, levelBefore: before, levelAfter: after });
    }
  } else if (d.status === 'back') {
    if (!Number.isFinite(Number(d.backAt))) d.backAt = now + backMs;
    if (now >= d.backAt) {
      d.status = 'home';
      d.backAt = null;
      events.push({ type: 'foodReturned' });
    }
  } else {
    d.status = 'home';
    d.deliverAt = null;
    d.backAt = null;
  }

  if (d.status === 'home' && d.boxes.length) {
    const cap = foodRiderCapacity(state);
    if (cap > 0) {
      d.load = d.boxes.splice(0, cap);
      d.status = 'out';
      d.deliverAt = now + outMs;
      d.backAt = null;
      events.push({ type: 'foodDeparted', count: d.load.length });
    }
  }
  return events;
}

export function createPendingOrder(state, now, delayMs = 2300) {
  const seq = state.orderSeq || 1;
  state.orderSeq = seq + 1;
  return { id: `pending-${seq}`, pending: true, readyAt: now + delayMs };
}

export function tickOrders(state, now, rng = Math.random) {
  let changed = false;
  const list = state.orders || [];
  for (let i = 0; i < list.length; i += 1) {
    const order = list[i];
    if (!order) {
      list[i] = createOrder(state, now, rng, list.filter((_, j) => j !== i));
      changed = true;
      continue;
    }
    const shouldReplace = order.pending ? now >= order.readyAt : now >= order.expiresAt;
    if (shouldReplace) {
      const others = list.filter((_, j) => j !== i);
      list[i] = createOrder(state, now, rng, others);
      changed = true;
    }
  }
  return changed;
}

export function fulfillOrder(state, orderId, now = Date.now()) {
  const index = (state.orders || []).findIndex((o) => o && !o.pending && o.id === orderId);
  if (index < 0) return { ok: false, reason: 'missing' };
  const order = state.orders[index];
  const kind = order.kind === 'joint' ? 'joint' : order.kind === 'basket' ? 'basket' : 'bud';
  // A customer must reach the counter before their order can be filled.
  if (!orderArrived(state, order, now)) return { ok: false, reason: 'walking' };
  if (!orderReady(state, order)) {
    return { ok: false, reason: 'stock', kind };
  }

  let budsSold = order.qty;
  if (kind === 'basket') {
    const need = orderBasketNeeds(order);
    state.stock[order.strainId] = Math.max(0, (state.stock[order.strainId] || 0) - need.buds);
    state.joints[order.strainId] = Math.max(0, (state.joints[order.strainId] || 0) - need.joints);
    budsSold = need.buds + need.joints;
  } else if (kind === 'joint') state.joints[order.strainId] -= order.qty;
  else state.stock[order.strainId] -= order.qty;
  const tip = Math.max(0, wholeNumber(order.tip, 0, 0));
  state.coins += order.reward + tip;
  state.stats.orders += 1;
  state.stats.coinsEarned += order.reward + tip;
  addStrainMasterySold(state, order.strainId, budsSold);
  trackDaily(state, now, 'orders', 1);
  const vipResult = order.vipId ? recordVipServe(state, order.vipId, order.strainId, tip, now) : null;
  const leveling = addXp(state, orderXpGain(state, order.xp));
  state.orders[index] = createPendingOrder(state, now);

  return { ok: true, order, tip, vip: vipResult, levelsGained: leveling.gained, levelBefore: leveling.before, levelAfter: leveling.after };
}

// ---------- Plots and harvests ----------

export function plotProgress(state, plot, now) {
  if (!plot) return 0;
  const duration = growSeconds(state, plot.strainId) * 1000;
  return clamp((now - plot.startedAt) / duration, 0, 1);
}

export function isPlotRipe(state, plot, now) {
  if (!plot) return false;
  const duration = growSeconds(state, plot.strainId) * 1000;
  return now - plot.startedAt >= duration;
}

export function ripePlotIndices(state, now) {
  const out = [];
  for (let i = 0; i < state.unlockedPots; i += 1) {
    if (state.plots[i] && isPlotRipe(state, state.plots[i], now)) out.push(i);
  }
  return out;
}

export function nextStrainForPlot(state, plot) {
  const queued = plot && plot.nextStrainId;
  if (queued && STRAINS[queued] && state.unlocked[queued]) return queued;
  return state.selectedStrain && state.unlocked[state.selectedStrain] ? state.selectedStrain : 'lemon';
}

export function harvestPlot(state, idx, now) {
  if (idx < 0 || idx >= state.unlockedPots) return null;
  const plot = state.plots[idx];
  if (!plot || !isPlotRipe(state, plot, now)) return null;

  const harvestedStrain = plot.strainId;
  const qty = harvestYield(state, harvestedStrain);
  const xp = harvestXpGain(state, qty);

  state.stock[harvestedStrain] = (state.stock[harvestedStrain] || 0) + qty;
  state.stats.harvests += 1;
  state.stats.buds += qty;
  trackDaily(state, now, 'harvests', 1);
  const leveling = addXp(state, xp);

  const nextStrain = nextStrainForPlot(state, plot);
  plot.strainId = nextStrain;
  plot.nextStrainId = nextStrain;
  plot.startedAt = now;

  return {
    idx,
    strainId: harvestedStrain,
    nextStrainId: nextStrain,
    qty,
    xp,
    levelsGained: leveling.gained,
    levelBefore: leveling.before,
    levelAfter: leveling.after,
  };
}

export function harvestAll(state, now) {
  const results = [];
  for (let i = 0; i < state.unlockedPots; i += 1) {
    const result = harvestPlot(state, i, now);
    if (result) results.push(result);
  }
  return results;
}

// Worker catch-up. Banks every full cycle since startedAt once a plant has been ripe for minRipeMs.
export function catchUpPlot(state, idx, now, minRipeMs = 0) {
  if (idx < 0 || idx >= state.unlockedPots) return null;
  const plot = state.plots[idx];
  if (!plot) return null;
  const duration = growSeconds(state, plot.strainId) * 1000;
  const elapsed = now - plot.startedAt;
  if (elapsed < duration + Math.max(0, minRipeMs)) return null;

  const cycles = Math.floor(elapsed / duration);
  const qty = harvestYield(state, plot.strainId) * cycles;
  const xp = harvestXpGain(state, qty);
  const strainId = plot.strainId;

  state.stock[strainId] = (state.stock[strainId] || 0) + qty;
  state.stats.harvests += cycles;
  state.stats.buds += qty;
  trackDaily(state, now, 'harvests', cycles);
  const leveling = addXp(state, xp);

  const nextStrain = nextStrainForPlot(state, plot);
  if (nextStrain !== plot.strainId) {
    // Start a clean cycle with the strain queued for this pot.
    plot.strainId = nextStrain;
    plot.startedAt = now;
  } else {
    plot.startedAt += cycles * duration;
  }
  plot.nextStrainId = nextStrain;

  return {
    idx, strainId, nextStrainId: nextStrain, qty, cycles, xp,
    levelsGained: leveling.gained, levelBefore: leveling.before, levelAfter: leveling.after,
  };
}

// ---------- Jars and selling ----------

export function totalBuds(state) {
  return STRAIN_ORDER.reduce((sum, id) => sum + (state.stock[id] || 0), 0);
}

export function totalStockValue(state) {
  return STRAIN_ORDER.reduce((sum, id) => sum + (state.stock[id] || 0) * jarPrice(state, id), 0);
}

export function sellJar(state, strainId, qty = null, now = Date.now()) {
  if (!STRAIN_ORDER.includes(strainId)) return null;
  const owned = state.stock[strainId] || 0;
  const count = qty == null ? owned : Math.min(qty, owned);
  if (count <= 0) return null;

  const unit = jarPrice(state, strainId);
  const coins = unit * count;
  state.stock[strainId] = owned - count;
  state.coins += coins;
  state.stats.jarsSold += count;
  state.stats.coinsEarned += coins;
  addStrainMasterySold(state, strainId, count);
  trackDaily(state, now, 'sold', count);
  return { strainId, count, unit, coins };
}

export function sellAllJars(state, now = Date.now()) {
  let coins = 0;
  let count = 0;
  const byStrain = {};
  for (const id of STRAIN_ORDER) {
    const result = sellJar(state, id, null, now);
    if (result) {
      coins += result.coins;
      count += result.count;
      byStrain[id] = result;
    }
  }
  return { coins, count, byStrain };
}

// ---------- Joints ----------

export function jointPrice(state, strainId) {
  return Math.max(1, Math.round(jarPrice(state, strainId) * 2));
}

export function totalJoints(state) {
  return STRAIN_ORDER.reduce((sum, id) => sum + (state.joints?.[id] || 0), 0);
}

export function sellJoint(state, strainId, qty = null, now = Date.now()) {
  if (!STRAIN_ORDER.includes(strainId)) return null;
  const owned = state.joints?.[strainId] || 0;
  const count = qty == null ? owned : Math.min(qty, owned);
  if (count <= 0) return null;

  const unit = jointPrice(state, strainId);
  const coins = unit * count;
  state.joints[strainId] = owned - count;
  state.coins += coins;
  state.stats.jointsSold = (state.stats.jointsSold || 0) + count;
  state.stats.coinsEarned += coins;
  addStrainMasterySold(state, strainId, count);
  trackDaily(state, now, 'sold', count);
  return { strainId, count, unit, coins };
}

export function sellAllJoints(state, now = Date.now()) {
  let coins = 0;
  let count = 0;
  const byStrain = {};
  for (const id of STRAIN_ORDER) {
    const result = sellJoint(state, id, null, now);
    if (result) {
      coins += result.coins;
      count += result.count;
      byStrain[id] = result;
    }
  }
  return { coins, count, byStrain };
}

// ---------- Stock protection: keep jars set aside for open orders, food, active rollers, and the weekly market ----------

function emptyStrainCounts() {
  return Object.fromEntries(STRAIN_ORDER.map((id) => [id, 0]));
}

// How many jars and joints the current work is waiting for. Selling can use the surplus above this.
export function getStockNeeds(state) {
  const buds = emptyStrainCounts();
  const joints = emptyStrainCounts();
  const addOrder = (order) => {
    if (!order || order.pending || !STRAIN_ORDER.includes(order.strainId)) return;
    const qty = wholeNumber(order.qty, 0, 0);
    if (order.kind === 'joint') {
      joints[order.strainId] += qty;
    } else if (order.kind === 'basket') {
      const need = orderBasketNeeds(order);
      if (need) { buds[order.strainId] += need.buds; joints[order.strainId] += need.joints; }
    } else if (order.kind === 'food') {
      const dish = DISHES[order.dishId];
      if (dish) buds[order.strainId] += dish.buds * qty;
    } else {
      buds[order.strainId] += qty;
    }
  };
  for (const order of (Array.isArray(state.orders) ? state.orders : [])) addOrder(order);
  for (const order of (Array.isArray(state.online) ? state.online : [])) addOrder(order);
  for (const order of (Array.isArray(state.kitchen?.orders) ? state.kitchen.orders : [])) addOrder(order);
  const market = state.market;
  if (market && !market.claimed && STRAIN_ORDER.includes(market.strainId)) {
    const qty = wholeNumber(market.qty, 0, 0);
    if (market.kind === 'joint') joints[market.strainId] += qty;
    else buds[market.strainId] += qty;
  }
  const rollers = state.rollery && Array.isArray(state.rollery.rollers) ? state.rollery.rollers : [];
  for (const roller of rollers) {
    if (!roller || !roller.active || !roller.strainId || !STRAINS[roller.strainId]) continue;
    const need = roller.mode === 'count'
      ? Math.max(0, wholeNumber(roller.remaining, 0, 0) - wholeNumber(roller.buds, 0, 0))
      : 1;
    buds[roller.strainId] += need;
  }
  return { buds, joints };
}

// The stock that can be sold right now without touching anything an order, dish, or active roller needs.
export function getStockSurplus(state) {
  const needs = getStockNeeds(state);
  const buds = emptyStrainCounts();
  const joints = emptyStrainCounts();
  let totalBuds = 0;
  let totalJoints = 0;
  for (const id of STRAIN_ORDER) {
    const budSurplus = Math.max(0, wholeNumber(state.stock?.[id], 0, 0) - wholeNumber(needs.buds[id], 0, 0));
    const jointSurplus = Math.max(0, wholeNumber(state.joints?.[id], 0, 0) - wholeNumber(needs.joints[id], 0, 0));
    buds[id] = budSurplus;
    joints[id] = jointSurplus;
    totalBuds += budSurplus;
    totalJoints += jointSurplus;
  }
  return { buds, joints, totalBuds, totalJoints };
}

export function stockNeedFor(state, kind, strainId) {
  const needs = getStockNeeds(state);
  const map = kind === 'joint' ? needs.joints : needs.buds;
  return wholeNumber(map?.[strainId], 0, 0);
}

export function sellJarSurplus(state, strainId, now = Date.now()) {
  const qty = getStockSurplus(state).buds?.[strainId] || 0;
  if (qty <= 0) return null;
  return sellJar(state, strainId, qty, now);
}

export function sellAllJarSurplus(state, now = Date.now()) {
  let coins = 0;
  let count = 0;
  const byStrain = {};
  const surplus = getStockSurplus(state);
  for (const id of STRAIN_ORDER) {
    const qty = surplus.buds[id] || 0;
    if (qty <= 0) continue;
    const result = sellJar(state, id, qty, now);
    if (result) {
      coins += result.coins;
      count += result.count;
      byStrain[id] = result;
    }
  }
  return { coins, count, byStrain };
}

export function sellJointSurplus(state, strainId, now = Date.now()) {
  const qty = getStockSurplus(state).joints?.[strainId] || 0;
  if (qty <= 0) return null;
  return sellJoint(state, strainId, qty, now);
}

export function sellAllJointSurplus(state, now = Date.now()) {
  let coins = 0;
  let count = 0;
  const byStrain = {};
  const surplus = getStockSurplus(state);
  for (const id of STRAIN_ORDER) {
    const qty = surplus.joints[id] || 0;
    if (qty <= 0) continue;
    const result = sellJoint(state, id, qty, now);
    if (result) {
      coins += result.coins;
      count += result.count;
      byStrain[id] = result;
    }
  }
  return { coins, count, byStrain };
}

// ---------- "Needs you" list: the small set of jobs worth a player's attention right now ----------

export function getNeedsYou(state, now = Date.now()) {
  const items = [];

  // A hired Counter Cashier fills every ready order on their own, so these jobs only wait when there is no cashier.
  const cashierHired = (state.upgrades?.cashier || 0) > 0;
  if (!cashierHired) {
    const vipWaiting = (Array.isArray(state.orders) ? state.orders : [])
      .find((order) => order && !order.pending && order.vipId);
    if (vipWaiting) {
      items.push({
        id: 'vip', icon: 'star', target: 'shop', anchor: 'orders',
        text: `${vipWaiting.customer.name} (VIP) is waiting at the counter`,
      });
    }
    const readyOrders = (Array.isArray(state.orders) ? state.orders : [])
      .filter((order) => orderReady(state, order) && orderArrived(state, order, now)).length;
    if (readyOrders > 0) {
      items.push({
        id: 'orders', icon: 'store', target: 'shop', anchor: 'orders',
        text: readyOrders === 1 ? '1 order is ready to fill' : `${readyOrders} orders are ready to fill`,
      });
    }
  }

  const riderHired = (state.upgrades?.rider || 0) > 0;
  if (riderHired && !riderAutoPacks(state) && !cashierPacksOnline(state)) {
    const readyOnline = (Array.isArray(state.online) ? state.online : [])
      .filter((order) => order && !order.pending && orderHave(state, order) >= order.qty).length;
    if (readyOnline > 0) {
      items.push({
        id: 'online', icon: 'parcel', target: 'shop', anchor: 'online',
        text: readyOnline === 1 ? '1 online order is ready to pack' : `${readyOnline} online orders are ready to pack`,
      });
    }
  }

  const ripe = ripePlotIndices(state, now).length;
  if (ripe > 0) {
    items.push({
      id: 'ripe', icon: 'sprout', target: 'garden',
      text: ripe === 1 ? '1 plant is ready to trim' : `${ripe} plants are ready to trim`,
    });
  }

  const claimable = getJournalOverview(state, now).claimable || 0;
  if (claimable > 0) {
    items.push({
      id: 'journal', icon: 'book', target: 'journal',
      text: claimable === 1 ? 'A journal reward is ready' : `${claimable} journal rewards are ready`,
    });
  }

  const market = getMarketOverview(state, now);
  if (market.canSend) {
    items.push({ id: 'market', icon: 'sun', target: 'journal', text: "This week's market order is ready" });
  }

  const rollerHired = (state.upgrades?.roller || 0) > 0;
  if (rollerHired) {
    const count = rollerCount(state);
    const useRunner = (state.upgrades?.jarRunner || 0) > 0;
    const rollers = state.rollery && Array.isArray(state.rollery.rollers) ? state.rollery.rollers : [];
    for (let i = 0; i < count; i += 1) {
      const roller = rollers[i];
      if (!roller || !roller.active) continue;
      if ((roller.buds || 0) >= 1) continue;
      if (rollerFetching(roller)) continue;
      if (useRunner || (state.stock?.[roller.strainId] || 0) < 1) {
        items.push({
          id: `roller-${i}`, icon: 'joint', target: 'roller', roller: i,
          text: `Roller ${i + 1} is waiting for jars`,
        });
      }
    }
  }

  const waitingBoxes = state.kitchen?.deliver?.boxes;
  if ((state.upgrades?.foodRider || 0) <= 0 && Array.isArray(waitingBoxes) && waitingBoxes.length > 0) {
    items.push({
      id: 'kitchen-boxes', icon: 'kitchen', target: 'upgrades', upgradeGroup: 'kitchen',
      text: 'Food boxes are waiting for a Kitchen Courier',
    });
  }

  if (headShopBuilt(state)) {
    const H = ensureHead(state);
    if (!headShopActive(state)) {
      const noCashier = (state.upgrades?.hsCashier || 0) <= 0;
      const noStocker = (state.upgrades?.hsStocker || 0) <= 0;
      const crewText = noCashier && noStocker ? 'Hire the head shop cashier and stocker'
        : noCashier ? 'Hire the head shop cashier' : 'Hire the head shop stocker';
      items.push({ id: 'head-crew', icon: 'register', target: 'upgrades', upgradeGroup: 'headshop', text: crewText });
    } else if (!H.autoOrder && H.truck.status === 'away' && headStorageTotal(state) <= HEAD_TRUCK_ORDER_AT) {
      items.push({ id: 'head-truck', icon: 'truck', target: 'shop', anchor: 'head', text: 'The head shop truck is waiting for you' });
    } else {
      const emptyFixture = headOpenFixtures(state).find((fixtureId) => headShelfCount(state, fixtureId) === 0);
      if (emptyFixture && !H.stocker.job && H.truck.status !== 'coming' && H.truck.boxes.length === 0) {
        const fixture = HEAD_FIXTURES[emptyFixture];
        if (headStorageTotal(state) <= 0) items.push({ id: `head-empty-${emptyFixture}`, icon: fixture.icon, target: 'shop', anchor: 'head', text: `${fixture.name} is empty at the head shop` });
      }
    }
  }

  return items;
}

// Turn one bud of a strain into one joint.
export function rollJoint(state, strainId) {
  if (!STRAINS[strainId]) return { ok: false, reason: 'missing' };
  if ((state.stock[strainId] || 0) < 1) return { ok: false, reason: 'stock' };
  state.stock[strainId] -= 1;
  state.joints[strainId] = (state.joints[strainId] || 0) + 1;
  state.stats.jointsRolled = (state.stats.jointsRolled || 0) + 1;
  const leveling = addXp(state, JOINT_XP);
  return {
    ok: true, strainId, xp: JOINT_XP,
    levelBefore: leveling.before, levelAfter: leveling.after, levelsGained: leveling.gained,
  };
}

// ---------- Rolling room: rollers and the Jar Runner ----------

function freshRollerState() {
  return {
    strainId: null, mode: 'endless', count: 5, active: false, remaining: null, batch: null, nextAt: null, buds: 0,
    fetchStartedAt: null, fetchGrabAt: null, fetchBackAt: null, fetchEndsAt: null, fetchQty: 0, fetchGrabbed: false, fetchStrainId: null,
  };
}

function freshRunnerState() {
  return { status: 'home', strainId: null, target: -1, qty: 0, want: 0, grabbed: false, startedAt: null, grabAt: null, endsAt: null, bringAt: null, restUntil: 0 };
}

export function freshRollery() {
  return { rollers: Array.from({ length: ROLLERY_SLOTS }, freshRollerState), runner: freshRunnerState(), runner2: freshRunnerState(), cursor: 0, waiting: Array(ROLLERY_SLOTS).fill(false) };
}

function ensureRollery(state) {
  if (!state.rollery || typeof state.rollery !== 'object') state.rollery = freshRollery();
  const R = state.rollery;
  if (!Array.isArray(R.rollers)) R.rollers = [];
  for (let i = 0; i < ROLLERY_SLOTS; i += 1) {
    const src = R.rollers[i] && typeof R.rollers[i] === 'object' ? R.rollers[i] : {};
    R.rollers[i] = {
      strainId: src.strainId && STRAINS[src.strainId] ? src.strainId : null,
      mode: src.mode === 'count' ? 'count' : 'endless',
      count: clamp(Number.isFinite(Number(src.count)) ? Math.floor(Number(src.count)) : 5, ROLL_MIN, ROLL_MAX),
      active: Boolean(src.active),
      remaining: src.remaining != null && Number.isFinite(Number(src.remaining)) ? Math.max(0, Math.floor(Number(src.remaining))) : null,
      batch: src.batch != null && Number.isFinite(Number(src.batch)) ? Math.max(1, Math.floor(Number(src.batch))) : null,
      nextAt: src.nextAt != null && Number.isFinite(Number(src.nextAt)) ? Number(src.nextAt) : null,
      buds: clamp(Number.isFinite(Number(src.buds)) ? Math.floor(Number(src.buds)) : 0, 0, ROLLERY_JAR_MAX),
      fetchStartedAt: src.fetchStartedAt != null && Number.isFinite(Number(src.fetchStartedAt)) ? Number(src.fetchStartedAt) : null,
      fetchGrabAt: src.fetchGrabAt != null && Number.isFinite(Number(src.fetchGrabAt)) ? Number(src.fetchGrabAt) : null,
      fetchBackAt: src.fetchBackAt != null && Number.isFinite(Number(src.fetchBackAt)) ? Number(src.fetchBackAt) : null,
      fetchEndsAt: src.fetchEndsAt != null && Number.isFinite(Number(src.fetchEndsAt)) ? Number(src.fetchEndsAt) : null,
      fetchQty: Math.max(0, Math.floor(Number(src.fetchQty) || 0)),
      fetchGrabbed: Boolean(src.fetchGrabbed),
      fetchStrainId: src.fetchStrainId && STRAINS[src.fetchStrainId] ? src.fetchStrainId : null,
    };
  }
  R.rollers.length = ROLLERY_SLOTS;
  if (!R.runner || typeof R.runner !== 'object') R.runner = freshRunnerState();
  if (!R.runner2 || typeof R.runner2 !== 'object') R.runner2 = freshRunnerState();
  R.cursor = clamp(Math.floor(Number(R.cursor) || 0), 0, ROLLERY_SLOTS - 1);
  if (!Array.isArray(R.waiting) || R.waiting.length !== ROLLERY_SLOTS) R.waiting = Array(ROLLERY_SLOTS).fill(false);
  return R;
}

function rollerAt(state, index) {
  const R = ensureRollery(state);
  const i = clamp(Math.floor(Number(index) || 0), 0, ROLLERY_SLOTS - 1);
  return { R, i, roller: R.rollers[i] };
}

// Change one roller's strain, mode, or set number while its job is stopped.
export function configureRoll(state, patch = {}, index = 0) {
  const { roller } = rollerAt(state, index);
  if (roller.active) return { ok: false, reason: 'active' };
  if (patch.strainId !== undefined) {
    if (!STRAINS[patch.strainId] || !state.unlocked[patch.strainId]) return { ok: false, reason: 'strain' };
    roller.strainId = patch.strainId;
  }
  if (patch.mode === 'endless' || patch.mode === 'count') roller.mode = patch.mode;
  if (patch.count !== undefined) {
    const n = Number(patch.count);
    if (!Number.isFinite(n)) return { ok: false, reason: 'count' };
    roller.count = clamp(Math.floor(n), ROLL_MIN, ROLL_MAX);
  }
  return { ok: true, roll: roller };
}

export function startRoll(state, now = Date.now(), index = 0) {
  const raw = Math.floor(Number(index) || 0);
  if ((state.upgrades?.rollery || 0) <= 0 || raw < 0 || raw >= rollerCount(state)) return { ok: false, reason: 'worker' };
  const { i, roller } = rollerAt(state, raw);
  if (roller.active) return { ok: false, reason: 'active' };
  let strainId = roller.strainId && STRAINS[roller.strainId] && state.unlocked[roller.strainId] ? roller.strainId : null;
  if (!strainId) strainId = STRAIN_ORDER.find((id) => state.unlocked[id] && (state.stock[id] || 0) > 0) || null;
  if (!strainId) return { ok: false, reason: 'stock' };
  if ((state.stock[strainId] || 0) < 1 && (roller.buds || 0) < 1) return { ok: false, reason: 'stock' };
  const ms = rollerJointMs(state);
  roller.strainId = strainId;
  roller.active = true;
  roller.nextAt = now + ms;
  if (roller.mode === 'count') {
    roller.batch = roller.count;
    roller.remaining = roller.count;
  } else {
    roller.batch = null;
    roller.remaining = null;
  }
  return { ok: true, index: i, strainId, mode: roller.mode, count: roller.mode === 'count' ? roller.count : null, ms };
}

export function stopRoll(state, index = 0) {
  const { roller } = rollerAt(state, index);
  const wasActive = roller.active;
  roller.active = false;
  roller.remaining = null;
  roller.batch = null;
  roller.nextAt = null;
  if (rollerFetching(roller)) clearRollerFetch(state, roller);
  return { ok: true, wasActive };
}

// True while a roller is on its own jar run to the shop shelf (only when no Jar Runner is hired).
export function rollerFetching(roller) {
  return Boolean(roller) && roller.fetchStartedAt != null && Number.isFinite(Number(roller.fetchStartedAt));
}

// Cancel a roller's own jar run. Any jars already taken from the shelf go back on it.
function clearRollerFetch(state, roller) {
  const qty = roller.fetchQty || 0;
  const strainId = roller.fetchStrainId;
  if (qty > 0 && strainId && STRAINS[strainId]) {
    state.stock[strainId] = Math.max(0, (state.stock[strainId] || 0) + qty);
  }
  roller.fetchStartedAt = null; roller.fetchGrabAt = null; roller.fetchBackAt = null; roller.fetchEndsAt = null;
  roller.fetchQty = 0; roller.fetchGrabbed = false; roller.fetchStrainId = null;
}

// Move a roller one step closer to a new jar run: grab at the shelf, then head back to the table.
function stepRollerFetch(state, roller, index, now, events) {
  let changed = false;
  const strainId = roller.strainId;
  if (now >= roller.fetchGrabAt && !roller.fetchGrabbed) {
    roller.fetchGrabbed = true;
    const take = Math.min(roller.fetchQty || 0, state.stock[strainId] || 0);
    if (take < 1) {
      // The shelf ran dry. Go back to the table and try again later.
      roller.fetchStartedAt = null; roller.fetchGrabAt = null; roller.fetchBackAt = null; roller.fetchEndsAt = null;
      roller.fetchQty = 0; roller.fetchGrabbed = false; roller.fetchStrainId = null;
      events.push({ type: 'rollerEmpty', index, strainId });
      return true;
    }
    state.stock[strainId] = Math.max(0, (state.stock[strainId] || 0) - take);
    roller.fetchQty = take;
    roller.fetchStrainId = strainId;
    changed = true;
    events.push({ type: 'rollerGrabbed', index, strainId, qty: take });
  }
  if (now >= roller.fetchEndsAt) {
    const qty = roller.fetchQty || 0;
    const tripStrain = roller.fetchStrainId && STRAINS[roller.fetchStrainId] ? roller.fetchStrainId : strainId;
    roller.fetchStartedAt = null; roller.fetchGrabAt = null; roller.fetchBackAt = null; roller.fetchEndsAt = null;
    roller.fetchQty = 0; roller.fetchGrabbed = false; roller.fetchStrainId = null;
    if (qty > 0) {
      if (tripStrain === strainId) roller.buds = Math.min(ROLLERY_JAR_MAX, (roller.buds || 0) + qty);
      else if (STRAINS[tripStrain]) state.stock[tripStrain] = (state.stock[tripStrain] || 0) + qty;
      changed = true;
      events.push({ type: 'runnerDelivered', index, strainId: tripStrain, qty, self: true });
    }
  }
  return changed;
}

// Turn one jar from a roller's tray into a joint.
function rollFromTray(state, roller, strainId) {
  if ((roller.buds || 0) < 1) return { ok: false, reason: 'stock' };
  roller.buds -= 1;
  state.joints[strainId] = (state.joints[strainId] || 0) + 1;
  state.stats.jointsRolled = (state.stats.jointsRolled || 0) + 1;
  const leveling = addXp(state, JOINT_XP);
  return { ok: true, strainId, xp: JOINT_XP, levelBefore: leveling.before, levelAfter: leveling.after };
}

// Pick the active roller that needs jars the most. Only rollers with a low tray and buds on the shelf count.
// With a second runner, each runner skips the roller the other one is already fetching for and leaves its jars alone.
function pickRunnerTarget(state, R, count, carry, other = null) {
  // Round robin from the last served roller, so every roller gets its turn.
  for (let k = 0; k < count; k += 1) {
    const i = (R.cursor + k) % count;
    const roller = R.rollers[i];
    if (!roller || !roller.active) continue;
    if (other && other.status === 'fetch' && other.target === i) continue;
    const strainId = roller.strainId;
    if (!strainId || !STRAINS[strainId]) continue;
    const buds = roller.buds || 0;
    const room = ROLLERY_JAR_MAX - buds;
    if (room <= 0) continue;
    const needed = roller.remaining != null ? Math.max(0, roller.remaining - buds) : Infinity;
    if (needed <= 0) continue;
    if (buds >= carry) continue;
    const stock = state.stock[strainId] || 0;
    const reserved = other && other.status === 'fetch' && other.strainId === strainId && !other.grabbed ? Math.max(0, Number(other.want) || 0) : 0;
    const available = stock - reserved;
    if (available < 1) continue;
    const qty = Math.min(carry, available, room, needed);
    if (qty < 1) continue;
    return { target: i, strainId, qty, buds };
  }
  return null;
}

// Advance one Jar Runner: fetch jars from the shelf, bring them back, and hand them to a roller.
function stepJarRunner(state, R, count, runner, other, now, legMs, grabMs, cap, events) {
  let changed = false;
  const speed = runnerSpeed(state);
  if (runner.status === 'fetch') {
    if (!Number.isFinite(Number(runner.grabAt)) || !Number.isFinite(Number(runner.endsAt))) {
      Object.assign(runner, freshRunnerState());
      return true;
    } else if (now >= runner.grabAt && !runner.grabbed) {
      runner.grabbed = true;
      const strainId = runner.strainId;
      const take = strainId && STRAINS[strainId] ? Math.min(runner.want || 0, state.stock[strainId] || 0) : 0;
      if (take < 1) {
        // The shelf ran dry. Head back and try again in a moment.
        const oldStrain = strainId;
        runner.status = 'home'; runner.restUntil = now + 900;
        runner.strainId = null; runner.target = -1; runner.want = 0; runner.startedAt = null; runner.grabAt = null; runner.endsAt = null; runner.grabbed = false;
        changed = true;
        events.push({ type: 'runnerEmpty', strainId: oldStrain });
      } else {
        state.stock[strainId] = Math.max(0, (state.stock[strainId] || 0) - take);
        runner.qty = take;
        changed = true;
        events.push({ type: 'runnerGrabbed', strainId, qty: take, target: runner.target });
      }
    }
    if (runner.status === 'fetch' && now >= runner.endsAt) {
      const roller = R.rollers[runner.target];
      if (!roller || runner.qty < 1) {
        Object.assign(runner, freshRunnerState());
        runner.restUntil = now + 400;
        changed = true;
      } else {
        const walkMs = Math.max(200, Math.round((RUNNER_WALK_PX[clamp(runner.target, 0, ROLLERY_SLOTS - 1)] / speed) * 1000));
        runner.status = 'bring'; runner.startedAt = now; runner.bringAt = now + walkMs;
        changed = true;
        events.push({ type: 'runnerBack', strainId: runner.strainId, qty: runner.qty, target: runner.target });
      }
    }
  } else if (runner.status === 'bring') {
    if (!Number.isFinite(Number(runner.bringAt))) runner.bringAt = now;
    if (now >= runner.bringAt) {
      const roller = R.rollers[runner.target];
      const strainId = runner.strainId;
      const qty = runner.qty || 0;
      if (roller && qty > 0 && strainId) {
        roller.buds = Math.min(ROLLERY_JAR_MAX, (roller.buds || 0) + qty);
        events.push({ type: 'runnerDelivered', index: runner.target, strainId, qty });
        changed = true;
      }
      Object.assign(runner, freshRunnerState());
      runner.restUntil = now + 250;
    }
  } else if (runner.status !== 'home') {
    Object.assign(runner, freshRunnerState());
    changed = true;
  }
  if (runner.status === 'home' && now >= (runner.restUntil || 0)) {
    const pick = pickRunnerTarget(state, R, count, cap, other);
    if (pick) {
      R.cursor = (pick.target + 1) % count;
      runner.status = 'fetch'; runner.target = pick.target; runner.strainId = pick.strainId;
      runner.qty = 0; runner.grabbed = false; runner.want = pick.qty;
      runner.startedAt = now; runner.grabAt = now + legMs; runner.endsAt = now + legMs * 2 + grabMs;
      changed = true;
      events.push({ type: 'runnerStart', strainId: pick.strainId, qty: pick.qty, target: pick.target });
    }
  }
  return changed;
}

// Stop one runner and put any jars in its arms back on the shelf.
function parkJarRunner(state, runner) {
  const busy = runner.status !== 'home' || (runner.qty || 0) > 0;
  if (runner.qty > 0 && runner.strainId && STRAINS[runner.strainId]) {
    state.stock[runner.strainId] = Math.max(0, state.stock[runner.strainId] || 0) + runner.qty;
  }
  Object.assign(runner, freshRunnerState());
  return busy;
}

// Rollers turn jars on their tray into joints. Without a Jar Runner, each roller walks to the shop shelf for its own jars.
// Once a Jar Runner is hired, rollers stay at their tables and wait while the runner brings them jars.
export function tickRollery(state, now = Date.now()) {
  const events = [];
  let changed = false;
  const R = ensureRollery(state);
  const count = rollerCount(state);
  const active = rolleryActive(state);
  const runnerLevel = state.upgrades?.jarRunner || 0;
  const useRunner = runnerLevel > 0;

  if (active) {
    const ms = rollerJointMs(state);
    for (let i = 0; i < count; i += 1) {
      const roller = R.rollers[i];
      if (!roller.active || !ms) continue;
      const strainId = roller.strainId;
      if (!strainId || !STRAINS[strainId]) { roller.active = false; roller.nextAt = null; changed = true; continue; }
      if (!Number.isFinite(Number(roller.nextAt))) roller.nextAt = now + ms;
      const before = levelInfo(state.xp).level;
      let made = 0; let guard = 0; let finishedNow = false;
      while (guard < 250 && roller.active) {
        guard += 1;
        if (now < roller.nextAt) break;
        // A roller needs a jar on its own tray. It never rolls straight from the shop shelf.
        if ((roller.buds || 0) < 1) { roller.nextAt = now; break; }
        const res = rollFromTray(state, roller, strainId);
        if (!res.ok) { roller.nextAt = now; break; }
        made += 1;
        roller.nextAt += ms;
        if (roller.remaining != null) {
          roller.remaining -= 1;
          if (roller.remaining <= 0) {
            roller.active = false;
            roller.nextAt = null;
            finishedNow = true;
            break;
          }
        }
      }
      if (made > 0 || finishedNow) {
        changed = true;
        const after = levelInfo(state.xp).level;
        events.push({
          type: 'rolled', index: i, strainId, made, finishedNow, active: roller.active,
          remaining: roller.remaining, batch: roller.batch, levelBefore: before, levelAfter: after,
        });
      }
    }
  }

  // No Jar Runner yet: each roller walks to the shop shelf and brings back jars for its own tray.
  if (active && !useRunner) {
    const speed = RUNNER_SPEED[1] * rollPetSpeed(state);
    const legMs = Math.max(200, Math.round((RUNNER_LEG_PX / speed) * 1000));
    const grabMs = Math.round(RUNNER_GRAB_SECONDS * 1000);
    for (let i = 0; i < count; i += 1) {
      const roller = R.rollers[i];
      if (!roller) continue;
      const strainId = roller.strainId;
      if (!roller.active || !strainId || !STRAINS[strainId]) {
        if (rollerFetching(roller)) { clearRollerFetch(state, roller); changed = true; }
        continue;
      }
      if (rollerFetching(roller)) {
        if (stepRollerFetch(state, roller, i, now, events)) changed = true;
        continue;
      }
      // Head out only when the tray is empty and the shelf has jars this roller needs.
      if ((roller.buds || 0) >= 1) continue;
      const needed = roller.remaining != null ? Math.max(0, roller.remaining) : Infinity;
      const stock = state.stock[strainId] || 0;
      const want = Math.min(ROLLERY_JAR_MAX, ROLLERY_JAR_MAX - (roller.buds || 0), stock, needed);
      if (want < 1) continue;
      roller.fetchStartedAt = now; roller.fetchGrabAt = now + legMs;
      roller.fetchBackAt = now + legMs + grabMs; roller.fetchEndsAt = now + legMs * 2 + grabMs;
      roller.fetchQty = want; roller.fetchGrabbed = false; roller.fetchStrainId = null;
      changed = true;
      events.push({ type: 'rollerFetch', index: i, strainId, qty: want });
    }
  } else {
    // A hired runner handles every jar run, so any roller still out on its own run heads back.
    for (let i = 0; i < ROLLERY_SLOTS; i += 1) {
      const roller = R.rollers[i];
      if (roller && rollerFetching(roller)) { clearRollerFetch(state, roller); changed = true; }
    }
  }

  // Jar Runner: fetch jars for the roller that needs them most. A second runner shares the trips once hired.
  const runner = R.runner;
  const runner2 = R.runner2;
  if (active && useRunner) {
    const speed = runnerSpeed(state);
    const legMs = Math.max(200, Math.round((RUNNER_LEG_PX / speed) * 1000));
    const grabMs = Math.round(RUNNER_GRAB_SECONDS * 1000);
    const cap = runnerCarry(state);
    if (stepJarRunner(state, R, count, runner, runner2, now, legMs, grabMs, cap, events)) changed = true;
    if (runner2Hired(state)) {
      if (stepJarRunner(state, R, count, runner2, runner, now, legMs, grabMs, cap, events)) changed = true;
    } else if (parkJarRunner(state, runner2)) changed = true;
  } else {
    // The runners stopped (no runner hired yet or the room closed). Put any carried jars back on the shelf.
    if (parkJarRunner(state, runner)) changed = true;
    if (parkJarRunner(state, runner2)) changed = true;
  }

  // Tell the shop when a roller starts or stops waiting for jars.
  for (let i = 0; i < ROLLERY_SLOTS; i += 1) {
    const roller = R.rollers[i];
    const fetchingNow = Boolean(roller.active && !useRunner && rollerFetching(roller));
    const nowWaiting = Boolean(roller.active && (roller.buds || 0) < 1 && !fetchingNow && (useRunner || (state.stock[roller.strainId] || 0) < 1));
    if (nowWaiting !== Boolean(R.waiting[i])) {
      R.waiting[i] = nowWaiting;
      changed = true;
      if (i < count) events.push({ type: nowWaiting ? 'waiting' : 'stocked', index: i });
    }
  }
  return { changed, events };
}

// ---------- Kettle corner ----------

// The tea keeper pours one cup each time the kettle is due. Every cup earns a small tip.
export function tickKettle(state, now = Date.now()) {
  const level = state.upgrades?.keeper || 0;
  if (level <= 0) return null;
  const ms = keeperTeaMs(state);
  if (!ms) return null;
  if (!state.kettle || !Number.isFinite(Number(state.kettle.nextAt))) state.kettle = { nextAt: now + ms };
  let cups = 0;
  while (now >= state.kettle.nextAt && cups < 25) {
    cups += 1;
    state.kettle.nextAt += ms;
  }
  if (state.kettle.nextAt < now) state.kettle.nextAt = now + ms;
  if (cups <= 0) return null;
  const coins = cups * (TEA_TIPS[level] + Math.floor(perkTotal(state, 'teaTip')));
  const xp = cups * TEA_XP_PER_CUP;
  const before = levelInfo(state.xp).level;
  state.coins += coins;
  state.stats.coinsEarned += coins;
  state.stats.teaServed = (state.stats.teaServed || 0) + cups;
  addXp(state, xp);
  const after = levelInfo(state.xp).level;
  return { cups, coins, xp, levelBefore: before, levelAfter: after };
}

// ---------- Shop pets ----------

// Each owned pet gets petted by a guest now and then for a small tip. `guestReady` is true while someone is free to pet.
// Snooze also takes short naps in his bed. While he sleeps no guest can pet him, so no tip is earned.
export function tickPets(state, now = Date.now(), guestReady = true) {
  const events = [];
  if (!state.pets || typeof state.pets !== 'object') state.pets = {};
  for (const id of PET_UPGRADES) {
    if (!((state.upgrades?.[id] || 0) > 0)) {
      if (state.pets[id]) { state.pets[id].nextAt = null; state.pets[id].asleep = false; }
      continue;
    }
    const ms = petTipMs(id);
    if (!ms) continue;
    const slot = state.pets[id] && typeof state.pets[id] === 'object' ? state.pets[id] : (state.pets[id] = { nextAt: null });
    if (slot.nextAt == null || !Number.isFinite(Number(slot.nextAt))) slot.nextAt = now + ms;
    const sleepCfg = PET_SLEEP_SECONDS[id];
    if (sleepCfg) {
      if (slot.nextSleepAt == null || !Number.isFinite(Number(slot.nextSleepAt))) slot.nextSleepAt = now + sleepCfg.first * 1000;
      if (slot.sleepUntil == null || !Number.isFinite(Number(slot.sleepUntil))) slot.sleepUntil = 0;
      let asleep = now < slot.sleepUntil;
      if (!asleep && now >= slot.nextSleepAt) {
        slot.sleepUntil = now + sleepCfg.nap * 1000;
        slot.nextSleepAt = slot.sleepUntil + sleepCfg.every * 1000;
        asleep = true;
        events.push({ pet: id, sleep: true });
      }
      if (asleep !== Boolean(slot.asleep)) {
        slot.asleep = asleep;
        if (!asleep) events.push({ pet: id, sleep: false });
      }
      if (asleep) { slot.nextAt = Math.max(Number(slot.nextAt) || 0, slot.sleepUntil + 1500); continue; }
    }
    if (now < slot.nextAt) continue;
    if (!guestReady) continue;
    const tip = petTipFor(state, id);
    if (tip <= 0) { slot.nextAt = now + ms; continue; }
    state.coins += tip;
    state.stats.coinsEarned = (state.stats.coinsEarned || 0) + tip;
    state.stats.petTips = (state.stats.petTips || 0) + 1;
    slot.nextAt = now + ms;
    events.push({ pet: id, coins: tip });
  }
  return events;
}

// ---------- Upgrades and strains ----------

export function buyUpgrade(state, key, now) {
  const upgrade = UPGRADES[key];
  if (!upgrade) return { ok: false, reason: 'missing' };
  const current = state.upgrades[key] || 0;
  if (current >= upgrade.max) return { ok: false, reason: 'maxed' };

  const missing = upgradeMissingRequirement(state, key);
  if (missing) return { ok: false, reason: 'requires', requires: missing };

  const reqLevel = upgradeLevelRequirement(state, key);
  const level = levelInfo(state.xp).level;
  if (level < reqLevel) {
    return { ok: false, reason: 'level', reqLevel };
  }

  const cost = upgrade.costs[current];
  if (state.coins < cost) {
    return { ok: false, reason: 'coins', cost, short: cost - state.coins };
  }

  state.coins -= cost;
  state.upgrades[key] = current + 1;
  const newLevel = current + 1;
  let newPotIndex = null;

  if (key === 'keeper') {
    state.kettle = { nextAt: now + keeperTeaMs(state) };
  }
  if (key === 'loungePet') {
    const L = ensureLounge(state);
    L.pet.nextAt = now + loungePetIntervalMs(state);
  }
  if (key === 'rider') {
    if (!state.deliver || typeof state.deliver !== 'object') state.deliver = freshDeliver();
    state.deliver.autoPackAt = null;
    ensureOnlineOrders(state, now);
  }
  if (PET_UPGRADES.includes(key)) {
    if (!state.pets || typeof state.pets !== 'object') state.pets = {};
    const prev = state.pets[key] && typeof state.pets[key] === 'object' ? state.pets[key] : {};
    state.pets[key] = { nextAt: now + petTipMs(key), sleepUntil: prev.sleepUntil || 0, nextSleepAt: prev.nextSleepAt == null ? null : prev.nextSleepAt, asleep: Boolean(prev.asleep) };
  }
  if ((key === 'roller' || key === 'rollPet') && state.rollery && Array.isArray(state.rollery.rollers)) {
    const ms = rollerJointMs(state);
    for (const roller of state.rollery.rollers) {
      if (roller && roller.active) roller.nextAt = now + ms;
    }
  }
  if ((key === 'kitchen' || key === 'chef') && state.kitchen && kitchenActive(state)) {
    // Fresh food orders appear as soon as the kitchen can cook.
    const orders = Array.isArray(state.kitchen.orders) ? state.kitchen.orders : [];
    while (orders.length < KITCHEN_ORDER_SLOTS) orders.push(createFoodOrder(state, now, Math.random, orders));
    state.kitchen.orders = orders.slice(0, KITCHEN_ORDER_SLOTS);
  }
  if (key === 'headshop') {
    // A free starter stock case fills the back room. Stock is shared by every shelf and item.
    const H = ensureHead(state);
    headAddStorageUnits(H, HEAD_START_STOCK);
  }

  if (key === 'pots') {
    const oldCount = state.unlockedPots;
    state.unlockedPots = Math.min(POT_COUNT, STARTING_POTS + newLevel);
    const nextStrain = state.selectedStrain && state.unlocked[state.selectedStrain]
      ? state.selectedStrain
      : 'lemon';
    for (let i = oldCount; i < state.unlockedPots; i += 1) {
      state.plots[i].strainId = nextStrain;
      state.plots[i].nextStrainId = nextStrain;
      state.plots[i].startedAt = now;
      state.plots[i].keep = false;
      state.plots[i].potStyle = 'clay';
      newPotIndex = i;
    }
  }

  return { ok: true, key, cost, level: newLevel, newPotIndex, potCount: state.unlockedPots };
}

export function unlockStrain(state, id) {
  const strain = STRAINS[id];
  if (!strain) return { ok: false, reason: 'missing' };
  if (state.unlocked[id]) return { ok: false, reason: 'owned' };

  const level = levelInfo(state.xp).level;
  if (level < strain.unlockLevel) {
    return { ok: false, reason: 'level', reqLevel: strain.unlockLevel };
  }
  if (state.coins < strain.cost) {
    return { ok: false, reason: 'coins', cost: strain.cost, short: strain.cost - state.coins };
  }

  state.coins -= strain.cost;
  state.unlocked[id] = true;
  state.selectedStrain = id;
  return { ok: true, strain, ...sowStrainAcrossPots(state, id) };
}

function sowStrainAcrossPots(state, id) {
  let kept = 0;
  let changed = 0;
  let open = 0;
  for (let i = 0; i < state.unlockedPots; i += 1) {
    const plot = state.plots[i];
    if (!plot) continue;
    if (plot.keep) { kept += 1; continue; }
    open += 1;
    if (plot.nextStrainId !== id) changed += 1;
    plot.nextStrainId = id;
  }
  return { kept, changed, open };
}

// Set the default strain and put it next in every unlocked pot that is not kept.
export function selectStrain(state, id) {
  if (!STRAINS[id] || !state.unlocked[id]) return { ok: false, reason: 'locked' };
  state.selectedStrain = id;
  return { ok: true, strain: STRAINS[id], ...sowStrainAcrossPots(state, id) };
}

// Choose what one pot plants next, without changing any other pot.
export function setPotStrain(state, idx, id) {
  if (!Number.isInteger(idx) || idx < 0 || idx >= state.unlockedPots) return { ok: false, reason: 'pot' };
  if (!STRAINS[id] || !state.unlocked[id]) return { ok: false, reason: 'locked' };
  const plot = state.plots[idx];
  if (!plot) return { ok: false, reason: 'pot' };
  const changed = plot.nextStrainId !== id;
  plot.nextStrainId = id;
  return { ok: true, idx, strain: STRAINS[id], changed };
}

// Keep this pot on its chosen strain when "Sow all" or a new unlock sows other pots.
export function setPotKeep(state, idx, keep) {
  if (!Number.isInteger(idx) || idx < 0 || idx >= state.unlockedPots) return { ok: false, reason: 'pot' };
  const plot = state.plots[idx];
  if (!plot) return { ok: false, reason: 'pot' };
  const next = keep === undefined ? !plot.keep : Boolean(keep);
  const changed = Boolean(plot.keep) !== next;
  plot.keep = next;
  return { ok: true, idx, keep: next, changed };
}

// Pot styles open as the shop gains levels. Each pot keeps its own style.
export function potStyleUnlocked(state, styleId) {
  const style = POT_STYLES[styleId];
  if (!style) return false;
  return levelInfo(state?.xp || 0).level >= style.unlockLevel;
}

export function setPotStyle(state, idx, styleId) {
  if (!Number.isInteger(idx) || idx < 0 || idx >= state.unlockedPots) return { ok: false, reason: 'pot' };
  const style = POT_STYLES[styleId];
  if (!style) return { ok: false, reason: 'missing' };
  if (!potStyleUnlocked(state, styleId)) return { ok: false, reason: 'level', reqLevel: style.unlockLevel };
  const plot = state.plots[idx];
  if (!plot) return { ok: false, reason: 'pot' };
  const previous = POT_STYLES[plot.potStyle] ? plot.potStyle : 'clay';
  const changed = previous !== styleId;
  plot.potStyle = styleId;
  return { ok: true, idx, style, changed };
}

// ---------- Head shop helpers ----------

// True once the Head Shop is built.
export function headShopBuilt(state) {
  return (state?.upgrades?.headshop || 0) > 0;
}

// True once the shop is built and both workers are hired, so guests can come in.
export function headShopActive(state) {
  return headShopBuilt(state) && (state?.upgrades?.hsCashier || 0) > 0 && (state?.upgrades?.hsStocker || 0) > 0;
}

// How long the head shop cashier takes to ring up one sale, in milliseconds. 0 means no cashier.
export function headCashierMs(state) {
  const base = HEAD_CASHIER_MS[state?.upgrades?.hsCashier || 0] || 0;
  return base ? Math.max(400, Math.round(base / headPetSpeed(state))) : 0;
}

// How many guests the cashier can ring up at once. Top level opens a second register.
export function headCashierRegisters(state) {
  return HEAD_CASHIER_REGISTERS[state?.upgrades?.hsCashier || 0] || 0;
}

// How many boxes the stocker carries in one trip.
export function headStockerCarry(state) {
  return HEAD_STOCKER_CARRY[state?.upgrades?.hsStocker || 0] || 0;
}

// Walk speed boost for the stocker.
export function headStockerSpeed(state) {
  return (HEAD_STOCKER_SPEED[state?.upgrades?.hsStocker || 0] || 0) * headPetSpeed(state);
}

// The fixtures that are built and can hold stock right now.
export function headOpenFixtures(state) {
  if (!headShopBuilt(state)) return [];
  const out = ['papers', 'lighters'];
  if ((state.upgrades?.headDrinks || 0) > 0) out.push('drinks');
  if ((state.upgrades?.headGlass || 0) > 0) out.push('glass');
  return out;
}

// How often a new guest walks in, in milliseconds. More fixtures bring more guests.
export function headGuestIntervalMs(state) {
  const open = headOpenFixtures(state);
  if (open.includes('glass')) return 5500;
  if (open.includes('drinks')) return 6500;
  return 8000;
}

// The price of the shared restock truck, after the top stocker level discount.
export function headLoadPrice(state) {
  const load = HEAD_LOADS.mixed;
  const discount = (state?.upgrades?.hsStocker || 0) >= 4 ? 1 - HEAD_STOCKER_DISCOUNT : 1;
  return Math.round(load.price * discount);
}

// How many shared items the restock truck carries.
export function headLoadUnits() {
  return HEAD_LOADS.mixed.units;
}

function freshHeadShelf() {
  return { papers: { units: 0 }, lighters: { units: 0 }, drinks: { units: 0 }, glass: { units: 0 } };
}

export function freshHead() {
  return {
    storage: { units: 0 },
    shelf: freshHeadShelf(),
    autoOrder: true,
    truck: { status: 'away', arriveAt: null, boxes: [], cost: 0 },
    guests: [],
    nextGuestAt: null,
    stocker: { job: null, restUntil: 0 },
    guestSeq: 1,
    stats: { sold: 0, guests: 0, trucks: 0, coins: 0 },
  };
}

function ensureHead(state) {
  if (!state.head || typeof state.head !== 'object') state.head = freshHead();
  const H = state.head;
  // Back-room stock is one shared count. Any unit can fill any shelf and count as any item.
  let stored = 0;
  if (H.storage && typeof H.storage === 'object') {
    if (H.storage.units != null) stored = Math.max(0, Math.floor(Number(H.storage.units) || 0));
    else for (const id of HEAD_ITEM_ORDER) stored += Math.max(0, Math.floor(Number(H.storage[id]) || 0));
  }
  H.storage = { units: Math.min(HEAD_STORAGE_CAP, stored) };
  // Each shelf keeps one total count too, so every item it sells shares that stock.
  if (!H.shelf || typeof H.shelf !== 'object') H.shelf = {};
  for (const fixtureId of HEAD_FIXTURE_ORDER) {
    const raw = H.shelf[fixtureId] && typeof H.shelf[fixtureId] === 'object' ? H.shelf[fixtureId] : {};
    let have = 0;
    if (raw.units != null) have = Math.max(0, Math.floor(Number(raw.units) || 0));
    else for (const id of HEAD_ITEM_ORDER) { if (HEAD_ITEMS[id].fixture === fixtureId) have += Math.max(0, Math.floor(Number(raw[id]) || 0)); }
    H.shelf[fixtureId] = { units: Math.min(HEAD_FIXTURES[fixtureId].capacity, have) };
  }
  H.autoOrder = H.autoOrder !== false;
  if (!H.truck || typeof H.truck !== 'object') H.truck = { status: 'away', arriveAt: null, boxes: [], cost: 0 };
  if (!Array.isArray(H.truck.boxes)) H.truck.boxes = [];
  if (H.truck.status !== 'coming' && H.truck.status !== 'here') H.truck.status = 'away';
  if (!Array.isArray(H.guests)) H.guests = [];
  if (!H.stocker || typeof H.stocker !== 'object') H.stocker = { job: null, restUntil: 0 };
  if (!H.stats || typeof H.stats !== 'object') H.stats = { sold: 0, guests: 0, trucks: 0, coins: 0 };
  H.guestSeq = Math.max(1, Math.floor(Number(H.guestSeq) || 1));
  return H;
}

// How many shared items are in the back room.
export function headStorageTotal(state) {
  const H = state?.head;
  const raw = H && H.storage ? H.storage.units : 0;
  return Math.min(HEAD_STORAGE_CAP, Math.max(0, Math.floor(Number(raw) || 0)));
}

// How many shared items sit on one fixture right now.
export function headShelfCount(state, fixtureId) {
  const raw = state?.head?.shelf?.[fixtureId]?.units;
  const cap = HEAD_FIXTURES[fixtureId] ? HEAD_FIXTURES[fixtureId].capacity : 0;
  return Math.min(cap, Math.max(0, Math.floor(Number(raw) || 0)));
}

// How many items are on all shelves.
export function headShelfTotal(state) {
  return HEAD_FIXTURE_ORDER.reduce((sum, fixtureId) => sum + headShelfCount(state, fixtureId), 0);
}

// A box carries a shared unit count. Old saved boxes stored per-item counts.
function headBoxUnits(box) {
  if (!box || typeof box !== 'object') return 0;
  if (box.units != null) return Math.max(0, Math.floor(Number(box.units) || 0));
  let total = 0;
  for (const id of HEAD_ITEM_ORDER) total += Math.max(0, Math.floor(Number(box.items?.[id]) || 0));
  return total;
}

// How many items are waiting on the truck right now.
export function headTruckUnits(state) {
  const boxes = state?.head?.truck?.boxes;
  if (!Array.isArray(boxes)) return 0;
  return boxes.reduce((sum, box) => sum + headBoxUnits(box), 0);
}

// Adds shared stock to the back room, but never past the cap. Returns how many units were added.
function headAddStorageUnits(H, qty) {
  if (!(qty > 0)) return 0;
  const have = Math.max(0, Math.floor(Number(H.storage.units) || 0));
  const add = Math.min(Math.floor(qty), Math.max(0, HEAD_STORAGE_CAP - have));
  if (add > 0) H.storage.units = have + add;
  return add;
}

function headTakeStorageUnits(H, qty) {
  const have = Math.max(0, Math.floor(Number(H.storage.units) || 0));
  const take = Math.min(have, Math.max(0, Math.floor(qty)));
  if (take > 0) H.storage.units = have - take;
  return take;
}

function headAddShelfUnits(H, fixtureId, qty) {
  const fixture = HEAD_FIXTURES[fixtureId];
  if (!fixture || !(qty > 0)) return 0;
  if (!H.shelf[fixtureId]) H.shelf[fixtureId] = { units: 0 };
  const have = Math.max(0, Math.floor(Number(H.shelf[fixtureId].units) || 0));
  const add = Math.min(Math.floor(qty), Math.max(0, fixture.capacity - have));
  if (add > 0) H.shelf[fixtureId].units = have + add;
  return add;
}

function headTakeShelf(H, fixtureId, qty = 1) {
  const shelf = H.shelf[fixtureId];
  const have = shelf ? Math.max(0, Math.floor(Number(shelf.units) || 0)) : 0;
  if (have < qty) return false;
  shelf.units = have - qty;
  return true;
}

// Put returned units back in the back room first, then into open shelves with room, so nothing is lost.
function headReturnUnits(state, H, qty, fixtureId = null) {
  let left = Math.max(0, Math.floor(Number(qty) || 0));
  if (left <= 0) return;
  left -= headAddStorageUnits(H, left);
  if (left <= 0) return;
  const open = headOpenFixtures(state);
  const order = fixtureId && open.includes(fixtureId)
    ? [fixtureId, ...open.filter((id) => id !== fixtureId)]
    : open;
  for (const id of order) {
    if (left <= 0) break;
    left -= headAddShelfUnits(H, id, left);
  }
}

function headReturnItems(state, H, items) {
  if (!Array.isArray(items)) return;
  for (const id of items) {
    const item = HEAD_ITEMS[id];
    headReturnUnits(state, H, 1, item ? item.fixture : null);
  }
}

function headPickWeighted(rng, entries) {
  const total = entries.reduce((sum, e) => sum + e.weight, 0);
  if (total <= 0) return null;
  let roll = rng() * total;
  for (const e of entries) { roll -= e.weight; if (roll < 0) return e.id; }
  return entries[entries.length - 1].id;
}

// Split the shared restock into boxes of 12 units, with a smaller last box if needed.
function headBoxesForLoad() {
  const boxes = [];
  let left = headLoadUnits();
  while (left > 0) {
    const take = Math.min(12, left);
    boxes.push({ units: take });
    left -= take;
  }
  return boxes;
}

function sanitizeHeadBox(box) {
  if (!box || typeof box !== 'object') return null;
  const units = wholeNumber(headBoxUnits(box), 0, 0, 999);
  return units > 0 ? { units } : null;
}

// Units tied up in a stocker job, for old saves that saved item maps instead of a count.
function headJobUnits(job) {
  if (!job || typeof job !== 'object') return 0;
  if (job.kind === 'fill') {
    if (job.units != null) return Math.max(0, Math.floor(Number(job.units) || 0));
    let total = 0;
    for (const n of Object.values(job.items || {})) total += Math.max(0, Math.floor(Number(n) || 0));
    return total;
  }
  if (job.kind === 'unload' && Array.isArray(job.boxes)) return job.boxes.reduce((sum, box) => sum + headBoxUnits(box), 0);
  return 0;
}

// How long each walk takes for a head shop guest. The room scene passes real walk times for
// its layout, so a guest arrives right when the rules move it on. Without a layout (a
// headless tick), the old short timings are used.
function headPaceOf(pace) {
  const p = pace && typeof pace === 'object' ? pace : {};
  const ms = (value, fallback) => (Number.isFinite(Number(value)) && Number(value) >= 0 ? Math.round(Number(value)) : fallback);
  return {
    waitCount: Math.max(1, Math.min(8, Math.floor(ms(p.waitCount, 3)) || 3)),
    enterMs: (f) => ms(p.enterMs ? p.enterMs(f) : NaN, 1200),
    hopMs: (a, b) => ms(p.hopMs ? p.hopMs(a, b) : NaN, 800),
    counterMs: (f, w) => ms(p.counterMs ? p.counterMs(f, w) : NaN, 700),
    leaveMs: (f) => ms(p.leaveMs ? p.leaveMs(f) : NaN, 1300),
    counterLeaveMs: (w) => ms(p.counterLeaveMs ? p.counterLeaveMs(w) : NaN, 1100),
  };
}

// A guest picks one to three items from the open fixtures. Glass is picked less often than small goods.
function headMakeGuest(state, now, rng, pace) {
  const H = ensureHead(state);
  const open = headOpenFixtures(state);
  const fixtureWeights = { papers: 0.40, lighters: 0.18, drinks: 0.34, glass: 0.08 };
  const fixtureEntries = open.map((id) => ({ id, weight: fixtureWeights[id] || 0 }));
  let base = 1.5;
  if (open.includes('drinks')) base += 0.5;
  if (open.includes('glass')) base += 0.2;
  const n = Math.max(1, Math.floor(base) + (rng() < base - Math.floor(base) ? 1 : 0));
  const list = [];
  for (let i = 0; i < n; i += 1) {
    const fixtureId = headPickWeighted(rng, fixtureEntries);
    const fixture = HEAD_FIXTURES[fixtureId];
    if (!fixture) continue;
    const itemEntries = Object.entries(fixture.fill).map(([id, count]) => ({ id, weight: count }));
    const itemId = headPickWeighted(rng, itemEntries);
    if (itemId) list.push(itemId);
  }
  const firstItem = list[0] && HEAD_ITEMS[list[0]] ? HEAD_ITEMS[list[0]].fixture : 'papers';
  // Hold the first free counter wait spot, so the guest has a place to stand in line.
  const taken = new Set(H.guests.filter((g) => g && g.state !== 'leaving' && Number.isInteger(g.wait)).map((g) => g.wait));
  let wait = 0;
  for (let i = 0; i < pace.waitCount; i += 1) { if (!taken.has(i)) { wait = i; break; } }
  // Special guests follow the same head shop rules as everyone else: normal items, prices, patience, and pay.
  const hasSpecial = specialGuestActive(state);
  const special = !hasSpecial && rng() < SPECIAL_GUEST_CHANCE ? pick(SPECIAL_GUESTS, rng) : null;
  return {
    id: `hg-${H.guestSeq}`,
    look: Math.floor(rng() * 12) % 12,
    specialId: special ? special.id : null,
    state: 'browse', list, picked: [], stop: 0,
    arriveAt: now, nextAt: now + HEAD_GUEST_LOOK_MS + pace.enterMs(firstItem), queuedAt: null,
    wait,
    payStartedAt: null, payEndsAt: null, total: 0, tip: 0, upsell: null,
    leaveAt: null, soldOut: false, walkedOut: false,
  };
}

// Pick one small item that is on the shelf for the cashier's upsell.
// A shelf with any stock can sell any item it carries.
function headPickUpsellItem(state, H, rng) {
  const entries = [];
  for (const fixtureId of ['papers', 'lighters']) {
    if (headShelfCount(state, fixtureId) <= 0) continue;
    const fixture = HEAD_FIXTURES[fixtureId];
    for (const [id, count] of Object.entries(fixture.fill)) entries.push({ id, weight: count });
  }
  return entries.length ? headPickWeighted(rng, entries) : null;
}

// Pick the next empty open fixture to refill. Any back-room stock can fill any shelf.
// Fast stockers refill the best-earning fixtures first.
function headPickFillFixture(state, H) {
  const open = headOpenFixtures(state);
  const order = (state.upgrades?.hsStocker || 0) >= 3
    ? ['glass', 'drinks', 'lighters', 'papers']
    : ['papers', 'lighters', 'drinks', 'glass'];
  const stock = headStorageTotal(state);
  if (stock <= 0) return null;
  for (const fixtureId of order) {
    if (!open.includes(fixtureId)) continue;
    if (headShelfCount(state, fixtureId) > 0) continue;
    return fixtureId;
  }
  return null;
}

// Turn automatic truck ordering on or off.
export function setHeadAutoOrder(state, on) {
  const H = ensureHead(state);
  const next = Boolean(on);
  const changed = H.autoOrder !== next;
  H.autoOrder = next;
  return { ok: true, autoOrder: next, changed };
}

// Pay for a shared restock truck now. It arrives 30 seconds later.
export function callHeadTruck(state, now = Date.now()) {
  const H = ensureHead(state);
  if (!headShopBuilt(state)) return { ok: false, reason: 'built' };
  if ((state.upgrades?.hsStocker || 0) <= 0) return { ok: false, reason: 'stocker' };
  if (H.truck.status !== 'away') return { ok: false, reason: 'busy' };
  const price = headLoadPrice(state);
  if (state.coins < price) return { ok: false, reason: 'coins', cost: price, short: price - state.coins };
  state.coins -= price;
  H.stats.trucks = (H.stats.trucks || 0) + 1;
  H.truck = { status: 'coming', arriveAt: now + HEAD_TRUCK_DELAY_MS, boxes: headBoxesForLoad(), cost: price };
  return { ok: true, load: 'mixed', cost: price, arriveAt: H.truck.arriveAt };
}

// Advance the head shop: guests browse and pay, the truck comes and goes, and the stocker fills shelves.
// Events are for the room scene (floats, sparkles) and never hold up the rules.
export function tickHeadShop(state, now = Date.now(), rng = Math.random, pace = null) {
  const events = [];
  let changed = false;
  const p = headPaceOf(pace);
  const H = ensureHead(state);
  if (!headShopBuilt(state)) {
    if (H.guests.length) { for (const g of H.guests) headReturnItems(state, H, g.picked); H.guests = []; changed = true; }
    if (H.stocker.job) {
      const job = H.stocker.job;
      headReturnUnits(state, H, headJobUnits(job), job.kind === 'fill' ? job.fixture : null);
      H.stocker.job = null; changed = true;
    }
    return { changed, events };
  }

  const active = headShopActive(state);
  const cashierLevel = state.upgrades.hsCashier || 0;
  const stockerLevel = state.upgrades.hsStocker || 0;

  if (active) {
    const guestInterval = headGuestIntervalMs(state);
    if (H.nextGuestAt == null || !Number.isFinite(Number(H.nextGuestAt))) H.nextGuestAt = now + guestInterval;
    else if (H.nextGuestAt < now - guestInterval * 2) H.nextGuestAt = now;
    let guard = 0;
    while (now >= H.nextGuestAt && guard < 8) {
      guard += 1;
      if (H.guests.length >= HEAD_GUEST_MAX) { H.nextGuestAt = now + 700; break; }
      const guest = headMakeGuest(state, now, rng, p);
      H.guests.push(guest);
      H.guestSeq += 1;
      H.nextGuestAt += guestInterval;
      changed = true;
      events.push({ type: 'arrived', guest });
    }

    for (const guest of H.guests.slice()) {
      let gGuard = 0;
      while (guest.state === 'browse' && now >= guest.nextAt && gGuard < 8) {
        gGuard += 1;
        const itemId = guest.list[guest.stop];
        const fixtureId = itemId && HEAD_ITEMS[itemId] ? HEAD_ITEMS[itemId].fixture : null;
        const here = fixtureId || 'papers';
        const took = Boolean(fixtureId) && headTakeShelf(H, fixtureId, 1);
        if (took) { guest.picked.push(itemId); events.push({ type: 'picked', guest, itemId, fixtureId }); }
        else events.push({ type: 'skipped', guest, itemId, fixtureId });
        guest.stop += 1;
        changed = true;
        if (guest.stop >= guest.list.length) {
          if (!guest.picked.length) {
            guest.state = 'leaving'; guest.soldOut = true; guest.leaveAt = now + p.leaveMs(here);
            events.push({ type: 'soldOut', guest });
          } else {
            guest.state = 'toCounter'; guest.nextAt = now + p.counterMs(here, guest.wait);
          }
        } else {
          const nextItem = guest.list[guest.stop];
          const nextHere = nextItem && HEAD_ITEMS[nextItem] ? HEAD_ITEMS[nextItem].fixture : 'papers';
          guest.nextAt = now + HEAD_GUEST_LOOK_MS + p.hopMs(here, nextHere);
        }
      }
      if (guest.state === 'toCounter' && now >= guest.nextAt) {
        guest.state = 'waiting'; guest.queuedAt = now; changed = true;
        events.push({ type: 'queued', guest });
      }
      if (guest.state === 'waiting' && guest.queuedAt != null && now - guest.queuedAt >= HEAD_PATIENCE_MS) {
        headReturnItems(state, H, guest.picked);
        guest.picked = [];
        guest.state = 'leaving'; guest.walkedOut = true; guest.leaveAt = now + p.counterLeaveMs(guest.wait); changed = true;
        events.push({ type: 'walkout', guest });
      }
      if (guest.state === 'paying' && now >= guest.payEndsAt) {
                  const coins = (guest.total || 0) + (guest.tip || 0) + (guest.mascotBonus || 0);
        if (coins > 0) {
          state.coins += coins;
          state.stats.coinsEarned = (state.stats.coinsEarned || 0) + coins;
          H.stats.coins = (H.stats.coins || 0) + coins;
        }
        const soldCount = guest.picked.length;
        const xp = soldCount * HEAD_XP_PER_ITEM;
        const before = levelInfo(state.xp).level;
        if (xp > 0) addXp(state, xp);
        const after = levelInfo(state.xp).level;
        H.stats.sold = (H.stats.sold || 0) + soldCount;
        H.stats.guests = (H.stats.guests || 0) + 1;
        state.stats.headSold = (state.stats.headSold || 0) + soldCount;
        state.stats.headGuests = (state.stats.headGuests || 0) + 1;
        guest.state = 'leaving'; guest.leaveAt = now + p.counterLeaveMs(guest.wait); changed = true;
        events.push({ type: 'sale', guest, coins, tip: guest.tip || 0, mascot: guest.mascotBonus || 0, items: guest.picked.slice(), xp, levelBefore: before, levelAfter: after });
      }
      if (guest.state === 'leaving' && guest.leaveAt != null && now >= guest.leaveAt) {
        H.guests = H.guests.filter((item) => item !== guest);
        changed = true;
        events.push({ type: 'left', guest });
      }
    }

    let payingNow = H.guests.filter((guest) => guest.state === 'paying').length;
    let freeSlots = Math.max(0, headCashierRegisters(state) - payingNow);
    for (const guest of H.guests) {
      if (freeSlots <= 0) break;
      if (guest.state !== 'waiting' || !guest.picked.length) continue;
      let total = 0;
      for (const id of guest.picked) total += HEAD_ITEMS[id] ? HEAD_ITEMS[id].price : 0;
      let upsell = null;
      if (cashierLevel >= 3 && rng() < 1 / 3) {
        const itemId = headPickUpsellItem(state, H, rng);
        if (itemId) {
          headTakeShelf(H, HEAD_ITEMS[itemId].fixture, 1);
          guest.picked.push(itemId);
          total += HEAD_ITEMS[itemId].price;
          upsell = itemId;
        }
      }
      guest.total = total;
      guest.tip = cashierLevel >= 4 ? HEAD_SALE_TIP : 0;
      guest.mascotBonus = Math.round(total * headMascotBonus(state));
      guest.upsell = upsell;
      guest.state = 'paying';
      guest.payStartedAt = now;
      guest.payEndsAt = now + headCashierMs(state);
      freeSlots -= 1;
      changed = true;
      events.push({ type: 'payStart', guest, upsell });
    }
  } else if (H.guests.length) {
    for (const guest of H.guests) headReturnItems(state, H, guest.picked);
    H.guests = [];
    H.nextGuestAt = null;
    changed = true;
  }

  // Truck and stocker: only work once a stocker is hired.
  if (stockerLevel > 0) {
    const truck = H.truck;
    if (truck.status === 'coming' && now >= truck.arriveAt) {
      truck.status = 'here'; truck.arriveAt = null; changed = true;
      events.push({ type: 'truckArrived', boxes: truck.boxes.length });
    }
    if (active && H.autoOrder && truck.status === 'away' && headStorageTotal(state) <= HEAD_TRUCK_ORDER_AT) {
      const price = headLoadPrice(state);
      if (state.coins >= price) {
        state.coins -= price;
        H.stats.trucks = (H.stats.trucks || 0) + 1;
        H.truck = { status: 'coming', arriveAt: now + HEAD_TRUCK_DELAY_MS, boxes: headBoxesForLoad(), cost: price };
        changed = true;
        events.push({ type: 'truckOrdered', load: 'mixed', cost: price });
      }
    }

    let wGuard = 0;
    while (wGuard < 12) {
      wGuard += 1;
      const job = H.stocker.job;
      if (job) {
        if (now < job.endsAt) break;
        H.stocker.job = null; changed = true;
        if (job.kind === 'unload') {
          const units = headJobUnits(job);
          headAddStorageUnits(H, units);
          events.push({ type: 'unloaded', boxes: job.boxes.length, items: units });
        } else if (job.kind === 'fill') {
          const units = headJobUnits(job);
          headAddShelfUnits(H, job.fixture, units);
          events.push({ type: 'filled', fixture: job.fixture, units });
        }
      }
      // Empty shelves come first: as soon as one hits 0, fill it from the shared back-room stock.
      const fixtureId = headPickFillFixture(state, H);
      if (fixtureId) {
        const need = HEAD_FIXTURES[fixtureId].capacity - headShelfCount(state, fixtureId);
        const units = headTakeStorageUnits(H, need);
        if (units > 0) {
          H.stocker.job = {
            kind: 'fill', fixture: fixtureId, units,
            startedAt: now,
            endsAt: now + Math.round(6000 / headStockerSpeed(state)),
          };
          changed = true;
          events.push({ type: 'fillStart', fixture: fixtureId, units });
          break;
        }
      }
      const free = HEAD_STORAGE_CAP - headStorageTotal(state);
      if (H.truck.status === 'here' && H.truck.boxes.length > 0 && free > 0) {
        const carry = Math.min(headStockerCarry(state), H.truck.boxes.length);
        const boxes = [];
        let units = 0;
        for (const box of H.truck.boxes) {
          if (boxes.length >= carry) break;
          const u = headBoxUnits(box);
          if (units + u > free) break;
          boxes.push(box); units += u;
        }
        if (boxes.length) {
          H.truck.boxes = H.truck.boxes.filter((box) => !boxes.includes(box));
          H.stocker.job = {
            kind: 'unload', boxes,
            startedAt: now,
            endsAt: now + Math.round((2500 + 1800 * boxes.length) / headStockerSpeed(state)),
          };
          changed = true;
          events.push({ type: 'unloadStart', boxes: boxes.length });
          break;
        }
      }
      break;
    }
    if (H.truck.status === 'here' && H.truck.boxes.length === 0) {
      H.truck.status = 'away'; H.truck.arriveAt = null; H.truck.cost = 0; changed = true;
      events.push({ type: 'truckLeft' });
    }
  }

  return { changed, events };
}

// Put saved head shop stock and fixtures back in order. Guest and stocker trips start fresh.
// Old saves stored per-item counts; those are summed into the shared stock pool.
function sanitizeHeadState(state, saved, now) {
  const H = freshHead();
  if (!headShopBuilt(state)) return H;
  const src = saved && typeof saved === 'object' ? saved : {};
  if (src.storage && typeof src.storage === 'object') {
    let units = 0;
    if (src.storage.units != null) units = wholeNumber(src.storage.units, 0, 0, HEAD_STORAGE_CAP);
    else for (const id of HEAD_ITEM_ORDER) units += wholeNumber(src.storage[id], 0, 0, HEAD_STORAGE_CAP);
    if (units > 0) headAddStorageUnits(H, units);
  }
  const savedShelf = src.shelf && typeof src.shelf === 'object' ? src.shelf : {};
  for (const fixtureId of HEAD_FIXTURE_ORDER) {
    const from = savedShelf[fixtureId] && typeof savedShelf[fixtureId] === 'object' ? savedShelf[fixtureId] : null;
    if (!from) continue;
    const cap = HEAD_FIXTURES[fixtureId].capacity;
    let units = 0;
    if (from.units != null) units = wholeNumber(from.units, 0, 0, cap);
    else {
      for (const id of HEAD_ITEM_ORDER) {
        if (HEAD_ITEMS[id].fixture !== fixtureId) continue;
        units += wholeNumber(from[id], 0, 0, cap);
      }
    }
    if (units > 0) H.shelf[fixtureId] = { units: Math.min(cap, units) };
  }
  H.autoOrder = src.autoOrder !== false;
  const truck = src.truck && typeof src.truck === 'object' ? src.truck : null;
  if (truck && (truck.status === 'coming' || truck.status === 'here')) {
    const boxes = Array.isArray(truck.boxes) ? truck.boxes.map(sanitizeHeadBox).filter(Boolean) : [];
    if (boxes.length || truck.status === 'coming') {
      H.truck = {
        status: truck.status === 'coming' ? 'coming' : 'here',
        arriveAt: truck.status === 'coming' ? Math.max(now, Number.isFinite(Number(truck.arriveAt)) ? Number(truck.arriveAt) : now + 1000) : null,
        boxes,
        cost: wholeNumber(truck.cost, 0, 0),
      };
    }
  }
  // Items in old guests' arms or stocker boxes go back to the back room or an open shelf, so nothing is lost.
  if (Array.isArray(src.guests)) {
    for (const guest of src.guests) if (guest && Array.isArray(guest.picked)) headReturnItems(state, H, guest.picked);
  }
  const job = src.stocker && typeof src.stocker === 'object' ? src.stocker.job : null;
  if (job) headReturnUnits(state, H, headJobUnits(job), job.kind === 'fill' ? job.fixture : null);
  H.stats = {
    sold: wholeNumber(src.stats?.sold, 0, 0),
    guests: wholeNumber(src.stats?.guests, 0, 0),
    trucks: wholeNumber(src.stats?.trucks, 0, 0),
    coins: wholeNumber(src.stats?.coins, 0, 0),
  };
  H.guestSeq = wholeNumber(src.guestSeq, 1, 1);
  return H;
}

// ---------- Garden Lounge helpers ----------
const LOUNGE_SEAT_ACTIONS = ['eat', 'drink', 'chat', 'read'];

function loungeTableOfSeat(seat) {
  const s = Number(seat);
  return Number.isInteger(s) && s >= 0 && s < LOUNGE_TABLE_SEATS ? Math.floor(s / 2) : -1;
}
function loungeIsBenchSeat(seat) { return Number(seat) >= LOUNGE_TABLE_SEATS; }
// A guest can chat only when someone is sitting in the other chair at the same table.
function loungePartnerAtTable(H, g) {
  const table = loungeTableOfSeat(g.seat);
  if (table < 0) return false;
  return H.guests.some((o) => o && o !== g && loungeTableOfSeat(o.seat) === table && o.atSeat
    && (o.state === 'act' || o.state === 'linger' || o.state === 'waitChat'));
}

export function freshLounge() {
  return {
    guests: [],
    nextGuestAt: null,
    guestSeq: 1,
    stats: { guests: 0, tips: 0, cups: 0, coins: 0 },
    pet: { nextAt: null },
  };
}

function ensureLounge(state) {
  if (!state.lounge || typeof state.lounge !== 'object') state.lounge = freshLounge();
  const H = state.lounge;
  if (!Array.isArray(H.guests)) H.guests = [];
  if (!H.stats || typeof H.stats !== 'object') H.stats = { guests: 0, tips: 0, cups: 0, coins: 0 };
  if (!H.pet || typeof H.pet !== 'object') H.pet = { nextAt: null };
  if (H.pet.nextAt != null && !Number.isFinite(Number(H.pet.nextAt))) H.pet.nextAt = null;
  H.guestSeq = Math.max(1, Math.floor(Number(H.guestSeq) || 1));
  return H;
}

function pickLoungeActions(rng, treats, count) {
  const weights = { feed: 2.2 + (treats >= 2 ? 1.1 : 0), eat: 2.1, drink: 1.8, smoke: 1.7, chat: 3.0, view: 1.5, read: 1.1 };
  const pool = Object.keys(weights);
  const picks = [];
  while (picks.length < count && pool.length) {
    let total = 0;
    for (const k of pool) total += weights[k];
    let roll = rng() * total;
    let chosen = pool[pool.length - 1];
    for (const k of pool) { roll -= weights[k]; if (roll <= 0) { chosen = k; break; } }
    picks.push(chosen);
    pool.splice(pool.indexOf(chosen), 1);
  }
  // Most guests bring a fish food cup so the koi pond stays busy.
  if (rng() < (treats >= 2 ? 0.84 : 0.7) && !picks.includes('feed')) picks[picks.length - 1] = 'feed';
  for (let i = picks.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [picks[i], picks[j]] = [picks[j], picks[i]];
  }
  return picks;
}

// Bench guests sit by the pond with a book or a joint. They never walk to the smoking stump.
function pickLoungeBenchActions(rng, count) {
  const first = rng() < 0.5 ? 'read' : 'smoke';
  const second = first === 'read' ? 'smoke' : 'read';
  const picks = [first, second];
  if (count >= 3) picks.push(first);
  return picks;
}

function loungeMakeGuest(state, now, rng) {
  const H = state.lounge;
  const taken = new Set(H.guests.map((g) => g.seat));
  const freeTables = []; const freeBench = [];
  for (let i = 0; i < LOUNGE_SEATS; i += 1) {
    if (taken.has(i)) continue;
    if (loungeIsBenchSeat(i)) freeBench.push(i); else freeTables.push(i);
  }
  if (!freeTables.length && !freeBench.length) return null;
  const count = rng() < 0.38 ? 2 : 3;
  const treats = state.upgrades?.loungeTreats || 0;
  // About one guest in three picks the bench. If those seats are full, they take a table instead.
  const wantBench = rng() < 0.34;
  let seats = freeTables;
  if (wantBench && freeBench.length) seats = freeBench;
  else if (!wantBench && freeTables.length) seats = freeTables;
  else if (freeTables.length) seats = freeTables;
  else seats = freeBench;
  let seat;
  if (seats === freeTables) {
    // Tables are social: a new guest often takes the empty chair beside someone, and almost always
    // joins a guest who is waiting for a chat friend.
    const waiter = H.guests.find((o) => o && o.state === 'waitChat' && loungeTableOfSeat(o.seat) >= 0 && freeTables.includes(o.seat ^ 1));
    const paired = freeTables.filter((s) => H.guests.some((o) => o && o.seat < LOUNGE_TABLE_SEATS && loungeTableOfSeat(o.seat) === loungeTableOfSeat(s)));
    if (waiter && rng() < 0.85) seat = waiter.seat ^ 1;
    else if (paired.length && rng() < 0.6) seat = paired[Math.floor(rng() * paired.length)];
    else seat = freeTables[Math.floor(rng() * freeTables.length)];
  } else {
    seat = seats[Math.floor(rng() * seats.length)];
  }
  const bench = loungeIsBenchSeat(seat);
  // Special guests follow the same lounge rules as everyone else: same seats, actions, and tips.
  const special = !specialGuestActive(state) && rng() < SPECIAL_GUEST_CHANCE ? pick(SPECIAL_GUESTS, rng) : null;
  return {
    id: H.guestSeq,
    look: Math.floor(rng() * 8),
    specialId: special ? special.id : null,
    seat,
    actions: bench ? pickLoungeBenchActions(rng, count) : pickLoungeActions(rng, treats, count),
    actionIndex: -1,
    action: null,
    actMs: 0,
    spot: 0,
    spotKind: null,
    atSeat: false,
    state: 'arrive',
    until: now + LOUNGE_ARRIVE_MS,
    arrivedAt: now,
  };
}

// How long a guest waits for a chat friend. Late in a visit the wait is shorter, so stays stay cozy.
function loungeChatWaitMs(g, at, dur) {
  const spent = Math.max(0, at - (g.arrivedAt || at));
  return Math.max(2000, Math.min(LOUNGE_CHAT_WAIT_MS, 45000 - spent - dur - LOUNGE_LINGER_MS - LOUNGE_LEAVE_MS));
}

// Begin the next action for a guest. `at` is the moment the previous phase ended.
function loungeStartAction(state, H, g, at, events, quiet) {
  g.actionIndex += 1;
  if (g.actionIndex >= g.actions.length) {
    g.state = 'linger';
    g.action = null;
    g.until = at + LOUNGE_LINGER_MS;
    return;
  }
  const kind = g.actions[g.actionIndex];
  const dur = (LOUNGE_ACTION_MS[kind] || 6000) + 1400 + (g.actions.length === 2 ? 4200 : 0);
  g.action = kind;
  g.actMs = dur;
  // Free up the old standing spot. Walking actions pick the first nearby spot nobody else is using.
  g.spot = 0;
  g.spotKind = null;
  // A smoke on the bench stays on the bench. All other smoke actions walk to the smoking stump.
  const benchSmoke = kind === 'smoke' && loungeIsBenchSeat(g.seat);
  if (LOUNGE_SEAT_ACTIONS.includes(kind) || benchSmoke) {
    // A seat action needs the guest in their chair first. After a walk, they go back to their seat.
    if (!g.atSeat) { g.state = 'toSeat'; g.until = at + LOUNGE_WALK_MS; return; }
    if (kind === 'chat' && !loungePartnerAtTable(H, g)) { g.state = 'waitChat'; g.until = at + loungeChatWaitMs(g, at, dur); return; }
    g.state = 'act';
    g.until = at + dur;
    if (!quiet) events.push({ type: 'actionStart', id: g.id, action: kind, seat: g.seat });
    return;
  }
  if (LOUNGE_ACTION_SPOTS[kind]) {
    const count = LOUNGE_ACTION_SPOTS[kind];
    const used = new Set();
    for (const other of H.guests) {
      if (other === g || other.spotKind !== kind) continue;
      if (other.state !== 'toAction' && other.state !== 'act' && other.state !== 'linger' && other.state !== 'leave') continue;
      used.add(Math.max(0, other.spot | 0));
    }
    let free = 0;
    for (let i = 0; i < count; i += 1) { if (!used.has(i)) { free = i; break; } }
    g.spot = free;
    g.spotKind = kind;
  }
  g.atSeat = false;
  g.state = 'toAction';
  g.until = at + LOUNGE_WALK_MS;
}

// Move a guest through as many phases as fit before `now`. Returns the next event time, or null when the guest leaves.
function loungeAdvance(state, H, g, now, at, events, quiet) {
  let t = at;
  while (t <= now) {
    if (g.state === 'arrive') { g.state = 'sit'; g.until = t + LOUNGE_SETTLE_MS; t = g.until; continue; }
    if (g.state === 'sit') { g.actionIndex = -1; g.atSeat = true; loungeStartAction(state, H, g, t, events, quiet); t = g.until; continue; }
    if (g.state === 'toSeat') {
      // The guest walked back to their chair. Start the seat action now, or wait for a chat friend.
      g.atSeat = true;
      if (g.action === 'chat' && !loungePartnerAtTable(H, g)) {
        g.state = 'waitChat'; g.until = t + loungeChatWaitMs(g, t, g.actMs);
      } else {
        g.state = 'act'; g.until = t + g.actMs;
        if (!quiet) events.push({ type: 'actionStart', id: g.id, action: g.action, seat: g.seat });
      }
      t = g.until;
      continue;
    }
    if (g.state === 'waitChat') {
      if (loungePartnerAtTable(H, g)) {
        g.state = 'act'; g.until = t + g.actMs;
        if (!quiet) events.push({ type: 'actionStart', id: g.id, action: 'chat', seat: g.seat });
        t = g.until;
        continue;
      }
      // Nobody sat down in time. Skip the chat and move on, so the guest never talks alone or waits forever.
      loungeStartAction(state, H, g, t, events, quiet); t = g.until; continue;
    }
    if (g.state === 'toAction') {
      if (g.action === 'feed') {
        const coins = loungeCupPrice(state);
        state.coins += coins;
        state.stats.coinsEarned = (state.stats.coinsEarned || 0) + coins;
        H.stats.coins = (H.stats.coins || 0) + coins;
        H.stats.cups = (H.stats.cups || 0) + 1;
        state.stats.loungeCups = (state.stats.loungeCups || 0) + 1;
        const leveling = addXp(state, LOUNGE_XP.cup);
        if (!quiet) events.push({ type: 'feed', id: g.id, coins, xp: LOUNGE_XP.cup, seat: g.seat, levelBefore: leveling.before, levelAfter: leveling.after });
      }
      g.state = 'act';
      g.until = t + g.actMs;
      if (!quiet) events.push({ type: 'actionStart', id: g.id, action: g.action, seat: g.seat });
      t = g.until;
      continue;
    }
    if (g.state === 'act') { loungeStartAction(state, H, g, t, events, quiet); t = g.until; continue; }
    if (g.state === 'linger') {
      const coins = loungeTipCoins(state);
      state.coins += coins;
      state.stats.coinsEarned = (state.stats.coinsEarned || 0) + coins;
      H.stats.coins = (H.stats.coins || 0) + coins;
      H.stats.tips = (H.stats.tips || 0) + 1;
      state.stats.loungeTips = (state.stats.loungeTips || 0) + 1;
      const leveling = addXp(state, LOUNGE_XP.visit);
      g.state = 'leave';
      g.action = null;
      g.until = t + LOUNGE_LEAVE_MS;
      if (!quiet) events.push({ type: 'tip', id: g.id, coins, xp: LOUNGE_XP.visit, seat: g.seat, levelBefore: leveling.before, levelAfter: leveling.after });
      t = g.until;
      continue;
    }
    if (g.state === 'leave') {
      const i = H.guests.indexOf(g);
      if (i >= 0) H.guests.splice(i, 1);
      if (!quiet) events.push({ type: 'left', id: g.id, seat: g.seat });
      return null;
    }
    // Unknown state: never strand a guest in the room.
    g.state = 'linger';
    g.until = t + 400;
    t = g.until;
  }
  return t;
}

// Advance the lounge: guests arrive, sit, do 2 to 3 cozy things, tip on leaving. Events only feed the scene.
export function tickLounge(state, now = Date.now(), rng = Math.random, quiet = false) {
  const events = [];
  let changed = false;
  const H = ensureLounge(state);
  if (!loungeBuilt(state)) {
    if (H.guests.length) { H.guests = []; changed = true; }
    return { changed, events };
  }
  // Bongo the lounge monkey pops out of the tree now and then, then leaves coins in the tip jar.
  if ((state.upgrades?.loungePet || 0) <= 0) {
    if (H.pet.nextAt != null) { H.pet.nextAt = null; changed = true; }
  } else {
    if (H.pet.nextAt == null) { H.pet.nextAt = now + loungePetIntervalMs(state); changed = true; }
    if (now >= H.pet.nextAt) {
      const coins = loungePetCoins(state);
      if (coins > 0) {
        state.coins += coins;
        state.stats.coinsEarned = (state.stats.coinsEarned || 0) + coins;
        H.stats.coins = (H.stats.coins || 0) + coins;
        H.stats.tips = (H.stats.tips || 0) + 1;
        state.stats.loungeTips = (state.stats.loungeTips || 0) + 1;
        const leveling = addXp(state, LOUNGE_XP.pet);
        if (!quiet) events.push({ type: 'monkey', coins, xp: LOUNGE_XP.pet, levelBefore: leveling.before, levelAfter: leveling.after });
        changed = true;
      }
      H.pet.nextAt = now + Math.max(1000, loungePetIntervalMs(state));
    }
  }
  if (H.nextGuestAt == null || !Number.isFinite(Number(H.nextGuestAt))) H.nextGuestAt = now + 900;
  let guard = 0;
  while (now >= H.nextGuestAt && guard < 12) {
    guard += 1;
    if (H.guests.length >= LOUNGE_GUEST_MAX) { H.nextGuestAt += 900; break; }
    const at = Math.min(now, H.nextGuestAt);
    const guest = loungeMakeGuest(state, at, rng);
    if (!guest) { H.nextGuestAt += 900; break; }
    H.guests.push(guest);
    H.guestSeq += 1;
    H.stats.guests = (H.stats.guests || 0) + 1;
    state.stats.loungeGuests = (state.stats.loungeGuests || 0) + 1;
    H.nextGuestAt += loungeGuestIntervalMs(state);
    changed = true;
    if (!quiet) events.push({ type: 'arrived', id: guest.id, seat: guest.seat, look: guest.look, specialId: guest.specialId || null });
  }
  for (const g of H.guests.slice()) {
    if (now < g.until) continue;
    const nextAt = loungeAdvance(state, H, g, now, g.until, events, quiet);
    if (nextAt !== null) g.until = nextAt;
    changed = true;
  }
  // A guest who waits for company starts chatting as soon as someone sits beside them.
  for (const g of H.guests.slice()) {
    if (!g || g.state !== 'waitChat' || now >= g.until || !loungePartnerAtTable(H, g)) continue;
    g.state = 'act';
    g.until = now + g.actMs;
    changed = true;
    if (!quiet) events.push({ type: 'actionStart', id: g.id, action: 'chat', seat: g.seat });
  }
  // A chat ends early if the friend beside them gets up and walks away, so nobody talks alone.
  for (const g of H.guests.slice()) {
    if (!g || g.state !== 'act' || g.action !== 'chat' || loungePartnerAtTable(H, g)) continue;
    const nextAt = loungeAdvance(state, H, g, now, now, events, quiet);
    if (nextAt !== null) g.until = nextAt;
    changed = true;
  }
  return { changed, events };
}

// ---------- State creation, saving, offline time ----------

export function createInitialState(now = Date.now(), rng = Math.random) {
  const state = {
    version: 1,
    coins: 30,
    xp: 0,
    unlockedPots: STARTING_POTS,
    selectedStrain: 'lemon',
    unlocked: Object.fromEntries(STRAIN_ORDER.map((id) => [id, id === 'lemon'])),
    stock: Object.fromEntries(STRAIN_ORDER.map((id) => [id, 0])),
    joints: Object.fromEntries(STRAIN_ORDER.map((id) => [id, 0])),
    upgrades: {
      grower: 0, cashier: 0, keeper: 0, rider: 0, onlinePacking: 0,
      rollery: 0, roller: 0, jarRunner: 0, jarRunner2: 0, rollDecor: 0, rollPet: 0,
      kitchen: 0, chef: 0, sousChef: 0, foodRider: 0, kitchenDecor: 0, kitchenPet: 0,
      headshop: 0, headDrinks: 0, headGlass: 0, hsCashier: 0, hsStocker: 0, headDecor: 0, headPet: 0, headMascot: 0,
      lounge: 0, loungeDecor: 0, loungeTreats: 0, loungePet: 0,
      lamp: 0, pots: 0, bloom: 0, jars: 0, sign: 0,
      sloth: 0, lanterns: 0, gallery: 0, tank: 0, jukebox: 0,
    },
    orders: [],
    online: [],
    deliver: freshDeliver(),
    kitchen: freshKitchen(),
    head: freshHead(),
    lounge: freshLounge(),
    pets: { sloth: { nextAt: null, sleepUntil: null, nextSleepAt: null, asleep: false } },
    plots: [],
    mastery: freshMastery(),
    masteryUnit: 'buds',
    calmMotion: false,
    needsMin: false,
    stats: { harvests: 0, buds: 0, orders: 0, coinsEarned: 0, jarsSold: 0, jointsRolled: 0, jointsSold: 0, teaServed: 0, deliveries: 0, petTips: 0, foodBoxes: 0, headSold: 0, headGuests: 0, loungeGuests: 0, loungeCups: 0, loungeTips: 0, marketDays: 0, vipServed: 0, vipTips: 0, donated: 0 },
    vipBook: freshVipBook(),
    fund: { tier: 0, progress: 0 },
    rollery: freshRollery(),
    kettle: { nextAt: null },
    journal: createJournal(now),
    guidesSeen: Object.fromEntries(SYSTEM_GUIDE_IDS.map((id) => [id, false])),
    ui: { theme: 'meadow', corners: 'round', font: 'cozy', glow: true, accent: 'default', textSize: 'normal' },
    shop: { name: 'Moss & Mellow', badge: 'auto', headName: 'Head Shop' },
    workers: freshWorkerLooks(),
    petLooks: freshPetLooks(),
    sound: true,
    audio: { pets: true, music: true, track: 'porch', sfxVolume: 0.7, musicVolume: 0.55 },
    lastSeen: now,
    orderSeq: 1,
    bornAt: now,
  };

  state.orders = [];
  state.orders.push(createOrder(state, now, rng, state.orders));
  state.orders.push(createOrder(state, now, rng, state.orders));

  // The first three pots start at different points so the first harvest comes soon.
  const headStarts = [13000, 7000, 0];
  state.plots = Array.from({ length: POT_COUNT }, (_, i) => ({
    strainId: 'lemon',
    nextStrainId: 'lemon',
    startedAt: now - (headStarts[i] || 0),
    keep: false,
    potStyle: 'clay',
  }));

  ensureMarket(state, now);
  return state;
}

function sanitizeOrder(state, candidate, now, online = false) {
  if (!candidate || typeof candidate !== 'object') return null;
  if (candidate.pending) {
    const readyAt = Number(candidate.readyAt);
    return {
      id: typeof candidate.id === 'string' ? candidate.id : `pending-${candidate.orderSeq || 1}`,
      pending: true,
      readyAt: Number.isFinite(readyAt) ? Math.max(readyAt, now + 500) : now + 1500,
    };
  }
  const strain = STRAINS[candidate.strainId];
  if (!strain || !state.unlocked[candidate.strainId]) return null;
  const kind = candidate.kind === 'joint' ? 'joint' : candidate.kind === 'basket' ? 'basket' : 'bud';
  if (kind === 'joint' && !(state.upgrades?.roller > 0)) return null;
  // VIP and special guest details always come from the game's own list, never from saved text.
  const vip = online ? null : getVip(candidate.vipId);
  const special = !vip && !online && kind !== 'basket'
    ? getSpecialGuest(candidate.specialId || (candidate.customer && candidate.customer.specialId))
    : null;
  if (kind === 'basket') {
    if (!vip || !rolleryActive(state) || !kitchenActive(state)) return null;
    if (!DISHES[candidate.dishId]) return null;
    if (!(wholeNumber(candidate.treatQty, 0, 0, 3) > 0) || !(wholeNumber(candidate.jointQty, 0, 0, 99) > 0)) return null;
  }
  if (!vip && (!candidate.customer || typeof candidate.customer.name !== 'string')) return null;
  const qty = wholeNumber(candidate.qty, 0, 1, 99);
  const reward = wholeNumber(candidate.reward, 0, 1);
  const xp = wholeNumber(candidate.xp, 0, 1);
  const expiresAt = Number(candidate.expiresAt);
  const windowMs = Number(candidate.windowMs);
  if (!qty || !Number.isFinite(expiresAt)) return null;

  return {
    id: typeof candidate.id === 'string' ? candidate.id : `order-${state.orderSeq++}`,
    pending: false,
    online: Boolean(online),
    kind,
    customer: vip
      ? { name: vip.name, emoji: vip.emoji, color: vip.color, look: 0 }
      : special
        ? { name: special.name, emoji: special.emoji, color: special.color, look: 0, specialId: special.id }
        : {
          name: candidate.customer.name.slice(0, 24),
          emoji: typeof candidate.customer.emoji === 'string' ? candidate.customer.emoji.slice(0, 8) : '🌿',
          color: typeof candidate.customer.color === 'string' ? candidate.customer.color : '#efe2c8',
          look: customerLook(candidate.customer),
        },
    vipId: vip ? vip.id : null,
    specialId: special ? special.id : null,
    tip: vip ? wholeNumber(candidate.tip, 0, 0, 100000) : 0,
    strainId: candidate.strainId,
    qty,
    ...(kind === 'basket' ? {
      dishId: candidate.dishId,
      treatQty: wholeNumber(candidate.treatQty, 1, 1, 3),
      jointQty: wholeNumber(candidate.jointQty, 1, 1, 99),
    } : {}),
    reward,
    xp,
    mult: Number(candidate.mult) || 1.6,
    note: vip ? vip.note : special ? special.note : (typeof candidate.note === 'string' ? candidate.note.slice(0, 80) : 'for a cozy evening'),
    createdAt: Number(candidate.createdAt) || Math.max(now, expiresAt - (Number.isFinite(windowMs) ? windowMs : 120000)),
    ...(online ? {} : { arriveAt: Math.max(Number(candidate.arriveAt) || 0, now + ORDER_ARRIVE_MS) }),
    expiresAt,
    windowMs: Number.isFinite(windowMs) && windowMs > 0 ? windowMs : 120000,
  };
}

function cleanShopName(value, fallback) {
  if (typeof value !== 'string') return fallback;
  // Strip control characters, collapse runs of whitespace, then cap the name at 24 characters.
  const cleaned = value
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 24)
    .trim();
  return cleaned || fallback;
}

function sanitizeShopName(value) {
  return cleanShopName(value, 'Moss & Mellow');
}

function sanitizeHeadShopName(value) {
  return cleanShopName(value, 'Head Shop');
}

function sanitizeVolume(value, fallback) {
  return typeof value === 'number' && Number.isFinite(value) ? clamp(value, 0, 1) : fallback;
}

export function hydrateState(data, now = Date.now(), rng = Math.random) {
  const fresh = createInitialState(now, rng);
  if (!data || typeof data !== 'object') return fresh;

  const state = fresh;
  state.coins = wholeNumber(data.coins, state.coins, 0);
  state.xp = wholeNumber(data.xp, 0, 0);
  state.sound = data.sound !== false;
  state.calmMotion = Boolean(data.calmMotion);
  state.needsMin = Boolean(data.needsMin);
  state.audio = {
    pets: data.audio?.pets !== false,
    music: data.audio?.music !== false,
    track: MUSIC_TRACK_IDS.includes(data.audio?.track) ? data.audio.track : 'porch',
    sfxVolume: sanitizeVolume(data.audio?.sfxVolume, 0.7),
    musicVolume: sanitizeVolume(data.audio?.musicVolume, 0.55),
  };
  state.lastSeen = Math.min(now, Number.isFinite(Number(data.lastSeen)) ? Number(data.lastSeen) : now);
  state.bornAt = Number.isFinite(Number(data.bornAt)) ? Number(data.bornAt) : now;

  for (const id of STRAIN_KEYS) {
    state.unlocked[id] = id === 'lemon' ? true : Boolean(data.unlocked?.[id]);
    state.stock[id] = wholeNumber(data.stock?.[id], 0, 0);
    state.joints[id] = wholeNumber(data.joints?.[id], 0, 0);
  }
  for (const key of UPGRADE_KEYS) {
    state.upgrades[key] = wholeNumber(data.upgrades?.[key], 0, 0, UPGRADES[key].max);
  }
  // Kitchen staff need the kitchen built first.
  if (!state.upgrades.kitchen) {
    state.upgrades.chef = 0;
    state.upgrades.sousChef = 0;
    state.upgrades.foodRider = 0;
    state.upgrades.kitchenDecor = 0;
    state.upgrades.kitchenPet = 0;
  }
  if (!state.upgrades.chef) state.upgrades.sousChef = 0;
  // Lounge decor, treats, and Bongo need the Garden Lounge built first.
  if (!state.upgrades.lounge) {
    state.upgrades.loungeDecor = 0;
    state.upgrades.loungeTreats = 0;
    state.upgrades.loungePet = 0;
  }
  // Head shop workers, fixtures, and decor need the Head Shop built first.
  if (!state.upgrades.headshop) {
    state.upgrades.headDrinks = 0;
    state.upgrades.headGlass = 0;
    state.upgrades.hsCashier = 0;
    state.upgrades.hsStocker = 0;
    state.upgrades.headDecor = 0;
    state.upgrades.headPet = 0;
    state.upgrades.headMascot = 0;
  }
  // The rolling room: old saves that hired a roller get the room built for free.
  const legacyRoll = !('rollery' in (data.upgrades || {})) && !(data.rollery && typeof data.rollery === 'object');
  if (!state.upgrades.rollery && state.upgrades.roller > 0 && legacyRoll) state.upgrades.rollery = 1;
  if (!state.upgrades.rollery) {
    state.upgrades.roller = 0;
    state.upgrades.jarRunner = 0;
    state.upgrades.jarRunner2 = 0;
    state.upgrades.rollDecor = 0;
    state.upgrades.rollPet = 0;
  }
  if (!state.upgrades.roller) state.upgrades.jarRunner = 0;
  if (!state.upgrades.jarRunner) state.upgrades.jarRunner2 = 0;
  // Old saves used Self-Trimming Shears for auto-harvesting. Those become a hired grower.
  if (!state.upgrades.grower && Number(data.upgrades?.shears) > 0) state.upgrades.grower = 1;
  state.unlockedPots = Math.min(POT_COUNT, STARTING_POTS + state.upgrades.pots);
  state.selectedStrain = data.selectedStrain && state.unlocked[data.selectedStrain]
    ? data.selectedStrain
    : 'lemon';

  const oldStats = data.stats && typeof data.stats === 'object' ? data.stats : {};
  state.stats = {
    harvests: wholeNumber(oldStats.harvests, 0, 0),
    buds: wholeNumber(oldStats.buds, 0, 0),
    orders: wholeNumber(oldStats.orders, 0, 0),
    coinsEarned: wholeNumber(oldStats.coinsEarned, 0, 0),
    jarsSold: wholeNumber(oldStats.jarsSold, 0, 0),
    jointsRolled: wholeNumber(oldStats.jointsRolled, 0, 0),
    jointsSold: wholeNumber(oldStats.jointsSold, 0, 0),
    teaServed: wholeNumber(oldStats.teaServed, 0, 0),
    deliveries: wholeNumber(oldStats.deliveries, 0, 0),
    petTips: wholeNumber(oldStats.petTips, 0, 0),
    foodBoxes: wholeNumber(oldStats.foodBoxes, 0, 0),
    headSold: wholeNumber(oldStats.headSold, 0, 0),
    headGuests: wholeNumber(oldStats.headGuests, 0, 0),
    loungeGuests: wholeNumber(oldStats.loungeGuests, 0, 0),
    loungeCups: wholeNumber(oldStats.loungeCups, 0, 0),
    loungeTips: wholeNumber(oldStats.loungeTips, 0, 0),
    marketDays: wholeNumber(oldStats.marketDays, 0, 0),
    vipServed: wholeNumber(oldStats.vipServed, 0, 0),
    vipTips: wholeNumber(oldStats.vipTips, 0, 0),
    donated: wholeNumber(oldStats.donated, 0, 0),
  };

  // VIP guest book and the Town Fund.
  state.vipBook = {};
  for (const vip of VIPS) {
    const src = data.vipBook && typeof data.vipBook === 'object' ? data.vipBook[vip.id] : null;
    const entry = { visits: wholeNumber(src?.visits, 0, 0), tips: wholeNumber(src?.tips, 0, 0), strains: {} };
    for (const id of STRAIN_ORDER) {
      const n = wholeNumber(src?.strains?.[id], 0, 0);
      if (n > 0) entry.strains[id] = n;
    }
    state.vipBook[vip.id] = entry;
  }
  state.fund = {
    tier: wholeNumber(data.fund?.tier, 0, 0, TOWN_FUND_TIERS.length),
    progress: wholeNumber(data.fund?.progress, 0, 0),
  };
  ensureTownFund(state);

  state.orderSeq = wholeNumber(data.orderSeq, 1, 1);

  // Strain mastery counts buds sold. Older saves counted harvested plants, so each old harvest becomes that strain's base yield in buds.
  // Old saves with one claim become tier 1 claimed, and three-tier crown saves keep all four tiers.
  state.masteryUnit = 'buds';
  const oldMasteryCountsHarvests = data.masteryUnit !== 'buds';
  state.mastery = {};
  for (const id of STRAIN_ORDER) {
    const savedMastery = data.mastery && typeof data.mastery === 'object' ? data.mastery[id] : null;
    const entry = normalizeMasteryEntry(savedMastery);
    if (oldMasteryCountsHarvests) entry.count *= STRAINS[id].baseYield;
    state.mastery[id] = entry;
  }

  // One-time first-steps guides. Old saves start with none seen.
  state.guidesSeen = {};
  for (const id of SYSTEM_GUIDE_IDS) {
    state.guidesSeen[id] = Boolean(data.guidesSeen?.[id]);
  }

  // Interface style and per-worker looks. Unknown values fall back to the defaults.
  state.ui = {
    theme: UI_THEME_IDS.includes(data.ui?.theme) ? data.ui.theme : 'meadow',
    corners: UI_CORNER_IDS.includes(data.ui?.corners) ? data.ui.corners : 'round',
    font: UI_FONT_IDS.includes(data.ui?.font) ? data.ui.font : 'cozy',
    glow: data.ui?.glow !== false,
    accent: UI_ACCENT_IDS.includes(data.ui?.accent) ? data.ui.accent : 'default',
    textSize: UI_TEXT_IDS.includes(data.ui?.textSize) ? data.ui.textSize : 'normal',
  };
  state.shop = {
    name: sanitizeShopName(data.shop?.name),
    badge: data.shop?.badge === 'auto' || REPUTATION_RANKS.some((rank) => rank.id === data.shop?.badge) ? data.shop.badge : 'auto',
    headName: sanitizeHeadShopName(data.shop?.headName),
  };
  state.workers = freshWorkerLooks();
  for (const id of WORKER_IDS) {
    const savedWorker = data.workers && typeof data.workers === 'object' && data.workers[id] && typeof data.workers[id] === 'object' ? data.workers[id] : {};
    state.workers[id] = {
      outfit: WORKER_OUTFIT_IDS.includes(savedWorker.outfit) ? savedWorker.outfit : 'default',
      hair: WORKER_HAIR_IDS.includes(savedWorker.hair) ? savedWorker.hair : 'default',
      skin: WORKER_SKIN_IDS.includes(savedWorker.skin) ? savedWorker.skin : 'default',
      hat: WORKER_HAT_IDS.includes(savedWorker.hat) ? savedWorker.hat : 'default',
    };
  }
  state.petLooks = freshPetLooks();
  for (const id of PET_LOOK_IDS) {
    const savedPet = data.petLooks && typeof data.petLooks === 'object' && data.petLooks[id] && typeof data.petLooks[id] === 'object' ? data.petLooks[id] : {};
    state.petLooks[id] = {
      coat: PET_COAT_IDS[id].includes(savedPet.coat) ? savedPet.coat : 'default',
      accessory: PET_ACCESSORY_IDS.includes(savedPet.accessory) ? savedPet.accessory : 'none',
    };
  }

  // The journal keeps milestone claims. Daily progress resets when the date changes.
  state.journal = createJournal(now);
  const oldJournal = data.journal && typeof data.journal === 'object' ? data.journal : null;
  if (oldJournal) {
    if (typeof oldJournal.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(oldJournal.day)) {
      state.journal.day = oldJournal.day;
      for (const key of DAILY_KEYS) {
        state.journal.daily[key] = wholeNumber(oldJournal.daily?.[key], 0, 0);
        state.journal.dailyClaimed[key] = Boolean(oldJournal.dailyClaimed?.[key]);
      }
      state.journal.dailyBonusClaimed = Boolean(oldJournal.dailyBonusClaimed);
    }
    for (const key of MILESTONE_KEYS) {
      state.journal.milestones[key] = Boolean(oldJournal.milestones?.[key]);
    }
  }
  ensureJournal(state, now);

  const savedPlots = Array.isArray(data.plots) ? data.plots : [];
  state.plots = Array.from({ length: POT_COUNT }, (_, i) => {
    const source = savedPlots[i] && typeof savedPlots[i] === 'object' ? savedPlots[i] : null;
    const unlocked = i < state.unlockedPots;
    let strainId = source && STRAINS[source.strainId] && state.unlocked[source.strainId]
      ? source.strainId
      : 'lemon';
    let nextStrainId = source && STRAINS[source.nextStrainId] && state.unlocked[source.nextStrainId]
      ? source.nextStrainId
      : state.selectedStrain;
    let startedAt = source && Number.isFinite(Number(source.startedAt)) ? Number(source.startedAt) : now;
    if (!unlocked) {
      strainId = state.selectedStrain;
      nextStrainId = state.selectedStrain;
      startedAt = now;
    } else {
      if (startedAt > now) startedAt = now;
      // A clock jump far into the future should not create endless ripe plants.
      if (now - startedAt > 30 * 24 * 60 * 60 * 1000) startedAt = now;
    }
    const potStyle = unlocked && source && POT_STYLES[source.potStyle] && potStyleUnlocked(state, source.potStyle)
      ? source.potStyle
      : 'clay';
    return { strainId, nextStrainId, startedAt, keep: unlocked && source ? Boolean(source.keep) : false, potStyle };
  });

  const savedOrders = Array.isArray(data.orders) ? data.orders : [];
  const cleanOrders = [];
  for (const candidate of savedOrders) {
    if (cleanOrders.length >= 2) break;
    const order = sanitizeOrder(state, candidate, now);
    if (order) cleanOrders.push(order);
  }
  while (cleanOrders.length < 2) {
    cleanOrders.push(createOrder(state, now, rng, cleanOrders));
  }
  state.orders = cleanOrders;

  // Online orders exist only while a Delivery Rider is hired.
  const riderHired = state.upgrades.rider > 0;
  const cleanOnline = [];
  if (riderHired) {
    for (const candidate of (Array.isArray(data.online) ? data.online : [])) {
      if (cleanOnline.length >= ONLINE_SLOTS) break;
      const order = sanitizeOrder(state, candidate, now, true);
      if (order && !order.pending && order.expiresAt > now) cleanOnline.push(order);
    }
    while (cleanOnline.length < ONLINE_SLOTS) cleanOnline.push(createOnlineOrder(state, now, rng, cleanOnline));
  }
  state.online = cleanOnline;

  const savedDeliver = data.deliver && typeof data.deliver === 'object' ? data.deliver : {};
  const parcels = [];
  if (riderHired) {
    const addParcel = (candidate) => {
      if (parcels.length >= RIDER_PARCEL_MAX) return;
      const parcel = sanitizeOrder(state, candidate, now, true);
      if (parcel && !parcel.pending) parcels.push({ ...parcel, online: true, packedAt: now });
    };
    for (const p of (Array.isArray(savedDeliver.parcels) ? savedDeliver.parcels : [])) addParcel(p);
    // Anything that was on the bike when the page closed waits for the rider again, so no payout is lost.
    for (const p of (Array.isArray(savedDeliver.load) ? savedDeliver.load : [])) addParcel(p);
  }
  state.deliver = { ...freshDeliver(), parcels };

  // Garden kitchen: active job, food orders, and boxed food.
  state.kitchen = freshKitchen();
  if (state.upgrades.kitchen > 0) {
    const savedKitchen = data.kitchen && typeof data.kitchen === 'object' ? data.kitchen : {};
    const savedFood = Array.isArray(savedKitchen.orders) ? savedKitchen.orders : [];
    if (state.upgrades.chef > 0) {
      const orders = [];
      for (const candidate of savedFood) {
        if (orders.length >= KITCHEN_ORDER_SLOTS) break;
        const order = sanitizeFoodOrder(state, candidate, now);
        if (order && order.expiresAt > now) orders.push(order);
      }
      while (orders.length < KITCHEN_ORDER_SLOTS) orders.push(createFoodOrder(state, now, rng, orders));
      state.kitchen.orders = orders;
    }
    const savedJob = savedKitchen.job && typeof savedKitchen.job === 'object' ? savedKitchen.job : null;
    if (savedJob && state.upgrades.chef > 0 && DISHES[savedJob.dishId] && STRAINS[savedJob.strainId] && state.unlocked[savedJob.strainId]) {
      const dish = DISHES[savedJob.dishId];
      const qty = wholeNumber(savedJob.qty, 0, 1, 3);
      if (qty) {
        // Resume the order from the jar shelf with fresh timings.
        const steps = buildKitchenSteps(state, now, dish, qty);
        const jobVip = getVip(savedJob.vipId);
        state.kitchen.job = {
          id: typeof savedJob.id === 'string' ? savedJob.id : `cook-${state.orderSeq++}`,
          dishId: savedJob.dishId, strainId: savedJob.strainId, qty,
          reward: wholeNumber(savedJob.reward, 1, 1), xp: wholeNumber(savedJob.xp, 1, 0),
          customer: jobVip
            ? { name: jobVip.name, emoji: jobVip.emoji, color: jobVip.color, look: 0 }
            : { name: String(savedJob.customer?.name || 'Maple').slice(0, 24), emoji: String(savedJob.customer?.emoji || '🌿').slice(0, 8), color: String(savedJob.customer?.color || '#efe2c8'), look: customerLook(savedJob.customer) },
          vipId: jobVip ? jobVip.id : null,
          tip: jobVip ? wholeNumber(savedJob.tip, 0, 0) : 0,
          note: jobVip ? jobVip.note : 'for a cozy evening', step: 0, startedAt: now, endsAt: steps[steps.length - 1].endsAt, steps,
        };
      }
    }
    const savedDeliver = savedKitchen.deliver && typeof savedKitchen.deliver === 'object' ? savedKitchen.deliver : {};
    const boxes = [];
    const addBox = (candidate) => {
      if (boxes.length >= KITCHEN_BOX_MAX || !candidate || typeof candidate !== 'object') return;
      const dish = DISHES[candidate.dishId];
      if (!dish || !STRAINS[candidate.strainId] || !state.unlocked[candidate.strainId]) return;
      const qty = wholeNumber(candidate.qty, 0, 1, 3);
      const reward = wholeNumber(candidate.reward, 0, 1);
      if (!qty || !reward) return;
      const boxVip = getVip(candidate.vipId);
      boxes.push({
        id: typeof candidate.id === 'string' ? candidate.id : `box-${state.orderSeq++}`,
        dishId: candidate.dishId, strainId: candidate.strainId, qty, reward,
        xp: wholeNumber(candidate.xp, 0, 0),
        customer: boxVip
          ? { name: boxVip.name, emoji: boxVip.emoji, color: boxVip.color, look: 0 }
          : { name: String(candidate.customer?.name || 'Maple').slice(0, 24), emoji: String(candidate.customer?.emoji || '🌿').slice(0, 8), color: String(candidate.customer?.color || '#efe2c8'), look: customerLook(candidate.customer) },
        vipId: boxVip ? boxVip.id : null,
        tip: boxVip ? wholeNumber(candidate.tip, 0, 0) : 0,
        packedAt: now,
      });
    };
    for (const box of (Array.isArray(savedDeliver.boxes) ? savedDeliver.boxes : [])) addBox(box);
    // Anything that was on the courier when the page closed waits for the next trip, so no payout is lost.
    for (const box of (Array.isArray(savedDeliver.load) ? savedDeliver.load : [])) addBox(box);
    state.kitchen.deliver = { ...freshKitchenDeliver(), boxes };
  }

  // Head shop: keep stock, shelves, the standing load, and any truck on the road.
  state.head = sanitizeHeadState(state, data.head, now);
  // The lounge starts fresh with each visit. Its guest list is rebuilt live and offline. Only the lifetime totals carry over.
  state.lounge = freshLounge();
  if (data.lounge && data.lounge.stats && typeof data.lounge.stats === 'object') {
    state.lounge.stats = {
      guests: wholeNumber(data.lounge.stats.guests, 0, 0),
      tips: wholeNumber(data.lounge.stats.tips, 0, 0),
      cups: wholeNumber(data.lounge.stats.cups, 0, 0),
      coins: wholeNumber(data.lounge.stats.coins, 0, 0),
    };
  }

  // Shop pets wait for their next petting guest. Timers start fresh on load.
  state.pets = {};
  for (const id of PET_UPGRADES) state.pets[id] = { nextAt: state.upgrades[id] > 0 ? now + petTipMs(id) : null, sleepUntil: null, nextSleepAt: null, asleep: false };

  // Rolling room: rollers keep their trays and jobs, and the runner starts back at the gate.
  state.rollery = freshRollery();
  if (state.upgrades.rollery > 0) {
    const savedR = data.rollery && typeof data.rollery === 'object' ? data.rollery : {};
    const savedList = Array.isArray(savedR.rollers) ? savedR.rollers : null;
    const legacy = data.roll && typeof data.roll === 'object' ? data.roll : null;
    for (let i = 0; i < rollerCount(state); i += 1) {
      const src = savedList ? savedList[i] : (i === 0 ? legacy : null);
      if (!src || typeof src !== 'object') continue;
      const roller = state.rollery.rollers[i];
      const strainId = typeof src.strainId === 'string' && STRAINS[src.strainId] && state.unlocked[src.strainId] ? src.strainId : null;
      roller.strainId = strainId;
      roller.mode = src.mode === 'count' ? 'count' : 'endless';
      roller.count = wholeNumber(src.count, 5, ROLL_MIN, ROLL_MAX);
      roller.buds = wholeNumber(src.buds, 0, 0, ROLLERY_JAR_MAX);
      let active = Boolean(src.active) && Boolean(strainId);
      let remaining = null;
      let batch = null;
      if (active && roller.mode === 'count') {
        batch = wholeNumber(src.batch, roller.count, 1, ROLL_MAX);
        remaining = wholeNumber(src.remaining, batch, 0, ROLL_MAX);
        if (remaining <= 0) active = false;
      }
      roller.active = active;
      roller.remaining = active ? remaining : null;
      roller.batch = active ? batch : null;
      roller.nextAt = active ? now + rollerJointMs(state) : null;
      // Jars that a roller had in its arms on its own jar run wait back on the shelf.
      const carried = typeof src.fetchStrainId === 'string' && STRAINS[src.fetchStrainId] ? wholeNumber(src.fetchQty, 0, 0) : 0;
      if (carried > 0) state.stock[src.fetchStrainId] = (state.stock[src.fetchStrainId] || 0) + carried;
    }
    // Jars that were in a runner's arms wait back on the shelf, so nothing is lost.
    for (const savedRunner of [savedR.runner, savedR.runner2]) {
      if (!savedRunner || typeof savedRunner !== 'object') continue;
      const carry = wholeNumber(savedRunner.qty, 0, 0);
      if (carry > 0 && typeof savedRunner.strainId === 'string' && STRAINS[savedRunner.strainId]) {
        state.stock[savedRunner.strainId] = (state.stock[savedRunner.strainId] || 0) + carry;
      }
    }
  }

  // Shop helpers work while the game is open, so their timers start fresh on load.
  state.kettle = { nextAt: state.upgrades.keeper > 0 ? now + keeperTeaMs(state) : null };

  // Keep this week's market request (and its claimed state), or make a fresh one when needed.
  state.market = data.market && typeof data.market === 'object' ? { ...data.market } : null;
  ensureMarket(state, now);

  return state;
}

// When a player has been away for 30 seconds or more, hydrate their saved game at this time.
// That starts every crew timer at the beginning of the capped offline window, so the crew can simulate it.
export function offlineWindowStart(lastSeen, now = Date.now()) {
  const seen = Number.isFinite(Number(lastSeen)) ? Number(lastSeen) : now;
  const awayMs = Math.max(0, now - seen);
  return now - Math.min(awayMs, OFFLINE_CAP_SECONDS * 1000);
}

// Counter Cashier: fill every ready neighbor order in stock. One 5s step covers every cashier delay.
function offlineCashierFill(state, now) {
  if (cashierDelayMs(state) <= 0 || !Array.isArray(state.orders)) return;
  // Copy the list first: fulfilling an order replaces its slot with a pending one.
  const ready = state.orders.slice();
  for (const order of ready) {
    if (!order || order.pending) continue;
    if (!orderReady(state, order)) continue;
    fulfillOrder(state, order.id, now);
  }
}

// One simulated step for the crew. No petting and no quick sales: staff only do their usual jobs.
function offlineCrewStep(state, now, rng) {
  tickOrders(state, now, rng);
  offlineCashierFill(state, now);
  if ((state.upgrades?.rollery || 0) > 0) tickRollery(state, now);
  if (kitchenActive(state)) {
    tickKitchen(state, now, rng);
    tickFoodDeliver(state, now);
  }
  if ((state.upgrades?.rider || 0) > 0) {
    tickOnline(state, now, rng);
    if (cashierPacksOnline(state)) tickCashierPack(state, now, rng);
    tickAutoPack(state, now, rng);
    tickDeliver(state, now);
  }
  if ((state.upgrades?.keeper || 0) > 0) tickKettle(state, now);
  if (headShopBuilt(state)) tickHeadShop(state, now, rng);
  if (loungeBuilt(state)) tickLounge(state, now, rng);
}

export function applyOffline(state, now, rng = Math.random) {
  ensureJournal(state, now);
  if (!state.stats || typeof state.stats !== 'object') state.stats = {};
  const rawAway = Math.max(0, (now - state.lastSeen) / 1000);
  const cappedAway = Math.min(rawAway, OFFLINE_CAP_SECONDS);
  let summary = null;

  if (rawAway >= 30) {
    const before = levelInfo(state.xp).level;
    const auto = (state.upgrades.grower || 0) > 0;
    let buds = 0;
    let harvests = 0;
    let xp = 0;
    let ripePlots = 0;

    if (auto) {
      const capCyclesMs = OFFLINE_CAP_SECONDS * 1000;
      for (let i = 0; i < state.unlockedPots; i += 1) {
        const plot = state.plots[i];
        if (!plot) continue;
        const duration = growSeconds(state, plot.strainId) * 1000;
        const totalCycles = Math.floor((now - plot.startedAt) / duration);
        const allowedCycles = Math.min(totalCycles, Math.floor(capCyclesMs / duration));
        if (allowedCycles <= 0) continue;

        const gained = harvestYield(state, plot.strainId) * allowedCycles;
        state.stock[plot.strainId] = (state.stock[plot.strainId] || 0) + gained;
        state.stats.harvests += allowedCycles;
        state.stats.buds += gained;
        const cycleXp = harvestXpGain(state, gained);
        addXp(state, cycleXp);
        buds += gained;
        harvests += allowedCycles;
        xp += cycleXp;

        if (totalCycles > allowedCycles) {
          plot.startedAt = now;
        } else {
          plot.startedAt += allowedCycles * duration;
        }

        const nextStrain = nextStrainForPlot(state, plot);
        if (nextStrain !== plot.strainId) {
          // The unharvested part of the current cycle belonged to the old strain.
          plot.strainId = nextStrain;
          plot.startedAt = now;
        }
        plot.nextStrainId = nextStrain;
      }
      if (harvests > 0) trackDaily(state, now, 'harvests', harvests);
    } else {
      for (let i = 0; i < state.unlockedPots; i += 1) {
        const plot = state.plots[i];
        if (plot && isPlotRipe(state, plot, now)) ripePlots += 1;
      }
    }

    // While the player is away, the crew keeps a short queue moving through the same 8h window.
    const beforeCrew = {
      coins: state.coins,
      orders: wholeNumber(state.stats.orders, 0, 0),
      deliveries: wholeNumber(state.stats.deliveries, 0, 0),
      jointsRolled: wholeNumber(state.stats.jointsRolled, 0, 0),
      foodBoxes: wholeNumber(state.stats.foodBoxes, 0, 0),
      teaServed: wholeNumber(state.stats.teaServed, 0, 0),
      headSold: wholeNumber(state.stats.headSold, 0, 0),
      headGuests: wholeNumber(state.stats.headGuests, 0, 0),
      loungeGuests: wholeNumber(state.stats.loungeGuests, 0, 0),
      loungeCups: wholeNumber(state.stats.loungeCups, 0, 0),
      loungeTips: wholeNumber(state.stats.loungeTips, 0, 0),
    };
    const crewHired = (state.upgrades?.cashier || 0) > 0
      || (state.upgrades?.keeper || 0) > 0
      || ((state.upgrades?.rollery || 0) > 0 && (state.upgrades?.roller || 0) > 0)
      || kitchenActive(state)
      || (state.upgrades?.rider || 0) > 0
      || headShopActive(state)
      || loungeBuilt(state);
    if (crewHired && cappedAway > 0) {
      const windowStart = now - cappedAway * 1000;
      for (let t = windowStart + OFFLINE_STEP_MS; t <= now; t += OFFLINE_STEP_MS) {
        offlineCrewStep(state, t, rng);
      }
    }
    const crew = {
      ordersFilled: Math.max(0, wholeNumber(state.stats.orders, 0, 0) - beforeCrew.orders),
      onlineDelivered: Math.max(0, wholeNumber(state.stats.deliveries, 0, 0) - beforeCrew.deliveries),
      jointsRolled: Math.max(0, wholeNumber(state.stats.jointsRolled, 0, 0) - beforeCrew.jointsRolled),
      foodBoxes: Math.max(0, wholeNumber(state.stats.foodBoxes, 0, 0) - beforeCrew.foodBoxes),
      teaCups: Math.max(0, wholeNumber(state.stats.teaServed, 0, 0) - beforeCrew.teaServed),
      headSold: Math.max(0, wholeNumber(state.stats.headSold, 0, 0) - beforeCrew.headSold),
      headGuests: Math.max(0, wholeNumber(state.stats.headGuests, 0, 0) - beforeCrew.headGuests),
      loungeGuests: Math.max(0, wholeNumber(state.stats.loungeGuests, 0, 0) - beforeCrew.loungeGuests),
      loungeCups: Math.max(0, wholeNumber(state.stats.loungeCups, 0, 0) - beforeCrew.loungeCups),
      loungeTips: Math.max(0, wholeNumber(state.stats.loungeTips, 0, 0) - beforeCrew.loungeTips),
      coins: Math.max(0, state.coins - beforeCrew.coins),
    };
    const crewWork = crew.ordersFilled > 0 || crew.onlineDelivered > 0 || crew.jointsRolled > 0
      || crew.foodBoxes > 0 || crew.teaCups > 0 || crew.headSold > 0 || crew.loungeGuests > 0 || crew.coins > 0;

    const after = levelInfo(state.xp).level;

    // Fresh faces at the counter for a returning player, but a VIP who is still waiting keeps their spot.
    const vipKeep = (state.orders || []).find((o) => o && !o.pending && o.vipId && o.expiresAt > now) || null;
    state.orders = [];
    if (vipKeep) state.orders.push(vipKeep);
    while (state.orders.length < 2) state.orders.push(createOrder(state, now, rng, state.orders));

    if ((auto ? harvests > 0 : ripePlots > 0) || crewWork) {
      summary = {
        rawAway,
        away: cappedAway,
        capped: rawAway > OFFLINE_CAP_SECONDS,
        auto,
        buds,
        harvests,
        xp,
        ripePlots,
        levelsGained: after - before,
        levelBefore: before,
        levelAfter: after,
        crew,
        vipKept: vipKeep ? { name: vipKeep.customer.name, vipId: vipKeep.vipId } : null,
      };
    }
  }

  // If the offline window crossed a week line, the market request should match the real return time.
  ensureMarket(state, now);
  state.lastSeen = now;
  return summary;
}
