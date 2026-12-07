# Makiety

Wymaganie projektu: mock-upy w repozytorium.

## v1 — przed budową strony

Wireframe'y pierwszej wersji (wygląd „mapa rowerowa”, gałąź `stary-design`).

| Plik | Widok |
|---|---|
| `index-desktop.svg` | Strona główna — wyszukiwarka, lista + mapa, kroki, porównanie cen |
| `index-mobile.svg` | Strona główna na telefonie — jedna kolumna, mapa chowana pod przyciskiem |
| `serwis-desktop.svg` | Karta serwisu z cennikiem, godzinami, opiniami i modalem rezerwacji |

## v2 — obecny wygląd (DESIGN.md)

Pasmo atramentu z zaokrągleniem 48 px, białe tło, pigułki, wiersze ofert na szarym pasie,
kolor tylko jako sygnał (najniższa cena, wolne dziś, otwarte teraz).

| Plik | Widok |
|---|---|
| `v2-index-desktop.svg` | Strona główna — hero z wyszukiwarką (nazwa, miasto, naprawa), szyna kategorii, filtry i sortowanie, lista + mapa, karuzela najlepiej ocenianych, ceny napraw |
| `v2-index-mobile.svg` | Strona główna na telefonie — nagłówek z hamburgerem i sercem, wyszukiwarka w kolumnie, pigułki kategorii, mapa pod przyciskiem |
| `v2-serwis-desktop.svg` | Karta serwisu — kolumna akcji przy ilustracji, dane i przyciski, zakładki, cennik z porównaniem do średniej, inne serwisy w mieście, okno porównania |

Podstrony **Amortyzacja** i **Dla serwisów** powtarzają nagłówek i stopkę; pierwsza ma hero
dzielone z ilustracją widelca i listę ofert jak na stronie głównej, druga — formularz zgłoszenia
(Bootstrap) i FAQ (akordeon).
