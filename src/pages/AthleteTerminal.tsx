import React, { useState, useMemo } from 'react';
import {
  ConfigProvider, Layout, Typography, Button, Slider, Tooltip,
} from 'antd';
import {
  ThunderboltFilled, ArrowLeftOutlined, QuestionCircleOutlined,
  TrophyOutlined, RobotOutlined,
} from '@ant-design/icons';
import {
  AreaChart, Area, XAxis, YAxis, ResponsiveContainer,
  Tooltip as ReTooltip,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { antdTheme, TOKEN } from '@/theme';

const { Content } = Layout;
const { Title, Text } = Typography;

// ─── Elite Prestige Badge ─────────────────────────────────────────────────────

interface PrestigeProps {
  name:   string;
  streak: number;
  score:  number;
}

const ElitePrestigeBadge: React.FC<PrestigeProps> = ({ name, streak, score }) => {
  const tier =
    score >= 800 ? 'elite'    :
    score >= 600 ? 'advanced' :
    score >= 400 ? 'rising'   : 'rookie';

  const tierConfig = {
    elite:    { color: TOKEN.yellow,  emoji: '👑' },
    advanced: { color: TOKEN.green,   emoji: '⚡' },
    rising:   { color: '#4488FF',     emoji: '🔥' },
    rookie:   { color: TOKEN.textSec, emoji: '🌱' },
  }[tier];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      {/* Tier emoji above ring */}
      <div style={{
        width: 32, height: 32, borderRadius: '50%',
        background: tierConfig.color + '18',
        border: `1.5px solid ${tierConfig.color}44`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 16,
      }}>
        {tierConfig.emoji}
      </div>

      {/* Leader Score neon ring */}
      <Tooltip title="Leader Score — pontuação composta de consistência, recuperação e progressão de cargas. Quanto mais completo o círculo, mais elite o atleta.">
        <div style={{ cursor: 'help' }}>
          <LeaderScoreRing score={score} color={tierConfig.color} size={110} />
        </div>
      </Tooltip>

      {/* Name + streak */}
      <div style={{ textAlign: 'center' }}>
        <Text style={{ color: TOKEN.textPri, fontWeight: 700, fontSize: 16, display: 'block' }}>
          {name}
        </Text>
        <Tooltip title="Dias consecutivos de treino — a métrica mais honesta de consistência">
          <span style={{
            fontSize: 12, color: streak >= 30 ? TOKEN.yellow : TOKEN.green,
            fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, cursor: 'help',
          }}>
            🔥 {streak} dias consecutivos
          </span>
        </Tooltip>
      </div>
    </div>
  );
};

// ─── Athlete Terminal Page ────────────────────────────────────────────────────

const ATHLETE = {
  name:        'Carla Souza',
  streak:      21,
  leaderScore: 847,
  workout: {
    name:     'HIPERTROFIA A — PUSH',
    focus:    'Peito, Ombros, Tríceps',
    duration: '55 min',
    exercises: 6,
    locked:   false,
  },
};

// ─── GitHub-style Calendar Data (12 weeks × 7 days) ─────────────────────────

type CalCell = { week: number; day: number; level: 0 | 1 | 2 | 3 | 4 };

const CAL_LEVEL_COLORS = ['#1E1E1E', '#0C2A18', '#185C33', '#26A853', TOKEN.green] as const;
const CAL_LEVEL_LABELS = ['Descanso', 'Leve', 'Moderado', 'Intenso', 'PR / Máximo'] as const;

// Realistic Mon/Wed/Fri/Sat training pattern for Carla
const CARLA_CAL: CalCell[] = (() => {
  const pattern = [3, 0, 3, 2, 0, 4, 0]; // Sun–Sat
  const cells: CalCell[] = [];
  for (let w = 0; w < 12; w++) {
    for (let d = 0; d < 7; d++) {
      const base = pattern[d];
      // Recent weeks (≥9) are more consistent — streak effect
      const boosted = (w >= 9 && base > 0) ? Math.min(4, base + 1) : base;
      // Random misses for realism (10% chance on training days, older weeks only)
      const level = (w < 9 && boosted > 0 && Math.random() < 0.12)
        ? 0
        : boosted;
      cells.push({ week: w, day: d, level: level as CalCell['level'] });
    }
  }
  return cells;
})();

