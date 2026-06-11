import { useState } from 'react'
import { AlertTriangle, Home, Scale, GitCompare, TrendingUp, Activity, Users, Search } from 'lucide-react'
import OutlierAnalysis from '../components/OutlierAnalysis'
import TeamAnalysis from '../components/TeamAnalysis'
import PlayerRankings from '../components/PlayerRankings'
import PlayerSearch from '../components/PlayerSearch'

const ACCENT = '#38bdf8'
const CARD_BG = '#0f1629'
const BORDER = '#1e2840'

const TOOLS = [
  { key: 'outliers', label: 'Ausreißer', icon: AlertTriangle, color: '#f59e0b', available: true },
  { key: 'team', label: 'Vereinsanalyse', icon: Users, color: '#38bdf8', available: true },
  { key: 'players', label: 'Spieler-Rankings', icon: Users, color: '#22c55e', available: true },
  { key: 'player_search', label: 'Spieler-Analyse', icon: Search, color: '#38bdf8', available: true },
]

export default function Analysis() {
  const [activeTool, setActiveTool] = useState(null)

  const activeToolMeta = TOOLS.find(t => t.key === activeTool)

  return (
    <main style={{ flex: 1, overflowY: 'auto', height: '100vh', background: '#0b0f1a' }}>
      <div style={{ padding: '28px 32px 20px', borderBottom: `1px solid ${BORDER}` }}>
        <div style={{ fontSize: 11, color: '#3d5278', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 6 }}>
          Analyse
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px', color: '#fff' }}>
          {activeToolMeta ? activeToolMeta.label : 'Analyse-Werkzeuge'}
        </h1>
        <p style={{ fontSize: 13, color: '#3d5278', marginTop: 2 }}>
          {activeTool === 'outliers' && 'Statistische Auffälligkeiten in Ligen erkennen'}
          {activeTool === 'team' && 'Vereinsentwicklung über mehrere Saisons'}
          {!activeTool && 'Wähle ein Werkzeug für tiefere Einblicke'}
        </p>
      </div>

      <div style={{ padding: '24px 32px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
          gap: 14,
          marginBottom: 32,
        }}>
          {TOOLS.map((tool, i) => {
            const Icon = tool.icon
            const active = activeTool === tool.key
            return (
              <button
                key={tool.key}
                onClick={() => tool.available && setActiveTool(active ? null : tool.key)}
                disabled={!tool.available}
                style={{
                  aspectRatio: '1',
                  background: active ? `${tool.color}12` : CARD_BG,
                  border: `1px solid ${active ? tool.color : BORDER}`,
                  borderRadius: 14,
                  display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', gap: 12,
                  cursor: tool.available ? 'pointer' : 'not-allowed',
                  opacity: tool.available ? 1 : 0.4,
                  transition: 'all 0.2s ease',
                  animation: `fadeUp 0.35s ease ${i * 0.05}s both`,
                }}
                onMouseEnter={e => { if (tool.available && !active) e.currentTarget.style.borderColor = tool.color }}
                onMouseLeave={e => { if (tool.available && !active) e.currentTarget.style.borderColor = BORDER }}
              >
                <div style={{
                  width: 48, height: 48, borderRadius: 12,
                  background: `${tool.color}15`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Icon size={24} color={tool.color} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 600, color: active ? '#fff' : '#94a3b8', textAlign: 'center' }}>
                  {tool.label}
                </span>
                {!tool.available && (
                  <span style={{ fontSize: 9, color: '#3d5278', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Bald
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {activeTool === 'outliers' && <OutlierAnalysis />}
        {activeTool === 'team' && <TeamAnalysis />}
        {activeTool === 'players' && <PlayerRankings />}
        {activeTool === 'player_search' && <PlayerSearch />}
        
        {!activeTool && (
          <div style={{ padding: '60px', textAlign: 'center', color: '#3d5278', background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 14 }}>
            Wähle oben ein Analyse-Werkzeug aus, um zu starten.
          </div>
        )}
      </div>
    </main>
  )
}