export default function MatchList({ matches }) {
  if (!matches.length) return (
    <div style={{ padding: 40, textAlign: 'center', color: '#3d5278', fontSize: 14 }}>
      Keine Spiele verfügbar
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '4px 0' }}>
      {matches.map((m, i) => (
        <div
          key={m.id}
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 80px 1fr',
            alignItems: 'center',
            padding: '12px 20px',
            background: '#080c17',
            borderRadius: 10,
            border: '1px solid #1e2840',
            animation: `fadeUp 0.3s ease ${i * 0.025}s both`,
            transition: 'border-color 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor = '#2a3f5f'}
          onMouseLeave={e => e.currentTarget.style.borderColor = '#1e2840'}
        >
          <span style={{ textAlign: 'right', fontWeight: 500, fontSize: 13, color: '#c8d6e5' }}>{m.home_team}</span>
          <span style={{ textAlign: 'center', fontWeight: 800, fontSize: 16, color: '#38bdf8', letterSpacing: '2px' }}>
            {m.home_goals ?? '–'} : {m.away_goals ?? '–'}
          </span>
          <span style={{ textAlign: 'left', fontWeight: 500, fontSize: 13, color: '#c8d6e5' }}>{m.away_team}</span>
        </div>
      ))}
    </div>
  )
}