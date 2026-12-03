import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'

const origin = new URL(process.env.OPENDESK_TEST_URL || 'http://127.0.0.1:8787').origin
const password = 'Test-' + randomUUID()
const run = randomUUID().slice(0, 8)

function client() {
  let cookie = ''
  return async (path, { method = 'GET', body, status = 200, headers = {} } = {}) => {
    const response = await fetch(origin + '/api' + path, {
      method,
      headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json', ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    const raw = await response.text()
    assert.equal(response.status, status, `${method} ${path}: ${response.status} ${response.status >= 400 ? raw : ''}`)
    assert.equal(response.headers.get('cache-control'), 'no-store', 'API response must not be cached')
    const setCookie = response.headers.getSetCookie().find(value => /session_token=/.test(value))
    if (setCookie) {
      assert.match(setCookie, /HttpOnly/i)
      if (origin.startsWith('https:')) assert.match(setCookie, /Secure/i)
      cookie = setCookie.split(';')[0]
    }
    const payload = JSON.parse(raw)
    return path.startsWith('/auth/') ? payload : payload.data
  }
}

const demoAccounts = process.env.OPENDESK_TEST_ACCOUNTS ? JSON.parse(process.env.OPENDESK_TEST_ACCOUNTS) : null
const persistedDeskId = process.env.OPENDESK_TEST_DESK_ID
const post = (body = {}, status = 200) => ({ method: 'POST', body, status })
const patch = (body, status = 200) => ({ method: 'PATCH', body, status })
const guest = client()
const a = client()
const b = client()
const c = client()
if (persistedDeskId) {
  assert.ok(demoAccounts?.length === 3, 'Persistence checks require the same three demo accounts.')
  const path = '/desks/' + encodeURIComponent(persistedDeskId)
  for (const [index, send] of [a, b, c].entries()) {
    const { email, password } = demoAccounts[index]
    await send('/auth/sign-in/email', post({ email, password }))
  }
  const desk = await a(path)
  assert.equal(desk.status, 'completed')
  assert.equal(desk.outcome, '已完成练习。')
  assert.equal(desk.memberCount, 2)
  assert.equal(desk.members.length, 2)
  assert.deepEqual(desk.tasks.map(({ title, status }) => ({ title, status })), [{ title: '完成第一题', status: 'done' }])
  const messages = await a(path + '/messages')
  assert.deepEqual(messages.map(item => item.content), ['我会完成第一题。', '我来检查解法。'])
  const [viewB, viewC] = await Promise.all([b(path), c(path)])
  assert.equal([viewB, viewC].filter(view => view.joined && view.outcome === desk.outcome).length, 1)
  assert.equal([viewB, viewC].filter(view => !view.joined && view.outcome === undefined).length, 1)
  await (viewB.joined ? c : b)(path + '/messages', { status: 403 })
  console.log(JSON.stringify({ status: 'PASS', check: 'persisted desk', deskId: persistedDeskId, origin }))
  process.exit(0)
}
const accounts = await Promise.all([a, b, c].map(async (send, index) => {
  const name = 'Test ' + 'ABC'[index]
  const email = `smoke-${run}-${index}@example.com`
  if (demoAccounts) {
    await send('/auth/sign-in/email', post(demoAccounts[index]))
    return demoAccounts[index]
  }
  await send('/auth/sign-up/email', post({ name, email, password }))
  return { email, password }
}))

assert.equal((await guest('/health')).database, 'ready')
await guest('/auth/sign-in/email', post({ ...accounts[0], password: 'incorrect!' }, 401))
const actor = await a('/auth/get-session')
assert.equal(actor.user.email, accounts[0].email)
const title = '验证协作 ' + run
const body = { title, subject: '数学', description: '两人完成一个任务并记录成果。', capacity: 2 }
await guest('/desks', post(body, 401))
await a('/desks', { ...post(body, 403), headers: { Origin: 'https://example.com' } })
await a('/desks', post({ ...body, capacity: 1 }, 400))
const { id } = await a('/desks', post(body))
const desk = '/desks/' + id
assert.equal((await a(desk)).memberCount, 1)
assert.equal((await guest(desk)).members, undefined)
assert.equal((await guest('/desks?' + new URLSearchParams({ q: run, subject: '数学' }))).items[0].id, id)
await a(desk + '/status', patch({ status: 'active' }, 409))
await b(desk + '/join', post())
await b(desk + '/leave', post())
assert.equal((await a(desk)).memberCount, 1)

const race = await Promise.all([b, c].map(send => send(desk + '/join', post()).then(() => true, async error => {
  if (!error.message.includes(': 409 ')) throw error
  return false
})))
assert.equal(race.filter(Boolean).length, 1)
const collaborator = race[0] ? b : c
const outsider = race[0] ? c : b
await collaborator(desk + '/join', post())
assert.equal((await a(desk)).memberCount, 2)
assert.equal((await collaborator('/me/desks')).some(item => item.id === id), true)
await outsider(desk + '/messages', { status: 403 })
await collaborator(desk + '/status', patch({ status: 'active' }, 403))
await a(desk + '/status', patch({ status: 'active' }))
await collaborator(desk + '/leave', post({}, 409))
const message = await collaborator(desk + '/messages', post({ content: '我会完成第一题。' }))
await a(desk + '/messages', post({ content: '我来检查解法。' }))
assert.equal((await a(desk + '/messages')).length, 2)
assert.equal((await collaborator(desk + '/messages?after=' + message.id)).length, 1)
const task = await collaborator(desk + '/tasks', post({ title: '完成第一题' }))
await outsider(desk + '/tasks/' + task.id, patch({ status: 'done' }, 403))
await a(desk + '/status', patch({ status: 'completed', outcome: '已完成练习。' }, 409))
await a(desk + '/tasks/' + task.id, patch({ status: 'done' }))
await a(desk + '/status', patch({ status: 'completed', outcome: '已完成练习。' }))
assert.equal((await collaborator(desk)).outcome, '已完成练习。')
assert.equal((await outsider(desk)).outcome, undefined)
await collaborator(desk + '/join', post({}, 409))
await outsider(desk + '/join', post({}, 409))
await collaborator(desk + '/leave', post({}, 409))
await collaborator(desk + '/messages', post({ content: '结束后拒绝发送' }, 409))
await collaborator(desk + '/tasks', post({ title: '结束后拒绝添加' }, 409))
await collaborator(desk + '/tasks/' + task.id, patch({ status: 'todo' }, 409))
await a(desk + '/status', patch({ status: 'active' }, 409))
await a(desk + '/status', patch({ status: 'completed', outcome: '结束后拒绝修改' }, 409))
const finished = await collaborator(desk)
assert.equal(finished.outcome, '已完成练习。')
assert.equal(finished.memberCount, 2)
assert.deepEqual(finished.tasks.map(({ title, status }) => ({ title, status })), [{ title: '完成第一题', status: 'done' }])
assert.equal((await collaborator(desk + '/messages')).length, 2)
await a('/auth/sign-out', post())
await a('/me/desks', { status: 401 })
await a('/auth/sign-in/email', post(accounts[0]))
assert.equal((await a(desk)).status, 'completed')
const deepLink = await fetch(origin + '/desks/' + id, { headers: { 'Sec-Fetch-Mode': 'navigate' } })
assert.equal(deepLink.status, 200)
assert.match(await deepLink.text(), /<title>OpenDesk/)
await guest('/not-an-api', { status: 404 })
console.log(JSON.stringify({ status: 'PASS', run, deskId: id, origin, assertions: 'auth, join race, permissions, discussion, tasks, completion, session restart, SPA route' }))
