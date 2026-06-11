import { useEffect, useState, useRef } from 'react'
import { searchTeams, getTeamAnalysis } from '../api'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts'
import { Search, TrendingUp, TrendingDown, Home, Plane } from 'lucide-react'

const ACCENT = '#38bdf8'
const CARD_BG = '#0f1629'
const BORDER = '#1e2840'

export default function TeamAnalysis() {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [selectedTeam, setSelectedTeam] = useState(null)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const searchRef = useRef(null)

  useEffect(() => {
    if (query.length < 2) { setSuggestions([]); return }
    const timer = setTimeout(() => {
      searchTeams(query).then(r => setSuggestions(r.data))
    }, 200)
    return () => clearTimeout(timer)
  }, [query])

  const selectTeam = (team) => {
    setSelectedTeam(team)
    setQuery(team.name)
    setSuggestions([])
    setLoading(true)
    setData(null)
    getTeamAnalysis(team.id).then(r => {
      setData(r.data)
      setLoading(false)
    })
  }

  const bestSeason = data?.seasons?.reduce((best, s) => (!best || s.points > best.points) ? s : best, null)

  return (
    <div>
      {/* Suchfeld */}
      <div style={{ position: 'relative', marginBottom: 32, maxWidth: 480 }} ref={searchRef}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          background: CARD_BG, border: `1px solid ${BORDER}`,
          borderRadius: 12, padding: '12px 16px',
        }}>
          <Search size={16} color='#3d5278' />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Verein suchen... z.B. Bayern, Meppen"
            style={{
              background: 'transparent', border: 'none', outline: 'none',
              color: '#fff', fontSize: 14, flex: 1,
            }}
          />
        </div>

        {suggestions.length > 0 && (
          <div style={{
            position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0,
            background: '#0d1b35', border: `1px solid ${BORDER}`,
            borderRadius: 10, overflow: 'hidden', zIndex: 100,
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
          }}>
            {suggestions.map((t) => (
              <button
                key={t.id}
                onClick={() => selectTeam(t)}
                style={{
                  display: 'block', width: '100%', textAlign: 'left',
                  padding: '10px 16px', background: 'transparent',
                  border: 'none', color: '#c8d6e5', fontSize: 13,
                  cursor: 'pointer', transition: 'background 0.1s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#1a2744'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                {t.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading && (
        <div style={{ padding: 60, textAlign: 'center', color: '#3d5278' }}>Lade Vereinsdaten...</div>
      )}

      {data && !loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Header */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            {[
              { label: 'Beste Saison', value: bestSeason?.season || '–', sub: `${bestSeason?.points || 0} Punkte` },
              { label: 'Siege gesamt', value: data.seasons.reduce((s, r) => s + r.won, 0), sub: 'über alle Saisons' },
              { label: 'Tore gesamt', value: data.seasons.reduce((s, r) => s + r.goals_for, 0), sub: 'geschossen' },
              { label: 'Heim-Siegquote', value: `${Math.round((data.home.win_rate || 0) * 100)}%`, sub: `${data.home.played} Heimspiele` },
            ].map((card, i) => (
              <div key={i} style={{
                background: CARD_BG, border: `1px solid ${BORDER}`,
                borderRadius: 14, padding: '20px 24px',
                animation: `fadeUp 0.4s ease ${i * 0.08}s both`,
              }}>
                <div style={{ fontSize: 11, color: '#3d5278', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8 }}>{card.label}</div>
                <div style={{ fontSize: 26, fontWeight: 800, color: '#fff', marginBottom: 4 }}>{card.value}</div>
                <div style={{ fontSize: 12, color: '#3d5278' }}>{card.sub}</div>
              </div>
            ))}
          </div>

           {/* Saison-Details */}
          <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 14, overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: `1px solid ${BORDER}`, fontSize: 11, fontWeight: 700, color: '#3d5278', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Saison-Übersicht
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                  {['Saison', 'Liga', 'Sp', 'S', 'U', 'N', 'Tore', 'Pkt', 'Pkt/Sp'].map((h, i) => (
                    <th key={i} style={{ padding: '10px 16px', color: '#3d5278', fontWeight: 600, fontSize: 11, textAlign: i < 2 ? 'left' : 'center', textTransform: 'uppercase' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.seasons.map((s, i) => (
                  <tr key={i} style={{ borderBottom: `1px solid #111827` }}
                    onMouseEnter={e => e.currentTarget.style.background = '#111c30'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '10px 16px', color: '#e2e8f0', fontWeight: 600 }}>{s.season}</td>
                    <td style={{ padding: '10px 16px', color: '#5a7299' }}>{s.league}</td>
                    <td style={{ padding: '10px 16px', textAlign: 'center', color: '#5a7299' }}>{s.played}</td>
                    <td style={{ padding: '10px 16px', textAlign: 'center', color: '#22c55e', fontWeight: 600 }}>{s.won}</td>
                    <td style={{ padding: '10px 16px', textAlign: 'center', color: '#5a7299' }}>{s.drawn}</td>
                    <td style={{ padding: '10px 16px', textAlign: 'center', color: '#ef4444', fontWeight: 600 }}>{s.lost}</td>
                    <td style={{ padding: '10px 16px', textAlign: 'center', color: '#5a7299' }}>{s.goals_for}:{s.goals_against}</td>
                    <td style={{ padding: '10px 16px', textAlign: 'center', fontWeight: 800, color: ACCENT }}>{s.points}</td>
                    <td style={{ padding: '10px 16px', textAlign: 'center', color: '#5a7299' }}>{s.points_per_game}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Heim vs Auswärts */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 14, padding: 24 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#3d5278', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 20 }}>
                Heim vs. Auswärts
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={[
                  { name: 'Siege', heim: data.home.won, auswaerts: data.away.won },
                  { name: 'Unentsch.', heim: data.home.drawn, auswaerts: data.away.drawn },
                  { name: 'Niederl.', heim: data.home.lost, auswaerts: data.away.lost },
                ]}>
                  <XAxis dataKey="name" tick={{ fill: '#5a7299', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#5a7299', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#0d1b35', border: `1px solid ${BORDER}`, borderRadius: 8, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="heim" fill={ACCENT} radius={[4, 4, 0, 0]} name="Heim" />
                  <Bar dataKey="auswaerts" fill="#5a7299" radius={[4, 4, 0, 0]} name="Auswärts" />
                </BarChart>
              </ResponsiveContainer>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 16 }}>
                {[
                  { label: 'Heim Siegquote', value: `${Math.round(data.home.win_rate * 100)}%`, color: ACCENT, icon: Home },
                  { label: 'Auswärts Siegquote', value: `${Math.round(data.away.win_rate * 100)}%`, color: '#5a7299', icon: Plane },
                ].map((stat, i) => (
                  <div key={i} style={{ background: '#080c17', borderRadius: 8, padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <stat.icon size={14} color={stat.color} />
                    <div>
                      <div style={{ fontSize: 10, color: '#3d5278' }}>{stat.label}</div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: stat.color }}>{stat.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Torschützen */}
            <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 14, padding: 24 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#3d5278', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 20 }}>
                Top Torschützen
              </div>
              {data.top_scorers.length === 0 ? (
                <div style={{ color: '#3d5278', fontSize: 13, textAlign: 'center', paddingTop: 40 }}>Keine Daten verfügbar</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {data.top_scorers.map((s, i) => {
                    const max = data.top_scorers[0]?.goals || 1
                    return (
                      <div key={i} style={{ animation: `fadeUp 0.35s ease ${i * 0.06}s both` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <span style={{ fontSize: 13, fontWeight: 500, color: '#e2e8f0' }}>{s.name}</span>
                          <span style={{ fontSize: 13, fontWeight: 700, color: ACCENT }}>{s.goals}</span>
                        </div>
                        <div style={{ height: 5, background: '#0a1120', borderRadius: 3 }}>
                          <div style={{
                            height: '100%', width: `${(s.goals / max) * 100}%`,
                            background: i === 0 ? ACCENT : '#1a3a5c', borderRadius: 3,
                            transition: 'width 0.8s ease',
                          }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Punkte-Entwicklung */}
          {data.seasons.length > 1 && (
            <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 14, padding: 24 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#3d5278', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 20 }}>
                Entwicklung über Saisons
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={data.seasons}>
                  <XAxis dataKey="season" tick={{ fill: '#5a7299', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#5a7299', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ background: '#0d1b35', border: `1px solid ${BORDER}`, borderRadius: 8, fontSize: 12 }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, color: '#5a7299' }} />
                  <Line type="monotone" dataKey="points" stroke={ACCENT} strokeWidth={2} dot={{ fill: ACCENT, r: 4 }} name="Punkte" />
                  <Line type="monotone" dataKey="goals_for" stroke="#22c55e" strokeWidth={2} dot={{ fill: '#22c55e', r: 4 }} name="Tore" />
                  <Line type="monotone" dataKey="goals_against" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444', r: 4 }} name="Gegentore" strokeDasharray="4 2" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {!selectedTeam && !loading && (
        <div style={{ padding: 60, textAlign: 'center', color: '#3d5278', background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 14 }}>
          Suche nach einem Verein um die Analyse zu starten
        </div>
      )}
    </div>
  )
}