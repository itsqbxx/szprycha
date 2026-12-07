/* Serwis amortyzacji: porównanie cen wg usługi, marki, miasta i autoryzacji */
(function () {
  const $ = (sel) => document.querySelector(sel);
  const SHOPS_S = SHOPS.filter((s) => s.suspension);
  const state = { service: "widelec-50", brand: "", city: "", auth: false };

  const serviceSel = $("#s-service");
  const brandSel = $("#s-brand");
  const citySel = $("#s-city");

  /* listy wyboru pogrupowane wg części zawieszenia */
  Object.entries(SUSPENSION_PARTS).forEach(([part, partLabel]) => {
    const group = document.createElement("optgroup");
    group.label = partLabel;
    Object.entries(SUSPENSION_SERVICES).filter(([, v]) => v.part === part)
      .forEach(([key, v]) => group.appendChild(new Option(v.label, key)));
    serviceSel.appendChild(group);
  });
  SUSPENSION_BRANDS.forEach((b) => brandSel.add(new Option(b, b)));
  [...new Set(SHOPS_S.map((s) => s.city))].sort().forEach((c) => citySel.add(new Option(c, c)));

  /* stan z adresu, np. amortyzacja.html?marka=Fox */
  const params = new URLSearchParams(location.search);
  if (params.get("marka")) state.brand = params.get("marka");
  /* bez marki w adresie — marka amortyzacji z profilu „Mój rower” */
  else if (SUSPENSION_BRANDS.includes(Bike.get()?.fork)) state.brand = Bike.get().fork;
  if (SUSPENSION_SERVICES[params.get("usluga")]) state.service = params.get("usluga");
  serviceSel.value = state.service;
  brandSel.value = state.brand;

  /* czy serwis jest autoryzowany dla wybranej marki (albo dowolnej, gdy marki nie wybrano) */
  const isAuthorized = (shop, brand) =>
    shop.authorized.some((a) => SUSPENSION_BRANDS.some((b) => a.includes(b)) && (!brand || a.includes(brand)));

  function filtered() {
    return SHOPS_S.filter((s) =>
      s.suspension.prices[state.service] != null &&
      (!state.brand || s.suspension.brands.includes(state.brand)) &&
      (!state.city || s.city === state.city) &&
      (!state.auth || isAuthorized(s, state.brand))
    ).sort((a, b) => a.suspension.prices[state.service] - b.suspension.prices[state.service]);
  }

  function row(shop, cheapestId) {
    const price = shop.suspension.prices[state.service];
    const auth = shop.authorized.filter((a) => SUSPENSION_BRANDS.some((b) => a.includes(b)));
    const badges = [];
    if (shop.id === cheapestId) badges.push(`<span class="badge-tab badge-tab--lowest">Najniższa cena</span>`);
    if (isAuthorized(shop, state.brand)) badges.push(`<span class="badge-tab badge-tab--auth">Autoryzowany serwis${state.brand ? " " + state.brand : ""}</span>`);

    return `<li class="offer-row ${badges.length ? "has-badges" : ""}">
      ${badges.length ? `<div class="offer-row__badges">${badges.join("")}</div>` : ""}
      <span class="offer-row__img">${bikeImg(shop, 'width="72" height="50"')}</span>
      <div class="offer-row__shop">
        <h3><a class="stretched-link" href="serwis.html?id=${shop.id}#amortyzacja">${shop.name}</a></h3>
        ${ratingHtml(shop)}
      </div>
      <div class="offer-row__meta">
        <p class="offer-row__title">${shop.address}, ${shop.city}</p>
        <p class="offer-row__sub">Marki: ${shop.suspension.brands.map((b) => b === state.brand ? `<strong>${b}</strong>` : b).join(", ")}</p>
        ${auth.length ? `<p class="offer-row__auth">${auth.map((a) => `<span class="badge-auth">${a}</span>`).join(" ")}</p>` : ""}
      </div>
      <div class="offer-row__when">
        <span>Gotowe w ${workDays(shop.suspension.days)}</span>
        <span>Termin przyjęcia: ${slotText(shop)}</span>
      </div>
      <div class="offer-row__price">
        <strong>${formatPrice(price)}</strong>${ICONS.chevron}
        <span class="offer-row__price-label" aria-hidden="true">robocizna</span>
      </div>
      ${Saved.button(shop, "icon-btn--card offer-row__save")}
    </li>`;
  }

  function render() {
    const res = filtered();
    const cheapest = res.length > 1 ? res[0].id : null;
    $("#s-desc").textContent = SUSPENSION_SERVICES[state.service].desc;
    $("#susp-list").innerHTML = res.length
      ? res.map((s) => row(s, cheapest)).join("")
      : `<li class="empty-state"><h3>Żaden serwis nie spełnia tych warunków</h3>
          <p>Wybierz inną markę lub miasto albo wyłącz „Tylko autoryzowane serwisy”.</p>
          <button type="button" class="btn btn-primary-ink" id="s-reset">Wyczyść filtry</button></li>`;
    $("#susp-count").textContent = `${res.length} z ${SHOPS_S.length} serwisów zawieszeń`;
    $("#s-auth").setAttribute("aria-pressed", state.auth);
    document.querySelectorAll(".brand-chip").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.brand === state.brand)));
  }

  serviceSel.addEventListener("change", () => { state.service = serviceSel.value; render(); });
  brandSel.addEventListener("change", () => { state.brand = brandSel.value; render(); });
  citySel.addEventListener("change", () => { state.city = citySel.value; render(); });
  $("#s-auth").addEventListener("click", () => { state.auth = !state.auth; render(); });
  $("#susp-list").addEventListener("click", (e) => {
    if (e.target.id !== "s-reset") return;
    Object.assign(state, { brand: "", city: "", auth: false });
    brandSel.value = citySel.value = "";
    render();
  });

  /* tabela zakresu usług */
  $("#susp-scope").innerHTML = Object.entries(SUSPENSION_SERVICES).map(([key, v]) => {
    const vals = SHOPS_S.map((s) => s.suspension.prices[key]).filter((x) => x != null);
    return `<tr>
      <th scope="row">${v.label}</th>
      <td class="susp-table__desc">${v.desc}</td>
      <td>${formatPrice(Math.min(...vals))}–${formatPrice(Math.max(...vals))}</td>
      <td>${vals.length}</td>
    </tr>`;
  }).join("");

  /* marki: pigułki z liczbą serwisów, klik filtruje porównanie */
  $("#brand-list").innerHTML = SUSPENSION_BRANDS.map((b) => {
    const n = SHOPS_S.filter((s) => s.suspension.brands.includes(b)).length;
    const a = SHOPS_S.filter((s) => isAuthorized(s, b)).length;
    return `<li><button type="button" class="brand-chip" data-brand="${b}" aria-pressed="false">
      <strong>${b}</strong><span>${n} ${n === 1 ? "serwis" : n < 5 ? "serwisy" : "serwisów"}${a ? `, w tym ${a} ${a === 1 ? "autoryzowany" : "autoryzowane"}` : ""}</span>
    </button></li>`;
  }).join("");
  $("#brand-list").addEventListener("click", (e) => {
    const b = e.target.closest(".brand-chip");
    if (!b) return;
    state.brand = state.brand === b.dataset.brand ? "" : b.dataset.brand;
    brandSel.value = state.brand;
    render();
    $("#porownanie").scrollIntoView();
  });

  render();

  /* ---- kalkulator: co ile wypada serwis przy danej liczbie godzin jazdy w tygodniu ---- */
  const range = document.getElementById("hours-week");
  function every(serviceHours, perWeek) {
    const weeks = serviceHours / perWeek;
    if (weeks >= 50) return "raz w roku"; /* serwis i tak co najmniej raz w roku */
    if (weeks < 8) {
      const n = Math.round(weeks);
      return `co ok. ${n} ${plural(n, "tydzień", "tygodnie", "tygodni")}`;
    }
    const m = Math.round(weeks / 4.345);
    return m >= 12 ? "raz w roku" : `co ok. ${m} ${plural(m, "miesiąc", "miesiące", "miesięcy")}`;
  }
  function updateCalc() {
    const h = Number(range.value);
    document.getElementById("hours-week-value").textContent = `${h} h tygodniowo`;
    range.setAttribute("aria-valuetext", `${h} ${plural(h, "godzina", "godziny", "godzin")} tygodniowo`);
    document.getElementById("next-50").textContent = every(50, h);
    document.getElementById("next-200").textContent = every(200, h);
  }
  range.addEventListener("input", updateCalc);
  /* suwak startuje od godzin jazdy z profilu roweru */
  if (Bike.get()?.hours) range.value = Math.min(Number(range.max), Math.max(Number(range.min), Bike.get().hours));
  updateCalc();

  /* Twój rower: kiedy wypada następny serwis, licząc od ostatniego */
  const fullDate = (d) => d.toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" });
  function renderCalcBike() {
    const b = Bike.get();
    const el = document.getElementById("calc-bike");
    el.hidden = !b?.fork;
    if (el.hidden) return;
    const next = Bike.next(b);
    const name = escapeHtml(Bike.label(b));
    if (!next) {
      el.innerHTML = `Twój rower: ${name}. Dodaj datę ostatniego serwisu amortyzacji, a policzymy, kiedy wypada następny. <button type="button" class="link-btn" data-bike-open>Uzupełnij</button>`;
      return;
    }
    const now = new Date();
    const when = (h) => (next[h] < now ? `<strong class="is-due">zaległy od ${fullDate(next[h])}</strong>` : `ok. ${fullDate(next[h])}`);
    const upcoming = [50, 200].find((h) => next[h] >= now);
    el.innerHTML = `Twój rower: ${name}. Serwis 50 h ${when(50)}, serwis 200 h ${when(200)}.
      ${upcoming ? `<button type="button" class="link-btn" data-bike-remind="${upcoming}">Przypomnij o serwisie ${upcoming} h</button>` : ""}`;
  }
  renderCalcBike();
  document.addEventListener("szprycha:bike", renderCalcBike);

  /* przypomnienie w kalendarzu: dzień, w którym przy tej liczbie godzin wypada serwis (najpóźniej za rok) */
  document.querySelector(".interval-calc").addEventListener("click", (e) => {
    const own = e.target.closest("[data-bike-remind]");
    if (own) {
      if (Bike.remind(own.dataset.bikeRemind)) {
        document.getElementById("calc-status").textContent = "Plik przypomnienia pobrany. Otwórz go, żeby dodać do kalendarza.";
      }
      return;
    }
    const b = e.target.closest("[data-remind]");
    if (!b) return;
    const service = Number(b.dataset.remind);
    const h = Number(range.value);
    const date = new Date();
    date.setDate(date.getDate() + Math.min(365, Math.round((service / h) * 7)));
    const url = new URL("amortyzacja.html#porownanie", location.href).href;
    Calendar.reminder({
      date, url,
      name: `szprycha-serwis-${service}h.ics`,
      title: `Pora na serwis ${service} h zawieszenia`,
      description: `Przy ${h} h jazdy w tygodniu serwis ${service} h wypada ${every(service, h)}. Porównaj ceny: ${url}`
    });
    document.getElementById("calc-status").textContent =
      `Plik przypomnienia na ${date.toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" })} pobrany. Otwórz go, żeby dodać do kalendarza.`;
  });
})();
