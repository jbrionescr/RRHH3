import { useState } from 'react';
import { Bot, Send, UserRound } from 'lucide-react';
import api from '../api';

const starterPrompts = [
  '¿Cuántas respuestas hay?',
  'Dame los datos por área',
  'Promedio de liderazgo',
  'Preguntas de comunicación'
];

export default function SurveyChatbot() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Puedo consultar eNPS, promedios, áreas, empresas y preguntas del catálogo de encuesta.'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const ask = async (text) => {
    const cleanText = text.trim();
    if (!cleanText) return;
    setInput('');
    setLoading(true);
    setMessages(prev => [...prev, { role: 'user', text: cleanText }]);
    try {
      const res = await api.post('/survey-chat', { message: cleanText });
      setMessages(prev => [
        ...prev,
        { role: 'assistant', text: res.data.answer, suggestions: res.data.suggestions || [] }
      ]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', text: 'No pude consultar los datos en este momento.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card chat-shell">
      <div className="chat-header">
        <Bot color="var(--primary-color)" />
        <div>
          <h2>Agente de encuestas</h2>
          <p className="muted-text">Consulta datos específicos sin salir del dashboard.</p>
        </div>
      </div>

      <div className="prompt-row">
        {starterPrompts.map(prompt => (
          <button key={prompt} type="button" className="chip-button" onClick={() => ask(prompt)}>
            {prompt}
          </button>
        ))}
      </div>

      <div className="chat-messages">
        {messages.map((message, index) => (
          <div className={`chat-message ${message.role}`} key={`${message.role}-${index}`}>
            <div className="avatar">{message.role === 'assistant' ? <Bot size={16} /> : <UserRound size={16} />}</div>
            <div>
              <p>{message.text}</p>
              {message.suggestions?.length > 0 && (
                <div className="suggestions">
                  {message.suggestions.map(item => (
                    <button key={item} type="button" onClick={() => ask(item)}>{item}</button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && <div className="muted-text">Consultando datos...</div>}
      </div>

      <form className="chat-form" onSubmit={(event) => { event.preventDefault(); ask(input); }}>
        <input
          className="input-field"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Pregunta por eNPS, liderazgo, áreas, empresas o preguntas..."
        />
        <button className="btn btn-primary icon-btn" type="submit" disabled={loading}>
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
