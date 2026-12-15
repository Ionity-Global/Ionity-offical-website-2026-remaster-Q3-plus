/* ============================================================================
 * IONITY GLOBAL (PTY) LTD — UNIVERSAL INSTANT SEARCH ENGINE (Ctrl+K / /)
 * Indexes ionity.today + ionity.co.za + Ionity Assets Hub + Direct AEO FAQs
 * Policy 986 AED | (c) 2018-2026 Ionity Global (Pty) Ltd / AEDI
 * ============================================================================ */
(() => {
  if (window.__ionitySearchInit) return
  window.__ionitySearchInit = true

  const SITE_HOST = (location.hostname || '').replace(/^www\./, '').toLowerCase()
  const INDEX_URL = document.currentScript?.dataset?.index || '/search-index.json'
  const SEARCH_PAGE = document.currentScript?.dataset?.searchPage || '/search.html'

  let indexData = null
  let loadingPromise = null
  let activeScope = 'all'
  let activeRow = 0
  let currentResults = []

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  function highlight(text, tokens) {
    let out = esc(text)
    for (const t of tokens) {
      if (t.length < 2) continue
      const safe = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const re = t.length <= 2 ? new RegExp(`(\\b${safe})`, 'gi') : new RegExp(`(${safe})`, 'gi')
      out = out.replace(re, '<mark>$1</mark>')
    }
    return out
  }

  async function ensureIndex() {
    if (indexData) return indexData
    if (!loadingPromise) {
      loadingPromise = fetch(INDEX_URL)
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`)
          return r.json()
        })
        .then((data) => {
          indexData = data
          return data
        })
        .catch(() => ({ items: [] }))
    }
    return loadingPromise
  }

  function scoreItem(item, tokens) {
    if (!tokens.length) {
      // Default curated ordering: current site first, then priority
      const sameSite = item.site && SITE_HOST && item.site.includes(SITE_HOST) ? 10 : 0
      return (item.priority || 1) * 5 + sameSite
    }
    const title = (item.title || '').toLowerCase()
    const desc = (item.description || '').toLowerCase()
    const kw = (item.keywords || '').toLowerCase()
    const heads = (item.headings || '').toLowerCase()
    const body = (item.body || '').toLowerCase()
    const url = (item.url || '').toLowerCase()

    let score = 0
    for (const tok of tokens) {
      let matched = false
      if (title.includes(tok)) { score += title.startsWith(tok) ? 28 : 20; matched = true }
      if (kw.includes(tok)) { score += 14; matched = true }
      if (heads.includes(tok)) { score += 12; matched = true }
      if (desc.includes(tok)) { score += 9; matched = true }
      if (url.includes(tok)) { score += 8; matched = true }
      if (body.includes(tok)) { score += 4; matched = true }
      if (!matched) return 0 // AND semantics across tokens for high precision
    }
    if (item.site && SITE_HOST && item.site.includes(SITE_HOST)) score += 4
    score += (item.priority || 0.5) * 3
    return score
  }

  function runQuery(rawQuery, scope = 'all') {
    const items = indexData?.items || []
    const tokens = rawQuery.trim().toLowerCase().split(/\s+/).filter(Boolean)
    const filtered = items.filter((item) => {
      if (scope === 'all') return true
      if (scope === 'this') return item.site && SITE_HOST && item.site.includes(SITE_HOST)
      if (scope === 'ionity.today' || scope === 'ionity.co.za') return item.site === scope
      return item.scope === scope
    })

    const scored = []
    for (const item of filtered) {
      const s = scoreItem(item, tokens)
      if (s > 0) scored.push({ item, score: s })
    }
    scored.sort((a, b) => b.score - a.score)
    return { tokens, results: scored.map((x) => x.item) }
  }

  // Expose helper for dedicated search.html page
  window.IonitySearchEngine = {
    ensureIndex,
    runQuery,
    highlight,
    esc,
    openModal: () => openModal(),
  }

  // Build Spotlight Modal lazily on DOMContentLoaded
  let backdrop, inputEl, resultsEl, tabsEl, fullSearchLink

  function syncHeaderClearance() {
    const bc = document.querySelector('.ion-bc-bar')
    if (!bc || document.getElementById('ion-full-search-input')) return
    let maxBottom = 0
    document.querySelectorAll('header, nav').forEach((el) => {
      if (el === bc || el.classList.contains('ion-bc-bar')) return
      const cs = getComputedStyle(el)
      if (cs.position === 'fixed' || cs.position === 'sticky') {
        const r = el.getBoundingClientRect()
        if (r.height > 20 && r.top < 140 && r.bottom > maxBottom) maxBottom = r.bottom
      }
    })
    if (maxBottom > 0) {
      bc.style.setProperty('--ion-bc-top', `${Math.ceil(maxBottom) + 14}px`)
    }
  }

  function buildUI() {
    syncHeaderClearance()
    window.addEventListener('resize', syncHeaderClearance, { passive: true })

    // Inject floating search pill only if page has no inline search trigger & no dedicated search input
    if (!document.getElementById('ion-full-search-input') && !document.querySelector('[data-ion-open-search]')) {
      const fab = document.createElement('button')
      fab.type = 'button'
      fab.className = 'ion-search-fab'
      fab.setAttribute('aria-label', 'Search Ionity Global')
      fab.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><span>Search Ionity</span><kbd>Ctrl K</kbd>`
      fab.addEventListener('click', openModal)
      document.body.appendChild(fab)
    }

    backdrop = document.createElement('div')
    backdrop.className = 'ion-search-backdrop'
    backdrop.hidden = true
    backdrop.setAttribute('role', 'dialog')
    backdrop.setAttribute('aria-modal', 'true')
    backdrop.setAttribute('aria-label', 'Search Ionity Global')
    backdrop.innerHTML = `
      <div class="ion-search-dialog">
        <div class="ion-search-input-row">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
          <input type="search" id="ion-modal-input" placeholder="Search ionity.today, ionity.co.za, software, IoT, assets, FAQs…" autocomplete="off" spellcheck="false">
          <button type="button" class="ion-search-close" id="ion-modal-close">ESC</button>
        </div>
        <div class="ion-search-tabs" id="ion-modal-tabs">
          <button type="button" class="ion-search-tab active" data-scope="all">All Ionity</button>
          <button type="button" class="ion-search-tab" data-scope="ionity.today">ionity.today</button>
          <button type="button" class="ion-search-tab" data-scope="ionity.co.za">ionity.co.za</button>
          <button type="button" class="ion-search-tab" data-scope="assets">Assets &amp; Wiki</button>
          <button type="button" class="ion-search-tab" data-scope="faq">Quick Answers</button>
        </div>
        <div class="ion-search-results" id="ion-modal-results"></div>
        <div class="ion-search-footer">
          <span>↑↓ navigate · Enter open · Esc close</span>
          <a id="ion-modal-full-link" href="${SEARCH_PAGE}">Open full search page →</a>
        </div>
      </div>
    `
    document.body.appendChild(backdrop)

    inputEl = backdrop.querySelector('#ion-modal-input')
    resultsEl = backdrop.querySelector('#ion-modal-results')
    tabsEl = backdrop.querySelector('#ion-modal-tabs')
    fullSearchLink = backdrop.querySelector('#ion-modal-full-link')

    backdrop.querySelector('#ion-modal-close').addEventListener('click', closeModal)
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal() })

    tabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.ion-search-tab')
      if (!btn) return
      activeScope = btn.dataset.scope
      tabsEl.querySelectorAll('.ion-search-tab').forEach((b) => b.classList.toggle('active', b === btn))
      activeRow = 0
      renderResults()
    })

    inputEl.addEventListener('input', () => {
      activeRow = 0
      const q = inputEl.value.trim()
      fullSearchLink.href = q ? `${SEARCH_PAGE}?q=${encodeURIComponent(q)}` : SEARCH_PAGE
      renderResults()
    })

    // Wire any inline breadcrumb search buttons
    document.querySelectorAll('[data-ion-open-search]').forEach((el) => {
      el.addEventListener('click', openModal)
    })
  }

  function renderResults() {
    const q = inputEl.value
    const { tokens, results } = runQuery(q, activeScope)
    currentResults = results.slice(0, 14)
    if (!currentResults.length) {
      resultsEl.innerHTML = `<div class="ion-search-empty">No matches for <strong>${esc(q)}</strong>. Try <em>Edge AI</em>, <em>Gateway</em>, <em>FANZi</em>, <em>ProGramerly</em>, <em>Policy 986</em>, or <em>Logos</em>.</div>`
      return
    }
    resultsEl.innerHTML = currentResults.map((item, idx) => `
      <a class="ion-search-item${idx === activeRow ? ' active' : ''}" href="${esc(item.url)}" data-idx="${idx}"${item.external ? ' target="_blank" rel="noopener"' : ''}>
        <div class="ion-search-item-top">
          <strong>${highlight(item.title, tokens)}</strong>
          <span class="ion-search-badge">${esc(item.badge || item.site)}</span>
        </div>
        <div class="ion-search-snippet">${highlight(item.description || item.body.slice(0, 160), tokens)}</div>
        <div class="ion-search-url">${esc(item.displayUrl || item.url)}</div>
      </a>
    `).join('')
  }

  async function openModal() {
    if (!backdrop) buildUI()
    backdrop.hidden = false
    inputEl.focus()
    inputEl.select()
    resultsEl.innerHTML = `<div class="ion-search-empty">Loading Ionity Global index…</div>`
    await ensureIndex()
    renderResults()
  }

  function closeModal() {
    if (backdrop) backdrop.hidden = true
  }

  document.addEventListener('keydown', (e) => {
    const tag = (document.activeElement?.tagName || '').toLowerCase()
    const editing = tag === 'input' || tag === 'textarea' || tag === 'select' || document.activeElement?.isContentEditable
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      backdrop && !backdrop.hidden ? closeModal() : openModal()
      return
    }
    if (e.key === '/' && !editing && (!backdrop || backdrop.hidden)) {
      e.preventDefault()
      openModal()
      return
    }
    if (!backdrop || backdrop.hidden) return
    if (e.key === 'Escape') { closeModal(); return }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      activeRow = Math.min(activeRow + 1, Math.max(0, currentResults.length - 1))
      renderResults()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      activeRow = Math.max(0, activeRow - 1)
      renderResults()
    } else if (e.key === 'Enter' && currentResults[activeRow]) {
      e.preventDefault()
      const target = currentResults[activeRow]
      if (target.external) window.open(target.url, '_blank', 'noopener')
      else location.href = target.url
    }
  })

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildUI)
  else buildUI()
})()
