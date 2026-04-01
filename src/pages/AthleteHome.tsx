import React, { useState } from 'react';
import {
  ConfigProvider, Layout, Typography, Button, Card,
  Progress, Space,
} from 'antd';
import {
  ThunderboltOutlined, MoonOutlined, FireOutlined,
  CheckCircleFilled, ArrowRightOutlined,
  ClockCircleOutlined, ArrowLeftOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { antdTheme, TOKEN } from '@/theme';

const { Content, Footer } = Layout;
const { Title, Text, Paragraph } = Typography;

// ── Types & Data ──────────────────────────────────────────────────────────────

interface SliderMetric {
  key:     'sleep' | 'energy' | 'soreness';
  icon:    React.ReactNode;
  label:   string;
  sub:     string;
  color:   string;
  emojis:  string[];
  invert:  boolean; // true = higher is worse (soreness)
}

const METRICS: SliderMetric[] = [
  {
    key: 'sleep', icon: <MoonOutlined />,
    label: 'Qualidade do Sono', sub: '1 = Péssimo  •  5 = Excelente',
    color: TOKEN.colorPrimary,
    emojis: ['😴','😕','😐','🙂','😄'],
    invert: false,
  },
  {
    key: 'energy', icon: <ThunderboltOutlined />,
    label: 'Energia / Stress', sub: '1 = Esgotado  •  5 = Cheio de energia',
    color: TOKEN.yellow,
    emojis: ['💀','😩','😐','⚡','🔥'],
    invert: false,
  },
  {
    key: 'soreness', icon: <FireOutlined />,
    label: 'Dor / Tensão Muscular', sub: '1 = Sem dor  •  5 = Dor severa',
    color: TOKEN.green,
    emojis: ['✅','😬','😣','🤕','🚨'],
    invert: true,
  },
];

// ── Slider Component ──────────────────────────────────────────────────────────

interface MetricSliderProps {
  metric: SliderMetric;
  value:  number;
  onChange:(v: number) => void;
}

const MetricSlider: React.FC<MetricSliderProps> = ({ metric, value, onChange }) => {
  const pct = ((value - 1) / 4) * 100;

  return (
    <div style={{
      position: 'relative',
      background: TOKEN.bgCard,
      borderRadius: 12, overflow: 'hidden',
      border: `1px solid ${TOKEN.border}`,
    }}>
      {/* Left accent */}
      <div style={{
        position: 'absolute', left: 0, top: 0, bottom: 0, width: 4,
        background: metric.color,
      }} />

      <div style={{ padding: '18px 20px 18px 24px' }}>
        {/* Label */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <span style={{ color: metric.color, fontSize: 18 }}>{metric.icon}</span>
          <div>
            <Text style={{ color: TOKEN.textPri, fontWeight: 600, fontSize: 14, display: 'block' }}>
              {metric.label}
            </Text>
            <Text style={{ color: TOKEN.textSec, fontSize: 10 }}>{metric.sub}</Text>
          </div>
          <div style={{ marginLeft: 'auto' }}>
            <span style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 700, fontSize: 22, color: metric.color,
            }}>
              {value}
            </span>
            <Text style={{ color: TOKEN.textMut, fontSize: 10, marginLeft: 2 }}>/5</Text>
          </div>
        </div>

        {/* Track */}
        <div style={{ position: 'relative', margin: '16px 0 8px' }}>
          <div style={{
            height: 10, borderRadius: 5, background: TOKEN.bgSurface,
            border: `1px solid ${TOKEN.border}`, overflow: 'visible',
            position: 'relative',
          }}>
            <div style={{
              position: 'absolute', left: 0, top: 0, bottom: 0,
              width: `${pct}%`, background: metric.color, borderRadius: 5,
              transition: 'width 0.2s ease',
            }} />
          </div>

          {/* Native range (invisible, on top) */}
          <input
            type="range" min={1} max={5} step={1}
            value={value}
            onChange={e => onChange(Number(e.target.value))}
            style={{
              position: 'absolute', top: '-6px', left: 0, right: 0, width: '100%',
              opacity: 0, cursor: 'pointer', height: 24, margin: 0,
            }}
          />

          {/* Thumb visible */}
          <div style={{
            position: 'absolute',
            left: `calc(${pct}% - 14px)`,
            top: -9,
            width: 28, height: 28, borderRadius: 14,
            background: TOKEN.white,
            border: `3px solid ${metric.color}`,
            boxShadow: `0 0 8px ${metric.color}66`,
            transition: 'left 0.15s ease',
            pointerEvents: 'none',
          }} />
        </div>

        {/* Tick marks + emojis */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
          {[1, 2, 3, 4, 5].map(v => (
            <div
              key={v}
              onClick={() => onChange(v)}
              style={{ textAlign: 'center', cursor: 'pointer', flex: 1 }}
            >
              <div style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 700, fontSize: 12,
                color: v === value ? metric.color : TOKEN.textMut,
                transition: 'color 0.2s',
              }}>
                {v}
              </div>
              <div style={{ fontSize: 16 }}>{metric.emojis[v - 1]}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ── Today's Workout Preview ───────────────────────────────────────────────────

const WorkoutPreview: React.FC<{ locked: boolean }> = ({ locked }) => (
  <Card
    style={{
      background: locked ? TOKEN.bgCard : TOKEN.bgCardHover,
      border: `1.5px solid ${locked ? TOKEN.border : TOKEN.colorPrimary}`,
      borderRadius: 12,
      boxShadow: locked ? 'none' : `0 0 20px rgba(255,0,60,0.15)`,
      transition: 'all 0.3s ease',
      filter: locked ? 'blur(0px)' : 'none',
    }}
    styles={{ body: { padding: 20 } }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
      {locked ? (
        <div style={{
          width: 44, height: 44, borderRadius: 10,
          background: TOKEN.bgSurface, border: `1px solid ${TOKEN.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
        }}>
          🔒
        </div>
      ) : (
        <div style={{
          width: 44, height: 44, borderRadius: 10,
          background: 'rgba(255,0,60,0.15)', border: `1.5px solid ${TOKEN.colorPrimary}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: TOKEN.colorPrimary, fontSize: 20,
        }}>
          <ThunderboltOutlined />
        </div>
      )}
      <div>
        <Text style={{ color: TOKEN.textPri, fontWeight: 700, fontSize: 15, display: 'block' }}>
          {locked ? 'Treino Bloqueado' : 'Treino A — Força e Hipertrofia'}
        </Text>
        <Text style={{ color: TOKEN.textSec, fontSize: 11 }}>
          {locked ? 'Complete o check-in para liberar' : '7 exercícios  •  ~55 min  •  Força'}
        </Text>
      </div>
    </div>

    {!locked && (
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {['Supino Reto', 'Agachamento', 'Remada Curvada', '+4'].map(ex => (
          <span key={ex} style={{
            padding: '3px 10px', borderRadius: 6,
            background: 'rgba(255,255,255,0.04)', border: `1px solid ${TOKEN.border}`,
            color: TOKEN.textSec, fontSize: 10, fontFamily: "'JetBrains Mono', monospace",
          }}>
            {ex}
          </span>
        ))}
      </div>
    )}

    <Progress
      percent={locked ? 0 : 0}
      strokeColor={TOKEN.colorPrimary}
      trailColor={TOKEN.border}
      showInfo={false}
      style={{ marginBottom: locked ? 0 : 12 }}
    />
    {!locked && (
      <Text style={{ color: TOKEN.textMut, fontSize: 10 }}>0 de 7 exercícios concluídos</Text>
    )}
  </Card>
);

// ── AthleteHome Page ──────────────────────────────────────────────────────────

const AthleteHome: React.FC = () => {
  const navigate = useNavigate();
  const [values, setValues] = useState({ sleep: 3, energy: 3, soreness: 1 });
  const [submitted, setSubmitted] = useState(false);

  const isReady = values.sleep >= 3 && values.energy >= 3 && values.soreness <= 3;

  const handleSubmit = () => setSubmitted(true);

  return (
    <ConfigProvider theme={antdTheme}>
      <Layout style={{ minHeight: '100vh', background: TOKEN.bgPage }}>

        {/* Mobile-style header */}
        <div style={{
          position: 'sticky', top: 0, zIndex: 50,
          background: TOKEN.bgSurface,
          borderBottom: `1px solid ${TOKEN.border}`,
          padding: '0 20px',
          height: 64,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          {/* Top neon accent */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: 3,
            background: TOKEN.colorPrimary,
          }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Button
              type="text" icon={<ArrowLeftOutlined />}
              onClick={() => navigate('/')}
              style={{ color: TOKEN.textSec, padding: '4px 8px' }}
            />
            <div>
              <Text style={{ color: TOKEN.textPri, fontWeight: 700, fontSize: 15, display: 'block', lineHeight: 1.2 }}>
                Ritual de Prontidão
              </Text>
              <Text style={{ color: TOKEN.textSec, fontSize: 11 }}>Seg, 31 Mar</Text>
            </div>
          </div>

          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '5px 12px', borderRadius: 20,
            background: submitted && isReady ? 'rgba(50,203,99,0.1)' : 'rgba(255,0,60,0.08)',
            border: `1px solid ${submitted && isReady ? TOKEN.green : 'rgba(255,0,60,0.3)'}`,
          }}>
            {submitted && isReady
              ? <CheckCircleFilled style={{ color: TOKEN.green, fontSize: 11 }} />
              : <ClockCircleOutlined style={{ color: TOKEN.colorPrimary, fontSize: 11 }} />
            }
            <Text style={{
              color: submitted && isReady ? TOKEN.green : TOKEN.colorPrimary,
              fontSize: 9, fontWeight: 700, letterSpacing: '0.1em',
              fontFamily: "'JetBrains Mono', monospace",
            }}>
              {submitted ? (isReady ? 'PRONTO' : 'MONITORAR') : 'PENDENTE'}
            </Text>
          </div>
        </div>

        <Content style={{ padding: '20px 20px 100px', maxWidth: 480, margin: '0 auto', width: '100%' }}>

          {/* Greeting */}
          {!submitted && (
            <div style={{ marginBottom: 24 }}>
              <Title level={3} style={{ color: TOKEN.textPri, margin: '0 0 4px', fontWeight: 800 }}>
                Como você está hoje? 👋
              </Title>
              <Text style={{ color: TOKEN.textSec, fontSize: 13 }}>
                Seus dados definem o treino de hoje. Seja honesto.
              </Text>
            </div>
          )}

          {/* Submitted state */}
          {submitted ? (
            <div style={{ marginBottom: 24 }}>
              <Card
                style={{
                  background: isReady ? 'rgba(50,203,99,0.06)' : 'rgba(255,203,0,0.06)',
                  border: `1.5px solid ${isReady ? TOKEN.green : TOKEN.yellow}`,
                  borderRadius: 12, marginBottom: 16,
                }}
                styles={{ body: { padding: 20 } }}
              >
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 36, marginBottom: 8 }}>{isReady ? '🔥' : '⚠️'}</div>
                  <Title level={4} style={{
                    color: isReady ? TOKEN.green : TOKEN.yellow, margin: '0 0 8px',
                  }}>
                    {isReady ? 'Você está pronto!' : 'Treinador notificado'}
                  </Title>
                  <Paragraph style={{ color: TOKEN.textSec, fontSize: 13, margin: 0 }}>
                    {isReady
                      ? 'Seus dados indicam boa prontidão. Treino liberado!'
                      : 'Seus dados indicam fadiga elevada. Seu treinador será notificado.'}
                  </Paragraph>
                </div>
              </Card>

              {/* Score summary */}
              <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                {METRICS.map(m => (
                  <div key={m.key} style={{
                    flex: 1, padding: '12px 8px', borderRadius: 10, textAlign: 'center',
                    background: TOKEN.bgCard, border: `1px solid ${TOKEN.border}`,
                  }}>
                    <div style={{ fontSize: 18 }}>{m.emojis[values[m.key] - 1]}</div>
                    <div style={{
                      fontFamily: "'JetBrains Mono', monospace", fontWeight: 700,
                      fontSize: 18, color: m.color,
                    }}>
                      {values[m.key]}
                    </div>
                    <Text style={{ fontSize: 9, color: TOKEN.textMut }}>{m.label.split(' ')[0]}</Text>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Sliders */
            <Space direction="vertical" size={12} style={{ width: '100%', marginBottom: 24 }}>
              {METRICS.map(metric => (
                <MetricSlider
                  key={metric.key}
                  metric={metric}
                  value={values[metric.key]}
                  onChange={v => setValues(prev => ({ ...prev, [metric.key]: v }))}
                />
              ))}
            </Space>
          )}

          {/* Workout preview */}
          <div style={{ marginBottom: 20 }}>
            <Text style={{ color: TOKEN.textSec, fontSize: 11, letterSpacing: '0.12em', fontWeight: 700, display: 'block', marginBottom: 10 }}>
              SEU TREINO DE HOJE
            </Text>
            <WorkoutPreview locked={!submitted || !isReady} />
          </div>

          {/* CTA */}
          {!submitted ? (
            <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, padding: '16px 20px', background: TOKEN.bgPage, borderTop: `1px solid ${TOKEN.border}`, zIndex: 50 }}>
              <Button
                type="primary" size="large" block
                icon={<ArrowRightOutlined />} iconPosition="end"
                onClick={handleSubmit}
                style={{
                  height: 56, borderRadius: 12,
                  fontWeight: 800, fontSize: 13, letterSpacing: '0.12em',
                  boxShadow: `0 0 20px rgba(255,0,60,0.35)`,
                }}
              >
                ENVIAR DADOS E LIBERAR TREINO
              </Button>
            </div>
          ) : isReady ? (
            <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, padding: '16px 20px', background: TOKEN.bgPage, borderTop: `1px solid ${TOKEN.border}`, zIndex: 50 }}>
              <Button
                type="primary" size="large" block
                icon={<ThunderboltOutlined />}
                onClick={() => navigate('/forge')}
                style={{
                  height: 56, borderRadius: 12,
                  fontWeight: 800, fontSize: 13, letterSpacing: '0.12em',
                  boxShadow: `0 0 24px rgba(255,0,60,0.4)`,
                }}
              >
                INICIAR TREINO  →
              </Button>
            </div>
          ) : null}

        </Content>

        <Footer style={{
          background: 'transparent', textAlign: 'center',
          borderTop: `1px solid ${TOKEN.border}`,
          padding: '12px 20px',
        }}>
          <Text style={{ color: TOKEN.textMut, fontSize: 10, fontFamily: "'JetBrains Mono', monospace" }}>
            IronStack Engine v1.0 | Performance Potencializada por IA
          </Text>
        </Footer>
      </Layout>
    </ConfigProvider>
  );
};

export default AthleteHome;
