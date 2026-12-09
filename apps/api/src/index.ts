import { createDb } from '@r/db'
import { sql } from 'drizzle-orm'
import { Hono } from 'hono'
import { cors } from 'hono/cors'

type Bindings = {
  DATABASE_URL: string
  // 배포된 web 주소들 (쉼표 구분). wrangler.jsonc vars 에서 설정
  WEB_ORIGINS?: string
}

const app = new Hono<{ Bindings: Bindings }>().basePath('/api')

app.use('*', (c, next) => {
  const allowed = (c.env.WEB_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean)
  return cors({
    origin: (origin) =>
      allowed.includes(origin) ||
      origin.startsWith('http://localhost:') ||
      // web Worker 본 주소 + 프리뷰 주소 (<version>-project-r-web.<sub>.workers.dev)
      /^https:\/\/([a-z0-9-]+-)?project-r-web\.[a-z0-9-]+\.workers\.dev$/.test(origin)
        ? origin
        : null,
  })(c, next)
})

app.get('/health', (c) => c.json({ ok: true }))

// Neon 연결 확인용: SELECT 1 + pg_trgm 확장 설치 여부
app.get('/db-check', async (c) => {
  if (!c.env.DATABASE_URL) {
    return c.json({ ok: false, error: 'DATABASE_URL 이 설정되지 않음' }, 500)
  }
  try {
    const db = createDb(c.env.DATABASE_URL)
    const ping = await db.execute(sql`select 1 as one`)
    const ext = await db.execute(
      sql`select extversion from pg_extension where extname = 'pg_trgm'`,
    )
    return c.json({
      ok: ping.rows.length === 1,
      pg_trgm: ext.rows[0]?.extversion ?? null,
    })
  } catch (e) {
    return c.json({ ok: false, error: e instanceof Error ? e.message : String(e) }, 500)
  }
})

export default app
