/** Flux en direct. Chaque source a un délai maximal et, quand c'est utile, une mémoire courte. */
async function json<T>(url: string, headers: Record<string, string> = {}): Promise<T> {
  const r = await fetch(url, { headers: { Accept: 'application/json', ...headers }, signal: AbortSignal.timeout(6000) })
  if (!r.ok) throw new Error(`${new URL(url).host} ${r.status}`)
  return (await r.json()) as T
}

/** Garde la dernière réponse pendant `ttl`, et la ressert si la source tombe en panne. */
function cached<T>(ttl: number, load: () => Promise<T>): () => Promise<T> {
  let value: T | undefined
  let at = 0
  let pending: Promise<T> | null = null
  return () => {
    if (value !== undefined && Date.now() - at < ttl) return Promise.resolve(value)
    pending ??= load()
      .then((v) => { value = v; at = Date.now(); return v })
      .catch((err) => { if (value !== undefined) return value; throw err })
      .finally(() => { pending = null })
    return pending
  }
}

export const weather = cached(10 * 60_000, async () => {
  const d = await json<{ current?: { temperature_2m?: number; weather_code?: number; wind_speed_10m?: number } }>(
    'https://api.open-meteo.com/v1/forecast?latitude=48.1173&longitude=-1.6778&current=temperature_2m,weather_code,wind_speed_10m')
  const c = d.current
  if (typeof c?.temperature_2m !== 'number') throw new Error('open-meteo: empty')
  return { temperature: c.temperature_2m, code: c.weather_code ?? 0, wind: c.wind_speed_10m ?? 0 }
})

export const markets = cached(15 * 60_000, async () => {
  // URTH : ETF qui suit l'indice MSCI World
  const d = await json<{ chart?: { result?: { indicators?: { quote?: { close?: (number | null)[] }[] } }[] } }>(
    'https://query1.finance.yahoo.com/v8/finance/chart/URTH?interval=1d&range=3mo', { 'User-Agent': 'Mozilla/5.0' })
  const closes = (d.chart?.result?.[0]?.indicators?.quote?.[0]?.close ?? []).filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
  if (closes.length < 2) throw new Error('yahoo: empty')
  return { change: ((closes[closes.length - 1] - closes[0]) / closes[0]) * 100, points: closes.map((v) => Math.round(v * 100) / 100) }
})

export async function cat(): Promise<{ text: string }> {
  // La source contient quelques anecdotes sinistres : on retire et on repioche
  const grim = /\b(skins?|kill|dead|death|die|died|burn|slaughter|euthan|eaten|poison|cancer|sacrific|witch|torture|pain|disease|afraid)/i
  const { data } = await json<{ data?: { fact: string }[] }>(`https://catfact.ninja/facts?max_length=170&limit=20&page=${1 + Math.floor(Math.random() * 12)}`)
  const kind = (data ?? []).map((d) => d.fact).filter((f) => !grim.test(f))
  if (!kind.length) throw new Error('catfact: empty')
  return { text: kind[Math.floor(Math.random() * kind.length)] }
}

export async function joke(): Promise<{ text: string }> {
  try {
    const d = await json<{ error?: boolean; setup?: string; delivery?: string }>(
      'https://v2.jokeapi.dev/joke/Programming,Pun?safe-mode&type=twopart')
    if (d.error || !d.setup || !d.delivery) throw new Error('jokeapi: empty')
    return { text: `${d.setup}\n${d.delivery}` }
  } catch {
    const d = await json<{ joke?: string }>('https://icanhazdadjoke.com/', { 'User-Agent': 'portfolio-website' })
    if (!d.joke) throw new Error('icanhazdadjoke: empty')
    return { text: d.joke }
  }
}
