import React, { useState } from 'react';
import {
  ConfigProvider, Layout, Typography, Button, Tag, Tooltip,
  Row, Col, Card, Progress, Divider,
} from 'antd';
import {
  ArrowLeftOutlined, ThunderboltOutlined, EditOutlined,
  QuestionCircleOutlined, TrophyOutlined, AlertOutlined,
  MessageOutlined, RobotOutlined, FireOutlined,
  CheckCircleFilled, CloseCircleFilled,
} from '@ant-design/icons';
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip as ReTooltip, ResponsiveContainer, Legend,
  ReferenceLine,
} from 'recharts';
import { motion } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { antdTheme, TOKEN } from '@/theme';
import {
  STUDENTS, GOAL_COLOR, LEVEL_CONFIG, STATUS_CONFIG, leaderScoreColor,
  type StudentFull,
} from '@/data/students';

const { Header, Content } = Layout;
const { Title, Text } = Typography;

// ─── Dual-axis chart tooltip ──────────────────────────────────────────────────

const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: TOKEN.bgCard, border: `1px solid ${TOKEN.border}`,
      borderRadius: 10, padding: '10px 14px',
    }}>
      <Text style={{ color: TOKEN.textMut, fontSize: 10, display: 'block', marginBottom: 6 }}>{label}</Text>
      {payload.map((p: any) => (
        <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: p.color, flexShrink: 0 }} />
          <Text style={{ color: TOKEN.textSec, fontSize: 11 }}>{p.name}:</Text>
          <Text style={{ color: p.color, fontWeight: 700, fontSize: 12, fontFamily: "'JetBrains Mono', monospace" }}>
            {p.value} kg
          </Text>
        </div>
      ))}
    </div>
  );
};

// ─── PSR Gauge ────────────────────────────────────────────────────────────────

const PSRGauge: React.FC<{
  label: string; value: number; max: number;
  color: string; tip: string; invert?: boolean;
}> = ({ label, value, max, color, tip, invert }) => {
  const pct      = Math.round((value / max) * 100);
  const good     = invert ? pct <= 40 : pct >= 60;
  const barColor = good ? color : (pct >= 40 ? TOKEN.yellow : TOKEN.colorPrimary);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Text style={{ color: TOKEN.textSec, fontSize: 12, fontWeight: 600 }}>{label}</Text>
          <Tooltip title={tip} overlayStyle={{ maxWidth: 260 }}>
            <QuestionCircleOutlined style={{ color: TOKEN.textMut, fontSize: 11, cursor: 'help' }} />
          </Tooltip>
        </div>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 16, color: barColor }}>
          {value}<span style={{ fontSize: 10, color: TOKEN.textMut, marginLeft: 2 }}>/{max}</span>
        </span>
      </div>
      <Progress
        percent={pct}
        showInfo={false}
        strokeColor={barColor}
        trailColor={TOKEN.bgPage}
        size={['100%', 6]}
        style={{ margin: 0 }}
      />
    </div>
  );
};

// ─── Bio Stat ─────────────────────────────────────────────────────────────────

const BioStat: React.FC<{ label: string; value: string; sub?: string; color?: string }> = ({
  label, value, sub, color = TOKEN.textPri,
}) => (
  <div style={{
    flex: 1, padding: '12px 14px', borderRadius: 10,
    background: TOKEN.bgPage, border: `1px solid ${TOKEN.border}`,
    textAlign: 'center',
  }}>
    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 22, color, lineHeight: 1 }}>
      {value}
    </div>
    {sub && <Text style={{ fontSize: 9, color: TOKEN.textMut, display: 'block', marginTop: 2 }}>{sub}</Text>}
    <Text style={{ fontSize: 10, color: TOKEN.textSec, display: 'block', marginTop: 4 }}>{label}</Text>
  </div>
);

// ─── Check-in Heatmap ─────────────────────────────────────────────────────────

const CheckinHeatmap: React.FC<{ checkins: typeof STUDENTS[0]['checkins'] }> = ({ checkins }) => (
  <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end' }}>
    {checkins.map((c, i) => {
      const bar      = c.done ? Math.round((c.recovery / 100) * 100) : 0;
      const barColor = !c.done ? TOKEN.border : bar >= 70 ? TOKEN.green : bar >= 40 ? TOKEN.yellow : TOKEN.colorPrimary;
      return (
        <Tooltip
          key={i}
          title={
            c.done
              ? `${c.day}: Sono ${c.sleep}/10 · Stress ${c.stress}/10 · Rec. ${c.recovery}%`
              : `${c.day}: Sem check-in`
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, cursor: 'help' }}>
            <div style={{
              width: 28, height: Math.max(8, bar * 0.6 + 8), borderRadius: 4,
              background: barColor, opacity: c.done ? 1 : 0.2,
              transition: 'height 0.3s ease',
              boxShadow: c.done && bar >= 70 ? `0 0 6px ${barColor}66` : 'none',
            }} />
            <Text style={{ fontSize: 9, color: TOKEN.textMut }}>{c.day}</Text>
            {c.done
              ? <CheckCircleFilled style={{ fontSize: 9, color: barColor }} />
              : <CloseCircleFilled style={{ fontSize: 9, color: TOKEN.textMut, opacity: 0.3 }} />
            }
          </div>
        </Tooltip>
      );
    })}
  </div>
);

