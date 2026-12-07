# Szprycha — agregator serwisów rowerowych

Projekt indywidualny z przedmiotu **Techniki WWW**.

Szprycha zbiera w jednym miejscu serwisy rowerowe z kilku miast w Polsce:
pozwala porównać ceny typowych napraw, sprawdzić godziny otwarcia,
najbliższy wolny termin i od razu zarezerwować wizytę.

Osobny dział **Amortyzacja** porównuje serwis widelców, amortyzatorów tylnych
i sztyc regulowanych według marki (Fox, RockShox, SR Suntour…). Przy każdym serwisie
widać, czy jest **autoryzowanym serwisem** producenta części (np. Fox, Shimano, Bosch eBike)
i **autoryzowanym dealerem** marek rowerów (np. Trek, Kross). Nazwy serwisów, adresy,
autoryzacje i opinie są fikcyjne — to dane przykładowe.

**Podgląd na żywo:** https://itsqbxx.github.io/szprycha/

## Co można zrobić

- **Szukać** po nazwie, ulicy, mieście lub marce (pole w hero, a na podstronach szara pigułka w nagłówku),
  z podpowiedziami przy wpisywaniu (strzałki, Enter, Escape; klawisz `/` przenosi do pola wyszukiwania).
  Zawęzić wyniki do miasta i naprawy, włączyć filtry „Otwarte teraz”, „Wolne dziś”, „Autoryzowany serwis lub dealer”.
  Filtry i sortowanie zapisują się w adresie strony, więc link do wyników można wysłać dalej.
- **Złożyć kosztorys kilku napraw** (np. przegląd + napęd): lista pokazuje tylko serwisy, które zrobią wszystko,
  z sumą, rozbiciem cen, czasem naprawy („od ręki” albo liczba dni) i udogodnieniami.
- **Zapytać wirtualnego mechanika** („Diagnoza”): czat, w którym opisuje się objawy tekstem albo głosem.
  Mechanik podpowiada naprawy z cennika, ceny i najtańszy serwis na całą listę, można go dopytać w kolejnych
  wiadomościach. Odpowiedzi pisze model AI DeepSeek przez serwer pośredniczący (`ai-proxy/`), a gdy AI nie odpowiada,
  wbudowana baza objawów. Pod czatem jest lista kontrolna przed sezonem, z której składa się kosztorys.
- **Dodać swój rower** („Mój rower” w panelu): serwisy, które go znają, dostają odznakę i osobny filtr,
  rezerwacja dopisuje rower do zgłoszenia, a kalkulator amortyzacji przypomina o serwisie widelca.
- **Sortować** po ocenie, cenie, terminie albo odległości („Najbliżej mnie” — pozycja zostaje w przeglądarce,
  odległość liczona w linii prostej).
- **Zapisywać serwisy** serduszkiem (panel „Zapisane serwisy” na każdej stronie) i **porównać** je w tabeli:
  ocena, termin, godziny i ceny wszystkich napraw, z najniższą ceną oznaczoną w każdym wierszu.
- **Zarezerwować wizytę** z siatki dni i godzin (tylko dni otwarcia i godziny, które jeszcze nie minęły),
  z podsumowaniem i ceną. Wizyty widać w panelu, można je odwołać albo **dodać do kalendarza** (plik `.ics`
  z przypomnieniem godzinę wcześniej). Po wizycie można ją **ocenić**, a opinia pojawia się na karcie serwisu.
- **Wrócić do ostatnio oglądanych** serwisów: strona główna pamięta osiem ostatnich kart (przycisk „Wyczyść”).
- Na **karcie serwisu**: cennik z porównaniem do średniej, godziny i mapa dojazdu, cennik amortyzacji,
  rozkład ocen i opinie, inne serwisy w tym samym mieście, udostępnianie linku.
- Na stronie **Amortyzacja**: porównanie cen serwisu zawieszeń z filtrami marki, usługi i miasta.
- Na stronie **Dla serwisów**: formularz zgłoszenia warsztatu z walidacją i FAQ.

## Wersje wyglądu