// Evolution: "Você hoje" vs "Melhor Versão -30d" (Leader Score composite)
const EVOLUTION_DATA = [
  { week: 'S-7', hoje: 74,  melhor: 72  },
  { week: 'S-6', hoje: 78,  melhor: 75  },
  { week: 'S-5', hoje: 77,  melhor: 76  },
  { week: 'S-4', hoje: 80,  melhor: 78  },
  { week: 'S-3', hoje: 83,  melhor: 79  },
  { week: 'S-2', hoje: 86,  melhor: 80  },
  { week: 'S-1', hoje: 88,  melhor: 82  },
  { week: 'Hoje', hoje: 91, melhor: 83  },
];

// ─── Leader Score Ring ────────────────────────────────────────────────────────

interface ScoreRingProps {
  score: number;
  color: string;
  size?: number;
}

const LeaderScoreRing: React.FC<ScoreRingProps> = ({ score, color, size = 110 }) => {
  const pct    = Math.min(score / 1000, 1);
  const sw     = Math.round(size * 0.072);
  const r      = (size - sw) / 2 - 2;
  const circ   = 2 * Math.PI * r;
  const offset = circ * (1 - pct);
  const cx     = size / 2;
  const glowPx = 5 + pct * 20;
  const tier   =
    score >= 800 ? '👑 ELITE'   :
    score >= 600 ? '⚡ PRO'     :
    score >= 400 ? '🔵 RISING'  : '🌱 ROOKIE';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg
          width={size} height={size}
          style={{
            transform: 'rotate(-90deg)',
            filter: `drop-shadow(0 0 ${glowPx}px ${color}CC)`,
          }}
        >
          <circle cx={cx} cy={cx} r={r} fill="none" stroke={color + '1A'} strokeWidth={sw} />
          <circle
            cx={cx} cy={cx} r={r}
            fill="none"
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(0.4,0,0.2,1)' }}
          />
        </svg>
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          gap: 1,
        }}>
          <span style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 900,
            fontSize: Math.round(size * 0.22),
            color,
            lineHeight: 1,
            textShadow: `0 0 ${glowPx + 6}px ${color}99`,
          }}>
            {score}
          </span>
          <span style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: Math.round(size * 0.09),
            color: color + '88',
            letterSpacing: '0.04em',
          }}>
            / 1000
          </span>
        </div>
      </div>
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: 4,
        padding: '2px 12px', borderRadius: 20,
        background: color + '14', border: `1px solid ${color}44`,
      }}>
        <Text style={{
          color, fontSize: 9, fontWeight: 800,
          letterSpacing: '0.14em', fontFamily: "'JetBrains Mono', monospace",
        }}>
          {tier}
        </Text>
      </div>
    </div>
  );
};

// ─── GitHub Calendar ──────────────────────────────────────────────────────────

