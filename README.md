# Szprycha — agregator serwisów rowerowych

Projekt indywidualny z przedmiotu **Techniki WWW**.

Szprycha zbiera w jednym miejscu serwisy rowerowe z kilku miast w Polsce:
pozwala porównać ceny typowych napraw, sprawdzić godziny otwarcia,
najbliższy wolny termin i od razu zarezerwować wizytę.

Osobny dział **Amortyzacja** porównuje serwis widelców, amortyzatorów tylnych
i sztyc regulowanych według marki (Fox, RockShox, SR Suntour…). Przy każdym serwisie
widać, czy jest **autoryzowanym serwisem** producenta części (np. Fox, Shimano, Bosch eBike)
i **autoryzowanym dealerem** marek rowerów (np. Trek, Kross). Nazwy serwisów, adresy
i autoryzacje są fikcyjne — to dane przykładowe.

## Wersje wyglądu

| Wersja | Gdzie | Opis |
|---|---|---|
| **Nowa (aktualna)** | gałąź `main` | wygląd wg `DESIGN.md`: jeden ciemny atrament, białe tło, pigułki, kolor tylko jako sygnał (wolne dziś, najlepiej oceniany, najniższa cena) |
| Pierwsza | gałąź [`stary-design`](https://github.com/itsqbxx/szprycha/tree/stary-design), tag `v1-stary-design` | „mapa rowerowa”: szałwiowe tło, granat, żółć odblaskowa |

Pierwszą wersję można uruchomić lokalnie poleceniem `git checkout stary-design`
(powrót: `git checkout main`).

## Struktura

```
mockups/        makiety (wireframe'y) wykonane przed budową strony
index.html      wyszukiwarka, lista serwisów z mapą, porównanie cen
serwis.html     karta pojedynczego serwisu + rezerwacja (modal), autoryzacje, zakładka amortyzacji
amortyzacja.html  porównanie cen serwisu zawieszeń (50 h / 200 h, amortyzatory tylne, sztyce), marki, autoryzowane serwisy
dla-serwisow.html  formularz zgłoszenia serwisu, FAQ
css/            style własne
js/             dane serwisów i logika wyszukiwarki
assets/img/     grafiki SVG
```

## Technologie

HTML5 (semantyczny), CSS (Grid, Flexbox), Bootstrap 5.3, Leaflet + OpenStreetMap,
czysty JavaScript. Bez kroku budowania — wystarczy otworzyć `index.html`.

**Podgląd na żywo:** https://itsqbxx.github.io/szprycha/

## Wymagania projektu — gdzie są spełnione

| Wymaganie | Realizacja |
|---|---|
| Mock-upy w repozytorium | `mockups/` (desktop + mobile, karta serwisu) |
| Min. 2 podstrony / sekcje z id | 4 podstrony + sekcje `#wyniki`, `#jak-to-dziala`, `#ceny`, `#porownanie`, `#zgloszenie`, `#faq` |
| Spójność | wspólny nagłówek, stopka, przyciski, karty i paleta na wszystkich stronach |
| Responsywność | breakpointy 1200/992/768/576 px; na telefonie mapa chowana pod przyciskiem, kategorie jako przewijane pigułki, dok zapisanych jako okrągły przycisk |
| Flexbox / Grid | Grid: lista + mapa, wiersze ofert (`grid-template-areas` zmieniane na telefonie), karuzela, kafle, stopka; Flexbox: wyszukiwarka, szyna kategorii, filtry |
| Dostępność | `lang="pl"`, link „Przejdź do treści”, widoczny fokus, `aria-live` dla liczby wyników, `aria-pressed` w filtrach i serduszkach, etykiety pól, powiększone pole dotyku małych przycisków, `prefers-reduced-motion` |
| Hierarchia nagłówków | jeden `h1` na stronę, dalej `h2` → `h3` |
| Semantyczny HTML | `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, `figure`, `address`, `time`, `blockquote`, `dl` |
| Dziedziczenie + selektory CSS | kolor/krój dziedziczone z `body`, `color: inherit`; selektory potomka, dziecka `>`, sąsiada `+`, atrybutu `[aria-current]`, `:not()`, `:nth-child()`, `:has()` |
| Grafiki z `alt` | ilustracje rowerów i warsztatu (SVG) z opisowym `alt`; logo dekoracyjne z `alt=""` |
| Paleta kolorów | zmienne w `:root` wg `DESIGN.md` (`--primary`, `--surface-subtle`, `--hairline`, kolory sygnałów `--pop`, `--accent-subtle`, `--positive-badge`) |
| Pseudoklasy + transition | `:hover`, `:focus-visible`, `:active` (pigułki zmniejszają się do 97%), `:checked`, `:has()`; płynne zmiany tła i kreski aktywnej zakładki |
| Stylizacja tekstu | Barlow Condensed (tylko nagłówek hero), Inter (logo, okruszki), systemowy krój UI dla reszty; wagi 400/500/700 |
| Bootstrap | navbar, formularze z walidacją, modal rezerwacji, toast, zakładki (tabs), offcanvas „Zapisane serwisy”, akordeon FAQ |
| Pseudoelementy | `::before`/`::after`: kreska aktywnej zakładki, ✓ na włączonych filtrach, numery kroków (`counter`), nakładka koloru na ilustracjach, separatory okruszków, cudzysłowy opinii, `::first-letter` |
