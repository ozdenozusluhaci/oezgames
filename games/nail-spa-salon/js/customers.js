// customers.js — a diverse, international clientele. Every visitor gets a
// realistic skin tone for their background, individual hand and foot
// proportions, a name from their culture and a home city.

export const SKIN_TONES = [
  "#f7e0d0", "#f3d4c0", "#efc9ae", "#eac0a0", "#e6b995", // 0-4 fair .. light
  "#e2c29c", "#d9b38a", "#d8a881", "#cf9a73", "#c68b62", // 5-9 light olive .. medium
  "#bb7d57", "#ae6f4b", "#9c6243", "#8b5639", "#7a4a31", // 10-14 tan .. brown
  "#6a3f29", "#5b3423", "#4d2c1f", "#40251a", "#352017", // 15-19 deep brown .. very deep
];

// Names are shown as-is in every language (they are people's names).
export const GROUPS = {
  westAfrica: {
    skins: [13, 19],
    cities: ["Lagos", "Accra", "Dakar", "Abidjan", "Kumasi"],
    f: ["Amara", "Ngozi", "Adaeze", "Aminata", "Abena", "Chioma", "Yaa", "Fatou"],
    m: ["Kwame", "Chidi", "Tunde", "Mamadou", "Kofi", "Emeka"],
    hair: ["coily", "braids", "puff", "short-coily", "wrap"],
    hairColors: ["#1b1512", "#2a1d17"],
  },
  eastAfrica: {
    skins: [12, 18],
    cities: ["Nairobi", "Addis Ababa", "Kampala", "Dar es Salaam", "Kigali"],
    f: ["Wanjiru", "Zawadi", "Hanna", "Amina", "Makda", "Nia", "Imani"],
    m: ["Juma", "Baraka", "Dawit", "Tesfaye", "Otieno"],
    hair: ["coily", "braids", "short-coily", "puff"],
    hairColors: ["#1b1512", "#2a1d17"],
  },
  afroAmerican: {
    skins: [9, 17],
    cities: ["Atlanta", "Chicago", "New York", "Kingston", "Houston"],
    f: ["Aaliyah", "Imani", "Kiara", "Jasmine", "Tiana", "Maya", "Destiny"],
    m: ["Jamal", "Andre", "Malik", "Marcus", "Darius"],
    hair: ["coily", "braids", "puff", "locs", "short-coily", "long-wavy"],
    hairColors: ["#1b1512", "#2a1d17", "#4a2e20", "#7a4a2a"],
  },
  eastAsia: {
    skins: [1, 7],
    cities: ["Shanghai", "Beijing", "Tokyo", "Seoul", "Taipei", "Osaka"],
    f: ["Mei", "Xiu Ying", "Yuki", "Ji-woo", "Hana", "Lian", "Sakura", "Min-seo"],
    m: ["Wei", "Jun", "Haruto", "Min-jun", "Hao", "Kenji"],
    hair: ["long-straight", "bob", "bun", "short-straight", "bangs"],
    hairColors: ["#141214", "#1f1a1a", "#3b2a22"],
  },
  southAsia: {
    skins: [7, 15],
    cities: ["Mumbai", "Delhi", "Karachi", "Dhaka", "Colombo", "Chennai"],
    f: ["Priya", "Ananya", "Aisha", "Kavya", "Diya", "Sana", "Meera"],
    m: ["Arjun", "Rohan", "Imran", "Vikram", "Farhan"],
    hair: ["long-straight", "braid", "bun", "long-wavy", "scarf", "short-straight"],
    hairColors: ["#141214", "#231a16"],
  },
  southeastAsia: {
    skins: [5, 12],
    cities: ["Hanoi", "Jakarta", "Manila", "Bangkok", "Kuala Lumpur"],
    f: ["Linh", "Siti", "Maria", "Ploy", "Nurul", "Mai", "Dewi"],
    m: ["Minh", "Budi", "Rizal", "Somchai", "Paolo"],
    hair: ["long-straight", "bob", "bun", "scarf", "short-straight"],
    hairColors: ["#141214", "#231a16", "#3b2a22"],
  },
  middleEast: {
    skins: [3, 10],
    cities: ["İstanbul", "Ankara", "İzmir", "Cairo", "Beirut", "Amman", "Tehran"],
    f: ["Elif", "Zeynep", "Leyla", "Yasmin", "Defne", "Nour", "Selin", "Ayşe"],
    m: ["Emre", "Omar", "Karim", "Mert", "Yusuf", "Can"],
    hair: ["long-wavy", "scarf", "bun", "bob", "long-straight", "short-straight"],
    hairColors: ["#1f1715", "#3b2a22", "#5a3a28"],
  },
  latin: {
    skins: [3, 13],
    cities: ["Mexico City", "Bogotá", "Lima", "São Paulo", "Buenos Aires", "Havana"],
    f: ["Sofía", "Valentina", "Camila", "Lucía", "Isabela", "Mariana", "Ana"],
    m: ["Mateo", "Diego", "Santiago", "Gabriel", "Luis"],
    hair: ["long-wavy", "curly", "bun", "long-straight", "bob", "short-straight"],
    hairColors: ["#1f1715", "#3b2a22", "#5a3a28", "#7a4a2a"],
  },
  europe: {
    skins: [0, 6],
    cities: ["Paris", "Berlin", "Rome", "Oslo", "Warsaw", "Madrid", "Dublin", "Athens"],
    f: ["Emma", "Anna", "Chiara", "Olga", "Freya", "Léa", "Sofia", "Ingrid"],
    m: ["Lukas", "Luca", "Pierre", "Ivan", "Nikos", "Liam"],
    hair: ["long-straight", "bob", "bun", "long-wavy", "curly", "short-straight", "bangs"],
    hairColors: ["#e2c27a", "#c9a15a", "#8a5a34", "#5a3a28", "#a8442a", "#2a1d17"],
  },
  oceania: {
    skins: [8, 15],
    cities: ["Auckland", "Suva", "Apia", "Honolulu"],
    f: ["Leilani", "Aroha", "Moana", "Mele"],
    m: ["Kai", "Tane", "Sione", "Keanu"],
    hair: ["long-wavy", "curly", "bun", "long-straight"],
    hairColors: ["#141214", "#231a16", "#3b2a22"],
  },
};
const GROUP_WEIGHTS = [
  ["westAfrica", 11], ["eastAfrica", 8], ["afroAmerican", 11], ["eastAsia", 13],
  ["southAsia", 11], ["southeastAsia", 9], ["middleEast", 13], ["latin", 11],
  ["europe", 12], ["oceania", 4],
];
const OUTFITS = ["#f28fb0", "#8ec5ff", "#a7e0c3", "#ffd27f", "#c7a8f0", "#ff9f80", "#7fd6d2", "#f5f0e6", "#e7607d", "#6c8cd5", "#f0b8d8", "#b9d77a"];
const NAIL_SHAPES = ["round", "oval", "square", "almond"];