const GitHubCalendar: React.FC = () => {
  const weeks  = Array.from({ length: 12 }, (_, w) => CARLA_CAL.filter(c => c.week === w));
  const total  = CARLA_CAL.filter(c => c.level > 0).length;
  const labels = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <span style={{ fontSize: 14 }}>📅</span>
          <Text style={{
            color: TOKEN.textSec, fontWeight: 700, fontSize: 11,
            textTransform: 'uppercase', letterSpacing: '0.1em',
          }}>
            Calendário de Consistência
          </Text>
        </div>
        <span style={{
          fontFamily: "'JetBrains Mono', monospace", fontSize: 11,
          fontWeight: 700, color: TOKEN.green,
        }}>
          {total} treinos / 84 dias
        </span>
      </div>

      {/* Grid */}
      <div style={{ display: 'flex', gap: 4, overflowX: 'auto' }}>
        {/* Day-of-week label column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, paddingTop: 2 }}>
          {labels.map((l, i) => (
            <div key={i} style={{ width: 10, height: 12, display: 'flex', alignItems: 'center' }}>
              <Text style={{ fontSize: 7, color: TOKEN.textMut, lineHeight: 1 }}>
                {i % 2 === 0 ? l : ''}
              </Text>
            </div>
          ))}
        </div>

        {/* Week columns */}
        {weeks.map((week, wi) => (
          <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {week.map((cell, di) => (
              <Tooltip
                key={di}
                title={
                  <span style={{ fontSize: 11 }}>
                    {cell.level === 0
                      ? `${labels[cell.day]} — Descanso`
                      : `${labels[cell.day]} — ${CAL_LEVEL_LABELS[cell.level]}`
                    }
                  </span>
                }
              >
                <div style={{
                  width: 12, height: 12, borderRadius: 3,
                  background: CAL_LEVEL_COLORS[cell.level],
                  border: `1px solid ${cell.level > 0
                    ? CAL_LEVEL_COLORS[cell.level] + '88'
                    : TOKEN.border + '44'}`,
                  boxShadow: cell.level >= 4 ? `0 0 5px ${TOKEN.green}88` : 'none',
                  cursor: 'help',
                }} />
              </Tooltip>
            ))}
          </div>
        ))}
      </div>

      {/* Legend + streak */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12 }}>
        <Text style={{ color: TOKEN.textMut, fontSize: 9 }}>Menos</Text>
        {CAL_LEVEL_COLORS.map((c, i) => (
          <div key={i} style={{
            width: 10, height: 10, borderRadius: 2, background: c,
            border: `1px solid ${c === '#1E1E1E' ? TOKEN.border : c + '55'}`,
          }} />
        ))}
        <Text style={{ color: TOKEN.textMut, fontSize: 9 }}>Mais</Text>
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 12 }}>🔥</span>
        <Text style={{
          color: TOKEN.yellow, fontSize: 9, fontWeight: 700,
          fontFamily: "'JetBrains Mono', monospace",
        }}>
          {ATHLETE.streak}d streak ativo
        </Text>
      </div>
    </div>
  );
};

// ─── Evolution Mirror Chart ───────────────────────────────────────────────────

