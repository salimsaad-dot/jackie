// Jackie · page basics: header, phone menu, price list, socials, reveal, photo fade-in.
import { SHOP, SERVICES, ADD_ONS } from "./config.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const wa = (text) => `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text)}`;

/* ---------- Price lists (from config.js, so prices live in one place) ---------- */
const row = (s) => `
  <li class="menu-row">
    <div class="menu-name"><b>${esc(s.name)}</b><small>${esc(s.note)}</small></div>
    <span class="menu-time">${s.hours}h</span>
    <span class="menu-price">${SHOP.currency} ${s.price}</span>
    <button type="button" class="menu-book" data-book="${esc(s.id)}" aria-label="Book ${esc(s.name)}">Book</button>
  </li>`;
$("nailsMenu").innerHTML = SERVICES.filter((s) => s.group === "Nails").map(row).join("");
$("lashesMenu").innerHTML = SERVICES.filter((s) => s.group !== "Nails").map(row).join("");
$("addOns").textContent = ADD_ONS;

/* ---------- Socials + WhatsApp links ---------- */
for (const k of ["snapchat", "tiktok"]) {
  document.querySelectorAll(`[data-social="${k}"]`).forEach((a) => {
    if (SHOP[k]) a.href = SHOP[k];
    else { a.removeAttribute("href"); a.classList.add("is-soon"); a.setAttribute("aria-disabled", "true"); a.title = "Link coming soon"; }
  });
}
document.querySelectorAll("[data-wa]").forEach((a) => (a.href = wa(a.dataset.wa || `Hello ${SHOP.name}! I have a question.`)));

/* ---------- Header + phone menu ---------- */
const header = $("header");
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 10);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

const burger = $("burger"), body = document.body;
const setMenu = (open) => {
  // The menu starts right under the header, wherever it is (the preview strip pushes it down at the top)
  if (open) document.documentElement.style.setProperty("--nav-top", `${Math.max(0, header.getBoundingClientRect().bottom)}px`);
  body.classList.toggle("menu-open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
};
burger.addEventListener("click", () => setMenu(!body.classList.contains("menu-open")));
$("nav").querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

/* ---------- Reveal (below the first screen only) ---------- */
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  reveals.forEach((el) => io.observe(el));
} else reveals.forEach((el) => el.classList.add("in"));

/* ---------- Photos fade in once downloaded; cached ones show at once ---------- */
document.querySelectorAll("img.fade-img").forEach((img) => {
  const show = () => img.classList.add("loaded");
  if (img.complete) { img.style.transition = "none"; show(); requestAnimationFrame(() => requestAnimationFrame(() => (img.style.transition = ""))); }
  else { img.addEventListener("load", show, { once: true }); img.addEventListener("error", show, { once: true }); }
});

$("year").textContent = new Date().getFullYear();
