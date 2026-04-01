/**
 * NutritionDonut — Gráfico de rosca do Resumo Nutricional.
 * Exibe a proporção de atletas que atingiram a meta de proteína diária.
 */
import React from 'react';
import { PieChart, Pie, Cell } from 'recharts';
import { Typography } from 'antd';
import { TOKEN } from '@/theme';

const { Text } = Typography;

interface NutritionDonutProps {
  atingiram: number;
  total:     number;
}

const NutritionDonut: React.FC<NutritionDonutProps> = ({ atingiram, total }) => {
  const naoAtingiram = total - atingiram;
  const pct          = Math.round((atingiram / total) * 100);
  const dados        = [
    { nome: 'Atingiram',     valor: atingiram },
    { nome: 'Não atingiram', valor: naoAtingiram },
  ];
  const cores = [TOKEN.green, TOKEN.borderSubtle];
  const metaAtingida = pct >= 70;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      {/* Rosca */}
      <div style={{ position: 'relative', width: 96, height: 96, flexShrink: 0 }}>
        <PieChart width={96} height={96}>
          <Pie
            data={dados} cx={43} cy={43}
            innerRadius={30} outerRadius={44}
            dataKey="valor" startAngle={90} endAngle={-270}
            strokeWidth={0}
          >
            {dados.map((_, i) => <Cell key={i} fill={cores[i]} />)}
          </Pie>
        </PieChart>
        {/* Percentual central */}
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
        }}>
          <span style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 700, fontSize: 18,
            color: TOKEN.green, lineHeight: 1,
          }}>
            {pct}%
          </span>
        </div>
      </div>

      {/* Legenda e status */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {dados.map((d, i) => (
          <div key={d.nome} style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', marginBottom: 6,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{
                width: 7, height: 7, borderRadius: '50%',
                background: cores[i], flexShrink: 0,
              }} />
              <Text style={{ fontSize: 11, color: TOKEN.textSec }}>{d.nome}</Text>
            </div>
            <Text style={{
              fontFamily: "'JetBrains Mono', monospace", fontWeight: 700,
              fontSize: 13, color: i === 0 ? TOKEN.green : TOKEN.textMut,
            }}>
              {d.valor}
            </Text>
          </div>
        ))}

        {/* Badge de status */}
        <div style={{
          marginTop: 8, padding: '4px 8px', borderRadius: 6,
          background: metaAtingida ? 'rgba(50,203,99,0.1)' : 'rgba(255,203,0,0.1)',
          border: `1px solid ${metaAtingida ? TOKEN.green : TOKEN.yellow}`,
        }}>
          <Text style={{
            fontSize: 10, fontWeight: 600,
            color: metaAtingida ? TOKEN.green : TOKEN.yellow,
          }}>
            {metaAtingida ? '✓ Meta de proteína no alvo' : '⚠ Abaixo da meta do grupo'}
          </Text>
        </div>
      </div>
    </div>
  );
};

export default NutritionDonut;
