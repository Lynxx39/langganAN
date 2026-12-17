export const CATEGORIES = ["AI Tools", "Streaming", "Cloud & VPS", "Musik", "Produktivitas"];

export const CARD_THEMES = {
  chatgpt: { brandBg: "#10A37F", brandInk: "#FFFFFF", accent: "#10A37F" },
  netflix: { brandBg: "#E50914", brandInk: "#FFFFFF", accent: "#E50914" },
  spotify: { brandBg: "#1DB954", brandInk: "#FFFFFF", accent: "#1DB954" },
  vps: { brandBg: "#2563EB", brandInk: "#FFFFFF", accent: "#2563EB" },
  youtube: { brandBg: "#FF0000", brandInk: "#FFFFFF", accent: "#FF0000" },
  icloud: { brandBg: "#0284C7", brandInk: "#FFFFFF", accent: "#0284C7" },
  claude: { brandBg: "#D97757", brandInk: "#FFFFFF", accent: "#D97757" },
  cursor: { brandBg: "#18181B", brandInk: "#FFFFFF", accent: "#18181B" },
  default: { brandBg: "#0F172A", brandInk: "#FFFFFF", accent: "#0F172A" },
};

export function getCardTheme(iconKey = "", name = "") {
  const k = `${iconKey} ${name}`.toLowerCase();
  if (k.includes("chatgpt") || k.includes("openai")) return CARD_THEMES.chatgpt;
  if (k.includes("netflix")) return CARD_THEMES.netflix;
  if (k.includes("spotify")) return CARD_THEMES.spotify;
  if (k.includes("vps") || k.includes("cloud")) return CARD_THEMES.vps;
  if (k.includes("youtube")) return CARD_THEMES.youtube;
  if (k.includes("icloud") || k.includes("apple")) return CARD_THEMES.icloud;
  if (k.includes("claude")) return CARD_THEMES.claude;
  if (k.includes("cursor")) return CARD_THEMES.cursor;
  return CARD_THEMES.default;
}

export const DEFAULT_SUBSCRIPTIONS = [
  { id: "s1", name: "ChatGPT Plus", category: "AI Tools", price: 20, currency: "USD", cycle: "monthly", dueDay: 5, active: true, iconKey: "chatgpt", note: "Kartu Jago Visa" },
  { id: "s2", name: "Netflix Premium", category: "Streaming", price: 186000, currency: "IDR", cycle: "monthly", dueDay: 12, active: true, iconKey: "netflix", note: "Auto-debit GoPay" },
  { id: "s3", name: "Spotify Individual", category: "Musik", price: 54990, currency: "IDR", cycle: "monthly", dueDay: 18, active: true, iconKey: "spotify", note: "DANA" },
  { id: "s4", name: "VPS Cloud", category: "Cloud & VPS", price: 6, currency: "USD", cycle: "monthly", dueDay: 1, active: true, iconKey: "vps", note: "PayPal" },
  { id: "s5", name: "YouTube Premium", category: "Streaming", price: 69000, currency: "IDR", cycle: "monthly", dueDay: 24, active: true, iconKey: "youtube", note: "ShopeePay" },
  { id: "s6", name: "iCloud+ 50 GB", category: "Produktivitas", price: 15000, currency: "IDR", cycle: "monthly", dueDay: 9, active: true, iconKey: "icloud", note: "Apple Pay" },
];

export const QUICK_CATALOG = [
  { name: "Claude Pro", category: "AI Tools", price: 20, currency: "USD", cycle: "monthly", dueDay: 14, iconKey: "claude", note: "Visa" },
  { name: "Cursor Pro", category: "AI Tools", price: 20, currency: "USD", cycle: "monthly", dueDay: 3, iconKey: "cursor", note: "Visa" },
  { name: "Disney+ Hotstar", category: "Streaming", price: 65000, currency: "IDR", cycle: "monthly", dueDay: 20, iconKey: "netflix", note: "GoPay" },
  { name: "Notion Plus", category: "Produktivitas", price: 10, currency: "USD", cycle: "monthly", dueDay: 7, iconKey: "cursor", note: "Visa" },
];

export function toMonthlyIDR(sub, usdRate) {
  const base = Number(sub.price) || 0;
  const idr = sub.currency === "USD" ? base * usdRate : base;
  return sub.cycle === "yearly" ? idr / 12 : idr;
}

export function formatIDR(amount) {
  return `Rp ${new Intl.NumberFormat("id-ID").format(Math.round(Number(amount) || 0))}`;
}
