import { createDb } from '@r/db'
import { sql } from 'drizzle-orm'
import { Hono } from 'hono'

type Bindings = {
  DATABASE_URL: string
}

const app = new Hono<{ Bindings: Bindings }>().basePath('/api')

app.get('/health', (c) => c.json({ ok: true }))

// Neon 연결 확인용: SELECT 1 + pg_trgm 확장 설치 여부
app.get('/db-check', async (c) => {
  if (!c.env.DATABASE_URL) {
    return c.json({ ok: false, error: 'DATABASE_URL 이 설정되지 않음 (apps/api/.dev.vars)' }, 500)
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
