import { useQuery } from '@tanstack/react-query'

export default function App() {
  const health = useQuery({
    queryKey: ['health'],
    queryFn: async () => {
      const res = await fetch('/api/health')
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return (await res.json()) as { ok: boolean }
    },
  })

  return (
    <main className="min-h-screen bg-neutral-950 p-8 text-neutral-100">
      <h1 className="text-2xl font-bold">Project R</h1>
      <p className="mt-2 text-sm text-neutral-400">
        API: {health.isPending ? '확인 중…' : health.isError ? '연결 안 됨' : 'OK'}
      </p>
    </main>
  )
}