// ─── Leader Score Ring ────────────────────────────────────────────────────────

interface ScoreRingProps {
  score: number;
  color: string;
  size?: number;
}

const LeaderScoreRing: React.FC<ScoreRingProps> = ({ score, color, size = 120 }) => {
  const pct    = Math.min(score / 1000, 1);
  const sw     = Math.round(size * 0.072);
  const r      = (size - sw) / 2 - 2;
  const circ   = 2 * Math.PI * r;
  const offset = circ * (1 - pct);
  const cx     = size / 2;
  const glowPx = 4 + pct * 20;
  const tier   =
    score >= 800 ? '👑 ELITE'   :
    score >= 600 ? '⚡ PRO'     :
    score >= 400 ? '🔵 RISING'  : '🌱 ROOKIE';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        {/* SVG ring — rotated so progress starts at 12 o'clock */}
        <svg
          width={size} height={size}
          style={{
            transform: 'rotate(-90deg)',
            filter: `drop-shadow(0 0 ${glowPx}px ${color}CC)`,
          }}
        >
          {/* Track */}
          <circle cx={cx} cy={cx} r={r} fill="none" stroke={color + '1A'} strokeWidth={sw} />
          {/* Progress arc */}
          <circle
            cx={cx} cy={cx} r={r}
            fill="none"
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)' }}
          />
        </svg>

        {/* Center text — unrotated, absolutely positioned */}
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

      {/* Tier pill */}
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

// ─── PR Club / Trophy System ──────────────────────────────────────────────────

interface Trophy {
  id:            string;
  tier:          'gold' | 'silver' | 'bronze' | 'purple' | 'blue';
  icon:          string;
  title:         string;
  value:         string;
  unlocked:      boolean;
  progress:      number;
  progressLabel: string;
}

const TROPHY_TIERS: Record<Trophy['tier'], { color: string; glow: string; bg: string }> = {
  gold:   { color: '#FFD700', glow: '0 0 18px rgba(255,215,0,0.55)',    bg: 'rgba(255,215,0,0.07)'   },
  silver: { color: '#C0C0C0', glow: '0 0 14px rgba(192,192,192,0.4)',   bg: 'rgba(192,192,192,0.05)' },
  bronze: { color: '#CD7F32', glow: '0 0 14px rgba(205,127,50,0.4)',    bg: 'rgba(205,127,50,0.05)'  },
  purple: { color: '#8B5CF6', glow: '0 0 14px rgba(139,92,246,0.45)',   bg: 'rgba(139,92,246,0.06)'  },
  blue:   { color: '#4488FF', glow: '0 0 14px rgba(68,136,255,0.45)',   bg: 'rgba(68,136,255,0.06)'  },
};

const buildTrophies = (s: StudentFull): Trophy[] => {
  const peakLoad      = Math.max(...s.history.map(h => h.maxLoad));
  const baseLoad      = s.history[0].maxLoad;
  const loadGainPct   = ((peakLoad - baseLoad) / baseLoad) * 100;
  const avgCompliance = Math.round(s.history.reduce((a, h) => a + h.compliance, 0) / s.history.length);

  return [
    {
      id: 'peak_load',
      tier: 'gold',
      icon: '🏋️',
      title: 'Recorde de Carga',
      value: `${peakLoad} kg`,
      unlocked: loadGainPct > 0,
      progress: Math.min(100, loadGainPct * 4),
      progressLabel: `+${loadGainPct.toFixed(1)}% vs semana 1 — meta: +25%`,
    },
    {
      id: 'streak',
      tier: 'silver',
      icon: '🔥',
      title: 'Guerreiro',
      value: `${s.streak}d`,
      unlocked: s.streak >= 7,
      progress: Math.min(100, (s.streak / 30) * 100),
      progressLabel: `${s.streak}/30 dias para Nível "Mestre"`,
    },
    {
      id: 'recovery',
      tier: 'purple',
      icon: '💜',
      title: 'Recuperação',
      value: `${s.recovery}%`,
      unlocked: s.recovery >= 80,
      progress: s.recovery,
      progressLabel: `Recuperação ${s.recovery}% — meta: ≥ 80%`,
    },
    {
      id: 'compliance',
      tier: 'blue',
      icon: '✅',
      title: 'Aderência',
      value: `${avgCompliance}%`,
      unlocked: avgCompliance >= 75,
      progress: avgCompliance,
      progressLabel: `Aderência média ${avgCompliance}% — meta: 75%`,
    },
    {
      id: 'lean',
      tier: 'bronze',
      icon: '⚡',
      title: 'Máquina Magra',
      value: `${s.bodyFat}%GC`,
      unlocked: s.bodyFat < 18,
      progress: Math.max(0, Math.min(100, ((25 - s.bodyFat) / 11) * 100)),
      progressLabel: `${s.bodyFat}% gordura corporal — meta: < 18%`,
    },
    {
      id: 'legend',
      tier: 'gold',
      icon: '👑',
      title: 'Lenda da Forja',
      value: s.leaderScore >= 800 ? `${s.leaderScore}` : '—',
      unlocked: s.leaderScore >= 800,
      progress: Math.min(100, (s.leaderScore / 800) * 100),
      progressLabel: `Leader Score ${s.leaderScore}/800`,
    },
  ];
};

