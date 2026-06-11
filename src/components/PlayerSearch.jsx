import { useEffect, useState, useRef } from 'react'
import { searchPlayers, getPlayerAnalysis } from '../api'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { TrendingUp, TrendingDown, Minus, Search, Star, AlertTriangle, Award } from 'lucide-react'

const ACCENT = '#38bdf8'
const CARD_BG = '#0f1629'
const BORDER = '#1e2840'

function calcTrend(seasons) {
  if (seasons.length < 2) return null
  const recent = seasons[seasons.length - 1]
  const prev = seasons[seasons.length - 2]
  const delta = recent.scorer_per_game - prev.scorer_per_game
  return { delta: Math.round(delta * 100) / 100, direction: delta > 0.05 ? 'up' : delta < -0.05 ? 'down' : 'stable' }
}

function calcVerdict(seasons) {
  if (!seasons.length) return null

  const avg = seasons.reduce((s, r) => s + r.scorer_per_game, 0) / seasons.length
  const trend = calcTrend(seasons)
  const latestSeason = seasons[seasons.length - 1]
  const consistency = latestSeason.appearances > 20 ? 'hoch' : latestSeason.appearances > 10 ? 'mittel' : 'niedrig'

  let label, color, icon, description

  if (avg >= 1.2 && trend?.direction === 'up') {
    label = 'Toptalent – aufsteigend'
    color = '#22c55e'
    icon = '🚀'
    description = `Überdurchschnittliche Scorer-Rate von ${avg.toFixed(2)} mit positivem Trend. Klarer Leistungsanstieg in der letzten Saison.`
  } else if (avg >= 1.0 && trend?.direction === 'stable') {
    label = 'Konstant stark'
    color = ACCENT
    icon = '⭐'
    description = `Verlässlicher Leistungsträger mit stabiler Scorer-Rate von ${avg.toFixed(2)}. Zuverlässig aber kein Wachstum erkennbar.`
  } else if (avg >= 1.0 && trend?.direction === 'down') {
    label = 'Nachlassend'
    color = '#f59e0b'
    icon = '⚠️'
    description = `Gutes Grundniveau (${avg.toFixed(2)}) aber negativer Trend. Leistung in der letzten Saison deutlich schwächer.`
  } else if (avg >= 0.7 && trend?.direction === 'up') {
    label = 'Entwicklungspotenzial'
    color = '#a855f7'
    icon = '📈'
    description = `Aktuell mittelmäßiges Niveau aber klarer Aufwärtstrend. Spieler entwickelt sich – könnte interessant werden.`
  } else if (avg < 0.5) {
    label = 'Unterdurchschnittlich'
    color = '#ef4444'
    icon = '📉'
    description = `Scorer-Rate von ${avg.toFixed(2)} liegt deutlich unter Ligadurchschnitt. Wenig offensiver Beitrag.`
  } else {
    label = 'Mittelmäßig'
    color = '#5a7299'
    icon = '➖'
    description = `Durchschnittliche Leistung mit Scorer-Rate von ${avg.toFixed(2)}. Kein klarer Trend erkennbar.`
  }

  return { label, color, icon, description, avg, trend, consistency }
}

