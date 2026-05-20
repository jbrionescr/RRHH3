import { useState } from 'react';
import api from '../api';
import { Bot, RefreshCw } from 'lucide-react';

export default function AISummaryReport() {
  const [report, setReport] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generateReport = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/ai-analysis');
      setReport(res.data.analysis);
    } catch (err) {
      setError('Error al generar el análisis con IA. Revisa tu API Key de OpenAI.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Bot color="var(--primary-color)" />
          Análisis de Comentarios por IA
        </h2>
        <button className="btn btn-primary" onClick={generateReport} disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <RefreshCw size={18} className={loading ? 'spin' : ''} />
          {loading ? 'Generando...' : 'Generar Análisis'}
        </button>
      </div>

      {error && <div style={{ color: 'var(--detractor-color)', marginBottom: '1rem' }}>{error}</div>}

      {report ? (
        <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', color: 'var(--text-main)', background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '8px' }}>
          {report}
        </div>
      ) : (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem 0' }}>
          Haz clic en "Generar Análisis" para procesar las respuestas abiertas utilizando Inteligencia Artificial.
        </div>
      )}
    </div>
  );
}
