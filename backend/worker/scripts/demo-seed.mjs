import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
import { hashPassword } from 'better-auth/crypto'

const directory = new URL('../.wrangler/opendesk-demo/', import.meta.url)
const accountFile = new URL('accounts.json', directory)
await mkdir(directory, { recursive: true })

let accounts
try {
  accounts = JSON.parse(await readFile(accountFile, 'utf8'))
} catch (error) {
  if (error.code !== 'ENOENT') throw error
  accounts = ['林同学', '周同学', '何同学'].map((name, index) => ({
    id: 'opendesk-demo-' + (index + 1),
    email: `student${index + 1}@example.com`,
    name,
    password: randomBytes(18).toString('base64url'),
  }))
  await writeFile(accountFile, JSON.stringify(accounts, null, 2) + '\n', { flag: 'wx' })
}

const samples = [
  ['derivatives', '一起复习函数与导数', '数学', '各准备三道典型题，交换解法并整理一页常见错误。', 4],
  ['physics-lab', '整理斜面实验的数据', '物理', '用同一份练习数据对比图表，讨论测量误差。', 3],
  ['english-reading', '英文短文小组共读', '英语', '每人挑一段做摘要，周末交换阅读笔记。', 5],
  ['javascript', 'JavaScript 入门结对练习', '计算机', '一起完成一个计时器页面，顺手写下调试步骤。', 4],
  ['math-review', '互相讲解概率题', '数学', '选出三道容易混淆的题，各自讲一遍思路。', 4],
  ['study-plan', '互相检查下周复习计划', '其他', '把计划拆成能做完的小任务，给彼此一条建议。', 3],
]

const sql = []
const quote = value => "'" + String(value).replaceAll("'", "''") + "'"
const now = "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')"
for (const account of accounts) {
  const id = quote(account.id)
  const hash = quote(await hashPassword(account.password))
  sql.push(
    `INSERT OR IGNORE INTO "user" (id, name, email, emailVerified, createdAt, updatedAt) VALUES (${id}, ${quote(account.name)}, ${quote(account.email)}, 1, ${now}, ${now});`,
    `INSERT OR IGNORE INTO "account" (id, accountId, providerId, userId, password, createdAt, updatedAt) VALUES (${id}, ${id}, 'credential', ${id}, ${hash}, ${now}, ${now});`,
  )
}

for (const [index, [slug, title, subject, description, capacity]] of samples.entries()) {
  const id = quote('demo-' + slug)
  const owner = quote(accounts[index % accounts.length].id)
  const status = index === 4 ? 'active' : index === 5 ? 'completed' : 'recruiting'
  const outcome = index === 5 ? quote('完成两份复习计划，已为每项任务安排时间。') : 'NULL'
  sql.push(
    `INSERT OR IGNORE INTO desks (id, owner_id, title, subject, description, capacity, status, outcome) VALUES (${id}, ${owner}, ${quote(title)}, ${quote(subject)}, ${quote(description)}, ${capacity}, ${quote(status)}, ${outcome});`,
    `INSERT OR IGNORE INTO desk_members (desk_id, user_id) VALUES (${id}, ${owner});`,
  )
  if (status !== 'recruiting') {
    sql.push(`INSERT OR IGNORE INTO desk_members (desk_id, user_id) VALUES (${id}, ${quote(accounts[0].id)});`)
    const task = status === 'active' ? '挑选三道例题' : '交换复习计划'
    const taskStatus = status === 'active' ? 'todo' : 'done'
    sql.push(`INSERT INTO desk_tasks (desk_id, created_by, title, status) SELECT ${id}, ${owner}, ${quote(task)}, '${taskStatus}' WHERE NOT EXISTS (SELECT 1 FROM desk_tasks WHERE desk_id = ${id} AND title = ${quote(task)});`)
  }
}

await writeFile(new URL('seed.sql', directory), sql.join('\n') + '\n')
console.log('Demo seed and account file prepared in .wrangler/opendesk-demo.')
