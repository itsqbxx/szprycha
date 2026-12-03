/* Strona główna: wyszukiwarka, szyna kategorii, lista ofert, mapa, karuzela, tabela cen */
(function () {
  const $ = (sel) => document.querySelector(sel);
  const state = { city: "", service: "", open: false, today: false, auth: false, sort: "rating" };

  const citySelect = $("#f-city");
  const serviceSelect = $("#f-service");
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

  /* ---- stan z adresu URL (np. index.html?miasto=Kraków) ---- */
  const params = new URLSearchParams(location.search);
  state.city = params.get("miasto") || "";
  state.service = params.get("usluga") || "";
  citySelect.value = state.city;
  serviceSelect.value = state.service;

  /* ---- mapa ---- */
  let map = null;
  const markers = {};
  if (window.L) {
    map = L.map("map", { scrollWheelZoom: false }).setView([52.0, 19.2], 6);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
    SHOPS.forEach((shop) => {
      markers[shop.id] = L.marker([shop.lat, shop.lng], { icon: shopIcon(L), title: shop.name })
        .bindPopup(`<strong>${shop.name}</strong><br>${shop.address}<br><a href="serwis.html?id=${shop.id}">Zobacz serwis</a>`);
    });
  }

  /* ---- filtrowanie ---- */
  const priceKey = () => state.service || "przeglad";

  function filtered() {
    const res = SHOPS.filter((s) =>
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
      slot: (a, b) => slotOffset(a) - slotOffset(b) || b.rating - a.rating
    };
    return res.sort(sorters[state.sort]);
  }

  /* wiersz oferty — sygnały tylko kolorem odznak */
  function row(shop, ctx) {
    const k = priceKey();
    const open = isOpenNow(shop);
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
        <p class="offer-row__title">${shop.address}, ${shop.city}</p>
        ${shop.authorized.length || shop.dealer.length
          ? `<p class="offer-row__auth">${shop.authorized.map((a) => `<span class="badge-auth">${a}</span>`).join(" ")} ${shop.dealer.map((d) => `<span class="badge-dealer">Dealer ${d}</span>`).join(" ")}</p>`
          : `<p class="offer-row__sub">${services}</p>`}
      </div>
      <div class="offer-row__when">
        ${today ? `<span class="ribbon ribbon--today">Wolne dziś</span>` : `<span>Termin: ${slotText(shop)}</span>`}
        <span class="offer-row__open ${open ? "is-open" : ""}">${open ? "Otwarte teraz" : "Teraz zamknięte"}</span>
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

  function render() {
    const res = filtered();
    const k = priceKey();
    const ctx = {
      cheapest: res.length > 1 ? [...res].sort((a, b) => a.prices[k] - b.prices[k])[0].id : null,
      best: res.length > 1 ? [...res].sort((a, b) => b.rating - a.rating)[0].id : null
    };
    list.innerHTML = res.length
      ? res.map((s) => row(s, ctx)).join("")
      : `<li class="empty-state"><h3>Nie ma serwisu, który spełnia wszystkie filtry</h3>
           <p>Usuń „Otwarte teraz” lub „Wolne dziś” albo wybierz inne miasto.</p>
           <button type="button" class="btn btn-primary-ink" id="reset">Wyczyść filtry</button></li>`;

    const where = state.city ? `w mieście ${state.city}` : `w ${cities.length} miastach`;
    count.textContent = `${res.length} ${res.length === 1 ? "serwis" : "serwisów"} ${where}`;

    rail.querySelectorAll(".rail-item").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.service === state.service)));
    $("#f-open").setAttribute("aria-pressed", state.open);
    $("#f-today").setAttribute("aria-pressed", state.today);
    $("#f-auth").setAttribute("aria-pressed", state.auth);

    $("#active-filters").innerHTML =
      (state.city ? activeChip(state.city, "city") : "") +
      (state.service ? activeChip(SERVICES[state.service], "service") : "");

    if (map) {
      Object.values(markers).forEach((m) => m.remove());
      res.forEach((s) => markers[s.id].addTo(map));
      if (res.length) map.fitBounds(res.map((s) => [s.lat, s.lng]), { padding: [40, 40], maxZoom: 14 });
    }

    const p = new URLSearchParams();
    if (state.city) p.set("miasto", state.city);
    if (state.service) p.set("usluga", state.service);
    history.replaceState(null, "", p.toString() ? `?${p}` : location.pathname);
  }

  /* ---- zdarzenia ---- */
  $("#search-form").addEventListener("submit", (e) => {
    e.preventDefault();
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
  $("#f-sort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });

  $("#active-filters").addEventListener("click", (e) => {
    const b = e.target.closest("[data-clear]");
    if (!b) return;
    if (b.dataset.clear === "city") { state.city = ""; citySelect.value = ""; }
    else { state.service = ""; serviceSelect.value = ""; }
    render();
  });

  list.addEventListener("click", (e) => {
    if (e.target.id === "reset") {
      Object.assign(state, { city: "", service: "", open: false, today: false, auth: false });
      citySelect.value = serviceSelect.value = "";
      render();
    }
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
  carousel.innerHTML = [...SHOPS].sort((a, b) => b.rating - a.rating).map((s, i) => `
    <li class="product-card">
      <div class="product-card__tile">
        ${bikeImg(s, 'width="200" height="138"')}
        ${i < 3 ? `<span class="ribbon ribbon--top product-card__ribbon">Top ${i + 1}</span>`
                : slotOffset(s) === 0 ? `<span class="ribbon ribbon--today product-card__ribbon">Wolne dziś</span>` : ""}
        ${Saved.button(s, "icon-btn--card product-card__save")}
      </div>
      <div class="product-card__head">
        <h3><a class="stretched-link" href="serwis.html?id=${s.id}">${s.name}</a></h3>
        <span class="product-card__rating"><strong>${s.rating.toFixed(1).replace(".", ",")}</strong> <span aria-hidden="true">★</span><span class="visually-hidden">na 5</span></span>
      </div>
      <p class="product-card__price">Przegląd od ${formatPrice(s.prices.przeglad)}</p>
      <p class="product-card__meta">${s.city}, ${s.reviews} ${reviewsWord(s.reviews)}</p>
    </li>`).join("");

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

  render();
})();