| Wersja | Gdzie | Opis |
|---|---|---|
| **Nowa (aktualna)** | gałąź `main` | wygląd wg `DESIGN.md`: jeden ciemny atrament, białe tło, pigułki, kolor tylko jako sygnał (wolne dziś, najlepiej oceniany, najniższa cena) |
| Pierwsza | gałąź [`stary-design`](https://github.com/itsqbxx/szprycha/tree/stary-design), tag `v1-stary-design` | „mapa rowerowa”: szałwiowe tło, granat, żółć odblaskowa |

Pierwszą wersję można uruchomić lokalnie poleceniem `git checkout stary-design`
(powrót: `git checkout main`).

## Struktura

```
mockups/            makiety (wireframe'y): v1 przed budową strony, v2 dla obecnego wyglądu
index.html          wyszukiwarka, lista serwisów z mapą, najlepiej oceniane, ceny napraw
serwis.html         karta serwisu: cennik, godziny, amortyzacja, opinie, rezerwacja, inne serwisy w mieście
amortyzacja.html    porównanie cen serwisu zawieszeń, marki, autoryzowane serwisy
diagnoza.html       wirtualny mechanik (czat) i lista kontrolna przed sezonem
dla-serwisow.html   formularz zgłoszenia serwisu, FAQ
404.html            strona błędu (GitHub Pages podaje ją pod każdym nieistniejącym adresem)
css/style.css       style własne (spis treści na początku pliku)
js/data.js          dane przykładowe: serwisy, ceny, godziny, opinie, liczby ocen
js/common.js        wspólne: ikony, godziny i terminy, zapisane serwisy, wizyty, kosztorys, opinie,
                    Mój rower, pliki kalendarza, podpowiedzi wyszukiwania, ostatnio oglądane
js/home.js          strona główna: wyszukiwanie, filtry, sortowanie, mapa
js/shop.js          karta serwisu i rezerwacja
js/amortyzacja.js   porównanie serwisu zawieszeń, kalkulator przeglądu widelca
js/diagnoza.js      czat z wirtualnym mechanikiem, dyktowanie, lista kontrolna
ai-proxy/           serwer pośredniczący dla AI (Cloudflare Worker) z instrukcją wdrożenia
js/partners.js      formularz dla serwisów
js/notfound.js      podpowiedzi na stronie 404
assets/img/         ilustracje SVG, ikony PNG, obrazek podglądu linku
site.webmanifest    manifest (ikona na ekranie telefonu)
sitemap.xml         mapa strony dla wyszukiwarek
```

## Technologie

HTML5 (semantyczny), CSS (Grid, Flexbox), Bootstrap 5.3, Leaflet + OpenStreetMap,
czysty JavaScript. Bez kroku budowania — wystarczy otworzyć `index.html`.
Zapisane serwisy, wizyty, kosztorys, opinie, rower i ostatnio oglądane trzymane są w `localStorage`
przeglądarki, rozmowa z mechanikiem w `sessionStorage` (do zamknięcia karty).
Dyktowanie korzysta z Web Speech API (Chrome, Edge).

### AI w czacie

Klucz DeepSeek nie może być w kodzie strony (repozytorium jest publiczne), dlatego czat pyta model przez
mały serwer pośredniczący z katalogu `ai-proxy/` (Cloudflare Workers, darmowy plan). Klucz leży tam
w sekrecie `DEEPSEEK_API_KEY`. Po wdrożeniu adres serwera wpisuje się w `diagnoza.html`
w atrybucie `data-ai-proxy` okna czatu. Szczegóły: [`ai-proxy/README.md`](ai-proxy/README.md).
Bez serwera czat działa dalej i odpowiada z wbudowanej bazy objawów.

## Wymagania projektu — gdzie są spełnione

| Wymaganie | Realizacja |
|---|---|
| Mock-upy w repozytorium | `mockups/` — v1 (przed budową) i v2 (obecny wygląd): desktop i telefon, karta serwisu |
| Min. 2 podstrony / sekcje z id | 5 podstron + strona 404, sekcje `#wyniki`, `#jak-to-dziala`, `#ceny`, `#porownanie`, `#lista`, `#opinie`, `#zgloszenie`, `#faq` |
| Spójność | wspólny nagłówek, stopka, przyciski, karty, panel zapisanych i paleta na wszystkich stronach |
| Responsywność | progi 1360 (pole wyszukiwania w nagłówku) / 1200 (menu pod hamburgerem) / 992 / 768 / 576 px; na telefonie mapa chowana pod przyciskiem, kategorie jako przewijane pigułki, dok zapisanych jako serce w nagłówku, tabela porównania przewijana w bok z przyklejoną kolumną |
| Flexbox / Grid | Grid: lista + mapa, wiersze ofert (`grid-template-areas` zmieniane na telefonie), karuzela, kafle, opinie z podsumowaniem, stopka; Flexbox: wyszukiwarka, nagłówek, szyna kategorii, filtry, panel |
| Dostępność | `lang="pl"`, link „Przejdź do treści”, widoczny fokus, `aria-live`/`role="status"` dla liczby wyników, lokalizacji i odwołanej wizyty, `aria-pressed` w filtrach i serduszkach, etykiety pól i konkretne komunikaty błędów (`aria-describedby`), fokus przenoszony po usunięciu elementu, komunikat `noscript`, `prefers-reduced-motion`, podpowiedzi wyszukiwania jako combobox ARIA 1.2, skrót `/` z `aria-keyshortcuts`, czat jako `role="log"` z prefiksami „Ty:” i „Mechanik:” dla czytników ekranu; sprawdzane axe-core |
| Hierarchia nagłówków | jeden `h1` na stronę, dalej `h2` → `h3` |
| Semantyczny HTML | `header`, `nav`, `main`, `section`, `article`, `aside` (inne serwisy w mieście), `footer`, `figure`, `address`, `time`, `blockquote`, `dl` |
| Dziedziczenie + selektory CSS | kolor/krój dziedziczone z `body`, `color: inherit`; selektory potomka, dziecka `>`, sąsiada `+`, atrybutu `[aria-current]`, `:not()`, `:nth-child()`, `:has()`, `:empty`, `:focus-within` |
| Grafiki z `alt` | ilustracje rowerów, widelca i warsztatu (SVG) z opisowym `alt`; logo dekoracyjne z `alt=""` |
| Paleta kolorów | zmienne w `:root` wg `DESIGN.md` (`--primary`, `--surface-subtle`, `--hairline`, kolory sygnałów `--pop`, `--accent-subtle`, `--positive-badge`) |
| Pseudoklasy + transition | `:hover`, `:focus-visible`, `:focus-within`, `:active` (pigułki zmniejszają się do 97%), `:checked`, `:has()`; płynne zmiany tła i kreski aktywnej zakładki |
| Stylizacja tekstu | Barlow Condensed (tylko nagłówek hero), Inter (logo, okruszki), systemowy krój UI dla reszty; wagi 400/500/700, cyfry tabelaryczne w cenach |
| Bootstrap | navbar, formularze z walidacją, modale (rezerwacja, porównanie, opinia, Mój rower), toast, zakładki (tabs), offcanvas „Zapisane serwisy”, akordeon FAQ |
| Pseudoelementy | `::before`/`::after`: kreska aktywnej zakładki, ✓ na włączonych filtrach, numery kroków (`counter`), nakładka koloru na ilustracjach, separatory okruszków, cudzysłowy opinii, `::first-letter`, `::placeholder` |

## Jakość

- **SEO i udostępnianie:** opisy stron, adresy kanoniczne, Open Graph z obrazkiem 1200×630,
  dane strukturalne schema.org (`WebSite` z wyszukiwarką, `FAQPage`, `BikeStore` z godzinami, ocenami i cennikiem,
  `BreadcrumbList`), `sitemap.xml`, manifest z ikonami.
- **Bezpieczeństwo i wydajność:** biblioteki z CDN ze skrótami SRI, mapa tworzona dopiero przy zbliżeniu
  do ekranu, leniwe ładowanie ilustracji, `preconnect` do CDN.
- **Druk:** karta serwisu drukuje się jako cennik z godzinami, adresem i opiniami, a rozmowa z mechanikiem bez pola wiadomości.
- **Walidacja:** HTML sprawdzany walidatorem W3C (Nu Html Checker), dostępność — axe-core.
