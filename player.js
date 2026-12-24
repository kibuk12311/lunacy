const stored = (() => { try { return localStorage.getItem('lunacy:locale') } catch { return null } })()
const asked = /^(?:ru|en)$/.exec(new URLSearchParams(location.search).get('lang'))?.[0]
const en = (asked ?? stored) === 'en'
if (asked) try { localStorage.setItem('lunacy:locale', asked) } catch {}
const L = (ru, english) => en ? english : ru
const locale = en ? 'en' : 'ru'
const DAY = 86400000
const open = document.documentElement.hasAttribute('data-public')
const root = document.documentElement.dataset.base ?? ''
const home = root || '/player/Lunacy'
const local = open ? null : await import('/player-assets/local.js')
const zone = local?.zone
const words = local?.words ?? {
  foot: ['обновляется само', 'updates by itself'],
  counter: ['pp считает отдельный сервер Лунаси по правилам osu!', 'A server of her own counts pp by the osu! rules'],
  status: ['Рейтинговый статус взят из osu!.', 'Ranked status comes from osu!.']
}
const art = name => open ? `${root}/player-assets/${name}.webp` : `/avatar/${name}.png`

const AXES = ['Speed', 'Stamina', 'Jack', 'Tech']
const axisName = {
  Speed: L('Спиды', 'Speed'), Stamina: L('Стамина', 'Stamina'),
  Jack: L('Джеки', 'Jacks'), Tech: L('Тех', 'Tech')
}
const patternName = {
  stream: L('стримы', 'streams'), jumpstream: L('джампстримы', 'jumpstreams'), handstream: L('хендстримы', 'handstreams'),
  jump: L('джампы', 'jumps'), chord: L('аккорды', 'chords'), jack: L('джеки', 'jacks'), chordjack: L('чордджеки', 'chordjacks'),
  tech: L('тех', 'tech'), trill: L('трели', 'trills'), stair: L('лесенки', 'stairs'), ln: L('длинные ноты', 'long notes'),
  hold: L('длинные ноты', 'long notes'), rice: L('обычные ноты', 'rice'), vibro: L('вибро', 'vibro')
}
const TABS = [
  ['', L('Лучшие игры', 'Best Performance')], ['recent', L('Недавние', 'Recent Plays')], ['dans', L('Даны', 'Dan Clears')],
  ['skills', L('Навыки', 'Skills')], ['about', L('О Лунаси', 'About')], ['card', L('Карточка', 'Lunacard')],
  ['activity', L('Активность', 'Activity')]
]
const DANS = ['—', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta', 'Eta', 'Theta', 'Iota', 'Kappa']

const $ = selector => document.querySelector(selector)
const NS = 'http://www.w3.org/2000/svg'
function fill(node, props, children) {
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value == null || value === false) continue
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value)
    else if (key === 'style') for (const [k, v] of Object.entries(value)) node.style.setProperty(k, v)
    else node.setAttribute(key, value === true ? '' : value)
  }
  node.append(...children.flat(3).filter(x => x != null && x !== false && x !== ''))
  return node
}
const h = (tag, props, ...children) => fill(document.createElement(tag), props, children)
const s = (tag, props, ...children) => fill(document.createElementNS(NS, tag), props, children)

const shapes = {
  search: 'M16 16l5 5M10.5 3a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15Z',
  down: 'M12 5v14m-5-5 5 5 5-5', play: 'M7 4.5v15l12-7.5z', globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0c3 3 3 15 0 18m0-18c-3 3-3 15 0 18M3.5 9h17m-17 6h17',
  speed: 'M4 6l6 6-6 6m9-12 6 6-6 6', stamina: 'M12 20C5 15 3 11.500 4.500 8S10 5 12 8c2-3 6-3.500 7.500 0S19 15 12 20Z',
  jack: 'M7 4h10M7 9.500h10M7 15h10M7 20h10', tech: 'M4 18l4-10 4 7 4-11 4 14'
}
const icon = name => s('svg', { viewBox: '0 0 24 24', class: 'icon', 'aria-hidden': 'true' }, s('path', { d: shapes[name] }))

