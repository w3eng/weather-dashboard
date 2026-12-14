import { useEffect, useState } from 'react'
import { describe, getForecast, searchPlaces, type Forecast, type Place, type Sky, type Units } from './api'

type Loc = { name: string; latitude: number; longitude: number }

// Pełne nazwy klas, żeby Tailwind je wykrył.
const DAY: Record<Sky, string> = {
  clear: 'bg-linear-to-b from-leaf-800 to-leaf-700',
  cloud: 'bg-linear-to-b from-sage-800 to-sage-700',
  fog: 'bg-linear-to-b from-sage-800 to-mist-700',
  rain: 'bg-linear-to-b from-pine-900 to-pine-800',
  snow: 'bg-linear-to-b from-sage-800 to-pine-800',
  storm: 'bg-linear-to-b from-pine-950 to-leaf-900',
}
const NIGHT = 'bg-linear-to-b from-pine-950 to-leaf-950'

// Tło: ciepłe światło w rogu i układ izobar wokół ośrodka ciśnienia.
// Tło: lekkie przyciemnienie dla czytelności, ciepłe światło w rogu i układ izobar.
// Tło: lekkie przyciemnienie, ciepłe światło w rogu i układ izobar z akcentem co drugiej linii.
function Backdrop({ day }: { day: boolean }) {
  return (
    <>
      <div aria-hidden className="absolute inset-0 bg-black/10" />
      <div aria-hidden className={`absolute inset-0 ${day ? 'bg-[radial-gradient(ellipse_at_85%_0%,rgba(240,200,90,0.35),transparent_55%)]' : 'bg-[radial-gradient(ellipse_at_85%_0%,rgba(200,220,170,0.14),transparent_55%)]'}`} />
      <svg aria-hidden viewBox="0 0 800 800" preserveAspectRatio="xMidYMin slice"
        className="pointer-events-none absolute inset-0 h-full w-full text-white"
        fill="none" stroke="currentColor" strokeWidth="1">
        <g transform="rotate(-20 680 140)">
          {Array.from({ length: 10 }, (_, i) => (
            <ellipse key={i} cx="680" cy="140" rx={50 + i * 55} ry={28 + i * 34}
              strokeOpacity={i % 2 === 0 ? 0.12 : 0.06} />
          ))}
        </g>
      </svg>
    </>
  )
}

function readUrl(): { loc: Loc; units: Units } {
  const p = new URLSearchParams(location.search)
  const lat = Number(p.get('lat'))
  const lon = Number(p.get('lon'))
  const ok = p.has('lat') && p.has('lon') && Number.isFinite(lat) && Number.isFinite(lon)
  return {
    loc: ok ? { name: p.get('name') ?? 'Wybrane miejsce', latitude: lat, longitude: lon } : { name: 'Warszawa', latitude: 52.23, longitude: 21.01 },
    units: p.get('u') === 'imperial' ? 'imperial' : 'metric',
  }
}

