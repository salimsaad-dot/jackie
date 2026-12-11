// Jackie · site settings (PREVIEW)
// ------------------------------------------------------------------
// Everything here is a SAMPLE until Jackie confirms it: shop name, hours,
// how many people work at once, services, prices and socials.
// In the preview nothing is sent anywhere: bookings, stock changes and
// orders are kept in the visitor's own browser (localStorage).
// ------------------------------------------------------------------

export const SHOP = {
  name: "Jackie",             // TODO: her real shop name (asked 2026-12-10)
  // PREVIEW: bookings and orders go to Salim's demo number, not Jackie's.
  // Going live: Jackie's WhatsApp, e.g. "233XXXXXXXXX".
  whatsapp: "233577428684",
  currency: "GH₵",
  area: "Accra",              // TODO: her area / landmark
  // She wants Snapchat, WhatsApp and maybe TikTok. Not Instagram (not active there).
  snapchat: "",               // TODO: https://www.snapchat.com/add/<her username>
  tiktok: "",                 // TODO: https://www.tiktok.com/@<her username>
};

/* ---------- Booking ---------- */
export const BOOKING = {
  // How many clients can be worked on at the same time (asked 2026-12-10).
  // 1 = just Jackie: each time can only be booked once.
  staff: ["Jackie"],
  openDays: [1, 2, 3, 4, 5, 6], // SAMPLE: Mon–Sat (0 = Sunday)
  open: 9, close: 19,           // SAMPLE: 9 am – 7 pm
  closedText: "Closed on Sundays.",
  daysAhead: 45,
  minNoticeHours: 2,
};

// Services. Lengths are whole hours (the booking grid works in hours). SAMPLE prices.
export const SERVICES = [
  { id: "gel", group: "Nails", name: "Gel polish", hours: 1, price: 120, note: "Hands, any colour, lasts 2–3 weeks" },
  { id: "acrylic", group: "Nails", name: "Acrylic full set", hours: 2, price: 250, note: "Any length and shape, plain or French" },
  { id: "refill", group: "Nails", name: "Acrylic refill", hours: 1, price: 150, note: "Within 3 weeks of your set" },
  { id: "pedicure", group: "Nails", name: "Pedicure", hours: 1, price: 150, note: "Soak, scrub, shape and polish" },
  { id: "classic", group: "Lashes", name: "Classic lash set", hours: 2, price: 250, note: "One extension per natural lash" },
  { id: "volume", group: "Lashes", name: "Volume lash set", hours: 2, price: 350, note: "Full and fluffy" },
  { id: "lashrefill", group: "Lashes", name: "Lash refill", hours: 1, price: 150, note: "Within 3 weeks of your set" },
  { id: "combo", group: "Nails + lashes", name: "Nails + lashes", hours: 3, price: 450, note: "Acrylic set and classic lashes, one visit" },
];
export const ADD_ONS = "Nail art, chrome and gems from GH₵ 20. Ask when you book."; // SAMPLE

/* ---------- Shop ---------- */
export const CATEGORIES = [
  { id: "heels", label: "Heels" },
  { id: "slippers", label: "Slippers & slides" },
  { id: "bags", label: "Bags" },
  { id: "clothes", label: "Clothes" },
];
export const CONDITIONS = []; // new items only: no condition label
export const MAX_PHOTOS = 4;

// Go-live (later): Firebase for bookings + stock + orders, like Lee's (bookings)
// and Sterling's Wave (shop). Empty = PREVIEW MODE.
export const FIREBASE_CONFIG = { apiKey: "", authDomain: "", projectId: "", appId: "" };
export const CLOUDINARY = { cloudName: "", uploadPreset: "" };
export const USE_EMULATOR = false;
export const LIVE = Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);
