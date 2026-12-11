// Jackie · BOOKING (preview). Adapted from De-Vef's demo-store.js.
// How double bookings are stopped: a time is only offered if someone is free for the
// WHOLE appointment. Once booked (or blocked by a walk-in) it disappears for everyone.
// Preview: sample bookings are generated from the date (same every visit), and anything
// booked here is kept in this browser only. Going live: same idea on a database with
// locked slots (Lee's Firebase approach), so two phones can't take the same time.
import { BOOKING, SERVICES, SHOP } from "./config.js";

export { BOOKING, SERVICES };
export const STAFF = BOOKING.staff.length;
export const staffName = (i) => (STAFF === 1 ? BOOKING.staff[0] : BOOKING.staff[i - 1] || `Seat ${i}`);
export const service = (id) => SERVICES.find((s) => s.id === id);

/** Ghana phone as typed ("024 123 4567", "+233 24…") -> "233241234567", or "" if it doesn't look right */
export function waNumber(phone = "") {
  let d = String(phone).replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0") && d.length === 10) d = "233" + d.slice(1);
  else if (d.length === 9) d = "233" + d;
  return /^233\d{9}$/.test(d) ? d : "";
}

const KEY = "jackie-bookings-v1";
const blank = () => ({ added: [], removed: [], confirmed: [] });
const read = () => { try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return blank(); } };
const write = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
export const myLatest = () => read().added.filter((b) => b.mine).at(-1) || null;

/* ---------- Dates (Ghana = UTC all year) ---------- */
export const todayISO = () => new Date().toISOString().slice(0, 10);
export const addDays = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const isOpenDay = (iso) => BOOKING.openDays.includes(new Date(iso + "T12:00:00Z").getUTCDay());
export const lastDay = () => addDays(todayISO(), BOOKING.daysAhead);
export const dayLabel = (iso, opts = { weekday: "long", day: "numeric", month: "long" }) =>
  new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { ...opts, timeZone: "UTC" });
export const hourLabel = (h) => `${((h + 11) % 12) + 1}${h < 12 ? " am" : " pm"}`;
export function shortDay(iso) {
  if (iso === todayISO()) return "Today";
  if (iso === addDays(todayISO(), 1)) return "Tomorrow";
  return dayLabel(iso, { weekday: "short", day: "numeric", month: "short" });
}

/* ---------- Sample bookings (same every time for a given day) ---------- */
const NAMES = ["Abena Owusu", "Efua Mensah", "Akosua Boateng", "Nana Ama Asante", "Adwoa Darko", "Yaa Agyeman", "Esi Quaye",
  "Afua Sarpong", "Maame Addo", "Dzifa Agbeko", "Selorm Kpodo", "Naa Adjeley Tetteh", "Ewurabena Hagan", "Akua Frimpong", "Mawusi Dogbe"];
const NOTES = ["Coffin shape, nude", "Red please", "Natural look", "", "", "Same as last time", "French tips", "", "Almond, medium length", ""];
const POOL = ["gel", "acrylic", "refill", "pedicure", "classic", "volume", "lashrefill", "acrylic", "gel", "classic"];

function rng(seed) { // small deterministic generator
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}

function sampleFor(date) {
  if (!isOpenDay(date)) return [];
  const r = rng("jackie" + date), out = [];
  for (let seat = 1; seat <= STAFF; seat++) {
    let t = BOOKING.open + Math.floor(r() * 2);
    while (t < BOOKING.close) {
      const svc = service(POOL[Math.floor(r() * POOL.length)]);
      if (t + svc.hours > BOOKING.close) break;
      if (r() < 0.36) { // about a third full: busy-looking, but most days still have good free times
        const name = NAMES[Math.floor(r() * NAMES.length)];
        const b = { id: `s_${date}_${seat}_${t}`, date, start: t, dur: svc.hours, seat, service: svc.name, name,
          phone: `0${[24, 20, 54, 55, 59][Math.floor(r() * 5)]} ${String(100 + Math.floor(r() * 900))} ${String(1000 + Math.floor(r() * 9000))}`,
          notes: NOTES[Math.floor(r() * NOTES.length)], sample: true };
        // Bookings more than 2 days ahead were made long ago, so they're already confirmed
        b.confirmed = date > addDays(todayISO(), 2) || [...b.id].reduce((a, c) => a + c.charCodeAt(0), 0) % 3 !== 0;
        out.push(b);
        t += svc.hours;
      } else t += 1 + Math.floor(r() * 2); // gaps, so most days still have free times
    }
  }
  return out;
}

