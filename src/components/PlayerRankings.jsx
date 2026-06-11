import { useEffect, useState } from 'react'
import { getPlayerRankings, getPlayerAnalysis } from '../api'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { TrendingUp, TrendingDown, Minus, ChevronUp, ChevronDown } from 'lucide-react'

const ACCENT = '#38bdf8'
const CARD_BG = '#0f1629'
const BORDER = '#1e2840'

const METRICS = [
  { key: 'scorer_per_game', label: 'Scorer/Spiel', desc: '(Tore+Assists) / Einsätze' },
  { key: 'goals', label: 'Tore gesamt', desc: 'Gesamttore der Saison' },
  { key: 'goal_involvement', label: 'Torbeteiligung', desc: 'Tore + Assists' },
  { key: 'team_contribution', label: 'Teamanteil %', desc: 'Anteil an Mannschaftstoren' },
  { key: 'goals_per_game', label: 'Tore/Spiel', desc: 'Tore pro Einsatz' },
  { key: 'assists', label: 'Assists', desc: 'Vorlagen gesamt' },
]

const SEASONS = ['2023', '2024', '2025']

function seasonLabel(s) {
  return `${s}/${(parseInt(s) + 1).toString().slice(2)}`
}

export default function PlayerRankings() {
  const [season, setSeason] = useState('2025')
  const [metric, setMetric] = useState('scorer_per_game')
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedPlayer, setSelectedPlayer] = useState(null)
  const [playerData, setPlayerData] = useState(null)
  const [playerLoading, setPlayerLoading] = useState(false)
  const [minAppearances, setMinAppearances] = useState(10)
  const [positionFilter, setPositionFilter] = useState('alle')

  const positions = ['alle', ...new Set(data.map(p => p.position).filter(Boolean).sort())]
  const offenseMetrics = ['scorer_per_game', 'goals', 'goal_involvement', 'team_contribution', 'goals_per_game', 'assists']


  useEffect(() => {
    setLoading(true)
    getPlayerRankings(season).then(r => {
      setData(r.data)
      setLoading(false)
    })
  }, [season])

  const selectPlayer = (player) => {
    setSelectedPlayer(player)
    setPlayerLoading(true)
    setPlayerData(null)
    getPlayerAnalysis(player.player_id).then(r => {
      setPlayerData(r.data)
      setPlayerLoading(false)
    })
  }

  const filtered = data
    .filter(p => p.appearances >= minAppearances)
    .filter(p => positionFilter === 'alle' || p.position === positionFilter)
    .filter(p => {
      // Torwarte bei Offense-Metriken ausblenden
      if (offenseMetrics.includes(metric) && positionFilter === 'alle') {
        return p.position !== 'Torwart'
      }
      return true
    })
    .sort((a, b) => (b[metric] ?? -1) - (a[metric] ?? -1))
    .slice(0, 20)

  const currentMetric = METRICS.find(m => m.key === metric)

  console.log('minAppearances:', minAppearances, 'filtered:', filtered.length)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Controls */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Saison */}
        <div style={{ display: 'flex', gap: 4 }}>
          {SEASONS.map(s => (
            <button key={s} onClick={() => setSeason(s)} style={{
              padding: '7px 14px', borderRadius: 8, border: `1px solid ${season === s ? ACCENT : BORDER}`,
              background: season === s ? 'rgba(56,189,248,0.1)' : CARD_BG,
              color: season === s ? ACCENT : '#5a7299', cursor: 'pointer', fontSize: 13, fontWeight: season === s ? 600 : 400,
            }}>
              {seasonLabel(s)}
            </button>
          ))}
        </div>

        {/* Min. Einsätze */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 8 }}>
          <span style={{ fontSize: 12, color: '#3d5278' }}>Min. Einsätze:</span>
          {[5, 10, 15, 20].map(n => (
            <button key={n} onClick={() => setMinAppearances(n)} style={{
              padding: '5px 10px', borderRadius: 6, border: `1px solid ${minAppearances === n ? '#f59e0b' : BORDER}`,
              background: minAppearances === n ? 'rgba(245,158,11,0.1)' : CARD_BG,
              color: minAppearances === n ? '#f59e0b' : '#5a7299', cursor: 'pointer', fontSize: 12,
            }}>
              {n}+
            </button>
          ))}
        </div>
      </div>

      {/* Metric Tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {METRICS.map(m => (
          <button key={m.key} onClick={() => setMetric(m.key)} style={{
            padding: '8px 14px', borderRadius: 8, fontSize: 12, fontWeight: metric === m.key ? 600 : 400,
            border: `1px solid ${metric === m.key ? ACCENT : BORDER}`,
            background: metric === m.key ? 'rgba(56,189,248,0.08)' : CARD_BG,
            color: metric === m.key ? ACCENT : '#5a7299', cursor: 'pointer',
          }}>
            {m.label}
          </button>
        ))}
      </div>

      {/* Positionsfilter */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: 11, color: '#3d5278', marginRight: 4 }}>Position:</span>
        {positions.map(pos => (
          <button key={pos} onClick={() => setPositionFilter(pos)} style={{
            padding: '5px 10px', borderRadius: 6, fontSize: 11,
            border: `1px solid ${positionFilter === pos ? '#a855f7' : BORDER}`,
            background: positionFilter === pos ? 'rgba(168,85,247,0.1)' : CARD_BG,
            color: positionFilter === pos ? '#a855f7' : '#5a7299',
            cursor: 'pointer',
          }}>
            {pos === 'alle' ? 'Alle' : pos}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selectedPlayer ? '1fr 420px' : '1fr', gap: 16 }}>
        {/* Rangliste */}
        <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 14, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: `1px solid ${BORDER}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>Top 20 – {currentMetric?.label}</div>
              <div style={{ fontSize: 11, color: '#3d5278', marginTop: 2 }}>{currentMetric?.desc} · Saison {seasonLabel(season)} · min. {minAppearances} Einsätze</div>
            </div>
            <div style={{ fontSize: 11, color: '#3d5278' }}>{filtered.length} Spieler</div>
          </div>

          {loading ? (
            <div style={{ padding: 40, textAlign: 'center', color: '#3d5278' }}>Lade Rankings...</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                  {['#', 'Spieler', 'Verein', 'Pos.', 'Einst.', 'Tore', 'Ast.', currentMetric?.label].map((h, i) => (
                    <th key={i} style={{ padding: '10px 14px', color: '#3d5278', fontWeight: 600, fontSize: 11, textAlign: i < 3 ? 'left' : 'center', textTransform: 'uppercase' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, i) => {
                  const isSelected = selectedPlayer?.player_id === p.player_id
                  const val = p[metric]
                  const maxVal = filtered[0]?.[metric] || 1
                  return (
                    <tr key={`${p.player_id}-${p.club}-${season}`}
                      onClick={() => selectPlayer(p)}
                      style={{
                        borderBottom: `1px solid #111827`, cursor: 'pointer',
                        background: isSelected ? 'rgba(56,189,248,0.06)' : 'transparent',
                        borderLeft: isSelected ? `3px solid ${ACCENT}` : '3px solid transparent',
                        transition: 'background 0.1s',
                      }}
                      onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = '#111c30' }}
                      onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent' }}
                    >
                      <td style={{ padding: '10px 14px', color: i < 3 ? ACCENT : '#3d5278', fontWeight: 700, width: 36 }}>{i + 1}</td>
                      <td style={{ padding: '10px 14px', fontWeight: 600, color: '#e2e8f0' }}>{p.name}</td>
                      <td style={{ padding: '10px 14px', color: '#5a7299', fontSize: 12 }}>{p.club}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center', color: '#3d5278', fontSize: 11 }}>{p.position?.split(' ').pop() || '–'}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center', color: '#5a7299' }}>{p.appearances}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center', color: '#22c55e', fontWeight: 600 }}>{p.goals}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center', color: '#f59e0b', fontWeight: 600 }}>{p.assists}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
                          <div style={{ width: 60, height: 4, background: '#0a1120', borderRadius: 2 }}>
                            <div style={{ height: '100%', width: `${((val ?? 0) / maxVal) * 100}%`, background: ACCENT, borderRadius: 2 }} />
                          </div>
                          <span style={{ fontWeight: 700, color: ACCENT, minWidth: 36, textAlign: 'right' }}>
                            {metric === 'team_contribution' ? `${val}%` : val ?? '–'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Spieler-Profil */}
        {selectedPlayer && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Header */}
            <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 14, padding: 20 }}>
              <div style={{ fontSize: 11, color: '#3d5278', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 4 }}>
                {selectedPlayer.position}
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#fff', marginBottom: 2 }}>{selectedPlayer.name}</div>
              <div style={{ fontSize: 13, color: '#5a7299' }}>{selectedPlayer.club}</div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 16 }}>
                {[
                  { label: 'Tore', value: selectedPlayer.goals, color: '#22c55e' },
                  { label: 'Assists', value: selectedPlayer.assists, color: '#f59e0b' },
                  { label: 'Scorer/Sp.', value: selectedPlayer.scorer_per_game, color: ACCENT },
                ].map((stat, i) => (
                  <div key={i} style={{ background: '#080c17', borderRadius: 8, padding: '10px 12px', textAlign: 'center' }}>
                    <div style={{ fontSize: 10, color: '#3d5278', marginBottom: 4 }}>{stat.label}</div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: stat.color }}>{stat.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Saison-Entwicklung */}
            {playerLoading ? (
              <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 14, padding: 40, textAlign: 'center', color: '#3d5278' }}>
                Lade Spielerdaten...
              </div>
            ) : playerData && (
              <>
                <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 14, padding: 20 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#3d5278', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 16 }}>
                    Entwicklung
                  </div>
                  <ResponsiveContainer width="100%" height={160}>
                    <LineChart data={playerData.seasons}>
                      <XAxis dataKey="season" tick={{ fill: '#5a7299', fontSize: 10 }} />
                      <YAxis tick={{ fill: '#5a7299', fontSize: 10 }} />
                      <Tooltip contentStyle={{ background: '#0d1b35', border: `1px solid ${BORDER}`, borderRadius: 8, fontSize: 11 }} />
                      <Line type="monotone" dataKey="goals" stroke="#22c55e" strokeWidth={2} dot={{ r: 3 }} name="Tore" />
                      <Line type="monotone" dataKey="assists" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} name="Assists" />
                      <Line type="monotone" dataKey="scorer_per_game" stroke={ACCENT} strokeWidth={2} dot={{ r: 3 }} name="Scorer/Sp." />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* Saison-Tabelle */}
                <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 14, overflow: 'hidden' }}>
                  <div style={{ padding: '12px 16px', borderBottom: `1px solid ${BORDER}`, fontSize: 11, fontWeight: 700, color: '#3d5278', textTransform: 'uppercase' }}>
                    Saisondetails
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                    <thead>
                      <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                        {['Saison', 'Einst.', 'Tore', 'Ast.', 'Min.', 'S/Sp'].map((h, i) => (
                          <th key={i} style={{ padding: '8px 12px', color: '#3d5278', fontWeight: 600, fontSize: 10, textAlign: i < 1 ? 'left' : 'center', textTransform: 'uppercase' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {playerData.seasons.map((s, i) => (
                        <tr key={i} style={{ borderBottom: `1px solid #111827` }}>
                          <td style={{ padding: '8px 12px', color: '#e2e8f0', fontWeight: 600 }}>{s.season}</td>
                          <td style={{ padding: '8px 12px', textAlign: 'center', color: '#5a7299' }}>{s.appearances}</td>
                          <td style={{ padding: '8px 12px', textAlign: 'center', color: '#22c55e', fontWeight: 600 }}>{s.goals}</td>
                          <td style={{ padding: '8px 12px', textAlign: 'center', color: '#f59e0b', fontWeight: 600 }}>{s.assists}</td>
                          <td style={{ padding: '8px 12px', textAlign: 'center', color: '#5a7299' }}>{s.minutes_played}'</td>
                          <td style={{ padding: '8px 12px', textAlign: 'center', color: ACCENT, fontWeight: 700 }}>{s.scorer_per_game}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}