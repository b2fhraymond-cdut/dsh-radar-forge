#!/usr/bin/env node
/**
 * dsh-radar-forge community index builder.
 *
 * Scans GitHub (topic:dsh-plugin) and the npm registry (keywords:dsh-plugin) for
 * loadable DeepSeek Harness plugin packages, validates their manifests
 * structurally (a `dsh.bundle` or `dsh.client` declaration plus a valid name and
 * SemVer version), and writes a format-1 plugin market index consumable by both
 * the radar Market view and the DSH Discover tab.
 *
 * No dependencies; Node >= 18 (Electron's Node works via ELECTRON_RUN_AS_NODE).
 * Environment:
 *   GITHUB_TOKEN   optional; raises GitHub rate limits (search needs it for scale)
 *   HTTPS_PROXY    optional; honored by fetch when NODE_USE_ENV_PROXY=1 is also
 *                  set (Node >= 24); needed for local runs behind a CN proxy.
 *                  In GitHub Actions no proxy is set and fetch goes direct.
 * Arguments:
 *   --max-repos N  GitHub repos to verify (default 500)
 *   --npm-max N    npm search page size (default 250, registry cap)
 *   --out PATH     output file (default docs/community-index.json)
 *   --throttle MS  delay between GitHub calls (default 150)
 *
 * The index is a structural catalog, not a security audit: entries are claims
 * made by public manifests.
 */
import fs from 'node:fs/promises'
import path from 'node:path'

const args = process.argv.slice(2)
function argValue(name, fallback) {
  const i = args.indexOf('--' + name)
  return i !== -1 && args[i + 1] !== undefined ? args[i + 1] : fallback
}

const MAX_REPOS = Number(argValue('max-repos', process.env.MAX_REPOS || '500'))
const NPM_MAX = Math.min(Number(argValue('npm-max', process.env.NPM_MAX || '250')), 250)
const OUT = argValue('out', process.env.OUT || 'docs/community-index.json')
const TOKEN = argValue('token', process.env.GITHUB_TOKEN || '')
const PROXY = process.env.HTTPS_PROXY || process.env.https_proxy || ''
const THROTTLE_MS = Number(argValue('throttle', '150'))
const SEARCH_THROTTLE_MS = 6500

