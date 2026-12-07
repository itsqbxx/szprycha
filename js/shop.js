/* Karta serwisu: dane z ?id=..., cennik jako lista ofert, godziny, opinie, rezerwacja */
(function () {
  const $ = (sel) => document.querySelector(sel);
  const id = new URLSearchParams(location.search).get("id");
  const shop = SHOPS.find((s) => s.id === id);

  /* nieznany lub brakujący identyfikator: komunikat zamiast cudzej karty */
  if (!shop) {
    document.title = "Nie znaleziono serwisu — Szprycha";
    const top = [...SHOPS].sort((a, b) => b.rating - a.rating).slice(0, 6);
    $("#tresc").innerHTML = `
      <div class="container-wide not-found">
        <nav aria-label="Okruszki" class="crumbs">
          <ol><li><a href="index.html">Strona główna</a></li><li aria-current="page">Nie znaleziono serwisu</li></ol>
        </nav>
        <h1 class="product-title">Nie znaleźliśmy tego serwisu</h1>
        <p>Link jest niepełny albo serwis zniknął z bazy. Wróć do listy i wybierz serwis w swoim mieście.</p>
        <a class="btn btn-primary-ink" href="index.html#wyniki">Przejdź do listy serwisów</a>
        <section class="carousel-section" aria-labelledby="nf-title">
          <div class="section-intro"><div>
            <p class="section-intro__line">Według ocen rowerzystów</p>
            <h2 id="nf-title">Najlepiej oceniane serwisy</h2>
          </div></div>
          <ul class="card-carousel">${top.map((s) => productCard(s)).join("")}</ul>
        </section>
      </div>`;
    return;
  }

  const type = BIKE_TYPES[shop.type];

  document.title = `${shop.name}, ${shop.city} — Szprycha`;
  $("#shop-name").textContent = shop.name;
  $("#bc-name").textContent = shop.name;
  $("#bc-city").textContent = shop.city;
  $("#bc-city").href = `index.html?miasto=${encodeURIComponent(shop.city)}#wyniki`;

  $("#shop-img").src = type.img;
  $("#shop-img").alt = `Ilustracja: ${type.label} — specjalizacja serwisu`;
  $("#shop-today").classList.toggle("d-none", slotOffset(shop) !== 0);
  $("#shop-actions").innerHTML = Saved.button(shop) +
    `<button type="button" class="icon-btn" id="shop-share" aria-label="Udostępnij: ${shop.name}">${ICONS.share}</button>`;

  const cityShops = SHOPS.filter((s) => s.city === shop.city).sort((a, b) => b.rating - a.rating);
  const rank = cityShops.indexOf(shop) + 1;
  $("#shop-rating").innerHTML = `${ratingHtml(shop, false)} <span class="text-subtle">${shop.reviews} ${reviewsWord(shop.reviews)}. Miejsce ${rank} z ${cityShops.length} w mieście ${shop.city}</span>`;

  const prices = Object.values(shop.prices);
  $("#shop-range").textContent = `Ceny napraw od ${formatPrice(Math.min(...prices))} do ${formatPrice(Math.max(...prices))}`;
  $("#shop-about").textContent = shop.about;
  $("#shop-address").textContent = `${shop.address}, ${shop.city}`;
  $("#shop-phone").textContent = shop.phone;
  const tel = `tel:${shop.phone.replace(/\s/g, "")}`;
  $("#shop-phone").href = tel;
  $("#shop-call").href = tel;
  $("#shop-slot").textContent = slotText(shop);
  const status = openStatus(shop);
  $("#shop-open").textContent = status.text;
  $("#shop-open").classList.toggle("is-open", status.open);
  $("#shop-count").textContent = SHOPS.length;

  /* cennik: wiersze z porównaniem do średniej */
  $("#shop-prices").innerHTML = Object.entries(shop.prices).map(([key, price]) => {
    const all = SHOPS.map((s) => s.prices[key]).filter((v) => v != null);
    const avg = all.reduce((a, b) => a + b, 0) / all.length;
    const diff = Math.round(((price - avg) / avg) * 100);
    const lowest = price === Math.min(...all);
    let note = "w okolicach średniej";
    if (diff <= -8) note = `${Math.abs(diff)}% taniej niż średnio`;
    if (diff >= 8) note = `${diff}% drożej niż średnio`;
    return `<li class="offer-row offer-row--price ${lowest ? "has-badges" : ""}">
      ${lowest ? `<div class="offer-row__badges"><span class="badge-tab badge-tab--lowest">Najniższa cena w bazie</span></div>` : ""}
      <span class="offer-row__icon">${ICONS[key]}</span>
      <div class="offer-row__shop"><h3>${SERVICES[key]}</h3></div>
      <div class="offer-row__meta">
        <p class="offer-row__sub">Średnio ${formatPrice(Math.round(avg))} w ${all.length} serwisach</p>
        <p class="offer-row__ready">${readyHtml(shop.turnaround[key])}</p>
      </div>
      <div class="offer-row__when">${diff >= 8 ? `<span class="ribbon ribbon--pricier">${note}</span>` : `<span>${note}</span>`}</div>
      <div class="offer-row__price">
        <strong>${formatPrice(price)}</strong>
      </div>
      <button type="button" class="btn btn-secondary-ink btn-sm offer-row__book" data-service="${key}">Zarezerwuj<span class="visually-hidden">: ${SERVICES[key]}</span></button>
    </li>`;
  }).join("");

  /* autoryzacje producentów i dealerstwo marek rowerów */
  const authHtml = [];
  if (shop.authorized.length) authHtml.push(`<div><span class="shop-auth__label">Autoryzowany serwis</span>${shop.authorized.map((a) => `<span class="badge-auth">${a}</span>`).join("")}</div>`);
  if (shop.dealer.length) authHtml.push(`<div><span class="shop-auth__label">Autoryzowany dealer rowerów</span>${shop.dealer.map((d) => `<span class="badge-dealer">${d}</span>`).join("")}</div>`);
  $("#shop-auth").innerHTML = authHtml.join("");
  $("#shop-auth").hidden = !authHtml.length;

  /* udogodnienia: rower zastępczy, dowóz, części, niedziela… */
  $("#shop-amenities").innerHTML = amenitiesOf(shop).map((a) => `<li>${ICONS[a.key]}${a.label}</li>`).join("");

  /* zakładka „Amortyzacja” — tylko dla serwisów zawieszeń */
  if (shop.suspension) {
    const sp = shop.suspension;
    $("#tab-amort-item").classList.remove("d-none");
    $("#amort-meta").innerHTML =
      `<span class="filter-chip filter-chip--static">Marki: ${sp.brands.join(", ")}</span>
       <span class="filter-chip filter-chip--static">Gotowe w ${workDays(sp.days)}</span>`;
    $("#amort-list").innerHTML = Object.entries(SUSPENSION_SERVICES).filter(([k]) => sp.prices[k] != null).map(([key, v]) => {
      const all = SHOPS.filter((s) => s.suspension?.prices[key] != null).map((s) => s.suspension.prices[key]);
      const lowest = sp.prices[key] === Math.min(...all) && all.length > 1;
      return `<li class="offer-row offer-row--price offer-row--susp ${lowest ? "has-badges" : ""}">
        ${lowest ? `<div class="offer-row__badges"><span class="badge-tab badge-tab--lowest">Najniższa cena w bazie</span></div>` : ""}
        <span class="offer-row__icon">${ICONS.amortyzator}</span>
        <div class="offer-row__shop"><h3>${v.label}</h3></div>
        <div class="offer-row__meta"><p class="offer-row__sub offer-row__sub--wrap">${v.desc}</p></div>
        <div class="offer-row__when"><span>${all.length > 1 ? `Średnio ${formatPrice(Math.round(all.reduce((a, b) => a + b, 0) / all.length))} w ${all.length} serwisach` : "Jedyny serwis w bazie z tą usługą"}</span></div>
        <div class="offer-row__price"><strong>${formatPrice(sp.prices[key])}</strong></div>
        <button type="button" class="btn btn-secondary-ink btn-sm offer-row__book" data-service="susp-${key}">Zarezerwuj<span class="visually-hidden">: ${v.label}</span></button>
      </li>`;
    }).join("");
    if (location.hash === "#amortyzacja") bootstrap.Tab.getOrCreateInstance($("#tab-amort")).show();
  }

  /* godziny — dziś wyróżnione */
  const today = new Date().getDay();
  $("#shop-hours").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) =>
    `<tr class="${d === today ? "is-today" : ""}"><th scope="row">${DAYS[d]}${d === today ? " (dziś)" : ""}</th><td>${hoursText(shop.hours[d])}</td></tr>`
  ).join("");

  /* rozkład ocen: liczba opinii przy każdej liczbie gwiazdek, pasek = udział w całości */
  const counts = STAR_COUNTS[shop.id];
  const most = Math.max(...counts);
  $("#rating-summary").innerHTML = `
    <p class="rating-summary__score">${shop.rating.toFixed(1).replace(".", ",")}<span class="visually-hidden"> na 5</span></p>
    <p class="rating-summary__meta">${starsHtml(shop.rating)}<span>${shop.reviews} ${reviewsWord(shop.reviews)}</span></p>
    <ul class="rating-bars" aria-label="Rozkład ocen">
      ${counts.map((n, i) => {
        const stars = 5 - i;
        return `<li>
          <span class="rating-bars__label" aria-hidden="true">${stars} ★</span>
          <span class="rating-bars__track" aria-hidden="true"><span style="--w:${(n / shop.reviews) * 100}%"></span></span>
          <span class="rating-bars__value" aria-hidden="true">${n}</span>
          <span class="visually-hidden">${stars} ${plural(stars, "gwiazdka", "gwiazdki", "gwiazdek")}: ${n} ${reviewsWord(n)}</span>
        </li>`;
      }).join("")}
    </ul>
    <p class="rating-summary__note">Oceniać mogą tylko osoby, które odebrały rower po wizycie zarezerwowanej przez Szprychę.</p>`;

  /* opinie: trzy najnowsze */
  $("#shop-reviews").innerHTML = REVIEWS[shop.id].map((r) => `
    <article class="review">
      <header>
        <h3>${r.author}</h3>
        <p class="review__meta">${starsHtml(r.rating)}<span class="visually-hidden">Ocena ${r.rating} na 5.</span>
        <time datetime="${r.date}">${new Date(r.date).toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" })}</time></p>
      </header>
      <blockquote><p>${r.text}</p></blockquote>
    </article>`).join("");

  /* mini mapa — inicjowana przy pierwszym otwarciu zakładki (ukryty kontener ma rozmiar 0) */
  let miniMap = null;
  document.getElementById("tab-godziny").addEventListener("shown.bs.tab", () => {
    if (miniMap || !window.L) return miniMap?.invalidateSize();
    miniMap = L.map("mini-map", { scrollWheelZoom: false }).setView([shop.lat, shop.lng], 15);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(miniMap);
    L.marker([shop.lat, shop.lng], { icon: shopIcon(L), title: shop.name }).addTo(miniMap);
  });

  /* ---- adres kanoniczny, opis i dane strukturalne (schema.org) dla tego serwisu ---- */
  const pageUrl = new URL(`serwis.html?id=${shop.id}`, location.href).href;
  const description = `${shop.name}, ${shop.address}, ${shop.city}: przegląd od ${formatPrice(shop.prices.przeglad)}, ocena ${shop.rating.toFixed(1).replace(".", ",")} z ${shop.reviews} ${reviewsWord(shop.reviews)}. Cennik, godziny otwarcia i wolne terminy.`;
  const head = (html) => document.head.insertAdjacentHTML("beforeend", html);
  const setMeta = (selector, value) => document.head.querySelector(selector)?.setAttribute("content", value);
  head(`<link rel="canonical" href="${pageUrl}"><meta property="og:url" content="${pageUrl}">`);
  setMeta('meta[name="description"]', description);
  setMeta('meta[property="og:title"]', document.title);
  setMeta('meta[property="og:description"]', description);

  const schemaDays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const hour = (h) => `${String(h).padStart(2, "0")}:00`;
  const ld = document.createElement("script");
  ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BikeStore",
        "name": shop.name,
        "description": shop.about,
        "url": pageUrl,
        "image": new URL(type.img, location.href).href,
        "telephone": shop.phone.split(" ").join(""),
        "address": { "@type": "PostalAddress", "streetAddress": shop.address, "addressLocality": shop.city, "addressCountry": "PL" },
        "geo": { "@type": "GeoCoordinates", "latitude": shop.lat, "longitude": shop.lng },
        "priceRange": `${Math.min(...prices)}–${Math.max(...prices)} zł`,
        "openingHoursSpecification": shop.hours.map((range, day) => range && {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": `https://schema.org/${schemaDays[day]}`,
          "opens": hour(range[0]),
          "closes": hour(range[1])
        }).filter(Boolean),
        "amenityFeature": amenitiesOf(shop).map((a) => ({ "@type": "LocationFeatureSpecification", "name": a.label, "value": true })),
        "aggregateRating": { "@type": "AggregateRating", "ratingValue": shop.rating, "reviewCount": shop.reviews, "bestRating": 5, "worstRating": 1 },
        "review": REVIEWS[shop.id].map((r) => ({
          "@type": "Review",
          "author": { "@type": "Person", "name": r.author },
          "datePublished": r.date,
          "reviewBody": r.text,
          "reviewRating": { "@type": "Rating", "ratingValue": r.rating, "bestRating": 5, "worstRating": 1 }
        })),
        "makesOffer": Object.entries(shop.prices).map(([k, price]) => ({
          "@type": "Offer",
          "itemOffered": { "@type": "Service", "name": SERVICES[k] },
          "price": price,
          "priceCurrency": "PLN"
        }))
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Strona główna", "item": new URL("index.html", location.href).href },
          { "@type": "ListItem", "position": 2, "name": shop.city, "item": new URL(`index.html?miasto=${encodeURIComponent(shop.city)}`, location.href).href },
          { "@type": "ListItem", "position": 3, "name": shop.name, "item": pageUrl }
        ]
      }
    ]
  });
  document.head.append(ld);

  /* ---- inne serwisy w tym samym mieście ---- */
  const others = SHOPS.filter((s) => s.city === shop.city && s.id !== shop.id).sort((a, b) => b.rating - a.rating);
  $("#others-title").textContent = `Inne serwisy ${CITY_IN[shop.city]}`;
  $("#others-list").innerHTML = others.map((s) => productCard(s)).join("");
  $("#others-compare").addEventListener("click", (e) =>
    Compare.open([shop, ...others], `${shop.name} i inne serwisy ${CITY_IN[shop.city]}`, e.currentTarget)
  );

  /* ---- udostępnianie: systemowy arkusz albo kopia linku ---- */
  const shareToast = bootstrap.Toast.getOrCreateInstance($("#share-toast"));
  $("#shop-share").addEventListener("click", async () => {
    if (navigator.share) {
      try { await navigator.share({ title: document.title, url: location.href }); } catch { /* anulowane */ }
      return;
    }
    try {
      await navigator.clipboard.writeText(location.href);
      $("#share-toast-body").textContent = "Link do serwisu skopiowany. Wklej go w wiadomości.";
    } catch {
      $("#share-toast-body").textContent = `Skopiuj adres z paska przeglądarki: ${location.href}`;
    }
    shareToast.show();
  });

  /* ---- rezerwacja ---- */
  const form = $("#booking-form");
  const serviceSel = $("#b-service");
  const modalEl = $("#booking-modal");
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  /* naprawy i — w serwisach zawieszeń — konkretne usługi amortyzacji z ich cenami */
  const group = (label, items) => {
    const g = document.createElement("optgroup");
    g.label = label;
    items.forEach(([value, text, price]) => g.append(new Option(`${text}, ${formatPrice(price)}`, value)));
    serviceSel.append(g);
  };
  group("Naprawy", Object.keys(shop.prices).map((k) => [k, SERVICES[k], shop.prices[k]]));
  if (shop.suspension) {
    group("Serwis amortyzacji", Object.entries(SUSPENSION_SERVICES)
      .filter(([k]) => shop.suspension.prices[k] != null)
      .map(([k, v]) => [`susp-${k}`, v.label, shop.suspension.prices[k]]));
  }
  /* kosztorys ze strony głównej jako jedna pozycja: „Przegląd + napęd + hamulce, 399 zł” */
  const quoteKeys = () => Quote.get().filter((k) => shop.prices[k] != null);
  const quoteGroup = document.createElement("optgroup");
  quoteGroup.label = "Twój kosztorys";
  function fillQuoteOption() {
    const ks = quoteKeys();
    quoteGroup.replaceChildren();
    if (ks.length > 1) {
      quoteGroup.append(new Option(`${capitalize(ks.map((k) => SERVICE_SHORT[k]).join(" + "))}, ${formatPrice(Quote.total(shop, ks))}`, "quote"));
      if (!quoteGroup.isConnected) serviceSel.insertBefore(quoteGroup, serviceSel.querySelector("optgroup"));
    } else {
      if (serviceSel.value === "quote") serviceSel.value = "";
      quoteGroup.remove();
    }
  }

  function chosen() {
    const v = serviceSel.value;
    if (!v) return null;
    if (v === "quote") {
      const ks = quoteKeys();
      return { label: ks.map((k) => SERVICES[k]).join(" + "), price: Quote.total(shop, ks), keys: ks };
    }
    if (v.startsWith("susp-")) {
      const k = v.slice(5);
      return { label: SUSPENSION_SERVICES[k].label, price: shop.suspension.prices[k], keys: [v] };
    }
    return { label: SERVICES[v], price: shop.prices[v], keys: [v] };
  }

  /* przycisk „Zarezerwuj” w wierszu cennika otwiera okno z wybraną naprawą */
  document.querySelector(".tab-content").addEventListener("click", (e) => {
    const b = e.target.closest(".offer-row__book");
    if (!b) return;
    serviceSel.value = b.dataset.service;
    modal.show(b);
  });

  /* ---- termin: kalendarz dwóch tygodni i wolne godziny wybranego dnia ---- */
  const dayCells = $("#b-days");
  const timeCells = $("#b-times");
  const noon = (d) => { const x = new Date(d); x.setHours(12, 0, 0, 0); return x; };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const todayIso = () => iso(new Date());
  const firstFree = iso(slotDate(shop));
  const monday = addDays(noon(new Date()), -((new Date().getDay() + 6) % 7)); /* kalendarz zaczyna się w poniedziałek */
  const lastDay = iso(addDays(noon(new Date()), 60)); /* rezerwacje do 60 dni naprzód */
  const checked = (name) => form.querySelector(`input[name="${name}"]:checked`)?.value || "";
  let page = 0;
  let pickedDay = firstFree;

  /* zajętość godzin: pseudolosowa, ale zawsze taka sama dla serwisu i dnia (skrót FNV-1a) */
  const hash = (text) => {
    let h = 2166136261;
    for (const c of text) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  const busy = 25 + Math.round((shop.rating - 3.9) * 30); /* lepiej oceniane serwisy mają mniej wolnych godzin */

  /* godziny dnia: wolne, zajęte i Twoje wizyty; dziś tylko późniejsze niż za godzinę */
  function slotsFor(day) {
    const range = shop.hours[new Date(`${day}T12:00`).getDay()];
    if (!range) return null;
    const from = day === todayIso() ? Math.max(range[0], new Date().getHours() + 1) : range[0];
    const mine = Visits.upcoming().filter((v) => v.shop === shop.id && v.date === day).map((v) => v.time);
    const slots = [];
    for (let h = from; h < range[1]; h++) {
      const t = `${h}:00`;
      const state = mine.includes(t) ? "mine" : day < firstFree || hash(`${shop.id}|${day}|${h}`) % 100 < busy ? "taken" : "free";
      slots.push({ t, state });
    }
    /* od najbliższego wolnego dnia zostaje choć jedna wolna godzina — zgodnie z „Najbliższy termin” */
    if (day >= firstFree && !slots.some((x) => x.state === "free")) {
      const lastTaken = [...slots].reverse().find((x) => x.state === "taken");
      if (lastTaken) lastTaken.state = "free";
    }
    return slots;
  }

  function dayInfo(day) {
    if (day < todayIso()) return { state: "past", text: "termin minął" };
    if (day > lastDay) return { state: "far", text: "poza zakresem rezerwacji" };
    const slots = slotsFor(day);
    if (!slots) return { state: "closed", text: "serwis nieczynny" };
    const free = slots.filter((x) => x.state === "free").length;
    return free
      ? { state: "free", text: `${free} ${plural(free, "wolna godzina", "wolne godziny", "wolnych godzin")}` }
      : { state: "full", text: "brak wolnych godzin" };
  }

  /* „7–20 grudnia” albo „28 grudnia – 10 stycznia 2027” */
  const dayMonth = (d) => d.toLocaleDateString("pl-PL", { day: "numeric", month: "long" });
  function rangeText(a, b) {
    const year = b.getFullYear() !== new Date().getFullYear() ? ` ${b.getFullYear()}` : "";
    return a.getMonth() === b.getMonth() ? `${a.getDate()}–${dayMonth(b)}${year}` : `${dayMonth(a)} – ${dayMonth(b)}${year}`;
  }

  function renderDays() {
    const start = addDays(monday, page * 14);
    const days = Array.from({ length: 14 }, (_, i) => addDays(start, i));
    $("#b-range").textContent = rangeText(days[0], days[13]);
    $("#b-prev").disabled = page === 0;
    $("#b-next").disabled = iso(days[13]) >= lastDay;
    dayCells.innerHTML = days.map((d) => {
      const day = iso(d);
      const info = dayInfo(day);
      const off = info.state !== "free";
      const today = day === todayIso();
      return `<input type="radio" class="slot-input" name="b-day" id="day-${day}" value="${day}"${off ? " disabled" : ""}${day === pickedDay && !off ? " checked" : ""}>
        <label class="slot-day slot-day--${info.state}${today ? " is-today" : ""}" for="day-${day}"><span aria-hidden="true">${d.getDate()}</span><span class="visually-hidden">${DAYS[d.getDay()]}, ${dayMonth(d)}${today ? " (dziś)" : ""}: ${info.text}</span></label>`;
    }).join("");
  }

  function renderTimes() {
    const keep = checked("b-time");
    const slots = (pickedDay && slotsFor(pickedDay)) || [];
    $("#b-times-legend").textContent = pickedDay ? `Godzina: ${longDate(pickedDay)}` : "Godzina";
    timeCells.innerHTML = slots.length
      ? slots.map((x) => {
          const id = `time-${x.t.replace(":", "")}`;
          const off = x.state !== "free";
          const note = x.state === "mine" ? ", Twoja wizyta" : x.state === "taken" ? ", zajęte" : "";
          return `<input type="radio" class="slot-input" name="b-time" id="${id}" value="${x.t}" required${off ? " disabled" : ""}${x.t === keep && !off ? " checked" : ""}>
            <label class="slot-time slot-time--${x.state}" for="${id}">${x.t}${note ? `<span class="visually-hidden">${note}</span>` : ""}</label>`;
        }).join("")
      : `<p class="slot-times__empty">Wybierz w kalendarzu dzień z wolnymi godzinami.</p>`;
  }

  /* pierwszy dzień z wolną godziną (od dziś) i strona kalendarza, na której leży */
  function firstFreeDay() {
    for (let d = noon(new Date()); iso(d) <= lastDay; d = addDays(d, 1)) if (dayInfo(iso(d)).state === "free") return iso(d);
    return "";
  }
  function refreshWhen() {
    if (!pickedDay || dayInfo(pickedDay).state !== "free") pickedDay = firstFreeDay();
    if (pickedDay) page = Math.max(0, Math.floor((noon(`${pickedDay}T12:00`) - monday) / (14 * 864e5)));
    renderDays();
    renderTimes();
    summary();
  }

  function summary() {
    const c = chosen();
    const time = checked("b-time");
    const when = pickedDay && time ? `${longDate(pickedDay)}, ${time}` : "";
    const bike = Bike.get();
    $("#b-summary").innerHTML = c
      ? `<span>${c.label}${when ? `<br><span class="text-subtle">${when}</span>` : ""}${bike ? `<br><span class="text-subtle">Rower: ${escapeHtml(Bike.label(bike))}</span>` : ""}</span><strong>${formatPrice(c.price)}</strong>`
      : `<span class="text-subtle">Wybierz naprawę, a pokażemy cenę z cennika serwisu.</span>`;
  }

  dayCells.addEventListener("change", (e) => {
    pickedDay = e.target.value;
    renderTimes();
    summary();
  });
  timeCells.addEventListener("change", () => {
    $("#b-when-time").classList.remove("is-invalid");
    summary();
  });
  $("#b-prev").addEventListener("click", () => { page = Math.max(0, page - 1); renderDays(); });
  $("#b-next").addEventListener("click", () => { page += 1; renderDays(); });
  serviceSel.addEventListener("change", summary);
  /* wolne godziny liczone od nowa przy każdym otwarciu — czas płynie, wizyty mogły się zmienić;
     „Zarezerwuj wizytę” bez wybranej naprawy podpowiada kosztorys */
  modalEl.addEventListener("show.bs.modal", () => {
    if (!serviceSel.value && quoteGroup.isConnected) serviceSel.value = "quote";
    /* opis objawów z diagnozy trafia do pola dla mechanika (tylko gdy pole jest puste) */
    const note = $("#b-note");
    const described = sessionStorage.getItem("szprycha-opis");
    if (!note.value && described) note.value = described;
    refreshWhen();
  });
  refreshWhen();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    renderTimes(); /* wybrana godzina mogła właśnie minąć */
    const time = checked("b-time");
    const whenOk = Boolean(pickedDay && time);
    $("#b-when-time").classList.toggle("is-invalid", !whenOk);
    form.classList.add("was-validated");
    if (!form.checkValidity() || !whenOk) {
      (form.querySelector("input:invalid, select:invalid, textarea:invalid") || $("#b-next")).focus();
      summary();
      return;
    }
    const c = chosen();
    const visit = Visits.add({ shop: shop.id, service: c.label, keys: c.keys, price: c.price, date: pickedDay, time, bike: Bike.label() || undefined });
    const ics = $("#booking-ics"); /* „Dodaj do kalendarza” w powiadomieniu dotyczy tej wizyty */
    ics.dataset.icsVisit = visit.id;
    ics.textContent = "Dodaj do kalendarza";
    $("#booking-toast-body").textContent =
      `${c.label} w ${shop.name}: ${longDate(visit.date)}, ${visit.time}. Potwierdzenie przyjdzie SMS-em.`;
    modal.hide();
    bootstrap.Toast.getOrCreateInstance($("#booking-toast")).show();
    form.reset();
    form.classList.remove("was-validated");
    refreshWhen();
  });

  Recent.add(shop.id); /* „Ostatnio oglądane” na stronie głównej */

  /* ---- Mój rower: czy ten serwis go zna (dealer marki, amortyzacja, specjalizacja) ---- */
  function renderBikeFit() {
    const el = $("#bike-fit");
    el.hidden = !Bike.fits(shop);
    el.innerHTML = el.hidden ? "" : `<span class="badge-tab badge-tab--match">Pasuje do Twojego roweru</span><span>${escapeHtml(capitalize(Bike.match(shop).join(", ")))}</span>`;
  }
  renderBikeFit();
  document.addEventListener("szprycha:bike", () => {
    renderBikeFit();
    summary();
  });

  /* ---- Twoja opinia: zapis w tej przeglądarce, zwykle po konkretnej wizycie ---- */
  const reviewModalEl = $("#review-modal");
  const reviewModal = bootstrap.Modal.getOrCreateInstance(reviewModalEl);
  const reviewForm = $("#review-form");
  const rText = $("#r-text");
  const myReview = $("#my-review");
  const fullDate = (day) => new Date(`${day}T12:00`).toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" });
  let reviewVisit = null; /* { id, date, service } wizyty, której dotyczy opinia */
  let reviewOpener = null;
  let reviewSaved = false;

  function renderMyReview() {
    const r = Reviews.get(shop.id);
    const last = Visits.past().find((v) => v.shop === shop.id);
    if (r) {
      const when = r.visitDate ? `Po wizycie ${fullDate(r.visitDate)}${r.service ? `: ${escapeHtml(r.service)}` : ""}` : `Napisana ${fullDate(r.date)}`;
      myReview.innerHTML = `
        <article class="review review--mine">
          <header>
            <p class="review__meta">${starsHtml(r.stars)}<span>${r.stars} na 5, ${Reviews.words[r.stars]}</span></p>
            <p class="review__meta">${when}</p>
          </header>
          <blockquote><p>${escapeHtml(r.text)}</p></blockquote>
          ${r.name ? `<p class="review__by">${escapeHtml(r.name)}</p>` : ""}
          <div class="review__actions">
            <button type="button" class="link-btn" data-review="edit">Edytuj<span class="visually-hidden"> swoją opinię</span></button>
            <button type="button" class="link-btn" data-review="remove">Usuń<span class="visually-hidden"> swoją opinię</span></button>
          </div>
        </article>
        <p class="my-review__note">Widzisz ją tylko Ty: zostaje w tej przeglądarce i nie zmienia średniej.</p>`;
    } else if (last) {
      myReview.innerHTML = `<div class="my-review__cta">
        <p>Wizyta ${fullDate(last.date)}: ${escapeHtml(last.service)}. Jak poszło?</p>
        <button type="button" class="btn btn-primary-ink" data-review="visit" data-visit="${last.id}">Oceń wizytę</button></div>`;
    } else {
      myReview.innerHTML = `<div class="my-review__cta">
        <p>Masz za sobą wizytę w tym serwisie? Napisz, jak poszło, a pomożesz innym wybrać.</p>
        <button type="button" class="btn btn-secondary-ink" data-review="new">Napisz opinię</button></div>`;
    }
  }

  const starsWord = () => {
    const n = Number(reviewForm.querySelector('input[name="r-stars"]:checked')?.value || 0);
    $("#r-stars-word").textContent = n ? `${n} na 5, ${Reviews.words[n]}` : "Wybierz od 1 do 5 gwiazdek";
    return n;
  };
  /* licznik znaków do minimum; trim, żeby same spacje nie przeszły */
  const textCheck = () => {
    const left = 20 - rText.value.trim().length;
    rText.setCustomValidity(left > 0 ? "Napisz co najmniej 20 znaków." : "");
    $("#r-text-hint").textContent = left > 0 ? `Co najmniej 20 znaków, brakuje jeszcze ${left}.` : `${rText.value.trim().length} z 600 znaków.`;
  };

  function openReview(visit, opener) {
    const r = Reviews.get(shop.id);
    reviewVisit = visit || (r?.visit ? { id: r.visit, date: r.visitDate, service: r.service } : null);
    reviewOpener = opener || null;
    reviewSaved = false;
    reviewForm.reset();
    reviewForm.classList.remove("was-validated");
    $("#r-stars-field").classList.remove("is-invalid");
    if (r) {
      reviewForm.querySelector(`input[name="r-stars"][value="${r.stars}"]`).checked = true;
      rText.value = r.text;
      $("#r-name").value = r.name || "";
    }
    $("#review-modal-title").textContent = `${r ? "Twoja opinia: " : "Oceń serwis "}${shop.name}`;
    $("#review-for").textContent = reviewVisit ? `Wizyta ${fullDate(reviewVisit.date)}: ${reviewVisit.service}` : "";
    $("#review-for").hidden = !reviewVisit;
    starsWord();
    textCheck();
    reviewModal.show();
  }

  myReview.addEventListener("click", (e) => {
    const b = e.target.closest("[data-review]");
    if (!b) return;
    if (b.dataset.review === "remove") {
      Reviews.remove(shop.id);
      renderMyReview();
      $("#my-review-title").focus(); /* fokus nie ginie razem z usuniętym przyciskiem */
      $("#my-review-status").textContent = "Opinia usunięta.";
      return;
    }
    const v = b.dataset.visit && Visits.past().find((x) => x.id === b.dataset.visit);
    openReview(v ? { id: v.id, date: v.date, service: v.service } : null, b);
  });
  reviewForm.addEventListener("change", (e) => {
    if (e.target.name !== "r-stars") return;
    starsWord();
    $("#r-stars-field").classList.remove("is-invalid");
  });
  rText.addEventListener("input", textCheck);
  reviewForm.addEventListener("submit", (e) => {
    e.preventDefault();
    textCheck();
    const stars = starsWord();
    $("#r-stars-field").classList.toggle("is-invalid", !stars);
    reviewForm.classList.add("was-validated");
    if (!reviewForm.checkValidity()) {
      reviewForm.querySelector("input:invalid, textarea:invalid").focus();
      return;
    }
    Reviews.set(shop.id, {
      stars,
      text: rText.value.trim(),
      name: $("#r-name").value.trim(),
      date: iso(new Date()),
      ...(reviewVisit ? { visit: reviewVisit.id, visitDate: reviewVisit.date, service: reviewVisit.service } : {})
    });
    reviewSaved = true;
    renderMyReview();
    reviewModal.hide();
  });
  /* po zamknięciu fokus wraca na przycisk, który okno otworzył, a po zapisie — na nagłówek opinii */
  reviewModalEl.addEventListener("hidden.bs.modal", () => {
    if (reviewSaved) {
      $("#my-review-title").focus();
      $("#my-review-status").textContent = "Opinia zapisana.";
    } else if (reviewOpener?.isConnected) {
      reviewOpener.focus();
    }
  });
  renderMyReview();

  /* „Oceń wizytę” z panelu wizyt: serwis.html?id=…&ocen=<id wizyty>#opinie */
  const askReview = new URLSearchParams(location.search).get("ocen");
  if (askReview || location.hash === "#opinie") bootstrap.Tab.getOrCreateInstance($("#tab-opinie")).show();
  if (askReview) {
    const v = Visits.past().find((x) => x.id === askReview && x.shop === shop.id);
    openReview(v ? { id: v.id, date: v.date, service: v.service } : null, null);
    const url = new URL(location.href);
    url.searchParams.delete("ocen"); /* odświeżenie strony nie otwiera okna drugi raz */
    history.replaceState(null, "", url);
  }

  /* ---- kosztorys ze strony głównej: ceny wybranych napraw w tym serwisie i suma ---- */
  const quoteBox = $("#quote-box");
  function renderQuote() {
    const quote = Quote.get();
    fillQuoteOption();
    quoteBox.hidden = quote.length < 2;
    if (quoteBox.hidden) return;
    const offered = quoteKeys();
    const missing = quote.filter((k) => shop.prices[k] == null);
    const total = Quote.total(shop, offered);
    const others = SHOPS.filter((s) => s.id !== shop.id && Quote.covers(s, quote)).map((s) => Quote.total(s, quote));
    let versus = "";
    if (!missing.length && others.length) {
      versus = total <= Math.min(...others)
        ? `<span class="badge-tab badge-tab--lowest">Najtaniej</span> spośród ${others.length + 1} serwisów, które zrobią wszystkie naprawy`
        : `W innych serwisach od ${formatPrice(Math.min(...others))}`;
    }
    quoteBox.setAttribute("aria-labelledby", "quote-title"); /* nagłówek powstaje razem z treścią ramki */
    quoteBox.innerHTML = `
      <div class="quote-box__head">
        <h3 id="quote-title">Twój kosztorys</h3>
        <button type="button" class="link-btn" id="quote-clear">Wyczyść<span class="visually-hidden"> kosztorys</span></button>
      </div>
      <ul class="quote-box__list">
        ${quote.map((k) => shop.prices[k] != null
          ? `<li><span>${SERVICES[k]}</span><span>${formatPrice(shop.prices[k])}</span></li>`
          : `<li class="is-missing"><span>${SERVICES[k]}</span><span>nie wykonuje</span></li>`).join("")}
      </ul>
      ${offered.length
        ? `<p class="quote-box__total"><span>Razem${missing.length ? " za naprawy, które wykonuje" : ""}</span><strong>${formatPrice(total)}</strong></p>
           <p class="quote-box__meta">${readyHtml(readyDays(shop, offered))}${versus ? `<span>${versus}</span>` : ""}</p>`
        : `<p class="quote-box__meta">Ten serwis nie wykonuje żadnej z tych napraw.</p>`}
      <div class="quote-box__actions">
        ${offered.length > 1 ? `<button type="button" class="btn btn-primary-ink" id="quote-book">Zarezerwuj ${missing.length ? "te naprawy" : "wszystkie naprawy"}</button>` : ""}
        <a class="btn btn-secondary-ink" href="index.html?usluga=${quote.join(",")}#wyniki">${missing.length ? "Znajdź serwis, który zrobi wszystko" : "Porównaj w innych serwisach"}</a>
      </div>`;
  }
  quoteBox.addEventListener("click", (e) => {
    const book = e.target.closest("#quote-book");
    if (book) {
      serviceSel.value = "quote";
      modal.show(book);
    }
    if (e.target.closest("#quote-clear")) {
      Quote.set([]);
      renderQuote();
      $("#panel-ceny").focus(); /* fokus nie ginie razem z ramką */
    }
  });
  renderQuote();
})();
