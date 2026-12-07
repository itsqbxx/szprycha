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
  close:       svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  compare:     svg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  share:       svg('<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.5M8.2 13.2l7.6 4.5"/>'),
  clock:       svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  /* udogodnienia */
  zastepczy:   svg('<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5 10 9h6l2.5 7.5M10 9l2 7.5H5.5M8.5 7h3M16 9V6.5h1.5"/>'),
  dowoz:       svg('<path d="M2 7h11v9H2zM13 10h4.5l3.5 3.5V16h-8"/><circle cx="6" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/>'),
  sklep:       svg('<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>'),
  stanowisko:  svg('<path d="M15.5 3.5a5 5 0 0 0-5.3 6.9l-6.7 6.7a2 2 0 0 0 2.8 2.8l6.7-6.7a5 5 0 0 0 6.9-5.3l-3 3-2.8-.7-.7-2.8z"/>'),
  karta:       svg('<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 9.5h18M7 15h3"/>'),
  niedziela:   svg('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>')
};

function formatPrice(value) {
  return value.toLocaleString("pl-PL") + " zł";
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/* tekst z zewnątrz (opinie, odpowiedź AI) wstawiany do HTML */
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

/* czas naprawy w dniach roboczych; 0 = od ręki, podczas wizyty */
function workDays(n) {
  return n === 1 ? "1 dzień roboczy" : `${n} dni ${n < 5 ? "robocze" : "roboczych"}`;
}
function readyText(days) {
  return days === 0 ? "od ręki" : `w ${workDays(days)}`;
}
/* kilka napraw naraz: rower gotowy, gdy skończy się najdłuższa */
function readyDays(shop, keys) {
  return Math.max(0, ...keys.map((k) => shop.turnaround[k] ?? 0));
}
function readyHtml(days) {
  return `<span class="ready ${days === 0 ? "ready--now" : ""}">${ICONS.clock}Gotowe ${readyText(days)}</span>`;
}

/* udogodnienia z danych plus otwarcie w niedzielę wyliczone z godzin */
function amenitiesOf(shop) {
  const list = Object.keys(AMENITIES).filter((k) => shop.amenities.includes(k)).map((k) => ({ key: k, label: AMENITIES[k] }));
  if (shop.hours[0]) list.push({ key: "niedziela", label: "Otwarte w niedzielę" });
  return list;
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

/* odległość w linii prostej między dwoma punktami { lat, lng } (wzór haversine), w km */
function distanceKm(a, b) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

function formatKm(km) {
  return (km < 10 ? km.toFixed(1).replace(".", ",") : Math.round(km).toLocaleString("pl-PL")) + " km";
}

/* „czwartek, 10 grudnia” z daty w formacie RRRR-MM-DD */
function longDate(iso) {
  return new Date(`${iso}T12:00`).toLocaleDateString("pl-PL", { weekday: "long", day: "numeric", month: "long" });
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
   Kosztorys: kilka napraw naraz, zapamiętany między stronami
   (strona główna -> karta serwisu -> okno porównania)
   ========================================================= */
const Quote = {
  key: "szprycha-kosztorys",
  /* klucze usług w stałej kolejności cennika; kosztorys to co najmniej dwie naprawy */
  get() {
    try {
      const keys = JSON.parse(localStorage.getItem(this.key)) || [];
      return Object.keys(SERVICES).filter((k) => keys.includes(k));
    } catch { return []; }
  },
  set(keys) {
    if (keys.length > 1) localStorage.setItem(this.key, JSON.stringify(keys));
    else localStorage.removeItem(this.key);
  },
  covers: (shop, keys) => keys.every((k) => shop.prices[k] != null),
  total: (shop, keys) => keys.reduce((sum, k) => sum + (shop.prices[k] ?? 0), 0),
  /* „przegląd 199 zł + napęd 130 zł” */
  breakdown: (shop, keys) => keys.map((k) => `${SERVICE_SHORT[k]} ${formatPrice(shop.prices[k])}`).join(" + "),
  count: (n) => `${n} ${plural(n, "naprawę", "naprawy", "napraw")}`
};

/* =========================================================
   Wizyty zarezerwowane w tej przeglądarce (localStorage)
   ========================================================= */
const visitTime = (v) => new Date(`${v.date}T${v.time.padStart(5, "0")}`).getTime();

const Visits = {
  key: "szprycha-wizyty",
  all() { try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch { return []; } },
  /* nadchodzące, od najbliższej */
  upcoming() {
    const now = Date.now();
    return this.all().filter((v) => visitTime(v) > now).sort((a, b) => visitTime(a) - visitTime(b));
  },
  /* minione, od najnowszej — można je ocenić */
  past() {
    const now = Date.now();
    return this.all().filter((v) => visitTime(v) <= now).sort((a, b) => visitTime(b) - visitTime(a));
  },
  /* przy zapisie wypadają tylko wizyty starsze niż rok */
  kept() {
    const limit = Date.now() - 365 * 864e5;
    return this.all().filter((v) => visitTime(v) > limit);
  },
  add(visit) {
    const saved = { id: String(Date.now()), ...visit };
    this.save([...this.kept(), saved]);
    return saved;
  },
  cancel(id) { this.save(this.kept().filter((v) => v.id !== id)); },
  save(list) { localStorage.setItem(this.key, JSON.stringify(list)); Saved.refresh(); }
};

/* =========================================================
   Twoje opinie (localStorage): jedna na serwis, zwykle po konkretnej wizycie.
   To wersja demonstracyjna — opinia zostaje w tej przeglądarce.
   ========================================================= */
const Reviews = {
  key: "szprycha-opinie",
  words: ["", "źle", "słabo", "przeciętnie", "dobrze", "świetnie"],
  all() {
    try {
      const data = JSON.parse(localStorage.getItem(this.key));
      return data && typeof data === "object" && !Array.isArray(data) ? data : {};
    } catch { return {}; }
  },
  get(shopId) { return this.all()[shopId] || null; },
  set(shopId, review) { this.save({ ...this.all(), [shopId]: review }); },
  remove(shopId) {
    const all = this.all();
    delete all[shopId];
    this.save(all);
  },
  save(all) { localStorage.setItem(this.key, JSON.stringify(all)); Saved.refresh(); }
};

/* =========================================================
   Mój rower (localStorage): rodzaj, marka, amortyzacja i godziny jazdy.
   Serwisy, które go znają, dostają odznakę „Pasuje do Twojego roweru”.
   ========================================================= */
const Bike = {
  key: "szprycha-rower",
  kinds: { miejski: "Miejski", szosowy: "Szosowy lub gravel", gorski: "Górski", elektryczny: "Elektryczny" },
  fromPanel: false,
  get() {
    try {
      const b = JSON.parse(localStorage.getItem(this.key));
      return b && this.kinds[b.type] ? b : null;
    } catch { return null; }
  },
  set(bike) { localStorage.setItem(this.key, JSON.stringify(bike)); this.changed(); },
  remove() { localStorage.removeItem(this.key); this.changed(); },
  /* panel i bieżąca strona odświeżają się same */
  changed() {
    Saved.refresh();
    document.dispatchEvent(new CustomEvent("szprycha:bike"));
  },
  /* „Kross Level 5.0, górski, amortyzacja RockShox” — tekst od użytkownika: do HTML tylko przez escapeHtml */
  label(b = this.get()) {
    if (!b) return "";
    const name = [b.brand, b.model].filter(Boolean).join(" ") || "Twój rower";
    return [name, this.kinds[b.type].toLowerCase(), b.fork ? `amortyzacja ${b.fork}` : ""].filter(Boolean).join(", ");
  },
  /* dlaczego serwis pasuje — najmocniejsze powody najpierw */
  match(shop, b = this.get()) {
    if (!b) return [];
    const why = [];
    const brand = (b.brand || "").trim().toLowerCase();
    const dealer = shop.dealer.find((d) => d.toLowerCase() === brand);
    if (dealer) why.push(`dealer ${dealer}`);
    if (b.fork && shop.authorized.some((a) => a.includes(b.fork))) why.push(`autoryzowany serwis ${b.fork}`);
    else if (b.fork && shop.suspension?.brands.includes(b.fork)) why.push(`serwis amortyzacji ${b.fork}`);
    if (b.type === "elektryczny" && shop.prices.ebike != null) why.push("diagnostyka e-bike");
    if (shop.type === b.type) why.push(`specjalizacja: ${BIKE_TYPES[b.type].label}`);
    return why;
  },
  /* e-bike pasuje tylko tam, gdzie serwis robi diagnostykę e-bike */
  fits(shop, b = this.get()) {
    if (!b || (b.type === "elektryczny" && shop.prices.ebike == null)) return false;
    return this.match(shop, b).length > 0;
  },
  /* następny serwis amortyzacji: od ostatniego, co 50 i 200 godzin jazdy, najpóźniej po roku */
  next(b = this.get()) {
    if (!b?.fork || !b.forkService || !b.hours) return null;
    const at = (h) => {
      const d = new Date(`${b.forkService}T12:00`);
      d.setDate(d.getDate() + Math.min(365, Math.round((h / b.hours) * 7)));
      return d;
    };
    return { 50: at(50), 200: at(200) };
  },
  remind(hours) {
    const b = this.get();
    const date = this.next(b)?.[hours];
    if (!date) return false;
    const url = new URL(`amortyzacja.html?marka=${encodeURIComponent(b.fork)}#porownanie`, location.href).href;
    Calendar.reminder({
      date, url,
      name: `szprycha-serwis-${hours}h.ics`,
      title: `Serwis ${hours} h amortyzacji ${b.fork}`,
      description: `${this.label(b)}. Przy ${b.hours} h jazdy w tygodniu od serwisu ${longDate(b.forkService)} wypada serwis ${hours} h. Porównaj ceny: ${url}`
    });
    return true;
  },

  /* okno „Mój rower” — na każdej stronie, razem z panelem zapisanych */
  modalHtml() {
    const brands = [...new Set([...SHOPS.flatMap((s) => s.dealer), "Cube", "Canyon", "Scott", "Romet", "Unibike", "Orbea"])]
      .sort((a, b) => a.localeCompare(b, "pl"));
    const optional = `<span class="text-subtle fw-normal">(opcjonalnie)</span>`;
    return `<div class="modal fade" id="bike-modal" role="dialog" tabindex="-1" aria-labelledby="bike-title" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <form id="bike-form" novalidate>
            <div class="modal-header">
              <h2 class="modal-title" id="bike-title">Mój rower</h2>
              <button type="button" class="icon-btn icon-btn--small" data-bs-dismiss="modal" aria-label="Zamknij">${ICONS.close}</button>
            </div>
            <div class="modal-body">
              <p class="bike-intro">Oznaczymy serwisy, które znają Twój rower, i policzymy, kiedy wypada serwis amortyzacji. Dane zostają w tej przeglądarce.</p>
              <fieldset class="mb-3" id="bk-type-field" aria-describedby="bk-type-error">
                <legend class="form-label">Rodzaj roweru</legend>
                <div class="services-check">
                  ${Object.entries(this.kinds).map(([k, v]) => `<div class="form-check"><input class="form-check-input" type="radio" name="bk-type" id="bk-${k}" value="${k}" required><label class="form-check-label" for="bk-${k}">${v}</label></div>`).join("")}
                </div>
                <div class="invalid-feedback" id="bk-type-error">Wybierz rodzaj roweru.</div>
              </fieldset>
              <div class="row g-3 mb-3">
                <div class="col-sm-6">
                  <label class="form-label" for="bk-brand">Marka ${optional}</label>
                  <input class="form-control" id="bk-brand" list="bk-brands" maxlength="30" autocomplete="off" placeholder="np. Kross">
                  <datalist id="bk-brands">${brands.map((b) => `<option value="${b}"></option>`).join("")}</datalist>
                </div>
                <div class="col-sm-6">
                  <label class="form-label" for="bk-model">Model ${optional}</label>
                  <input class="form-control" id="bk-model" maxlength="40" autocomplete="off" placeholder="np. Level 5.0">
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label" for="bk-fork">Amortyzacja</label>
                <select class="form-select" id="bk-fork">
                  <option value="">Bez amortyzacji</option>
                  ${SUSPENSION_BRANDS.map((b) => `<option value="${b}">${b}</option>`).join("")}
                </select>
              </div>
              <div class="row g-3" id="bk-fork-more" hidden>
                <div class="col-sm-6">
                  <label class="form-label" for="bk-hours">Godzin jazdy w tygodniu</label>
                  <input class="form-control" id="bk-hours" type="number" min="1" max="40" step="1" inputmode="numeric" value="4" required>
                  <div class="invalid-feedback">Wpisz liczbę od 1 do 40.</div>
                </div>
                <div class="col-sm-6">
                  <label class="form-label" for="bk-service">Ostatni serwis ${optional}</label>
                  <input class="form-control" id="bk-service" type="date">
                  <div class="invalid-feedback">Podaj dzisiejszą albo wcześniejszą datę.</div>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="link-btn me-auto" id="bk-remove" hidden>Usuń rower</button>
              <button type="button" class="btn btn-secondary-ink" data-bs-dismiss="modal">Anuluj</button>
              <button type="submit" class="btn btn-primary-ink">Zapisz rower</button>
            </div>
          </form>
        </div>
      </div>
    </div>`;
  },

  /* z panelu: panel zamyka się przed otwarciem okna (Bootstrap nie łączy dwóch pułapek fokusu), a potem wraca */
  open(opener) {
    const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById("bike-modal"));
    const panel = document.getElementById("saved-panel");
    this.fromPanel = panel.classList.contains("show");
    if (!this.fromPanel) return modal.show(opener);
    panel.addEventListener("hidden.bs.offcanvas", () => modal.show(), { once: true });
    bootstrap.Offcanvas.getOrCreateInstance(panel).hide();
  },

  initForm() {
    const $id = (id) => document.getElementById(id);
    const modalEl = $id("bike-modal");
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    const form = $id("bike-form");
    const fork = $id("bk-fork");
    const hours = $id("bk-hours");
    const service = $id("bk-service");
    const panel = $id("saved-panel");
    const today = () => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    };
    let opener = null;
    let message = "";

    /* godziny i ostatni serwis mają sens tylko przy amortyzacji; wyłączone pola nie przechodzą walidacji */
    const syncFork = () => {
      $id("bk-fork-more").hidden = !fork.value;
      hours.disabled = service.disabled = !fork.value;
    };
    fork.addEventListener("change", syncFork);
    form.addEventListener("change", (e) => {
      if (e.target.name === "bk-type") $id("bk-type-field").classList.remove("is-invalid");
    });

    modalEl.addEventListener("show.bs.modal", (e) => {
      opener = e.relatedTarget || document.activeElement;
      message = "";
      const b = this.get();
      form.reset();
      form.classList.remove("was-validated");
      $id("bk-type-field").classList.remove("is-invalid");
      service.max = today();
      if (b) {
        form.querySelector(`input[name="bk-type"][value="${b.type}"]`).checked = true;
        $id("bk-brand").value = b.brand || "";
        $id("bk-model").value = b.model || "";
        fork.value = b.fork || "";
        hours.value = b.hours || 4;
        service.value = b.forkService || "";
      }
      $id("bk-remove").hidden = !b;
      syncFork();
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const type = form.querySelector('input[name="bk-type"]:checked')?.value;
      $id("bk-type-field").classList.toggle("is-invalid", !type);
      service.setCustomValidity(service.value && service.value > today() ? "Podaj dzisiejszą albo wcześniejszą datę." : "");
      form.classList.add("was-validated");
      if (!form.checkValidity()) {
        form.querySelector("input:invalid, select:invalid").focus();
        return;
      }
      this.set({
        type,
        brand: $id("bk-brand").value.trim(),
        model: $id("bk-model").value.trim(),
        fork: fork.value,
        hours: fork.value ? Number(hours.value) : null,
        forkService: fork.value ? service.value : ""
      });
      message = "Rower zapisany.";
      modal.hide();
    });
    $id("bk-remove").addEventListener("click", () => {
      this.remove();
      message = "Rower usunięty.";
      modal.hide();
    });

    /* fokus: z powrotem do panelu, do przycisku, który otworzył okno, albo do tego, co go zastąpiło */
    modalEl.addEventListener("hidden.bs.modal", () => {
      if (this.fromPanel) {
        this.fromPanel = false;
        panel.addEventListener("shown.bs.offcanvas", () => {
          $id("bike-box-title").focus();
          $id("saved-status").textContent = message;
        }, { once: true });
        bootstrap.Offcanvas.getOrCreateInstance(panel).show();
        return;
      }
      const visible = (el) => el?.isConnected && el.getClientRects().length > 0;
      (visible(opener) ? opener : document.querySelector("[data-bike-focus]:not([hidden])") || document.querySelector(".saved-dock")).focus();
    });
  }
};

/* =========================================================
   Ostatnio oglądane serwisy (localStorage): najnowszy pierwszy, najwyżej 8
   ========================================================= */
const Recent = {
  key: "szprycha-ostatnie",
  get() {
    try {
      const ids = JSON.parse(localStorage.getItem(this.key));
      return Array.isArray(ids) ? ids.filter((id) => SHOPS.some((s) => s.id === id)) : [];
    } catch { return []; }
  },
  add(id) { localStorage.setItem(this.key, JSON.stringify([id, ...this.get().filter((x) => x !== id)].slice(0, 8))); },
  clear() { localStorage.removeItem(this.key); }
};

/* =========================================================
   Podpowiedzi w polu wyszukiwania (wzorzec combobox z ARIA 1.2):
   serwisy, miasta, naprawy, ulice i marki; strzałki, Enter, Escape
   ========================================================= */
const Suggest = {
  items: null,
  /* wszystko, czego da się szukać — budowane raz, z danych serwisów */
  all() {
    if (this.items) return this.items;
    const count = (n) => `${n} ${plural(n, "serwis", "serwisy", "serwisów")}`;
    /* „RockShox / SRAM” to dwie marki */
    const brandsOf = (s) => [...s.authorized, ...s.dealer, ...(s.suspension?.brands || [])].flatMap((b) => b.split(" / "));
    const cities = [...new Set(SHOPS.map((s) => s.city))];
    const brands = [...new Set(SHOPS.flatMap(brandsOf))];
    const streets = [...new Map(SHOPS.map((s) => [s.address.replace(/\s+\d.*$/, ""), s.city])).entries()];
    this.items = [
      ...SHOPS.map((s) => ({ kind: "Serwis", label: s.name, sub: `${s.address}, ${s.city}`, shop: s.id })),
      ...cities.map((c) => ({ kind: "Miasto", label: c, sub: count(SHOPS.filter((s) => s.city === c).length), city: c })),
      ...Object.entries(SERVICES).map(([k, v]) => ({ kind: "Naprawa", label: v, service: k,
        sub: `od ${formatPrice(Math.min(...SHOPS.filter((s) => s.prices[k] != null).map((s) => s.prices[k])))}` })),
      ...streets.map(([street, city]) => ({ kind: "Ulica", label: street, sub: city, q: street })),
      ...brands.map((b) => ({ kind: "Marka", label: b, sub: count(SHOPS.filter((s) => brandsOf(s).includes(b)).length), q: b }))
    ].map((it) => ({ ...it, norm: normalizeText(it.label) }));
    return this.items;
  },
  /* najpierw początek nazwy, potem początek słowa, potem dowolne miejsce */
  find(query) {
    const q = normalizeText(query.trim());
    if (!q) return [];
    const score = (n) => (n.startsWith(q) ? 0 : n.split(/[\s./-]+/).some((w) => w.startsWith(q)) ? 1 : n.includes(q) ? 2 : 3);
    return this.all().map((it) => ({ it, s: score(it.norm) })).filter((x) => x.s < 3)
      .sort((a, b) => a.s - b.s).slice(0, 8).map((x) => x.it);
  },
  /* z podstron: karta serwisu albo strona główna z filtrem */
  href(it) {
    if (it.shop) return `serwis.html?id=${it.shop}`;
    if (it.city) return `index.html?miasto=${encodeURIComponent(it.city)}#wyniki`;
    if (it.service) return `index.html?usluga=${it.service}#wyniki`;
    return `index.html?q=${encodeURIComponent(it.q)}#wyniki`;
  },
  attach(input, onPick) {
    const id = `${input.id}-podpowiedzi`;
    const list = document.createElement("ul");
    Object.assign(list, { id, className: "suggest", hidden: true });
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", "Podpowiedzi");
    input.closest("form").append(list);
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-expanded", "false");
    input.setAttribute("aria-controls", id);
    let found = [];
    let active = -1;

    const close = () => {
      list.hidden = true;
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
      active = -1;
    };
    const mark = (i) => {
      active = i;
      [...list.children].forEach((li, n) => li.setAttribute("aria-selected", String(n === i)));
      if (i < 0) return input.removeAttribute("aria-activedescendant");
      input.setAttribute("aria-activedescendant", `${id}-${i}`);
      list.children[i].scrollIntoView({ block: "nearest" });
    };
    const open = () => {
      found = this.find(input.value);
      if (!found.length) return close();
      list.innerHTML = found.map((it, i) => `<li role="option" id="${id}-${i}" aria-selected="false">
        <span class="suggest__label">${escapeHtml(it.label)}</span><span class="suggest__sub">${it.kind}: ${escapeHtml(it.sub)}</span></li>`).join("");
      list.hidden = false;
      input.setAttribute("aria-expanded", "true");
      mark(-1);
    };
    const pick = (i) => {
      const it = found[i];
      close();
      if (it) onPick(it);
    };

    input.addEventListener("input", open);
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        if (list.hidden) open();
        if (!found.length) return;
        e.preventDefault();
        /* -1 = żadna podpowiedź (wraca do tekstu w polu) */
        let next = active + (e.key === "ArrowDown" ? 1 : -1);
        if (next >= found.length) next = -1;
        if (next < -1) next = found.length - 1;
        mark(next);
      } else if (e.key === "Enter" && !list.hidden && active >= 0) {
        e.preventDefault();
        pick(active);
      } else if (e.key === "Escape" && !list.hidden) {
        e.preventDefault(); /* Escape zamyka listę, a nie czyści pola */
        close();
      } else if (e.key === "Tab") {
        close();
      }
    });
    /* mousedown zamiast click: pole nie traci fokusu, zanim wybór się zapisze */
    list.addEventListener("mousedown", (e) => {
      const li = e.target.closest("[role=option]");
      if (!li) return;
      e.preventDefault();
      pick([...list.children].indexOf(li));
    });
    input.addEventListener("blur", () => setTimeout(close, 120));
  }
};

