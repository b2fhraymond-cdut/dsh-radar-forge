window.__ModuleLoader__.load({
  id: 'dsh-radar-forge',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const PKG = 'dsh-radar-forge'
    const PANEL_KEY = PKG + ':radar'
    const ROUTE = 'api/dsh-radar-forge/radar'
    const STATUSES = ['candidate', 'installed', 'forged', 'retained', 'deleted']
    const TYPES = ['dsh-plugin', 'mcp-server', 'claude-code-extension', 'codex-extension', 'npm-tool', 'other']
    const SORTS = ['updated-desc', 'updated-asc', 'name-asc', 'name-desc', 'status']
    const STATUS_TOKENS = {
      candidate: 'var(--dsw-alias-state-idle-primary)',
      installed: 'var(--dsw-alias-state-success-primary)',
      forged: 'var(--dsw-alias-brand-primary)',
      retained: 'var(--dsw-alias-state-warn-primary)',
      deleted: 'var(--dsw-alias-state-error-primary)',
    }

    const EN = {
      'nav.label': 'Plugin radar',
      'page.title': 'Plugin radar',
      'action.back': 'Back to conversation',
      'action.refresh': 'Refresh',
      'action.remove': 'Remove record',
      'action.removeConfirm': 'Permanently remove this radar record? This cannot be undone.',
      'view.ledger': 'Ledger',
      'view.market': 'Market',
      'filter.searchPlaceholder': 'Search name, need, type, notes, or link',
      'filter.statusGroup': 'Status filter',
      'filter.typeGroup': 'Type filter',
      'type.all': 'All types',
      'sort.label': 'Sort',
      'sort.updated-desc': 'Recently updated',
      'sort.updated-asc': 'Oldest updated',
      'sort.name-asc': 'Name A to Z',
      'sort.name-desc': 'Name Z to A',
      'sort.status': 'Grouped by status',
      'stats.total': 'Total',
      'status.candidate': 'Candidate',
      'status.installed': 'Installed',
      'status.forged': 'Forged',
      'status.retained': 'Retained',
      'status.deleted': 'Deleted',
      'type.dsh-plugin': 'DSH plugin',
      'type.mcp-server': 'MCP server',
      'type.claude-code-extension': 'Claude Code extension',
      'type.codex-extension': 'Codex extension',
      'type.npm-tool': 'npm tool',
      'type.other': 'Other',
      'field.need': 'Need',
      'field.versionNotes': 'Versions',
      'field.source': 'Source',
      'field.updated': 'Updated',
      'field.created': 'Created',
      'field.status': 'Status',
      'list.count': 'entries',
      'state.loading': 'Loading…',
      'state.error': 'Could not load radar data.',
      'state.retry': 'Retry',
      'state.empty': 'No entries yet. The radar fills up from conversations: when the agent searches for or forges a plugin candidate, it records the result here with the plugin_radar tool.',
      'state.noMatch': 'No entries match the current search or filter.',
      'state.saving': 'Saving…',
      'state.saveFailed': 'The change did not save',
      'card.expand': 'Show details',
      'card.collapse': 'Hide details',
      'market.addSource': 'Add index source',
      'market.sourcePlaceholder': 'https://…/index.json (format 1)',
      'market.add': 'Add',
      'market.cancel': 'Cancel',
      'market.removeSource': 'Remove source',
      'market.refreshSources': 'Reload indexes',
      'market.noSources': 'No index sources yet. Add a format-1 plugin index URL — GitHub raw or jsDelivr links work well.',
      'market.loading': 'Loading indexes…',
      'market.sourceError': 'Index failed to load',
      'market.empty': 'No plugins in the loaded indexes yet.',
      'market.noMatch': 'No plugins match the search.',
      'market.searchPlaceholder': 'Search market plugins',
      'market.track': 'Track in ledger',
      'market.tracked': 'In ledger',
      'market.copySpec': 'Copy install spec',
      'market.copied': 'Copied',
      'market.installSpec': 'Install spec',
      'market.version': 'Latest',
      'market.engines': 'engines.dsh',
      'market.author': 'Author',
      'market.published': 'Published',
      'market.fromSource': 'Index',
      'market.count': 'plugins',
    }
    const ZH = {
      'nav.label': '插件雷达',
      'page.title': '插件雷达',
      'action.back': '返回对话',
      'action.refresh': '刷新',
      'action.remove': '移除记录',
      'action.removeConfirm': '永久移除这条雷达记录吗？此操作不可撤销。',
      'view.ledger': '台账',
      'view.market': '市场',
      'filter.searchPlaceholder': '搜索名称、需求、类型、备注或链接',
      'filter.statusGroup': '状态筛选',
      'filter.typeGroup': '类型筛选',
      'type.all': '全部类型',
      'sort.label': '排序',
      'sort.updated-desc': '最近更新',
      'sort.updated-asc': '最早更新',
      'sort.name-asc': '名称 A→Z',
      'sort.name-desc': '名称 Z→A',
      'sort.status': '按状态分组',
      'stats.total': '共',
      'status.candidate': '候选',
      'status.installed': '已安装',
      'status.forged': '已锻造',
      'status.retained': '保留',
      'status.deleted': '删除',
      'type.dsh-plugin': 'DSH 插件',
      'type.mcp-server': 'MCP 服务',
      'type.claude-code-extension': 'Claude Code 扩展',
      'type.codex-extension': 'Codex 扩展',
      'type.npm-tool': 'npm 工具',
      'type.other': '其他',
      'field.need': '匹配需求',
      'field.versionNotes': '版本备注',
      'field.source': '来源',
      'field.updated': '更新于',
      'field.created': '创建于',
      'field.status': '状态',
      'list.count': '条记录',
      'state.loading': '加载中…',
      'state.error': '无法加载雷达数据。',
      'state.retry': '重试',
      'state.empty': '暂无记录。雷达条目由对话记录：当智能体检索或锻造插件候选后，会通过 plugin_radar 工具把结果保存到这里。',
      'state.noMatch': '没有符合当前搜索或筛选条件的记录。',
      'state.saving': '保存中…',
      'state.saveFailed': '修改未保存',
      'card.expand': '展开详情',
      'card.collapse': '收起详情',
      'market.addSource': '添加索引源',
      'market.sourcePlaceholder': 'https://…/index.json（格式 1）',
      'market.add': '添加',
      'market.cancel': '取消',
      'market.removeSource': '移除索引源',
      'market.refreshSources': '重新拉取',
      'market.noSources': '暂无索引源。添加一个格式 1 的插件索引地址——GitHub raw 或 jsDelivr 链接即可。',
      'market.loading': '索引加载中…',
      'market.sourceError': '索引加载失败',
      'market.empty': '已加载的索引中暂无插件。',
      'market.noMatch': '没有符合搜索的插件。',
      'market.searchPlaceholder': '搜索市场插件',
      'market.track': '记入台账',
      'market.tracked': '已在台账',
      'market.copySpec': '复制安装规格',
      'market.copied': '已复制',
      'market.installSpec': '安装规格',
      'market.version': '最新',
      'market.engines': 'engines.dsh',
      'market.author': '作者',
      'market.published': '发布于',
      'market.fromSource': '索引',
      'market.count': '个插件',
    }

    const CSS = [
      '.pradar-root { display: flex; flex-direction: column; height: 100%; min-height: 0; box-sizing: border-box; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); padding-top: var(--dsh-frame-top-clearance, 0px); }',
      '.pradar-header { display: flex; align-items: center; gap: 10px; padding: 10px 20px; border-bottom: 1px solid var(--dsw-alias-border-l1); flex: none; }',
      '.pradar-title { font-size: 15px; font-weight: 600; margin: 0; }',
      '.pradar-count { font-size: 12px; color: var(--dsw-alias-label-secondary); }',
      '.pradar-spacer { flex: 1 1 auto; }',
      '.pradar-tabs { display: flex; gap: 4px; padding: 8px 20px 0; flex: none; border-bottom: 1px solid var(--dsw-alias-border-l1); }',
      '.pradar-tab { padding: 6px 14px; border: 1px solid transparent; border-bottom: none; border-radius: 8px 8px 0 0; background: transparent; color: var(--dsw-alias-label-secondary); font-size: 13px; cursor: pointer; margin-bottom: -1px; }',
      '.pradar-tab:hover { color: var(--dsw-alias-label-primary); }',
      '.pradar-tab-active { border-color: var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-weight: 600; }',
      '.pradar-stats { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; padding: 10px 20px 0; flex: none; }',
      '.pradar-stat { display: inline-flex; align-items: center; gap: 6px; padding: 2px 10px; border-radius: 999px; border: 1px solid var(--dsw-alias-border-l2); background: transparent; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; cursor: pointer; }',
      '.pradar-stat:hover { border-color: var(--dsw-alias-label-secondary); }',
      '.pradar-stat[aria-pressed="true"] { background: var(--dsw-alias-bg-layer-2); border-color: currentColor; font-weight: 600; }',
      '.pradar-stat-dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; flex: none; }',
      '.pradar-toolbar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; padding: 10px 20px; flex: none; }',
      '.pradar-search { flex: 1 1 220px; min-width: 180px; box-sizing: border-box; padding: 6px 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-size: 13px; outline: none; }',
      '.pradar-search:focus { border-color: var(--dsw-alias-brand-primary); }',
      '.pradar-filters { display: flex; gap: 6px; flex-wrap: wrap; }',
      '.pradar-chip { padding: 3px 10px; border-radius: 999px; border: 1px solid var(--dsw-alias-border-l2); background: transparent; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; cursor: pointer; }',
      '.pradar-chip:hover { color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-label-secondary); }',
      '.pradar-chip[aria-pressed="true"] { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-bg-layer-2); }',
      '.pradar-sort { display: inline-flex; align-items: center; gap: 6px; }',
      '.pradar-select { padding: 3px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-size: 12.5px; outline: none; cursor: pointer; max-width: 170px; }',
      '.pradar-select:focus { border-color: var(--dsw-alias-brand-primary); }',
      '.pradar-banner { padding: 8px 20px 0; flex: none; }',
      '.pradar-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 10px 20px 20px; display: flex; flex-direction: column; gap: 10px; }',
      '.pradar-card { border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); padding: 10px 14px; display: flex; flex-direction: column; gap: 6px; flex: none; }',
      '.pradar-card-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; cursor: pointer; user-select: none; }',
      '.pradar-chevron { flex: none; color: var(--dsw-alias-label-secondary); transition: transform 0.15s ease; }',
      '.pradar-chevron-open { transform: rotate(90deg); }',
      '.pradar-name { font-weight: 600; font-size: 14px; overflow-wrap: anywhere; }',
      '.pradar-badge { font-size: 11px; padding: 1px 8px; border-radius: 999px; border: 1px solid currentColor; white-space: nowrap; }',
      '.pradar-badge-muted { color: var(--dsw-alias-label-secondary); }',
      '.pradar-field { font-size: 12.5px; color: var(--dsw-alias-label-secondary); display: flex; gap: 8px; align-items: baseline; }',
      '.pradar-field-label { flex: none; font-size: 11px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 4px; padding: 0 4px; color: var(--dsw-alias-label-secondary); }',
      '.pradar-notes { white-space: pre-wrap; overflow-wrap: anywhere; }',
      '.pradar-meta { display: flex; gap: 14px; align-items: baseline; font-size: 11.5px; color: var(--dsw-alias-label-secondary); flex-wrap: wrap; }',
      '.pradar-link { color: var(--dsw-alias-brand-primary); text-decoration: none; overflow-wrap: anywhere; }',
      '.pradar-link:hover { text-decoration: underline; }',
      '.pradar-card-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; border-top: 1px dashed var(--dsw-alias-border-l1); padding-top: 8px; }',
      '.pradar-icon-btn { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 8px; border: 1px solid transparent; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; flex: none; padding: 0; }',
      '.pradar-icon-btn:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }',
      '.pradar-btn { display: inline-flex; align-items: center; padding: 4px 12px; border-radius: 8px; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-size: 12.5px; cursor: pointer; }',
      '.pradar-btn:hover:not(:disabled) { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }',
      '.pradar-btn:disabled { opacity: 0.5; cursor: default; }',
      '.pradar-danger { border-color: var(--dsw-alias-state-error-primary); color: var(--dsw-alias-state-error-primary); }',
      '.pradar-danger:hover:not(:disabled) { border-color: var(--dsw-alias-state-error-primary); color: var(--dsw-alias-state-error-primary); background: var(--dsw-alias-bg-layer-2); }',
      '.pradar-empty { padding: 28px 8px; text-align: center; color: var(--dsw-alias-label-secondary); font-size: 13px; display: flex; flex-direction: column; gap: 10px; align-items: center; }',
      '.pradar-error { color: var(--dsw-alias-state-error-primary); overflow-wrap: anywhere; }',
      '.pradar-sources { display: flex; flex-direction: column; gap: 6px; padding: 10px 20px 0; flex: none; }',
      '.pradar-source { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--dsw-alias-label-secondary); flex-wrap: wrap; }',
      '.pradar-source-url { overflow-wrap: anywhere; max-width: 480px; }',
      '.pradar-dot { width: 8px; height: 8px; border-radius: 50%; flex: none; background: var(--dsw-alias-label-secondary); }',
      '.pradar-dot-ok { background: var(--dsw-alias-state-success-primary); }',
      '.pradar-dot-err { background: var(--dsw-alias-state-error-primary); }',
      '.pradar-dot-loading { background: var(--dsw-alias-state-idle-primary); }',
      '.pradar-source-add { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }',
      '.pradar-spec { font-size: 11.5px; color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); border-radius: 6px; padding: 2px 8px; overflow-wrap: anywhere; flex: 1 1 200px; }',
      '.pradar-market-icon { width: 22px; height: 22px; border-radius: 5px; flex: none; object-fit: contain; }',
    ].join('\n')

    /** Sidebar panel icon: a small radar sweep drawn with the host theme tokens. */
    function RadarIcon(props) {
      const size = props && typeof props.size === 'number' && props.size > 0 ? props.size : 16
      const color = props && props.active ? 'var(--dsw-alias-brand-primary)' : 'var(--dsw-alias-label-secondary)'
      return h('svg', {
        viewBox: '0 0 36 36', width: size, height: size,
        'aria-hidden': true, focusable: 'false',
        style: { display: 'block' },
      },
        h('circle', { cx: 18, cy: 18, r: 13, fill: 'none', stroke: color, strokeWidth: 2.4 }),
        h('circle', { cx: 18, cy: 18, r: 6.8, fill: 'none', stroke: color, strokeWidth: 1.6, opacity: 0.55 }),
        h('path', { d: 'M18 18 L18 5 A13 13 0 0 1 29.26 11.5 Z', fill: color, opacity: 0.3 }),
        h('path', { d: 'M18 18 L18 5', stroke: color, strokeWidth: 2, strokeLinecap: 'round' }),
        h('circle', { cx: 24.2, cy: 11.2, r: 2, fill: color }),
      )
    }

    /** Derive the install spec of one market version, mirroring marketInstallTarget. */
    function marketInstallSpec(name, version) {
      const source = version && version.source
      if (!source || typeof source !== 'object') return ''
      if (source.type === 'npm') {
        return typeof version.version === 'string' ? name + '@' + version.version : ''
      }
      if (source.type === 'git' && typeof source.url === 'string' && typeof source.commit === 'string') {
        const url = source.url.endsWith('.git') ? source.url : source.url + '.git'
        const suffix = typeof source.path === 'string' && source.path !== '' ? '&path:/' + source.path : ''
        return 'git+' + url + '#' + source.commit + suffix
      }
      return ''
    }

    /** Best host name of an index URL, for compact display. */
    function sourceHost(url) {
      try {
        return new URL(url).host
      } catch {
        return String(url)
      }
    }

    return {
      inject: ['slots', 'layout', 'locale'],
      apply(ctx) {
        const t = ctx.locale.bind(PKG)
        const subscribeLocale = (onChange) => ctx.locale.subscribe(onChange)
        const getLocaleRevision = () => ctx.locale.getSnapshot().revision
        const activeLang = () => {
          try {
            const snap = ctx.locale.getSnapshot()
            if (snap && typeof snap.language === 'string' && snap.language !== '') return snap.language
            if (snap && Array.isArray(snap.languages) && typeof snap.languages[0] === 'string') return snap.languages[0]
          } catch {
            // fall through to the default
          }
          return 'zh'
        }

        ctx.effect(() => {
          const disposeEn = ctx.locale.register(PKG, 'en', EN)
          const disposeZh = ctx.locale.register(PKG, 'zh', ZH)
          return () => {
            disposeEn()
            disposeZh()
          }
        }, 'plugin-radar: locale dictionaries')

        function statusLabel(value) {
          return STATUSES.includes(value) ? t('status.' + value) : value
        }
        function typeLabel(value) {
          return TYPES.includes(value) ? t('type.' + value) : value
        }
        function formatTime(value) {
          const time = new Date(value)
          return Number.isNaN(time.getTime()) ? value : time.toLocaleString()
        }
        function statusRank(value) {
          const index = STATUSES.indexOf(value)
          return index === -1 ? STATUSES.length : index
        }
        /** Resolve a format-1 localized text (string or language map) for the active language. */
        function pickLocalized(value, lang) {
          if (typeof value === 'string') return value
          if (value && typeof value === 'object') {
            const base = String(lang || 'zh').toLowerCase()
            if (typeof value[base] === 'string') return value[base]
            const primary = base.split('-')[0]
            if (typeof value[primary] === 'string') return value[primary]
            if (typeof value['zh'] === 'string') return value['zh']
            if (typeof value['en'] === 'string') return value['en']
            for (const member of Object.values(value)) {
              if (typeof member === 'string') return member
            }
          }
          return ''
        }

        function RadarPage() {
          React.useSyncExternalStore(subscribeLocale, getLocaleRevision)
          const [state, setState] = React.useState({ status: 'loading', entries: [], error: '' })
          const [query, setQuery] = React.useState('')
          const [status, setStatus] = React.useState('all')
          const [type, setType] = React.useState('all')
          const [sort, setSort] = React.useState('updated-desc')
          const [expanded, setExpanded] = React.useState({})
          const [busyId, setBusyId] = React.useState('')
          const [saveError, setSaveError] = React.useState('')
          const [reloadToken, setReloadToken] = React.useState(0)
          const [view, setView] = React.useState('ledger')
          const [sources, setSources] = React.useState([])
          const [market, setMarket] = React.useState({})
          const [marketQuery, setMarketQuery] = React.useState('')
          const [marketToken, setMarketToken] = React.useState(0)
          const [addingSource, setAddingSource] = React.useState(false)
          const [sourceDraft, setSourceDraft] = React.useState('')
          const [copiedSpec, setCopiedSpec] = React.useState('')
          const reload = React.useCallback(() => { setReloadToken(n => n + 1) }, [])
          const lang = activeLang()

          React.useEffect(() => {
            let cancelled = false
            setState(previous => ({ status: 'loading', entries: previous.entries, error: '' }))
            fetch(new URL(ROUTE, document.baseURI), {
              credentials: 'same-origin',
              headers: { accept: 'application/json' },
            })
              .then(response => {
                if (!response.ok) throw new Error('HTTP ' + response.status)
                return response.json()
              })
              .then(payload => {
                if (cancelled) return
                const list = payload && Array.isArray(payload.entries) ? payload.entries : []
                setSources(payload && Array.isArray(payload.sources) ? payload.sources : [])
                setState({ status: 'ready', entries: list, error: '' })
              })
              .catch(error => {
                if (cancelled) return
                const message = error && error.message ? String(error.message) : String(error)
                setState(previous => ({ status: 'error', entries: previous.entries, error: message }))
              })
            return () => { cancelled = true }
          }, [reloadToken])

          React.useEffect(() => {
            const onVisibility = () => {
              if (document.visibilityState === 'visible') reload()
            }
            window.addEventListener('focus', reload)
            document.addEventListener('visibilitychange', onVisibility)
            return () => {
              window.removeEventListener('focus', reload)
              document.removeEventListener('visibilitychange', onVisibility)
            }
          }, [reload])

          React.useEffect(() => {
            if (view !== 'market' || sources.length === 0) return undefined
            let cancelled = false
            const controller = new AbortController()
            const timer = setTimeout(() => controller.abort(), 20000)
            setMarket(previous => {
              const next = {}
              for (const source of sources) {
                const prior = previous[source.url]
                next[source.url] = prior && prior.status === 'ok' ? prior : { status: 'loading' }
              }
              return next
            })
            Promise.all(sources.map(source =>
              fetch(source.url, { signal: controller.signal, headers: { accept: 'application/json' } })
                .then(response => {
                  if (!response.ok) throw new Error('HTTP ' + response.status)
                  return response.json()
                })
                .then(doc => ({ url: source.url, doc }))
                .catch(error => ({ url: source.url, error: error && error.message ? String(error.message) : String(error) }))))
              .then(results => {
                if (cancelled) return
                setMarket(previous => {
                  const next = { ...previous }
                  for (const result of results) {
                    next[result.url] = result.error === undefined
                      ? { status: 'ok', doc: result.doc, fetchedAt: Date.now() }
                      : { status: 'error', error: result.error }
                  }
                  return next
                })
              })
            return () => {
              cancelled = true
              clearTimeout(timer)
              controller.abort()
            }
          }, [view, sources, marketToken])

          const postAction = React.useCallback((id, body, onSuccess) => {
            setBusyId(id)
            setSaveError('')
            fetch(new URL(ROUTE, document.baseURI), {
              method: 'POST',
              credentials: 'same-origin',
              headers: { 'content-type': 'application/json', accept: 'application/json' },
              body: JSON.stringify(body),
            })
              .then(response => response.json().catch(() => undefined).then(payload => {
                if (!response.ok) {
                  throw new Error(payload && payload.error ? String(payload.error) : 'HTTP ' + response.status)
                }
                return payload
              }))
              .then(payload => {
                if (typeof onSuccess === 'function') {
                  onSuccess(payload)
                  return
                }
                setState(previous => {
                  if (body.action === 'remove') {
                    return { ...previous, entries: previous.entries.filter(entry => entry.id !== id) }
                  }
                  const updated = payload && payload.entry
                  if (!updated) return previous
                  return {
                    ...previous,
                    entries: previous.entries.map(entry => (entry.id === updated.id ? { ...entry, ...updated } : entry)),
                  }
                })
              })
              .catch(error => {
                setSaveError(error && error.message ? String(error.message) : String(error))
              })
              .then(() => { setBusyId('') })
          }, [])

          const changeStatus = (entry, next) => {
            if (next !== entry.status) postAction(entry.id, { action: 'setStatus', id: entry.id, status: next })
          }
          const removeRecord = (entry) => {
            if (window.confirm(t('action.removeConfirm'))) postAction(entry.id, { action: 'remove', id: entry.id })
          }
          const toggleExpanded = (id) => {
            setExpanded(previous => ({ ...previous, [id]: !previous[id] }))
          }
          const submitSource = () => {
            const url = sourceDraft.trim()
            if (url === '') return
            postAction('source:' + url, { action: 'addSource', sourceUrl: url }, payload => {
              if (payload && Array.isArray(payload.sources)) {
                setSources(payload.sources)
                setAddingSource(false)
                setSourceDraft('')
                setMarketToken(n => n + 1)
              }
            })
          }
          const dropSource = (url) => {
            postAction('source:' + url, { action: 'removeSource', sourceUrl: url }, payload => {
              if (payload && Array.isArray(payload.sources)) setSources(payload.sources)
            })
          }
          const reloadMarket = () => { setMarketToken(n => n + 1) }
          const trackItem = (item) => {
            const notes = [
              item.latestVersion ? t('market.version') + ' ' + item.latestVersion : '',
              item.enginesDsh ? t('market.engines') + ' ' + item.enginesDsh : '',
              item.spec ? t('market.installSpec') + ' ' + item.spec : '',
            ].filter(part => part !== '').join('；')
            postAction('market:' + item.name, {
              action: 'track',
              name: item.name,
              sourceUrl: item.repoUrl || item.homepage || item.fromSource,
              type: 'dsh-plugin',
              need: (item.title && item.title !== item.name ? item.title + ' — ' : '') + String(item.description || '').slice(0, 160),
              versionNotes: notes,
              status: 'candidate',
            }, () => { reload() })
          }
          const copySpec = (item) => {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(item.spec).then(() => {
                setCopiedSpec(item.name)
                setTimeout(() => {
                  setCopiedSpec(previous => (previous === item.name ? '' : previous))
                }, 1500)
              }).catch(() => undefined)
            }
          }

          function normalizeMarketDoc(doc) {
            if (!doc || typeof doc !== 'object' || !Array.isArray(doc.plugins)) return []
            const items = []
            for (const raw of doc.plugins) {
              if (!raw || typeof raw !== 'object' || typeof raw.name !== 'string') continue
              const versions = Array.isArray(raw.versions) ? raw.versions : []
              const latest = versions.length > 0 && versions[0] && typeof versions[0] === 'object' ? versions[0] : null
              items.push({
                name: raw.name,
                title: pickLocalized(raw.title, lang),
                description: pickLocalized(raw.description, lang),
                icon: typeof raw.icon === 'string' ? raw.icon : '',
                author: typeof raw.author === 'string' ? raw.author : '',
                homepage: typeof raw.homepage === 'string' ? raw.homepage : '',
                repoUrl: raw.repository && typeof raw.repository.url === 'string' ? raw.repository.url : '',
                latestVersion: latest && typeof latest.version === 'string' ? latest.version : '',
                publishedAt: latest && typeof latest.publishTimestamp === 'number' ? latest.publishTimestamp * 1000 : 0,
                enginesDsh: latest && latest.engines && typeof latest.engines.dsh === 'string' ? latest.engines.dsh : '',
                spec: latest ? marketInstallSpec(raw.name, latest) : '',
                versionCount: versions.length,
              })
            }
            return items
          }

          const keyword = query.trim().toLowerCase()
          const counts = { all: state.entries.length }
          for (const value of STATUSES) counts[value] = 0
          for (const entry of state.entries) {
            if (typeof counts[entry.status] === 'number') counts[entry.status] += 1
          }
          const visible = state.entries
            .filter(entry => {
              if (status !== 'all' && entry.status !== status) return false
              if (type !== 'all' && entry.type !== type) return false
              if (keyword === '') return true
              const haystack = [entry.name, entry.type, entry.status, entry.need, entry.versionNotes, entry.sourceUrl]
                .join('\n')
                .toLowerCase()
              return haystack.includes(keyword)
            })
            .sort((a, b) => {
              if (sort === 'updated-asc') return a.updatedAt < b.updatedAt ? -1 : a.updatedAt > b.updatedAt ? 1 : 0
              if (sort === 'name-asc') return String(a.name).localeCompare(String(b.name))
              if (sort === 'name-desc') return String(b.name).localeCompare(String(a.name))
              if (sort === 'status') {
                const byStatus = statusRank(a.status) - statusRank(b.status)
                if (byStatus !== 0) return byStatus
                return a.updatedAt < b.updatedAt ? 1 : a.updatedAt > b.updatedAt ? -1 : 0
              }
              return a.updatedAt < b.updatedAt ? 1 : a.updatedAt > b.updatedAt ? -1 : 0
            })

          const marketItems = []
          for (const source of sources) {
            const loaded = market[source.url]
            if (loaded && loaded.status === 'ok') {
              for (const item of normalizeMarketDoc(loaded.doc)) {
                marketItems.push({ ...item, fromSource: source.url })
              }
            }
          }
          const marketKeyword = marketQuery.trim().toLowerCase()
          const marketVisible = marketItems.filter(item => {
            if (marketKeyword === '') return true
            return [item.name, item.title, item.description, item.author]
              .join('\n')
              .toLowerCase()
              .includes(marketKeyword)
          })
          const anySourceLoading = sources.some(source => {
            const loaded = market[source.url]
            return !loaded || loaded.status === 'loading'
          })
          const isTracked = (itemName) => {
            const needle = itemName.toLowerCase()
            return state.entries.some(entry => String(entry.name).toLowerCase().includes(needle))
          }

          function renderCard(entry) {
            const isOpen = expanded[entry.id] === true
            const busy = busyId === entry.id
            return h('article', { key: entry.id, className: 'pradar-card' },
              h('div', {
                className: 'pradar-card-head',
                role: 'button',
                tabIndex: 0,
                'aria-expanded': isOpen,
                title: isOpen ? t('card.collapse') : t('card.expand'),
                onClick: () => toggleExpanded(entry.id),
                onKeyDown: event => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    toggleExpanded(entry.id)
                  }
                },
              },
                h('svg', {
                  className: 'pradar-chevron' + (isOpen ? ' pradar-chevron-open' : ''),
                  viewBox: '0 0 16 16', width: 14, height: 14, 'aria-hidden': 'true', focusable: 'false',
                },
                  h('path', {
                    d: 'M6 3 L12 8 L6 13', fill: 'none', stroke: 'currentColor',
                    strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round',
                  })),
                h('span', { className: 'pradar-name' }, entry.name),
                h('span', {
                  className: 'pradar-badge',
                  style: { color: STATUS_TOKENS[entry.status] || 'var(--dsw-alias-label-secondary)' },
                }, statusLabel(entry.status)),
                entry.type ? h('span', { className: 'pradar-badge pradar-badge-muted' }, typeLabel(entry.type)) : null),
              entry.need ? h('div', { className: 'pradar-field' },
                h('span', { className: 'pradar-field-label' }, t('field.need')),
                h('span', null, entry.need)) : null,
              isOpen && entry.versionNotes ? h('div', { className: 'pradar-field' },
                h('span', { className: 'pradar-field-label' }, t('field.versionNotes')),
                h('span', { className: 'pradar-notes' }, entry.versionNotes)) : null,
              h('div', { className: 'pradar-meta' },
                entry.sourceUrl
                  ? h('a', {
                      className: 'pradar-link',
                      href: entry.sourceUrl,
                      target: '_blank',
                      rel: 'noreferrer noopener',
                    }, t('field.source') + ': ' + entry.sourceUrl)
                  : null,
                entry.updatedAt ? h('span', null, t('field.updated') + ' ' + formatTime(entry.updatedAt)) : null,
                isOpen && entry.createdAt ? h('span', null, t('field.created') + ' ' + formatTime(entry.createdAt)) : null,
                isOpen ? h('span', null, 'id: ' + entry.id) : null),
              h('div', { className: 'pradar-card-actions' },
                h('label', { className: 'pradar-field-label', htmlFor: 'pradar-status-' + entry.id }, t('field.status')),
                h('select', {
                  id: 'pradar-status-' + entry.id,
                  className: 'pradar-select',
                  value: STATUSES.includes(entry.status) ? entry.status : 'candidate',
                  disabled: busy,
                  onChange: event => changeStatus(entry, event.target.value),
                }, STATUSES.map(value => h('option', { key: value, value }, statusLabel(value)))),
                entry.status === 'deleted'
                  ? h('button', {
                      type: 'button',
                      className: 'pradar-btn pradar-danger',
                      disabled: busy,
                      onClick: () => removeRecord(entry),
                    }, t('action.remove'))
                  : null,
                busy ? h('span', { className: 'pradar-meta' }, t('state.saving')) : null))
          }

          function renderMarketCard(item) {
            const tracked = isTracked(item.name)
            const busy = busyId === 'market:' + item.name
            return h('article', { key: item.fromSource + '#' + item.name, className: 'pradar-card' },
              h('div', { className: 'pradar-card-head', style: { cursor: 'default' } },
                item.icon
                  ? h('img', { className: 'pradar-market-icon', src: item.icon, alt: '', referrerPolicy: 'no-referrer' })
                  : null,
                h('span', { className: 'pradar-name' }, item.title && item.title !== item.name ? item.title : item.name),
                item.title && item.title !== item.name ? h('span', { className: 'pradar-badge pradar-badge-muted' }, item.name) : null,
                item.latestVersion
                  ? h('span', { className: 'pradar-badge pradar-badge-muted' }, t('market.version') + ' ' + item.latestVersion)
                  : null,
                tracked
                  ? h('span', { className: 'pradar-badge', style: { color: STATUS_TOKENS.installed } }, t('market.tracked'))
                  : null),
              item.description ? h('div', { className: 'pradar-field' }, h('span', null, item.description)) : null,
              h('div', { className: 'pradar-meta' },
                item.author ? h('span', null, t('market.author') + ': ' + item.author) : null,
                item.publishedAt ? h('span', null, t('market.published') + ' ' + formatTime(new Date(item.publishedAt).toISOString())) : null,
                item.enginesDsh ? h('span', null, t('market.engines') + ': ' + item.enginesDsh) : null,
                item.versionCount > 1 ? h('span', null, t('field.versionNotes') + ': ' + item.versionCount) : null,
                item.repoUrl
                  ? h('a', { className: 'pradar-link', href: item.repoUrl, target: '_blank', rel: 'noreferrer noopener' }, t('field.source'))
                  : null,
                h('span', null, t('market.fromSource') + ': ' + sourceHost(item.fromSource))),
              item.spec
                ? h('div', { className: 'pradar-card-actions' },
                    h('code', { className: 'pradar-spec' }, item.spec),
                    h('button', {
                      type: 'button',
                      className: 'pradar-btn',
                      onClick: () => copySpec(item),
                    }, copiedSpec === item.name ? t('market.copied') : t('market.copySpec')),
                    h('button', {
                      type: 'button',
                      className: 'pradar-btn',
                      disabled: busy || tracked,
                      onClick: () => trackItem(item),
                    }, busy ? t('state.saving') : tracked ? t('market.tracked') : t('market.track')))
                : null)
          }

          const back = () => { ctx.layout.selectPanel(null) }

          let body
          if (state.status === 'error' && state.entries.length === 0) {
            body = h('div', { className: 'pradar-empty' },
              h('span', { className: 'pradar-error' }, t('state.error') + ' ' + state.error),
              h('button', { type: 'button', className: 'pradar-btn', onClick: reload }, t('state.retry')))
          } else if (state.status === 'loading' && state.entries.length === 0) {
            body = h('div', { className: 'pradar-empty' }, t('state.loading'))
          } else if (state.entries.length === 0) {
            body = h('div', { className: 'pradar-empty' }, t('state.empty'))
          } else if (visible.length === 0) {
            body = h('div', { className: 'pradar-empty' }, t('state.noMatch'))
          } else {
            body = visible.map(renderCard)
          }

          let marketBody
          if (sources.length > 0 && marketItems.length === 0 && anySourceLoading) {
            marketBody = h('div', { className: 'pradar-empty' }, t('market.loading'))
          } else if (marketItems.length === 0) {
            marketBody = h('div', { className: 'pradar-empty' }, t('market.empty'))
          } else if (marketVisible.length === 0) {
            marketBody = h('div', { className: 'pradar-empty' }, t('market.noMatch'))
          } else {
            marketBody = marketVisible.map(renderMarketCard)
          }

          return h('div', { className: 'pradar-root' },
            h('style', null, CSS),
            h('div', { className: 'pradar-header' },
              h('button', {
                type: 'button',
                className: 'pradar-icon-btn',
                title: t('action.back'),
                'aria-label': t('action.back'),
                onClick: back,
              }, h('svg', { viewBox: '0 0 16 16', width: 16, height: 16, 'aria-hidden': 'true' },
                h('path', {
                  d: 'M10 2 L4 8 L10 14',
                  fill: 'none', stroke: 'currentColor', strokeWidth: 1.8,
                  strokeLinecap: 'round', strokeLinejoin: 'round',
                }))),
              h('h1', { className: 'pradar-title' }, t('page.title')),
              view === 'ledger'
                ? h('span', { className: 'pradar-count' }, visible.length + ' / ' + state.entries.length + ' ' + t('list.count'))
                : null,
              h('div', { className: 'pradar-spacer' }),
              h('button', {
                type: 'button',
                className: 'pradar-btn',
                onClick: () => { reload(); if (view === 'market') setMarketToken(n => n + 1) },
                disabled: state.status === 'loading' || busyId !== '',
              }, t('action.refresh'))),
            h('div', { className: 'pradar-tabs', role: 'tablist' },
              h('button', {
                type: 'button',
                role: 'tab',
                'aria-selected': view === 'ledger',
                className: 'pradar-tab' + (view === 'ledger' ? ' pradar-tab-active' : ''),
                onClick: () => setView('ledger'),
              }, t('view.ledger') + ' · ' + state.entries.length),
              h('button', {
                type: 'button',
                role: 'tab',
                'aria-selected': view === 'market',
                className: 'pradar-tab' + (view === 'market' ? ' pradar-tab-active' : ''),
                onClick: () => setView('market'),
              }, t('view.market'))),
            view === 'ledger'
              ? h(React.Fragment, null,
                  state.entries.length > 0
                    ? h('div', { className: 'pradar-stats', role: 'group', 'aria-label': t('filter.statusGroup') },
                        h('button', {
                          type: 'button',
                          className: 'pradar-stat',
                          'aria-pressed': status === 'all',
                          onClick: () => setStatus('all'),
                        }, t('stats.total') + ' ' + counts.all),
                        STATUSES.map(value => h('button', {
                          key: value,
                          type: 'button',
                          className: 'pradar-stat',
                          'aria-pressed': status === value,
                          style: { color: STATUS_TOKENS[value] },
                          onClick: () => setStatus(status === value ? 'all' : value),
                        },
                          h('span', { className: 'pradar-stat-dot' }),
                          statusLabel(value) + ' ' + (counts[value] || 0))))
                    : null,
                  h('div', { className: 'pradar-toolbar' },
                    h('input', {
                      className: 'pradar-search',
                      type: 'search',
                      value: query,
                      placeholder: t('filter.searchPlaceholder'),
                      'aria-label': t('filter.searchPlaceholder'),
                      onChange: event => { setQuery(event.target.value) },
                    }),
                    h('div', { className: 'pradar-filters', role: 'group', 'aria-label': t('filter.typeGroup') },
                      h('button', {
                        type: 'button',
                        className: 'pradar-chip',
                        'aria-pressed': type === 'all',
                        onClick: () => { setType('all') },
                      }, t('type.all')),
                      TYPES.map(value => h('button', {
                        key: value,
                        type: 'button',
                        className: 'pradar-chip',
                        'aria-pressed': type === value,
                        onClick: () => { setType(value) },
                      }, typeLabel(value)))),
                    h('label', { className: 'pradar-sort' },
                      h('span', { className: 'pradar-field-label' }, t('sort.label')),
                      h('select', {
                        className: 'pradar-select',
                        value: sort,
                        onChange: event => { setSort(event.target.value) },
                      }, SORTS.map(value => h('option', { key: value, value }, t('sort.' + value)))))),
                  h('div', { className: 'pradar-body' }, body))
              : h(React.Fragment, null,
                  h('div', { className: 'pradar-sources' },
                    sources.length === 0 ? h('div', { className: 'pradar-meta' }, t('market.noSources')) : null,
                    sources.map(source => {
                      const loaded = market[source.url]
                      const dotClass = !loaded || loaded.status === 'loading'
                        ? 'pradar-dot-loading'
                        : loaded.status === 'ok' ? 'pradar-dot-ok' : 'pradar-dot-err'
                      const pluginCount = loaded && loaded.status === 'ok' && loaded.doc && Array.isArray(loaded.doc.plugins)
                        ? loaded.doc.plugins.length
                        : 0
                      return h('div', { key: source.url, className: 'pradar-source' },
                        h('span', { className: 'pradar-dot ' + dotClass }),
                        h('span', { className: 'pradar-source-url', title: source.url }, source.url),
                        loaded && loaded.status === 'ok'
                          ? h('span', { className: 'pradar-count' }, pluginCount + ' ' + t('market.count'))
                          : null,
                        loaded && loaded.status === 'error'
                          ? h('span', { className: 'pradar-error' }, t('market.sourceError') + ': ' + loaded.error)
                          : null,
                        h('button', {
                          type: 'button',
                          className: 'pradar-icon-btn',
                          title: t('market.removeSource'),
                          'aria-label': t('market.removeSource'),
                          disabled: busyId === 'source:' + source.url,
                          onClick: () => dropSource(source.url),
                        }, '\u2715'))
                    }),
                    addingSource
                      ? h('div', { className: 'pradar-source-add' },
                          h('input', {
                            className: 'pradar-search',
                            type: 'url',
                            value: sourceDraft,
                            placeholder: t('market.sourcePlaceholder'),
                            'aria-label': t('market.sourcePlaceholder'),
                            onChange: event => { setSourceDraft(event.target.value) },
                            onKeyDown: event => { if (event.key === 'Enter') submitSource() },
                          }),
                          h('button', {
                            type: 'button',
                            className: 'pradar-btn',
                            disabled: busyId !== '' || sourceDraft.trim() === '',
                            onClick: submitSource,
                          }, t('market.add')),
                          h('button', {
                            type: 'button',
                            className: 'pradar-btn',
                            onClick: () => { setAddingSource(false); setSourceDraft('') },
                          }, t('market.cancel')))
                      : h('div', { className: 'pradar-source-add' },
                          h('button', {
                            type: 'button',
                            className: 'pradar-btn',
                            onClick: () => setAddingSource(true),
                          }, '+ ' + t('market.addSource')),
                          h('button', {
                            type: 'button',
                            className: 'pradar-btn',
                            onClick: reloadMarket,
                            disabled: sources.length === 0,
                          }, t('market.refreshSources')))),
                  h('div', { className: 'pradar-toolbar' },
                    h('input', {
                      className: 'pradar-search',
                      type: 'search',
                      value: marketQuery,
                      placeholder: t('market.searchPlaceholder'),
                      'aria-label': t('market.searchPlaceholder'),
                      onChange: event => { setMarketQuery(event.target.value) },
                    }),
                    h('span', { className: 'pradar-count' }, marketVisible.length + ' / ' + marketItems.length + ' ' + t('market.count'))),
                  h('div', { className: 'pradar-body' }, marketBody)),
            saveError !== ''
              ? h('div', { className: 'pradar-banner' },
                  h('span', { className: 'pradar-error' }, t('state.saveFailed') + ': ' + saveError))
              : null)
        }

        ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_KEY,
          order: 20,
          label: () => t('nav.label'),
        }, RadarIcon)), 'plugin-radar: sidebar entry')

        ctx.effect(() => ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_KEY,
        }, RadarPage)), 'plugin-radar: main panel')
      },
    }
  },
})