export const POLISHES = [
  { id: "cherry", hex: "#c8102e", fam: "red", lvl: 1 },
  { id: "rose", hex: "#e75480", fam: "pink", lvl: 1 },
  { id: "coral", hex: "#ff6f61", fam: "coral", lvl: 1 },
  { id: "nude", hex: "#d6ae98", fam: "nude", lvl: 1 },
  { id: "plum", hex: "#7b2d5f", fam: "purple", lvl: 1 },
  { id: "sky", hex: "#5aa9e6", fam: "blue", lvl: 1 },
  { id: "mint", hex: "#6cc3a0", fam: "green", lvl: 1 },
  { id: "milk", hex: "#f5f1ea", fam: "white", lvl: 1 },
  { id: "lilac", hex: "#b69ae0", fam: "purple", lvl: 2 },
  { id: "peach", hex: "#ffb38a", fam: "coral", lvl: 2 },
  { id: "navy", hex: "#1f3a68", fam: "blue", lvl: 2 },
  { id: "babypink", hex: "#f6b7c8", fam: "pink", lvl: 3 },
  { id: "butter", hex: "#f3dd7a", fam: "yellow", lvl: 3 },
  { id: "teal", hex: "#139595", fam: "green", lvl: 3 },
  { id: "noir", hex: "#1c1c24", fam: "dark", lvl: 4 },
  { id: "wine", hex: "#6d1a36", fam: "red", lvl: 4 },
  { id: "emerald", hex: "#0f7a52", fam: "green", lvl: 4 },
  { id: "gold", hex: "#d4af37", fam: "gold", lvl: 5, metal: true },
  { id: "pearl", hex: "#efe6d6", fam: "white", lvl: 5, pearl: true },
  { id: "aurora", hex: "#79d7e8", fam: "blue", lvl: 5, iris: true },
  { id: "neon", hex: "#ff3d9a", fam: "pink", lvl: 6 },
  { id: "tangerine", hex: "#ff8c1a", fam: "coral", lvl: 6 },
  { id: "chrome", hex: "#c9ced6", fam: "silver", lvl: 6, metal: true },
];
export const PATTERNS = [
  { id: "solid", lvl: 1 }, { id: "french", lvl: 1 }, { id: "stripes", lvl: 2 },
  { id: "dots", lvl: 3 }, { id: "glitter", lvl: 3 }, { id: "hearts", lvl: 4 },
  { id: "stars", lvl: 4 }, { id: "ombre", lvl: 5 }, { id: "flowers", lvl: 6 },
  { id: "rainbow", lvl: 7 },
];
export const LEVEL_XP = [0, 40, 100, 180, 280, 400, 550, 720, 920, 1150];
export function levelFromXp(xp) {
  let lvl = 1;
  for (let i = 1; i < LEVEL_XP.length; i++) if (xp >= LEVEL_XP[i]) lvl = i + 1;
  if (xp >= LEVEL_XP[LEVEL_XP.length - 1]) lvl += Math.floor((xp - LEVEL_XP[LEVEL_XP.length - 1]) / 260);
  return lvl;
}
export function levelBounds(lvl) {
  const at = (l) => (l - 1 < LEVEL_XP.length ? LEVEL_XP[l - 1] : LEVEL_XP[LEVEL_XP.length - 1] + (l - LEVEL_XP.length) * 260);
  return [at(lvl), at(lvl + 1)];
}

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];

