# Makiety

Wymaganie projektu: „Na początku: mock-upy (dodać do repozytorium na GitHub)”.

## v1 — przed budową strony

Wireframe'y pierwszej wersji (wygląd „mapa rowerowa”, gałąź `stary-design`).

| Plik | Widok |
|---|---|
| `index-desktop.svg` | Strona główna — wyszukiwarka, lista + mapa, kroki, porównanie cen |
| `index-mobile.svg` | Strona główna na telefonie — jedna kolumna, mapa chowana pod przyciskiem |
| `serwis-desktop.svg` | Karta serwisu z cennikiem, godzinami, opiniami i modalem rezerwacji |

## v2 — obecny wygląd (DESIGN.md)

Pasmo atramentu z zaokrągleniem 48 px, białe tło, pigułki, wiersze ofert na szarym pasie,
kolor tylko jako sygnał (najniższa cena, wolne dziś, otwarte teraz, drożej niż średnio).

Na makietach v2 **pomarańczowe przerywane ramki** wskazują, które wymaganie z pliku
„Wymagania do projektu Techniki WWW” spełnia dany fragment (element HTML, technika CSS,
komponent Bootstrap). **Szary tekst kursywą** opisuje zachowanie strony, responsywność
i dostępność. Pomarańczowy nie należy do palety strony, więc ramek nie da się pomylić z interfejsem.

| Plik | Widok |
|---|---|
| `v2-index-desktop.svg` | Strona główna: hero z wyszukiwarką i podpowiedziami, szyna kategorii (kosztorys kilku napraw), filtry z „Pasuje do mojego roweru”, lista + mapa, Ostatnio oglądane, najlepiej oceniane, tabela cen |
| `v2-index-mobile.svg` | Strona główna na telefonie: pola wyszukiwarki w kolumnie, szyna przewijana w bok, mapa pod przyciskiem |
| `v2-serwis-desktop.svg` | Karta serwisu: okruszki, dane w `<dl>`, kosztorys z wyszukiwania, zakładki z cennikiem, rozkład ocen i „Twoja opinia”, inne serwisy w mieście, okno rezerwacji z kalendarzem dni i godzin |
| `v2-serwis-mobile.svg` | Karta serwisu na telefonie: jedna kolumna, dane w `<dl>` z zawijaniem, cennik w dwóch rzędach |
| `v2-diagnoza-desktop.svg` | Diagnoza: czat z wirtualnym mechanikiem (odpowiedź z kartami napraw i najtańszym serwisem), lista kontrolna przed sezonem z kosztorysem |
| `v2-diagnoza-mobile.svg` | Diagnoza na telefonie: czat na całą szerokość, sekcje jedna pod drugą |
| `v2-dla-serwisow-desktop.svg` | Dla serwisów: hero dzielone, korzyści, formularz zgłoszenia z walidacją, FAQ w akordeonie |

Podstrona **Amortyzacja** powtarza układ strony głównej: hero dzielone z ilustracją widelca,
kafle jak w „Dla serwisów”, tabelę zakresu serwisu i listę ofert jak w `v2-index-desktop.svg`.

## Wymagania a makiety

| Wymaganie | Gdzie widać na makietach |
|---|---|
| Spójność, min. 2 podstrony | Ten sam nagłówek, stopka i pigułki na 5 podstronach; pasmo hero na stronie głównej, Diagnozie, Amortyzacji i Dla serwisów (karta serwisu ma własny układ produktu); linki-kotwice `#lista`, `#wyniki`, `#ceny` |
| Responsywność, wyłączanie funkcji | Wersje na telefon: menu pod hamburgerem, mapa ukryta pod przyciskiem, w tabeli cen ukryta kolumna „Średnio” i pasek rozkładu, wiersze cennika w dwóch rzędach |
| Flexbox / Grid | Grid: lista + mapa, czat + opis, kafle `<article>`, wiersze cennika, kalendarz 7 kolumn; Flexbox: szyna kategorii, pigułki, karuzele |
| Dostępność | `aria-current`, `role="log"`, `role="combobox"`, `aria-pressed`, `aria-expanded`, `<label>` przy polach, błędy tekstem (nie samym kolorem), `prefers-reduced-motion`, `:focus-visible` |
| Hierarchia nagłówków | Jedno h1 na stronę, h2 sekcji, h3 w kaflach i w kosztorysie (oznaczone na makietach) |
| Semantyczny HTML | `header`, `nav`, `section`, `article`, `aside`, `footer`, `form`, `fieldset`, `dl`, `table`, `address` |
| Selektory i dziedziczenie CSS | Kolor i krój dziedziczone z `body`; selektory potomka, dziecka i atrybutu (`[aria-pressed="true"]`), `:checked + label` |
| Zdjęcia i grafiki z `alt` | Ilustracje rowerów w kartach, karuzelach, hero i na karcie serwisu |
| Spójna paleta | Atrament `#0B051D`, biel, szarości; kolor tylko jako sygnał (zielony: taniej/otwarte, czerwony: drożej/pilne); „Pasuje do roweru” to atramentowa odznaka |
| Pseudoklasy i przejścia | `:hover`, `:focus-within`, `:active`, `:checked`; `transition` na przyciskach, kaflach i strzałkach akordeonu; `@keyframes` w czacie |
| Stylizacja tekstu | Barlow Condensed tylko w h1, sans-serif w treści; różne wagi (400/500/700) i rozmiary, przekreślenie, podkreślenie linków |
| Bootstrap | navbar, zakładki (Tab, `data-bs-toggle="tab"`), modal (rezerwacja, opinia), offcanvas (zapisane), accordion (FAQ), formularz z walidacją `.was-validated` |
| Pseudoelementy (dodatkowo) | `::before` z „✓” w pigułkach, `::after` (kropka średniej) w pasku rozkładu cen |