/* =========================================================
   Plik kalendarza (.ics, RFC 5545): wizyta albo przypomnienie o serwisie.
   Powstaje w przeglądarce i od razu się pobiera — nic nie trafia na serwer.
   ========================================================= */
const Calendar = {
  /* strefa czasowa godzin otwarcia serwisów */
  zone: [
    "BEGIN:VTIMEZONE", "TZID:Europe/Warsaw",
    "BEGIN:DAYLIGHT", "TZOFFSETFROM:+0100", "TZOFFSETTO:+0200", "TZNAME:CEST", "DTSTART:19700329T020000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU", "END:DAYLIGHT",
    "BEGIN:STANDARD", "TZOFFSETFROM:+0200", "TZOFFSETTO:+0100", "TZNAME:CET", "DTSTART:19701025T030000", "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU", "END:STANDARD",
    "END:VTIMEZONE"
  ],
  /* znaki specjalne w treści: \ ; , i nowe linie */
  text: (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"),
  /* linie dłuższe niż 75 bajtów łamane na kontynuacje zaczynające się spacją */
  fold(line) {
    const enc = new TextEncoder();
    const parts = [];
    let cur = "", bytes = 0;
    for (const ch of line) {
      const b = enc.encode(ch).length;
      if (bytes + b > (parts.length ? 74 : 75)) { parts.push(cur); cur = ""; bytes = 0; }
      cur += ch;
      bytes += b;
    }
    parts.push(cur);
    return parts.join("\r\n ");
  },
  stamp: () => new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""),
  date: (d) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`,
  /* „2026-12-11” + „9:00” -> 20261211T090000 (czas lokalny serwisu) */
  local: (iso, time) => `${iso.replace(/-/g, "")}T${time.padStart(5, "0").replace(":", "")}00`,

  build(events) {
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Szprycha//Serwisy rowerowe//PL", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
      ...this.zone, ...events.flat(), "END:VCALENDAR"].map((l) => this.fold(l)).join("\r\n") + "\r\n";
  },
  download(name, events) {
    const url = URL.createObjectURL(new Blob([this.build(events)], { type: "text/calendar;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },

  /* wizyta: godzina w serwisie, adres, telefon, link do karty i przypomnienie godzinę wcześniej */
  visit(v) {
    const shop = SHOPS.find((s) => s.id === v.shop);
    if (!shop) return;
    const page = new URL(`serwis.html?id=${shop.id}`, location.href).href;
    const end = `${Number(v.time.split(":")[0]) + 1}:00`;
    this.download(`szprycha-wizyta-${v.date}.ics`, [[
      "BEGIN:VEVENT",
      `UID:wizyta-${v.id}@szprycha`,
      `DTSTAMP:${this.stamp()}`,
      `DTSTART;TZID=Europe/Warsaw:${this.local(v.date, v.time)}`,
      `DTEND;TZID=Europe/Warsaw:${this.local(v.date, end)}`,
      `SUMMARY:${this.text(`Serwis roweru: ${shop.name}`)}`,
      `LOCATION:${this.text(`${shop.name}, ${shop.address}, ${shop.city}`)}`,
      `GEO:${shop.lat};${shop.lng}`,
      `DESCRIPTION:${this.text(`${v.service}, ${formatPrice(v.price)}\nTelefon: ${shop.phone}\n${page}`)}`,
      `URL:${page}`,
      "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${this.text(`Za godzinę wizyta w ${shop.name}`)}`, "TRIGGER:-PT1H", "END:VALARM",
      "END:VEVENT"
    ]]);
  },

  /* przypomnienie: wydarzenie na cały dzień z powiadomieniem o 9:00 */
  reminder({ date, title, description, url, name }) {
    const next = new Date(date);
    next.setDate(next.getDate() + 1);
    this.download(name, [[
      "BEGIN:VEVENT",
      `UID:przypomnienie-${Date.now()}@szprycha`,
      `DTSTAMP:${this.stamp()}`,
      `DTSTART;VALUE=DATE:${this.date(date)}`,
      `DTEND;VALUE=DATE:${this.date(next)}`,
      `SUMMARY:${this.text(title)}`,
      `DESCRIPTION:${this.text(description)}`,
      ...(url ? [`URL:${url}`] : []),
      "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${this.text(title)}`, "TRIGGER:PT9H", "END:VALARM",
      "END:VEVENT"
    ]]);
  }
};

