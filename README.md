# Weather Dashboard

A weather dashboard for any city in the world: current conditions, a 24-hour temperature chart and a 7-day forecast. Built with React, TypeScript, Vite and Tailwind CSS, using the free [Open-Meteo](https://open-meteo.com/) API (no API key needed).

**[Live demo](https://w3eng.github.io/weather-dashboard/)**

![Screenshot of the dashboard](./docs/screenshot.png)

## Features

- City search with debouncing; outdated requests are cancelled, so a slow response can never overwrite a newer one
- Current temperature, feels-like temperature, wind and humidity
- 24-hour temperature chart drawn in plain SVG, with no charting library
- 7-day forecast with conditions, chance of precipitation and daily highs and lows
- °C / °F switch
- Shareable links: the selected city and units are stored in the URL
- Loading and error states, with a retry button
- Background colour and light change with the weather and the time of day
- Responsive layout, visible keyboard focus, labelled form controls, a text alternative for the chart and reduced-motion support

## Tech stack

- [React](https://react.dev/) 19
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/) 4
- GitHub Actions and GitHub Pages

## Getting started

Requirements: Node.js 20.19 or newer (CI uses Node 22) and npm.

```bash
git clone https://github.com/w3eng/weather-dashboard.git
cd weather-dashboard
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

Other scripts:

```bash
npm run build     # type-check and create a production build in dist/
npm run preview   # preview the production build locally
```

## Project structure

```
src/
├── api.ts        # Open-Meteo client: city search, forecast, weather code mapping
├── App.tsx       # UI, state, URL syncing and the hourly chart
├── index.css     # Tailwind import and the colour palette
└── main.tsx      # entry point
```

## Technical decisions

- **Open-Meteo.** Free, no registration and no secrets to manage, so the repository works right after cloning.
- **`AbortController` for every request.** Typing quickly or switching cities fast must not let an older response replace a newer one.
- **Chart in plain SVG.** A single simple chart does not justify an extra dependency, and SVG makes the line, markers and labels fully controllable.
- **State in the URL.** The view can be shared or bookmarked without a router or a backend.
- **`base: './'` in `vite.config.ts`.** The built site works on GitHub Pages regardless of the repository name.

## Deployment

Every push to `main` runs the workflow in `.github/workflows/deploy.yml`, which builds the project and publishes it to GitHub Pages.

## Roadmap

- Validate API responses (Zod) and add request caching (TanStack Query)
- Unit tests (Vitest) for weather code mapping and hourly data selection

## Data source

Weather data and geocoding by [Open-Meteo](https://open-meteo.com/), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Author

**Paweł Ziółkowski**
IT technician and painter, based in Częstochowa, Poland

- GitHub: [@w3eng](https://github.com/w3eng)

## License

This project is licensed under the MIT License.
