import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import SurveyForm from './pages/SurveyForm';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';

// Simple Route Guard
function ProtectedRoute({ children }) {
  const token = localStorage.getItem('rrhh_token');
  return token ? children : <Navigate to="/login" replace />;
}

function App() {
  return (
    <Router>
      <div className="app-container">
        <Routes>
          <Route path="/" element={<Navigate to="/survey" />} />
          <Route path="/survey" element={<SurveyForm />} />
          <Route path="/login" element={<Login />} />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
