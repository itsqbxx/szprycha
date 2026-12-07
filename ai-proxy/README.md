# Serwer pośredniczący dla czatu „Wirtualny mechanik”

Czat na stronie `diagnoza.html` pyta model DeepSeek przez ten mały serwer (Cloudflare Worker). Klucz API leży w sekrecie na serwerze, więc nie widać go w kodzie strony ani w repozytorium. Odwiedzający niczego nie wpisują, a za pytania płaci właściciel klucza.

Dopóki serwer nie działa, czat odpowiada z wbudowanej bazy objawów. Pod każdą odpowiedzią widać, skąd pochodzi.

## Dlaczego nie klucz w kodzie strony

Strona jest statyczna, a repozytorium publiczne. Klucz wpisany w JavaScript mógłby skopiować każdy i wydać środki z konta. Serwer pośredniczący trzyma klucz u siebie i przyjmuje tylko rozmowę o rowerze.

## Wdrożenie (około 5 minut)

1. Załóż darmowe konto na [dash.cloudflare.com](https://dash.cloudflare.com). Darmowy plan Workers obsługuje 100 000 zapytań dziennie.
2. Wejdź w **Workers & Pages → Create → Create Worker**, nadaj nazwę `szprycha-ai` i kliknij **Deploy**.
3. Kliknij **Edit code**, zastąp przykładowy kod zawartością `worker.js` i kliknij **Deploy**.
4. W **Settings → Variables and Secrets** kliknij **Add**, wybierz typ **Secret**, nazwij go `DEEPSEEK_API_KEY` i wklej klucz z [platform.deepseek.com/api_keys](https://platform.deepseek.com/api_keys).
5. Skopiuj adres workera (`https://szprycha-ai.<konto>.workers.dev`) i wpisz go w `diagnoza.html` w atrybucie okna czatu:

   ```html
   <div class="chat" id="czat" data-ai-proxy="https://szprycha-ai.<konto>.workers.dev">
   ```

Zamiast panelu można użyć Wranglera w tym katalogu: `npx wrangler deploy`, a potem `npx wrangler secret put DEEPSEEK_API_KEY`.

## Jak rozmawia strona z serwerem

Strona wysyła `POST` z ostatnimi wiadomościami i opisem roweru:

```json
{ "messages": [{ "role": "user", "content": "Piszczą hamulce" }], "bike": "Trek Marlin 7, górski" }
```

Serwer dokleja własne polecenie dla modelu i odsyła odpowiedź DeepSeek bez zmian. Model odpowiada obiektem JSON z polami `odpowiedz`, `naprawy`, `porada` i `pytanie`, a strona przyjmuje tylko naprawy z cennika Szprychy.

## Zabezpieczenia i koszty

- Serwer przyjmuje zapytania tylko ze strony `https://itsqbxx.github.io` (lista `ALLOWED_ORIGINS`). Nagłówek `Origin` da się podrobić poza przeglądarką, więc to ochrona przed innymi stronami, a nie przed skryptami.
- Polecenie dla modelu, model, temperaturę i limit tokenów ustala serwer. Z zewnątrz przychodzi najwyżej 10 wiadomości (od użytkownika do 600 znaków) i rower do 120 znaków.
- Z jednego adresu IP przechodzi najwyżej 8 pytań na minutę. Pewniejszy limit daje wiązanie **Rate Limiting** o nazwie `RATE_LIMITER`: kod sam z niego skorzysta.
- DeepSeek działa na przedpłatę: konto ma tyle środków, ile na nie wpłacisz, więc wydatki nie przekroczą doładowania. Gdy środki się skończą, czat wróci do bazy objawów.

## Prywatność

Rozmowa trafia do DeepSeek, którego serwery są w Chinach. Strona prosi, żeby nie wpisywać w niej danych osobowych.
