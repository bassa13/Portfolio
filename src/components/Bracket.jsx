import { useEffect, useMemo, useRef, useState } from 'react'
import { useSite } from '../lib/site'
import { Maximize, Share2, Trophy } from './icons'

const frames = (s) => (/^\d+$/.test(s) ? Number(s) : null)
// "FF" = forfeit: that player lost, whatever the other score says.
export function winnerOf(m) {
  if (m.sa === 'FF') return m.b
  if (m.sb === 'FF') return m.a
  const a = frames(m.sa), b = frames(m.sb)
  return a === null || b === null || a === b ? null : a > b ? m.a : m.b
}
const loserOf = (m) => (winnerOf(m) === m.a ? m.b : winnerOf(m) === m.b ? m.a : null)
const roundKey = (size) => ({ 2: 'r_final', 4: 'r_semi', 8: 'r_quarter' }[size] || null)

function useRoundName() {
  const { t } = useSite()
  return (size) => (roundKey(size) ? t(roundKey(size)) : `${t('r_last')} ${size}`)
}

function Player({ name, score, won, query }) {
  const hit = query && name.toLowerCase().includes(query)
  return (
    <div className={`flex items-center justify-between gap-3 px-3 py-1.5 ${hit ? 'bg-gold/25' : ''}`}>
      <bdi className={`truncate ${won ? 'font-semibold text-gold-light' : 'text-white/55'}`}>{name}</bdi>
      <span className={`tabular-nums ${won ? 'font-bold text-white' : 'text-white/45'}`}>{score}</span>
    </div>
  )
}

function MatchCard({ m, query }) {
  const w = winnerOf(m)
  return (
    <div className="w-56 overflow-hidden rounded-lg border border-line bg-panel text-xs">
      <div className="flex justify-between border-b border-line px-3 py-1 text-[10px] text-white/35" dir="ltr">
        <span>#{m.n}{m.table ? ` · T${m.table}` : ''}</span><span>{m.time}</span>
      </div>
      <Player name={m.a} score={m.sa} won={w === m.a} query={query} />
      <Player name={m.b} score={m.sb} won={w === m.b} query={query} />
    </div>
  )
}

// Each match is drawn to the right of the matches its two players came from.
function Node({ rounds, level, match, from, query }) {
  const feeders = level > from
    ? [match.a, match.b].map((p) => rounds[level - 1].matches.find((x) => winnerOf(x) === p)).filter(Boolean)
    : []
  return (
    <div className="flex items-center">
      {feeders.length > 0 && (
        <>
          <div className="flex flex-col justify-center gap-3 border-r border-gold/30 pr-4">
            {feeders.map((f) => <Node key={f.n} rounds={rounds} level={level - 1} match={f} from={from} query={query} />)}
          </div>
          <div className="w-4 border-t border-gold/30" />
        </>
      )}
      <MatchCard m={match} query={query} />
    </div>
  )
}

function Tree({ rounds, query }) {
  const { t } = useSite()
  const name = useRoundName()
  const box = useRef(null)
  const [from, setFrom] = useState(Math.max(0, rounds.length - 4))
  const final = rounds.at(-1).matches[0]
  // A search widens the tree to every round so the player can be found.
  const shownFrom = query ? 0 : from
  useEffect(() => {
    const el = box.current
    const hit = el?.querySelector('.bg-gold\\/25')
    if (!hit) return
    const a = hit.getBoundingClientRect(), b = el.getBoundingClientRect()
    el.scrollBy({ left: a.left - b.left - el.clientWidth / 3, top: a.top - b.top - el.clientHeight / 2 })
  }, [query])
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="text-sm text-white/60">{t('from_round')}</label>
        <select className="input !w-auto" value={shownFrom} disabled={!!query} onChange={(e) => setFrom(Number(e.target.value))}>
          {rounds.slice(0, -1).map((r, i) => <option key={r.size} value={i}>{name(r.size)}</option>)}
        </select>
        <button className="btn-line !px-4 !py-2" onClick={() => box.current.requestFullscreen?.()}><Maximize size={15} /> {t('fullscreen')}</button>
      </div>
      <div ref={box} dir="ltr" className="max-h-[75vh] overflow-auto rounded-2xl border border-line bg-ink p-5">
        <div className="flex w-max min-w-full">
          <Node rounds={rounds} level={rounds.length - 1} match={final} from={shownFrom} query={query} />
        </div>
      </div>
    </div>
  )
}