const EvolutionMirror: React.FC = () => {
  const last  = EVOLUTION_DATA[EVOLUTION_DATA.length - 1];
  const delta = last.hoje - last.melhor;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <span style={{ fontSize: 14 }}>📈</span>
          <Text style={{
            color: TOKEN.textSec, fontWeight: 700, fontSize: 11,
            textTransform: 'uppercase', letterSpacing: '0.1em',
          }}>
            Meu Espelho — vs 30 dias
          </Text>
          <Tooltip title="Compara seu estado atual com sua melhor versão dos últimos 30 dias. Linha sólida = você hoje. Linha pontilhada = seu melhor de 30d atrás.">
            <QuestionCircleOutlined style={{ color: TOKEN.textMut, fontSize: 11, cursor: 'help' }} />
          </Tooltip>
        </div>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 4,
          padding: '2px 10px', borderRadius: 20,
          background: delta > 0 ? 'rgba(50,203,99,0.1)' : 'rgba(255,0,60,0.1)',
          border: `1px solid ${delta > 0 ? TOKEN.green : TOKEN.colorPrimary}44`,
        }}>
          <Text style={{
            fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 800,
            color: delta > 0 ? TOKEN.green : TOKEN.colorPrimary,
          }}>
            {delta > 0 ? '▲' : '▼'} {Math.abs(delta)}pts vs melhor
          </Text>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={150}>
        <AreaChart data={EVOLUTION_DATA} margin={{ top: 8, right: 4, left: -30, bottom: 0 }}>
          <defs>
            <linearGradient id="gradHoje" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor={TOKEN.green} stopOpacity={0.3} />
              <stop offset="95%" stopColor={TOKEN.green} stopOpacity={0}   />
            </linearGradient>
            <linearGradient id="gradMelhor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#8B5CF6" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}    />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="week"
            tick={{ fill: TOKEN.textMut, fontSize: 8, fontFamily: "'JetBrains Mono', monospace" }}
            axisLine={false} tickLine={false}
          />
          <YAxis domain={[65, 100]} tick={false} axisLine={false} tickLine={false} />
          <ReTooltip
            contentStyle={{
              background: TOKEN.bgCard, border: `1px solid ${TOKEN.border}`,
              borderRadius: 8, fontSize: 11,
            }}
            labelStyle={{ color: TOKEN.textMut, fontSize: 10 }}
          />
          <Area
            type="monotone" dataKey="melhor" name="Melhor versão -30d"
            stroke="#8B5CF6" strokeWidth={1.5} strokeDasharray="4 3"
            fill="url(#gradMelhor)" dot={false}
          />
          <Area
            type="monotone" dataKey="hoje" name="Você hoje"
            stroke={TOKEN.green} strokeWidth={2.5}
            fill="url(#gradHoje)" dot={false}
            activeDot={{ r: 4, fill: TOKEN.green }}
          />
        </AreaChart>
      </ResponsiveContainer>

      <div style={{ display: 'flex', gap: 16, marginTop: 6 }}>
        {[
          { color: TOKEN.green, dashed: false, label: 'Você hoje'             },
          { color: '#8B5CF6',   dashed: true,  label: 'Melhor versão -30d'   },
        ].map(item => (
          <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{
              width: 14, height: 2,
              background: item.dashed ? 'transparent' : item.color,
              borderTop: item.dashed ? `2px dashed ${item.color}` : 'none',
            }} />
            <Text style={{ fontSize: 9, color: TOKEN.textSec }}>{item.label}</Text>
          </div>
        ))}
      </div>
    </div>
  );
};

