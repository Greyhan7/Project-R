// 개발: '' (Vite 프록시가 /api → localhost:8787)
// 배포: Pages 환경변수 VITE_API_URL = https://project-r-api.<subdomain>.workers.dev
const API_BASE = import.meta.env.VITE_API_URL ?? ''

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}/api${path}`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return (await res.json()) as T
}
