import { Hono, type Context } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { createAuth, type Bindings } from './auth'

type Env = { Bindings: Bindings }
type ApiContext = Context<Env>
type Desk = {
  id: string
  ownerId: string
  capacity: number
  outcome?: string
  status: 'recruiting' | 'active' | 'completed'
  memberCount: number
  joined: number
}

const app = new Hono<Env>().basePath('/api')
const subjects = ['数学', '物理', '英语', '计算机', '其他']
const summary = `
  SELECT d.id, d.title, d.subject, d.description, d.capacity, d.status,
         d.owner_id AS ownerId, u.name AS ownerName,
         d.created_at AS createdAt, d.updated_at AS updatedAt,
         (SELECT count(*) FROM desk_members m WHERE m.desk_id = d.id) AS memberCount
  FROM desks d JOIN user u ON u.id = d.owner_id
`

function fail(status: 400 | 401 | 403 | 404 | 409 | 503, message: string): never {
  throw new HTTPException(status, { message })
}

function ok(c: ApiContext, data: unknown) {
  return c.json({ code: 200, message: 'success', data })
}

function field(value: unknown, max: number, label: string) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
    fail(400, `${label}需填写，最多 ${max} 字。`)
  }
  return value.trim()
}

async function input(c: ApiContext): Promise<Record<string, unknown>> {
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) fail(400, '请求格式不正确。')
  return body
}

async function actor(c: ApiContext, required = true) {
  const session = await createAuth(c.env, c.req.url).api.getSession({ headers: c.req.raw.headers })
  if (!session && required) fail(401, '请先登录。')
  return session?.user.id ?? ''
}

async function deskFor(c: ApiContext, userId: string) {
  const desk = await c.env.DB.prepare(`
    SELECT s.*, EXISTS (SELECT 1 FROM desk_members m WHERE m.desk_id = s.id AND m.user_id = ?) AS joined
    FROM (${summary} WHERE d.id = ?) s
  `).bind(userId, c.req.param('id')).first<Desk>()
  if (!desk) fail(404, '这个协作空间不存在。')
  return desk
}

async function member(c: ApiContext, active = false) {
  const userId = await actor(c)
  const desk = await deskFor(c, userId)
  if (!desk.joined) fail(403, '加入空间后才能查看或参与协作。')
  if (active && desk.status !== 'active') fail(409, '协作开始后才可以更新内容。')
  return { userId, desk }
}

app.use('*', async (c, next) => {
  await next()
  c.header('Cache-Control', 'no-store')
})

app.use('*', async (c, next) => {
  const origin = c.env.BETTER_AUTH_URL || new URL(c.req.url).origin
  if (!['GET', 'HEAD'].includes(c.req.method) && c.req.header('Origin') !== origin) {
    fail(403, '请求来源不受信任。')
  }
  await next()
})

app.on(['POST', 'GET'], '/auth/*', c => createAuth(c.env, c.req.url).handler(c.req.raw))
app.get('/settings', c => ok(c, { signup: c.env.DEMO_MODE !== 'true' }))
app.get('/health', async c => {
  await c.env.DB.prepare('SELECT 1 FROM desks LIMIT 1').all()
  return ok(c, { database: 'ready' })
})

app.get('/desks', async c => {
  const keyword = (c.req.query('q') || '').trim().slice(0, 100)
  const subject = c.req.query('subject') || ''
  const status = c.req.query('status') || ''
  const page = Math.max(1, Math.min(10000, Number.parseInt(c.req.query('page') || '1', 10) || 1))
  const like = '%' + keyword.replace(/[!%_]/g, '!$&') + '%'
  const { results } = await c.env.DB.prepare(`
    ${summary}
    WHERE (? = '' OR d.subject = ?) AND (? = '' OR d.status = ?)
      AND (d.title LIKE ? ESCAPE '!' OR d.description LIKE ? ESCAPE '!')
    ORDER BY d.created_at DESC, d.id DESC LIMIT 21 OFFSET ?
  `).bind(subject, subject, status, status, like, like, (page - 1) * 20).all()
  return ok(c, { items: results.slice(0, 20), hasNext: results.length > 20 })
})

