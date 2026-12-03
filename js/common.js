/* Funkcje wspólne dla podstron */

const DAYS = ["niedziela", "poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota"];

function formatPrice(value) {
  return value.toLocaleString("pl-PL") + " zł";
}

function isOpenNow(shop, now = new Date()) {
  const today = shop.hours[now.getDay()];
  if (!today) return false;
  const h = now.getHours() + now.getMinutes() / 60;
  return h >= today[0] && h < today[1];
}

function hoursText(range) {
  return range ? `${range[0]}:00–${range[1]}:00` : "zamknięte";
}

function slotText(days) {
  if (days === 0) return "dziś";
  if (days === 1) return "jutro";
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("pl-PL", { weekday: "long", day: "numeric", month: "long" });
}

function reviewsWord(n) {
  if (n === 1) return "opinia";
  const last = n % 10, lastTwo = n % 100;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return "opinie";
  return "opinii";
}

/* gwiazdki: tekst dla czytników ekranu + ozdobny pasek */
function ratingHtml(shop) {
  const pct = (shop.rating / 5) * 100;
  return `<span class="rating">
    <span class="rating__bar" style="--pct:${pct}%" aria-hidden="true"></span>
    <strong>${shop.rating.toFixed(1).replace(".", ",")}</strong>
    <span class="visually-hidden">na 5,</span>
    <span class="rating__count">(${shop.reviews} ${reviewsWord(shop.reviews)})</span>
  </span>`;
}

function shopIcon(L) {
  return L.divIcon({ className: "pin", html: "<span></span>", iconSize: [28, 36], iconAnchor: [14, 36], popupAnchor: [0, -32] });
}
