/* Karta serwisu: dane z ?id=..., cennik, godziny, opinie, rezerwacja */
(function () {
  const $ = (sel) => document.querySelector(sel);
  const id = new URLSearchParams(location.search).get("id");
  const shop = SHOPS.find((s) => s.id === id) || SHOPS[0];

  document.title = `${shop.name}, ${shop.city} — Szprycha`;
  $("#shop-name").textContent = shop.name;
  $("#bc-name").textContent = shop.name;
  $("#bc-city").textContent = shop.city;
  $("#bc-city").href = `index.html?miasto=${encodeURIComponent(shop.city)}#wyniki`;
  $("#shop-rating").innerHTML = ratingHtml(shop);
  $("#shop-about").textContent = shop.about;
  $("#shop-address").textContent = `${shop.address}, ${shop.city}`;
  $("#shop-phone").textContent = shop.phone;
  $("#shop-phone").href = `tel:${shop.phone.replace(/\s/g, "")}`;
  $("#shop-slot").textContent = slotText(shop);

  /* cennik + porównanie z innymi serwisami */
  $("#shop-prices").innerHTML = Object.entries(shop.prices).map(([key, price]) => {
    const others = SHOPS.map((s) => s.prices[key]).filter((v) => v != null);
    const avg = others.reduce((a, b) => a + b, 0) / others.length;
    const diff = Math.round(((price - avg) / avg) * 100);
    let cls = "cmp--avg", txt = "w okolicach średniej";
    if (diff <= -8) { cls = "cmp--low"; txt = `${Math.abs(diff)}% taniej niż średnio`; }
    if (diff >= 8)  { cls = "cmp--high"; txt = `${diff}% drożej niż średnio`; }
    return `<tr><th scope="row">${SERVICES[key]}</th><td>${formatPrice(price)}</td><td><span class="cmp ${cls}">${txt}</span></td></tr>`;
  }).join("");

  /* godziny — dziś wyróżnione */
  const today = new Date().getDay();
  const order = [1, 2, 3, 4, 5, 6, 0];
  $("#shop-hours").innerHTML = order.map((d) =>
    `<tr class="${d === today ? "is-today" : ""}"><th scope="row">${DAYS[d]}${d === today ? " (dziś)" : ""}</th><td>${hoursText(shop.hours[d])}</td></tr>`
  ).join("");

  /* opinie */
  $("#shop-reviews").innerHTML = REVIEWS.map((r) => `
    <article class="review">
      <header>
        <h3>${r.author}</h3>
        <p class="review__meta"><span class="review__stars" aria-label="Ocena ${r.rating} na 5">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</span>
        <time datetime="${r.date}">${new Date(r.date).toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" })}</time></p>
      </header>
      <blockquote><p>${r.text}</p></blockquote>
    </article>`).join("");

  /* mini mapa */
  if (window.L) {
    const map = L.map("mini-map", { scrollWheelZoom: false, zoomControl: false }).setView([shop.lat, shop.lng], 15);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
    L.marker([shop.lat, shop.lng], { icon: shopIcon(L), title: shop.name }).addTo(map);
  }

  /* ---- rezerwacja ---- */
  const form = $("#booking-form");
  const serviceSel = $("#b-service");
  const dateInput = $("#b-date");
  const timeSel = $("#b-time");

  Object.keys(shop.prices).forEach((k) =>
    serviceSel.add(new Option(`${SERVICES[k]} — ${formatPrice(shop.prices[k])}`, k))
  );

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
      `${SERVICES[serviceSel.value]} w ${shop.name}: ${when}, ${timeSel.value}. Potwierdzenie wyślemy SMS-em.`;
    bootstrap.Modal.getInstance($("#booking-modal")).hide();
    bootstrap.Toast.getOrCreateInstance($("#booking-toast")).show();
    form.reset();
    form.classList.remove("was-validated");
    dateInput.value = iso(first);
    fillHours();
  });
})();
