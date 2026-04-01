/**
 * MetricSlider — Slider tátil para coleta de biofeedback do atleta.
 * Utilizado no Check-in Diário (Sono, Energia, Dor Muscular).
 */
import React from 'react';
import { Typography } from 'antd';
import { TOKEN } from '@/theme';

const { Text } = Typography;

export interface SliderConfig {
  icone:   React.ReactNode;
  rotulo:  string;
  descricao: string;
  cor:     string;
  emojis:  string[];
}

interface MetricSliderProps {
  config:   SliderConfig;
  valor:    number;
  onChange: (v: number) => void;
}

const MetricSlider: React.FC<MetricSliderProps> = ({ config, valor, onChange }) => {
  const pct = ((valor - 1) / 4) * 100;

  return (
    <div style={{
      position: 'relative',
      background: TOKEN.bgCard, borderRadius: 12,
      overflow: 'hidden', border: `1px solid ${TOKEN.border}`,
    }}>
      {/* Acento lateral */}
      <div style={{
        position: 'absolute', left: 0, top: 0, bottom: 0,
        width: 4, background: config.cor,
      }} />

      <div style={{ padding: '18px 20px 18px 24px' }}>
        {/* Cabeçalho */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <span style={{ color: config.cor, fontSize: 18 }}>{config.icone}</span>
          <div style={{ flex: 1 }}>
            <Text style={{ color: TOKEN.textPri, fontWeight: 600, fontSize: 14, display: 'block' }}>
              {config.rotulo}
            </Text>
            <Text style={{ color: TOKEN.textSec, fontSize: 10 }}>{config.descricao}</Text>
          </div>
          <div>
            <span style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 700, fontSize: 22, color: config.cor,
            }}>
              {valor}
            </span>
            <Text style={{ color: TOKEN.textMut, fontSize: 10, marginLeft: 2 }}>/5</Text>
          </div>
        </div>

        {/* Trilha do slider */}
        <div style={{ position: 'relative', margin: '16px 0 8px' }}>
          <div style={{
            height: 10, borderRadius: 5,
            background: TOKEN.bgSurface, border: `1px solid ${TOKEN.border}`,
            position: 'relative',
          }}>
            <div style={{
              position: 'absolute', left: 0, top: 0, bottom: 0,
              width: `${pct}%`, background: config.cor, borderRadius: 5,
              transition: 'width 0.2s ease',
            }} />
          </div>

          {/* Input nativo invisível (acessibilidade + toque) */}
          <input
            type="range" min={1} max={5} step={1} value={valor}
            onChange={e => onChange(Number(e.target.value))}
            aria-label={config.rotulo}
            style={{
              position: 'absolute', top: -6, left: 0, width: '100%',
              opacity: 0, cursor: 'pointer', height: 24, margin: 0,
            }}
          />

          {/* Polegar visual */}
          <div style={{
            position: 'absolute',
            left: `calc(${pct}% - 14px)`,
            top: -9,
            width: 28, height: 28, borderRadius: 14,
            background: TOKEN.white, border: `3px solid ${config.cor}`,
            boxShadow: `0 0 8px ${config.cor}66`,
            transition: 'left 0.15s ease', pointerEvents: 'none',
          }} />
        </div>

        {/* Ticks e emojis clicáveis */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
          {[1, 2, 3, 4, 5].map(v => (
            <div
              key={v}
              onClick={() => onChange(v)}
              style={{ textAlign: 'center', cursor: 'pointer', flex: 1 }}
            >
              <div style={{
                fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 12,
                color: v === valor ? config.cor : TOKEN.textMut,
                transition: 'color 0.2s',
              }}>
                {v}
              </div>
              <div style={{ fontSize: 16 }}>{config.emojis[v - 1]}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MetricSlider;
