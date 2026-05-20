import { useState, useEffect } from 'react';
import api from '../api';
import questions from '../questions.json';

const steps = [
  { id: 1, title: 'Datos Demográficos' },
  { id: 2, title: 'Filosofía y Estrategia', minQ: 1, maxQ: 13 },
  { id: 3, title: 'Rol de Trabajo y Satisfacción', minQ: 14, maxQ: 25 },
  { id: 4, title: 'Crecimiento y Recomendación', minQ: 26, maxQ: 35 },
  { id: 5, title: 'Compensación y Beneficios', minQ: 36, maxQ: 39 },
  { id: 6, title: 'Jefatura y Liderazgo', minQ: 40, maxQ: 52 },
  { id: 7, title: 'Comunicación y Formación', minQ: 53, maxQ: 59 },
  { id: 8, title: 'Recursos y Ambiente Físico', minQ: 60, maxQ: 63 },
  { id: 9, title: 'Colaboración y Ambiente Justo', minQ: 64, maxQ: 71 },
  { id: 10, title: 'Conciliación Vida-Trabajo', minQ: 72, maxQ: 76 },
  { id: 11, title: 'Cultura y Comentarios Finales', minQ: 77, maxQ: 83 }
];

export default function SurveyForm() {
  const [areas, setAreas] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [answers, setAnswers] = useState({});
  const [validationErrors, setValidationErrors] = useState({});

  const [formData, setFormData] = useState({
    area_id: '',
    company_id: '',
    tenure: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [areasRes, companiesRes] = await Promise.all([
          api.get('/areas'),
          api.get('/companies')
        ]);
        setAreas(areasRes.data);
        setCompanies(companiesRes.data);
      } catch (err) {
        console.error('Error fetching data:', err);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (validationErrors[name]) {
      setValidationErrors(prev => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleAnswerChange = (qId, value) => {
    setAnswers(prev => ({ ...prev, [qId]: value }));
    if (validationErrors[qId]) {
      setValidationErrors(prev => {
        const next = { ...prev };
        delete next[qId];
        return next;
      });
    }
  };

  const handleNext = () => {
    const errors = {};
    if (currentStep === 1) {
      if (!formData.area_id) errors.area_id = 'Por favor selecciona un área';
      if (!formData.company_id) errors.company_id = 'Por favor selecciona una empresa';
      if (!formData.tenure) errors.tenure = 'Por favor selecciona tu antigüedad';
    } else {
      const stepConfig = steps[currentStep - 1];
      const stepQuestions = questions.filter(
        q => q.number >= stepConfig.minQ && q.number <= stepConfig.maxQ
      );
      
      stepQuestions.forEach(q => {
        if (q.type === 'open3') {
          const val1 = answers[`${q.id}_1`]?.trim();
          const val2 = answers[`${q.id}_2`]?.trim();
          const val3 = answers[`${q.id}_3`]?.trim();
          if (!val1 || !val2 || !val3) {
            errors[q.id] = 'Por favor responde las 3 opciones';
          }
        } else if (q.type === 'open') {
          // Open comments optional
        } else {
          const val = answers[q.id];
          if (val === undefined || val === null || val === '') {
            errors[q.id] = 'Por favor selecciona una opción';
          }
        }
      });
    }

    setValidationErrors(errors);

    if (Object.keys(errors).length === 0) {
      setCurrentStep(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setTimeout(() => {
        const firstErrorKey = Object.keys(errors)[0];
        if (firstErrorKey) {
          const element = document.getElementById(
            ['area_id', 'company_id', 'tenure'].includes(firstErrorKey) 
              ? firstErrorKey 
              : `question-${firstErrorKey}`
          );
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      }, 50);
    }
  };

  const handlePrev = () => {
    setCurrentStep(prev => prev - 1);
    setValidationErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const errors = {};
    const stepConfig = steps[10]; // Step 11
    const stepQuestions = questions.filter(
      q => q.number >= stepConfig.minQ && q.number <= stepConfig.maxQ
    );
    
    stepQuestions.forEach(q => {
      if (q.type === 'open3') {
        const val1 = answers[`${q.id}_1`]?.trim();
        const val2 = answers[`${q.id}_2`]?.trim();
        const val3 = answers[`${q.id}_3`]?.trim();
        if (!val1 || !val2 || !val3) {
          errors[q.id] = 'Por favor responde las 3 opciones';
        }
      } else if (q.type === 'open') {
        // Open comments optional
      } else {
        const val = answers[q.id];
        if (val === undefined || val === null || val === '') {
          errors[q.id] = 'Por favor selecciona una opción';
        }
      }
    });

    setValidationErrors(errors);

    if (Object.keys(errors).length > 0) {
      setTimeout(() => {
        const firstErrorKey = Object.keys(errors)[0];
        if (firstErrorKey) {
          const element = document.getElementById(`question-${firstErrorKey}`);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      }, 50);
      return;
    }

    setLoading(true);
    setError('');

    const formattedAnswers = { ...answers };
    formattedAnswers.q79 = [answers.q79_1 || '', answers.q79_2 || '', answers.q79_3 || ''].filter(Boolean).join('; ');
    formattedAnswers.q80 = [answers.q80_1 || '', answers.q80_2 || '', answers.q80_3 || ''].filter(Boolean).join('; ');
    delete formattedAnswers.q79_1;
    delete formattedAnswers.q79_2;
    delete formattedAnswers.q79_3;
    delete formattedAnswers.q80_1;
    delete formattedAnswers.q80_2;
    delete formattedAnswers.q80_3;

    const mapLikertToScore = (value) => {
      if (!value) return 3;
      const val = value.toLowerCase().trim();
      if (val.includes('totalmente en desacuerdo') || val.includes('muy mal') || val.includes('muy bajo')) return 1;
      if (val.includes('en desacuerdo') || val.includes('mal') || val.includes('bajo') || val === 'no' || val.includes('nunca') || val.includes('nuca')) return 2;
      if (val.includes('indiferente') || val.includes('regular') || val.includes('a veces') || val.includes('algunas veces') || val.includes('pocas veces') || val.includes('no aplica')) return 3;
      if (val.includes('de acuerdo') || val.includes('bien') || val.includes('alto') || val === 'si' || val.includes('normalmente') || val.includes('casi siempre')) return 4;
      if (val.includes('totalmente de acuerdo') || val.includes('muy bien') || val.includes('muy alto') || val.includes('siempre')) return 5;
      return 3;
    };

    const payload = {
      area_id: formData.area_id,
      company_id: formData.company_id,
      tenure: formData.tenure,
      enps_score: parseInt(answers.q34) || 0,
      leadership_score: mapLikertToScore(answers.q40),
      communication_score: mapLikertToScore(answers.q53),
      growth_score: mapLikertToScore(answers.q26),
      benefits_score: mapLikertToScore(answers.q37),
      environment_score: mapLikertToScore(answers.q64),
      balance_score: mapLikertToScore(answers.q72),
      open_question_1: answers.q83 || '',
      open_question_2: answers.q82 || '',
      answers: formattedAnswers
    };

    try {
      await api.post('/survey', payload);
      setSuccess(true);
    } catch (err) {
      setError('Ocurrió un error al enviar la encuesta. Por favor, intente de nuevo.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="glass-card" style={{ textAlign: 'center', marginTop: '10vh' }}>
        <h1 style={{ background: 'linear-gradient(to right, #10b981, #34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>¡Gracias por tus respuestas!</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '1rem' }}>Tus comentarios son muy valiosos para GGDI.</p>
        <button className="btn btn-primary" style={{ marginTop: '2rem' }} onClick={() => window.location.reload()}>
          Enviar otra encuesta
        </button>
      </div>
    );
  }

  const currentProgress = ((currentStep - 1) / (steps.length - 1)) * 100;
  const currentStepConfig = steps[currentStep - 1];

  return (
    <div className="glass-card" style={{ maxWidth: '800px', margin: '0 auto', minHeight: '500px' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '0.5rem' }}>Encuesta de Clima Organizacional</h1>
      <p style={{ textAlign: 'center', marginBottom: '2rem', color: 'var(--text-muted)' }}>
        Paso {currentStep} de {steps.length}: {currentStepConfig.title}
      </p>

      {/* Progress Bar */}
      <div className="wizard-progress-container">
        <div className="wizard-progress-bar" style={{ width: `${currentProgress}%` }}></div>
      </div>

      {error && <div style={{ color: 'var(--detractor-color)', marginBottom: '1.5rem', textAlign: 'center', fontWeight: '500' }}>{error}</div>}
      {Object.keys(validationErrors).length > 0 && (
        <div style={{ color: 'var(--detractor-color)', marginBottom: '1.5rem', textAlign: 'center', fontSize: '0.95rem', fontWeight: '500' }}>
          Por favor responde todas las preguntas requeridas marcadas en rojo para poder continuar.
        </div>
      )}

      {currentStep === 1 ? (
        <div style={{ animation: 'fadeIn 0.3s ease' }}>
          <div style={{ background: 'rgba(79, 70, 229, 0.1)', padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem', border: '1px solid rgba(79, 70, 229, 0.2)' }}>
            <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-main)' }}>¡Bienvenido (a)!</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
              El propósito de esta encuesta es determinar su nivel de satisfacción y encontrar las áreas de oportunidad que nos permitan mejorar el ambiente de trabajo en GGDI.
              Los cuestionarios son personales, totalmente confidenciales y anónimos. Le solicitamos responder de la manera más honesta posible.
            </p>
          </div>

          <div id="area_id" className={`input-group question-card ${validationErrors.area_id ? 'invalid' : ''}`}>
            <label className="input-label" style={{ fontSize: '1.05rem' }}>Área o Departamento</label>
            <select className="input-field" name="area_id" value={formData.area_id} onChange={handleChange} required>
              <option value="">Selecciona un área</option>
              {areas.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
            {validationErrors.area_id && <small style={{ color: 'var(--detractor-color)', marginTop: '0.25rem', display: 'block' }}>{validationErrors.area_id}</small>}
          </div>

          <div id="company_id" className={`input-group question-card ${validationErrors.company_id ? 'invalid' : ''}`}>
            <label className="input-label" style={{ fontSize: '1.05rem' }}>Empresa a la que pertenece</label>
            <select className="input-field" name="company_id" value={formData.company_id} onChange={handleChange} required>
              <option value="">Selecciona una empresa</option>
              {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {validationErrors.company_id && <small style={{ color: 'var(--detractor-color)', marginTop: '0.25rem', display: 'block' }}>{validationErrors.company_id}</small>}
          </div>

          <div id="tenure" className={`input-group question-card ${validationErrors.tenure ? 'invalid' : ''}`}>
            <label className="input-label" style={{ fontSize: '1.05rem' }}>Antigüedad</label>
            <select className="input-field" name="tenure" value={formData.tenure} onChange={handleChange} required>
              <option value="">Selecciona tu antigüedad</option>
              <option value="Menos de 1 año">Menos de 1 año</option>
              <option value="1 a 3 años">1 a 3 años</option>
              <option value="3 a 5 años">3 a 5 años</option>
              <option value="Más de 5 años">Más de 5 años</option>
            </select>
            {validationErrors.tenure && <small style={{ color: 'var(--detractor-color)', marginTop: '0.25rem', display: 'block' }}>{validationErrors.tenure}</small>}
          </div>
        </div>
      ) : (
        <div style={{ animation: 'fadeIn 0.3s ease' }}>
          {questions
            .filter(q => q.number >= currentStepConfig.minQ && q.number <= currentStepConfig.maxQ)
            .map(q => {
              const isInvalid = !!validationErrors[q.id];
              return (
                <div key={q.id} id={`question-${q.id}`} className={`question-card ${isInvalid ? 'invalid' : ''}`}>
                  <div className="question-text">
                    <strong style={{ color: 'var(--secondary-color)', marginRight: '0.5rem' }}>{q.number}.</strong>
                    {q.question}
                  </div>

                  {q.type === 'scale10' && (
                    <div>
                      <div className="enps-grid">
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(val => {
                          const valStr = String(val);
                          const isSelected = answers[q.id] === valStr;
                          let selectedClass = '';
                          if (isSelected) {
                            if (val >= 9) selectedClass = 'selected-promotor';
                            else if (val >= 7) selectedClass = 'selected-neutro';
                            else selectedClass = 'selected-detractor';
                          }
                          return (
                            <div
                              key={val}
                              className={`enps-circle ${selectedClass}`}
                              onClick={() => handleAnswerChange(q.id, valStr)}
                            >
                              {val}
                            </div>
                          );
                        })}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.75rem', padding: '0 0.25rem' }}>
                        <span>0 - Nada probable</span>
                        <span>10 - Muy probable</span>
                      </div>
                    </div>
                  )}

                  {q.type === 'culture' && (
                    <div className="culture-card-list">
                      {q.options.map((opt, idx) => {
                        const isSelected = answers[q.id] === opt;
                        return (
                          <div
                            key={idx}
                            className={`culture-card-item ${isSelected ? 'selected' : ''}`}
                            onClick={() => handleAnswerChange(q.id, opt)}
                          >
                            <input
                              type="radio"
                              className="culture-card-input"
                              checked={isSelected}
                              onChange={() => {}}
                            />
                            <div className="culture-card-text">{opt}</div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {q.type === 'open3' && (
                    <div className="open3-inputs-container">
                      {[1, 2, 3].map(num => (
                        <div key={num} className="open3-input-wrapper">
                          <span className="open3-prefix">{num}.</span>
                          <input
                            type="text"
                            className="input-field"
                            value={answers[`${q.id}_${num}`] || ''}
                            onChange={(e) => handleAnswerChange(`${q.id}_${num}`, e.target.value)}
                            placeholder={`Escribe la opción ${num}...`}
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {q.type === 'open' && (
                    <textarea
                      className="input-field"
                      rows="3"
                      value={answers[q.id] || ''}
                      onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                      placeholder="Escribe tu respuesta abierta aquí (opcional)..."
                    />
                  )}

                  {(q.type === 'select' || q.type === 'likert') && (
                    <div className="options-grid">
                      {q.options.map((opt, idx) => {
                        const isSelected = answers[q.id] === opt;
                        return (
                          <div
                            key={idx}
                            className={`radio-card ${isSelected ? 'selected' : ''}`}
                            onClick={() => handleAnswerChange(q.id, opt)}
                          >
                            <input
                              type="radio"
                              className="radio-card-input"
                              checked={isSelected}
                              onChange={() => {}}
                            />
                            <span className="radio-card-label">{opt}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      )}

      {/* Navigation Controls */}
      <div className="wizard-nav">
        {currentStep > 1 && (
          <button type="button" className="btn" style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--card-border)', color: 'var(--text-main)' }} onClick={handlePrev}>
            Anterior
          </button>
        )}
        
        {currentStep < steps.length ? (
          <button type="button" className="btn btn-primary" style={{ marginLeft: currentStep === 1 ? 'auto' : '0', width: currentStep === 1 ? '100%' : 'auto' }} onClick={handleNext}>
            Siguiente
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Enviando...' : 'Enviar Encuesta'}
          </button>
        )}
      </div>
    </div>
  );
}
