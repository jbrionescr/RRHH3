import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';

export default function RadarChartScores({ dimensions }) {
  if (!dimensions) return null;

  const data = [
    { subject: 'Liderazgo', A: parseFloat(dimensions.leadership), fullMark: 5 },
    { subject: 'Comunicación', A: parseFloat(dimensions.communication), fullMark: 5 },
    { subject: 'Crecimiento', A: parseFloat(dimensions.growth), fullMark: 5 },
    { subject: 'Beneficios', A: parseFloat(dimensions.benefits), fullMark: 5 },
    { subject: 'Ambiente', A: parseFloat(dimensions.environment), fullMark: 5 },
    { subject: 'Equilibrio', A: parseFloat(dimensions.balance), fullMark: 5 },
  ];

  return (
    <div className="glass-card">
      <h2>Dimensiones Clima (1-5)</h2>
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
            <PolarGrid stroke="var(--card-border)" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
            <PolarRadiusAxis angle={30} domain={[0, 5]} tick={{ fill: 'var(--text-muted)' }} />
            <Tooltip contentStyle={{ backgroundColor: 'var(--bg-color)', border: '1px solid var(--card-border)' }} />
            <Radar name="Promedio" dataKey="A" stroke="var(--primary-color)" fill="var(--primary-color)" fillOpacity={0.5} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
