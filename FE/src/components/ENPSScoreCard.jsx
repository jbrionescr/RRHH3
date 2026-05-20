export default function ENPSScoreCard({ metrics }) {
  if (!metrics) return null;

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <h2>eNPS Global</h2>
      
      <div style={{ fontSize: '4rem', fontWeight: 'bold', color: metrics.enps > 0 ? 'var(--promotor-color)' : metrics.enps < 0 ? 'var(--detractor-color)' : 'var(--neutro-color)', marginBottom: '1rem' }}>
        {metrics.enps}
      </div>
      
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
        Respuestas totales: {metrics.total}
      </p>

      <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', textAlign: 'center' }}>
        <div>
          <div style={{ color: 'var(--promotor-color)', fontSize: '1.5rem', fontWeight: 'bold' }}>{metrics.promoters}</div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Promotores</div>
        </div>
        <div>
          <div style={{ color: 'var(--neutro-color)', fontSize: '1.5rem', fontWeight: 'bold' }}>{metrics.neutrals}</div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Neutros</div>
        </div>
        <div>
          <div style={{ color: 'var(--detractor-color)', fontSize: '1.5rem', fontWeight: 'bold' }}>{metrics.detractors}</div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Detractores</div>
        </div>
      </div>
    </div>
  );
}
