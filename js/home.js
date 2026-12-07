/* Strona główna: wyszukiwarka, szyna kategorii, lista ofert, mapa, karuzela, tabela cen */
(function () {
  const $ = (sel) => document.querySelector(sel);
  const DEFAULTS = { q: "", city: "", service: "", open: false, today: false, auth: false, sort: "rating" };
  const state = { ...DEFAULTS };

  const queryInput = $("#f-q");
  const citySelect = $("#f-city");
  const serviceSelect = $("#f-service");
  const sortSelect = $("#f-sort");
  const rail = $("#rail");
  const list = $("#service-list");
  const count = $("#results-count");
  const cities = [...new Set(SHOPS.map((s) => s.city))].sort();

  /* ---- formularz i szyna kategorii ---- */
  cities.forEach((city) => citySelect.add(new Option(city, city)));
  Object.entries(SERVICES).forEach(([key, label]) => serviceSelect.add(new Option(label, key)));

  rail.innerHTML = [["", "Wszystko", "wszystko"], ...Object.entries(SERVICES).map(([k, l]) => [k, l, k])]
    .map(([key, label, icon]) => `<li><button type="button" class="rail-item" data-service="${key}" aria-pressed="false">${ICONS[icon]}<span>${label}</span></button></li>`)
    .join("");

  /* ---- stan w adresie URL: link do wyników można wysłać dalej ---- */
  const SORT_PARAM = { price: "cena", slot: "termin" }; /* „rating” to domyślne sortowanie, bez parametru */

  function readUrl() {
    const p = new URLSearchParams(location.search);
    state.q = (p.get("q") || "").trim();
    state.city = cities.includes(p.get("miasto")) ? p.get("miasto") : "";
    state.service = SERVICES[p.get("usluga")] ? p.get("usluga") : "";
    state.open = p.get("otwarte") === "1";
    state.today = p.get("dzis") === "1";
    state.auth = p.get("autoryzowane") === "1";
    state.sort = Object.keys(SORT_PARAM).find((k) => SORT_PARAM[k] === p.get("sort")) || "rating";
  }

  function writeUrl() {
    const p = new URLSearchParams();
    if (state.q) p.set("q", state.q);
    if (state.city) p.set("miasto", state.city);
    if (state.service) p.set("usluga", state.service);
    if (state.open) p.set("otwarte", "1");
    if (state.today) p.set("dzis", "1");
    if (state.auth) p.set("autoryzowane", "1");
    if (SORT_PARAM[state.sort]) p.set("sort", SORT_PARAM[state.sort]);
    const qs = p.toString();
    history.replaceState(null, "", (qs ? `?${qs}` : location.pathname) + location.hash);
  }

  function syncForm() {
    queryInput.value = state.q;
    citySelect.value = state.city;
    serviceSelect.value = state.service;
    sortSelect.value = state.sort;
  }

  /* ---- lokalizacja: tylko w pamięci tej strony, nigdzie nie wysyłana ani zapisywana ---- */
  let here = null;
  let hereMarker = null;
  const geoStatus = $("#geo-status");

  function locate() {
    sortSelect.value = state.sort; /* do czasu odpowiedzi zostaje poprzednie sortowanie */
    if (!navigator.geolocation) {
      geoStatus.textContent = "Ta przeglądarka nie udostępnia lokalizacji. Wybierz miasto z listy.";
      return;
    }
    geoStatus.textContent = "Sprawdzamy, gdzie jesteś…";
    navigator.geolocation.getCurrentPosition((pos) => {
      here = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      geoStatus.textContent = "Od najbliższego serwisu. Odległości w linii prostej od miejsca, w którym jesteś.";
      state.sort = "distance";
      sortSelect.value = "distance";
      showHere();
      render();
    }, (err) => {
      geoStatus.textContent = err.code === err.PERMISSION_DENIED
        ? "Bez zgody na lokalizację nie policzymy odległości. Wybierz miasto z listy albo zezwól na lokalizację w ustawieniach strony."
        : "Nie udało się ustalić lokalizacji. Spróbuj jeszcze raz albo wybierz miasto z listy.";
    }, { timeout: 10000, maximumAge: 300000 });
  }

  /* ---- mapa: tworzona dopiero, gdy panel zbliża się do ekranu (na telefonie po „Pokaż mapę”),
     więc kafelki OpenStreetMap nie spowalniają pierwszego wczytania strony ---- */
  let map = null;
  const markers = {};
  let shown = []; /* serwisy z listy — mapa dogania listę przy pierwszym pokazaniu */

  function initMap() {
    if (map || !window.L) return;
    map = L.map("map", { scrollWheelZoom: false }).setView([52.0, 19.2], 6);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
    SHOPS.forEach((shop) => {
      markers[shop.id] = L.marker([shop.lat, shop.lng], { icon: shopIcon(L), title: shop.name })
        .bindPopup(`<strong>${shop.name}</strong><br>${shop.address}<br><a href="serwis.html?id=${shop.id}">Zobacz serwis</a>`);
    });
    showHere();
    updateMap();
  }

  function showHere() {
    if (!map || !here) return;
    hereMarker?.remove();
    hereMarker = L.circleMarker([here.lat, here.lng], { radius: 8, color: "#FFFFFF", weight: 3, fillColor: "#0B051D", fillOpacity: 1 })
      .bindTooltip("Tu jesteś").addTo(map);
  }

  function updateMap() {
    if (!map) return;
    Object.values(markers).forEach((m) => m.remove());
    shown.forEach((s) => markers[s.id].addTo(map));
    /* przy sortowaniu po odległości mapa pokazuje Ciebie i trzy najbliższe serwisy */
    const points = state.sort === "distance" && here
      ? [[here.lat, here.lng], ...shown.slice(0, 3).map((s) => [s.lat, s.lng])]
      : shown.map((s) => [s.lat, s.lng]);
    if (shown.length) map.fitBounds(points, { padding: [40, 40], maxZoom: 14 });
  }

  if ("IntersectionObserver" in window) {
    const watcher = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      watcher.disconnect();
      initMap();
    }, { rootMargin: "400px 0px" });
    watcher.observe($("#map-panel"));
  } else {
    initMap();
  }

  /* ---- wyszukiwanie tekstowe: nazwa, ulica, miasto, usługi, autoryzacje, marki ---- */
  const haystack = Object.fromEntries(SHOPS.map((s) => [s.id, normalizeText([
    s.name, s.address, s.city, BIKE_TYPES[s.type].label,
    ...Object.keys(s.prices).map((k) => SERVICES[k]),
    ...s.authorized, ...s.dealer, ...(s.suspension ? s.suspension.brands : [])
  ].join(" "))]));
  const matchesQuery = (shop) => normalizeText(state.q).split(/\s+/).filter(Boolean)
    .every((word) => haystack[shop.id].includes(word));

  /* ---- filtrowanie i sortowanie ---- */
  const priceKey = () => state.service || "przeglad";

  function filtered() {
    const res = SHOPS.filter((s) =>
      (!state.q || matchesQuery(s)) &&
      (!state.city || s.city === state.city) &&
      (!state.service || s.prices[state.service] != null) &&
      (!state.open || isOpenNow(s)) &&
      (!state.today || slotOffset(s) === 0) &&
      (!state.auth || s.authorized.length + s.dealer.length > 0)
    );
    const k = priceKey();
    const sorters = {
      rating: (a, b) => b.rating - a.rating,
      price: (a, b) => (a.prices[k] ?? 1e9) - (b.prices[k] ?? 1e9),
      slot: (a, b) => slotOffset(a) - slotOffset(b) || b.rating - a.rating,
      distance: (a, b) => distanceKm(here, a) - distanceKm(here, b)
    };
    return res.sort(sorters[state.sort]);
  }

  /* wiersz oferty — sygnały tylko kolorem odznak */
  function row(shop, ctx) {
    const k = priceKey();
    const status = openStatus(shop);
    const badges = [];
    if (shop.id === ctx.cheapest) badges.push(`<span class="badge-tab badge-tab--lowest">Najniższa cena</span>`);
    if (shop.id === ctx.best) badges.push(`<span class="badge-tab badge-tab--top">Najwyżej oceniany</span>`);
    const today = slotOffset(shop) === 0;
    const services = Object.keys(shop.prices).map((x) => SERVICES[x]).join(", ");

    return `<li class="offer-row ${badges.length ? "has-badges" : ""}">
      ${badges.length ? `<div class="offer-row__badges">${badges.join("")}</div>` : ""}
      <span class="offer-row__img">${bikeImg(shop, 'width="72" height="50"')}</span>
      <div class="offer-row__shop">
        <h3><a class="stretched-link" href="serwis.html?id=${shop.id}">${shop.name}</a></h3>
        ${ratingHtml(shop)}
      </div>
      <div class="offer-row__meta">
        <p class="offer-row__title">${shop.address}, ${shop.city}${here ? ` <span class="distance">${formatKm(distanceKm(here, shop))}</span>` : ""}</p>
        ${shop.authorized.length || shop.dealer.length
          ? `<p class="offer-row__auth">${shop.authorized.map((a) => `<span class="badge-auth">${a}</span>`).join(" ")} ${shop.dealer.map((d) => `<span class="badge-dealer">Dealer ${d}</span>`).join(" ")}</p>`
          : `<p class="offer-row__sub">${services}</p>`}
      </div>
      <div class="offer-row__when">
        ${today ? `<span class="ribbon ribbon--today">Wolne dziś</span>` : `<span>Termin: ${slotText(shop)}</span>`}
        <span class="offer-row__open ${status.open ? "is-open" : ""}">${status.text}</span>
      </div>
      <div class="offer-row__price">
        <span class="visually-hidden">${SERVICES[k]}:</span>
        <strong>${formatPrice(shop.prices[k])}</strong>${ICONS.chevron}
        <span class="offer-row__price-label" aria-hidden="true">${SERVICES[k]}</span>
      </div>
      ${Saved.button(shop, "icon-btn--card offer-row__save")}
    </li>`;
  }

  function activeChip(label, clear) {
    return `<li><button type="button" class="filter-chip-active" data-clear="${clear}" aria-label="Usuń filtr: ${label}">${label}${ICONS.close}</button></li>`;
  }

  /* pusty wynik: co konkretnie można zdjąć, żeby coś się pokazało */
  function emptyState() {
    const hints = [];
    if (state.q) hints.push(`zmień hasło „${state.q}”`);
    if (state.open) hints.push("wyłącz „Otwarte teraz”");
    if (state.today) hints.push("wyłącz „Wolne dziś”");
    if (state.auth) hints.push("wyłącz „Autoryzowany serwis lub dealer”");
    if (state.city || state.service) hints.push("wybierz inne miasto lub naprawę");
    const text = hints.join(", ").replace(/^./, (c) => c.toUpperCase());
    return `<li class="empty-state"><h3>Nie ma serwisu, który spełnia wszystkie warunki</h3>
      ${text ? `<p>${text}.</p>` : ""}
      <button type="button" class="btn btn-primary-ink" id="reset">Wyczyść filtry</button></li>`;
  }

  function render() {
    const res = filtered();
    const k = priceKey();
    const ctx = {
      cheapest: res.length > 1 ? [...res].sort((a, b) => a.prices[k] - b.prices[k])[0].id : null,
      best: res.length > 1 ? [...res].sort((a, b) => b.rating - a.rating)[0].id : null
    };
    list.innerHTML = res.length ? res.map((s) => row(s, ctx)).join("") : emptyState();

    const noun = plural(res.length, "serwis", "serwisy", "serwisów");
    const where = state.city ? CITY_IN[state.city] : state.q ? "" : `w ${cities.length} miastach`;
    count.textContent = [res.length, noun, state.q ? `dla „${state.q}”` : "", where].filter(Boolean).join(" ");

    rail.querySelectorAll(".rail-item").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.service === state.service)));
    $("#f-open").setAttribute("aria-pressed", state.open);
    $("#f-today").setAttribute("aria-pressed", state.today);
    $("#f-auth").setAttribute("aria-pressed", state.auth);

    $("#active-filters").innerHTML =
      (state.q ? activeChip(`„${state.q}”`, "q") : "") +
      (state.city ? activeChip(state.city, "city") : "") +
      (state.service ? activeChip(SERVICES[state.service], "service") : "");

    shown = res;
    updateMap();
    writeUrl();
  }

  /* ---- zdarzenia ---- */
  $("#search-form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.q = queryInput.value.trim();
    state.city = citySelect.value;
    state.service = serviceSelect.value;
    render();
    $("#wyniki").scrollIntoView();
    $("#wyniki-title").focus({ preventScroll: true });
  });

  rail.addEventListener("click", (e) => {
    const b = e.target.closest(".rail-item");
    if (!b) return;
    state.service = b.dataset.service;
    serviceSelect.value = state.service;
    render();
  });

  $("#f-open").addEventListener("click", () => { state.open = !state.open; render(); });
  $("#f-today").addEventListener("click", () => { state.today = !state.today; render(); });
  $("#f-auth").addEventListener("click", () => { state.auth = !state.auth; render(); });
  sortSelect.addEventListener("change", () => {
    if (sortSelect.value === "distance" && !here) return locate();
    if (sortSelect.value !== "distance") geoStatus.textContent = "";
    state.sort = sortSelect.value;
    render();
  });

  $("#active-filters").addEventListener("click", (e) => {
    const b = e.target.closest("[data-clear]");
    if (!b) return;
    const key = b.dataset.clear;
    state[key] = DEFAULTS[key];
    syncForm();
    render();
    /* fokus nie ginie razem z usuniętym przyciskiem */
    ($("#active-filters .filter-chip-active") || $("#f-open")).focus();
  });

  list.addEventListener("click", (e) => {
    if (e.target.id !== "reset") return;
    Object.assign(state, DEFAULTS);
    syncForm();
    render();
    $("#wyniki-title").focus();
  });

  list.addEventListener("mouseover", (e) => {
    const a = e.target.closest(".offer-row")?.querySelector("[href*='id=']");
    const id = a && new URL(a.href).searchParams.get("id");
    if (id && markers[id] && map?.hasLayer(markers[id])) markers[id].openPopup();
  });

  /* mapa na telefonie domyślnie schowana */
  const toggle = $("#map-toggle");
  toggle.addEventListener("click", () => {
    const panel = $("#map-panel");
    const show = !panel.classList.contains("is-visible");
    panel.classList.toggle("is-visible", show);
    toggle.setAttribute("aria-expanded", String(show));
    toggle.textContent = show ? "Ukryj mapę" : "Pokaż mapę";
    if (map) setTimeout(() => map.invalidateSize(), 50);
  });

  /* ---- karuzela najlepiej ocenianych ---- */
  const carousel = $("#top-carousel");
  carousel.innerHTML = [...SHOPS].sort((a, b) => b.rating - a.rating).map((s, i) => productCard(s,
    i < 3 ? `<span class="ribbon ribbon--top product-card__ribbon">Top ${i + 1}</span>`
          : slotOffset(s) === 0 ? `<span class="ribbon ribbon--today product-card__ribbon">Wolne dziś</span>` : ""
  )).join("");

  document.querySelectorAll(".carousel-arrow").forEach((b) =>
    b.addEventListener("click", () => carousel.scrollBy({ left: Number(b.dataset.dir) * carousel.clientWidth * 0.8, behavior: "smooth" }))
  );

  /* ---- tabela cen ---- */
  const tbody = document.querySelector("#price-table tbody");
  const maxAll = Math.max(...SHOPS.flatMap((s) => Object.values(s.prices)));
  tbody.innerHTML = Object.entries(SERVICES).map(([key, label]) => {
    const vals = SHOPS.map((s) => s.prices[key]).filter((v) => v != null);
    const min = Math.min(...vals), max = Math.max(...vals);
    const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    return `<tr>
      <th scope="row"><a href="?usluga=${key}#wyniki">${label}</a></th>
      <td>${formatPrice(min)}</td>
      <td>${formatPrice(avg)}</td>
      <td>${formatPrice(max)}</td>
      <td class="range-col" aria-hidden="true">
        <span class="range" style="--from:${(min / maxAll) * 100}%; --to:${(max / maxAll) * 100}%; --avg:${(avg / maxAll) * 100}%"></span>
      </td>
    </tr>`;
  }).join("");

  readUrl();
  syncForm();
  render();
})();
