import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import AISummaryReport from '../components/AISummaryReport';
import CRUDManager from '../components/CRUDManager';
import DynamicQuestionCharts from '../components/DynamicQuestionCharts';
import ENPSScoreCard from '../components/ENPSScoreCard';
import RadarChartScores from '../components/RadarChartScores';
import SurveyChatbot from '../components/SurveyChatbot';
import { BarChart3, Bot, Download, LogOut, Settings, Sparkles } from 'lucide-react';

export default function Dashboard() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('metrics');
  const navigate = useNavigate();

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const res = await api.get('/metrics');
      setMetrics(res.data);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        localStorage.removeItem('rrhh_token');
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('rrhh_token');
    navigate('/login');
  };

  const handleExport = () => {
    alert('La exportación completa queda lista para conectar cuando existan respuestas por pregunta.');
  };

  if (loading) {
    return <div style={{ textAlign: 'center', marginTop: '20vh' }}>Cargando dashboard...</div>;
  }

  return (
    <div>
      <div className="dashboard-header">
        <h1>Dashboard Ejecutivo de Clima</h1>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={handleExport}>
            <Download size={18} />
            Exportar Excel
          </button>
          <button className="btn danger-btn" onClick={handleLogout}>
            <LogOut size={18} />
            Cerrar Sesión
          </button>
        </div>
      </div>

      <div className="tab-bar">
        <button
          className={`btn ${activeTab === 'metrics' ? 'btn-primary' : ''}`}
          style={{ background: activeTab !== 'metrics' ? 'var(--card-bg)' : '' }}
          onClick={() => setActiveTab('metrics')}
        >
          <BarChart3 size={18} />
          Métricas
        </button>
        <button
          className={`btn ${activeTab === 'questions' ? 'btn-primary' : ''}`}
          style={{ background: activeTab !== 'questions' ? 'var(--card-bg)' : '' }}
          onClick={() => setActiveTab('questions')}
        >
          <Sparkles size={18} />
          Gráficos dinámicos
        </button>
        <button
          className={`btn ${activeTab === 'chat' ? 'btn-primary' : ''}`}
          style={{ background: activeTab !== 'chat' ? 'var(--card-bg)' : '' }}
          onClick={() => setActiveTab('chat')}
        >
          <Bot size={18} />
          Agente
        </button>
        <button
          className={`btn ${activeTab === 'ai' ? 'btn-primary' : ''}`}
          style={{ background: activeTab !== 'ai' ? 'var(--card-bg)' : '' }}
          onClick={() => setActiveTab('ai')}
        >
          <Bot size={18} />
          Análisis IA
        </button>
        <button
          className={`btn ${activeTab === 'crud' ? 'btn-primary' : ''}`}
          style={{ background: activeTab !== 'crud' ? 'var(--card-bg)' : '' }}
          onClick={() => setActiveTab('crud')}
        >
          <Settings size={18} />
          Gestión
        </button>
      </div>

      {activeTab === 'metrics' && metrics && (
        <div className="metrics-grid">
          <ENPSScoreCard metrics={metrics} />
          <RadarChartScores dimensions={metrics.dimensions} />
        </div>
      )}

      {activeTab === 'questions' && <DynamicQuestionCharts />}

      {activeTab === 'chat' && <SurveyChatbot />}

      {activeTab === 'ai' && <AISummaryReport />}

      {activeTab === 'crud' && <CRUDManager />}
    </div>
  );
}
