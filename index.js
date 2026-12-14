/**
 * Host half of the plugin radar bundle.
 *
 * Owns the cross-session radar store: one JSON file under the DSH home data
 * category (`<$DSH_HOME|~/.dsh>/data/dsh-radar-forge/radar.json`).
 * Exposes the store to agents through the `plugin_radar` tool and serves this
 * package's browser half through one exact web route: GET lists entries, POST
 * applies the page's status changes, record removals, market-source edits,
 * and track-from-market writes.
 * Unloading removes the tool and the route and keeps the stored data file.
 */
import { promises as fsp } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const OWNER_DIR = 'dsh-radar-forge'
const ROUTE_PATH = '/api/dsh-radar-forge/radar'
const STATUSES = ['candidate', 'installed', 'forged', 'retained', 'deleted']
const TYPES = ['dsh-plugin', 'mcp-server', 'claude-code-extension', 'codex-extension', 'npm-tool', 'other']

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function expandHome(value) {
  if (value === '~') return os.homedir()
  if (value.startsWith('~/') || value.startsWith('~\\')) return path.join(os.homedir(), value.slice(2))
  return value
}

/** Resolve the store file the same way @deepseek-ai/dsh-home-paths does: explicit $DSH_HOME, else ~/.dsh. */
function resolveDataFile() {
  const raw = process.env.DSH_HOME
  const home = raw !== undefined && raw.trim() !== '' ? expandHome(raw.trim()) : path.join(os.homedir(), '.dsh')
  return path.join(home, 'data', OWNER_DIR, 'radar.json')
}

const dataFile = resolveDataFile()

/** In-memory mirror of the store; every mutation goes through saveStore(). */
let entries = []
let saveChain = Promise.resolve()

/** Market index sources; persisted beside the store and served to the page. */
const sourcesFile = path.join(path.dirname(dataFile), 'sources.json')
let sources = []
let sourcesChain = Promise.resolve()

function newId() {
  return 'r-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8)
}

function normalizeEntry(raw) {
  if (!isRecord(raw) || typeof raw.name !== 'string' || raw.name.trim() === '') return undefined
  const now = new Date().toISOString()
  return {
    id: typeof raw.id === 'string' && raw.id !== '' ? raw.id : newId(),
    name: raw.name.trim(),
    sourceUrl: typeof raw.sourceUrl === 'string' ? raw.sourceUrl : '',
    type: TYPES.includes(raw.type) ? raw.type : '',
    need: typeof raw.need === 'string' ? raw.need : '',
    versionNotes: typeof raw.versionNotes === 'string' ? raw.versionNotes : '',
    status: STATUSES.includes(raw.status) ? raw.status : 'candidate',
    createdAt: typeof raw.createdAt === 'string' && raw.createdAt !== '' ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === 'string' && raw.updatedAt !== '' ? raw.updatedAt : now,
  }
}

/** Load the store; never throws. A corrupt file is set aside and the store starts empty. */
async function loadStore() {
  let text
  try {
    text = await fsp.readFile(dataFile, 'utf8')
  } catch (err) {
    if (!err || err.code !== 'ENOENT') {
      console.error('[plugin-radar] cannot read the store file:', err && err.message)
    }
    return
  }
  try {
    const parsed = JSON.parse(text)
    const list = isRecord(parsed) && Array.isArray(parsed.entries) ? parsed.entries : Array.isArray(parsed) ? parsed : []
    const loaded = []
    const seen = new Set()
    for (const raw of list) {
      const entry = normalizeEntry(raw)
      if (entry === undefined || seen.has(entry.id)) continue
      seen.add(entry.id)
      loaded.push(entry)
    }
    entries = loaded
  } catch (err) {
    console.error('[plugin-radar] store file is corrupt, setting it aside:', err && err.message)
    try {
      await fsp.rename(dataFile, dataFile + '.corrupt-' + Date.now())
    } catch {
      // Best effort: keep the in-memory store empty when the bad file cannot be moved.
    }
  }
}

/** Serialize one snapshot write (temp file + rename). The returned promise rejects on failure. */
function saveStore() {
  const snapshot = JSON.stringify({ version: 1, entries }, null, 2)
  const run = saveChain.catch(() => undefined).then(async () => {
    await fsp.mkdir(path.dirname(dataFile), { recursive: true })
    const tmp = dataFile + '.tmp'
    await fsp.writeFile(tmp, snapshot, 'utf8')
    await fsp.rename(tmp, dataFile)
  })
  saveChain = run.catch(() => undefined)
  return run
}