function HourlyChart({ hours, unit }: { hours: Forecast['hourly']; unit: string }) {
  if (hours.length < 2) return null
  const W = 600, H = 120, P = 24
  const temps = hours.map((h) => h.temp)
  const lo = Math.min(...temps), hi = Math.max(...temps)
  const x = (i: number) => P + (i * (W - 2 * P)) / (hours.length - 1)
  const y = (v: number) => P + ((hi - v) * (H - 2 * P)) / (hi - lo || 1)
  const d = hours.map((h, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(h.temp).toFixed(1)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H + 20}`} role="img" className="w-full"
      aria-label={`Temperatura w najbliższych 24 godzinach: od ${Math.round(lo)} do ${Math.round(hi)} ${unit}`}>
      <path d={d} fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="miter" />
      {hours.map((h, i) =>
        i % 6 === 0 ? (
          <g key={h.time}>
            <rect x={x(i) - 4} y={y(h.temp) - 4} width="8" height="8" fill="currentColor" />
            <text x={x(i)} y={y(h.temp) - 10} textAnchor="middle" fontSize="13" fill="currentColor">{Math.round(h.temp)}°</text>
            <text x={x(i)} y={H + 16} textAnchor="middle" fontSize="12" fill="currentColor" opacity="0.7">{h.time.slice(11, 16)}</text>
          </g>
        ) : null,
      )}
    </svg>
  )
}

export default function App() {
  const initial = readUrl()
  const [loc, setLoc] = useState<Loc>(initial.loc)
  const [units, setUnits] = useState<Units>(initial.units)
  const [data, setData] = useState<Forecast | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retry, setRetry] = useState(0)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Place[]>([])

  useEffect(() => {
    const ctrl = new AbortController()
    setLoading(true)
    setError(null)
    getForecast(loc.latitude, loc.longitude, units, ctrl.signal)
      .then(setData)
      .catch((e: Error) => { if (e.name !== 'AbortError') setError(e.message || 'Nie udało się pobrać prognozy.') })
      .finally(() => { if (!ctrl.signal.aborted) setLoading(false) })
    const p = new URLSearchParams({ lat: String(loc.latitude), lon: String(loc.longitude), name: loc.name, u: units })
    history.replaceState(null, '', `?${p}`)
    return () => ctrl.abort()
  }, [loc, units, retry])

  useEffect(() => {
    if (query.trim().length < 2) { setResults([]); return }
    const ctrl = new AbortController()
    const t = setTimeout(() => {
      searchPlaces(query.trim(), ctrl.signal).then(setResults).catch(() => {})
    }, 300)
    return () => { clearTimeout(t); ctrl.abort() }
  }, [query])

  const unit = units === 'metric' ? '°C' : '°F'
  const now = data ? describe(data.current.code) : null
  const bg = data ? (data.current.isDay ? DAY[now!.sky] : NIGHT) : NIGHT

  return (
    <div className={`relative min-h-screen overflow-hidden text-white transition-colors duration-700 motion-reduce:transition-none ${bg}`}>
      <Backdrop day={data?.current.isDay ?? false} />
      <main className="relative mx-auto flex max-w-3xl flex-col gap-8 px-5 py-8">
        <header className="flex flex-wrap items-start gap-3">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="q" className="sr-only">Szukaj miejscowości</label>
            <input id="q" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Szukaj miejscowości"
              autoComplete="off"
              className="w-full border border-white/35 bg-black/15 px-4 py-2.5 placeholder-white/60 outline-none focus-visible:ring-2 focus-visible:ring-white" />
            {results.length > 0 && (
              <ul className="absolute z-10 mt-1 w-full overflow-hidden border border-white/20 bg-leaf-950">
                {results.map((r) => (
                  <li key={r.id}>
                    <button className="w-full px-4 py-2 text-left hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-none"
                      onClick={() => { setLoc({ name: r.name, latitude: r.latitude, longitude: r.longitude }); setQuery(''); setResults([]) }}>
                      {r.name} <span className="text-sm text-white/60">{r.region}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button onClick={() => setUnits(units === 'metric' ? 'imperial' : 'metric')}
            aria-label={`Zmień jednostki na ${units === 'metric' ? '°F' : '°C'}`}
            className="border border-white/35 bg-black/15 px-4 py-2.5 hover:bg-black/30 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none">
            {unit}
          </button>
        </header>

        {error && (
          <div role="alert" className="border-l-4 border-amber-300 bg-black/30 p-4">
            <p>{error}</p>
            <button onClick={() => setRetry((n) => n + 1)} className="mt-2 underline">Spróbuj ponownie</button>
          </div>
        )}

        {!data && loading && <p>Wczytuję prognozę…</p>}

        {data && now && (
          <div className={loading ? 'opacity-60' : ''} aria-busy={loading}>
            <section>
              <h1 className="text-2xl font-semibold">{loc.name}</h1>
              <p className="mt-6 text-8xl leading-none font-light">{Math.round(data.current.temp)}{unit}</p>
              <p className="mt-3 text-xl">{now.label}</p>
              <p className="mt-1 text-white/75">
                Odczuwalna {Math.round(data.current.feels)}° · wiatr {Math.round(data.current.wind)} {units === 'metric' ? 'km/h' : 'mph'} · wilgotność {data.current.humidity}%
              </p>
            </section>

            <section aria-labelledby="h24" className="mt-10">
              <h2 id="h24" className="mb-2 text-lg font-semibold">Najbliższe 24 godziny</h2>
              <HourlyChart hours={data.hourly} unit={unit} />
            </section>

            <section aria-labelledby="d7" className="mt-10">
              <h2 id="d7" className="mb-2 text-lg font-semibold">Następne 7 dni</h2>
              <ul className="divide-y divide-white/15">
                {data.daily.map((d) => (
                  <li key={d.date} className="grid grid-cols-[6rem_1fr_3rem_6rem] items-center gap-3 py-3 max-sm:grid-cols-[5rem_1fr_6rem]">
                    <span className="capitalize">{new Date(d.date + 'T12:00').toLocaleDateString('pl-PL', { weekday: 'long' })}</span>
                    <span className="truncate text-white/85">{describe(d.code).label}</span>
                    <span className="text-white/70 max-sm:hidden">{d.rain}%</span>
                    <span className="text-right">{Math.round(d.max)}° <span className="text-white/60">{Math.round(d.min)}°</span></span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}

        <footer className="space-y-1 text-sm text-white/60">
  <p>
    Dane: <a className="underline" href="https://open-meteo.com/">Open-Meteo</a>. Procent przy dniu to szansa opadów.
  </p>
  <p>Paweł Ziółkowski © 2026</p>
</footer>
      </main>
    </div>
  )
}