/** All bookings on a day (sample + booked in this browser − cancelled), sorted by time */
export function bookingsOn(date) {
  const s = read();
  return [...sampleFor(date), ...s.added.filter((b) => b.date === date)]
    .filter((b) => !s.removed.includes(b.id))
    .map((b) => ({ ...b, confirmed: b.confirmed || s.confirmed.includes(b.id) }))
    .sort((a, b) => a.start - b.start || a.seat - b.seat);
}

/** Every booking from now until the last bookable day, soonest first (today: only ones not finished yet) */
export function upcoming() {
  const today = todayISO(), now = new Date().getUTCHours(), out = [];
  for (let d = today; d <= lastDay(); d = addDays(d, 1)) {
    for (const b of bookingsOn(d)) if (d > today || b.start + b.dur > now) out.push(b);
  }
  return out;
}

const freeSeats = (list, start, dur) => {
  const free = [];
  for (let c = 1; c <= STAFF; c++) {
    if (!list.some((b) => b.seat === c && b.start < start + dur && start < b.start + b.dur)) free.push(c);
  }
  return free;
};

/** Start times for a service on a day: { hour, free (people free for the whole appointment), tooSoon } */
export function startTimes(date, serviceId) {
  const dur = service(serviceId)?.hours || 1;
  const list = bookingsOn(date);
  const cutoff = Date.now() + BOOKING.minNoticeHours * 3600e3;
  const out = [];
  for (let h = BOOKING.open; h + dur <= BOOKING.close; h++) {
    out.push({ hour: h, free: freeSeats(list, h, dur).length, tooSoon: Date.parse(`${date}T${String(h).padStart(2, "0")}:00:00Z`) < cutoff });
  }
  return out;
}

/** The next free one-hour start from now, for the hero card: { date, hour } or null */
export function nextFree() {
  for (let d = todayISO(); d <= lastDay(); d = addDays(d, 1)) {
    if (!isOpenDay(d)) continue;
    const t = startTimes(d, "gel").find((x) => x.free && !x.tooSoon);
    if (t) return { date: d, hour: t.hour };
  }
  return null;
}

export class FullError extends Error {}

/** Books the first person who's free for the whole appointment (this browser only) */
export function book({ date, start, serviceId, name, phone, notes }) {
  const svc = service(serviceId);
  const [seat] = freeSeats(bookingsOn(date), start, svc.hours);
  if (!seat) throw new FullError("That time has just been taken.");
  const s = read();
  const b = { id: `u_${Date.now()}`, date, start, dur: svc.hours, seat, service: svc.name, name, phone, notes, mine: true };
  s.added.push(b);
  write(s);
  return b;
}

/** True if this person is free for the whole of start..start+dur (and it ends by closing time) */
export function seatFree(date, seat, start, dur) {
  if (start < BOOKING.open || start + dur > BOOKING.close) return false;
  return !bookingsOn(date).some((b) => b.seat === seat && b.start < start + dur && start < b.start + b.dur);
}

/** Owner blocks a time for someone who walked in (this browser only). The website stops offering it. */
export function addWalkIn({ date, start, seat, serviceId, name }) {
  const svc = service(serviceId);
  if (!seatFree(date, seat, start, svc.hours)) throw new FullError("Busy then.");
  const s = read();
  const b = { id: `w_${Date.now()}`, date, start, dur: svc.hours, seat, service: svc.name, name: name || "Walk-in", phone: "", notes: "", walkin: true, confirmed: true };
  s.added.push(b);
  write(s);
  return b;
}

/** The WhatsApp message the client sends after booking */
export function bookingText(b) {
  return [
    `Hello ${SHOP.name} 👋🏾 I just booked on your website:`,
    "",
    `*${b.service}*`,
    `${dayLabel(b.date)}, ${hourLabel(b.start)} – ${hourLabel(b.start + b.dur)}`,
    `Name: ${b.name}`,
    `Phone: ${b.phone}`,
    ...(b.notes ? [`Notes: ${b.notes}`] : []),
  ].join("\n");
}

export function cancel(id) {
  const s = read();
  s.added = s.added.filter((b) => b.id !== id);
  s.confirmed = s.confirmed.filter((x) => x !== id);
  if (id.startsWith("s_")) s.removed.push(id);
  write(s);
}

/** Marks a booking as confirmed (the owner has sent the client a WhatsApp) */
export function confirmBooking(id) {
  const s = read();
  if (!s.confirmed.includes(id)) s.confirmed.push(id);
  write(s);
}

/** The WhatsApp message the owner sends to confirm */
export function confirmText(b) {
  const day = dayLabel(b.date, { weekday: "short", day: "numeric", month: "short" });
  return `Hi ${b.name.trim().split(/\s+/)[0]} 😊 Your ${b.service.toLowerCase()} on ${day} at ${hourLabel(b.start)} is confirmed. See you then! ${SHOP.name}`;
}

export function resetBookings() { try { localStorage.removeItem(KEY); } catch {} }
