/* Wirtualny mechanik: rozmowa o objawach (tekstem albo głosem) -> naprawy z cennika Szprychy.
   Odpowiedzi pisze model DeepSeek przez serwer pośredniczący z katalogu ai-proxy/: klucz API
   leży tylko tam, w sekrecie, a strona go nie zna. Bez serwera albo gdy AI nie odpowiada,
   odpowiada wbudowana baza objawów. Pod spodem lista kontrolna przed sezonem z kosztorysem. */
(function () {
  const $ = (sel) => document.querySelector(sel);

  const CHAT_STORE = "szprycha-czat"; /* rozmowa do zamknięcia karty */
  const NOTE_STORE = "szprycha-opis"; /* opis trafia do pola „Co się dzieje z rowerem?” w rezerwacji */
  /* klucz z dawnych „Ustawień AI” nie jest już potrzebny: znika z przeglądarki */
  sessionStorage.removeItem("szprycha-deepseek-klucz");
  localStorage.removeItem("szprycha-deepseek-klucz");

  const chat = $("#czat");
  const log = $("#chat-log");
  const form = $("#chat-form");
  const input = $("#chat-input");
  const alertBox = $("#chat-error");
  const status = $("#chat-status");
  const presence = $("#chat-presence");
  const resetBtn = $("#chat-reset");
  const IDLE = presence.textContent;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  /* adres serwera pośredniczącego (Cloudflare Worker) z atrybutu data-ai-proxy */
  const proxyUrl = () => (chat.dataset.aiProxy || "").trim();
  const clip = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
  const listPl = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} i ${a[a.length - 1]}`);

  const WHEEL = `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="15" fill="none" stroke="currentColor" stroke-width="3.5"/><circle cx="24" cy="24" r="3.5" fill="currentColor"/><path d="M24 11v26M11 24h26M14.8 14.8l18.4 18.4M33.2 14.8 14.8 33.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;

  /* ---- baza objawów: rdzenie słów po normalizeText (małe litery, bez polskich znaków) ---- */
  const RULES = [
    { key: "hamulce", urgent: true, about: "hamulce",
      why: "Pisk, słabe hamowanie albo klamka dochodząca do kierownicy to zwykle zużyte klocki, zabrudzona tarcza albo powietrze w układzie hydraulicznym.",
      tip: "Zajrzyj w szczelinę zacisku: każdy klocek powinien mieć co najmniej 1,5 mm okładziny.",
      words: ["hamul", "hamuj", "hamow", "klock", "tarcz", "piszcz", "pisk", "klamk", "odpowietrz", "zacisk", "okladzin"] },
    { key: "naped", about: "napęd",
      why: "Przeskakujący łańcuch, opornie wchodzące biegi albo trzaski przy pedałowaniu oznaczają zużyty albo rozregulowany napęd.",
      tip: "Odciągnij łańcuch od przedniej zębatki: jeśli odchodzi tak, że widać pół zęba, jest rozciągnięty i do wymiany.",
      words: ["lancuch", "przeskak", "skacze", "spada", "bieg", "przerzut", "manetk", "zebat", "kaset", "korb", "suport", "zgrzyt", "chrzest", "trzask", "pedalow", "zardzew", "rdz"] },
    { key: "detka", about: "dętkę albo oponę",
      why: "Uciekające powietrze to zwykle przebita dętka, uszkodzony wentyl albo zużyta opona. Wymiana trwa kilkanaście minut.",
      tip: "Napompuj koło i nasłuchuj syczenia. Dziurę w dętce najłatwiej znaleźć w misce z wodą, po bąbelkach.",
      words: ["gum", "kapc", "kapec", "flak", "przebi", "detk", "opon", "wentyl", "dziur", "gwozd", "szklo", "tubeless", "bieznik"],
      /* „ucieka powietrze” z amortyzatora to nie dętka */
      weak: ["powietrz", "cisnien", "pompk", "pompow"], unless: "amortyzator" },
    { key: "kola", about: "koło",
      why: "Bicie koła na boki, luźna szprycha albo luz na piaście: koło trzeba wycentrować i sprawdzić naciąg szprych.",
      tip: "Zakręć kołem i patrz na obręcz przy klockach: jeśli raz się zbliża, a raz oddala, koło bije na boki.",
      words: ["centr", "bije", "bicie", "osemk", "szprych", "obrecz", "piast", "krzyw", "chwiej", "kolys"] },
    { key: "amortyzator", about: "amortyzator",
      why: "Olej na goleniach, stuki przy dobiciu albo widelec, który nie wraca do pełnego skoku, to znak, że czas na serwis zawieszenia.",
      tip: "Przetrzyj golenie do sucha i ugnij widelec kilka razy: świeży olej znaczy, że uszczelki puściły.",
      words: ["amortyz", "widel", "goleni", "dobij", "dobic", "skok", "zawiesz", "tlumik", "wyciek", "ciekn", "sztyc", "dropper", "stuk"] },
    { key: "ebike", about: "układ elektryczny e-bike’a",
      why: "Błąd na wyświetlaczu, słabnące wspomaganie albo bateria, która szybko się rozładowuje, to sprawa dla diagnostyki e-bike.",
      tip: "Zapisz kod błędu z wyświetlacza i sprawdź, czy bateria pewnie siedzi w gnieździe.",
      words: ["ebike", "e-bike", "elektry", "silnik", "bater", "akumul", "wspomag", "wyswietl", "zasieg", "ladowa", "laduje", "czujnik", "bosch", "steps"] },
    { key: "przeglad", about: "ogólny stan roweru",
      why: "Rower po zimie, po zakupie albo wydający trudne do namierzenia dźwięki najlepiej oddać na przegląd: mechanik sprawdzi wszystko naraz.",
      tip: "Zaciśnij przedni hamulec i bujnij rowerem w przód i w tył: stuk przy kierownicy oznacza luz na sterach.",
      words: ["przeglad", "sezon", "zim", "piwnic", "stal", "kupil", "kupion", "uzywan", "skrzyp", "trzeszcz", "dzwiek", "halas", "luz", "ster", "kierownic", "smar", "regul", "dawno"] }
  ];
  const rule = (key) => RULES.find((r) => r.key === key);

  const CHIPS = ["Piszczą hamulce", "Łańcuch przeskakuje", "Uchodzi powietrze z koła", "Koło bije na boki",
    "Olej na goleniach widelca", "Błąd na wyświetlaczu e-bike", "Rower stał całą zimę"];

  /* które naprawy pasują do tekstu: hamulce (bezpieczeństwo) zawsze pierwsze, potem według liczby trafień */
  function analyse(text) {
    const tokens = text.split(/[^\p{L}\p{N}-]+/u).filter(Boolean).map((w) => ({ w, n: normalizeText(w) }));
    const found = {};
    RULES.forEach((r) => {
      const hits = tokens.filter((t) => r.words.some((st) => t.n.startsWith(st))).map((t) => t.w);
      found[r.key] = { r, hits, weak: tokens.filter((t) => r.weak?.some((st) => t.n.startsWith(st))).map((t) => t.w) };
    });
    RULES.forEach((r) => {
      const f = found[r.key];
      if (f.weak.length && !(r.unless && found[r.unless].hits.length)) f.hits = f.hits.concat(f.weak);
    });
    return RULES
      .map((r) => found[r.key])
      .filter((f) => f.hits.length)
      .sort((a, b) => Number(Boolean(b.r.urgent)) - Number(Boolean(a.r.urgent)) || b.hits.length - a.hits.length)
      .slice(0, 3)
      .map((f) => ({ key: f.r.key, why: f.r.why, urgent: Boolean(f.r.urgent), matched: [...new Set(f.hits.map((h) => h.toLocaleLowerCase("pl")))].slice(0, 4) }));
  }

  /* ---- ceny: od–do, ile serwisów zrobi od ręki, najtańszy serwis na całą listę ---- */
  function priceInfo(key) {
    const offered = SHOPS.filter((s) => s.prices[key] != null);
    const prices = offered.map((s) => s.prices[key]);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const now = offered.filter((s) => (s.turnaround[key] ?? 0) === 0).length;
    const range = min === max ? formatPrice(min) : `od ${formatPrice(min)} do ${formatPrice(max)}`;
    return `${range}, ${now ? `od ręki w ${now} ${plural(now, "serwisie", "serwisach", "serwisach")}` : `w ${offered.length} ${plural(offered.length, "serwisie", "serwisach", "serwisach")}`}`;
  }
  const cheapest = (keys) => SHOPS.filter((s) => Quote.covers(s, keys)).sort((a, b) => Quote.total(a, keys) - Quote.total(b, keys))[0];
  const totalLabel = (n) => (n === 1 ? "Najtaniej" : n === 2 ? "Obie naprawy najtaniej" : `Wszystkie ${Quote.count(n)} najtaniej`);

  /* ======================================================================
     Rozmowa
     ====================================================================== */
  let turns = load();
  let busy = false;
  let epoch = 0; /* „Nowa rozmowa” w trakcie pisania odpowiedzi: spóźniona odpowiedź przepada */

  function load() {
    try {
      const data = JSON.parse(sessionStorage.getItem(CHAT_STORE));
      if (!Array.isArray(data)) return [];
      return data.filter((t) => (t.who === "user" && typeof t.text === "string")
        || (t.who === "bot" && t.reply && typeof t.reply.text === "string" && Array.isArray(t.reply.items)
          && t.reply.items.every((i) => Object.hasOwn(SERVICES, i.key))));
    } catch { return []; }
  }
  const save = () => sessionStorage.setItem(CHAT_STORE, JSON.stringify(turns.slice(-30)));
  const userTexts = () => turns.filter((t) => t.who === "user").map((t) => t.text);

  /* ---- odpowiedź z bazy objawów ---- */
  function localReply() {
    const said = userTexts();
    const fresh = analyse(said[said.length - 1]);
    const items = analyse(said.join(" "));
    if (!items.length) {
      return {
        text: "Nie rozpoznaję w tym opisie konkretnej usterki. Jeśli nie wiesz, od czego zacząć, przegląd ogólny sprawdzi cały rower naraz.",
        items: [{ key: "przeglad", why: rule("przeglad").why, urgent: false, matched: [] }],
        tip: "",
        question: "Co dokładnie słychać albo czuć i kiedy: przy hamowaniu, przy zmianie biegów, a może na nierównościach?"
      };
    }
    const abouts = listPl(items.map((i) => rule(i.key).about));
    if (!fresh.length) {
      return {
        text: `W tej wiadomości nie wyłapałem nowego objawu. Z całej rozmowy nadal wychodzi mi, że chodzi o ${abouts}. Jeśli to coś innego, opisz, co słychać albo czuć.`,
        items: [], keys: items.map((i) => i.key), tip: "", question: ""
      };
    }
    const lead = items.length === 1
      ? `Z tego, co piszesz, najpewniej chodzi o ${abouts}.`
      : `Z tego, co piszesz, chodzi pewnie o kilka rzeczy naraz: ${abouts}.`;
    const urgent = items.some((i) => i.urgent) ? " Z hamulcami nie zwlekaj: jeśli nie łapią pewnie, nie wsiadaj na rower." : "";
    const more = items.length === 1 ? " Niżej masz naprawę, która to załatwi, i jej cenę." : " Niżej rozpisałem naprawy z cenami.";
    return { text: lead + urgent + more, items, tip: rule(items[0].key).tip, question: "" };
  }

  /* ---- odpowiedź AI: serwer pośredniczący -> DeepSeek, tryb JSON ---- */
  const AI_ERRORS = {
    402: "skończyły się środki na koncie AI",
    413: "wiadomość była za długa",
    429: "do AI trafiło naraz za dużo pytań",
    timeout: "AI nie odpowiedziało w 30 sekund",
    network: "nie udało się połączyć z AI",
    other: "AI chwilowo nie działa"
  };

  /* odpowiedź modelu zawężona do napraw z cennika; tekst zawsze wstawiany jako tekst, nie HTML */
  function parseAi(content) {
    if (typeof content !== "string" || !content.trim()) return null;
    let data;
    try { data = JSON.parse(content); } catch { return null; }
    if (!data || typeof data !== "object") return null;
    const seen = new Set();
    const items = (Array.isArray(data.naprawy) ? data.naprawy : [])
      .filter((n) => n && Object.hasOwn(SERVICES, n.usluga) && !seen.has(n.usluga) && seen.add(n.usluga))
      .slice(0, 3)
      .map((n) => ({ key: n.usluga, why: clip(n.powod, 220) || rule(n.usluga).why, urgent: n.pilne === true, matched: [] }));
    const text = clip(data.odpowiedz, 600);
    if (!text && !items.length) return null;
    return {
      text: text || `Najpewniej chodzi o ${listPl(items.map((i) => rule(i.key).about))}.`,
      items, tip: clip(data.porada, 300), question: clip(data.pytanie, 240)
    };
  }

  /* ostatnie wiadomości w formacie dla modelu; odpowiedzi mechanika jako JSON, jak je pisze model */
  function apiMessages() {
    const msgs = turns.slice(-10).map((t) => (t.who === "user"
      ? { role: "user", content: t.text }
      : { role: "assistant", content: t.raw || JSON.stringify({ odpowiedz: t.reply.text, naprawy: t.reply.items.map((i) => ({ usluga: i.key, powod: i.why, pilne: i.urgent })), porada: t.reply.tip, pytanie: t.reply.question }) }));
    while (msgs.length && msgs[0].role !== "user") msgs.shift();
    return msgs;
  }

  async function askAi(attempt = 1) {
    const bike = Bike.get();
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 30000);
    let res;
    try {
      res = await fetch(proxyUrl(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages(), bike: bike ? Bike.label(bike) : "" }),
        signal: ctrl.signal
      });
    } catch (e) {
      throw new Error(e.name === "AbortError" ? AI_ERRORS.timeout : AI_ERRORS.network);
    } finally {
      clearTimeout(timer);
    }
    if (!res.ok) throw new Error(AI_ERRORS[res.status] || AI_ERRORS.other);
    const json = await res.json().catch(() => null);
    const content = json?.choices?.[0]?.message?.content;
    const reply = parseAi(content);
    if (reply) return { reply, raw: content };
    /* pusta albo ucięta odpowiedź zdarza się przy dużym ruchu — jedna ponowna próba */
    if (attempt < 2) return askAi(attempt + 1);
    throw new Error("AI zwróciło niepełną odpowiedź");
  }

  /* ======================================================================
     Wygląd wiadomości. Odpowiedź pojawia się słowo po słowie, potem karty:
     każdy element dostaje opóźnienie --d; „msg--still” (odtworzona rozmowa) bez animacji
     ====================================================================== */
  function timeline(still) {
    let t = 0;
    const at = (ms) => (still ? "" : ` style="--d:${Math.round(ms)}ms"`);
    return {
      /* dymek z tekstem: najpierw dymek, potem słowa, razem najwyżej ok. 1 s */
      bubble(text, prefix = "") {
        const start = t;
        const parts = escapeHtml(text).split(/(\s+)/);
        const n = parts.filter((x) => x.trim()).length || 1;
        const step = Math.min(34, 1000 / n);
        let i = 0;
        const html = parts.map((x) => (x.trim() ? `<span class="w"${at(start + 90 + i++ * step)}>${x}</span>` : x)).join("");
        t = start + 90 + n * step + 120;
        return `<p class="msg__bubble rise"${at(start)}>${prefix}${html}</p>`;
      },
      next(gap = 110) {
        const d = t;
        t += gap;
        return at(d);
      }
    };
  }

  const SR_BOT = '<span class="visually-hidden">Mechanik: </span>';
  const TYPING = `<div class="msg msg--bot msg--typing" aria-hidden="true"><span class="msg__avatar">${WHEEL}</span><div class="msg__stack"><p class="msg__bubble typing"><span></span><span></span><span></span></p></div></div>`;

  function greetingHtml(still, withChips) {
    const tl = timeline(still);
    const bike = Bike.get();
    const lines = [
      "Cześć! Jestem wirtualnym mechanikiem Szprychy. Opisz, co się dzieje z rowerem: co słychać, co czuć i kiedy to się dzieje. Podpowiem, co mogło się zepsuć, ile kosztuje naprawa i gdzie ją zrobić.",
      "Pamiętaj, że to tylko podpowiedź na podstawie opisu. Prawdziwa przyczyna może być zupełnie inna, a pewność da dopiero mechanik w serwisie."
    ];
    if (bike && proxyUrl()) lines.push(`Widzę Twój rower: ${Bike.label(bike)}. Wezmę go pod uwagę.`);
    return `<div class="msg msg--bot${still ? " msg--still" : ""}">
      <span class="msg__avatar" aria-hidden="true">${WHEEL}</span>
      <div class="msg__stack">
        ${lines.map((l, i) => tl.bubble(l, i ? "" : SR_BOT)).join("")}
        ${withChips ? `<div class="chat-quick" id="chat-quick" role="group" aria-label="Częste problemy">
          ${CHIPS.map((c) => `<button type="button" class="filter-chip rise"${tl.next(60)} data-say="${c}">${c}</button>`).join("")}
        </div>` : ""}
      </div>
    </div>`;
  }

  const userHtml = (text, still) =>
    `<div class="msg msg--user${still ? " msg--still" : ""}"><p class="msg__bubble"><span class="visually-hidden">Ty: </span>${escapeHtml(text)}</p></div>`;

  function sourceText(turn) {
    if (turn.source === "ai") return "Odpowiedź AI (DeepSeek). Może się mylić.";
    return turn.reason ? `Z bazy objawów Szprychy, bo ${escapeHtml(turn.reason)}.` : "Z bazy objawów Szprychy.";
  }

  function botHtml(turn, still) {
    const r = turn.reply;
    const tl = timeline(still);
    const keys = r.items.length ? r.items.map((i) => i.key) : (r.keys || []).filter((k) => Object.hasOwn(SERVICES, k));
    const best = keys.length ? cheapest(keys) : null;
    const fork = Bike.get()?.fork;
    return `<div class="msg msg--bot${still ? " msg--still" : ""}">
      <span class="msg__avatar" aria-hidden="true">${WHEEL}</span>
      <div class="msg__stack">
        ${tl.bubble(r.text, SR_BOT)}
        ${r.items.length ? `<ol class="fix-list">${r.items.map((i) => `
          <li class="fix rise"${tl.next()}>
            <p class="fix__name"><strong>${SERVICES[i.key]}</strong>${i.urgent ? ' <span class="badge-tab badge-tab--urgent">Pilne</span>' : ""}</p>
            <p class="fix__why">${escapeHtml(i.why)}</p>
            ${i.matched?.length ? `<p class="fix__found">Wyłapane w opisie: ${i.matched.map((w) => `„${escapeHtml(w)}”`).join(", ")}</p>` : ""}
            <p class="fix__price">${priceInfo(i.key)}</p>
          </li>`).join("")}</ol>` : ""}
        ${r.tip ? `<p class="msg__bubble rise"${tl.next()}><strong>Sprawdź sam:</strong> ${escapeHtml(r.tip)}</p>` : ""}
        ${keys.length ? `<div class="msg__offer rise"${tl.next()}>
          ${best ? `<p class="msg__total"><span>${totalLabel(keys.length)}: <a href="serwis.html?id=${best.id}" data-keep-note>${escapeHtml(best.name)}</a></span><strong>${formatPrice(Quote.total(best, keys))}</strong></p>` : ""}
          <div class="msg__buttons">
            <a class="btn btn-primary-ink" href="index.html?usluga=${keys.join(",")}#wyniki" data-keep-note>${keys.length > 1 ? "Porównaj serwisy" : "Znajdź serwis"}</a>
            ${keys.includes("amortyzator") ? `<a class="btn btn-secondary-ink" href="amortyzacja.html${fork ? `?marka=${encodeURIComponent(fork)}` : ""}#porownanie">Serwis amortyzacji</a>` : ""}
          </div>
        </div>` : ""}
        ${r.question ? tl.bubble(r.question) : ""}
        <p class="msg__source rise"${tl.next()}>${sourceText(turn)}</p>
      </div>
    </div>`;
  }

  function append(html) {
    log.insertAdjacentHTML("beforeend", html);
    return log.lastElementChild;
  }
  const behavior = () => (reduceMotion.matches ? "auto" : "smooth");
  const scrollToEnd = () => log.scrollTo({ top: log.scrollHeight, behavior: behavior() });
  /* długa odpowiedź: przewiń do jej początku, żeby czytać od góry */
  const scrollToMessage = (el) => log.scrollTo({ top: Math.min(el.offsetTop - 12, log.scrollHeight - log.clientHeight), behavior: behavior() });

  function showAlert(text) {
    alertBox.textContent = text;
    alertBox.hidden = false;
  }
  function hideAlert() {
    alertBox.hidden = true;
    alertBox.textContent = "";
    input.removeAttribute("aria-invalid");
  }

  function setBusy(on) {
    busy = on;
    chat.classList.toggle("is-busy", on);
    presence.textContent = on ? "pisze…" : IDLE;
    status.textContent = on ? "Mechanik pisze odpowiedź." : "";
  }

  async function send(raw) {
    const text = raw.trim().slice(0, 600);
    if (busy) return;
    if (!text) {
      showAlert("Napisz kilka słów: co słychać, co czuć albo kiedy to się dzieje.");
      input.setAttribute("aria-invalid", "true");
      input.focus();
      return;
    }
    hideAlert();
    $("#chat-quick")?.remove();
    input.value = "";
    autosize();
    const my = epoch;
    turns.push({ who: "user", text });
    save();
    append(userHtml(text));
    resetBtn.hidden = false;
    setBusy(true);
    const typing = append(TYPING);
    scrollToEnd();
    const started = performance.now();
    let turn;
    if (proxyUrl()) {
      try {
        const { reply, raw: content } = await askAi();
        turn = { who: "bot", reply, raw: content, source: "ai" };
      } catch (err) {
        turn = { who: "bot", reply: localReply(), source: "local", reason: err.message };
      }
    } else {
      turn = { who: "bot", reply: localReply(), source: "local" };
    }
    /* krótka chwila „pisania”, żeby odpowiedź nie mignęła */
    const wait = (reduceMotion.matches ? 200 : 800) - (performance.now() - started);
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    if (my !== epoch) return;
    typing.remove();
    turns.push(turn);
    save();
    scrollToMessage(append(botHtml(turn, false)));
    setBusy(false);
  }

  /* ---- start: zapisana rozmowa bez animacji albo powitanie „pisane” na oczach ---- */
  function start(animate) {
    resetBtn.hidden = !turns.length;
    if (turns.length) {
      log.innerHTML = greetingHtml(true, false)
        + turns.map((t) => (t.who === "user" ? userHtml(t.text, true) : botHtml(t, true))).join("");
      log.scrollTop = log.scrollHeight;
      return;
    }
    if (!animate || reduceMotion.matches) {
      log.innerHTML = greetingHtml(true, true);
      return;
    }
    /* kropki „pisze…” przez chwilę, potem powitanie; pisać można od razu */
    log.innerHTML = "";
    const my = epoch;
    const typing = append(TYPING);
    chat.classList.add("is-busy");
    presence.textContent = "pisze…";
    setTimeout(() => {
      if (my !== epoch || !typing.isConnected) return;
      typing.insertAdjacentHTML("beforebegin", greetingHtml(false, !turns.length));
      typing.remove();
      if (!busy) {
        chat.classList.remove("is-busy");
        presence.textContent = IDLE;
      }
    }, 700);
  }

  resetBtn.addEventListener("click", () => {
    epoch += 1;
    turns = [];
    sessionStorage.removeItem(CHAT_STORE);
    setBusy(false);
    hideAlert();
    start(true);
    input.focus();
  });

  log.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-say]");
    if (chip) {
      input.focus(); /* przycisk znika razem z listą — fokus zostaje w polu wiadomości */
      send(chip.dataset.say);
      return;
    }
    /* opis jedzie dalej: na liście serwisów i w rezerwacji („Co się dzieje z rowerem?”) */
    if (e.target.closest("[data-keep-note]")) {
      const note = userTexts().map((t) => t.replace(/[.!?…]*$/, ".")).join(" ").slice(0, 600);
      if (note) sessionStorage.setItem(NOTE_STORE, note);
    }
  });

  /* ---- pole wiadomości: rośnie z tekstem, Enter wysyła, Shift+Enter dodaje wiersz ---- */
  function autosize() {
    input.style.height = "";
    input.style.height = `${Math.min(input.scrollHeight, 132)}px`;
    /* pasek przewijania dopiero wtedy, gdy tekst nie mieści się w pięciu wierszach */
    input.style.overflowY = input.scrollHeight > 132 ? "auto" : "hidden";
  }
  input.addEventListener("input", () => {
    autosize();
    if (input.value.trim()) hideAlert();
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      form.requestSubmit();
    }
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    send(input.value);
  });

  /* ---- dyktowanie (Web Speech API): Chrome i Edge; gdzie go nie ma, przycisk zostaje ukryty ---- */
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mic = $("#chat-mic");
  const MIC_ERRORS = {
    "not-allowed": "Przeglądarka nie ma dostępu do mikrofonu. Zezwól na mikrofon w ustawieniach strony albo wpisz opis.",
    "service-not-allowed": "Przeglądarka nie pozwala na rozpoznawanie mowy. Wpisz opis.",
    "no-speech": "Nic nie usłyszałem. Kliknij mikrofon i spróbuj jeszcze raz.",
    "audio-capture": "Nie znalazłem mikrofonu. Podłącz go albo wpisz opis.",
    "network": "Rozpoznawanie mowy potrzebuje internetu. Sprawdź połączenie albo wpisz opis.",
    "language-not-supported": "Przeglądarka nie rozpoznaje mowy po polsku. Wpisz opis."
  };
  if (Recognition) {
    mic.hidden = false;
    const placeholder = input.placeholder;
    let rec = null;
    let failed = false;
    const setMic = (on) => {
      mic.setAttribute("aria-pressed", String(on));
      input.placeholder = on ? "Słucham…" : placeholder;
    };
    mic.addEventListener("click", () => {
      if (rec) return rec.stop();
      const before = input.value.trim();
      failed = false;
      hideAlert();
      rec = new Recognition();
      rec.lang = "pl-PL";
      rec.interimResults = true;
      rec.continuous = true;
      rec.onstart = () => {
        setMic(true);
        status.textContent = "Słucham. Opisz, co się dzieje, a potem kliknij mikrofon jeszcze raz.";
      };
      /* całość od początku nagrania: części ostateczne i bieżąca, doklejone do tego, co już było w polu */
      rec.onresult = (e) => {
        const said = [...e.results].map((r) => r[0].transcript).join(" ").replace(/\s+/g, " ").trim();
        input.value = [before, said].filter(Boolean).join(" ").slice(0, 600);
        autosize();
      };
      rec.onerror = (e) => {
        if (e.error === "aborted") return;
        failed = true;
        showAlert(MIC_ERRORS[e.error] || "Nie udało się rozpoznać mowy. Wpisz opis.");
      };
      rec.onend = () => {
        rec = null;
        setMic(false);
        if (!failed) status.textContent = input.value.trim() ? "Gotowe. Sprawdź tekst i wyślij wiadomość." : "";
        input.focus();
      };
      try {
        rec.start();
      } catch {
        rec = null;
        showAlert("Nie udało się włączyć mikrofonu. Wpisz opis.");
      }
    });
  }

  start(true);

  /* ======================================================================
     Lista kontrolna przed sezonem: punkt „Do naprawy” dokłada naprawę do kosztorysu
     ====================================================================== */
  const CHECKS = [
    { id: "opony", title: "Opony i dętki", key: "detka", text: "Koła trzymają ciśnienie przez tydzień, a bieżnik nie ma pęknięć ani przetarć." },
    { id: "hamulce", title: "Hamulce", key: "hamulce", urgent: true, text: "Klamka zatrzymuje się przed kierownicą, hamulce nie piszczą, klocki mają co najmniej 1,5 mm okładziny." },
    { id: "lancuch", title: "Łańcuch", key: "naped", text: "Łańcuch jest czysty i nasmarowany, nie przeskakuje przy mocnym pedałowaniu." },
    { id: "biegi", title: "Biegi", key: "naped", text: "Wszystkie biegi wchodzą płynnie w obie strony, bez trzasków i ocierania." },
    { id: "kola", title: "Koła", key: "kola", text: "Zakręcone koło nie bije na boki i nie ociera o klocki, żadna szprycha nie jest luźna." },
    { id: "luzy", title: "Stery i korby", key: "przeglad", text: "Z zaciśniętym przednim hamulcem bujnij rowerem: na sterach i korbach nie czuć luzu." },
    { id: "sruby", title: "Śruby i mocowania", key: "przeglad", text: "Kierownica, siodełko i koła są dokręcone, nic nie stuka na nierównościach." },
    { id: "amortyzacja", title: "Amortyzacja", key: "amortyzator", optional: true, text: "Golenie są suche, widelec płynnie wraca do pełnego skoku i nie stuka." },
    { id: "ebike", title: "Napęd elektryczny", key: "ebike", optional: true, text: "Bateria ładuje się do pełna, wspomaganie działa równo, wyświetlacz nie pokazuje błędów." }
  ];
  const checkForm = $("#check-form");
  const result = $("#diag-result");
  const checkStatus = $("#diag-status");
  const EMPTY = result.innerHTML;

  $("#checklist").innerHTML = CHECKS.map((c) => {
    const opt = (value, label) => `<div class="form-check"><input class="form-check-input" type="radio" name="ck-${c.id}" id="ck-${c.id}-${value}" value="${value}"><label class="form-check-label" for="ck-${c.id}-${value}">${label}</label></div>`;
    return `<li class="check-item"><fieldset aria-describedby="ck-${c.id}-text">
      <legend class="check-item__title">${c.title}</legend>
      <p class="check-item__text" id="ck-${c.id}-text">${c.text}</p>
      <div class="services-check">${opt("ok", "W porządku")}${opt("fix", "Do naprawy")}${c.optional ? opt("na", "Nie dotyczy") : ""}</div>
    </fieldset></li>`;
  }).join("");

  function renderCheck(items, note) {
    const keys = items.map((i) => i.key);
    const best = cheapest(keys);
    const fork = Bike.get()?.fork;
    result.innerHTML = `
      <ol class="diag-list">${items.map((i) => `
        <li class="diag-item">
          <div class="diag-item__head"><h4>${SERVICES[i.key]}</h4>${i.urgent ? '<span class="badge-tab badge-tab--urgent">Pilne</span>' : ""}</div>
          <p>${escapeHtml(i.why)}</p>
          <p class="diag-item__meta">${priceInfo(i.key)}</p>
        </li>`).join("")}</ol>
      ${best ? `<p class="diag-total"><span>${totalLabel(keys.length)}: ${escapeHtml(best.name)}</span><strong>${formatPrice(Quote.total(best, keys))}</strong></p>` : ""}
      <div class="diag-actions">
        <a class="btn btn-primary-ink" href="index.html?usluga=${keys.join(",")}#wyniki" data-keep-note>${keys.length > 1 ? "Porównaj serwisy dla tych napraw" : "Znajdź serwis"}</a>
        ${keys.includes("amortyzator") ? `<a class="btn btn-secondary-ink" href="amortyzacja.html${fork ? `?marka=${encodeURIComponent(fork)}` : ""}#porownanie">Ceny serwisu amortyzacji</a>` : ""}
      </div>
      ${items.some((i) => i.urgent) ? '<p class="diag-note">Hamulce to bezpieczeństwo: jeśli nie działają pewnie, nie jedź rowerem.</p>' : ""}`;
    result.dataset.note = note;
    checkStatus.textContent = `Kosztorys: ${items.map((i) => SERVICES[i.key]).join(", ")}.`;
  }
  result.addEventListener("click", (e) => {
    if (e.target.closest("[data-keep-note]") && result.dataset.note) sessionStorage.setItem(NOTE_STORE, result.dataset.note);
  });

  /* z profilu roweru: bez amortyzacji i bez silnika te punkty „nie dotyczą” */
  function checkDefaults() {
    const bike = Bike.get();
    if (!bike) return;
    if (!bike.fork) $("#ck-amortyzacja-na").checked = true;
    if (bike.type !== "elektryczny") $("#ck-ebike-na").checked = true;
  }

  function checkUpdate(announce) {
    const answers = CHECKS.map((c) => ({ c, v: checkForm.querySelector(`input[name="ck-${c.id}"]:checked`)?.value }));
    const done = answers.filter((a) => a.v).length;
    $("#check-progress").textContent = `Sprawdzono ${done} z ${CHECKS.length}`;
    const broken = answers.filter((a) => a.v === "fix").map((a) => a.c);
    if (!announce) return;
    if (broken.length) {
      const items = Object.keys(SERVICES)
        .filter((k) => broken.some((c) => c.key === k))
        .map((k) => ({
          key: k,
          why: `Do naprawy: ${broken.filter((c) => c.key === k).map((c) => c.title.toLocaleLowerCase("pl")).join(", ")}.`,
          urgent: broken.some((c) => c.key === k && c.urgent)
        }));
      renderCheck(items, `Lista kontrolna, do naprawy: ${broken.map((c) => c.title.toLocaleLowerCase("pl")).join(", ")}.`);
    } else if (done === CHECKS.length) {
      result.innerHTML = `<p class="diag-result__ok">Wszystko w porządku: rower jest gotowy do sezonu.</p>
        <p class="diag-result__empty">Raz w roku i tak warto zrobić przegląd ogólny, bo mechanik zauważy to, czego nie widać gołym okiem.</p>
        <div class="diag-actions"><a class="btn btn-secondary-ink" href="index.html?usluga=przeglad#wyniki">Ceny przeglądu ogólnego</a></div>`;
      result.dataset.note = "";
      checkStatus.textContent = "Wszystko w porządku: rower jest gotowy do sezonu.";
    } else {
      result.innerHTML = EMPTY;
      result.dataset.note = "";
      checkStatus.textContent = "";
    }
  }
  checkForm.addEventListener("change", () => checkUpdate(true));
  /* „Zacznij od nowa”: formularz czyści się po zdarzeniu reset, dlatego odczyt po chwili */
  checkForm.addEventListener("reset", () => setTimeout(() => {
    checkDefaults();
    checkUpdate(true);
  }));
  checkDefaults();
  checkUpdate(false);
  document.addEventListener("szprycha:bike", () => {
    checkDefaults();
    checkUpdate(false);
  });
})();
