import { useEffect, useState } from 'react'
import { getLeagues, getStandings, getMatches, getTopScorers } from '../api'
import Sidebar from '../components/Sidebar'
import StatCard from '../components/StatCard'
import StandingsTable from '../components/StandingsTable'
import MatchList from '../components/MatchList'
import TopScorers from '../components/TopScorers'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis } from 'recharts'
import Analysis from './Analysis'

const ACCENT = '#38bdf8'

export default function Dashboard() {
  const [leagues, setLeagues] = useState([])
  const [selected, setSelected] = useState(null)
  const [standings, setStandings] = useState([])
  const [matches, setMatches] = useState([])
  const [scorers, setScorers] = useState([])
  const [tab, setTab] = useState('overview')
  const [animated, setAnimated] = useState(false)
  const [view, setView] = useState('dashboard')

  useEffect(() => {
    getLeagues().then((r) => {
      setLeagues(r.data)
      setSelected(r.data[0])
    })
  }, [])

  useEffect(() => {
    if (!selected) return
    setAnimated(false)
    setStandings([])
    setMatches([])
    setScorers([])
    setTimeout(() => setAnimated(true), 50)
    getStandings(selected.id).then(r => setStandings(r.data))
    getMatches(selected.id).then(r => setMatches(r.data))
    getTopScorers(selected.id).then(r => setScorers(r.data))
  }, [selected])

  const topTeam = standings[0]
  const totalGoals = standings.reduce((s, r) => s + (r.goals_for || 0), 0)
  const avgGoals = standings.length ? (totalGoals / standings.length).toFixed(1) : 0

  const contentStyle = {
    flex: 1,
    overflowY: 'auto',
    height: '100vh',
    background: '#0b0f1a',
  }

  const headerStyle = {
    padding: '28px 32px 20px',
    borderBottom: '1px solid #1e2840',
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  }

  const cardStyle = {
    background: '#0f1629',
    border: '1px solid #1e2840',
    borderRadius: 14,
    overflow: 'hidden',
  }

  const cardHeaderStyle = {
    padding: '16px 20px',
    borderBottom: '1px solid #1e2840',
    fontSize: 11,
    fontWeight: 700,
    color: '#3d5278',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar
        leagues={leagues}
        selectedLeague={selected}
        onSelectLeague={(l) => { setSelected(l); setView('dashboard') }}
        view={view}
        onViewChange={setView}
      />

      {view === 'analysis' ? (
        <Analysis />
      ) : (
        <main style={contentStyle}>
        {/* Header */}
        <div style={headerStyle}>
          <div>
            <div style={{ fontSize: 11, color: '#3d5278', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 6 }}>
              {selected?.source === 'openligadb' ? 'Profiliga' : 'Amateurliga'}
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px', color: '#fff' }}>
              {selected?.name}
            </h1>
            <p style={{ fontSize: 13, color: '#3d5278', marginTop: 2 }}>
              Saison {selected?.season}/{parseInt(selected?.season) + 1} · {standings.length} Teams
            </p>
          </div>
          <div style={{ display: 'flex', gap: 4, background: '#080c17', border: '1px solid #1e2840', borderRadius: 10, padding: 4 }}>
            {[
              { key: 'overview', label: 'Übersicht' },
              { key: 'standings', label: 'Tabelle' },
              { key: 'matches', label: 'Spiele' },
              { key: 'scorers', label: 'Torschützen' },
            ].map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                style={{
                  padding: '7px 18px',
                  borderRadius: 7,
                  border: 'none',
                  cursor: 'pointer',
                  background: tab === t.key ? ACCENT : 'transparent',
                  color: tab === t.key ? '#0b0f1a' : '#5a7299',
                  fontSize: 13,
                  fontWeight: tab === t.key ? 700 : 400,
                  transition: 'all 0.15s ease',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: '24px 32px' }}>

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Stat Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                <StatCard label="Tabellenführer" value={topTeam?.team || '–'} sub={`${topTeam?.points || 0} Punkte`} delay={0} />
                <StatCard label="Gesamttore" value={totalGoals} sub="Tore diese Saison" delay={0.05} />
                <StatCard label="Ø Tore/Team" value={avgGoals} sub="Durchschnitt" delay={0.1} />
                <StatCard label="Top Torschütze" value={scorers[0]?.scorer || '–'} sub={`${scorers[0]?.goals || 0} Tore`} delay={0.15} />
              </div>
              {/* Table + Scorers */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 16 }}>
                <div style={cardStyle}>
                  <div style={cardHeaderStyle}>Tabelle</div>
                  <StandingsTable standings={standings.slice(0, 8)} animated={animated} totalTeams={standings.length} />
                </div>
                <div style={cardStyle}>
                  <div style={cardHeaderStyle}>Top Torschützen</div>
                  <div style={{ padding: '16px 20px' }}>
                    <TopScorers scorers={scorers.slice(0, 8)} />
                  </div>
                </div>
              </div>

              {/* Recent Matches */}
              <div style={cardStyle}>
                <div style={cardHeaderStyle}>Letzte Spiele</div>
                <div style={{ padding: '12px 16px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                    {matches.slice(0, 10).map((m, i) => (
                      <div
                        key={m.id}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 64px 1fr',
                          alignItems: 'center',
                          padding: '10px 14px',
                          background: '#080c17',
                          borderRadius: 8,
                          border: '1px solid #1e2840',
                          animation: `fadeUp 0.3s ease ${i * 0.03}s both`,
                        }}
                      >
                        <span style={{ textAlign: 'right', fontSize: 12, fontWeight: 500, color: '#c8d6e5', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.home_team}</span>
                        <span style={{ textAlign: 'center', fontWeight: 800, fontSize: 14, color: ACCENT, letterSpacing: '1px' }}>
                          {m.home_goals ?? '–'}:{m.away_goals ?? '–'}
                        </span>
                        <span style={{ textAlign: 'left', fontSize: 12, fontWeight: 500, color: '#c8d6e5', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.away_team}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STANDINGS */}
          {tab === 'standings' && (
            <div style={cardStyle}>
              <div style={cardHeaderStyle}>Ligatabelle · {selected?.name}</div>
              <StandingsTable standings={standings} animated={animated} totalTeams={standings.length} />
            </div>
          )}

          {/* MATCHES */}
          {tab === 'matches' && (
            <div style={cardStyle}>
              <div style={cardHeaderStyle}>Spiele · {selected?.name}</div>
              <div style={{ padding: '16px' }}>
                <MatchList matches={matches} />
              </div>
            </div>
          )}

          {/* SCORERS */}
          {tab === 'scorers' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={cardStyle}>
                <div style={cardHeaderStyle}>Torschützenliste</div>
                <div style={{ padding: '20px 24px' }}>
                  <TopScorers scorers={scorers} />
                </div>
              </div>
              <div style={cardStyle}>
                <div style={cardHeaderStyle}>Top 10 Chart</div>
                <div style={{ padding: '20px 24px' }}>
                  <ResponsiveContainer width="100%" height={360}>
                    <BarChart data={scorers.slice(0, 10)} layout="vertical">
                      <XAxis type="number" hide />
                      <YAxis type="category" dataKey="scorer" tick={{ fill: '#5a7299', fontSize: 11 }} width={110} />
                      <Tooltip
                        contentStyle={{ background: '#0f1629', border: '1px solid #1e2840', borderRadius: 8, fontSize: 12 }}
                        labelStyle={{ color: '#fff' }}
                        itemStyle={{ color: ACCENT }}
                        formatter={v => [`${v} Tore`]}
                      />
                      <Bar dataKey="goals" radius={[0, 5, 5, 0]}>
                        {scorers.slice(0, 10).map((_, i) => (
                          <Cell key={i} fill={i === 0 ? ACCENT : '#1a3a5c'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      )}
    </div>
  )
}