const AthleteTerminal: React.FC = () => {
  const navigate = useNavigate();
  const [battery,   setBattery]   = useState<number>(72);
  const [submitted, setSubmitted] = useState(false);
  const [activeTab, setActiveTab] = useState<'hoje' | 'progresso'>('hoje');

  const isLow       = battery < 50;
  const sliderColor = isLow ? TOKEN.colorPrimary : TOKEN.green;
  const readyLabel  =
    battery >= 80 ? { text: 'PRONTO PARA A BATALHA', color: TOKEN.green }  :
    battery >= 60 ? { text: 'CARREGANDO...',          color: TOKEN.yellow } :
    battery >= 40 ? { text: 'CARGA REDUZIDA',         color: TOKEN.yellow } :
                    { text: 'BATERIA CRÍTICA',         color: TOKEN.colorPrimary };

  const handleSubmit = () => setSubmitted(true);

  return (
    <ConfigProvider theme={{
      ...antdTheme,
      token: {
        ...antdTheme.token,
        colorPrimary: sliderColor,
      },
    }}>
      <Layout style={{ minHeight: '100vh', background: TOKEN.bgPage }}>
        <Content style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          padding: '24px 16px 40px',
        }}>
          <div style={{
            width: '100%', maxWidth: 448,
            display: 'flex', flexDirection: 'column', gap: 24,
          }}>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Button
                type="text" icon={<ArrowLeftOutlined />}
                onClick={() => navigate('/')}
                style={{ color: TOKEN.textSec, padding: 0 }}
              />
              <div style={{ flex: 1 }}>
                <Text style={{ color: TOKEN.textMut, fontSize: 10, letterSpacing: '0.16em', fontFamily: "'JetBrains Mono', monospace" }}>
                  LEADER FITNESS
                </Text>
                <Text style={{ color: TOKEN.textSec, fontSize: 11, display: 'block' }}>
                  Terminal do Atleta
                </Text>
              </div>
              <div style={{
                padding: '4px 10px', borderRadius: 20,
                background: 'rgba(50,203,99,0.1)', border: `1px solid ${TOKEN.green}`,
              }}>
                <Text style={{ color: TOKEN.green, fontSize: 9, fontWeight: 700, letterSpacing: '0.1em' }}>
                  ENGINE IA: ATIVA
                </Text>
              </div>
            </div>

            {/* Elite Badge */}
            <div style={{
              padding: '24px 20px', borderRadius: 16,
              background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`,
              display: 'flex', justifyContent: 'center',
            }}>
              <ElitePrestigeBadge
                name={ATHLETE.name}
                streak={ATHLETE.streak}
                score={ATHLETE.leaderScore}
              />
            </div>

            {/* Tab switcher */}
            <div style={{
              display: 'flex', gap: 4, padding: 4, borderRadius: 12,
              background: TOKEN.bgSurface, border: `1px solid ${TOKEN.border}`,
            }}>
              {([
                { id: 'hoje',      label: '⚡ HOJE'         },
                { id: 'progresso', label: '📊 MEU PROGRESSO' },
              ] as const).map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    flex: 1, padding: '10px 0', borderRadius: 8, cursor: 'pointer',
                    fontWeight: activeTab === tab.id ? 800 : 400,
                    fontSize: 11, letterSpacing: '0.06em',
                    fontFamily: 'Inter, sans-serif',
                    background: activeTab === tab.id ? TOKEN.bgCard : 'transparent',
                    border: `1px solid ${activeTab === tab.id ? TOKEN.border : 'transparent'}`,
                    color: activeTab === tab.id ? TOKEN.textPri : TOKEN.textMut,
                    transition: 'all 0.18s ease',
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* ── MEU PROGRESSO TAB ── */}
            {activeTab === 'progresso' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

                {/* GitHub Calendar card */}
                <div style={{
                  padding: '20px 20px 16px', borderRadius: 16,
                  background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`,
                }}>
                  <GitHubCalendar />
                </div>

                {/* Evolution Mirror card */}
                <div style={{
                  padding: '20px 20px 16px', borderRadius: 16,
                  background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`,
                }}>
                  <EvolutionMirror />
                </div>

                {/* AI insight strip */}
                <div style={{
                  padding: '12px 16px', borderRadius: 12,
                  background: 'rgba(139,92,246,0.06)',
                  border: `1px solid rgba(139,92,246,0.28)`,
                  display: 'flex', alignItems: 'flex-start', gap: 10,
                }}>
                  <RobotOutlined style={{ color: '#8B5CF6', fontSize: 14, flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <Text style={{ color: '#8B5CF6', fontWeight: 700, fontSize: 10, letterSpacing: '0.1em', display: 'block', marginBottom: 4 }}>
                      ENGINE IA — ANÁLISE PESSOAL
                    </Text>
                    <Text style={{ color: TOKEN.textSec, fontSize: 11, lineHeight: 1.5 }}>
                      Você está {EVOLUTION_DATA[7].hoje - EVOLUTION_DATA[7].melhor}pts acima da sua melhor versão de 30 dias atrás.
                      Seu streak de {ATHLETE.streak} dias coloca você no top 12% da plataforma.
                      Continue o protocolo atual — os dados indicam supercompensação na janela ideal.
                    </Text>
                  </div>
                </div>

              </div>
            )}

            {/* ── HOJE TAB CONTENT ── */}
            {activeTab === 'hoje' && <>

            {/* Readiness Module */}
            <div style={{
              padding: '24px 20px', borderRadius: 16,
              background: TOKEN.bgCard,
              border: `1.5px solid ${isLow ? 'rgba(255,0,60,0.4)' : TOKEN.border}`,
              boxShadow: isLow ? '0 0 24px rgba(255,0,60,0.08)' : 'none',
              transition: 'all 0.3s ease',
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
                <div>
                  <Text style={{ color: TOKEN.textMut, fontSize: 10, letterSpacing: '0.14em', fontFamily: "'JetBrains Mono', monospace" }}>
                    RITUAL DE PRONTIDÃO
                  </Text>
                  <Title level={5} style={{ color: TOKEN.textPri, margin: '4px 0 0', fontWeight: 800 }}>
                    Como está sua bateria hoje?
                  </Title>
                </div>
                <Tooltip title="Este dado cruza sua percepção de esforço com sua recuperação biológica. Um único número honesto é mais preciso do que 3 sliders quando você está cansado.">
                  <QuestionCircleOutlined style={{ color: TOKEN.textMut, fontSize: 14, cursor: 'help', marginTop: 4 }} />
                </Tooltip>
              </div>

              {/* Battery value display */}
              <div style={{ textAlign: 'center', marginBottom: 16 }}>
                <div style={{
                  fontFamily: "'JetBrains Mono', monospace", fontWeight: 900,
                  fontSize: 72, lineHeight: 1, color: sliderColor,
                  textShadow: `0 0 30px ${sliderColor}66`,
                  transition: 'color 0.3s ease, text-shadow 0.3s ease',
                }}>
                  {battery}
                  <span style={{ fontSize: 28, fontWeight: 400, color: `${sliderColor}88`, marginLeft: 4 }}>%</span>
                </div>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '4px 12px', borderRadius: 20, marginTop: 8,
                  background: `${sliderColor}15`,
                  border: `1px solid ${sliderColor}55`,
                  transition: 'all 0.3s ease',
                }}>
                  <span style={{
                    width: 6, height: 6, borderRadius: '50%', background: sliderColor,
                    boxShadow: `0 0 6px ${sliderColor}`, flexShrink: 0,
                  }} />
                  <Text style={{ color: sliderColor, fontSize: 10, fontWeight: 800, letterSpacing: '0.12em' }}>
                    {readyLabel.text}
                  </Text>
                </div>
              </div>

              {/* Neon Slider */}
              <div style={{ padding: '0 8px' }}>
                <ConfigProvider theme={{
                  ...antdTheme,
                  token: { ...antdTheme.token, colorPrimary: sliderColor },
                  components: {
                    Slider: {
                      railBg:             TOKEN.bgSurface,
                      railHoverBg:        TOKEN.border,
                      trackBg:            sliderColor,
                      trackHoverBg:       sliderColor,
                      handleColor:        sliderColor,
                      handleActiveColor:  sliderColor,
                      dotActiveBorderColor: sliderColor,
                    },
                  },
                }}>
                  <Slider
                    min={0} max={100}
                    value={battery}
                    onChange={val => setBattery(val)}
                    tooltip={{ formatter: v => `${v}%` }}
                    style={{ margin: '0 0 8px' }}
                  />
                </ConfigProvider>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 10, color: TOKEN.colorPrimary, fontFamily: "'JetBrains Mono', monospace" }}>0%</Text>
                  <Text style={{ fontSize: 10, color: TOKEN.textMut,    fontFamily: "'JetBrains Mono', monospace" }}>50%</Text>
                  <Text style={{ fontSize: 10, color: TOKEN.green,      fontFamily: "'JetBrains Mono', monospace" }}>100%</Text>
                </div>
              </div>

              {battery < 50 && (
                <div style={{
                  marginTop: 16, padding: '10px 14px', borderRadius: 10,
                  background: 'rgba(255,0,60,0.08)', border: `1px solid rgba(255,0,60,0.3)`,
                }}>
                  <Text style={{ color: TOKEN.colorPrimary, fontSize: 11, fontWeight: 600 }}>
                    ⚠ Seu treinador foi notificado. O treino de hoje será ajustado automaticamente.
                  </Text>
                </div>
              )}

              <Button
                type="primary" size="large" block
                onClick={handleSubmit}
                disabled={submitted}
                style={{
                  marginTop: 20, borderRadius: 10, fontWeight: 700, fontSize: 13,
                  letterSpacing: '0.1em', height: 48,
                  background: submitted ? TOKEN.bgSurface : sliderColor,
                  borderColor: sliderColor,
                  boxShadow: submitted ? 'none' : `0 0 20px ${sliderColor}55`,
                  transition: 'all 0.3s ease',
                }}
              >
                {submitted ? '✓ CHECK-IN REGISTRADO' : 'CONFIRMAR CHECK-IN'}
              </Button>
            </div>

            {/* Mission Card */}
            <div style={{
              padding: '20px', borderRadius: 16,
              background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`,
              opacity: !submitted ? 0.6 : 1,
              transition: 'opacity 0.4s ease',
            }}>
              <Text style={{ color: TOKEN.textMut, fontSize: 10, letterSpacing: '0.14em', fontFamily: "'JetBrains Mono', monospace", display: 'block', marginBottom: 8 }}>
                {!submitted ? '🔒 COMPLETE O CHECK-IN PARA DESBLOQUEAR' : 'MISSÃO DE HOJE'}
              </Text>

              <Title level={4} style={{ color: TOKEN.textPri, margin: '0 0 4px', fontWeight: 900, letterSpacing: '0.04em' }}>
                {ATHLETE.workout.name}
              </Title>
              <Text style={{ color: TOKEN.textSec, fontSize: 12 }}>
                {ATHLETE.workout.focus}
              </Text>

              <div style={{ display: 'flex', gap: 16, margin: '16px 0' }}>
                {[
                  { label: 'Duração',    value: ATHLETE.workout.duration },
                  { label: 'Exercícios', value: `${ATHLETE.workout.exercises}` },
                  { label: 'RPE Alvo',   value: battery < 50 ? '6–7' : '8–9' },
                ].map(stat => (
                  <div key={stat.label} style={{
                    flex: 1, padding: '10px 0', textAlign: 'center',
                    borderRadius: 8, background: TOKEN.bgSurface,
                    border: `1px solid ${TOKEN.border}`,
                  }}>
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 18, color: TOKEN.textPri, lineHeight: 1 }}>
                      {stat.value}
                    </div>
                    <Text style={{ fontSize: 10, color: TOKEN.textMut }}>{stat.label}</Text>
                  </div>
                ))}
              </div>

              {/* INICIAR FORJA — the main CTA */}
              <Button
                type="primary" size="large" block
                disabled={!submitted}
                icon={<ThunderboltFilled />}
                onClick={() => navigate('/forge')}
                style={{
                  height: 56, borderRadius: 12,
                  fontWeight: 900, fontSize: 16, letterSpacing: '0.12em',
                  background: submitted ? TOKEN.colorPrimary : TOKEN.bgSurface,
                  borderColor: submitted ? TOKEN.colorPrimary : TOKEN.border,
                  color: submitted ? '#fff' : TOKEN.textMut,
                  boxShadow: submitted
                    ? `0 0 30px rgba(255,0,60,0.5), 0 4px 20px rgba(255,0,60,0.3)`
                    : 'none',
                  transition: 'all 0.3s ease',
                }}
              >
                INICIAR FORJA
              </Button>
            </div>

            </>}

            {/* Footer */}
            <Text style={{ textAlign: 'center', color: TOKEN.textMut, fontSize: 10, letterSpacing: '0.1em', fontFamily: "'JetBrains Mono', monospace" }}>
              LEADER FITNESS ENGINE v1.0 — PERFORMANCE POTENCIALIZADA POR IA
            </Text>

          </div>
        </Content>
      </Layout>
    </ConfigProvider>
  );
};

export default AthleteTerminal;