// 60 regulars rotate, so returning customers are recognised in the ledger.
export function makeCustomer(index, level = 1) {
  const regular = index % 60;
  const r = rng(9173 + regular * 7919);
  let w = r() * GROUP_WEIGHTS.reduce((s, g) => s + g[1], 0);
  let key = GROUP_WEIGHTS[0][0];
  for (const [k, gw] of GROUP_WEIGHTS) {
    if ((w -= gw) <= 0) {
      key = k;
      break;
    }
  }
  const g = GROUPS[key];
  const female = r() < 0.72;
  const [s0, s1] = g.skins;
  const skinIndex = Math.round(s0 + r() * (s1 - s0));
  const age = r(); // 0 young adult .. 1 senior
  const name = pick(r, female ? g.f : g.m);
  let hair = pick(r, g.hair);
  if (!female && ["long-straight", "long-wavy", "bun", "braid", "bangs", "scarf", "puff", "wrap"].includes(hair))
    hair = key.includes("frica") || key === "afroAmerican" ? "short-coily" : "short-straight";
  let hairColor = pick(r, g.hairColors);
  if (age > 0.82) hairColor = r() < 0.5 ? "#b9b4ad" : "#d9d6d0";
  const hand = {
    widthF: (female ? 0.95 : 1.06) + r() * 0.1,
    lenF: (female ? 0.95 : 1.04) + r() * 0.1,
    thickF: (female ? 0.94 : 1.06) + r() * 0.1,
    knuckle: 0.85 + age * 0.45 + (female ? 0 : 0.15),
  };
  const foot = {
    widthF: (female ? 0.95 : 1.05) + r() * 0.1,
    lenF: (female ? 0.94 : 1.05) + r() * 0.08,
    thickF: (female ? 0.95 : 1.05) + r() * 0.08,
  };
  const nailShape = female ? pick(r, NAIL_SHAPES) : r() < 0.6 ? "square" : "round";
  const nailLength = female ? 0.15 + r() * 0.6 : 0.05 + r() * 0.2;
  const outfit = pick(r, OUTFITS);
  const oldPolish = female && r() < 0.45 ? pick(r, POLISHES.slice(0, 8)).hex : null;
  const accessory = r() < 0.35 ? (r() < 0.5 ? "glasses" : "earrings") : null;
  const beard = !female && r() < 0.35;
  // per-visit variation (wish and service change each visit)
  const v = rng(31337 + index * 104729);
  const unlockedPol = POLISHES.filter((p) => p.lvl <= level);
  const fams = [...new Set(unlockedPol.map((p) => p.fam))];
  const wishFam = female || v() < 0.5 ? pick(v, fams) : pick(v, fams.filter((f) => ["nude", "white", "dark", "blue", "silver"].includes(f)).concat(["nude"]));
  const unlockedPat = PATTERNS.filter((p) => p.lvl <= level && p.id !== "solid");
  const wishPattern = unlockedPat.length && v() < 0.45 ? pick(v, unlockedPat).id : null;
  const services = level >= 2
    ? ["hands", "feet", "hands+feet", "spa", "hands+spa", "feet+spa", "hands+feet+spa"]
    : ["hands", "feet", "hands+feet"];
  const service = pick(v, services);
  return {
    id: regular + 1,
    index,
    name,
    female,
    group: key,
    city: pick(r, g.cities),
    skin: SKIN_TONES[skinIndex],
    skinIndex,
    age,
    hair,
    hairColor,
    outfit,
    accessory,
    beard,
    hand,
    foot,
    nailShape,
    nailLength,
    oldPolish,
    wish: { fam: wishFam, pattern: wishPattern },
    service,
  };
}
