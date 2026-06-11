export default function StandingsTable({ standings, animated, totalTeams }) {
  const total = totalTeams || standings.length
  const isPromotion = (i) => i < 2
  const isRelegation = (i) => i >= total - 3
  
  if (!standings.length) return (
    <div style={{ padding: 40, textAlign: 'center', color: '#3d5278', fontSize: 14 }}>
      Keine Daten verfügbar
    </div>
  )

  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
      <thead>
        <tr style={{ borderBottom: '1px solid #1e2840' }}>
          {['#', 'Verein', 'Sp', 'S', 'U', 'N', 'Tore', 'Diff', 'Pkt'].map((h, i) => (
            <th key={i} style={{
              padding: '12px 16px',
              color: '#3d5278',
              fontWeight: 600,
              fontSize: 11,
              textAlign: i < 2 ? 'left' : 'center',
              textTransform: 'uppercase',
              letterSpacing: '0.8px',
            }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {standings.map((row, i) => {
          const isPromotion = i < 2
          const isRelegation = i >= standings.length - 3
          return (
            <tr
              key={i}
              style={{
                borderBottom: '1px solid #111827',
                borderLeft: `3px solid ${i < 2 ? '#22c55e' : (i >= total - 3) ? '#ef4444' : 'transparent'}`,
                animation: animated ? `slideInLeft 0.35s ease ${i * 0.035}s both` : 'none',
                transition: 'background 0.12s ease',
                cursor: 'default',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#111c30'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <td style={{ padding: '12px 16px', color: '#3d5278', fontWeight: 700, width: 36 }}>{i + 1}</td>
              <td style={{ padding: '12px 16px', fontWeight: 600, color: '#e2e8f0' }}>{row.team}</td>
              <td style={{ padding: '12px 16px', textAlign: 'center', color: '#5a7299' }}>{row.played}</td>
              <td style={{ padding: '12px 16px', textAlign: 'center', color: '#22c55e', fontWeight: 600 }}>{row.won}</td>
              <td style={{ padding: '12px 16px', textAlign: 'center', color: '#5a7299' }}>{row.drawn}</td>
              <td style={{ padding: '12px 16px', textAlign: 'center', color: '#ef4444', fontWeight: 600 }}>{row.lost}</td>
              <td style={{ padding: '12px 16px', textAlign: 'center', color: '#5a7299' }}>{row.goals_for}:{row.goals_against}</td>
              <td style={{ padding: '12px 16px', textAlign: 'center', color: (row.goals_for - row.goals_against) >= 0 ? '#22c55e' : '#ef4444' }}>
                {row.goals_for - row.goals_against > 0 ? '+' : ''}{row.goals_for - row.goals_against}
              </td>
              <td style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 800, color: '#38bdf8', fontSize: 14 }}>{row.points}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}