const PRClub: React.FC<{ student: StudentFull }> = ({ student }) => {
  const trophies       = buildTrophies(student);
  const unlockedCount  = trophies.filter(t => t.unlocked).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

      {/* Section header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <TrophyOutlined style={{ color: TOKEN.yellow, fontSize: 14 }} />
          <Text style={{
            color: TOKEN.textSec, fontWeight: 700, fontSize: 11,
            textTransform: 'uppercase', letterSpacing: '0.1em',
          }}>
            Troféus de Performance
          </Text>
          <Tooltip title="Conquistas baseadas em dados reais do atleta. Troféus desbloqueados refletem marcos objetivos atingidos.">
            <QuestionCircleOutlined style={{ color: TOKEN.textMut, fontSize: 11, cursor: 'help' }} />
          </Tooltip>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 5,
          padding: '2px 10px', borderRadius: 20,
          background: 'rgba(255,215,0,0.07)', border: '1px solid rgba(255,215,0,0.22)',
        }}>
          <span style={{ fontSize: 11 }}>🏆</span>
          <Text style={{
            color: TOKEN.yellow, fontSize: 9, fontWeight: 800,
            fontFamily: "'JetBrains Mono', monospace",
          }}>
            {unlockedCount}/{trophies.length} DESBLOQUEADOS
          </Text>
        </div>
      </div>

      {/* Trophy grid — 6 columns */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8,
      }}>
        {trophies.map(t => {
          const tc = TROPHY_TIERS[t.tier];
          return (
            <Tooltip
              key={t.id}
              title={
                <div>
                  <div style={{ fontWeight: 700, marginBottom: 3 }}>{t.title}</div>
                  <div style={{ fontSize: 11, color: '#bbb', lineHeight: 1.4 }}>{t.progressLabel}</div>
                  {!t.unlocked && (
                    <div style={{ marginTop: 4, color: TOKEN.yellow, fontSize: 10 }}>
                      🔒 {Math.round(t.progress)}% concluído
                    </div>
                  )}
                </div>
              }
              overlayStyle={{ maxWidth: 230 }}
            >
              <div style={{
                padding: '14px 8px 12px', borderRadius: 12, textAlign: 'center',
                background: t.unlocked ? tc.bg : 'rgba(255,255,255,0.015)',
                border: `1.5px solid ${t.unlocked ? tc.color + '44' : TOKEN.border}`,
                boxShadow: t.unlocked ? tc.glow : 'none',
                opacity: t.unlocked ? 1 : 0.42,
                cursor: 'help', position: 'relative', overflow: 'hidden',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease',
              }}>
                {!t.unlocked && (
                  <span style={{
                    position: 'absolute', top: 5, right: 6,
                    fontSize: 8, opacity: 0.6,
                  }}>🔒</span>
                )}

                {/* Emoji icon */}
                <div style={{
                  fontSize: 22, lineHeight: 1, marginBottom: 7,
                  filter: t.unlocked
                    ? `drop-shadow(0 0 6px ${tc.color}88)`
                    : 'grayscale(1) opacity(0.5)',
                }}>
                  {t.icon}
                </div>

                {/* Title */}
                <Text style={{
                  fontSize: 9, fontWeight: 700, lineHeight: 1.2,
                  color: t.unlocked ? tc.color : TOKEN.textMut,
                  display: 'block', marginBottom: 5,
                }}>
                  {t.title}
                </Text>

                {/* Value or progress bar */}
                {t.unlocked ? (
                  <span style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontWeight: 900, fontSize: 13, color: tc.color,
                    textShadow: `0 0 8px ${tc.color}77`,
                    display: 'block', lineHeight: 1,
                  }}>
                    {t.value}
                  </span>
                ) : (
                  <div>
                    <div style={{
                      height: 3, borderRadius: 2,
                      background: TOKEN.border, overflow: 'hidden', marginBottom: 3,
                    }}>
                      <div style={{
                        height: '100%', borderRadius: 2,
                        width: `${t.progress}%`, background: tc.color,
                        transition: 'width 0.6s ease',
                      }} />
                    </div>
                    <Text style={{
                      fontSize: 8, color: TOKEN.textMut,
                      fontFamily: "'JetBrains Mono', monospace",
                    }}>
                      {Math.round(t.progress)}%
                    </Text>
                  </div>
                )}
              </div>
            </Tooltip>
          );
        })}
      </div>
    </div>
  );
};

