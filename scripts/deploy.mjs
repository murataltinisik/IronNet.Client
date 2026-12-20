// npm run deploy: builds the client and publishes it on a VPS behind Nginx, over the system's ssh/scp
// (Windows 10+, macOS and Linux ship them). Settings come from deploy/deploy.env.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const envFile = join(root, 'deploy', 'deploy.env')
if (!existsSync(envFile)) {
  console.error('deploy/deploy.env is missing: copy deploy/deploy.env.example and fill it in.')
  process.exit(1)
}
const env = Object.fromEntries(
  readFileSync(envFile, 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.trim() && !l.trim().startsWith('#') && l.includes('='))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()])
)
const need = (k) => {
  if (!env[k]) {
    console.error(`${k} is empty in deploy/deploy.env`)
    process.exit(1)
  }
  return env[k]
}
const host = need('DEPLOY_HOST')
const domain = need('DEPLOY_DOMAIN')
const dir = need('DEPLOY_DIR')
const upstream = need('DEPLOY_API_UPSTREAM').replace(/\/+$/, '')
const port = env.DEPLOY_PORT || '22'
const key = env.DEPLOY_KEY ? ['-i', env.DEPLOY_KEY] : []
// The folder's contents are replaced on every deploy: never a system folder by mistake.
if (!/^\/[^/]+\/[^/]+/.test(dir) || /^\/(etc|usr|bin|sbin|lib|boot|proc|sys|dev|root|home)\/?$/.test(dir)) {
  console.error(`DEPLOY_DIR must be a dedicated folder such as /var/www/my-panel (got "${dir}").`)
  process.exit(1)
}
const site = dir.replace(/\/+$/, '').split('/').pop()
const sq = (s) => `'${String(s).replace(/'/g, `'\\''`)}'`

const step = (title) => console.log(`\n▸ ${title}`)
function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' && cmd === 'npm', ...opts })
  if (r.status !== 0) {
    console.error(`\n✗ ${cmd} ${args.join(' ')} failed (${r.status ?? r.error?.message})`)
    process.exit(1)
  }
}
// -t: sudo on the server may ask for the password in this terminal.
const ssh = (script) => sh('ssh', ['-t', '-p', port, ...key, '-o', 'StrictHostKeyChecking=accept-new', host, script])

step('Build (npm run build)')
sh('npm', ['run', 'build'], { cwd: root })

step(`Upload to ${host}:${dir}`)
ssh(`sudo mkdir -p ${sq(dir)} && sudo chown -R "$(id -un)" ${sq(dir)} && find ${sq(dir)} -mindepth 1 -delete`)
sh('scp', ['-P', port, ...key, '-r', join(root, 'dist', '.'), `${host}:${dir}`])

step(`Nginx site for ${domain}`)
const conf = readFileSync(join(root, 'deploy', 'nginx.conf'), 'utf8').replaceAll('{{DOMAIN}}', domain).replaceAll('{{ROOT}}', dir).replaceAll('{{API_UPSTREAM}}', upstream)
const tmp = mkdtempSync(join(tmpdir(), 'ironnet-deploy-'))
const local = join(tmp, `${site}.conf`)
writeFileSync(local, conf)
sh('scp', ['-P', port, ...key, local, `${host}:/tmp/${site}.conf`])
rmSync(tmp, { recursive: true, force: true })
ssh(
  [
    'set -e',
    'command -v nginx >/dev/null || { echo "Nginx is not installed: sudo apt install nginx"; exit 1; }',
    // Debian/Ubuntu keep sites in sites-available; other distributions read conf.d.
    `if [ -d /etc/nginx/sites-available ]; then sudo mv /tmp/${site}.conf /etc/nginx/sites-available/${site}.conf && sudo ln -sf /etc/nginx/sites-available/${site}.conf /etc/nginx/sites-enabled/${site}.conf; else sudo mv /tmp/${site}.conf /etc/nginx/conf.d/${site}.conf; fi`,
    'sudo nginx -t',
    'sudo systemctl reload nginx'
  ].join(' && ')
)

if ((env.DEPLOY_HTTPS || '').toLowerCase() === 'yes') {
  step(`HTTPS certificate for ${domain} (certbot)`)
  const mail = env.DEPLOY_EMAIL ? `-m ${sq(env.DEPLOY_EMAIL)}` : '--register-unsafely-without-email'
  ssh(`command -v certbot >/dev/null || { echo "certbot is not installed: sudo apt install certbot python3-certbot-nginx"; exit 1; }; sudo certbot --nginx -d ${sq(domain)} --non-interactive --agree-tos ${mail} --redirect`)
}

console.log(`\n✔ Published: http${(env.DEPLOY_HTTPS || '').toLowerCase() === 'yes' ? 's' : ''}://${domain}`)
