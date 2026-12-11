// Jackie · booking form (PREVIEW: data from booking-store.js, kept in this browser only)
import { SERVICES, BOOKING, STAFF, service, todayISO, lastDay, isOpenDay, dayLabel, hourLabel, shortDay, startTimes, nextFree, book, FullError, bookingText } from "./booking-store.js";
import { SHOP } from "./config.js";

const $ = (id) => document.getElementById(id);
const form = $("bookForm"), svcSel = $("service"), date = $("date"), slots = $("slots"), hint = $("slotHint");
const nameIn = $("name"), phone = $("phone"), notes = $("notes"), err = $("err"), booked = $("booked");
const smooth = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
let lastBooking = null;

// Service list, grouped (Nails / Lashes / both)
const groups = [...new Set(SERVICES.map((s) => s.group))];
svcSel.innerHTML = `<option value="">Choose a service</option>` + groups.map((g) =>
  `<optgroup label="${g}">${SERVICES.filter((s) => s.group === g).map((s) =>
    `<option value="${s.id}">${s.name} · ${s.hours}h · ${SHOP.currency} ${s.price}</option>`).join("")}</optgroup>`).join("");

date.min = todayISO();
date.max = lastDay();
// Start on the first day that still has free times (late in the day, that's tomorrow)
{
  const next = (x) => { do x = new Date(Date.parse(x) + 864e5).toISOString().slice(0, 10); while (!isOpenDay(x)); return x; };
  let d = todayISO();
  if (!isOpenDay(d)) d = next(d);
  else if (startTimes(d, "gel").filter((t) => t.free && !t.tooSoon).length < 4) d = next(d);
  date.value = d;
}

const hrs = (n) => (n === 1 ? "about 1 hour" : `about ${n} hours`);

function render() {
  const svc = service(svcSel.value), day = date.value;
  const picked = form.querySelector("input[name=start]:checked")?.value;
  slots.innerHTML = "";
  if (!svc || !day) { hint.textContent = "Choose a service and a day to see the free times."; return; }
  if (!isOpenDay(day)) { hint.textContent = `${BOOKING.closedText} Please pick another day.`; return; }
  // Times that have already started today aren't shown at all
  const times = startTimes(day, svc.id).filter((t) => Date.parse(`${day}T${String(t.hour).padStart(2, "0")}:00:00Z`) > Date.now());
  if (!times.length) { hint.textContent = `${shortDay(day)} is over. Please pick another day.`; return; }
  const open = times.filter((t) => t.free && !t.tooSoon);
  hint.textContent = !open.length
    ? `${shortDay(day)} is fully booked for ${svc.name.toLowerCase()}. Please try another day.`
    : `${svc.name} takes ${hrs(svc.hours)}. Taken times can't be picked, so nobody gets double-booked.`;
  slots.innerHTML = times.map(({ hour, free, tooSoon }) => {
    const off = !free || tooSoon;
    const note = tooSoon ? "Too soon" : !free ? "Taken" : STAFF > 1 && free === 1 ? "1 left" : "Free";
    return `<label class="slot${off ? " is-off" : ""}">
      <input type="radio" name="start" value="${hour}"${off ? " disabled" : ""}${String(hour) === picked && !off ? " checked" : ""} />
      <span>${hourLabel(hour)}<small>${note}</small></span></label>`;
  }).join("");
}

svcSel.addEventListener("change", () => { svcSel.classList.remove("invalid"); render(); });
date.addEventListener("change", () => { date.classList.remove("invalid"); render(); });
slots.addEventListener("change", () => { $("timeField").classList.remove("invalid"); err.textContent = ""; });
[nameIn, phone].forEach((el) => el.addEventListener("input", () => el.classList.remove("invalid")));

// "Book" buttons on the price list pick the service and jump to the form
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-book]");
  if (!b) return;
  e.preventDefault();
  if (!booked.hidden) $("bookAgain").click();
  svcSel.value = b.dataset.book;
  render();
  $("book").scrollIntoView({ behavior: smooth() });
  setTimeout(() => (slots.querySelector("input:not(:disabled)") || svcSel).focus({ preventScroll: true }), 450);
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  err.textContent = "";
  form.querySelectorAll(".invalid").forEach((el) => el.classList.remove("invalid"));
  const start = form.querySelector("input[name=start]:checked");
  const bad = [];
  if (!svcSel.value) bad.push(svcSel);
  if (!date.value) bad.push(date);
  if (!nameIn.value.trim()) bad.push(nameIn);
  if (phone.value.replace(/\D/g, "").length < 9) bad.push(phone);
  if (bad.length) {
    bad.forEach((el) => el.classList.add("invalid"));
    bad[0].focus();
    err.textContent = bad.includes(phone) && bad.length === 1 ? "Please check your phone number." : "Please fill in the highlighted fields.";
    return;
  }
  if (!start) {
    $("timeField").classList.add("invalid");
    err.textContent = "Please pick a time.";
    (slots.querySelector("input:not(:disabled)") || date).focus();
    return;
  }
  try {
    const b = book({ date: date.value, start: Number(start.value), serviceId: svcSel.value, name: nameIn.value.trim(), phone: phone.value.trim(), notes: notes.value.trim() });
    $("bookedWhat").innerHTML = "";
    $("bookedWhat").append(
      document.createTextNode(`${b.service}, ${dayLabel(b.date)}`), document.createElement("br"),
      document.createTextNode(`${hourLabel(b.start)} – ${hourLabel(b.start + b.dur)}`)
    );
    lastBooking = b;
    $("waSent").hidden = true;
    $("sendWa").hidden = false;
    form.hidden = true;
    booked.hidden = false;
    booked.focus({ preventScroll: true });
    booked.scrollIntoView({ block: "center", behavior: smooth() });
    showNextFree();
  } catch (x) {
    if (!(x instanceof FullError)) throw x;
    err.textContent = "Sorry, someone has just taken that time. Please pick another.";
    render();
  }
});

// Opens WhatsApp with the booking written out. PREVIEW: goes to SHOP.whatsapp (Salim's demo number).
$("sendWa").addEventListener("click", () => {
  if (!lastBooking) return;
  window.open(`https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(bookingText(lastBooking))}`, "_blank", "noopener");
  $("waText").textContent = bookingText(lastBooking);
  $("sendWa").hidden = true;
  $("waSent").hidden = false;
  $("waSent").scrollIntoView({ block: "nearest", behavior: smooth() });
});

$("bookAgain").addEventListener("click", () => {
  const keepDay = date.value;
  form.reset();
  date.value = keepDay;
  booked.hidden = true;
  form.hidden = false;
  render();
  svcSel.focus();
});

/* ---------- Hero card: the next free time, straight from the booking list ---------- */
function showNextFree() {
  const n = nextFree(), card = $("nextFree");
  if (!card) return;
  if (!n) { card.hidden = true; return; }
  $("nextFreeWhen").textContent = `${shortDay(n.date)}, ${hourLabel(n.hour)}`;
  card.hidden = false;
}

render();
showNextFree();