const number = (x, digits = 0) => Number(x).toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits })
const percent = x => x == null ? '—' : number(x, 2) + '%'
const pp = x => x == null ? '—' : number(x) + 'pp'
const longDate = new Intl.DateTimeFormat(locale, { timeZone: zone, day: 'numeric', month: 'long', year: 'numeric' })
const shortDate = new Intl.DateTimeFormat(locale, { timeZone: zone, day: 'numeric', month: 'short' })
const stampDate = new Intl.DateTimeFormat(locale, { timeZone: zone, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const date = (at, format = longDate) => format.format(new Date(at)).replace(/\s*г\.$/, '')
const relative = new Intl.RelativeTimeFormat(locale, { style: en ? 'narrow' : 'short', numeric: 'always' })
function ago(at) {
  const seconds = Math.max(0, (Date.now() - Date.parse(at)) / 1000)
  if (seconds < 60) return L('только что', 'just now')
  for (const [unit, size] of [['year', 31557600], ['month', 2629800], ['day', 86400], ['hour', 3600], ['minute', 60]])
    if (seconds >= size) return relative.format(-Math.floor(seconds / size), unit)
}
const plural = new Intl.PluralRules(locale)
function count(n, ru, english) {
  const form = plural.select(n), i = form === 'one' ? 0 : en || form === 'few' ? 1 : 2
  return number(n) + ' ' + (en ? english : ru)[i]
}
const word = text => text.replace(/^[\d\s\u00a0.,]+/, '')
const plays = n => count(n, ['игра', 'игры', 'игр'], ['play', 'plays'])
const danName = n => n > 0 ? DANS[n] : '—'
const danTitle = n => n > 10 ? DANS[n] : L(DANS[n] + ' дан', 'Dan ' + DANS[n])
function duration(seconds) {
  const minutes = Math.floor(seconds / 60)
  return minutes >= 60 ? number(Math.floor(minutes / 60)) + L(' ч', 'h') : minutes + L(' мин', 'm')
}
const bdi = x => h('bdi', null, x)
const version = p => p.version && ['[', bdi(p.version), ']']
const osu = id => Number(id) > 0 ? 'https://osu.ppy.sh/beatmaps/' + Number(id) : null

let data = null
let text = ''
let updated = ''
let misses = 0
let drawn
const filters = { axis: new Set(), grade: new Set(), sort: 'pp', limit: 10 }
const recentFilters = { axis: new Set(), grade: new Set(), limit: 10 }
let skillView = 'ratings'
let activityView = { metric: 0, year: null }
const tip = $('#tip')
function showTip(x, y, ...content) {
  tip.replaceChildren(...content.flat())
  tip.hidden = false
  const box = tip.getBoundingClientRect(), wide = document.documentElement.clientWidth
  tip.style.left = Math.max(8, Math.min(wide - box.width - 8, x - box.width / 2)) + 'px'
  tip.style.top = (y - box.height - 14 < 4 ? y + 18 : y - box.height - 14) + 'px'
}
const hideTip = () => { tip.hidden = true }
addEventListener('scroll', hideTip, { passive: true })
const gradeBadge = (value, small) => h('span', { class: 'grade g-' + value + (small ? ' small' : ''), title: L('Оценка ', 'Grade ') + value }, value)
function cover(play, className) {
  const key = open ? play.cover : play.id
  const image = key && h('img', { src: root ? `${root}/stats/covers/${encodeURIComponent(key)}.jpg` : '/api/cover/' + encodeURIComponent(key), alt: '', loading: 'lazy', decoding: 'async', onerror: () => image.remove() })
  const box = h('span', { class: 'cover ' + className, 'aria-hidden': 'true' }, image)
  return box
}
const empty = (title, note) => h('div', { class: 'empty' }, h('img', { src: art('happy'), alt: '', width: 96, height: 96 }), h('strong', null, title), h('p', null, note))
const waiting = () => open ? empty(L('Первая игра появится после эфира', 'The first play lands here after a live show'),
  L('Лунаси только начинает. Здесь будут её лучшие игры, рейтинг и даны.', 'Lunacy is just starting. Her best plays, rating and dans will be here.')) : empty(L('Зачётных игр пока нет', 'No counted plays yet'),
  L('Первая появится здесь после первого эфира. Репетиции в профиль не идут.', 'The first one lands here after the first live show. Rehearsals do not count.'))
const standing = p => p.ranked ? null : p.status === 7 ? 'Loved' : p.status == null ? L('статус неизвестен', 'status unknown') : L('без рейтинга', 'unranked')
const label = (...children) => h('span', { class: 'label' }, ...children)
function toggle(options, value, select, name) {
  return h('div', { class: 'toggle', role: 'group', 'aria-label': name },
    options.map(([key, title]) => h('button', { type: 'button', 'aria-pressed': String(key === value), onclick: () => select(key) }, title)))
}
function tableView(title, heads, rows) {
  return h('details', { class: 'table' }, h('summary', null, title),
    h('div', { class: 'scroll' }, h('table', null, h('thead', null, h('tr', null, heads.map(x => h('th', { scope: 'col' }, x)))),
      h('tbody', null, rows.map(r => h('tr', null, r.map((x, i) => h(i ? 'td' : 'th', i ? null : { scope: 'row' }, x))))))))
}
function chrome() {
  document.documentElement.lang = locale
  $('.skip').textContent = L('К профилю', 'Skip to profile')
  $('.boot').textContent = L('Загрузка…', 'Loading…')
  const field = h('input', { type: 'search', name: 'q', maxlength: 120, placeholder: L('найти карту…', 'find a map…'), 'aria-label': L('Поиск карты', 'Find a map'), autocomplete: 'off' })
  $('#top').replaceChildren(h('div', { class: 'wrap bar' },
    h('a', { class: 'logo', href: home, 'aria-label': 'Lunacy Tracker' }, h('img', { src: root + '/tracker-assets/moon.svg', alt: '', width: 36, height: 36 })),
    h('nav', { 'aria-label': L('Разделы', 'Sections') },
      h('a', { href: home, 'aria-current': 'page' }, L('Профиль', 'Profile')),
      local && h('a', { href: local.tracker + '#maps' }, L('Карты', 'Maps')),
      local && h('a', { href: local.tracker + '#requests' }, L('Очередь', 'Requests'))),
    local && h('form', { role: 'search', onsubmit: e => {
      e.preventDefault()
      const q = field.value.trim()
      location.href = local.tracker + '#maps' + (q ? '?' + new URLSearchParams({ q }) : '')
    } }, icon('search'), field),
    h('button', { type: 'button', class: 'language', title: L('Switch to English', 'Переключить на русский'), onclick: () => {
      const next = en ? 'ru' : 'en', url = new URL(location.href)
      try { localStorage.setItem('lunacy:locale', next) } catch {}
      url.searchParams.set('lang', next)
      location.href = url
    } }, icon('globe'), en ? 'EN' : 'RU')))
  $('#foot').replaceChildren(h('div', { class: 'wrap' },
    h('a', { href: home + '/about' }, L('как считается', 'how it is counted')),
    h('a', { href: 'https://mania-tracker.com', target: '_blank', rel: 'noopener noreferrer' }, L('вид повторяет Mania Tracker', 'modelled on Mania Tracker')),
    h('span', null, L(...words.foot))))
}
function trend(value, format, period) {
  if (!value) return null
  return [h('b', { class: value > 0 ? 'up' : 'fall' }, (value > 0 ? '▲ ' : '▼ ') + format(Math.abs(value))), ' ' + period]
}
const today = () => local || data.live ? data.mood : null
function presence() {
  const away = open && (data.stale || misses > 1)
  return [away && h('span', { class: 'chip' }, L('Сейчас не в сети', 'Offline right now')),
    data.live && !away ? h('span', { class: 'live' }, L('В эфире', 'Live'), data.current && [' · ', bdi(data.current.title)])
      : h('span', { class: 'seen' }, data.seen ? L('Последняя игра ', 'Last played ') + ago(data.seen) : L('Ещё не выходила в эфир', 'Has not gone live yet')),
    open && updated && h('span', { class: 'seen', title: date(updated, stampDate) }, L('Данные обновлены ', 'Updated ') + ago(updated))]
}
const showPresence = () => today()?.label === drawn ? $('#presence').replaceChildren(...[presence()].flat().filter(Boolean)) : redraw(render)
function hero() {
  const next = Math.min(20, data.dan + 1), done = data.dan >= 20
  const stat = (name, value, className, note) => h('div', { class: 'stat ' + className }, label(name), h('strong', null, value), h('small', null, note))
  const mood = data.mood
  return h('section', { class: 'hero' },
    h('div', { class: 'banner', 'aria-hidden': 'true' }), heroGraph(),
    h('div', { class: 'wrap' },
      h('div', { class: 'who' },
        h('div', { class: 'avatar' }, h('img', { src: art('idle'), alt: '', width: 124, height: 124 })),
        h('div', null, h('h1', null, L('Лунаси', 'Lunacy')),
          h('div', { class: 'chips' },
            h('span', { class: 'chip' }, h('img', { src: root + '/tracker-assets/moon.svg', alt: '', width: 16, height: 16 }), 'osu!mania 4K'),
            mood?.main && h('a', { class: 'chip', href: home + '/skills' }, icon(mood.main.toLowerCase()), L('Мейн: ', 'Main: ') + L(mood.mainLabel, mood.mainLabelEn)),
            today()?.label && h('span', { class: 'chip' }, L('Сегодня: ', 'Today: ') + L(mood.label, mood.labelEn)),
            h('span', { id: 'presence' }, presence())))),
      h('div', { class: 'stats' },
        stat(L('Дан', 'Dan'), danName(data.dan), 'dan', trend(data.change.dan, x => x, L('за 90 дн.', 'in 90d')) ?? (data.dan ? L('из 20', 'of 20') : L('первый впереди', 'the first is ahead'))),
        stat(L('Следующий', 'Next'), done ? '★' : danName(next), 'next', done ? L('Kappa взята', 'Kappa cleared') : data.dan === 19 ? L('последний', 'the last one') : count(20 - data.dan, ['ступень', 'ступени', 'ступеней'], ['step', 'steps']) + L(' до Kappa', ' to Kappa')),
        stat(L('Пик', 'Peak'), data.peak ? number(data.peak.stars, 2) + '★' : '—', 'peak', data.peak ? h('span', { title: data.peak.title + (data.peak.version && ' [' + data.peak.version + ']') }, L('пройдена ', 'passed ') + date(data.peak.at)) : L('самая сложная карта', 'hardest map passed')),
        stat(L('Рейтинг', 'Performance'), pp(data.pp), 'pp', trend(Math.round(data.change.pp), pp, L('за 90 дн.', 'in 90d')) ?? (data.plays ? ['4K ', h('b', null, number(data.pp))] : L('как в osu!', 'as in osu!'))))))
}
function heroGraph() {
  const from = Date.now() - 90 * DAY
  let rows = data.growth.filter(g => g[0] >= from)
  const before = data.growth.findLast(g => g[0] < from)
  if (before) rows = [[from, ...before.slice(1)], ...rows]
  if (rows.length < 2 || !rows.at(-1)[1]) return null
  const W = 1000, H = 100, t0 = rows[0][0], t1 = Math.max(Date.now(), rows.at(-1)[0]), top = Math.max(...rows.map(r => r[1])), low = Math.min(...rows.map(r => r[1]))
  const x = t => (t - t0) / Math.max(1, t1 - t0) * W, y = v => top === low ? H / 2 : H - 4 - (v - low) / (top - low) * (H - 10)
  const points = [...rows, [t1, rows.at(-1)[1]]]
  const line = points.map((r, i) => (i ? 'L' : 'M') + x(r[0]).toFixed(2) + ' ' + y(r[1]).toFixed(2)).join('')
  const cursor = h('i', { hidden: true })
  const box = h('div', { class: 'spark', role: 'img', 'aria-label': L('Рейтинг за 90 дней: от ', 'Performance over 90 days: from ') + pp(rows[0][1]) + L(' до ', ' to ') + pp(rows.at(-1)[1]) },
    s('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'none' },
      s('defs', null, s('linearGradient', { id: 'wash', x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, class: 'wash-a' }), s('stop', { offset: 1, class: 'wash-b' }))),
      s('path', { d: line + `L${W} ${H}L0 ${H}Z`, fill: 'url(#wash)' }), s('path', { d: line, class: 'line' })), cursor)
  box.addEventListener('pointermove', e => {
    const r = box.getBoundingClientRect(), t = t0 + (e.clientX - r.left) / r.width * (t1 - t0)
    const row = points.findLast(p => p[0] <= t) ?? points[0]
    cursor.hidden = false
    cursor.style.left = (e.clientX - r.left) + 'px'
    showTip(e.clientX, r.top + y(row[1]) / H * r.height, h('b', null, pp(row[1])), h('span', null, date(t, shortDate)))
  })
  box.addEventListener('pointerleave', () => { cursor.hidden = true; hideTip() })
  return box
}
function summary() {
  const item = (name, value) => h('div', null, label(name), h('strong', null, value))
  return h('section', { class: 'summary' },
    item(L('Точность', 'Accuracy'), percent(data.acc)), item(L('Игр', 'Play count'), number(data.plays)), item(L('Время в игре', 'Play time'), duration(data.seconds)),
    h('p', null, data.debut ? [L('Дебют ', 'Debut '), h('b', null, date(data.debut))] : L('Дебют ещё впереди', 'Debut still ahead')),
    h('ul', { class: 'grades', title: L('Лучшие оценки на рейтинговых картах', 'Best grades on ranked maps') }, ['SS', 'S', 'A', 'B', 'C'].map(g => h('li', null, gradeBadge(g), number(data.grades[g])))))
}
function tiles() {
  const main = data.mood?.main ?? (data.plays ? AXES.reduce((a, b) => data.axes[b] > data.axes[a] ? b : a) : null)
  const share = data.plays && main ? data.axes[main] / data.plays : 0
  const tile = (name, href, ...children) => h('a', { class: 'tile', href: home + href }, h('span', { class: 'label' }, name, h('i', { 'aria-hidden': 'true' }, '›')), ...children)
  return [h('section', { class: 'tiles' },
    tile(L('Клавиши', 'Key split'), '', h('strong', { class: 'keys' }, L('только 4K', '4K only'))),
    tile(L('Мейн месяца', 'Main this month'), '/skills', h('strong', null, main ? [h('span', { class: 'mod axis-' + main }, icon(main.toLowerCase())), axisName[main]] : '—'),
      h('span', { class: 'share', title: L('Доля игр на картах этого навыка', 'Share of plays on maps of this skill') }, h('i', { style: { '--part': share } }), h('small', null, number(share * 100) + '%'))),
    tile(L('Медиана BPM', 'Median BPM'), '', h('strong', null, data.bpm ? number(data.bpm.median) : '—', h('em', null, 'BPM')), h('small', null, data.bpm ? L(`от ${data.bpm.min} до ${data.bpm.max}`, `${data.bpm.min} to ${data.bpm.max}`) : L('по лучшим играм', 'across top plays'))),
    tile(L('Разброс pp', 'PP range'), '', h('strong', null, data.range ? [h('b', null, number(data.range.max)), h('em', null, L('до', 'to')), number(data.range.min)] : '—'), h('small', null, data.range ? L('разница ', '') + pp(data.range.max - data.range.min) + L('', ' spread') : L('по лучшим играм', 'across top plays')))),
  data.newest && h('section', { class: 'pair' }, highlight(L('Новое в топе', 'Newest top play'), data.newest), highlight(L('Давно в топе', 'Oldest top play'), data.oldest))]
}
const highlight = (name, p) => h(osu(p.beatmapId) ? 'a' : 'div', { class: 'highlight', href: osu(p.beatmapId), target: '_blank', rel: 'noopener noreferrer' }, cover(p, 'wide'),
  h('div', null, label(name), h('strong', null, bdi(p.title)), h('span', null, bdi(p.artist), ' ', version(p)),
    h('small', null, gradeBadge(p.grade, true), h('span', null, ago(p.at)), h('span', null, date(p.at)))),
  h('div', { class: 'worth' }, h('b', null, number(p.pp)), 'PP'))
const currentTab = () => {
  const tab = location.pathname.slice(home.length).split('/')[1]?.replace(/\.html$/, '').toLowerCase()
  return TABS.some(([key]) => key === tab) ? tab : ''
}
const tabs = () => h('nav', { class: 'tabs', 'aria-label': L('Вкладки профиля', 'Profile tabs') },
  TABS.map(([key, title]) => h('a', { href: home + (key && '/' + key), 'aria-current': key === currentTab() ? 'page' : null }, title)))

function filterBar(state, grades, sortable) {
  const chip = (set, key, ...content) => h('button', { type: 'button', class: 'pick', 'aria-pressed': String(set.has(key)), onclick: () => {
    set.has(key) ? set.delete(key) : set.add(key)
    state.limit = 10
    redraw()
  } }, ...content)
  return h('div', { class: 'filters' },
    label(L('Навык', 'Skill')), AXES.map(a => chip(state.axis, a, h('span', { class: 'mod axis-' + a }, icon(a.toLowerCase())), axisName[a])),
    h('i', { class: 'divider' }), label(L('Оценка', 'Grade')), grades.map(g => chip(state.grade, g, gradeBadge(g))),
    sortable && h('div', { class: 'sort' }, label(L('Порядок', 'Sort')), toggle([['pp', ['PP', icon('down')]], ['date', [L('Дата', 'Date'), icon('down')]]], state.sort, v => { state.sort = v; redraw() }, L('Порядок', 'Sort'))))
}
function worth(p) {
  if (!p.pass) return h('span', { class: 'cell worth off' }, L('провал', 'failed'))
  if (p.pp == null) return h('span', { class: 'cell worth off' }, '—')
  if (!p.ranked) return h('span', { class: 'cell worth off', title: L('Столько карта дала бы с рейтингом. В сумму не идёт', 'What this map would give if it were ranked. Not in the total') }, '≈' + pp(p.pp))
  return h('strong', { class: 'cell worth', title: p.share == null ? null : L('В сумму с учётом места: ', 'Weighted: ') + number(p.share, 1) + 'pp' }, pp(p.pp))
}
function row(p) {
  const c = p.counts, link = osu(p.beatmapId)
  const detail = c && `MAX ${c.max} · 300 ${c.n300} · 200 ${c.n200} · 100 ${c.n100} · 50 ${c.n50} · ${L('промахи', 'miss')} ${c.miss}`
  return h('li', { class: 'row' }, gradeBadge(p.grade), cover(p, 'thumb'),
    h('div', { class: 'song' },
      h('div', null, h(link ? 'a' : 'span', { href: link, target: link && '_blank', rel: link && 'noopener noreferrer', class: 'title' }, bdi(p.title)), p.version && h('span', { class: 'version' }, version(p)),
        h('span', { class: 'tag' }, '4K'), p.course > 0 && h('span', { class: 'tag dan' }, danTitle(p.course)), !p.ranked && h('span', { class: 'tag plain' }, standing(p))),
      h('small', null, bdi(p.artist), ' · ' + ago(p.at))),
    h('span', { class: 'cell sr', title: L('Звёзды карты', 'Star rating') }, p.stars == null ? '' : number(p.stars, 2) + '★'),
    h('span', { class: 'cell acc', title: detail }, percent(p.acc)), h('span', { class: 'cell combo', title: detail }, number(p.combo) + 'x'),
    worth(p),
    local && h('a', { class: 'replay', href: '/api/replay/' + p.seq, download: `Lunacy-${p.seq}.osr`, title: L('Скачать реплей .osr', 'Download the .osr replay') }, L('Реплей', 'Replay')))
}
function list(source, state, grades, sortable) {
  if (!source.length) return data.plays ? empty(L('Рейтинговых карт пока нет', 'No ranked maps yet'), L('Как и в osu!, сюда попадают только рейтинговые карты. Остальные игры есть во вкладке «Недавние».', 'As in osu!, only ranked maps land here. Everything else is under Recent Plays.')) : waiting()
  let rows = source.filter(p => (!state.axis.size || state.axis.has(p.axis)) && (!state.grade.size || state.grade.has(p.grade)))
  if (state.sort === 'date') rows = [...rows].sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
  return [filterBar(state, grades, sortable),
    rows.length ? h('ol', { class: 'rows' }, rows.slice(0, state.limit).map(row)) : h('p', { class: 'nothing' }, L('С такими фильтрами ничего нет', 'Nothing matches these filters')),
    rows.length > state.limit && h('button', { type: 'button', class: 'more', onclick: () => { state.limit += 20; redraw() } }, L('Показать ещё', 'Show more'))]
}
function dans() {
  const next = data.dan + 1
  return [h('p', { class: 'lead' }, L('Двадцать марафонов REFORM. Дан взят, если пройти его до конца с точностью от 96%. Ступени можно перескакивать.', 'Twenty REFORM marathons. A dan is cleared by finishing it at 96% or better. Skipping ahead is allowed.')),
    h('ol', { class: 'dans' }, data.courses.map(c => h('li', { class: c.clear ? 'cleared' : c.dan === next ? 'target' : '', style: { '--hue': 200 + c.dan * 9 } },
      h('strong', null, c.label),
      c.clear ? [h('b', null, percent(c.clear.acc)), h('small', null, date(c.clear.at))]
        : c.tries ? [h('b', null, c.best ? percent(c.best) : L('не пройден', 'not passed')), h('small', null, count(c.tries, ['попытка', 'попытки', 'попыток'], ['try', 'tries']))]
          : h('small', null, c.dan === next ? L('следующий', 'up next') : L('не играла', 'not played')))))]
}
const scaleFor = top => [1, 2, 3, 5, 8, 10, 15, 20].find(x => x >= top * 1.1) ?? 20
function skills() {
  return h('div', { class: 'narrow' },
    toggle([['ratings', L('Рейтинг', 'Ratings')], ['growth', L('Рост', 'Growth')]], skillView, v => { skillView = v; redraw() }, L('Вид навыков', 'Skill view')),
    h('section', { class: 'card' }, skillView === 'ratings' ? ratings() : growth()))
}
function ratings() {
  const values = AXES.map(a => data.skills[a]), mean = values.reduce((a, b) => a + b, 0) / 4, max = scaleFor(Math.max(...values))
  const month = data.growth.findLast(g => g[0] <= Date.now() - 30 * DAY) ?? data.growth[0]
  const change = i => month && data.growth.length > 1 ? data.skills[AXES[i]] - month[3 + i] : 0
  return [h('div', { class: 'rating' },
    h('div', null, h('h2', null, L('Рейтинг навыков 4K', '4K skill rating')), h('p', null, h('strong', null, number(mean, 2)), label(L('в среднем', 'overall')))),
    h('div', { class: 'approx' }, label(L('Дан', 'Dan')), h('span', { class: 'medal', style: { '--hue': 200 + data.dan * 9 } }, danName(data.dan)))),
  h('div', { class: 'radar-row' }, radar(values, max),
    h('div', { class: 'bars' }, AXES.map((a, i) => h('div', { class: 'axis-' + a }, h('span', null, axisName[a]), h('i', { style: { '--part': values[i] / max } }), h('b', null, number(values[i], 2)),
      h('small', null, change(i) >= .005 ? '+' + number(change(i), 2) : ''))),
    h('p', null, L(`Полная полоса: ${number(max)}. `, `Full bar: ${number(max)}. `), data.plays > 1 && L('Справа прирост за 30 дней.', 'On the right, growth over 30 days.')))),
  data.weak.length > 0 && h('p', { class: 'weak' }, L('Чаще сбивается на: ', 'Slips most on: '), h('b', null, data.weak.map(([k]) => patternName[k] ?? k).join(', '))),
  h('p', { class: 'note' }, L('Навыки измеряются в данах: 3,00 примерно соответствует картам уровня 3 дана, 20,00 — уровню Kappa. Растут только от зачётных игр.', 'Skills are measured in dans: 3.00 is roughly a dan 3 chart, 20.00 is Kappa. They only grow from counted plays.'))]
}
function radar(values, max) {
  const R = 78, C = 120, at = (i, r) => [C + Math.sin(i * Math.PI / 2) * r, C - Math.cos(i * Math.PI / 2) * r]
  const ring = r => AXES.map((_, i) => at(i, r).map(n => n.toFixed(1)).join(',')).join(' ')
  const places = [[C, 28, 'middle'], [C + R + 10, C + 4, 'start'], [C, 222, 'middle'], [C - R - 10, C + 4, 'end']]
  return s('svg', { class: 'radar', viewBox: '-34 4 308 230', role: 'img', 'aria-label': AXES.map((a, i) => axisName[a] + ' ' + number(values[i], 2)).join(', ') },
    [1 / 3, 2 / 3, 1].map(k => s('polygon', { points: ring(R * k), class: 'web' })), [0, 1].map(i => s('path', { d: `M${at(i, R)}L${at(i + 2, R)}`, class: 'web' })),
    s('polygon', { points: values.map((v, i) => at(i, R * Math.min(1, v / max)).map(n => n.toFixed(1)).join(',')).join(' '), class: 'shape' }),
    values.map((v, i) => { const [x, y] = at(i, R * Math.min(1, v / max)); return s('circle', { cx: x, cy: y, r: 3.5, class: 'axis-' + AXES[i] }) }),
    AXES.map((a, i) => s('text', { x: places[i][0], y: places[i][1], 'text-anchor': places[i][2] }, axisName[a])))
}
function growth() {
  const title = h('div', { class: 'rating' }, h('h2', null, L('Рост навыков', 'Skill growth')))
  if (data.growth.length < 2) return [title, h('p', { class: 'nothing' }, L('График появится после второй зачётной игры.', 'The chart appears after the second counted play.'))]
  const rows = data.growth, box = h('div', { class: 'chart' })
  const daily = Object.values(Object.fromEntries(rows.map(r => [date(r[0]), r]))).reverse().slice(0, 60)
  requestAnimationFrame(() => drawGrowth(box, rows))
  return [title, h('ul', { class: 'legend' }, AXES.map(a => h('li', { class: 'axis-' + a }, axisName[a]))), box,
    tableView(L('Показать таблицей', 'Show as a table'), [L('День', 'Day'), ...AXES.map(a => axisName[a]), L('Дан', 'Dan'), 'PP'], daily.map(r => [date(r[0]), ...r.slice(3).map(v => number(v, 2)), danName(r[2]), number(r[1])]))]
}
function drawGrowth(box, rows) {
  const W = box.clientWidth, H = 260
  if (!W) return
  const pad = { l: 34, r: W < 560 ? 12 : 104, t: 12, b: 26 }, t0 = rows[0][0], t1 = rows.at(-1)[0]
  const max = scaleFor(Math.max(...rows.flatMap(r => r.slice(3)))), step = max <= 2 ? .5 : max <= 5 ? 1 : max <= 10 ? 2 : 5
  const x = t => pad.l + (t - t0) / Math.max(1, t1 - t0) * (W - pad.l - pad.r), y = v => H - pad.b - v / max * (H - pad.t - pad.b)
  const ticks = Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step)
  const days = W < 560 ? 2 : 4, spots = Array.from({ length: days + 1 }, (_, i) => t0 + (t1 - t0) * i / days)
  const names = t1 - t0 < 2 * DAY ? t => date(t, stampDate) : t => date(t, shortDate)
  const guide = s('line', { y1: pad.t, y2: H - pad.b, class: 'guide', visibility: 'hidden' })
  const dots = AXES.map(a => s('circle', { r: 4.5, class: 'dot axis-' + a, visibility: 'hidden' }))
  const ends = AXES.map((a, i) => ({ a, v: rows.at(-1)[3 + i], y: y(rows.at(-1)[3 + i]) })).sort((p, q) => p.y - q.y)
  for (let i = 1; i < ends.length; i++) ends[i].y = Math.max(ends[i].y, ends[i - 1].y + 15)
  const over = ends.at(-1).y - (H - pad.b)
  if (over > 0) for (const e of ends) e.y -= over
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img', 'aria-label': L('Рост четырёх навыков по зачётным играм', 'Growth of four skills across counted plays') },
    ticks.map(v => [s('line', { x1: pad.l, x2: W - pad.r, y1: y(v), y2: y(v), class: 'grid' }), s('text', { x: pad.l - 8, y: y(v) + 4, 'text-anchor': 'end' }, number(v, step < 1 ? 1 : 0))]),
    spots.map((t, i) => s('text', { x: x(t), y: H - 6, 'text-anchor': i ? i === days ? 'end' : 'middle' : 'start' }, names(t))),
    AXES.map((a, i) => s('path', { d: rows.map((r, k) => (k ? 'L' : 'M') + x(r[0]).toFixed(1) + ' ' + y(r[3 + i]).toFixed(1)).join(''), class: 'series axis-' + a })),
    W >= 560 && ends.map(e => s('text', { x: W - pad.r + 10, y: e.y + 4, class: 'end' }, axisName[e.a] + ' ' + number(e.v, 2))), guide, dots)
  svg.addEventListener('pointermove', e => {
    const r = svg.getBoundingClientRect(), t = t0 + (e.clientX - r.left - pad.l) / (W - pad.l - pad.r) * (t1 - t0)
    const near = rows.reduce((a, b) => Math.abs(b[0] - t) < Math.abs(a[0] - t) ? b : a)
    guide.setAttribute('x1', x(near[0])); guide.setAttribute('x2', x(near[0])); guide.setAttribute('visibility', 'visible')
    dots.forEach((d, i) => { d.setAttribute('cx', x(near[0])); d.setAttribute('cy', y(near[3 + i])); d.setAttribute('visibility', 'visible') })
    showTip(r.left + x(near[0]), r.top + Math.min(...near.slice(3).map(y)), h('b', null, date(near[0], stampDate)), AXES.map((a, i) => h('span', { class: 'key axis-' + a }, axisName[a] + ' ' + number(near[3 + i], 2))))
  })
  svg.addEventListener('pointerleave', () => { guide.setAttribute('visibility', 'hidden'); dots.forEach(d => d.setAttribute('visibility', 'hidden')); hideTip() })
  box.replaceChildren(svg)
}
function about() {
  const mood = data.mood, fact = (name, value) => value && h('div', null, h('dt', null, name), h('dd', null, value))
  return h('div', { class: 'about' },
    h('section', { class: 'card' }, h('h2', null, L('Привет, я Лунаси', 'Hi, I am Lunacy')),
      h('p', null, L('Я ИИ-игрок в osu!mania 4K. Нажимаю клавиши сама, устаю, ошибаюсь и учусь на своих ошибках. Очки и точность ставит игра, а не я.', 'I am an AI osu!mania 4K player. I press the keys myself, get tired, slip up and learn from it. The game sets the score, not me.')),
      h('p', null, L('Начинаю с нуля и иду к Kappa, двадцатому дану. Здесь видно, сколько уже пройдено.', 'I start from zero and climb to Kappa, the twentieth dan. This page shows how far I have come.'))),
    h('section', { class: 'card' }, h('h2', null, L('Сейчас', 'Right now')), h('dl', null,
      fact(L('Мейн месяца', 'Main this month'), mood?.main && L(mood.mainLabel, mood.mainLabelEn)),
      fact(L('Настроение дня', 'Mood today'), today()?.label && L(mood.label, mood.labelEn)),
      fact(L('Реквесты', 'Requests'), today()?.pace && L(mood.pace, mood.paceEn)),
      fact(L('Карт в библиотеке', 'Maps in library'), data.library != null && number(data.library)),
      fact(L('Карт пройдено', 'Maps passed'), number(data.passed)))),
    h('section', { class: 'card wide' }, h('h2', null, L('Как считается', 'How it is counted')), h('ul', null,
      h('li', null, L('В профиль идут только игры, сыгранные целиком в эфире. Репетиции не считаются.', 'Only plays made entirely on a live show count. Rehearsals do not.')),
      h('li', null, L(words.counter[0] + ': только рейтинговые карты, каждая один раз, по лучшей игре. Первая карта идёт целиком, каждая следующая на 5% меньше. Сверху бонус за число карт, до 417pp.', words.counter[1] + ': ranked maps only, each one once, by its best play. The first counts in full, every next one 5% less. A bonus for the number of maps goes on top, up to 417pp.')),
      data.ranked > 0 && h('li', null, L(`Сейчас в сумме ${count(data.ranked, ['карта', 'карты', 'карт'], ['map', 'maps'])}, бонус за их число ${number(data.bonus, 1)}pp.`, `Right now: ${count(data.ranked, [], ['map', 'maps'])}, bonus ${number(data.bonus, 1)}pp.`)),
      h('li', null, L(words.status[0] + ' Карт без рейтинга в сумме нет, во вкладке «Недавние» у них примерные pp со знаком ≈.', words.status[1] + ' Unranked maps are not in the total; Recent Plays shows an estimate marked ≈.')),
      h('li', null, L('Аккаунта osu! у Лунаси нет, поэтому нет и мирового места. Вместо него на странице даны.', 'Lunacy has no osu! account, so there is no world rank. Dans take its place.')),
      h('li', null, L('Точность в профиле взвешена по лучшим играм, как в osu!.', 'Profile accuracy is weighted by top plays, as in osu!.')))))
}
function card() {
  const values = AXES.map(a => data.skills[a]), max = scaleFor(Math.max(...values))
  const node = h('div', { class: 'lunacard' }, h('div', { class: 'art', 'aria-hidden': 'true' }), h('img', { src: art('idle'), alt: L('Лунаси', 'Lunacy') }),
    h('div', { class: 'head' }, h('b', null, 'osu!mania 4K'), h('span', { class: 'medal', style: { '--hue': 200 + data.dan * 9 } }, data.dan ? danTitle(data.dan) : L('без дана', 'no dan'))),
    h('div', { class: 'plate' }, h('h2', null, L('Лунаси', 'Lunacy')), h('p', null, h('strong', null, pp(data.pp)), h('span', null, percent(data.acc)), h('span', null, plays(data.plays))),
      h('div', { class: 'bars' }, AXES.map((a, i) => h('div', { class: 'axis-' + a }, h('span', null, axisName[a]), h('i', { style: { '--part': values[i] / max } }), h('b', null, number(values[i], 2)))))),
    h('div', { class: 'sheen', 'aria-hidden': 'true' }))
  const stage = h('div', { class: 'card-stage' }, node)
  stage.addEventListener('pointermove', e => {
    const r = node.getBoundingClientRect(), x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))
    for (const [k, v] of [['--rx', (.5 - y) * 16 + 'deg'], ['--ry', (x - .5) * 20 + 'deg'], ['--mx', x * 100 + '%'], ['--my', y * 100 + '%']]) node.style.setProperty(k, v)
  })
  stage.addEventListener('pointerleave', () => { for (const k of ['--rx', '--ry', '--mx', '--my']) node.style.removeProperty(k) })
  return [stage, h('p', { class: 'lead center' }, L('Карточка обновляется вместе с профилем.', 'The card updates with the profile.'))]
}
const METRICS = [
  [L('Игры', 'Plays'), plays], [L('Сессии', 'Sessions'), n => count(n, ['сессия', 'сессии', 'сессий'], ['session', 'sessions'])],
  [L('Карты', 'Maps'), n => count(n, ['карта', 'карты', 'карт'], ['map', 'maps'])]
]
function activity() {
  const { days, today, streak, session } = data.activity, thisYear = Number(today.slice(0, 4))
  const years = [...new Set([thisYear, ...Object.keys(days).map(k => Number(k.slice(0, 4)))])].sort((a, b) => b - a)
  const year = years.includes(activityView.year) ? activityView.year : thisYear, metric = activityView.metric
  const own = Object.entries(days).filter(([k]) => k.startsWith(year + '-')).sort(), total = own.reduce((n, [, d]) => n + d[metric], 0)
  const start = new Date(Date.UTC(year, 0, 1)), end = new Date((year === thisYear ? today : year + '-12-31') + 'T00:00:00Z')
  start.setUTCDate(start.getUTCDate() - start.getUTCDay())
  const sorted = own.map(([, d]) => d[metric]).sort((a, b) => a - b), cap = Math.max(5, sorted[Math.floor(sorted.length * .9)] ?? 5)
  const names = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }).format(Date.UTC(2023, 0, 1 + i)))
  const monthName = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' }), fullDay = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', timeZone: 'UTC' })
  const months = [], cells = []
  let week = 0
  for (const d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const key = d.toISOString().slice(0, 10), value = days[key]?.[metric] ?? 0
    if (d.getUTCFullYear() === year) {
      if (d.getUTCDate() === 1) months.push(h('span', { style: { 'grid-column': week + 1 } }, monthName.format(d).replace('.', '')))
      cells.push(h('i', { class: value ? 'l' + Math.min(5, Math.ceil(value / cap * 5)) : null, style: { 'grid-column': week + 1, 'grid-row': d.getUTCDay() + 1 }, 'data-tip': fullDay.format(d) + ' · ' + (value ? METRICS[metric][1](value) : L('нет игр', 'no plays')) }))
    }
    if (d.getUTCDay() === 6) week++
  }
  const map = h('div', { class: 'cells', role: 'img', 'aria-label': METRICS[metric][1](total) + L(' за ', ' in ') + year }, cells)
  map.addEventListener('pointerover', e => {
    const note = e.target.dataset?.tip
    if (!note) return hideTip()
    const r = e.target.getBoundingClientRect()
    showTip(r.left + r.width / 2, r.top, h('span', null, note))
  })
  map.addEventListener('pointerleave', hideTip)
  const scroller = h('div', { class: 'heat' }, h('div', { class: 'weekdays', 'aria-hidden': 'true' }, names.map(n => h('span', null, n))), h('div', { class: 'weeks' }, h('div', { class: 'months', 'aria-hidden': 'true' }, months), map))
  requestAnimationFrame(() => { scroller.lastElementChild.scrollLeft = 1e6 })
  return h('div', { class: 'activity' },
    h('div', null,
      h('div', { class: 'year-line' }, h('h2', null, METRICS[metric][1](total) + L(` за ${year} год`, ' in ' + year)),
        h('dl', null, h('div', null, h('dt', null, L('В активный день', 'Avg active day')), h('dd', null, own.length ? number(total / own.length) : '0'), h('small', null, word(METRICS[metric][1](own.length ? Math.round(total / own.length) : 0)))),
          streak != null && h('div', { title: L(...words.streak) }, h('dt', null, L('Серия', 'Streak')), h('dd', null, number(streak) + L(' дн.', 'd')), h('small', null, L('сейчас', 'now'))))),
      toggle(METRICS.map(([name], i) => [i, name]), metric, v => { activityView.metric = v; redraw() }, L('Что считать', 'Metric')), scroller,
      h('div', { class: 'heat-foot' }, h('span', null, session == null ? L('Зачётных игр пока нет', 'No counted plays yet') : [L('Обычная сессия ', 'Typical session '), h('b', null, plays(Math.round(session)))]),
        h('span', { class: 'scale' }, '1', [1, 2, 3, 4, 5].map(i => h('i', { class: 'l' + i })), cap + '+')),
      own.length > 0 && tableView(L('Показать таблицей', 'Show as a table'), [L('День', 'Day'), ...METRICS.map(m => m[0])], own.slice().reverse().map(([k, d]) => [fullDay.format(new Date(k + 'T00:00:00Z')), d[0], d[1], d[2]].map(String)))),
    h('ul', { class: 'years' }, years.map(y => h('li', null, h('button', { type: 'button', 'aria-pressed': String(y === year), onclick: () => { activityView.year = y; redraw() } }, y)))))
}