// ─── StudentProfile Page ──────────────────────────────────────────────────────

const StudentProfile: React.FC = () => {
  const { id }   = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [msgSent, setMsgSent] = useState(false);

  const student = STUDENTS.find(s => s.id === id);

  if (!student) {
    return (
      <ConfigProvider theme={antdTheme}>
        <Layout style={{ minHeight: '100vh', background: TOKEN.bgPage, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Text style={{ color: TOKEN.textMut, fontSize: 18, display: 'block' }}>Atleta não encontrado.</Text>
            <Button type="primary" onClick={() => navigate('/students')} style={{ marginTop: 16 }}>
              Voltar ao Roster
            </Button>
          </div>
        </Layout>
      </ConfigProvider>
    );
  }

  const s          = student;
  const lc         = LEVEL_CONFIG[s.level];
  const sc         = STATUS_CONFIG[s.status];
  const goalColor  = GOAL_COLOR[s.goal];
  const scoreColor = leaderScoreColor(s.leaderScore);
  const bmi        = (s.weight / Math.pow(s.height / 100, 2)).toFixed(1);

  // Trend calculation
  const firstLoad  = s.history[0].maxLoad;
  const lastLoad   = s.history[s.history.length - 1].maxLoad;
  const loadDelta  = ((lastLoad - firstLoad) / firstLoad * 100).toFixed(1);
  const firstW     = s.history[0].weight;
  const lastW      = s.history[s.history.length - 1].weight;
  const weightDelta = (lastW - firstW).toFixed(1);

  return (
    <ConfigProvider theme={antdTheme}>
      <Layout style={{ minHeight: '100vh', background: TOKEN.bgPage }}>

        {/* ── HEADER ── */}
        <Header style={{
          background: TOKEN.bgSurface, borderBottom: `1px solid ${TOKEN.border}`,
          padding: '0 24px', height: 56,
          display: 'flex', alignItems: 'center', gap: 12,
          position: 'sticky', top: 0, zIndex: 100,
        }}>
          <Button
            type="text" icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/students')}
            style={{ color: TOKEN.textSec }}
          />
          <Text style={{ color: TOKEN.textMut, fontSize: 11 }}>Gestão de Atletas</Text>
          <Text style={{ color: TOKEN.textMut, fontSize: 11 }}>›</Text>
          <Text style={{ color: TOKEN.textPri, fontWeight: 600, fontSize: 12 }}>{s.name}</Text>
          <div style={{ flex: 1 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 20, background: 'rgba(50,203,99,0.08)', border: `1px solid ${TOKEN.green}` }}>
            <RobotOutlined style={{ color: TOKEN.green, fontSize: 11 }} />
            <Text style={{ color: TOKEN.green, fontSize: 9, fontWeight: 700, letterSpacing: '0.1em' }}>ENGINE IA: ATIVA</Text>
          </div>
        </Header>

        <Content style={{ padding: 24 }}>

          {/* ── HERO SECTION ── */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              padding: '28px 32px', borderRadius: 20, marginBottom: 24,
              background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`,
              display: 'flex', alignItems: 'center', gap: 28, flexWrap: 'wrap',
              position: 'relative', overflow: 'hidden',
            }}
          >
            {/* Background accent */}
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, height: 3,
              background: `linear-gradient(90deg, ${lc.color}, ${goalColor})`,
            }} />
            <div style={{
              position: 'absolute', top: -40, right: -40,
              width: 160, height: 160, borderRadius: '50%',
              background: `radial-gradient(circle, ${lc.color}0D, transparent 70%)`,
              pointerEvents: 'none',
            }} />

            {/* Avatar */}
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <div style={{
                width: 88, height: 88, borderRadius: '50%',
                background: `radial-gradient(circle at 35% 30%, ${lc.color}33, ${TOKEN.bgPage})`,
                border: `3px solid ${lc.color}`,
                boxShadow: lc.glow,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 900, fontSize: 28, color: lc.color }}>
                  {s.initials}
                </span>
              </div>
              {s.status === 'alerta' && (
                <div style={{
                  position: 'absolute', bottom: 2, right: 2,
                  width: 18, height: 18, borderRadius: '50%',
                  background: TOKEN.colorPrimary, border: `2px solid ${TOKEN.bgCard}`,
                  boxShadow: `0 0 10px ${TOKEN.colorPrimary}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <AlertOutlined style={{ color: '#fff', fontSize: 9 }} />
                </div>
              )}
            </div>

            {/* Name + meta */}
            <div style={{ flex: 1, minWidth: 200 }}>
              <Text style={{ color: TOKEN.textMut, fontSize: 10, letterSpacing: '0.16em', fontFamily: "'JetBrains Mono', monospace" }}>
                ATLETA LÍDER FITNESS
              </Text>
              <Title level={2} style={{ color: TOKEN.textPri, margin: '4px 0 8px', fontWeight: 900, letterSpacing: '0.04em', lineHeight: 1 }}>
                {s.name.toUpperCase()}
              </Title>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{
                  fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 20,
                  background: lc.color + '18', border: `1px solid ${lc.color}55`,
                  color: lc.color, fontFamily: "'JetBrains Mono', monospace",
                }}>
                  {lc.label}
                </span>
                <Tag style={{
                  background: goalColor + '18', borderColor: goalColor + '55',
                  color: goalColor, fontWeight: 700, fontSize: 10,
                }}>
                  {s.goal.toUpperCase()}
                </Tag>
                <div style={{
                  padding: '3px 10px', borderRadius: 20,
                  background: sc.bg, border: `1px solid ${sc.color}44`,
                  display: 'flex', alignItems: 'center', gap: 5,
                }}>
                  <span style={{ width: 5, height: 5, borderRadius: '50%', background: sc.color, boxShadow: `0 0 4px ${sc.color}` }} />
                  <Text style={{ color: sc.color, fontWeight: 700, fontSize: 9, letterSpacing: '0.08em' }}>
                    {sc.label.toUpperCase()}
                  </Text>
                </div>
                {s.streak > 0 && (
                  <Text style={{ color: s.streak >= 30 ? TOKEN.yellow : TOKEN.green, fontSize: 12, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>
                    🔥 {s.streak} dias
                  </Text>
                )}
              </div>
            </div>

            {/* Leader Score Ring */}
            <Tooltip title="Pontuação composta que cruza consistência de treino, qualidade de recuperação e progressão de carga. Este dado é o reflexo mais honesto da performance do atleta.">
              <div style={{ flexShrink: 0, cursor: 'help' }}>
                <LeaderScoreRing score={s.leaderScore} color={scoreColor} size={128} />
              </div>
            </Tooltip>

            {/* Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0 }}>
              <Button
                type="primary" icon={<ThunderboltOutlined />}
                onClick={() => navigate(`/forge-builder?student=${s.id}`)}
                style={{
                  fontWeight: 700, fontSize: 11, letterSpacing: '0.06em',
                  boxShadow: `0 0 16px rgba(255,0,60,0.3)`,
                }}
              >
                EDITAR NA FORJA
              </Button>
              <Button
                icon={<MessageOutlined />}
                disabled={msgSent}
                onClick={() => setMsgSent(true)}
                style={{
                  fontWeight: 700, fontSize: 11,
                  borderColor: TOKEN.border, color: msgSent ? TOKEN.green : TOKEN.textSec,
                  background: 'transparent',
                }}
              >
                {msgSent ? '✓ Mensagem enviada' : 'Enviar mensagem'}
              </Button>
            </div>
          </motion.div>

          {/* ── COACH NOTE ── */}
          {s.note && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              style={{
                padding: '10px 16px', borderRadius: 10, marginBottom: 20,
                background: s.status === 'alerta' ? 'rgba(255,0,60,0.06)' : 'rgba(139,92,246,0.06)',
                border: `1px solid ${s.status === 'alerta' ? 'rgba(255,0,60,0.3)' : 'rgba(139,92,246,0.3)'}`,
                display: 'flex', alignItems: 'center', gap: 10,
              }}
            >
              <RobotOutlined style={{ color: s.status === 'alerta' ? TOKEN.colorPrimary : '#8B5CF6', fontSize: 14, flexShrink: 0 }} />
              <Text style={{ color: TOKEN.textSec, fontSize: 12 }}>
                <strong style={{ color: TOKEN.textPri }}>Nota do Treinador:</strong> {s.note}
              </Text>
            </motion.div>
          )}

          {/* ── BENTO GRID ── */}
          <Row gutter={[16, 16]}>

            {/* LEFT COLUMN */}
            <Col xs={24} xl={8}>
              <Row gutter={[16, 16]}>

                {/* PSR Card */}
                <Col span={24}>
                  <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}>
                    <Card
                      style={{ background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`, borderRadius: 14 }}
                      styles={{ body: { padding: '16px 20px' } }}
                      title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <FireOutlined style={{ color: TOKEN.colorPrimary, fontSize: 14 }} />
                          <Text style={{ color: TOKEN.textPri, fontWeight: 700, fontSize: 13 }}>
                            Bio-Feedback PSR
                          </Text>
                          <Tooltip title="Prontidão, Sono e Recuperação — os três pilares do estado biológico do atleta. São os inputs que alimentam o Auto-RPE da Forja.">
                            <QuestionCircleOutlined style={{ color: TOKEN.textMut, fontSize: 12, cursor: 'help' }} />
                          </Tooltip>
                        </div>
                      }
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <PSRGauge
                          label="Qualidade do Sono"
                          value={s.sleep} max={10} color={TOKEN.green}
                          tip="Sono reportado no último check-in (1–10). Abaixo de 5 compromete a síntese proteica e recuperação muscular em até 40%."
                        />
                        <PSRGauge
                          label="Nível de Stress"
                          value={s.stress} max={10} color={TOKEN.colorPrimary}
                          tip="Stress percebido (1–10). Valores acima de 6 elevam o cortisol, inibindo o anabolismo e aumentando o risco de lesão."
                          invert
                        />
                        <PSRGauge
                          label="Recuperação Geral"
                          value={s.recovery} max={100} color="#8B5CF6"
                          tip="Score composto calculado pela IA cruzando sono, stress e histórico de RPE. Abaixo de 40 indica overreaching."
                        />
                      </div>
                    </Card>
                  </motion.div>
                </Col>

                {/* Composição Corporal */}
                <Col span={24}>
                  <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                    <Card
                      style={{ background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`, borderRadius: 14 }}
                      styles={{ body: { padding: '16px 20px' } }}
                      title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <TrophyOutlined style={{ color: '#8B5CF6', fontSize: 14 }} />
                          <Text style={{ color: TOKEN.textPri, fontWeight: 700, fontSize: 13 }}>Composição Corporal</Text>
                        </div>
                      }
                    >
                      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                        <BioStat label="Peso"       value={`${s.weight}`} sub="kg"  color={TOKEN.textPri} />
                        <BioStat label="% Gordura"  value={`${s.bodyFat}`} sub="%"  color={s.bodyFat > 25 ? TOKEN.colorPrimary : s.bodyFat > 18 ? TOKEN.yellow : TOKEN.green} />
                        <BioStat label="Massa Magra" value={`${s.leanMass}`} sub="kg" color="#8B5CF6" />
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <BioStat label="Altura"  value={`${s.height}`} sub="cm" />
                        <BioStat label="Idade"   value={`${s.age}`}    sub="anos" />
                        <Tooltip title="Índice de Massa Corporal. Referência: 18.5–24.9 normal. Use com cautela em atletas com alta massa magra.">
                          <div style={{ flex: 1 }}>
                            <BioStat
                              label="IMC"
                              value={bmi}
                              color={parseFloat(bmi) > 27 ? TOKEN.yellow : TOKEN.green}
                            />
                          </div>
                        </Tooltip>
                      </div>
                    </Card>
                  </motion.div>
                </Col>

              </Row>
            </Col>

            {/* CENTER COLUMN — Evolution Charts */}
            <Col xs={24} xl={10}>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <Card
                  style={{ background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`, borderRadius: 14, height: '100%' }}
                  styles={{ body: { padding: '0 20px 20px' } }}
                  title={
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Text style={{ color: TOKEN.textPri, fontWeight: 700, fontSize: 13 }}>Evolução 8 Semanas</Text>
                        <Tooltip title="Cruzamento da composição corporal (peso total) com a progressão de força (carga máxima no principal composto). O padrão ideal: peso estável ou caindo enquanto a carga sobe.">
                          <QuestionCircleOutlined style={{ color: TOKEN.textMut, fontSize: 12, cursor: 'help' }} />
                        </Tooltip>
                      </div>
                      <div style={{ display: 'flex', gap: 12 }}>
                        <Tooltip title="Variação de carga máxima em 8 semanas">
                          <Text style={{
                            fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 12,
                            color: parseFloat(loadDelta) >= 0 ? TOKEN.green : TOKEN.colorPrimary,
                          }}>
                            {parseFloat(loadDelta) >= 0 ? '▲' : '▼'} {Math.abs(parseFloat(loadDelta))}% carga
                          </Text>
                        </Tooltip>
                        <Tooltip title="Variação de peso corporal em 8 semanas">
                          <Text style={{
                            fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 12,
                            color: parseFloat(weightDelta) < 0 ? TOKEN.green : TOKEN.yellow,
                          }}>
                            {parseFloat(weightDelta) >= 0 ? '+' : ''}{weightDelta}kg peso
                          </Text>
                        </Tooltip>
                      </div>
                    </div>
                  }
                >
                  {/* Dual Y-axis chart */}
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={s.history} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={TOKEN.borderSubtle} vertical={false} />
                      <XAxis
                        dataKey="week"
                        tick={{ fill: TOKEN.textMut, fontSize: 9, fontFamily: "'JetBrains Mono', monospace" }}
                        axisLine={false} tickLine={false}
                      />
                      <YAxis
                        yAxisId="weight"
                        orientation="left"
                        tick={{ fill: TOKEN.textMut, fontSize: 9 }}
                        axisLine={false} tickLine={false}
                        domain={['auto', 'auto']}
                      />
                      <YAxis
                        yAxisId="load"
                        orientation="right"
                        tick={{ fill: TOKEN.textMut, fontSize: 9 }}
                        axisLine={false} tickLine={false}
                        domain={['auto', 'auto']}
                      />
                      <ReTooltip content={<ChartTooltip />} cursor={{ stroke: TOKEN.border }} />
                      <Legend
                        iconType="circle" iconSize={7}
                        wrapperStyle={{ fontSize: 10, color: TOKEN.textSec, paddingTop: 10 }}
                      />
                      <Line
                        yAxisId="weight" type="monotone" dataKey="weight" name="Peso Corporal"
                        stroke="#4488FF" strokeWidth={2.5} dot={{ fill: '#4488FF', r: 3 }}
                        activeDot={{ r: 5, fill: '#4488FF' }}
                      />
                      <Line
                        yAxisId="load" type="monotone" dataKey="maxLoad" name="Carga Máxima"
                        stroke="#8B5CF6" strokeWidth={2.5} dot={{ fill: '#8B5CF6', r: 3 }}
                        activeDot={{ r: 5, fill: '#8B5CF6' }}
                        strokeDasharray="0"
                      />
                    </LineChart>
                  </ResponsiveContainer>

                  <Divider style={{ borderColor: TOKEN.border, margin: '12px 0' }} />

                  {/* Compliance mini chart */}
                  <div style={{ marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Text style={{ color: TOKEN.textSec, fontSize: 11, fontWeight: 600 }}>Aderência ao Treino</Text>
                    <Tooltip title="Percentual de treinos realizados vs planejados em cada semana. Abaixo de 70% indica problema de adesão ou sobrecarga.">
                      <QuestionCircleOutlined style={{ color: TOKEN.textMut, fontSize: 11, cursor: 'help' }} />
                    </Tooltip>
                  </div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end', height: 40 }}>
                    {s.history.map((h, i) => {
                      const barH  = Math.max(4, (h.compliance / 100) * 36);
                      const color = h.compliance >= 80 ? TOKEN.green : h.compliance >= 60 ? TOKEN.yellow : TOKEN.colorPrimary;
                      return (
                        <Tooltip key={i} title={`${h.week}: ${h.compliance}% de aderência`}>
                          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, cursor: 'help' }}>
                            <div style={{
                              width: '100%', height: barH, borderRadius: '3px 3px 0 0',
                              background: color, opacity: 0.8,
                              boxShadow: h.compliance >= 80 ? `0 0 6px ${color}55` : 'none',
                            }} />
                          </div>
                        </Tooltip>
                      );
                    })}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                    <Text style={{ fontSize: 8, color: TOKEN.textMut, fontFamily: "'JetBrains Mono', monospace" }}>S-7</Text>
                    <Text style={{ fontSize: 8, color: TOKEN.textMut, fontFamily: "'JetBrains Mono', monospace" }}>HOJE</Text>
                  </div>
                </Card>
              </motion.div>
            </Col>

            {/* RIGHT COLUMN */}
            <Col xs={24} xl={6}>
              <Row gutter={[16, 16]}>

                {/* Treino Ativo */}
                <Col span={24}>
                  <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}>
                    <Card
                      style={{
                        background: TOKEN.bgCard, borderRadius: 14, overflow: 'hidden',
                        border: `1.5px solid ${TOKEN.colorPrimary}44`,
                        boxShadow: `0 0 20px rgba(255,0,60,0.06)`,
                      }}
                      styles={{ body: { padding: '16px 20px' } }}
                    >
                      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${TOKEN.colorPrimary}, #8B5CF6)` }} />

                      <Text style={{ color: TOKEN.textMut, fontSize: 9, letterSpacing: '0.14em', fontFamily: "'JetBrains Mono', monospace", display: 'block', marginBottom: 8 }}>
                        TREINO ATIVO
                      </Text>
                      <Text style={{ color: TOKEN.textPri, fontWeight: 900, fontSize: 14, display: 'block', marginBottom: 4, lineHeight: 1.3, letterSpacing: '0.02em' }}>
                        {s.plan}
                      </Text>
                      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                        <Tag style={{ background: goalColor + '15', borderColor: goalColor + '44', color: goalColor, fontSize: 9, fontWeight: 700 }}>
                          {s.goal.toUpperCase()}
                        </Tag>
                        <Tag style={{ background: TOKEN.bgPage, borderColor: TOKEN.border, color: TOKEN.textSec, fontSize: 9 }}>
                          RPE ALVO: {s.recovery < 50 ? '6–7' : '8–9'}
                        </Tag>
                      </div>

                      <Button
                        type="primary" block
                        icon={<ThunderboltOutlined />}
                        onClick={() => navigate(`/forge-builder?student=${s.id}`)}
                        style={{
                          height: 44, borderRadius: 10, fontWeight: 900,
                          fontSize: 12, letterSpacing: '0.1em',
                          boxShadow: `0 0 20px rgba(255,0,60,0.4)`,
                        }}
                      >
                        EDITAR NA FORJA
                      </Button>
                    </Card>
                  </motion.div>
                </Col>

                {/* Check-in Heatmap */}
                <Col span={24}>
                  <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                    <Card
                      style={{ background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`, borderRadius: 14 }}
                      styles={{ body: { padding: '16px 20px' } }}
                      title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Text style={{ color: TOKEN.textPri, fontWeight: 700, fontSize: 13 }}>Check-ins (7 dias)</Text>
                          <Tooltip title="Histórico de check-ins diários. Barras mais altas = maior recuperação. Vermelho = estado crítico. Cinza = sem check-in.">
                            <QuestionCircleOutlined style={{ color: TOKEN.textMut, fontSize: 12, cursor: 'help' }} />
                          </Tooltip>
                        </div>
                      }
                    >
                      <CheckinHeatmap checkins={s.checkins} />
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
                        <Text style={{ fontSize: 10, color: TOKEN.textSec }}>
                          {s.checkins.filter(c => c.done).length}/7 check-ins
                        </Text>
                        <Text style={{
                          fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 10,
                          color: s.checkins.filter(c => c.done).length >= 5 ? TOKEN.green :
                                 s.checkins.filter(c => c.done).length >= 3 ? TOKEN.yellow : TOKEN.colorPrimary,
                        }}>
                          {Math.round((s.checkins.filter(c => c.done).length / 7) * 100)}% CONSISTÊNCIA
                        </Text>
                      </div>
                    </Card>
                  </motion.div>
                </Col>

                {/* AI Insight */}
                <Col span={24}>
                  <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}>
                    <Card
                      style={{
                        background: 'rgba(139,92,246,0.05)', borderRadius: 14,
                        border: `1.5px solid rgba(139,92,246,0.3)`,
                      }}
                      styles={{ body: { padding: '14px 16px' } }}
                    >
                      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                        <RobotOutlined style={{ color: '#8B5CF6', fontSize: 16, flexShrink: 0, marginTop: 2 }} />
                        <div>
                          <Text style={{ color: '#8B5CF6', fontWeight: 700, fontSize: 11, letterSpacing: '0.08em', display: 'block', marginBottom: 4 }}>
                            INSIGHT DA ENGINE IA
                          </Text>
                          <Text style={{ color: TOKEN.textSec, fontSize: 11, lineHeight: 1.5 }}>
                            {s.status === 'alerta'
                              ? `RPE médio acima de ${s.rpe}/10 com recuperação em ${s.recovery}%. Reduzir volume em 15–20% esta semana. Priorizar compostos leves e mobilidade.`
                              : s.status === 'inativo'
                              ? `Atleta inativo há mais de 7 dias. Enviar mensagem de reengajamento. Sugerido: protocolo de retorno progressivo (Semanas 1–2 em 60% do volume anterior).`
                              : `Evolução de carga de ${loadDelta}% em 8 semanas. Padrão consistente com ${s.goal}. Manter progressão atual e revisar carga nos compostos na próxima sessão.`
                            }
                          </Text>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                </Col>

              </Row>
            </Col>

          </Row>

          {/* ── PR CLUB ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            style={{ marginTop: 16 }}
          >
            <Card
              style={{
                background: TOKEN.bgCard,
                border: `1.5px solid ${TOKEN.border}`,
                borderRadius: 16,
              }}
              styles={{ body: { padding: '20px 24px' } }}
            >
              <PRClub student={s} />
            </Card>
          </motion.div>

        </Content>
      </Layout>
    </ConfigProvider>
  );
};

export default StudentProfile;
