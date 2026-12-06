/* Funkcje wspólne dla podstron */

const DAYS = ["niedziela", "poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota"];
/* „otwiera we wtorek”, „w środę” — biernik z przyimkiem */
const DAYS_AT = ["w niedzielę", "w poniedziałek", "we wtorek", "w środę", "w czwartek", "w piątek", "w sobotę"];

/* ikony liniowe 24px (dekoracyjne, aria-hidden) */
const svg = (body) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const ICONS = {
  wszystko:    svg('<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'),
  przeglad:    svg('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 12l2 2 4-4"/>'),
  detka:       svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 3v2"/>'),
  hamulce:     svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M16 5.5c2 1 3.5 3 3.8 5.5"/>'),
  naped:       svg('<circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>'),
  kola:        svg('<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"/>'),
  amortyzator: svg('<path d="M12 2v3M12 19v3M8 5h8M8 19h8M8 7l8 2-8 2 8 2-8 2 8 2"/>'),
  ebike:       svg('<path d="M13 2 5 13h6l-1 9 8-11h-6l1-9z"/>'),
  heart:       svg('<path d="M12 20s-7-4.4-9-9a4.8 4.8 0 0 1 9-3 4.8 4.8 0 0 1 9 3c-2 4.6-9 9-9 9z"/>'),
  chevron:     svg('<path d="m9 5 7 7-7 7"/>'),
  close:       svg('<path d="M6 6l12 12M18 6 6 18"/>')
};

function formatPrice(value) {
  return value.toLocaleString("pl-PL") + " zł";
}

function isOpenNow(shop, now = new Date()) {
  const today = shop.hours[now.getDay()];
  if (!today) return false;
  const h = now.getHours() + now.getMinutes() / 60;
  return h >= today[0] && h < today[1];
}

/* stan otwarcia słowami: „Otwarte do 18:00” albo „Zamknięte, otwiera jutro o 9:00” */
function openStatus(shop, now = new Date()) {
  const today = shop.hours[now.getDay()];
  const h = now.getHours() + now.getMinutes() / 60;
  if (isOpenNow(shop, now)) return { open: true, text: `Otwarte do ${today[1]}:00` };
  if (today && h < today[0]) return { open: false, text: `Zamknięte, otwiera dziś o ${today[0]}:00` };
  for (let i = 1; i <= 7; i++) {
    const day = (now.getDay() + i) % 7;
    const range = shop.hours[day];
    if (range) return { open: false, text: `Zamknięte, otwiera ${i === 1 ? "jutro" : DAYS_AT[day]} o ${range[0]}:00` };
  }
  return { open: false, text: "Zamknięte" };
}

function hoursText(range) {
  return range ? `${range[0]}:00–${range[1]}:00` : "zamknięte";
}

/* najbliższy wolny dzień: slotDays dni od dziś, przesunięty na dzień otwarcia */
function slotDate(shop) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + shop.slotDays);
  /* „dziś” tylko jeśli serwis jeszcze nie zamknął */
  const todayHours = shop.hours[d.getDay()];
  if (shop.slotDays === 0 && todayHours && new Date().getHours() >= todayHours[1] - 1) d.setDate(d.getDate() + 1);
  while (!shop.hours[d.getDay()]) d.setDate(d.getDate() + 1);
  return d;
}

function slotOffset(shop) {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  return Math.round((slotDate(shop) - today) / 864e5);
}

function slotText(shop) {
  const days = slotOffset(shop);
  if (days === 0) return "dziś";
  if (days === 1) return "jutro";
  return slotDate(shop).toLocaleDateString("pl-PL", { weekday: "long", day: "numeric", month: "long" });
}

/* polska liczba mnoga: 1 serwis, 2–4 serwisy (ale 12–14 serwisów), 5+ serwisów */
function plural(n, one, few, many) {
  if (n === 1) return one;
  const last = n % 10, lastTwo = n % 100;
  return last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? few : many;
}

function reviewsWord(n) {
  return plural(n, "opinia", "opinie", "opinii");
}

/* tekst bez wielkich liter i polskich znaków — do porównywania z wpisanym zapytaniem */
function normalizeText(text) {
  return text.toLocaleLowerCase("pl").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l");
}

/* gwiazdki: wypełnione atramentem, puste w kolorze linii włosowej */
function starsHtml(rating) {
  const pct = (rating / 5) * 100;
  return `<span class="stars" style="--pct:${pct}%" aria-hidden="true">★★★★★</span>`;
}

function ratingHtml(shop, withCount = true) {
  return `<span class="rating">
    <strong>${shop.rating.toFixed(1).replace(".", ",")}</strong>
    ${starsHtml(shop.rating)}
    <span class="visually-hidden">na 5</span>
    ${withCount ? `<span class="rating__count">(${shop.reviews})<span class="visually-hidden"> ${reviewsWord(shop.reviews)}</span></span>` : ""}
  </span>`;
}