/* =========================================================
   Porównanie serwisów w oknie (Bootstrap modal)
   ========================================================= */
const Compare = {
  table(shops) {
    const cells = (fn) => shops.map((s) => `<td>${fn(s)}</td>`).join("");
    const none = `<span class="text-subtle">brak</span>`;
    const lowest = (price, min, n) => n > 1 && price === min
      ? `<strong>${formatPrice(price)}</strong> <span class="badge-tab badge-tab--lowest">Najtaniej</span>`
      : formatPrice(price);
    const ready = (days) => `<span class="compare-note">${readyHtml(days)}</span>`;
    const priceRow = ([key, label]) => {
      const offered = shops.filter((s) => s.prices[key] != null);
      const min = Math.min(...offered.map((s) => s.prices[key]));
      return `<tr><th scope="row">${label}</th>${cells((s) => s.prices[key] == null
        ? `<span class="text-subtle">nie wykonuje</span>`
        : lowest(s.prices[key], min, offered.length) + ready(s.turnaround[key]))}</tr>`;
    };
    /* kosztorys ze strony głównej: suma za wszystkie wybrane naprawy */
    const quote = Quote.get();
    const quoteRow = () => {
      const full = shops.filter((s) => Quote.covers(s, quote));
      const min = Math.min(...full.map((s) => Quote.total(s, quote)));
      return `<tr class="compare-quote"><th scope="row">Twój kosztorys<span>${quote.map((k) => SERVICE_SHORT[k]).join(" + ")}</span></th>${cells((s) => Quote.covers(s, quote)
        ? lowest(Quote.total(s, quote), min, full.length) + ready(readyDays(s, quote))
        : `<span class="text-subtle">nie wykonuje wszystkich</span>`)}</tr>`;
    };
    return `<table class="price-table compare-table">
      <caption class="visually-hidden">Porównanie serwisów: ocena, termin, godziny, ceny i czas napraw, udogodnienia</caption>
      <thead><tr><td></td>${shops.map((s) => `<th scope="col"><a href="serwis.html?id=${s.id}">${s.name}</a><span>${s.address}, ${s.city}</span></th>`).join("")}</tr></thead>
      <tbody>
        <tr><th scope="row">Ocena</th>${cells((s) => ratingHtml(s))}</tr>
        <tr><th scope="row">Najbliższy termin</th>${cells((s) => slotText(s))}</tr>
        <tr><th scope="row">Teraz</th>${cells((s) => { const st = openStatus(s); return `<span class="${st.open ? "is-open" : ""}">${st.text}</span>`; })}</tr>
        ${quote.length > 1 ? quoteRow() : ""}
        ${Object.entries(SERVICES).map(priceRow).join("")}
        <tr><th scope="row">Udogodnienia</th>${cells((s) => amenitiesOf(s).map((a) => a.label).join(", ") || none)}</tr>
        <tr><th scope="row">Autoryzowany serwis</th>${cells((s) => s.authorized.join(", ") || none)}</tr>
        <tr><th scope="row">Dealer rowerów</th>${cells((s) => s.dealer.join(", ") || none)}</tr>
      </tbody>
    </table>`;
  },

  open(shops, title, returnFocus) {
    const modal = document.getElementById("compare-modal");
    document.getElementById("compare-title").textContent = title;
    document.getElementById("compare-body").innerHTML = this.table(shops);
    this.returnFocus = returnFocus;
    bootstrap.Modal.getOrCreateInstance(modal).show();
  }
};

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
          <h2 class="offcanvas-title" id="saved-title" tabindex="-1">Zapisane serwisy</h2>
          <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Zamknij"></button>
        </div>
        <div class="offcanvas-body">
          <ul class="saved-list" id="saved-list"></ul>
          <button type="button" class="btn btn-primary-ink saved-compare" id="saved-compare" hidden></button>
          <p class="saved-hint" id="saved-hint" hidden>Zapisz jeszcze jeden serwis, żeby porównać ceny i terminy.</p>
          <div class="visits" id="visits" hidden>
            <h3 class="visits__title" id="visits-title" tabindex="-1">Twoje wizyty</h3>
            <ul class="saved-list" id="visits-list"></ul>
          </div>
          <div class="visits" id="past-visits" hidden>
            <h3 class="visits__title" id="past-title">Minione wizyty</h3>
            <ul class="saved-list" id="past-list"></ul>
          </div>
          <div class="visits bike-box">
            <h3 class="visits__title" id="bike-box-title" tabindex="-1">Mój rower</h3>
            <div id="bike-box"></div>
          </div>
          <p class="visually-hidden" id="saved-status" role="status"></p>
        </div>
      </div>
      <div class="modal fade" id="compare-modal" role="dialog" tabindex="-1" aria-labelledby="compare-title" aria-hidden="true">
        <div class="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable modal-fullscreen-md-down">
          <div class="modal-content">
            <div class="modal-header">
              <h2 class="modal-title" id="compare-title">Porównanie serwisów</h2>
              <button type="button" class="icon-btn icon-btn--small" data-bs-dismiss="modal" aria-label="Zamknij">${ICONS.close}</button>
            </div>
            <div class="modal-body"><div class="table-shell" id="compare-body"></div></div>
          </div>
        </div>
      </div>
      ${Bike.modalHtml()}`);
    Bike.initForm();

    /* wyszukiwarka w nagłówku podstron: podpowiedzi prowadzą do karty serwisu albo listy z filtrem */
    const headerQ = document.getElementById("header-q");
    if (headerQ) Suggest.attach(headerQ, (it) => { location.href = Suggest.href(it); });

    /* „/” przenosi do wyszukiwarki; nie działa podczas pisania w polach ani przy otwartym oknie */
    document.querySelectorAll("#f-q, #header-q").forEach((el) => el.setAttribute("aria-keyshortcuts", "/"));
    document.addEventListener("keydown", (e) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
      if (document.querySelector(".modal.show, .offcanvas.show")) return;
      const visible = (el) => el && el.getClientRects().length > 0;
      const field = [document.getElementById("f-q"), headerQ].find(visible);
      if (field) {
        e.preventDefault();
        field.focus();
        field.select();
        return;
      }
      /* menu zwinięte pod hamburgera: rozwiń je i przejdź do pola wyszukiwania */
      const menu = document.getElementById("menu");
      if (headerQ && visible(document.querySelector(".navbar-toggler"))) {
        e.preventDefault();
        menu.addEventListener("shown.bs.collapse", () => headerQ.focus(), { once: true });
        bootstrap.Collapse.getOrCreateInstance(menu).show();
      }
    });

    const panel = document.getElementById("saved-panel");
    const status = document.getElementById("saved-status");

    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-save]");
      if (btn) {
        e.preventDefault();
        this.toggle(btn.dataset.save);
        return;
      }
      const bikeOpen = e.target.closest("[data-bike-open]");
      if (bikeOpen) {
        Bike.open(bikeOpen);
        return;
      }
      const remind = e.target.closest("[data-bike-remind]");
      if (remind && panel.contains(remind)) {
        if (Bike.remind(remind.dataset.bikeRemind)) status.textContent = "Plik przypomnienia pobrany. Otwórz go, żeby dodać do kalendarza.";
        return;
      }
      const ics = e.target.closest("[data-ics-visit]");
      if (ics) {
        const visit = Visits.all().find((v) => v.id === ics.dataset.icsVisit);
        if (!visit) return;
        Calendar.visit(visit);
        /* w panelu komunikat czyta czytnik ekranu; w powiadomieniu po rezerwacji zmienia się sam przycisk */
        if (panel.contains(ics)) status.textContent = "Plik kalendarza pobrany. Otwórz go, żeby dodać wizytę do kalendarza.";
        else ics.textContent = "Pobrano plik kalendarza";
        return;
      }
      const cancel = e.target.closest("[data-cancel-visit]");
      if (cancel) {
        Visits.cancel(cancel.dataset.cancelVisit);
        status.textContent = "Wizyta odwołana.";
        /* fokus nie ginie razem z usuniętym przyciskiem */
        document.getElementById(Visits.upcoming().length ? "visits-title" : "saved-title").focus();
      }
    });

    /* porównanie zapisanych: panel zamyka się, zanim otworzy się okno (Bootstrap nie łączy dwóch pułapek fokusu) */
    document.getElementById("saved-compare").addEventListener("click", () => {
      panel.addEventListener("hidden.bs.offcanvas", () => {
        const shops = SHOPS.filter((s) => this.get().includes(s.id));
        Compare.open(shops, "Porównanie zapisanych serwisów", document.querySelector(".saved-dock"));
      }, { once: true });
      bootstrap.Offcanvas.getOrCreateInstance(panel).hide();
    });
    document.getElementById("compare-modal").addEventListener("hidden.bs.modal", () => Compare.returnFocus?.focus());
    /* otwarty panel nie chowa się pod powiadomieniem (toast ma wyższy z-index) */
    panel.addEventListener("show.bs.offcanvas", () =>
      document.querySelectorAll(".toast.show").forEach((t) => bootstrap.Toast.getInstance(t)?.hide())
    );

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
      : `<li class="saved-empty">Kliknij serduszko przy serwisie, żeby mieć go pod ręką na każdej stronie i porównać z innymi.</li>`;

    const compare = document.getElementById("saved-compare");
    compare.hidden = shops.length < 2;
    compare.textContent = `Porównaj ${shops.length} ${plural(shops.length, "serwis", "serwisy", "serwisów")}`;
    document.getElementById("saved-hint").hidden = shops.length !== 1;

    const visits = Visits.upcoming().filter((v) => SHOPS.some((s) => s.id === v.shop));
    document.getElementById("visits").hidden = !visits.length;
    document.getElementById("visits-list").innerHTML = visits.map((v) => {
      const shop = SHOPS.find((s) => s.id === v.shop);
      const d = new Date(`${v.date}T12:00`);
      const what = `wizyta w ${shop.name}, ${longDate(v.date)}, ${v.time}`;
      return `<li class="saved-item saved-item--visit">
        <span class="visit-date" aria-hidden="true"><strong>${d.getDate()}</strong>${d.toLocaleDateString("pl-PL", { month: "short" })}</span>
        <span class="saved-item__text"><a href="serwis.html?id=${shop.id}">${shop.name}</a>
          <span class="saved-item__line">${longDate(v.date)}, ${v.time}</span>
          <span class="saved-item__line text-subtle">${v.service}, ${formatPrice(v.price)}</span>
          <span class="saved-item__actions">
            <button type="button" class="link-btn" data-ics-visit="${v.id}">${ICONS.niedziela}Do kalendarza<span class="visually-hidden">: ${what}</span></button>
            <button type="button" class="btn btn-secondary-ink btn-sm" data-cancel-visit="${v.id}">Odwołaj<span class="visually-hidden">: ${what}</span></button>
          </span></span>
      </li>`;
    }).join("");

    /* minione wizyty z ostatnich 60 dni: „Oceń wizytę” albo Twoja ocena */
    const past = Visits.past().filter((v) => SHOPS.some((s) => s.id === v.shop) && Date.now() - visitTime(v) < 60 * 864e5).slice(0, 3);
    document.getElementById("past-visits").hidden = !past.length;
    document.getElementById("past-list").innerHTML = past.map((v) => {
      const shop = SHOPS.find((s) => s.id === v.shop);
      const review = Reviews.get(shop.id);
      const d = new Date(`${v.date}T12:00`);
      const href = `serwis.html?id=${shop.id}&amp;ocen=${v.id}#opinie`;
      return `<li class="saved-item saved-item--visit">
        <span class="visit-date visit-date--past" aria-hidden="true"><strong>${d.getDate()}</strong>${d.toLocaleDateString("pl-PL", { month: "short" })}</span>
        <span class="saved-item__text"><a href="serwis.html?id=${shop.id}">${shop.name}</a>
          <span class="saved-item__line">${longDate(v.date)}</span>
          <span class="saved-item__line text-subtle">${v.service}</span>
          <span class="saved-item__actions">${review
            ? `<span>Twoja ocena: ${review.stars} na 5</span><a class="link-btn" href="${href}">Zmień opinię<span class="visually-hidden"> o ${shop.name}</span></a>`
            : `<a class="btn btn-primary-ink btn-sm" href="${href}">Oceń wizytę<span class="visually-hidden"> w ${shop.name}, ${longDate(v.date)}</span></a>`}</span></span>
      </li>`;
    }).join("");

    /* Mój rower: opis, następny serwis amortyzacji z przypomnieniem, pasujące serwisy */
    const bike = Bike.get();
    const next = Bike.next(bike);
    const fullDate = (d) => d.toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" });
    const nextLine = (h) => next[h] < new Date()
      ? `<li><span class="is-due">Serwis ${h} h: zaległy od ${fullDate(next[h])}</span></li>`
      : `<li><span>Serwis ${h} h: ok. ${fullDate(next[h])}</span><button type="button" class="link-btn" data-bike-remind="${h}">${ICONS.niedziela}Do kalendarza<span class="visually-hidden">: serwis ${h} h amortyzacji</span></button></li>`;
    document.getElementById("bike-box").innerHTML = bike
      ? `<p class="bike-box__name">${escapeHtml(Bike.label(bike))}</p>
        ${next ? `<ul class="bike-box__next">${nextLine(50)}${nextLine(200)}</ul>`
          : bike.fork ? `<p class="saved-hint mt-2">Dodaj datę ostatniego serwisu amortyzacji, a policzymy, kiedy wypada następny.</p>` : ""}
        <div class="saved-item__actions">
          <a class="btn btn-primary-ink btn-sm" href="index.html?rower=1#wyniki">Pasujące serwisy</a>
          ${bike.fork ? `<a class="btn btn-secondary-ink btn-sm" href="amortyzacja.html?marka=${encodeURIComponent(bike.fork)}#porownanie">Serwis amortyzacji ${bike.fork}</a>` : ""}
          <button type="button" class="link-btn" data-bike-open>Zmień<span class="visually-hidden"> dane roweru</span></button>
        </div>`
      : `<p class="saved-hint mt-0">Dodaj swój rower, a oznaczymy serwisy, które go znają, i przypomnimy o serwisie amortyzacji.</p>
        <button type="button" class="btn btn-secondary-ink btn-sm mt-3" data-bike-open>Dodaj rower</button>`;
  }
};

document.addEventListener("DOMContentLoaded", () => Saved.init());
