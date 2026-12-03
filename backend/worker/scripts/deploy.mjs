import { spawnSync } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { randomBytes } from 'node:crypto'

const cli = 'node_modules/wrangler/bin/wrangler.js'
const name = 'opendesk-prototype'

function run(args, { capture = false } = {}) {
  const result = spawnSync(process.execPath, args, {
    encoding: 'utf8',
    stdio: capture ? ['ignore', 'pipe', 'inherit'] : ['ignore', 'inherit', 'inherit'],
    env: { ...process.env, WRANGLER_SEND_METRICS: 'false' },
  })
  if (result.status !== 0) throw new Error(`Command failed: ${args.slice(0, 4).join(' ')}`)
  return result.stdout
}

try {
  const identity = JSON.parse(run([cli, 'whoami', '--json'], { capture: true }))
  if (!identity.loggedIn) throw new Error('Cloudflare login is required.')
} catch {
  throw new Error('Authenticate this machine with npm exec -- wrangler login before deploying.')
}
const databases = () => JSON.parse(run([cli, 'd1', 'list', '--json'], { capture: true }))
let database = databases().find(item => item.name === name)
if (!database) {
  run([cli, 'd1', 'create', name])
  database = databases().find(item => item.name === name)
}
if (!database?.uuid) throw new Error('Could not identify the OpenDesk D1 database.')

const config = JSON.parse(await readFile('wrangler.jsonc', 'utf8'))
config.d1_databases[0].database_id = database.uuid
config.vars = { DEMO_MODE: 'true' }
await writeFile('.deploy.json', JSON.stringify(config, null, 2) + '\n')

run(['scripts/demo-seed.mjs'])
run([cli, 'd1', 'migrations', 'apply', name, '--remote', '--config', '.deploy.json'])
run([cli, 'd1', 'execute', name, '--remote', '--file', '.wrangler/opendesk-demo/seed.sql', '--yes', '--config', '.deploy.json'])

await mkdir('.wrangler/opendesk-demo', { recursive: true })
const secrets = '.wrangler/opendesk-demo/secrets.json'
try {
  await writeFile(secrets, JSON.stringify({ BETTER_AUTH_SECRET: randomBytes(32).toString('hex') }), { flag: 'wx' })
} catch (error) {
  if (error.code !== 'EEXIST') throw error
}
run([cli, 'deploy', '--config', '.deploy.json', '--secrets-file', secrets])
