export async function fetchJson (url, { params, ...options } = {}) {
  const target = new URL(url)
  for (const [name, value] of Object.entries(params || {})) {
    target.searchParams.set(name, value)
  }
  const response = await fetch(target, options)
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} from ${target.pathname}`)
  }
  return response.json()
}
