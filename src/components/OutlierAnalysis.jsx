import { useEffect, useState } from 'react'
import { getLeagues, getOutliers } from '../api'
import { TrendingUp, TrendingDown, Target, Shield, Trophy, Zap } from 'lucide-react'

const ACCENT = '#38bdf8'
const CARD_BG = '#0f1629'
const BORDER = '#1e2840'

const CATEGORY_META = {
  offense: { icon: Target, color: '#22c55e', label: 'Offensive' },
  defense: { icon: Shield, color: '#ef4444', label: 'Defensive' },
  win_rate: { icon: Trophy, color: '#f59e0b', label: 'Siegquote' },
  efficiency: { icon: Zap, color: '#38bdf8', label: 'Effizienz' },
}

export default function OutlierAnalysis() {
  const [leagues, setLeagues] = useState([])
  const [selectedLeague, setSelectedLeague] = useState(null)
  const [data, setData] = useState(null)
  const [activeCategories, setActiveCategories] = useState(['offense', 'defense', 'win_rate', 'efficiency'])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    getLeagues().then(r => {
      setLeagues(r.data)
      setSelectedLeague(r.data[0])
    })
  }, [])

  useEffect(() => {
    if (!selectedLeague) return
    setLoading(true)
    setData(null)
    getOutliers(selectedLeague.id).then(r => {
      setData(r.data)
      setLoading(false)
    })
  }, [selectedLeague])

  const toggleCategory = (cat) => {
    setActiveCategories(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    )
  }

  return (
    <div>
      {/* Liga-Auswahl */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: 12, color: '#3d5278', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
          Liga
        </span>
        <select
          value={selectedLeague?.id || ''}
          onChange={(e) => setSelectedLeague(leagues.find(l => l.id === parseInt(e.target.value)))}
          style={{
            background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 8,
            color: '#fff', padding: '8px 14px', fontSize: 13, cursor: 'pointer',
            outline: 'none',
          }}
        >
          {leagues.map(l => (
            <option key={l.id} value={l.id}>
              {l.name} {l.season}/{parseInt(l.season) + 1}
            </option>
          ))}
        </select>
      </div>

      {/* Kategorie-Filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {Object.entries(CATEGORY_META).map(([key, meta]) => {
          const Icon = meta.icon
          const active = activeCategories.includes(key)
          return (
            <button
              key={key}
              onClick={() => toggleCategory(key)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '8px 16px', borderRadius: 8,
                background: active ? `${meta.color}15` : 'transparent',
                border: `1px solid ${active ? meta.color : BORDER}`,
                color: active ? meta.color : '#5a7299',
                cursor: 'pointer', fontSize: 13, fontWeight: active ? 600 : 400,
                transition: 'all 0.15s',
              }}
            >
              <Icon size={14} />
              {meta.label}
            </button>
          )
        })}
      </div>

      {loading && (
        <div style={{ padding: 60, textAlign: 'center', color: '#3d5278' }}>
          Analysiere Daten...
        </div>
      )}

      {data && !loading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
          {Object.entries(data.categories)
            .filter(([key]) => activeCategories.includes(key))
            .map(([key, cat]) => {
              const meta = CATEGORY_META[key]
              const Icon = meta.icon
              return (
                <div
                  key={key}
                  style={{
                    background: CARD_BG, border: `1px solid ${BORDER}`,
                    borderRadius: 14, overflow: 'hidden',
                    animation: 'fadeUp 0.4s ease both',
                  }}
                >
                  <div style={{
                    padding: '16px 20px', borderBottom: `1px solid ${BORDER}`,
                    display: 'flex', alignItems: 'center', gap: 10,
                  }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: 8,
                      background: `${meta.color}15`, display: 'flex',
                      alignItems: 'center', justifyContent: 'center',
                    }}>
                      <Icon size={16} color={meta.color} />
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>{cat.label}</div>
                      <div style={{ fontSize: 11, color: '#3d5278' }}>
                        {cat.outliers.length} Ausreißer · Ø {data.categories[key].outliers[0]?.mean ?? '–'}
                      </div>
                    </div>
                  </div>

                  <div style={{ padding: '12px 16px' }}>
                    {cat.outliers.length === 0 ? (
                      <div style={{ padding: '24px', textAlign: 'center', color: '#3d5278', fontSize: 13 }}>
                        Keine signifikanten Ausreißer
                      </div>
                    ) : (
                      cat.outliers.map((o, i) => {
                        const isHigh = o.direction === 'high'
                        const barColor = isHigh ? meta.color : '#5a7299'
                        const maxZ = Math.max(...cat.outliers.map(x => Math.abs(x.z_score)))
                        const widthPct = (Math.abs(o.z_score) / maxZ) * 100
                        return (
                          <div
                            key={i}
                            style={{
                              marginBottom: 10,
                              animation: `fadeUp 0.35s ease ${i * 0.06}s both`,
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {isHigh
                                  ? <TrendingUp size={13} color={meta.color} />
                                  : <TrendingDown size={13} color="#5a7299" />}
                                <span style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>{o.team}</span>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <span style={{ fontSize: 13, fontWeight: 700, color: barColor }}>{o.value}</span>
                                <span style={{
                                  fontSize: 10, fontWeight: 600, color: '#3d5278',
                                  background: '#0a1120', padding: '2px 6px', borderRadius: 4,
                                }}>
                                  {o.z_score > 0 ? '+' : ''}{o.z_score}σ
                                </span>
                              </div>
                            </div>
                            <div style={{ height: 5, background: '#0a1120', borderRadius: 3, overflow: 'hidden' }}>
                              <div style={{
                                height: '100%', width: `${widthPct}%`,
                                background: barColor, borderRadius: 3,
                                transition: 'width 0.8s ease',
                              }} />
                            </div>
                          </div>
                        )
                      })
                    )}
                  </div>
                </div>
              )
            })}
        </div>
      )}

      {data && !loading && activeCategories.length === 0 && (
        <div style={{ padding: 60, textAlign: 'center', color: '#3d5278' }}>
          Wähle mindestens eine Kategorie aus
        </div>
      )}
    </div>
  )
}