app.get('/me/desks', async c => {
  const userId = await actor(c)
  const { results } = await c.env.DB.prepare(`
    ${summary} JOIN desk_members own ON own.desk_id = d.id AND own.user_id = ?
    ORDER BY d.updated_at DESC, d.id DESC
  `).bind(userId).all()
  return ok(c, results)
})

app.post('/desks', async c => {
  const userId = await actor(c)
  const body = await input(c)
  const title = field(body.title, 80, '标题')
  const description = field(body.description, 1000, '学习目标')
  const subject = field(body.subject, 20, '学科')
  const capacity = body.capacity
  if (!subjects.includes(subject)) fail(400, '请选择学科。')
  if (typeof capacity !== 'number' || !Number.isInteger(capacity) || capacity < 2 || capacity > 8) {
    fail(400, '人数上限须为 2 至 8。')
  }
  const id = crypto.randomUUID()
  const db = c.env.DB
  await db.batch([
    db.prepare('INSERT INTO desks (id, owner_id, title, subject, description, capacity) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(id, userId, title, subject, description, capacity),
    db.prepare('INSERT INTO desk_members (desk_id, user_id) VALUES (?, ?)').bind(id, userId),
  ])
  return ok(c, { id })
})

app.get('/desks/:id', async c => {
  const userId = await actor(c, false)
  const desk = await deskFor(c, userId)
  if (!desk.joined) return ok(c, { ...desk, joined: false, isOwner: false })
  const db = c.env.DB
  const [members, tasks, outcome] = await db.batch([
    db.prepare('SELECT u.id, u.name FROM desk_members m JOIN user u ON u.id = m.user_id WHERE m.desk_id = ? ORDER BY m.joined_at, u.name').bind(desk.id),
    db.prepare('SELECT id, title, status FROM desk_tasks WHERE desk_id = ? ORDER BY id').bind(desk.id),
    db.prepare('SELECT outcome FROM desks WHERE id = ?').bind(desk.id),
  ])
  return ok(c, {
    ...desk, joined: true, isOwner: desk.ownerId === userId,
    members: members.results, tasks: tasks.results, outcome: (outcome.results[0] as Pick<Desk, 'outcome'> | undefined)?.outcome,
  })
})

app.post('/desks/:id/join', async c => {
  const userId = await actor(c)
  const id = c.req.param('id')
  const result = await c.env.DB.prepare(`
    INSERT INTO desk_members (desk_id, user_id)
    SELECT d.id, ? FROM desks d WHERE d.id = ? AND d.status = 'recruiting'
      AND (SELECT count(*) FROM desk_members WHERE desk_id = d.id) < d.capacity
    ON CONFLICT (desk_id, user_id) DO NOTHING
  `).bind(userId, id).run()
  if (!result.meta.changes) {
    const desk = await deskFor(c, userId)
    if (desk.status !== 'recruiting') fail(409, '这个空间已停止招募。')
    if (!desk.joined) fail(409, '这个空间已满员。')
  }
  return ok(c, { joined: true })
})

app.post('/desks/:id/leave', async c => {
  const { userId, desk } = await member(c)
  if (desk.ownerId === userId) fail(403, '发起人不能退出自己创建的空间。')
  const result = await c.env.DB.prepare(`
    DELETE FROM desk_members WHERE desk_id = ? AND user_id = ?
      AND EXISTS (SELECT 1 FROM desks WHERE id = ? AND status = 'recruiting')
  `).bind(desk.id, userId, desk.id).run()
  if (!result.meta.changes) fail(409, '只有招募中的空间可以退出。')
  return ok(c, { joined: false })
})

app.get('/desks/:id/messages', async c => {
  const { desk } = await member(c)
  const after = Math.max(0, Number.parseInt(c.req.query('after') || '0', 10) || 0)
  const { results } = await c.env.DB.prepare(`
    SELECT m.id, u.name AS authorName, m.content, m.created_at AS createdAt
    FROM desk_messages m JOIN user u ON u.id = m.author_id
    WHERE m.desk_id = ? AND m.id > ? ORDER BY m.id LIMIT 100
  `).bind(desk.id, after).all()
  return ok(c, results)
})

app.post('/desks/:id/messages', async c => {
  const { userId, desk } = await member(c, true)
  const content = field((await input(c)).content, 2000, '留言')
  const result = await c.env.DB.prepare(`
    INSERT INTO desk_messages (desk_id, author_id, content)
    SELECT id, ?, ? FROM desks WHERE id = ? AND status = 'active'
  `).bind(userId, content, desk.id).run()
  if (!result.meta.changes) fail(409, '协作状态已变化，请刷新。')
  return ok(c, { id: result.meta.last_row_id })
})

app.post('/desks/:id/tasks', async c => {
  const { userId, desk } = await member(c, true)
  const title = field((await input(c)).title, 120, '任务标题')
  const result = await c.env.DB.prepare(`
    INSERT INTO desk_tasks (desk_id, created_by, title)
    SELECT id, ?, ? FROM desks WHERE id = ? AND status = 'active'
  `).bind(userId, title, desk.id).run()
  if (!result.meta.changes) fail(409, '协作状态已变化，请刷新。')
  return ok(c, { id: result.meta.last_row_id })
})

app.patch('/desks/:id/tasks/:taskId', async c => {
  const { desk } = await member(c, true)
  const { status } = await input(c)
  if (status !== 'todo' && status !== 'done') fail(400, '任务状态不正确。')
  const id = Number(c.req.param('taskId'))
  if (!Number.isSafeInteger(id) || id < 1) fail(404, '这个任务不存在。')
  const db = c.env.DB
  const result = await db.prepare(`
    UPDATE desk_tasks SET status = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
    WHERE id = ? AND desk_id = ? AND EXISTS (SELECT 1 FROM desks WHERE id = ? AND status = 'active')
  `).bind(status, id, desk.id, desk.id).run()
  if (!result.meta.changes) {
    if (!await db.prepare('SELECT 1 FROM desk_tasks WHERE id = ? AND desk_id = ?').bind(id, desk.id).first()) {
      fail(404, '这个任务不存在。')
    }
    fail(409, '协作状态已变化，请刷新。')
  }
  return ok(c, { id, status })
})

app.patch('/desks/:id/status', async c => {
  const { userId, desk } = await member(c)
  if (desk.ownerId !== userId) fail(403, '只有发起人可以开始或完成协作。')
  const { status, outcome } = await input(c)
  if (status !== 'active' && status !== 'completed') fail(400, '协作状态不正确。')
  const db = c.env.DB
  const time = "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')"
  if (status === 'active') {
    const result = await db.prepare(`
      UPDATE desks SET status = 'active', updated_at = ${time}
      WHERE id = ? AND owner_id = ? AND status = 'recruiting'
        AND (SELECT count(*) FROM desk_members WHERE desk_id = desks.id) >= 2
    `).bind(desk.id, userId).run()
    if (!result.meta.changes) fail(409, '空间须处于招募中，并且至少有两名成员。')
  } else {
    const result = await db.prepare(`
      UPDATE desks SET status = 'completed', outcome = ?, updated_at = ${time}
      WHERE id = ? AND owner_id = ? AND status = 'active'
        AND EXISTS (SELECT 1 FROM desk_tasks WHERE desk_id = desks.id AND status = 'done')
        AND NOT EXISTS (SELECT 1 FROM desk_tasks WHERE desk_id = desks.id AND status = 'todo')
    `).bind(field(outcome, 2000, '成果摘要'), desk.id, userId).run()
    if (!result.meta.changes) fail(409, '协作须在进行中，并且至少有一项任务且全部完成。')
  }
  return ok(c, { status })
})

app.notFound(c => c.json({ code: 404, message: '接口不存在。' }, 404))
app.onError((error, c) => {
  if (error instanceof HTTPException) return c.json({ code: error.status, message: error.message }, error.status)
  console.error('OpenDesk request failed:', error.message)
  return c.json({ code: 500, message: '服务暂时不可用，请稍后重试。' }, 500)
})

export default app
