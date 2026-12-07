/* Przykładowe dane serwisów (fikcyjne nazwy i adresy).
   turnaround: ile dni roboczych trwa naprawa (0 = od ręki, podczas wizyty) */

const SERVICES = {
  przeglad:    "Przegląd ogólny",
  detka:       "Wymiana dętki / opony",
  hamulce:     "Regulacja hamulców",
  naped:       "Wymiana napędu",
  kola:        "Centrowanie koła",
  amortyzator: "Serwis amortyzatora",
  ebike:       "Diagnostyka e-bike"
};


/* krótkie nazwy do kosztorysu: „przegląd 199 zł + napęd 130 zł” */
const SERVICE_SHORT = {
  przeglad: "przegląd", detka: "dętka", hamulce: "hamulce", naped: "napęd",
  kola: "centrowanie", amortyzator: "amortyzator", ebike: "e-bike"
};

/* udogodnienia serwisów (klucz -> etykieta) */
const AMENITIES = {
  zastepczy:  "Rower zastępczy",
  dowoz:      "Odbiór i dowóz roweru",
  sklep:      "Części na miejscu",
  stanowisko: "Stanowisko do samodzielnej naprawy",
  karta:      "Płatność kartą i BLIK"
};


/* Serwis amortyzacji — rodzaje usług (interwały wg zaleceń producentów zawieszeń) */
const SUSPENSION_SERVICES = {
  "widelec-50":  { label: "Widelec — serwis podstawowy (50 h)", part: "widelec",
                   desc: "Czyszczenie goleni dolnych, wymiana oleju smarującego i uszczelek przeciwpyłowych." },
  "widelec-200": { label: "Widelec — serwis pełny (200 h)", part: "widelec",
                   desc: "Serwis podstawowy plus rozebranie tłumika i sprężyny powietrznej, wymiana oleju tłumika i wszystkich uszczelnień." },
  "tylny-air":   { label: "Amortyzator tylny — komora powietrzna (50 h)", part: "tylny",
                   desc: "Wymiana uszczelnień komory powietrznej i smaru. Bez rozbierania tłumika." },
  "tylny-full":  { label: "Amortyzator tylny — serwis pełny z tłumikiem", part: "tylny",
                   desc: "Rozebranie tłumika, wymiana oleju i uszczelnień, ponowne napełnienie azotem, jeśli wymaga tego model." },
  "sztyca":      { label: "Sztyca regulowana — serwis", part: "sztyca",
                   desc: "Wymiana uszczelek i smaru, odpowietrzenie kartusza lub linki." },
  "ustawienie":  { label: "Ustawienie zawieszenia pod wagę i styl jazdy", part: "ustawienie",
                   desc: "Dobór ciśnienia (SAG), tłumienia powrotu i kompresji. Jazda testowa z mechanikiem." }
};

const SUSPENSION_PARTS = { widelec: "Widelce", tylny: "Amortyzatory tylne", sztyca: "Sztyce regulowane", ustawienie: "Ustawienie" };

/* Marki zawieszeń obsługiwane przez serwisy */
const SUSPENSION_BRANDS = ["RockShox", "Fox", "SR Suntour", "Marzocchi", "DT Swiss", "Öhlins", "Manitou"];

/* miasta w miejscowniku: „3 serwisy we Wrocławiu” */
const CITY_IN = {
  "Gdańsk": "w Gdańsku", "Kraków": "w Krakowie", "Poznań": "w Poznaniu",
  "Warszawa": "w Warszawie", "Wrocław": "we Wrocławiu"
};

/* godziny: [niedziela, poniedziałek, ..., sobota] -> [otwarcie, zamknięcie] lub null */
const WEEK_STD  = [null, [9, 18], [9, 18], [9, 18], [9, 18], [9, 18], [10, 14]];
const WEEK_LONG = [null, [8, 20], [8, 20], [8, 20], [8, 20], [8, 20], [9, 16]];
const WEEK_LATE = [[11, 16], [11, 19], [11, 19], [11, 19], [11, 19], [11, 19], [10, 17]];

/* specjalizacja -> ilustracja i opis (alt) */
const BIKE_TYPES = {
  miejski:     { img: "assets/img/rower-miejski.svg?v=5",     label: "rowery miejskie" },
  szosowy:     { img: "assets/img/rower-szosowy.svg?v=5",     label: "rowery szosowe i gravel" },
  gorski:      { img: "assets/img/rower-gorski.svg?v=5",      label: "rowery górskie" },
  elektryczny: { img: "assets/img/rower-elektryczny.svg?v=5", label: "rowery elektryczne" }
};

