import { useState, useEffect } from 'react';
import api from '../api';
import { Trash2 } from 'lucide-react';

export default function CRUDManager() {
  const [areas, setAreas] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [newArea, setNewArea] = useState('');
  const [newCompany, setNewCompany] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [aRes, cRes] = await Promise.all([api.get('/areas'), api.get('/companies')]);
      setAreas(aRes.data);
      setCompanies(cRes.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddArea = async (e) => {
    e.preventDefault();
    if (!newArea.trim()) return;
    try {
      await api.post('/areas', { name: newArea });
      setNewArea('');
      fetchData();
    } catch (err) { console.error(err); }
  };

  const handleAddCompany = async (e) => {
    e.preventDefault();
    if (!newCompany.trim()) return;
    try {
      await api.post('/companies', { name: newCompany });
      setNewCompany('');
      fetchData();
    } catch (err) { console.error(err); }
  };

  const handleDeleteArea = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar esta área?')) return;
    try {
      await api.delete(`/areas/${id}`);
      fetchData();
    } catch (err) { console.error(err); }
  };

  const handleDeleteCompany = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar esta empresa?')) return;
    try {
      await api.delete(`/companies/${id}`);
      fetchData();
    } catch (err) { console.error(err); }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
      
      {/* Areas CRUD */}
      <div className="glass-card">
        <h2>Gestión de Áreas</h2>
        <form onSubmit={handleAddArea} style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
          <input 
            type="text" 
            className="input-field" 
            placeholder="Nueva área..." 
            value={newArea}
            onChange={(e) => setNewArea(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">Agregar</button>
        </form>
        
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {areas.map(a => (
            <li key={a.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', borderBottom: '1px solid var(--card-border)' }}>
              <span>{a.name}</span>
              <button onClick={() => handleDeleteArea(a.id)} style={{ background: 'transparent', border: 'none', color: 'var(--detractor-color)', cursor: 'pointer' }}>
                <Trash2 size={18} />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Companies CRUD */}
      <div className="glass-card">
        <h2>Gestión de Empresas</h2>
        <form onSubmit={handleAddCompany} style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
          <input 
            type="text" 
            className="input-field" 
            placeholder="Nueva empresa..." 
            value={newCompany}
            onChange={(e) => setNewCompany(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">Agregar</button>
        </form>
        
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {companies.map(c => (
            <li key={c.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', borderBottom: '1px solid var(--card-border)' }}>
              <span>{c.name}</span>
              <button onClick={() => handleDeleteCompany(c.id)} style={{ background: 'transparent', border: 'none', color: 'var(--detractor-color)', cursor: 'pointer' }}>
                <Trash2 size={18} />
              </button>
            </li>
          ))}
        </ul>
      </div>

    </div>
  );
}
