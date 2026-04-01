/**
 * PulseChart — Gráfico de linha "Team Performance Pulse".
 * Exibe Conformidade de Treino, Aderência Nutricional e Fadiga (RPE)
 * ao longo das últimas 8 semanas.
 */
import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { Typography } from 'antd';
import { TOKEN } from '@/theme';

const { Text } = Typography;

export interface PulseDataPoint {
  semana:      string;
  conformidade:number;
  nutricao:    number;
  fadiga:      number;
}

const TooltipCustomizado = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: TOKEN.bgCard, border: `1px solid ${TOKEN.border}`,
      borderRadius: 8, padding: '10px 14px',
    }}>
      <Text style={{ color: TOKEN.textSec, fontSize: 10, display: 'block', marginBottom: 6 }}>
        {label}
      </Text>
      {payload.map((p: any) => (
        <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <div style={{ width: 8, height: 8, borderRadius: 4, background: p.color }} />
          <Text style={{ color: TOKEN.textSec, fontSize: 11 }}>{p.name}:</Text>
          <Text style={{
            color: TOKEN.textPri, fontWeight: 700, fontSize: 11,
            fontFamily: "'JetBrains Mono', monospace",
          }}>
            {p.name === 'Fadiga (RPE)' ? p.value.toFixed(1) : `${p.value}%`}
          </Text>
        </div>
      ))}
    </div>
  );
};

interface PulseChartProps {
  dados: PulseDataPoint[];
  altura?: number;
}

const PulseChart: React.FC<PulseChartProps> = ({ dados, altura = 180 }) => (
  <ResponsiveContainer width="100%" height={altura}>
    <LineChart data={dados} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
      <CartesianGrid
        strokeDasharray="3 3"
        stroke={TOKEN.borderSubtle}
        vertical={false}
      />
      <XAxis
        dataKey="semana"
        tick={{ fill: TOKEN.textMut, fontSize: 9, fontFamily: "'JetBrains Mono', monospace" }}
        axisLine={false} tickLine={false}
      />
      <YAxis
        tick={{ fill: TOKEN.textMut, fontSize: 9 }}
        axisLine={false} tickLine={false}
        domain={[0, 100]}
      />
      <Tooltip content={<TooltipCustomizado />} cursor={{ stroke: TOKEN.border, strokeWidth: 1 }} />
      <Legend
        iconType="circle" iconSize={7}
        wrapperStyle={{ fontSize: 10, color: TOKEN.textSec, paddingTop: 8 }}
      />
      <Line
        type="monotone" dataKey="conformidade" name="Conformidade (%)"
        stroke={TOKEN.green} strokeWidth={2} dot={false}
        activeDot={{ r: 4, fill: TOKEN.green, stroke: TOKEN.bgCard, strokeWidth: 2 }}
      />
      <Line
        type="monotone" dataKey="nutricao" name="Nutrição (%)"
        stroke={TOKEN.yellow} strokeWidth={2} dot={false}
        activeDot={{ r: 4, fill: TOKEN.yellow, stroke: TOKEN.bgCard, strokeWidth: 2 }}
      />
      <Line
        type="monotone" dataKey="fadiga" name="Fadiga (RPE)"
        stroke={TOKEN.colorPrimary} strokeWidth={2}
        strokeDasharray="5 3" dot={false}
        activeDot={{ r: 4, fill: TOKEN.colorPrimary, stroke: TOKEN.bgCard, strokeWidth: 2 }}
      />
    </LineChart>
  </ResponsiveContainer>
);

export default PulseChart;