const views = {
  '': () => list(data.best, filters, ['SS', 'S', 'A', 'B'], true),
  recent: () => list(data.recent, recentFilters, ['SS', 'S', 'A', 'B', 'F'], false),
  dans, skills, about, card, activity
}
function renderTab() {
  hideTip()
  const tab = currentTab(), place = TABS.findIndex(([k]) => k === tab), title = TABS[place][1]
  let body
  try { body = views[tab]() } catch (e) {
    console.error(e)
    body = h('p', { class: 'nothing' }, L('Не получилось показать эту вкладку. Обновите страницу.', 'This tab could not be shown. Please reload the page.'))
  }
  document.title = (tab ? title + ' · ' : '') + L('Лунаси · профиль игрока', 'Lunacy · player profile')
  $('#panel').className = 'panel wrap p-' + (tab || 'best')
  $('#panel').replaceChildren(h('h2', { class: 'hidden' }, title), ...[body].flat(3).filter(Boolean))
  const strip = $('.tabs'), active = strip.children[place]
  for (const a of strip.children) a === active ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')
  strip.scrollLeft = active.offsetLeft - strip.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2
}
function render() {
  drawn = today()?.label
  $('#main').replaceChildren(hero(), h('div', { class: 'wrap' }, summary(), ...tiles().filter(Boolean)), h('div', { class: 'tabs-line' }, h('div', { class: 'wrap' }, tabs())), h('section', { id: 'panel' }))
  renderTab()
}
function redraw(draw = renderTab) {
  const key = x => x.href ? x.className + x.href : x.tagName + x.textContent
  const controls = () => [...document.querySelectorAll('#main :is(a[href], button, summary)')]
  const old = controls(), at = old.indexOf(document.activeElement), id = at < 0 ? '' : key(old[at]), nth = at < 0 ? 0 : old.slice(0, at).filter(x => key(x) === id).length
  const scroll = $('.table[open] .scroll')?.scrollTop, y = scrollY
  draw()
  const table = $('.table')
  if (scroll != null && table) { table.open = true; table.querySelector('.scroll').scrollTop = scroll }
  if (scrollY !== y) scrollTo(0, y)
  if (at < 0) return
  const all = controls(), same = all.filter(x => key(x) === id), next = same[nth] ?? same.at(-1) ?? all.at(-1)
  next?.focus({ preventScroll: true })
}
document.addEventListener('click', e => {
  const a = e.target.closest?.(`a[href^="${home}"]`)
  if (!a || !data || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  if (a.pathname !== location.pathname) history.pushState(null, '', a.pathname + location.search)
  renderTab()
  if (a.closest('.tiles, footer, .chips')) $('.tabs').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  if (a.closest('header')) scrollTo({ top: 0 })
})
addEventListener('popstate', () => { if (data) renderTab() })
let resizing, width = innerWidth
addEventListener('resize', () => {
  if (innerWidth === width) return
  width = innerWidth
  clearTimeout(resizing)
  resizing = setTimeout(() => { if (data && currentTab() === 'skills') redraw() }, 150)
})

async function refresh() {
  let next, fresh
  try {
    const res = await fetch(root ? root + '/stats/player.json' : '/api/player', { cache: open ? 'no-cache' : 'no-store', credentials: 'omit', signal: AbortSignal.timeout(20000) })
    if (!res.ok) throw Error('HTTP ' + res.status)
    next = await res.text()
    if (next !== text) fresh = JSON.parse(next)
    if (open && !root) updated = new Date(Date.now() - Math.max(0, Date.parse(res.headers.get('date')) - Date.parse(res.headers.get('last-modified')))).toISOString()
  } catch {
    misses++
    if (local) document.body.classList.add('offline')
    if (data) showPresence()
    else $('#main').replaceChildren(h('p', { class: 'boot' }, open ? L('Профиль сейчас не в сети. Страница попробует ещё раз сама.', 'The profile is offline right now. This page will try again on its own.')
      : L('Сервер профиля не отвечает. Страница попробует ещё раз сама.', 'The profile server is not responding. This page will try again on its own.')))
    return
  }
  document.body.classList.remove('offline')
  misses = 0
  if (fresh) {
    const { live, current, updated: sent, ...rest } = fresh, solid = JSON.stringify(rest), same = data && solid === refresh.solid
    if (root) updated = sent
    data = { ...rest, current, get live() { return live && (!root || Date.now() - Date.parse(updated) < 30 * 60000) } }
    if (!same) redraw(render)
    text = next
    refresh.solid = solid
    if (!same) return
  }
  showPresence()
}
chrome()
refresh()
const pause = () => local || !data ? 10000 : 30000 + Math.random() * 10000
const wait = () => setTimeout(() => { if (!document.hidden) refresh(); wait() }, pause())
wait()
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh() })