function bikeImg(shop, size = "") {
  const t = BIKE_TYPES[shop.type];
  return `<img src="${t.img}" alt="Specjalizacja: ${t.label}" ${size} loading="lazy">`;
}

/* karta serwisu w karuzeli (strona główna, „inne serwisy”, strona 404) */
function productCard(shop, ribbon = "") {
  return `<li class="product-card">
    <div class="product-card__tile">
      ${bikeImg(shop, 'width="200" height="138"')}
      ${ribbon}
      ${Saved.button(shop, "icon-btn--card product-card__save")}
    </div>
    <div class="product-card__head">
      <h3><a class="stretched-link" href="serwis.html?id=${shop.id}">${shop.name}</a></h3>
      <span class="product-card__rating"><strong>${shop.rating.toFixed(1).replace(".", ",")}</strong> <span aria-hidden="true">★</span><span class="visually-hidden">na 5</span></span>
    </div>
    <p class="product-card__price">Przegląd od ${formatPrice(shop.prices.przeglad)}</p>
    <p class="product-card__meta">${shop.city}, ${shop.reviews} ${reviewsWord(shop.reviews)}</p>
  </li>`;
}

function shopIcon(L) {
  return L.divIcon({ className: "pin", html: "<span></span>", iconSize: [28, 36], iconAnchor: [14, 36], popupAnchor: [0, -32] });
}

/* =========================================================
   Zapisane serwisy (serduszko + dok w prawym dolnym rogu)
   ========================================================= */
const Saved = {
  key: "szprycha-zapisane",
  get() { try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch { return []; } },
  set(ids) { localStorage.setItem(this.key, JSON.stringify(ids)); this.refresh(); },
  has(id) { return this.get().includes(id); },
  toggle(id) { const ids = this.get(); this.set(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]); },

  button(shop, cls = "") {
    const on = this.has(shop.id);
    return `<button type="button" class="icon-btn save-btn ${cls}" data-save="${shop.id}" aria-pressed="${on}"
      aria-label="${on ? "Usuń z zapisanych" : "Zapisz"}: ${shop.name}">${ICONS.heart}</button>`;
  },

  init() {
    document.body.insertAdjacentHTML("beforeend", `
      <button type="button" class="saved-dock" data-bs-toggle="offcanvas" data-bs-target="#saved-panel" aria-controls="saved-panel">
        ${ICONS.heart}<span class="saved-dock__label">Zapisane serwisy</span>
        <span class="saved-dock__count" id="saved-count">0</span>${ICONS.chevron}
      </button>
      <div class="offcanvas offcanvas-end" tabindex="-1" id="saved-panel" aria-labelledby="saved-title">
        <div class="offcanvas-header">
          <h2 class="offcanvas-title" id="saved-title">Zapisane serwisy</h2>
          <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Zamknij"></button>
        </div>
        <div class="offcanvas-body"><ul class="saved-list" id="saved-list"></ul></div>
      </div>`);

    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-save]");
      if (!btn) return;
      e.preventDefault();
      this.toggle(btn.dataset.save);
    });
    this.refresh();
  },

  refresh() {
    const ids = this.get();
    const count = document.getElementById("saved-count");
    if (!count) return;
    count.textContent = ids.length;
    document.querySelector(".saved-dock").classList.toggle("has-items", ids.length > 0);

    document.querySelectorAll("[data-save]").forEach((b) => {
      const shop = SHOPS.find((s) => s.id === b.dataset.save);
      const on = ids.includes(b.dataset.save);
      b.setAttribute("aria-pressed", on);
      b.setAttribute("aria-label", `${on ? "Usuń z zapisanych" : "Zapisz"}: ${shop.name}`);
    });

    const list = document.getElementById("saved-list");
    const shops = SHOPS.filter((s) => ids.includes(s.id));
    list.innerHTML = shops.length
      ? shops.map((s) => `<li class="saved-item">
          <span class="saved-item__img">${bikeImg(s, 'width="56" height="40"')}</span>
          <span class="saved-item__text"><a href="serwis.html?id=${s.id}">${s.name}</a><br><span class="text-subtle">${s.city}, wolny termin: ${slotText(s)}</span></span>
          <button type="button" class="icon-btn icon-btn--small" data-save="${s.id}" aria-label="Usuń z zapisanych: ${s.name}">${ICONS.close}</button>
        </li>`).join("")
      : `<li class="saved-empty">Kliknij serduszko przy serwisie, żeby mieć go pod ręką na każdej stronie.</li>`;
  }
};

document.addEventListener("DOMContentLoaded", () => Saved.init());
