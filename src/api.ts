export type Units = 'metric' | 'imperial'
export type Sky = 'clear' | 'cloud' | 'fog' | 'rain' | 'snow' | 'storm'

export interface Place {
  id: number
  name: string
  region: string
  latitude: number
  longitude: number
}

export interface Forecast {
  current: { temp: number; feels: number; code: number; isDay: boolean; wind: number; humidity: number; time: string }
  hourly: { time: string; temp: number }[]
  daily: { date: string; code: number; max: number; min: number; rain: number }[]
}

async function getJson(url: string, signal?: AbortSignal) {
  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error(`Serwer pogodowy odpowiedział błędem (${res.status}).`)
  return res.json()
}

export async function searchPlaces(query: string, signal?: AbortSignal): Promise<Place[]> {
  const d = await getJson(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=pl`,
    signal,
  )
  return (d.results ?? []).map((r: any) => ({
    id: r.id,
    name: r.name,
    region: [r.admin1, r.country].filter(Boolean).join(', '),
    latitude: r.latitude,
    longitude: r.longitude,
  }))
}

export async function getForecast(lat: number, lon: number, units: Units, signal?: AbortSignal): Promise<Forecast> {
  const p = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: 'temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,relative_humidity_2m',
    hourly: 'temperature_2m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    timezone: 'auto',
    forecast_days: '7',
    temperature_unit: units === 'metric' ? 'celsius' : 'fahrenheit',
    wind_speed_unit: units === 'metric' ? 'kmh' : 'mph',
  })
  const d = await getJson(`https://api.open-meteo.com/v1/forecast?${p}`, signal)
  const start = Math.max(0, (d.hourly.time as string[]).findIndex((t) => t >= d.current.time.slice(0, 13) + ':00'))
  return {
    current: {
      temp: d.current.temperature_2m,
      feels: d.current.apparent_temperature,
      code: d.current.weather_code,
      isDay: d.current.is_day === 1,
      wind: d.current.wind_speed_10m,
      humidity: d.current.relative_humidity_2m,
      time: d.current.time,
    },
    hourly: (d.hourly.time as string[])
      .map((time, i) => ({ time, temp: d.hourly.temperature_2m[i] as number }))
      .slice(start, start + 24),
    daily: (d.daily.time as string[]).map((date, i) => ({
      date,
      code: d.daily.weather_code[i],
      max: d.daily.temperature_2m_max[i],
      min: d.daily.temperature_2m_min[i],
      rain: d.daily.precipitation_probability_max[i] ?? 0,
    })),
  }
}

// Kody WMO: https://open-meteo.com/en/docs#weathervariables
export function describe(code: number): { label: string; sky: Sky } {
  if (code === 0) return { label: 'Bezchmurnie', sky: 'clear' }
  if (code <= 2) return { label: 'Częściowe zachmurzenie', sky: 'cloud' }
  if (code === 3) return { label: 'Pochmurno', sky: 'cloud' }
  if (code <= 48) return { label: 'Mgła', sky: 'fog' }
  if (code <= 57) return { label: 'Mżawka', sky: 'rain' }
  if (code <= 67) return { label: 'Deszcz', sky: 'rain' }
  if (code <= 77) return { label: 'Śnieg', sky: 'snow' }
  if (code <= 82) return { label: 'Przelotny deszcz', sky: 'rain' }
  if (code <= 86) return { label: 'Przelotny śnieg', sky: 'snow' }
  return { label: 'Burza', sky: 'storm' }
}
