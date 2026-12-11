// Jackie · private page: Bookings / My stock / Orders tabs, and "reset the preview".
import { render as renderBookings, resetView } from "./owner-bookings.js";
import { reload, reloadOrders, resetStock, exportedToast as toast } from "./owner-shop.js";
import { resetBookings } from "./booking-store.js";

const $ = (id) => document.getElementById(id);
const VIEWS = ["bookings", "stock", "orders"];

function goView(v, push = true) {
  if (!VIEWS.includes(v)) v = "bookings";
  document.querySelectorAll(".otabs [data-view]").forEach((b) => (b.dataset.view === v ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
  VIEWS.forEach((x) => ($(`${x}View`).hidden = x !== v));
  if (v === "bookings") renderBookings();
  if (v === "orders") reloadOrders();
  if (push) history.replaceState(null, "", `#${v}`);
  scrollTo(0, 0);
}
document.querySelector(".otabs").addEventListener("click", (e) => { const b = e.target.closest("[data-view]"); if (b) goView(b.dataset.view); });

$("reset").addEventListener("click", async () => {
  if (!confirm("Clear test bookings, stock changes and orders made on this phone, and go back to the samples?")) return;
  resetBookings(); resetStock();
  try { localStorage.removeItem("jackie-orders-v1"); localStorage.removeItem("jackie-bag-v1"); } catch {}
  resetView(); renderBookings(); await reload(); await reloadOrders();
  toast("Back to the samples");
});

goView(location.hash.slice(1), false);
