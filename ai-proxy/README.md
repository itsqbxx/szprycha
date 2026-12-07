# Serwer pośredniczący dla „Zapytaj AI”

Strona `diagnoza.html` może pytać model DeepSeek na dwa sposoby.

1. **Klucz użytkownika (działa od razu).** Odwiedzający wkleja własny klucz API w „Ustawieniach AI”. Klucz zostaje w jego przeglądarce (`sessionStorage`, a po zaznaczeniu „Zapamiętaj” `localStorage`) i trafia tylko do `api.deepseek.com`.
2. **Serwer pośredniczący (ten katalog).** Klucz leży w sekrecie Cloudflare Workers, a strona wysyła do serwera tylko opis objawów i opis roweru. Odwiedzający niczego nie wpisują, a płaci właściciel klucza.

## Wdrożenie na Cloudflare Workers

1. Załóż darmowe konto na [dash.cloudflare.com](https://dash.cloudflare.com).
2. Wejdź w **Workers & Pages → Create → Create Worker** i nadaj nazwę, na przykład `szprycha-ai`.
3. Kliknij **Edit code**, wklej zawartość `worker.js` i kliknij **Deploy**.
4. W **Settings → Variables and Secrets** dodaj sekret `DEEPSEEK_API_KEY` z kluczem z [platform.deepseek.com/api_keys](https://platform.deepseek.com/api_keys).
5. Skopiuj adres workera (`https://szprycha-ai.<konto>.workers.dev`) i wpisz go w `js/diagnoza.js`:

   ```js
   const AI_PROXY = "https://szprycha-ai.<konto>.workers.dev";
   ```

6. Podbij wersję skryptu w `diagnoza.html` (`js/diagnoza.js?v=…`), żeby przeglądarki pobrały nowy plik.

Zamiast panelu można użyć Wranglera: `npx wrangler deploy` w tym katalogu (konfiguracja w `wrangler.toml`), a potem `npx wrangler secret put DEEPSEEK_API_KEY`.

## Zabezpieczenia

- Serwer przyjmuje zapytania tylko ze strony `https://itsqbxx.github.io` (lista `ALLOWED_ORIGINS`). Nagłówek `Origin` da się podrobić poza przeglądarką, więc to ochrona przed innymi stronami, a nie przed skryptami.
- Polecenie dla modelu buduje serwer. Z zewnątrz przychodzi tylko opis (do 600 znaków) i rower (do 120 znaków), a model, temperatura i limit tokenów są stałe. Nie da się więc użyć serwera do innych zapytań.
- Opcjonalnie dodaj wiązanie **Rate Limiting** o nazwie `RATE_LIMITER` (Settings → Bindings). Kod sam z niego skorzysta i odpowie `429` po przekroczeniu limitu.
- Ustaw w panelu DeepSeek limit wydatków na koncie.

## Prywatność

Opis objawów trafia do DeepSeek, którego serwery są w Chinach. Strona prosi, żeby nie wpisywać w nim danych osobowych.
