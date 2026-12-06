/* Strona 404: najlepiej oceniane serwisy jako podpowiedź, dokąd przejść */
(function () {
  /* <base href> kieruje „#tresc” na stronę główną — link „Przejdź do treści” ma zostać na tej stronie */
  document.querySelector(".skip-link").href = location.href.split("#")[0] + "#tresc";

  const list = document.getElementById("nf-carousel");
  list.innerHTML = [...SHOPS].sort((a, b) => b.rating - a.rating).slice(0, 8).map((s) => productCard(s)).join("");
})();