function sortedEntries() {
  return [...entries].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : a.updatedAt > b.updatedAt ? -1 : 0))
}

function listEntries(args) {
  const query = typeof args.query === 'string' ? args.query.trim().toLowerCase() : ''
  let status
  if (typeof args.status === 'string' && args.status.trim() !== '') {
    status = args.status.trim()
    if (!STATUSES.includes(status)) {
      throw new Error('plugin_radar: unknown status "' + status + '"; expected one of ' + STATUSES.join(', ') + '.')
    }
  }
  const matches = sortedEntries().filter(entry => {
    if (status !== undefined && entry.status !== status) return false
    if (query === '') return true
    const haystack = [entry.name, entry.type, entry.status, entry.need, entry.versionNotes, entry.sourceUrl]
      .join('\n')
      .toLowerCase()
    return haystack.includes(query)
  })
  return { total: matches.length, entries: matches }
}

async function upsertEntry(args) {
  const id = typeof args.id === 'string' && args.id.trim() !== '' ? args.id.trim() : undefined
  const nameArg = typeof args.name === 'string' && args.name.trim() !== '' ? args.name.trim() : undefined
  let target
  if (id !== undefined) target = entries.find(entry => entry.id === id)
  else if (nameArg !== undefined) target = entries.find(entry => entry.name.toLowerCase() === nameArg.toLowerCase())
  if (id !== undefined && target === undefined) {
    throw new Error('plugin_radar: no radar entry with id "' + id + '".')
  }
  if (target === undefined && nameArg === undefined) {
    throw new Error('plugin_radar: upsert needs "name" to create an entry, or the "id" of an existing entry to update.')
  }

  const patch = {}
  if (nameArg !== undefined) patch.name = nameArg
  for (const field of ['sourceUrl', 'need', 'versionNotes']) {
    if (args[field] === undefined) continue
    if (typeof args[field] !== 'string') {
      throw new Error('plugin_radar: "' + field + '" must be a string.')
    }
    patch[field] = args[field]
  }
  if (args.type !== undefined) {
    if (!TYPES.includes(args.type)) {
      throw new Error('plugin_radar: unknown type "' + String(args.type) + '"; expected one of ' + TYPES.join(', ') + '.')
    }
    patch.type = args.type
  }
  if (args.status !== undefined) {
    if (!STATUSES.includes(args.status)) {
      throw new Error('plugin_radar: unknown status "' + String(args.status) + '"; expected one of ' + STATUSES.join(', ') + '.')
    }
    patch.status = args.status
  }

  const now = new Date().toISOString()
  if (target === undefined) {
    const entry = {
      id: newId(),
      name: nameArg,
      sourceUrl: '',
      type: '',
      need: '',
      versionNotes: '',
      status: 'candidate',
      createdAt: now,
      updatedAt: now,
      ...patch,
    }
    entries.push(entry)
    await saveStore()
    return { created: true, entry }
  }
  Object.assign(target, patch, { updatedAt: now })
  await saveStore()
  return { created: false, entry: target }
}

/** Find one entry by its exact id; undefined when absent. */
function findEntryById(id) {
  const wanted = typeof id === 'string' ? id.trim() : ''
  return wanted === '' ? undefined : entries.find(entry => entry.id === wanted)
}

/** Status change shared by the web route and the tool: validate, stamp, persist. */
async function setEntryStatus(args) {
  const entry = findEntryById(args.id)
  if (entry === undefined) {
    throw new Error('plugin_radar: no radar entry with id "' + String(args.id) + '".')
  }
  if (!STATUSES.includes(args.status)) {
    throw new Error('plugin_radar: unknown status "' + String(args.status) + '"; expected one of ' + STATUSES.join(', ') + '.')
  }
  entry.status = args.status
  entry.updatedAt = new Date().toISOString()
  await saveStore()
  return { updated: true, entry }
}

/** Hard removal of one record, shared by the web route and the tool. */
async function removeEntryById(args) {
  const entry = findEntryById(args.id)
  if (entry === undefined) {
    throw new Error('plugin_radar: no radar entry with id "' + String(args.id) + '".')
  }
  entries = entries.filter(candidate => candidate !== entry)
  await saveStore()
  return { removed: true, entry }
}

/** JSON response helper shared by the web route's branches. */
function jsonResponse(payload, status) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })
}