function Matches({ sections, query }) {
  const { t } = useSite()
  const [only, setOnly] = useState('all')
  const match = (m) => !query || `${m.a} ${m.b} table ${m.table}`.toLowerCase().includes(query)
  return (
    <div>
      <select className="input mb-4 !w-auto" aria-label={t('all_rounds')} value={only} onChange={(e) => setOnly(e.target.value)}>
        <option value="all">{t('all_rounds')}</option>
        {sections.map((r) => <option key={r.key} value={r.key}>{r.title}</option>)}
      </select>
      {sections.filter((r) => only === 'all' || r.key === only).map((r) => {
        const list = r.matches.filter(match)
        if (!list.length) return null
        return (
          <details key={r.key} open={!!query || only !== 'all' || (r.size || 99) <= 16} className="mb-3 rounded-2xl border border-line p-4">
            <summary className="h-display cursor-pointer text-lg">{r.title} <span className="text-xs font-normal text-white/40">{list.length} · {t('race_to')} {r.raceTo}</span></summary>
            <div className="mt-4 flex flex-wrap gap-3">{list.map((m) => <MatchCard key={m.n} m={m} query={query} />)}</div>
          </details>
        )
      })}
    </div>
  )
}

// Some sources publish no overall ranking: count wins and frames from the matches themselves.
function tally(matches) {
  const rows = new Map()
  const row = (name) => rows.get(name) || rows.set(name, { name, won: 0, played: 0, f: 0, a: 0 }).get(name)
  for (const m of matches) {
    const w = winnerOf(m)
    if (!w) continue
    for (const [name, mine, theirs] of [[m.a, m.sa, m.sb], [m.b, m.sb, m.sa]]) {
      const r = row(name)
      r.played += 1; r.won += w === name ? 1 : 0; r.f += frames(mine) || 0; r.a += frames(theirs) || 0
    }
  }
  return [...rows.values()].sort((x, y) => y.won - x.won || (y.f - y.a) - (x.f - x.a))
}

