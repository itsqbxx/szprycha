/* Strona główna: wyszukiwarka, lista, mapa, tabela cen */
(function () {
  const $ = (sel) => document.querySelector(sel);
  const state = { city: "", service: "", open: false, sort: "rating" };

  const citySelect = $("#f-city");
  const serviceSelect = $("#f-service");
  const chips = $("#chips");
  const list = $("#service-list");
  const count = $("#results-count");

  /* ---- wypełnienie formularza ---- */
  [...new Set(SHOPS.map((s) => s.city))].sort().forEach((city) => {
    citySelect.add(new Option(city, city));
  });
  Object.entries(SERVICES).forEach(([key, label]) => {
    serviceSelect.add(new Option(label, key));
  });

  chips.innerHTML =
    `<button type="button" class="chip" data-service="" aria-pressed="true">Wszystko</button>` +
    Object.entries(SERVICES)
      .map(([key, label]) => `<button type="button" class="chip" data-service="${key}" aria-pressed="false">${label}</button>`)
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
  function filtered() {
    const res = SHOPS.filter((s) =>
      (!state.city || s.city === state.city) &&
      (!state.service || s.prices[state.service] != null) &&
      (!state.open || isOpenNow(s))
    );
    const priceKey = state.service || "przeglad";
    const sorters = {
      rating: (a, b) => b.rating - a.rating,
      price: (a, b) => (a.prices[priceKey] ?? 1e9) - (b.prices[priceKey] ?? 1e9),
      slot: (a, b) => slotOffset(a) - slotOffset(b) || b.rating - a.rating
    };
    return res.sort(sorters[state.sort]);
  }

  function card(shop) {
    const key = state.service || "przeglad";
    const label = SERVICES[key];
    const open = isOpenNow(shop);
    const specialties = Object.keys(shop.prices).map((k) => `<li>${SERVICES[k]}</li>`).join("");
    return `<li class="shop" data-id="${shop.id}">
      <article aria-labelledby="t-${shop.id}">
        <header class="shop__head">
          <h3 id="t-${shop.id}"><a href="serwis.html?id=${shop.id}">${shop.name}</a></h3>
          ${ratingHtml(shop)}
        </header>
        <p class="shop__addr">${shop.address}, ${shop.city}
          <span class="status ${open ? "status--open" : ""}">${open ? "otwarte teraz" : "teraz zamknięte"}</span>
        </p>
        <ul class="tags" aria-label="Usługi">${specialties}</ul>
        <dl class="shop__facts">
          <div><dt>${label}</dt><dd>${formatPrice(shop.prices[key])}</dd></div>
          <div><dt>Wolny termin</dt><dd class="${slotOffset(shop) === 0 ? "is-today" : ""}">${slotText(shop)}</dd></div>
        </dl>
        <a class="btn btn-outline-ink btn-sm shop__cta" href="serwis.html?id=${shop.id}">Zobacz serwis<span class="visually-hidden"> ${shop.name}</span></a>
      </article>
    </li>`;
  }

  function render() {
    const res = filtered();
    list.innerHTML = res.length
      ? res.map(card).join("")
      : `<li class="empty"><p><strong>Brak serwisów dla tych filtrów.</strong></p>
           <p>Wyłącz „Otwarte teraz” albo wybierz inne miasto.</p>
           <button type="button" class="btn btn-outline-ink btn-sm" id="reset">Wyczyść filtry</button></li>`;
    count.textContent = `Znaleziono: ${res.length}`;

    chips.querySelectorAll(".chip").forEach((c) =>
      c.setAttribute("aria-pressed", String(c.dataset.service === state.service))
    );

    if (map) {
      Object.values(markers).forEach((m) => m.remove());
      res.forEach((s) => markers[s.id].addTo(map));
      if (res.length) map.fitBounds(res.map((s) => [s.lat, s.lng]), { padding: [40, 40], maxZoom: 14 });
    }

    const params = new URLSearchParams();
    if (state.city) params.set("miasto", state.city);
    if (state.service) params.set("usluga", state.service);
    history.replaceState(null, "", params.toString() ? `?${params}` : location.pathname);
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

  chips.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    state.service = chip.dataset.service;
    serviceSelect.value = state.service;
    render();
  });

  $("#f-open").addEventListener("change", (e) => { state.open = e.target.checked; render(); });
  $("#f-sort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });

  list.addEventListener("click", (e) => {
    if (e.target.id === "reset") {
      Object.assign(state, { city: "", service: "", open: false });
      citySelect.value = serviceSelect.value = "";
      $("#f-open").checked = false;
      render();
    }
  });

  /* podświetlenie pinezki po najechaniu na kartę */
  list.addEventListener("mouseover", (e) => {
    const li = e.target.closest(".shop");
    if (li && markers[li.dataset.id]) markers[li.dataset.id].openPopup();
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

  $("#wyniki-title").setAttribute("tabindex", "-1");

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
      <td class="range-cell" aria-hidden="true">
        <span class="range" style="--from:${(min / maxAll) * 100}%; --to:${(max / maxAll) * 100}%; --avg:${(avg / maxAll) * 100}%"></span>
      </td>
    </tr>`;
  }).join("");

  render();
})();