/** Load the market sources; never throws. A corrupt file is set aside. */
async function loadSources() {
  let text
  try {
    text = await fsp.readFile(sourcesFile, 'utf8')
  } catch (err) {
    if (!err || err.code !== 'ENOENT') {
      console.error('[plugin-radar] cannot read the sources file:', err && err.message)
    }
    return
  }
  try {
    const parsed = JSON.parse(text)
    const list = isRecord(parsed) && Array.isArray(parsed.sources) ? parsed.sources : Array.isArray(parsed) ? parsed : []
    const loaded = []
    const seen = new Set()
    for (const raw of list) {
      const source = normalizeSource(raw)
      if (source === undefined || seen.has(source.url)) continue
      seen.add(source.url)
      loaded.push(source)
    }
    sources = loaded
  } catch (err) {
    console.error('[plugin-radar] sources file is corrupt, setting it aside:', err && err.message)
    try {
      await fsp.rename(sourcesFile, sourcesFile + '.corrupt-' + Date.now())
    } catch {
      // Best effort: keep the in-memory list empty when the bad file cannot be moved.
    }
  }
}

/** Normalize one source record; undefined for an unusable URL. */
function normalizeSource(raw) {
  if (!isRecord(raw) || typeof raw.url !== 'string') return undefined
  let url
  try {
    url = new URL(raw.url.trim())
  } catch {
    return undefined
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return undefined
  return {
    url: url.href,
    addedAt: typeof raw.addedAt === 'string' && raw.addedAt !== '' ? raw.addedAt : new Date().toISOString(),
  }
}

/** Serialize one sources snapshot write (temp file + rename). */
function saveSources() {
  const snapshot = JSON.stringify({ version: 1, sources }, null, 2)
  const run = sourcesChain.catch(() => undefined).then(async () => {
    await fsp.mkdir(path.dirname(sourcesFile), { recursive: true })
    const tmp = sourcesFile + '.tmp'
    await fsp.writeFile(tmp, snapshot, 'utf8')
    await fsp.rename(tmp, sourcesFile)
  })
  sourcesChain = run.catch(() => undefined)
  return run
}

function listSources() {
  return sources.map(source => ({ ...source }))
}

/** Add one market index source by URL; refuses duplicates and non-http(s). */
async function addSourceByUrl(rawUrl) {
  const source = normalizeSource({ url: rawUrl })
  if (source === undefined) {
    throw new Error('plugin_radar: sourceUrl must be an absolute http(s) URL.')
  }
  if (sources.some(existing => existing.url === source.url)) {
    throw new Error('plugin_radar: source already configured: ' + source.url)
  }
  sources.push(source)
  await saveSources()
  return { added: true, sources: listSources() }
}

/** Remove one configured market index source by URL. */
async function removeSourceByUrl(rawUrl) {
  const url = typeof rawUrl === 'string' ? rawUrl.trim() : ''
  let index = sources.findIndex(source => source.url === url)
  if (index === -1) {
    let href
    try {
      href = new URL(url).href
    } catch {
      href = undefined
    }
    if (href !== undefined) index = sources.findIndex(source => source.url === href)
  }
  if (index === -1) {
    throw new Error('plugin_radar: no configured source "' + url + '".')
  }
  sources.splice(index, 1)
  await saveSources()
  return { removed: true, sources: listSources() }
}

/** Create or update a radar entry from a market item; reuses upsert semantics. */
async function trackMarketEntry(args) {
  const item = isRecord(args.entry) ? args.entry : args
  if (typeof item.name !== 'string' || item.name.trim() === '') {
    throw new Error('plugin_radar: track needs a plugin name.')
  }
  return upsertEntry({
    name: item.name,
    sourceUrl: typeof item.sourceUrl === 'string' ? item.sourceUrl : '',
    type: TYPES.includes(item.type) ? item.type : 'other',
    need: typeof item.need === 'string' ? item.need : '',
    versionNotes: typeof item.versionNotes === 'string' ? item.versionNotes : '',
    status: STATUSES.includes(item.status) ? item.status : 'candidate',
  })
}

function createTool() {
  return {
    name: 'plugin_radar',
    description:
      'Record and query the cross-session plugin radar: DSH plugins and convertible candidates such as MCP servers, Claude Code/Codex extensions, and general npm tools. Call it after searching for plugin candidates, or after installing or forging one, so the radar page in the left sidebar keeps each entry\u2019s name, source link, type, matched need, version comparison notes, and lifecycle status up to date. "list" returns saved entries with optional keyword and status filtering; "upsert" creates an entry or updates the entry matched by id, else by name; "remove" permanently deletes one entry by id; "addSource" and "removeSource" manage the market index sources the radar page reads.',
    parameters: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: ['list', 'upsert', 'remove', 'addSource', 'removeSource'],
          description: 'The operation to perform.',
        },
        query: {
          type: 'string',
          description:
            'For action "list": case-insensitive keyword matched against name, type, status, need, version notes, and source link; omit to return every entry.',
        },
        id: {
          type: 'string',
          description: 'Entry id from a previous result. For "upsert" it selects the entry to update (omit to match by name or create); for "remove" it is required.',
        },
        sourceUrl: {
          type: 'string',
          description: 'For "addSource" and "removeSource": the absolute http(s) URL of a format-1 plugin market index.',
        },
        name: {
          type: 'string',
          description:
            'Plugin or candidate name. Required to create an entry; on update without id it selects the case-insensitively matching entry, and supplying it also renames.',
        },
        sourceUrl: {
          type: 'string',
          description: 'Source link: repository, registry, or documentation URL.',
        },
        type: {
          type: 'string',
          enum: TYPES,
          description: 'Candidate kind; stays unset on create when omitted.',
        },
        need: {
          type: 'string',
          description: 'The need or requirement this entry matches.',
        },
        versionNotes: {
          type: 'string',
          description: 'Version comparison notes, such as differences between candidate versions.',
        },
        status: {
          type: 'string',
          enum: STATUSES,
          description:
            'Lifecycle status: candidate (found, not adopted), installed, forged (rebuilt as a local DSH plugin), retained (kept deliberately), deleted (removed; the record stays for history). For action "list" it filters by exact status. Defaults to candidate on create.',
        },
      },
      required: ['action'],
      additionalProperties: false,
    },
    output: {
      schema: {
        type: 'object',
        description: 'Operation result.',
        additionalProperties: true,
      },
      render(args, value) {
        return [{ type: 'text', text: JSON.stringify(value, null, 2) }]
      },
    },
    async execute(args) {
      const safe = isRecord(args) ? args : {}
      if (safe.action === 'list') return listEntries(safe)
      if (safe.action === 'upsert') return upsertEntry(safe)
      if (safe.action === 'remove') return removeEntryById(safe)
      if (safe.action === 'addSource') return addSourceByUrl(safe.sourceUrl)
      if (safe.action === 'removeSource') return removeSourceByUrl(safe.sourceUrl)
      throw new Error('plugin_radar: unknown action ' + JSON.stringify(safe.action) + '; expected "list", "upsert", "remove", "addSource", or "removeSource".')
    },
  }
}