const SHOPS = [
  {
    id: "dynamo-praga", type: "miejski",
    authorized: [], dealer: ["Kross"], name: "Warsztat Dynamo", city: "Warszawa",
    address: "ul. Ząbkowska 14", lat: 52.2513, lng: 21.0447,
    phone: "+48 600 100 201", rating: 4.8, reviews: 214, slotDays: 0,
    hours: WEEK_LONG,
    about: "Mały warsztat na Pradze, specjalizuje się w rowerach miejskich i ostrych kołach. Drobne naprawy od ręki.",
    prices: { przeglad: 149, detka: 35, hamulce: 40, naped: 90, kola: 50 },
    turnaround: { przeglad: 1, detka: 0, hamulce: 0, naped: 1, kola: 0 },
    amenities: ["karta"]
  },
  {
    id: "szybka-zebatka", type: "szosowy",
    authorized: ["Fox", "Shimano"], dealer: ["Specialized"],
    suspension: { brands: ["Fox", "RockShox", "DT Swiss"], days: 3,
      prices: { "widelec-50": 320, "widelec-200": 590, "tylny-air": 260, "tylny-full": 620, "sztyca": 280, "ustawienie": 150 } }, name: "Szybka Zębatka", city: "Warszawa",
    address: "al. Niepodległości 210", lat: 52.2163, lng: 21.0050,
    phone: "+48 600 100 202", rating: 4.5, reviews: 98, slotDays: 2,
    hours: WEEK_STD,
    about: "Serwis szosowy i gravelowy. Bikefitting, centrowanie kół na stojaku, serwis zawieszeń Fox i RockShox.",
    prices: { przeglad: 189, detka: 45, hamulce: 60, naped: 120, kola: 70, amortyzator: 320 },
    turnaround: { przeglad: 2, detka: 0, hamulce: 1, naped: 1, kola: 1, amortyzator: 3 },
    amenities: ["zastepczy", "karta"]
  },
  {
    id: "volt-rower", type: "elektryczny",
    authorized: ["Bosch eBike", "Shimano"], dealer: ["Kross", "Giant"], name: "Volt Rower", city: "Warszawa",
    address: "ul. Grochowska 300", lat: 52.2432, lng: 21.0852,
    phone: "+48 600 100 203", rating: 4.2, reviews: 57, slotDays: 1,
    hours: WEEK_LATE,
    about: "Rowery elektryczne: diagnostyka silników Bosch i Shimano Steps, aktualizacje oprogramowania, baterie.",
    prices: { przeglad: 219, detka: 50, hamulce: 60, ebike: 180, naped: 140 },
    turnaround: { przeglad: 2, detka: 0, hamulce: 1, ebike: 1, naped: 2 },
    amenities: ["zastepczy", "dowoz", "karta"]
  },
  {
    id: "kazimierz-cycles", type: "szosowy",
    authorized: ["RockShox / SRAM"], dealer: ["Trek"],
    suspension: { brands: ["RockShox", "Fox", "Marzocchi"], days: 5,
      prices: { "widelec-50": 290, "widelec-200": 540, "tylny-air": 240, "tylny-full": 580, "sztyca": 260 } }, name: "Kazimierz Cycles", city: "Kraków",
    address: "ul. Miodowa 22", lat: 50.0505, lng: 19.9447,
    phone: "+48 600 200 301", rating: 4.9, reviews: 331, slotDays: 3,
    hours: WEEK_STD,
    about: "Najwyżej oceniany serwis w Krakowie. Długie terminy, ale robota bez poprawek.",
    prices: { przeglad: 169, detka: 40, hamulce: 50, naped: 110, kola: 60, amortyzator: 290 },
    turnaround: { przeglad: 3, detka: 1, hamulce: 1, naped: 2, kola: 2, amortyzator: 5 },
    amenities: ["dowoz", "karta"]
  },
  {
    id: "wawelski-trybik", type: "miejski",
    authorized: [], dealer: [], name: "Wawelski Trybik", city: "Kraków",
    address: "ul. Dietla 50", lat: 50.0552, lng: 19.9420,
    phone: "+48 600 200 302", rating: 4.3, reviews: 76, slotDays: 0,
    hours: WEEK_LONG,
    about: "Serwis ekspresowy przy bulwarach. Wymiana dętki w 15 minut, przeglądy w dniu zgłoszenia.",
    prices: { przeglad: 129, detka: 30, hamulce: 35, naped: 85 },
    turnaround: { przeglad: 0, detka: 0, hamulce: 0, naped: 1 },
    amenities: ["karta"]
  },
  {
    id: "odra-bike", type: "miejski",
    authorized: ["Shimano"], dealer: ["Kross", "Merida"], name: "Odra Bike Serwis", city: "Wrocław",
    address: "ul. Pomorska 9", lat: 51.1200, lng: 17.0330,
    phone: "+48 600 300 401", rating: 4.6, reviews: 142, slotDays: 1,
    hours: WEEK_STD,
    about: "Rodzinny serwis od 1998 roku. Rowery dziecięce, trekkingowe i cargo.",
    prices: { przeglad: 139, detka: 35, hamulce: 45, naped: 95, kola: 55 },
    turnaround: { przeglad: 1, detka: 0, hamulce: 0, naped: 1, kola: 1 },
    amenities: ["dowoz", "karta"]
  },
  {
    id: "krasnal-mtb", type: "gorski",
    authorized: ["Fox", "RockShox / SRAM"], dealer: ["Santa Cruz", "Commencal"],
    suspension: { brands: ["Fox", "RockShox", "Öhlins", "Marzocchi", "DT Swiss", "Manitou"], days: 2,
      prices: { "widelec-50": 270, "widelec-200": 490, "tylny-air": 220, "tylny-full": 540, "sztyca": 240, "ustawienie": 120 } }, name: "Krasnal MTB", city: "Wrocław",
    address: "ul. Legnicka 65", lat: 51.1185, lng: 16.9955,
    phone: "+48 600 300 402", rating: 4.7, reviews: 88, slotDays: 4,
    hours: WEEK_LATE,
    about: "Wszystko o zawieszeniach: serwis 50 i 200 godzin, odpowietrzanie hamulców hydraulicznych, tubeless.",
    prices: { przeglad: 199, detka: 45, hamulce: 70, naped: 130, kola: 65, amortyzator: 270, ebike: 200 },
    turnaround: { przeglad: 2, detka: 0, hamulce: 1, naped: 1, kola: 1, amortyzator: 2, ebike: 2 },
    amenities: ["zastepczy", "karta"]
  },
  {
    id: "koziolek", type: "elektryczny",
    authorized: ["Bosch eBike"], dealer: ["Giant", "Kross"],
    suspension: { brands: ["SR Suntour", "RockShox"], days: 4,
      prices: { "widelec-50": 280, "widelec-200": 520, "sztyca": 250 } }, name: "Koziołek Rowerowy", city: "Poznań",
    address: "ul. Głogowska 81", lat: 52.3975, lng: 16.8995,
    phone: "+48 600 400 501", rating: 4.4, reviews: 119, slotDays: 0,
    hours: WEEK_LONG,
    about: "Duży warsztat przy dworcu. Sprzedaż części na miejscu, więc naprawy rzadko czekają na dostawę.",
    prices: { przeglad: 135, detka: 32, hamulce: 40, naped: 89, kola: 50, amortyzator: 280, ebike: 160 },
    turnaround: { przeglad: 1, detka: 0, hamulce: 0, naped: 0, kola: 1, amortyzator: 4, ebike: 1 },
    amenities: ["sklep", "karta"]
  },
  {
    id: "jezyce-pedal", type: "miejski",
    authorized: [], dealer: [], name: "Pedał na Jeżycach", city: "Poznań",
    address: "ul. Dąbrowskiego 40", lat: 52.4115, lng: 16.9010,
    phone: "+48 600 400 502", rating: 4.1, reviews: 34, slotDays: 2,
    hours: WEEK_STD,
    about: "Kooperatywa rowerowa. Możesz naprawić rower sam przy stanowisku z narzędziami albo zostawić go mechanikowi.",
    prices: { przeglad: 99, detka: 25, hamulce: 30, naped: 75 },
    turnaround: { przeglad: 2, detka: 0, hamulce: 1, naped: 1 },
    amenities: ["stanowisko"]
  },
  {
    id: "baltyk-cycle", type: "szosowy",
    authorized: ["Shimano"], dealer: ["Merida", "Trek"],
    suspension: { brands: ["RockShox", "SR Suntour", "Fox"], days: 3,
      prices: { "widelec-50": 300, "widelec-200": 560, "tylny-air": 250, "tylny-full": 600, "ustawienie": 140 } }, name: "Bałtyk Cycle", city: "Gdańsk",
    address: "ul. Grunwaldzka 120", lat: 54.3800, lng: 18.6060,
    phone: "+48 600 500 601", rating: 4.6, reviews: 167, slotDays: 1,
    hours: WEEK_LONG,
    about: "Serwis przy ścieżce do Oliwy. Konserwacja po zimie i po jeździe nad morzem — sól to wróg łańcucha.",
    prices: { przeglad: 159, detka: 38, hamulce: 45, naped: 100, kola: 55, amortyzator: 300 },
    turnaround: { przeglad: 1, detka: 0, hamulce: 0, naped: 1, kola: 1, amortyzator: 3 },
    amenities: ["zastepczy", "sklep", "karta"]
  },
  {
    id: "stocznia-velo", type: "gorski",
    authorized: [], dealer: ["Surly"], name: "Stocznia Velo", city: "Gdańsk",
    address: "ul. Elektryków 3", lat: 54.3640, lng: 18.6480,
    phone: "+48 600 500 602", rating: 3.9, reviews: 41, slotDays: 0,
    hours: WEEK_LATE,
    about: "Warsztat w hali postoczniowej. Rowery custom, spawanie ram stalowych, malowanie proszkowe.",
    prices: { przeglad: 179, detka: 40, hamulce: 55, naped: 115, kola: 60, ebike: 190 },
    turnaround: { przeglad: 5, detka: 2, hamulce: 2, naped: 3, kola: 3, ebike: 4 },
    amenities: ["karta"]
  }
];

