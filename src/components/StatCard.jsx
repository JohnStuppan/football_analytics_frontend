export default function StatCard({ label, value, sub, accent = '#38bdf8', delay = 0 }) {
  return (
    <div style={{
      background: '#0f1629',
      border: '1px solid #1e2840',
      borderRadius: 14,
      padding: '20px 24px',
      animation: `fadeUp 0.4s ease ${delay}s both`,
    }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: '#3d5278', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 10 }}>
        {label}
      </div>
      <div style={{ fontSize: 26, fontWeight: 800, color: '#fff', letterSpacing: '-0.5px', marginBottom: 4 }}>
        {value}
      </div>
      <div style={{ fontSize: 12, color: '#3d5278' }}>{sub}</div>
      <div style={{ marginTop: 16, height: 2, background: '#1e2840', borderRadius: 2 }}>
        <div style={{ height: '100%', width: '60%', background: accent, borderRadius: 2, opacity: 0.6 }} />
      </div>
    </div>
  )
}