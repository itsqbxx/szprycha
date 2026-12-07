/* Strona główna: wyszukiwarka, szyna kategorii (kosztorys kilku napraw), lista ofert, mapa, karuzela, tabela cen */
(function () {
  const $ = (sel) => document.querySelector(sel);

  /* filtry włącz/wyłącz: przycisk, parametr w adresie, etykieta i warunek;
     „more” — w rozwijanym pasku „Więcej filtrów” */
  const TOGGLES = {
    open:      { id: "f-open",      param: "otwarte",      label: "Otwarte teraz",                  test: (s) => isOpenNow(s) },
    today:     { id: "f-today",     param: "dzis",         label: "Wolne dziś",                     test: (s) => slotOffset(s) === 0 },
    quick:     { id: "f-quick",     param: "odreki",       label: "Naprawa od ręki",                test: (s) => readyDays(s, keys()) === 0 },
    auth:      { id: "f-auth",      param: "autoryzowane", label: "Autoryzowany serwis lub dealer", test: (s) => s.authorized.length + s.dealer.length > 0 },
    bike:      { id: "f-bike",      param: "rower",        label: "Pasuje do mojego roweru",        test: (s) => Bike.fits(s) },
    zastepczy: { id: "f-zastepczy", param: "zastepczy",    label: "Rower zastępczy",                test: (s) => s.amenities.includes("zastepczy"), more: true },
    dowoz:     { id: "f-dowoz",     param: "dowoz",        label: "Odbiór i dowóz roweru",          test: (s) => s.amenities.includes("dowoz"), more: true },
    sklep:     { id: "f-sklep",     param: "czesci",       label: "Części na miejscu",              test: (s) => s.amenities.includes("sklep"), more: true },
    sunday:    { id: "f-sunday",    param: "niedziela",    label: "Otwarte w niedzielę",            test: (s) => Boolean(s.hours[0]), more: true }
  };
  const fresh = () => ({ q: "", city: "", services: [], sort: "rating", ...Object.fromEntries(Object.keys(TOGGLES).map((k) => [k, false])) });
  const state = fresh();

  /* naprawy, których cenę pokazuje wiersz: wybrane albo — bez wyboru — przegląd ogólny */
  const keys = () => (state.services.length ? state.services : ["przeglad"]);
  const multi = () => state.services.length > 1;
  const priceOf = (shop) => Quote.total(shop, keys());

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
  /* ukryta opcja kosztorysu: pole pokazuje „Przegląd + 2 naprawy”, a z listy wybiera się jedną naprawę */
  const multiOption = new Option("", "kosztorys");
  multiOption.hidden = true;
  serviceSelect.add(multiOption);
  Object.entries(SERVICES).forEach(([key, label]) => serviceSelect.add(new Option(label, key)));

  rail.innerHTML = [["", "Wszystko", "wszystko"], ...Object.entries(SERVICES).map(([k, l]) => [k, l, k])]
    .map(([key, label, icon]) => `<li><button type="button" class="rail-item" data-service="${key}" aria-pressed="false">${ICONS[icon]}<span>${label}</span></button></li>`)
    .join("");

  /* ---- stan w adresie URL: link do wyników (także kosztorysu) można wysłać dalej ---- */
  const SORT_PARAM = { price: "cena", slot: "termin" }; /* „rating” to domyślne sortowanie, bez parametru */

  function readUrl() {
    const p = new URLSearchParams(location.search);
    state.q = (p.get("q") || "").trim();
    state.city = cities.includes(p.get("miasto")) ? p.get("miasto") : "";
    /* usluga=przeglad albo kosztorys usluga=przeglad,naped; bez parametru — kosztorys zapamiętany wcześniej */
    const asked = p.getAll("usluga").flatMap((v) => v.split(","));
    state.services = p.has("usluga") ? Object.keys(SERVICES).filter((k) => asked.includes(k)) : Quote.get();
    Object.entries(TOGGLES).forEach(([k, t]) => { state[k] = p.get(t.param) === "1"; });
    state.sort = Object.keys(SORT_PARAM).find((k) => SORT_PARAM[k] === p.get("sort")) || "rating";
  }

  function writeUrl() {
    const p = new URLSearchParams();
    if (state.q) p.set("q", state.q);
    if (state.city) p.set("miasto", state.city);
    if (state.services.length) p.set("usluga", state.services.join(","));
    Object.entries(TOGGLES).forEach(([k, t]) => { if (state[k]) p.set(t.param, "1"); });
    if (SORT_PARAM[state.sort]) p.set("sort", SORT_PARAM[state.sort]);
    const qs = p.toString().replace(/%2C/g, ","); /* przecinki kosztorysu czytelne w adresie */
    history.replaceState(null, "", (qs ? `?${qs}` : location.pathname) + location.hash);
  }

  function syncForm() {
    queryInput.value = state.q;
    citySelect.value = state.city;
    const more = state.services.length - 1;
    multiOption.text = multi() ? `${capitalize(SERVICE_SHORT[state.services[0]])} + ${more} ${plural(more, "naprawa", "naprawy", "napraw")}` : "";
    serviceSelect.value = multi() ? "kosztorys" : state.services[0] || "";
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

  /* ---- filtrowanie i sortowanie: serwis musi wykonać wszystkie naprawy z kosztorysu ---- */
  function filtered() {
    const ks = keys();
    const res = SHOPS.filter((s) =>
      (!state.q || matchesQuery(s)) &&
      (!state.city || s.city === state.city) &&
      Quote.covers(s, ks) &&
      Object.entries(TOGGLES).every(([k, t]) => !state[k] || t.test(s))
    );
    const sorters = {
      rating: (a, b) => b.rating - a.rating,
      price: (a, b) => priceOf(a) - priceOf(b),
      slot: (a, b) => slotOffset(a) - slotOffset(b) || b.rating - a.rating,
      distance: (a, b) => distanceKm(here, a) - distanceKm(here, b)
    };
    return res.sort(sorters[state.sort]);
  }

  /* wiersz oferty — sygnały tylko kolorem odznak */
  function row(shop, ctx) {
    const ks = keys();
    const status = openStatus(shop);
    const badges = [];
    if (Bike.fits(shop)) badges.push(`<span class="badge-tab badge-tab--match">Pasuje do Twojego roweru<span class="visually-hidden">: ${escapeHtml(Bike.match(shop).join(", "))}</span></span>`);
    if (shop.id === ctx.cheapest) badges.push(`<span class="badge-tab badge-tab--lowest">Najniższa cena</span>`);
    if (shop.id === ctx.best) badges.push(`<span class="badge-tab badge-tab--top">Najwyżej oceniany</span>`);
    const today = slotOffset(shop) === 0;
    const priceLabel = multi() ? `Razem za ${Quote.count(ks.length)}` : SERVICES[ks[0]];
    const auth = shop.authorized.length || shop.dealer.length
      ? `<p class="offer-row__auth">${shop.authorized.map((a) => `<span class="badge-auth">${a}</span>`).join(" ")} ${shop.dealer.map((d) => `<span class="badge-dealer">Dealer ${d}</span>`).join(" ")}</p>`
      : "";
    const services = `<p class="offer-row__sub">${Object.keys(shop.prices).map((x) => SERVICES[x]).join(", ")}</p>`;

    return `<li class="offer-row ${badges.length ? "has-badges" : ""}">
      ${badges.length ? `<div class="offer-row__badges">${badges.join("")}</div>` : ""}
      <span class="offer-row__img">${bikeImg(shop, 'width="72" height="50"')}</span>
      <div class="offer-row__shop">
        <h3><a class="stretched-link" href="serwis.html?id=${shop.id}">${shop.name}</a></h3>
        ${ratingHtml(shop)}
      </div>
      <div class="offer-row__meta">
        <p class="offer-row__title">${shop.address}, ${shop.city}${here ? ` <span class="distance">${formatKm(distanceKm(here, shop))}</span>` : ""}</p>
        ${multi() ? `<p class="offer-row__sub offer-row__sub--wrap offer-row__quote">${Quote.breakdown(shop, ks)}</p>` : ""}
        ${auth || (multi() ? "" : services)}
      </div>
      <div class="offer-row__when">
        ${today ? `<span class="ribbon ribbon--today">Wolne dziś</span>` : `<span>Termin: ${slotText(shop)}</span>`}
        <span class="offer-row__open ${status.open ? "is-open" : ""}">${status.text}</span>
        ${readyHtml(readyDays(shop, ks))}
      </div>
      <div class="offer-row__price">
        <span class="visually-hidden">${priceLabel}:</span>
        <strong>${formatPrice(priceOf(shop))}</strong>${ICONS.chevron}
        <span class="offer-row__price-label" aria-hidden="true">${priceLabel}</span>
      </div>
      ${Saved.button(shop, "icon-btn--card offer-row__save")}
    </li>`;
  }

  /* etykieta pochodzi z adresu (?q=), więc trafia do HTML po zamianie znaków specjalnych */
  function activeChip(label, clear) {
    const safe = escapeHtml(label);
    return `<li><button type="button" class="filter-chip-active" data-clear="${clear}" aria-label="Usuń filtr: ${safe}">${safe}${ICONS.close}</button></li>`;
  }

  /* pusty wynik: co konkretnie można zdjąć, żeby coś się pokazało */
  function emptyState() {
    const hints = [];
    if (state.q) hints.push(`zmień hasło „${escapeHtml(state.q)}”`);
    Object.entries(TOGGLES).forEach(([k, t]) => { if (state[k]) hints.push(`wyłącz „${t.label}”`); });
    if (multi()) hints.push("usuń jedną z napraw z kosztorysu");
    else if (state.services.length) hints.push("wybierz inną naprawę");
    if (state.city) hints.push("wybierz inne miasto");
    const text = hints.join(", ").replace(/^./, (c) => c.toUpperCase());
    return `<li class="empty-state"><h3>Nie ma serwisu, który spełnia wszystkie warunki</h3>
      ${text ? `<p>${text}.</p>` : ""}
      <button type="button" class="btn btn-primary-ink" id="reset">Wyczyść filtry</button></li>`;
  }

  function render() {
    /* filtr „Pasuje do mojego roweru” istnieje tylko wtedy, gdy rower jest zapisany */
    const hasBike = Boolean(Bike.get());
    if (!hasBike) state.bike = false;
    $("#f-bike").hidden = !hasBike;
    $("#f-bike-add").hidden = hasBike;
    const res = filtered();
    const ctx = {
      cheapest: res.length > 1 ? [...res].sort((a, b) => priceOf(a) - priceOf(b))[0].id : null,
      best: res.length > 1 ? [...res].sort((a, b) => b.rating - a.rating)[0].id : null
    };
    list.innerHTML = res.length ? res.map((s) => row(s, ctx)).join("") : emptyState();

    const n = res.length;
    const where = state.city ? CITY_IN[state.city] : state.q ? "" : `w ${cities.length} miastach`;
    const job = multi()
      ? `${plural(n, "wykonuje", "wykonują", "wykonuje")} ${state.services.length === 2 ? "obie naprawy" : `wszystkie ${Quote.count(state.services.length)}`}`
      : "";
    /* String(n): zero też trafia do zdania („0 serwisów”), filter(Boolean) zdejmuje tylko puste części */
    count.textContent = [String(n), plural(n, "serwis", "serwisy", "serwisów"), state.q ? `dla „${state.q}”` : "", where, job].filter(Boolean).join(" ");

    rail.querySelectorAll(".rail-item").forEach((b) => {
      const k = b.dataset.service;
      b.setAttribute("aria-pressed", String(k ? state.services.includes(k) : !state.services.length));
    });
    $("#rail-hint").textContent = multi()
      ? `Kosztorys: ${state.services.map((k) => SERVICE_SHORT[k]).join(" + ")}. Cena w wierszu to suma za wszystkie naprawy.`
      : "Możesz zaznaczyć kilka napraw — policzymy, ile zapłacisz za wszystkie w każdym serwisie.";

    Object.entries(TOGGLES).forEach(([k, t]) => $(`#${t.id}`).setAttribute("aria-pressed", state[k]));
    const moreOn = Object.entries(TOGGLES).filter(([k, t]) => t.more && state[k]).length;
    $("#f-more-count").innerHTML = moreOn ? `<span aria-hidden="true">${moreOn}</span><span class="visually-hidden">, włączone: ${moreOn}</span>` : "";

    $("#active-filters").innerHTML =
      (state.q ? activeChip(`„${state.q}”`, "q") : "") +
      (state.city ? activeChip(state.city, "city") : "") +
      state.services.map((k) => activeChip(multi() ? capitalize(SERVICE_SHORT[k]) : SERVICES[k], `service:${k}`)).join("");

    Quote.set(state.services);
    shown = res;
    updateMap();
    writeUrl();
  }

  /* ---- zdarzenia ---- */
  $("#search-form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.q = queryInput.value.trim();
    state.city = citySelect.value;
    if (serviceSelect.value !== "kosztorys") state.services = serviceSelect.value ? [serviceSelect.value] : [];
    syncForm();
    render();
    $("#wyniki").scrollIntoView();
    $("#wyniki-title").focus({ preventScroll: true });
  });

  /* szyna: każda naprawa włącza się i wyłącza osobno (kosztorys), „Wszystko” czyści wybór */
  rail.addEventListener("click", (e) => {
    const b = e.target.closest(".rail-item");
    if (!b) return;
    const k = b.dataset.service;
    if (!k) state.services = [];
    else if (state.services.includes(k)) state.services = state.services.filter((x) => x !== k);
    else state.services = Object.keys(SERVICES).filter((x) => x === k || state.services.includes(x));
    syncForm();
    render();
  });

  Object.entries(TOGGLES).forEach(([k, t]) =>
    $(`#${t.id}`).addEventListener("click", () => { state[k] = !state[k]; render(); })
  );
  document.addEventListener("szprycha:bike", render);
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
    if (key.startsWith("service:")) state.services = state.services.filter((k) => k !== key.slice(8));
    else state[key] = fresh()[key];
    syncForm();
    render();
    /* fokus nie ginie razem z usuniętym przyciskiem */
    ($("#active-filters .filter-chip-active") || $("#f-open")).focus();
  });

  list.addEventListener("click", (e) => {
    if (e.target.id !== "reset") return;
    Object.assign(state, fresh());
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

  /* ---- ostatnio oglądane: karty serwisów otwierane w tej przeglądarce ---- */
  function renderRecent() {
    const ids = Recent.get();
    $("#recent").hidden = !ids.length;
    $("#recent-list").innerHTML = ids.map((id) => productCard(SHOPS.find((s) => s.id === id))).join("");
  }
  $("#recent-clear").addEventListener("click", () => {
    Recent.clear();
    renderRecent();
    $("#top-title").focus(); /* sekcja znika — fokus przechodzi do następnej */
  });
  renderRecent();

  /* ---- podpowiedzi w wyszukiwarce: serwis otwiera kartę, reszta ustawia filtr i szuka ---- */
  Suggest.attach(queryInput, (it) => {
    if (it.shop) {
      location.href = Suggest.href(it);
      return;
    }
    queryInput.value = it.q || "";
    if (it.city) citySelect.value = it.city;
    if (it.service) serviceSelect.value = it.service;
    $("#search-form").requestSubmit();
  });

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
  /* filtry z „Więcej filtrów” włączone w adresie: pasek od razu rozwinięty */
  if (Object.entries(TOGGLES).some(([k, t]) => t.more && state[k])) {
    $("#more-filters").classList.add("show");
    $("#f-more").setAttribute("aria-expanded", "true");
  }
  render();
})();
