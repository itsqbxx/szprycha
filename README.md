# Szprycha — agregator serwisów rowerowych

Projekt indywidualny z przedmiotu **Techniki WWW**.

Szprycha zbiera w jednym miejscu serwisy rowerowe z kilku miast w Polsce:
pozwala porównać ceny typowych napraw, sprawdzić godziny otwarcia,
najbliższy wolny termin i od razu zarezerwować wizytę.

## Struktura

```
mockups/        makiety (wireframe'y) wykonane przed budową strony
index.html      wyszukiwarka, lista serwisów z mapą, porównanie cen
serwis.html     karta pojedynczego serwisu + rezerwacja (modal)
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
| Min. 2 podstrony / sekcje z id | 3 podstrony + sekcje `#wyniki`, `#jak-to-dziala`, `#ceny`, `#zgloszenie` |
| Spójność | wspólny nagłówek, stopka, przyciski, karty i paleta na wszystkich stronach |
| Responsywność | breakpointy 992/768/576 px; na telefonie mapa chowana pod przyciskiem, ilustracje ukryte |
| Flexbox / Grid | Grid: hero, lista + mapa, karta serwisu (`grid-template-areas`), kroki, stopka; Flexbox: wyszukiwarka, filtry, nagłówki kart |
| Dostępność | `lang="pl"`, link „Przejdź do treści”, widoczny fokus, `aria-live` dla liczby wyników, `aria-pressed` w filtrach, etykiety pól, `prefers-reduced-motion`, czcionka Atkinson Hyperlegible |
| Hierarchia nagłówków | jeden `h1` na stronę, dalej `h2` → `h3` |
| Semantyczny HTML | `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, `figure`, `address`, `time`, `blockquote`, `dl` |
| Dziedziczenie + selektory CSS | kolor/krój dziedziczone z `body`, `color: inherit`; selektory potomka, dziecka `>`, sąsiada `+`, atrybutu `[aria-current]`, `:not()`, `:nth-child()`, `:has()` |
| Grafiki z `alt` | ilustracje SVG w `assets/img/` z opisowym `alt`; logo dekoracyjne z `alt=""` |
| Paleta kolorów | zmienne w `:root` (`--paper`, `--ink`, `--lane`, `--hivis`, `--steel`) |
| Pseudoklasy + transition | `:hover`, `:focus-visible`, `:active` na przyciskach, kartach, linkach nawigacji, logo (obrót koła) |
| Stylizacja tekstu | Bricolage Grotesque (nagłówki, zmienna szerokość) + Atkinson Hyperlegible (treść), skala 1.25 |
| Bootstrap | navbar, formularze z walidacją, modal rezerwacji, toast, akordeon FAQ, breadcrumb, switch |
| Pseudoelementy | `::before`/`::after`: podkreślenie nawigacji, znacznik „Wolne dziś”, numery kroków (`counter`), pinezki mapy, cudzysłowy opinii, `::first-letter` |
