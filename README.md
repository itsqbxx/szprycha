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