export default function PlayerSearch() {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [players, setPlayers] = useState([]) // mehrere Spieler vergleichen
  const [playerData, setPlayerData] = useState({})
  const [loading, setLoading] = useState({})

  useEffect(() => {
    if (query.length < 2) { setSuggestions([]); return }
    const timer = setTimeout(() => {
      searchPlayers(query).then(r => setSuggestions(r.data))
    }, 200)
    return () => clearTimeout(timer)
  }, [query])

  const addPlayer = (player) => {
    setSuggestions([])
    setQuery('')
    if (players.find(p => p.id === player.id)) return
    setPlayers(prev => [...prev, player])
    setLoading(prev => ({ ...prev, [player.id]: true }))
    getPlayerAnalysis(player.id).then(r => {
      setPlayerData(prev => ({ ...prev, [player.id]: r.data }))
      setLoading(prev => ({ ...prev, [player.id]: false }))
    })
  }

  const removePlayer = (id) => {
    setPlayers(prev => prev.filter(p => p.id !== id))
    setPlayerData(prev => { const n = { ...prev }; delete n[id]; return n })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Suchfeld */}
      <div style={{ position: 'relative', maxWidth: 520 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          background: CARD_BG, border: `1px solid ${BORDER}`,
          borderRadius: 12, padding: '12px 16px',
        }}>
          <Search size={16} color='#3d5278' />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Spieler suchen und vergleichen... z.B. Stoppelkamp"
            style={{ background: 'transparent', border: 'none', outline: 'none', color: '#fff', fontSize: 14, flex: 1 }}
          />
        </div>
        {suggestions.length > 0 && (
          <div style={{
            position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0,
            background: '#0d1b35', border: `1px solid ${BORDER}`,
            borderRadius: 10, overflow: 'hidden', zIndex: 100,
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
          }}>
            {suggestions.map(s => (
              <button key={s.id} onClick={() => addPlayer(s)} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                width: '100%', textAlign: 'left', padding: '10px 16px',
                background: 'transparent', border: 'none', color: '#c8d6e5',
                fontSize: 13, cursor: 'pointer', transition: 'background 0.1s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = '#1a2744'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <span>{s.name}</span>
                <span style={{ fontSize: 11, color: '#3d5278' }}>{s.position}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {players.length === 0 && (
        <div style={{ padding: 60, textAlign: 'center', color: '#3d5278', background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 14 }}>
          Suche nach einem Spieler um die Analyse zu starten.<br />
          <span style={{ fontSize: 12, marginTop: 8, display: 'block' }}>Du kannst mehrere Spieler zum Vergleich hinzufügen.</span>
        </div>
      )}

      {/* Spieler-Karten */}
      <div style={{ display: 'grid', gridTemplateColumns: players.length > 1 ? 'repeat(2, 1fr)' : '1fr', gap: 16 }}>
        {players.map(player => {
          const data = playerData[player.id]
          const isLoading = loading[player.id]
          const verdict = data ? calcVerdict(data.seasons) : null

          return (
            <div key={player.id} style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 14, overflow: 'hidden' }}>
              {/* Header */}
              <div style={{ padding: '20px 24px', borderBottom: `1px solid ${BORDER}`, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontSize: 11, color: '#3d5278', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 4 }}>
                    {data?.position || player.position}
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#fff' }}>{player.name}</div>
                  {data?.seasons?.[0] && (
                    <div style={{ fontSize: 12, color: '#5a7299', marginTop: 2 }}>
                      {data.seasons.map(s => s.club).filter((v, i, a) => a.indexOf(v) === i).join(' → ')}
                    </div>
                  )}
                </div>
                <button onClick={() => removePlayer(player.id)} style={{
                  background: 'transparent', border: 'none', color: '#3d5278',
                  cursor: 'pointer', fontSize: 18, lineHeight: 1,
                }}>×</button>
              </div>

              {isLoading && (
                <div style={{ padding: 40, textAlign: 'center', color: '#3d5278' }}>Lade Daten...</div>
              )}

              {data && verdict && (
                <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {/* Verdict */}
                  <div style={{
                    background: `${verdict.color}10`, border: `1px solid ${verdict.color}30`,
                    borderRadius: 10, padding: '14px 16px',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <span style={{ fontSize: 20 }}>{verdict.icon}</span>
                      <span style={{ fontSize: 15, fontWeight: 700, color: verdict.color }}>{verdict.label}</span>
                    </div>
                    <p style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.6, margin: 0 }}>{verdict.description}</p>
                  </div>

                  {/* KPI Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                    {[
                      { label: 'Ø Scorer/Sp.', value: verdict.avg.toFixed(2), color: ACCENT },
                      { label: 'Trend', value: verdict.trend?.delta > 0 ? `+${verdict.trend.delta}` : verdict.trend?.delta ?? '–', color: verdict.trend?.direction === 'up' ? '#22c55e' : verdict.trend?.direction === 'down' ? '#ef4444' : '#5a7299' },
                      { label: 'Konstanz', value: verdict.consistency, color: '#f59e0b' },
                      { label: 'Saisons', value: data.seasons.length, color: '#a855f7' },
                    ].map((kpi, i) => (
                      <div key={i} style={{ background: '#080c17', borderRadius: 8, padding: '10px 12px', textAlign: 'center' }}>
                        <div style={{ fontSize: 10, color: '#3d5278', marginBottom: 4 }}>{kpi.label}</div>
                        <div style={{ fontSize: 16, fontWeight: 700, color: kpi.color }}>{kpi.value}</div>
                      </div>
                    ))}
                  </div>

                  {/* Chart */}
                  {data.seasons.length > 1 && (
                    <div>
                      <div style={{ fontSize: 11, color: '#3d5278', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 12 }}>Entwicklung</div>
                      <ResponsiveContainer width="100%" height={160}>
                        <LineChart data={data.seasons}>
                          <XAxis dataKey="season" tick={{ fill: '#5a7299', fontSize: 10 }} />
                          <YAxis tick={{ fill: '#5a7299', fontSize: 10 }} />
                          <Tooltip contentStyle={{ background: '#0d1b35', border: `1px solid ${BORDER}`, borderRadius: 8, fontSize: 11 }} />
                          <ReferenceLine y={1.0} stroke="#3d5278" strokeDasharray="3 3" label={{ value: 'Liga-Ø', fill: '#3d5278', fontSize: 10 }} />
                          <Line type="monotone" dataKey="goals" stroke="#22c55e" strokeWidth={2} dot={{ r: 3 }} name="Tore" />
                          <Line type="monotone" dataKey="assists" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} name="Assists" />
                          <Line type="monotone" dataKey="scorer_per_game" stroke={ACCENT} strokeWidth={2} dot={{ r: 4 }} name="Scorer/Sp." />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {/* Saison-Tabelle */}
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                    <thead>
                      <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                        {['Saison', 'Verein', 'Einst.', 'Tore', 'Ast.', 'Min.', 'S/Sp'].map((h, i) => (
                          <th key={i} style={{ padding: '6px 8px', color: '#3d5278', fontWeight: 600, fontSize: 10, textAlign: i < 2 ? 'left' : 'center', textTransform: 'uppercase' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {data.seasons.map((s, i) => (
                        <tr key={i} style={{ borderBottom: `1px solid #111827` }}>
                          <td style={{ padding: '7px 8px', color: '#e2e8f0', fontWeight: 600 }}>{s.season}</td>
                          <td style={{ padding: '7px 8px', color: '#5a7299', fontSize: 11 }}>{s.club}</td>
                          <td style={{ padding: '7px 8px', textAlign: 'center', color: '#5a7299' }}>{s.appearances}</td>
                          <td style={{ padding: '7px 8px', textAlign: 'center', color: '#22c55e', fontWeight: 600 }}>{s.goals}</td>
                          <td style={{ padding: '7px 8px', textAlign: 'center', color: '#f59e0b', fontWeight: 600 }}>{s.assists}</td>
                          <td style={{ padding: '7px 8px', textAlign: 'center', color: '#5a7299' }}>{s.minutes_played}'</td>
                          <td style={{ padding: '7px 8px', textAlign: 'center', color: ACCENT, fontWeight: 700 }}>{s.scorer_per_game}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}