const PACKAGE_NAME = /^(?:@[a-z0-9][a-z0-9._~-]*\/)?[a-z0-9][a-z0-9._~-]*$/u
const SEMVER = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-(?:[0-9A-Za-z-]+)(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/
const COMMIT = /^[0-9a-f]{40}$/
const MAX_PUBLISH = 1e11

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
let lastCall = 0
async function throttle(ms) {
  const wait = lastCall + ms - Date.now()
  if (wait > 0) await sleep(wait)
  lastCall = Date.now()
}

/** One throttled GET returning parsed JSON; null on 404 or unparsable bodies. */
async function getJson(url, headers = {}, throttleMs = THROTTLE_MS) {
  await throttle(throttleMs)
  let response
  try {
    response = await fetch(url, {
      headers: { 'user-agent': 'dsh-radar-forge-indexer', accept: 'application/json', ...headers },
      redirect: 'follow',
    })
  } catch (err) {
    throw new Error('fetch failed on ' + url + ': ' + (err && err.message ? err.message : String(err)))
  }
  if (response.status === 404) return null
  if (response.status === 403 || response.status === 429) {
    throw new Error('rate limited (' + response.status + ') on ' + url + ' remaining=' + (response.headers.get('x-ratelimit-remaining') || '?'))
  }
  if (!response.ok) {
    const text = await response.text().catch(() => '')
    throw new Error('HTTP ' + response.status + ' on ' + url + ': ' + text.slice(0, 140).replace(/\s+/g, ' '))
  }
  try {
    return await response.json()
  } catch {
    return null
  }
}

function githubHeaders() {
  const headers = { accept: 'application/vnd.github+json' }
  if (TOKEN !== '') headers.authorization = 'Bearer ' + TOKEN
  return headers
}

/** A manifest is a loadable DSH plugin when it declares a bundle patch or a client half. */
function isDshPlugin(manifest) {
  if (!manifest || typeof manifest !== 'object') return false
  const dsh = manifest.dsh
  if (dsh && typeof dsh === 'object' && (dsh.bundle || dsh.client)) return true
  const keywords = Array.isArray(manifest.keywords) ? manifest.keywords : []
  if (keywords.includes('dsh-plugin') && manifest.exports && typeof manifest.exports === 'object' && './client' in manifest.exports) return true
  return false
}

function cleanString(value, maxLength = 500) {
  if (typeof value !== 'string') return undefined
  const text = value.trim()
  if (text === '') return undefined
  return text.length > maxLength ? text.slice(0, maxLength) : text
}

function authorString(value) {
  if (typeof value === 'string') return cleanString(value, 200)
  if (value && typeof value === 'object' && typeof value.name === 'string') return cleanString(value.name, 200)
  return undefined
}

function httpUrlString(value) {
  if (typeof value !== 'string') return undefined
  let url
  try {
    url = new URL(value.trim())
  } catch {
    return undefined
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return undefined
  return url.href
}

function repoUrlString(value) {
  if (typeof value === 'string') {
    let text = value.trim()
    if (text.startsWith('git+')) text = text.slice(4)
    if (text.startsWith('git://')) text = 'https://' + text.slice(6)
    if (text.startsWith('ssh://git@')) {
      const rest = text.slice('ssh://git@'.length)
      const slash = rest.indexOf('/')
      if (slash > 0) text = 'https://' + rest.slice(0, slash) + '/' + rest.slice(slash + 1)
    }
    if (text.endsWith('.git')) text = text.slice(0, -4)
    const scp = text.match(/^git@([^:]+):(.+)$/)
    if (scp) text = 'https://' + scp[1] + '/' + scp[2].replace(/\.git$/, '')
    return httpUrlString(text)
  }
  if (value && typeof value === 'object') return repoUrlString(value.url)
  return undefined
}

function enginesField(manifest) {
  const engines = manifest && manifest.engines
  if (!engines || typeof engines !== 'object') return undefined
  const range = engines.dsh
  if (typeof range !== 'string') return undefined
  const text = range.trim()
  if (text === '' || text.startsWith('workspace:')) return undefined
  if (!/^[\^~>=<*0-9]/.test(text) || text.length > 120) return undefined
  return { dsh: text }
}

function publishSeconds(value, fallback) {
  const parsed = typeof value === 'number' ? value : Math.floor(Date.parse(value) / 1000)
  if (!Number.isInteger(parsed) || parsed < 0 || parsed >= MAX_PUBLISH) return fallback
  return parsed
}

function keywordsField(manifest) {
  const keywords = Array.isArray(manifest.keywords) ? manifest.keywords : []
  const cleaned = keywords.filter(keyword => typeof keyword === 'string' && keyword.trim() !== '').slice(0, 10)
  return cleaned.length > 0 ? cleaned : undefined
}

async function scanNpm(nowSeconds) {
  const url = 'https://registry.npmjs.org/-/v1/search?text=' + encodeURIComponent('keywords:dsh-plugin') + '&size=' + NPM_MAX
  let data
  try {
    data = await getJson(url, {}, 400)
  } catch (err) {
    console.error('npm search failed: ' + err.message)
    return []
  }
  const objects = data && Array.isArray(data.objects) ? data.objects : []
  console.error('npm: ' + objects.length + ' search hits')
  const plugins = []
  for (const hit of objects) {
    const pkg = (hit && hit.package) || {}
    const name = typeof pkg.name === 'string' ? pkg.name : ''
    const version = typeof pkg.version === 'string' ? pkg.version : ''
    if (!PACKAGE_NAME.test(name) || name.length > 214 || !SEMVER.test(version)) continue
    let manifest
    try {
      manifest = await getJson('https://registry.npmjs.org/' + name + '/' + version, {}, 200)
    } catch {
      continue
    }
    if (!isDshPlugin(manifest || pkg)) continue
    const entry = {
      name,
      description: cleanString((manifest && manifest.description) || pkg.description),
      author: authorString(manifest && manifest.author) || (pkg.publisher && pkg.publisher.username ? String(pkg.publisher.username) : undefined),
      homepage: httpUrlString((manifest && manifest.homepage) || (pkg.links && pkg.links.npm)),
      repositoryUrl: repoUrlString((manifest && manifest.repository) || (pkg.links && pkg.links.repository)),
      keywords: keywordsField(manifest || pkg),
      stars: undefined,
      version,
      publishTimestamp: publishSeconds(pkg.date ? Date.parse(pkg.date) / 1000 : NaN, nowSeconds),
      source: { type: 'npm' },
      engines: enginesField(manifest || {}),
    }
    plugins.push(entry)
  }
  console.error('npm: ' + plugins.length + ' verified DSH plugins')
  return plugins
}

async function scanGitHub(nowSeconds) {
  const found = []
  const pages = Math.max(1, Math.ceil(MAX_REPOS / 100))
  for (let page = 1; page <= pages; page++) {
    const url = 'https://api.github.com/search/repositories?q=' + encodeURIComponent('topic:dsh-plugin') +
      '&sort=updated&order=desc&per_page=100&page=' + page
    let data
    try {
      data = await getJson(url, githubHeaders(), SEARCH_THROTTLE_MS)
    } catch (err) {
      console.error('github search page ' + page + ' failed: ' + err.message)
      break
    }
    const items = data && Array.isArray(data.items) ? data.items : []
    if (items.length === 0) break
    for (const repo of items) {
      if (found.length >= MAX_REPOS) break
      found.push(repo)
    }
    if (found.length >= MAX_REPOS || items.length < 100) break
  }
  console.error('github: ' + found.length + ' repos from search (token: ' + (TOKEN !== '' ? 'yes' : 'no') + ')')
  const plugins = []
  let skipped = 0
  for (const repo of found) {
    const fullName = repo.full_name
    try {
      const manifest = await getJson(
        'https://api.github.com/repos/' + fullName + '/contents/package.json',
        { ...githubHeaders(), accept: 'application/vnd.github.raw+1000' })
      if (!isDshPlugin(manifest)) { skipped++; continue }
      const name = typeof manifest.name === 'string' ? manifest.name : ''
      const version = typeof manifest.version === 'string' ? manifest.version : ''
      if (!PACKAGE_NAME.test(name) || name.length > 214 || !SEMVER.test(version)) { skipped++; continue }
      let commit = ''
      let published = publishSeconds(Math.floor(Date.parse(repo.pushed_at || repo.updated_at) / 1000), nowSeconds)
      try {
        const head = await getJson(
          'https://api.github.com/repos/' + fullName + '/commits/' + encodeURIComponent(repo.default_branch || 'HEAD'),
          githubHeaders())
        if (head && COMMIT.test(head.sha || '')) {
          commit = head.sha
          const when = head.commit && head.commit.committer && head.commit.committer.date
          if (when) published = publishSeconds(Math.floor(Date.parse(when) / 1000), published)
        }
      } catch {
        // keep the pushed_at fallback; without a commit the entry is dropped below
      }
      if (!COMMIT.test(commit)) { skipped++; continue }
      const repoUrl = httpUrlString(repo.html_url)
      if (!repoUrl) { skipped++; continue }
      plugins.push({
        name,
        description: cleanString(manifest.description || repo.description),
        author: authorString(manifest.author) || (repo.owner && repo.owner.login ? String(repo.owner.login) : undefined),
        homepage: httpUrlString(manifest.homepage),
        repositoryUrl: repoUrl,
        keywords: keywordsField(manifest),
        stars: typeof repo.stargazers_count === 'number' ? repo.stargazers_count : undefined,
        version,
        publishTimestamp: published,
        source: { type: 'git', url: repoUrl.replace(/\.git$/, ''), commit },
        engines: enginesField(manifest),
      })
    } catch (err) {
      skipped++
      console.error('repo ' + fullName + ': ' + err.message)
      if (/rate limited/.test(err.message)) {
        console.error('github: rate limited, stopping with partial results')
        break
      }
    }
  }
  console.error('github: ' + plugins.length + ' verified DSH plugins, skipped ' + skipped)
  return plugins
}

function buildIndex(entries) {
  const byName = new Map()
  for (const entry of entries) {
    const existing = byName.get(entry.name)
    if (existing) {
      // Prefer the npm-sourced entry (simpler install); keep the higher star count.
      if (existing.source.type === 'git' && entry.source.type === 'npm') {
        entry.stars = entry.stars ?? existing.stars
        byName.set(entry.name, entry)
      } else if (existing.stars === undefined && entry.stars !== undefined) {
        existing.stars = entry.stars
      }
      continue
    }
    byName.set(entry.name, entry)
  }
  const plugins = []
  for (const entry of byName.values()) {
    const plugin = { name: entry.name }
    if (entry.description !== undefined) plugin.description = entry.description
    if (entry.author !== undefined) plugin.author = entry.author
    if (entry.homepage !== undefined) plugin.homepage = entry.homepage
    if (entry.repositoryUrl !== undefined) plugin.repository = { url: entry.repositoryUrl }
    const metadata = {}
    if (entry.keywords !== undefined) metadata.keywords = entry.keywords
    if (entry.stars !== undefined) metadata.sortKeys = { stars: entry.stars }
    if (Object.keys(metadata).length > 0) plugin.metadata = metadata
    const version = {
      version: entry.version,
      publishTimestamp: entry.publishTimestamp,
      source: entry.source,
    }
    if (entry.engines !== undefined) version.engines = entry.engines
    plugin.versions = [version]
    plugins.push(plugin)
  }
  plugins.sort((a, b) => {
    const sa = a.metadata && a.metadata.sortKeys ? a.metadata.sortKeys.stars : -1
    const sb = b.metadata && b.metadata.sortKeys ? b.metadata.sortKeys.stars : -1
    if (sa !== sb) return sb - sa
    return a.name.localeCompare(b.name)
  })
  return {
    format: 1,
    title: { en: 'DSH community plugin index', zh: 'DSH 社区插件索引' },
    description: {
      en: 'Auto-built catalog of loadable DeepSeek Harness plugins discovered on GitHub (topic:dsh-plugin) and npm (keywords:dsh-plugin), structurally verified by dsh-radar-forge. Inclusion is not a security audit; review a plugin before installing.',
      zh: '由 dsh-radar-forge 自动构建的可加载 DSH 插件目录，来源为 GitHub（topic:dsh-plugin）与 npm（keywords:dsh-plugin），仅做结构校验。收录不等于安全审计，安装前请自行甄别。',
    },
    metadata: {
      sortKeys: {
        stars: { title: { en: 'GitHub stars', zh: 'GitHub 星数' }, order: 'desc' },
      },
    },
    plugins,
  }
}

async function main() {
  const nowSeconds = Math.floor(Date.now() / 1000)
  console.error('build-index: start (max-repos=' + MAX_REPOS + ', npm-max=' + NPM_MAX + ', proxy=' + (PROXY !== '' ? 'yes' : 'no') + ')')
  const npmPlugins = await scanNpm(nowSeconds)
  const githubPlugins = await scanGitHub(nowSeconds)
  const index = buildIndex([...npmPlugins, ...githubPlugins])
  const outFile = path.resolve(process.cwd(), OUT)
  await fs.mkdir(path.dirname(outFile), { recursive: true })
  await fs.writeFile(outFile, JSON.stringify(index, null, 2) + '\n', 'utf8')
  console.error('build-index: wrote ' + index.plugins.length + ' plugins to ' + outFile)
}

main().catch(err => {
  console.error('build-index: FATAL ' + (err && err.message ? err.message : String(err)))
  process.exitCode = 1
})
