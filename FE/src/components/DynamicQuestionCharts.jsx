import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import api from '../api';

export default function DynamicQuestionCharts() {
  const [catalog, setCatalog] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [dimension, setDimension] = useState('Todas');
  const [source, setSource] = useState('PROPUESTA 2024');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [catalogRes, analyticsRes] = await Promise.all([
          api.get('/survey-catalog'),
          api.get('/question-analytics')
        ]);
        setCatalog(catalogRes.data);
        setAnalytics(analyticsRes.data);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredQuestions = useMemo(() => {
    if (!catalog) return [];
    return catalog.questions
      .filter(question => question.source === source)
      .filter(question => dimension === 'Todas' || question.dimension === dimension)
      .slice(0, 18);
  }, [catalog, dimension, source]);

  if (loading) {
    return <div className="glass-card">Cargando preguntas y gráficos...</div>;
  }

  if (!catalog || !analytics) {
    return <div className="glass-card">No se pudo cargar el catálogo de encuesta.</div>;
  }

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div className="glass-card">
        <div className="dashboard-toolbar">
          <div>
            <h2>Preguntas de la encuesta</h2>
            <p className="muted-text">
              Catálogo leído desde Encuesta Clima 2024 y conectado con los campos que hoy guarda la base.
            </p>
          </div>
          <div className="toolbar-controls">
            <select className="input-field compact-select" value={source} onChange={(event) => setSource(event.target.value)}>
              {catalog.sources.map(item => (
                <option key={item.name} value={item.name}>{item.name}</option>
              ))}
            </select>
            <select className="input-field compact-select" value={dimension} onChange={(event) => setDimension(event.target.value)}>
              <option value="Todas">Todas las dimensiones</option>
              {catalog.dimensions.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="source-grid">
          {catalog.sources.map(item => (
            <div className="metric-tile" key={item.name}>
              <span>{item.type}</span>
              <strong>{item.count || 'Referencia'}</strong>
              <small>{item.name}</small>
            </div>
          ))}
        </div>
      </div>

      <div className="chart-grid">
        {analytics.charts.map(chart => (
          <div className="glass-card chart-panel" key={chart.field}>
            <div className="chart-panel-header">
              <div>
                <h3>{chart.dimension}</h3>
                <p>{chart.question}</p>
              </div>
              <strong>{chart.average}{chart.type === 'scale10' ? '/10' : '/5'}</strong>
            </div>
            <div style={{ width: '100%', height: 240 }}>
              <ResponsiveContainer>
                <BarChart data={chart.chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="label" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid var(--card-border)' }} />
                  <Bar dataKey="value" name="Respuestas" fill="var(--primary-color)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-card">
        <h2>Comparativo por área</h2>
        <div style={{ width: '100%', height: 320 }}>
          <ResponsiveContainer>
            <BarChart data={analytics.byArea}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
              <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid var(--card-border)' }} />
              <Legend />
              <Bar dataKey="liderazgo" fill="#38bdf8" name="Liderazgo" radius={[6, 6, 0, 0]} />
              <Bar dataKey="comunicacion" fill="#f59e0b" name="Comunicación" radius={[6, 6, 0, 0]} />
              <Bar dataKey="crecimiento" fill="#10b981" name="Crecimiento" radius={[6, 6, 0, 0]} />
              <Bar dataKey="ambiente" fill="#f43f5e" name="Ambiente" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="question-list">
        {filteredQuestions.map(question => (
          <div className="question-row" key={question.id}>
            <strong>{question.number}</strong>
            <div>
              <p>{question.question}</p>
              <span>{question.dimension} {question.subdimension ? `• ${question.subdimension}` : ''}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
