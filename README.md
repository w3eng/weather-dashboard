# Pogoda – dashboard prognozy na 7 dni

Aplikacja pokazuje aktualną pogodę, wykres temperatury na 24 godziny i prognozę na 7 dni dla dowolnej miejscowości. Dane pochodzą z [Open-Meteo](https://open-meteo.com/) (bez klucza API).

**Demo:** https://w3eng.github.io/weather-dashboard

## Funkcje

- Wyszukiwanie miejscowości z opóźnieniem (debounce) i anulowaniem starych zapytań
- Stany ładowania i błędu z przyciskiem ponowienia
- Przełącznik °C / °F
- Stan widoku w adresie URL – link prowadzi do tej samej miejscowości i jednostek
- Tło zmienia się zależnie od pogody i pory dnia
- Wykres SVG bez zewnętrznych bibliotek, z opisem dla czytników ekranu

## Stack

React, TypeScript, Vite, Tailwind CSS 4

## Uruchomienie

```bash
npm install
npm run dev
npm run build
```

## Decyzje techniczne

- **Open-Meteo** – darmowe API bez rejestracji, więc repozytorium działa po sklonowaniu.
- **Wykres w czystym SVG** – jeden prosty wykres nie uzasadnia dodatkowej biblioteki.
- **`AbortController`** – szybkie pisanie lub zmiana miejscowości nie może nadpisać nowszych danych starszą odpowiedzią.
- **`base: './'`** w `vite.config.ts` – działa na GitHub Pages niezależnie od nazwy repozytorium.

## Dalsze kroki

- Walidacja odpowiedzi API (Zod) i cache (TanStack Query)
- Testy (Vitest) dla `describe()` i wyboru godzin w `getForecast()`
- Workflow GitHub Actions do wdrożenia na Pages