/** Required service: the tool registry this plugin contributes the radar tool to. */
export const inject = ['tools']

/**
 * Load the store, then register the agent tool and the read-only web route.
 * @param ctx - host plugin context.
 */
export async function apply(ctx) {
  await loadStore()
  await loadSources()
  ctx.effect(() => {
    const disposeTool = ctx.tools.register(createTool())
    const webServer = ctx.get('webServer')
    const disposeRoute = webServer === undefined
      ? undefined
      : webServer.register({
          kind: 'exact',
          path: ROUTE_PATH,
          auth: 'required',
          resource: async (request) => {
            if (request.method === 'GET' || request.method === 'HEAD') {
              return jsonResponse({ version: 1, entries: sortedEntries(), sources: listSources() }, 200)
            }
            if (request.method === 'POST') {
              let args
              try {
                args = await request.json()
              } catch {
                return jsonResponse({ error: 'body is not valid JSON' }, 400)
              }
              if (!isRecord(args)) return jsonResponse({ error: 'body must be a JSON object' }, 400)
              try {
                if (args.action === 'setStatus') return jsonResponse(await setEntryStatus(args), 200)
                if (args.action === 'remove') return jsonResponse(await removeEntryById(args), 200)
                if (args.action === 'addSource') return jsonResponse(await addSourceByUrl(args.sourceUrl), 200)
                if (args.action === 'removeSource') return jsonResponse(await removeSourceByUrl(args.sourceUrl), 200)
                if (args.action === 'track') return jsonResponse(await trackMarketEntry(args), 200)
                return jsonResponse({ error: 'unknown action "' + String(args.action) + '"; expected setStatus, remove, addSource, removeSource, or track' }, 400)
              } catch (err) {
                return jsonResponse({ error: err && err.message ? err.message : String(err) }, 400)
              }
            }
            return new Response(null, { status: 405, headers: { allow: 'GET, HEAD, POST' } })
          },
        })
    return () => {
      disposeTool()
      if (disposeRoute !== undefined) disposeRoute()
    }
  }, 'plugin-radar: tool and route')
}
