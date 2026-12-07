/* Dla serwisów: walidacja formularza zgłoszenia (lista usług jest w HTML) */
(function () {
  const form = document.getElementById("signup-form");
  const box = document.getElementById("s-services");
  const err = document.getElementById("s-services-error");
  const ok = document.getElementById("signup-success");
  const anyService = () => box.querySelector("input:checked") !== null;

  /* komunikat znika, gdy tylko ktoś zaznaczy usługę */
  box.addEventListener("change", () => { if (anyService()) err.textContent = ""; });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const servicesOk = anyService();
    err.textContent = servicesOk ? "" : "Zaznacz co najmniej jedną usługę.";
    form.classList.add("was-validated");

    if (!form.checkValidity() || !servicesOk) {
      /* fokus na pierwszym błędzie w kolejności formularza */
      /* sam :invalid łapie też <fieldset> z błędnym polem, a fieldsetu nie da się sfokusować */
      const firstInvalid = form.querySelector("input:invalid, select:invalid, textarea:invalid");
      const servicesFirst = !servicesOk && (!firstInvalid || (box.compareDocumentPosition(firstInvalid) & Node.DOCUMENT_POSITION_FOLLOWING));
      (servicesFirst ? box.querySelector("input") : firstInvalid).focus();
      return;
    }
    const name = document.getElementById("s-name").value.trim();
    ok.textContent = `Dziękujemy! Zgłoszenie serwisu „${name}” wysłane. Oddzwonimy w ciągu dwóch dni roboczych.`;
    ok.classList.remove("d-none");
    ok.focus();
    form.reset();
    form.classList.remove("was-validated");
  });
})();
