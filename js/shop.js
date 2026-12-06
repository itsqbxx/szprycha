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
  $("#shop-actions").innerHTML = Saved.button(shop);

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

  /* zakładka „Amortyzacja” — tylko dla serwisów zawieszeń */
  if (shop.suspension) {
    const sp = shop.suspension;
    $("#tab-amort-item").classList.remove("d-none");
    $("#amort-meta").innerHTML =
      `<span class="filter-chip filter-chip--static">Marki: ${sp.brands.join(", ")}</span>
       <span class="filter-chip filter-chip--static">Gotowe w ${sp.days} ${sp.days === 1 ? "dzień" : sp.days < 5 ? "dni robocze" : "dni roboczych"}</span>`;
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
        <button type="button" class="btn btn-secondary-ink btn-sm offer-row__book" data-service="amortyzator" data-note="${v.label}">Zarezerwuj<span class="visually-hidden">: ${v.label}</span></button>
      </li>`;
    }).join("");
    if (location.hash === "#amortyzacja") bootstrap.Tab.getOrCreateInstance($("#tab-amort")).show();
  }

  /* godziny — dziś wyróżnione */
  const today = new Date().getDay();
  $("#shop-hours").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) =>
    `<tr class="${d === today ? "is-today" : ""}"><th scope="row">${DAYS[d]}${d === today ? " (dziś)" : ""}</th><td>${hoursText(shop.hours[d])}</td></tr>`
  ).join("");

  /* opinie */
  $("#shop-reviews").innerHTML = REVIEWS.map((r) => `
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

  /* ---- rezerwacja ---- */
  const form = $("#booking-form");
  const serviceSel = $("#b-service");
  const dateInput = $("#b-date");
  const timeSel = $("#b-time");
  const modal = bootstrap.Modal.getOrCreateInstance($("#booking-modal"));

  Object.keys(shop.prices).forEach((k) =>
    serviceSel.add(new Option(`${SERVICES[k]} — ${formatPrice(shop.prices[k])}`, k))
  );

  /* przycisk „Zarezerwuj” w wierszu cennika otwiera modal z wybraną naprawą */
  document.querySelector(".tab-content").addEventListener("click", (e) => {
    const b = e.target.closest(".offer-row__book");
    if (!b) return;
    serviceSel.value = b.dataset.service;
    if (b.dataset.note) $("#b-note").value = `${b.dataset.note}. `;
    modal.show(b);
  });

  const first = slotDate(shop);
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  dateInput.min = iso(first);
  dateInput.value = iso(first);

  function fillHours() {
    timeSel.length = 1;
    const d = dateInput.value ? new Date(dateInput.value + "T12:00") : null;
    const range = d && shop.hours[d.getDay()];
    dateInput.setCustomValidity(range ? "" : "closed");
    if (!range) return;
    for (let h = range[0]; h < range[1]; h++) timeSel.add(new Option(`${h}:00`, `${h}:00`));
  }
  dateInput.addEventListener("change", fillHours);
  fillHours();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    form.classList.add("was-validated");
    if (!form.checkValidity()) {
      form.querySelector(":invalid").focus();
      return;
    }
    const when = new Date(dateInput.value + "T12:00").toLocaleDateString("pl-PL", { weekday: "long", day: "numeric", month: "long" });
    $("#booking-toast-body").textContent =
      `${SERVICES[serviceSel.value]} w ${shop.name}: ${when}, ${timeSel.value}. Potwierdzenie przyjdzie SMS-em.`;
    modal.hide();
    bootstrap.Toast.getOrCreateInstance($("#booking-toast")).show();
    form.reset();
    form.classList.remove("was-validated");
    dateInput.value = iso(first);
    fillHours();
  });
})();
