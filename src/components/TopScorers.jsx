import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

export default function TopScorers({ scorers }) {
  if (!scorers.length) return (
    <div style={{ padding: 40, textAlign: 'center', color: '#3d5278', fontSize: 14 }}>
      Keine Torschützen-Daten verfügbar
    </div>
  )

  const max = scorers[0]?.goals || 1

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {scorers.slice(0, 15).map((s, i) => (
        <div key={i} style={{
          display: 'flex', alignItems: 'center', gap: 14,
          animation: `fadeUp 0.35s ease ${i * 0.04}s both`,
        }}>
          <span style={{
            width: 22, fontSize: 12, fontWeight: 700,
            color: i === 0 ? '#38bdf8' : '#3d5278',
          }}>{i + 1}.</span>
          <span style={{ flex: 1, fontSize: 13, fontWeight: 500, color: '#c8d6e5' }}>{s.scorer}</span>
          <div style={{ width: 140, height: 6, background: '#1e2840', borderRadius: 3, overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${(s.goals / max) * 100}%`,
              background: i === 0 ? '#38bdf8' : '#2a4a6b',
              borderRadius: 3,
              transition: 'width 1s ease',
            }} />
          </div>
          <span style={{ width: 26, textAlign: 'right', fontWeight: 800, fontSize: 14, color: '#38bdf8' }}>
            {s.goals}
          </span>
        </div>
      ))}
    </div>
  )
}