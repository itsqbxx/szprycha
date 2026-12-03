/* Dla serwisów: lista usług w formularzu + walidacja */
(function () {
  const form = document.getElementById("signup-form");
  const box = document.getElementById("s-services");
  const err = document.getElementById("s-services-error");
  const ok = document.getElementById("signup-success");

  box.innerHTML = Object.entries(SERVICES).map(([key, label]) => `
    <div class="form-check">
      <input class="form-check-input" type="checkbox" id="sv-${key}" name="services" value="${key}">
      <label class="form-check-label" for="sv-${key}">${label}</label>
    </div>`).join("");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const anyService = form.querySelectorAll('input[name="services"]:checked').length > 0;
    err.classList.toggle("d-none", anyService);
    form.classList.add("was-validated");

    if (!form.checkValidity() || !anyService) {
      const firstBad = form.querySelector(":invalid") || box.querySelector("input");
      firstBad.focus();
      return;
    }
    const name = document.getElementById("s-name").value;
    ok.textContent = `Dziękujemy! Zgłoszenie serwisu „${name}” wysłane. Oddzwonimy w ciągu dwóch dni roboczych.`;
    ok.classList.remove("d-none");
    ok.focus();
    form.reset();
    form.classList.remove("was-validated");
  });
})();