/* opinie: po trzy najnowsze na serwis (dane przykładowe) */
const REVIEWS = {
  "dynamo-praga": [
    { author: "Kuba W.", rating: 5, date: "2026-11-28", text: "Przyjechałem z pękniętą szprychą w ostrym kole. Wymienili ją i wycentrowali koło od ręki, zanim skończyłem kawę obok." },
    { author: "Agnieszka", rating: 5, date: "2026-11-02", text: "Rower miejski po trzech latach bez przeglądu. Wycenili wszystko przed naprawą i przy odbiorze nie było żadnej dopłaty." },
    { author: "Tomasz R.", rating: 4, date: "2026-10-15", text: "Hamulce działają jak nowe. W sobotę długa kolejka, lepiej przyjść w tygodniu." }
  ],
  "szybka-zebatka": [
    { author: "Michał P.", rating: 5, date: "2026-11-20", text: "Bikefitting przed sezonem na trenażerze. Po zmianie wysokości siodła przestały mnie boleć kolana." },
    { author: "Ewa D.", rating: 4, date: "2026-10-30", text: "Serwis 50 h widelca Fox zrobiony w dwa dni. Szkoda tylko, że nikt nie zadzwonił, kiedy rower był gotowy." },
    { author: "Grzegorz", rating: 4, date: "2026-09-18", text: "Koła po centrowaniu na stojaku są idealnie proste. Drożej niż w osiedlowym serwisie, ale widać różnicę." }
  ],
  "volt-rower": [
    { author: "Barbara N.", rating: 5, date: "2026-11-25", text: "Silnik Bosch zgłaszał błąd czujnika prędkości. Diagnostyka i aktualizacja oprogramowania zajęły godzinę." },
    { author: "Krzysztof", rating: 4, date: "2026-11-06", text: "Znają się na rowerach elektrycznych, ale na zastępczą baterię czekałem dwa tygodnie." },
    { author: "Joanna L.", rating: 3, date: "2026-10-11", text: "Sama naprawa w porządku, tylko termin przesuwał się dwa razy. Warto dzwonić i dopytywać." }
  ],
  "kazimierz-cycles": [
    { author: "Piotr Z.", rating: 5, date: "2026-11-30", text: "Na termin czekałem tydzień, ale rower wrócił lepszy niż z salonu. Każda śruba dokręcona momentem z instrukcji." },
    { author: "Natalia", rating: 5, date: "2026-11-14", text: "Pełny serwis amortyzatora RockShox. Dostałam zdjęcia zużytych uszczelek i krótkie wyjaśnienie, co wymienili." },
    { author: "Adam K.", rating: 5, date: "2026-10-22", text: "Ustawili napęd SRAM tak, że wreszcie nic nie przeskakuje na najmniejszej zębatce." }
  ],
  "wawelski-trybik": [
    { author: "Magda", rating: 5, date: "2026-11-26", text: "Złapałam gumę na bulwarach. Po kwadransie jechałam dalej na nowej dętce." },
    { author: "Łukasz B.", rating: 4, date: "2026-11-08", text: "Przegląd w dniu zgłoszenia, tak jak obiecali. Przy odbiorze było trochę zamieszania z kolejnością rowerów." },
    { author: "Irena", rating: 3, date: "2026-10-05", text: "Szybko i tanio, ale tylny hamulec trzeba było potem dociągnąć jeszcze raz." }
  ],
  "odra-bike": [
    { author: "Karolina M.", rating: 5, date: "2026-11-22", text: "Serwisują rowery całej naszej rodziny, łącznie z cargo, w którym wozimy dzieci. Zawsze cierpliwie tłumaczą, co zrobili." },
    { author: "Robert", rating: 5, date: "2026-10-31", text: "Trekkingowa Merida po przeglądzie jeździ cicho. Wymienili tylko to, co faktycznie było zużyte." },
    { author: "Hanna W.", rating: 4, date: "2026-10-09", text: "Rowerek córki gotowy na drugi dzień. Miejsca parkingowe pod serwisem często zajęte." }
  ],
  "krasnal-mtb": [
    { author: "Bartek S.", rating: 5, date: "2026-11-27", text: "Serwis 200 h widelca Fox 36 i odpowietrzenie hamulców. Na zjazdach w Sudetach rower pracuje jak nowy." },
    { author: "Ania G.", rating: 5, date: "2026-11-10", text: "Ustawili zawieszenie pod moją wagę i zabrali mnie na krótką jazdę testową. Pierwszy raz rozumiem, do czego służy SAG." },
    { author: "Marcin", rating: 4, date: "2026-10-19", text: "Bardzo dobra robota przy przejściu na tubeless. Najbliższy wolny termin był dopiero za cztery dni." }
  ],
  "koziolek": [
    { author: "Jacek F.", rating: 5, date: "2026-11-24", text: "Część do napędu mieli na półce, więc rower był gotowy tego samego dnia." },
    { author: "Dorota", rating: 4, date: "2026-11-03", text: "Diagnostyka Boscha sprawna i dokładna. W poniedziałek rano spora kolejka przy ladzie." },
    { author: "Wojtek T.", rating: 4, date: "2026-10-14", text: "Serwis amortyzatora SR Suntour w rozsądnej cenie. Przy odbiorze rama była trochę ubrudzona smarem." }
  ],
  "jezyce-pedal": [
    { author: "Zuza", rating: 5, date: "2026-11-19", text: "Wymieniłam łańcuch sama przy stanowisku, a mechanik pokazał mi, jak sprawdzić jego zużycie." },
    { author: "Kamil", rating: 4, date: "2026-10-27", text: "Dobra atmosfera i uczciwe ceny. Godziny otwarcia krótkie, trzeba się do nich dopasować." },
    { author: "Paulina R.", rating: 3, date: "2026-10-01", text: "Przegląd zrobiony porządnie, ale na rower czekałam dłużej, niż mówili przy przyjęciu." }
  ],
  "baltyk-cycle": [
    { author: "Sebastian", rating: 5, date: "2026-11-21", text: "Po sezonie nad morzem napęd był rudy od soli. Wyczyścili go, wymienili łańcuch i przerzutki znowu pracują cicho." },
    { author: "Monika J.", rating: 5, date: "2026-11-05", text: "Przegląd przed zimą w dobrej cenie. Doradzili, jak dbać o rower, który stoi na balkonie." },
    { author: "Artur", rating: 4, date: "2026-10-16", text: "Szybki serwis widelca RockShox. Na odbiór trzeba było poczekać do popołudnia." }
  ],
  "stocznia-velo": [
    { author: "Igor", rating: 5, date: "2026-11-23", text: "Pospawali pękniętą stalową ramę, której nikt inny nie chciał ruszyć. Malowanie proszkowe wyszło równo." },
    { author: "Klaudia", rating: 3, date: "2026-10-29", text: "Zwykły przegląd trwał prawie tydzień. Widać, że wolą projekty custom niż drobne naprawy." },
    { author: "Filip N.", rating: 2, date: "2026-10-07", text: "Na wymianę dętki czekałem dwa dni, bo wszyscy byli zajęci malowaniem ram. Do drobnych napraw wybrałbym inny serwis." }
  ]
};

/* liczba ocen od 5 do 1 gwiazdki: suma to liczba opinii, średnia daje ocenę serwisu */
const STAR_COUNTS = {
  "dynamo-praga": [186, 20, 4, 2, 2],
  "szybka-zebatka": [72, 14, 5, 3, 4],
  "volt-rower": [34, 11, 5, 3, 4],
  "kazimierz-cycles": [304, 22, 3, 1, 1],
  "wawelski-trybik": [49, 13, 6, 4, 4],
  "odra-bike": [111, 17, 6, 4, 4],
  "krasnal-mtb": [73, 8, 3, 2, 2],
  "koziolek": [82, 19, 8, 5, 5],
  "jezyce-pedal": [18, 9, 3, 2, 2],
  "baltyk-cycle": [130, 21, 7, 4, 5],
  "stocznia-velo": [19, 10, 5, 3, 4]
};