function Table({ rows, query }) {
  const { t } = useSite()
  const points = rows.some((r) => r.points !== undefined), fouls = rows.some((r) => r.cf !== undefined)
  const list = rows.map((r, i) => ({ ...r, rank: i + 1 })).filter((r) => !query || r.name.toLowerCase().includes(query))
  const head = ['#', t('player'), ...(points ? [t('points')] : []), t('wins'), t('frames'), t('success'), ...(fouls ? ['CF / RF'] : [])]
  return (
    <div className="max-h-[75vh] overflow-auto rounded-2xl border border-line">
      <table className="w-full min-w-[34rem] text-sm">
        <thead className="sticky top-0 bg-panel text-xs uppercase text-gold">
          <tr>{head.map((h) => <th key={h} className="p-3 text-start">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line">
          {list.map((r) => (
            <tr key={r.rank} className={`hover:bg-white/5 ${query ? 'bg-gold/25' : ''}`}>
              <td className="p-3 text-white/40">{r.rank}</td><td className="p-3 font-semibold"><bdi>{r.name}</bdi></td>
              {points && <td className="p-3 font-bold text-gold-light">{r.points}</td>}
              <td className="p-3" dir="ltr">{r.won} / {r.played}</td><td className="p-3" dir="ltr">{r.f} / {r.a}</td>
              <td className="p-3" dir="ltr">{r.pct ?? (r.f + r.a ? Math.round((100 * r.f) / (r.f + r.a)) : 0)}%</td>
              {fouls && <td className="p-3" dir="ltr">{r.cf} / {r.rf}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Groups({ groups, query }) {
  const { t } = useSite()
  const shown = groups.filter((g) => !query || g.standings.some((r) => r.name.toLowerCase().includes(query)))
  return (
    <div className="space-y-8">
      {shown.map((g) => (
        <div key={g.no}>
          <h3 className="h-display mb-3 text-xl">{t('group')} {g.no} <span className="text-xs font-normal text-white/40">{t('race_to')} {g.raceTo}</span></h3>
          <Table rows={g.standings} query="" />
          <div className="mt-3 flex flex-wrap gap-3">{g.matches.map((m) => <MatchCard key={m.n} m={m} query={query} />)}</div>
        </div>
      ))}
    </div>
  )
}

function Stats({ all }) {
  const { t } = useSite()
  const forfeits = all.filter((m) => m.sa === 'FF' || m.sb === 'FF').length
  const played = all.filter((m) => m.sa !== 'FF' && m.sb !== 'FF')
  const tiles = [
    [t('participants'), new Set(all.flatMap((m) => [m.a, m.b])).size],
    [t('matches_tab'), all.length], [t('played'), played.length], [t('forfeits'), forfeits],
    [t('frames'), played.reduce((s, m) => s + frames(m.sa) + frames(m.sb), 0)],
    [t('tables'), new Set(all.map((m) => m.table).filter(Boolean)).size],
  ]
  return <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">{tiles.map(([k, v]) => <div key={k} className="card p-5"><p className="text-3xl font-bold text-gold">{v}</p><p className="text-sm text-white/55">{k}</p></div>)}</div>
}

export default function Bracket({ data }) {
  const { t } = useSite()
  const name = useRoundName()
  const [tab, setTab] = useState('tree')
  const [search, setSearch] = useState('')
  const [copied, setCopied] = useState(false)
  const rounds = useMemo(() => (data?.rounds || []).filter((r) => r.matches?.length), [data])
  if (!rounds.length) return null
  const query = search.trim().toLowerCase()
  const groups = data.groups || []
  const sections = [
    ...groups.map((g) => ({ key: `g${g.no}`, title: `${t('group')} ${g.no}`, raceTo: g.raceTo, matches: g.matches })),
    ...rounds.map((r) => ({ ...r, key: `r${r.size}`, title: name(r.size) })),
  ]
  const all = sections.flatMap((s) => s.matches)
  const final = rounds.at(-1).matches.length === 1 ? rounds.at(-1).matches[0] : null
  const semis = rounds.at(-2)?.matches.length === 2 ? rounds.at(-2).matches : []
  const podium = final && winnerOf(final) ? [[t('champion'), winnerOf(final)], [t('finalist'), loserOf(final)], ...semis.map((m) => [t('third'), loserOf(m)])].filter((p) => p[1]) : []
  const tabs = [['tree', t('bracket')], ...(groups.length ? [['groups', t('groups')]] : []), ['matches', t('matches_tab')], ['ranking', t('ranking')], ['stats', t('stats')]]
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ url: window.location.href })
      else { await navigator.clipboard.writeText(window.location.href); setCopied(true) }
    } catch { /* the visitor closed the share sheet */ }
  }
  return (
    <section className="wrap pb-24">
      {podium.length > 0 && (
        <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {podium.map(([label, player], i) => (
            <div key={player} className={`card p-5 text-center ${i === 0 ? '!border-gold bg-gold/10' : ''}`}>
              <Trophy className="mx-auto text-gold" size={i === 0 ? 34 : 22} />
              <p className="eyebrow mt-3 !tracking-[0.2em]">{label}</p><p className="h-display mt-1 text-xl"><bdi>{player}</bdi></p>
            </div>
          ))}
        </div>
      )}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {tabs.map(([k, label]) => <button key={k} onClick={() => setTab(k)} aria-pressed={tab === k} className={`${tab === k ? 'btn-gold' : 'btn-line'} !px-4 !py-2`}>{label}</button>)}
        <button className="btn-line !px-4 !py-2" onClick={share}><Share2 size={15} /> {copied ? t('copied') : t('share')}</button>
        {tab !== 'stats' && <input className="input ms-auto !w-full sm:!w-64" type="search" placeholder={t('search_player')} aria-label={t('search_player')} value={search} onChange={(e) => setSearch(e.target.value)} />}
      </div>
      {tab === 'tree' && <Tree rounds={rounds} query={query.length > 2 ? query : ''} />}
      {tab === 'groups' && <Groups groups={groups} query={query} />}
      {tab === 'matches' && <Matches sections={sections} query={query} />}
      {tab === 'ranking' && (
        <>
          {!data.standings?.length && <p className="mb-3 text-sm text-white/50">{t('ranking_note')}</p>}
          <Table rows={data.standings?.length ? data.standings : tally(all)} query={query} />
        </>
      )}
      {tab === 'stats' && <Stats all={all} />}
    </section>
  )
}
