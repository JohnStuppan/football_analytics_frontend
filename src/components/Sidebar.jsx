import { useState } from 'react'
import { LayoutDashboard, LineChart, RefreshCw, ChevronDown, ChevronRight } from 'lucide-react'

const S = {
  sidebar: {
    width: 260, minHeight: '100vh', background: '#080c17',
    borderRight: '1px solid #1e2840', display: 'flex',
    flexDirection: 'column', flexShrink: 0,
  },
  logo: {
    padding: '20px 20px 16px', borderBottom: '1px solid #1e2840',
    display: 'flex', alignItems: 'center', gap: 10,
  },
  logoText: { fontSize: 16, fontWeight: 800, letterSpacing: '-0.5px', color: '#fff' },
  section: { padding: '20px 12px 8px' },
  sectionLabel: {
    fontSize: 10, fontWeight: 700, color: '#3d5278',
    textTransform: 'uppercase', letterSpacing: '1.2px',
    padding: '0 8px', marginBottom: 6,
  },
  navItem: (active) => ({
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '9px 12px', borderRadius: 8, cursor: 'pointer',
    fontSize: 13, fontWeight: active ? 600 : 400,
    color: active ? '#fff' : '#5a7299',
    background: active ? '#1a2744' : 'transparent',
    border: 'none', width: '100%', textAlign: 'left',
    transition: 'all 0.15s ease', marginBottom: 2,
  }),
  groupHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '6px 8px', fontSize: 11, color: '#3d5278',
    cursor: 'pointer', borderRadius: 6, fontWeight: 700,
    textTransform: 'uppercase', letterSpacing: '0.8px',
  },
  leagueHeader: (open) => ({
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '8px 10px', fontSize: 12.5, cursor: 'pointer',
    borderRadius: 7, fontWeight: 500,
    color: open ? '#c8d6e5' : '#7891b5',
    background: 'transparent', border: 'none', width: '100%',
    textAlign: 'left', transition: 'all 0.15s',
  }),
  seasonItem: (active) => ({
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '6px 10px 6px 24px', borderRadius: 6, cursor: 'pointer',
    fontSize: 12, fontWeight: active ? 600 : 400,
    color: active ? '#38bdf8' : '#5a7299',
    background: active ? 'rgba(56,189,248,0.08)' : 'transparent',
    border: 'none', width: '100%', textAlign: 'left',
    transition: 'all 0.15s', marginBottom: 1,
  }),
  syncStatus: {
    padding: '16px 20px', borderTop: '1px solid #1e2840',
    marginTop: 'auto', display: 'flex', alignItems: 'center',
    gap: 8, fontSize: 11, color: '#3d5278',
  },
}

function seasonLabel(season) {
  return `${season}/${(parseInt(season) + 1).toString().slice(2)}`
}

export default function Sidebar({ leagues, selectedLeague, onSelectLeague, view, onViewChange }) {
  const [expandedGroups, setExpandedGroups] = useState({
    'Profiligen': true,
    'Regional & Oberliga': false,
  })
  const [expandedLeagues, setExpandedLeagues] = useState({})

  const structure = {}
  for (const l of leagues) {
    const group = l.source === 'openligadb' ? 'Profiligen' : 'Regional & Oberliga'
    if (!structure[group]) structure[group] = {}
    if (!structure[group][l.name]) structure[group][l.name] = []
    structure[group][l.name].push(l)
  }
  for (const group of Object.values(structure)) {
    for (const seasons of Object.values(group)) {
      seasons.sort((a, b) => parseInt(b.season) - parseInt(a.season))
    }
  }

  const toggleGroup = (g) => setExpandedGroups(p => ({ ...p, [g]: !p[g] }))
  const toggleLeague = (name) => setExpandedLeagues(p => ({ ...p, [name]: !p[name] }))

  return (
    <aside style={S.sidebar}>
      <div style={S.logo}>
        <span style={{ fontSize: 20 }}>⚽</span>
        <span style={S.logoText}>Football<span style={{ color: '#38bdf8' }}>Analytics</span></span>
      </div>

      {/* Navigation */}
      <div style={S.section}>
        <div style={S.sectionLabel}>Navigation</div>
        <button style={S.navItem(view === 'dashboard')} onClick={() => onViewChange('dashboard')}>
          <LayoutDashboard size={15} />
          Dashboard
        </button>
        <button style={S.navItem(view === 'analysis')} onClick={() => onViewChange('analysis')}>
          <LineChart size={15} />
          Analyse
        </button>
      </div>

      {/* Ligen nur im Dashboard-Modus */}
      {view === 'dashboard' && (
        <div style={{ ...S.section, flex: 1, overflowY: 'auto', paddingTop: 8 }}>
          <div style={S.sectionLabel}>Ligen</div>
          {Object.entries(structure).map(([group, leaguesByName]) => (
            <div key={group} style={{ marginBottom: 4 }}>
              <div style={S.groupHeader} onClick={() => toggleGroup(group)}>
                <span>{group}</span>
                {expandedGroups[group] ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              </div>

              {expandedGroups[group] && Object.entries(leaguesByName).map(([leagueName, seasons]) => {
                const isOpen = expandedLeagues[leagueName]
                const hasSelected = seasons.some(s => s.id === selectedLeague?.id)
                return (
                  <div key={leagueName} style={{ marginBottom: 2 }}>
                    <button
                      style={{ ...S.leagueHeader(isOpen || hasSelected) }}
                      onClick={() => toggleLeague(leagueName)}
                    >
                      <span>{leagueName}</span>
                      {isOpen ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
                    </button>

                    {isOpen && seasons.map((l) => (
                      <button
                        key={l.id}
                        style={S.seasonItem(selectedLeague?.id === l.id)}
                        onClick={() => onSelectLeague(l)}
                      >
                        <span style={{
                          width: 5, height: 5, borderRadius: '50%',
                          background: selectedLeague?.id === l.id ? '#38bdf8' : '#2a3f5f',
                          flexShrink: 0,
                        }} />
                        Saison {seasonLabel(l.season)}
                      </button>
                    ))}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      )}

      {/* Platzhalter im Analyse-Modus */}
      {view === 'analysis' && (
        <div style={{ ...S.section, flex: 1, paddingTop: 8 }}>
          <div style={S.sectionLabel}>Analyse-Tools</div>
          <p style={{ fontSize: 12, color: '#3d5278', padding: '8px', lineHeight: 1.5 }}>
            Bald verfügbar
          </p>
        </div>
      )}

      <div style={S.syncStatus}>
        <RefreshCw size={12} />
        <span>Zuletzt sync: heute</span>
      </div>
    </aside>
  )
}