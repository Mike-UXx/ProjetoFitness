import React, { useState } from 'react';
import {
  ConfigProvider, Layout, Menu, Row, Col, Card, Typography,
  Badge, Button, Avatar, Tag, Input, Space,
  Tooltip, Divider, Select, Slider,
} from 'antd';
import {
  DashboardOutlined, TeamOutlined, ThunderboltOutlined,
  AppleOutlined, DollarOutlined, BellOutlined, SearchOutlined,
  ArrowRightOutlined, RiseOutlined, FallOutlined,
  CheckCircleOutlined, ExclamationCircleOutlined, RobotOutlined,
  LogoutOutlined, MessageOutlined, EditOutlined,
  QuestionCircleOutlined, TrophyOutlined, AlertOutlined,
  WarningOutlined, StarFilled, FileTextOutlined,
  ClockCircleOutlined, ThunderboltFilled,
} from '@ant-design/icons';
import {
  LineChart, Line, XAxis, YAxis, ResponsiveContainer,
  Tooltip as ReTooltip, PieChart, Pie, Cell,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { antdTheme, TOKEN } from '@/theme';

const { Sider, Header, Content } = Layout;
const { Title, Text } = Typography;

// ─── Types ────────────────────────────────────────────────────────────────────

type AlertLevel = 'critical' | 'warning' | 'ok';
type AthleteGroup = 'all' | 'beginners' | 'intermediate' | 'advanced';

interface Athlete {
  id:               string;
  name:             string;
  initials:         string;
  rpe:              number;
  sleep:            number;
  energy:           number;
  soreness:         number;
  status:           AlertLevel;
  tag:              string;
  lastSeen:         string;
  plan:             string;
  group:            AthleteGroup;
  strengthProgress: number;
  recoveryScore:    number;
  proteinHit:       boolean;
  streak:           number; // training days in a row
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const ATHLETES: Athlete[] = [
  { id:'1', name:'Lucas Mendes',   initials:'LM', rpe:10, sleep:2, energy:1, soreness:5, status:'critical', tag:'FALHA TOTAL',      lastSeen:'2min',  plan:'Hipertrofia A', group:'advanced',     strengthProgress:1.2, recoveryScore:18, proteinHit:false, streak:3  },
  { id:'2', name:'Carla Souza',    initials:'CS', rpe:9,  sleep:3, energy:2, soreness:4, status:'critical', tag:'SOBRETREINAMENTO', lastSeen:'5min',  plan:'Definição Pro', group:'intermediate', strengthProgress:2.8, recoveryScore:24, proteinHit:true,  streak:21 },
  { id:'3', name:'Diego Ferreira', initials:'DF', rpe:7,  sleep:4, energy:3, soreness:3, status:'warning',  tag:'MONITORAR',        lastSeen:'12min', plan:'Força Max',     group:'advanced',     strengthProgress:4.1, recoveryScore:52, proteinHit:true,  streak:9  },
  { id:'4', name:'Ana Rodrigues',  initials:'AR', rpe:5,  sleep:5, energy:4, soreness:1, status:'ok',       tag:'OK',               lastSeen:'1h',    plan:'Hipertrofia B', group:'intermediate', strengthProgress:6.7, recoveryScore:88, proteinHit:true,  streak:34 },
  { id:'5', name:'Marcos Lima',    initials:'ML', rpe:6,  sleep:4, energy:4, soreness:2, status:'ok',       tag:'OK',               lastSeen:'45min', plan:'Resistência',   group:'beginners',    strengthProgress:5.3, recoveryScore:74, proteinHit:false, streak:7  },
  { id:'6', name:'Beatriz Rocha',  initials:'BR', rpe:4,  sleep:5, energy:5, soreness:1, status:'ok',       tag:'AUGE',             lastSeen:'30min', plan:'Definição Pro', group:'advanced',     strengthProgress:8.4, recoveryScore:96, proteinHit:true,  streak:56 },
];

// Sparkline data: Lucas RPE↑ + Sono↓ (last 7 sessions)
const LUCAS_SPARK = [
  { d: 'D-6', rpe: 5, sono: 5 },
  { d: 'D-5', rpe: 6, sono: 4 },
  { d: 'D-4', rpe: 6, sono: 4 },
  { d: 'D-3', rpe: 7, sono: 3 },
  { d: 'D-2', rpe: 8, sono: 3 },
  { d: 'D-1', rpe: 9, sono: 2 },
  { d: 'Hoje', rpe: 10, sono: 2 },
];

// Finance data
const FINANCE = {
  monthly:    'R$ 12.400',
  growth:     '+8,3%',
  active:     18,
  expiring:   3,
  overdue:    1,
};

const KPIS = [
  {
    label:   'RPE Médio',
    value:   '7.4',
    delta:   '+0.8',
    up:      true,
    color:   TOKEN.yellow,
    tooltip: 'Percepção de Esforço média do grupo hoje (Escala Borg 1–10). Valores acima de 8 indicam risco de overtraining acumulado.',
  },
  {
    label:   'Sono Médio',
    value:   '3.8',
    delta:   '-0.5',
    up:      false,
    color:   TOKEN.colorPrimary,
    tooltip: 'Média de qualidade de sono reportada (escala 1–5). Sono abaixo de 3 compromete recuperação e performance. Ação recomendada.',
  },
  {
    label:   'Em Alerta',
    value:   '2',
    delta:   '',
    up:      false,
    color:   TOKEN.colorPrimary,
    tooltip: 'Atletas com RPE > 8 combinado com Sono < 3 ou Energia < 2. Requerem ajuste imediato de carga ou dia de recuperação.',
  },
  {
    label:   'Conformidade',
    value:   '76%',
    delta:   '-6%',
    up:      false,
    color:   TOKEN.green,
    tooltip: 'Percentual de treinos executados vs planejados esta semana. Abaixo de 70% indica problema de adesão ou sobrecarga.',
  },
];

const GROUP_OPTIONS = [
  { value: 'all',          label: 'Todos os grupos' },
  { value: 'beginners',    label: 'Iniciantes' },
  { value: 'intermediate', label: 'Intermediários' },
  { value: 'advanced',     label: 'Avançados' },
];

const VOLUME_ADJUSTMENTS = ['-20%', '-10%', '=', '+10%', '+20%'];

// ─── MetricTitle ──────────────────────────────────────────────────────────────

const MetricTitle: React.FC<{ label: string; tip: string; size?: number }> = ({ label, tip, size = 11 }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
    <Text style={{
      color: TOKEN.textSec, fontWeight: 700, fontSize: size,
      textTransform: 'uppercase', letterSpacing: '0.1em',
      fontFamily: 'Inter, sans-serif',
    }}>
      {label}
    </Text>
    <Tooltip
      title={<span style={{ fontSize: 12, lineHeight: 1.5 }}>{tip}</span>}
      overlayStyle={{ maxWidth: 280 }}
    >
      <QuestionCircleOutlined style={{ color: TOKEN.textMut, fontSize: 11, cursor: 'help' }} />
    </Tooltip>
  </span>
);

// ─── Intervention System — Types & Data ──────────────────────────────────────

interface TriggerCondition {
  metric:   string;   // "RPE", "HRV", "Sono"
  delta:    string;   // "↑ +100%", "↓ -25%"
  detail:   string;   // tooltip: specific condition that fired
  severity: 'high' | 'med';
}

interface QuickAction {
  id:           string;
  label:        string;
  confirmLabel: string;
  variant:      'danger' | 'safe' | 'neutral';
}

interface AlertCard {
  id:            string;
  name:          string;
  initials:      string;
  badge:         string;
  badgeColor:    string;
  severity:      'critical' | 'warning' | 'success';
  summary:       string;
  triggers:      TriggerCondition[];
  aiConfidence:  number;   // 0–100
  lastDataDays:  number;   // days since last athlete data submission
  actions:       QuickAction[];
  showSparkline: boolean;
}

const INTERVENTION_ALERTS: AlertCard[] = [
  {
    id: 'lucas', name: 'Lucas Mendes', initials: 'LM',
    badge: '🚩 RISCO DE LESÃO', badgeColor: TOKEN.colorPrimary,
    severity: 'critical',
    summary: 'Padrão clínico pré-lesão detectado — divergência severa entre carga e recuperação.',
    triggers: [
      { metric: 'RPE',  delta: '↑ +100%', detail: '3 sessões seguidas de RPE > 9 (atual: 10)',   severity: 'high' },
      { metric: 'HRV',  delta: '↓ -25%',  detail: 'Queda de 25% no HRV vs linha de base 90d',    severity: 'high' },
      { metric: 'Sono', delta: '↓ -60%',  detail: 'Qualidade de sono caiu de 5→2 em 7 sessões',  severity: 'high' },
    ],
    aiConfidence: 91,
    lastDataDays: 0,
    showSparkline: true,
    actions: [
      { id: 'reduce',  label: 'Reduzir Carga 15%',     confirmLabel: '✓ Carga reduzida — treino do Lucas foi atualizado',   variant: 'danger'  },
      { id: 'cardio',  label: 'Substituir por Cardio',  confirmLabel: '✓ Cardio leve aplicado — treino do Lucas foi atualizado', variant: 'safe' },
    ],
  },
  {
    id: 'diego', name: 'Diego Ferreira', initials: 'DF',
    badge: '⚠ MONITORAR', badgeColor: TOKEN.yellow,
    severity: 'warning',
    summary: 'Recuperação em queda há 3 dias. Sem intervenção pode escalar para risco.',
    triggers: [
      { metric: 'Energia', delta: '↓ -40%', detail: '2 sessões consecutivas com energia < 3/5',   severity: 'med' },
      { metric: 'Stress',  delta: '↑ +30%', detail: 'Stress acima da média histórica dos últimos 30d', severity: 'med' },
    ],
    aiConfidence: 34,
    lastDataDays: 9,
    showSparkline: false,
    actions: [
      { id: 'deload', label: 'Aplicar Semana de Deload', confirmLabel: '✓ Deload agendado — próxima semana',   variant: 'safe'    },
      { id: 'checkin', label: 'Solicitar Check-in',      confirmLabel: '✓ Notificação enviada ao atleta',      variant: 'neutral' },
    ],
  },
  {
    id: 'carla', name: 'Carla Souza', initials: 'CS',
    badge: '⭐ NOVO PR', badgeColor: TOKEN.yellow,
    severity: 'success',
    summary: 'Supino: 62kg → 67,5kg  •  +8,9% de progressão semanal.',
    triggers: [
      { metric: 'Força',       delta: '↑ +8.9%', detail: 'Novo PR no Supino Reto — confirmado em 2 séries',   severity: 'med' },
      { metric: 'Recuperação', delta: '↑ 84%',   detail: 'Melhor índice de recuperação do grupo esta semana', severity: 'med' },
    ],
    aiConfidence: 88,
    lastDataDays: 0,
    showSparkline: false,
    actions: [
      { id: 'congrats',  label: '⭐ Parabenizar Atleta', confirmLabel: '✓ Mensagem de parabéns enviada',       variant: 'neutral' },
      { id: 'increase',  label: 'Aumentar Carga 5%',    confirmLabel: '✓ Meta de carga atualizada na Forja',   variant: 'safe'    },
    ],
  },
];

// ─── Sparkline (Lucas RPE↑ vs Sono↓) ─────────────────────────────────────────

const SparkTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: TOKEN.bgPage, border: `1px solid ${TOKEN.border}`,
      borderRadius: 6, padding: '6px 10px', fontSize: 10,
    }}>
      {payload.map((p: any) => (
        <div key={p.name} style={{ color: p.color, fontFamily: "'JetBrains Mono', monospace" }}>
          {p.name}: {p.value}
        </div>
      ))}
    </div>
  );
};

const Sparkline: React.FC = () => (
  <ResponsiveContainer width="100%" height={52}>
    <LineChart data={LUCAS_SPARK} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
      <ReTooltip content={SparkTooltip} cursor={false} />
      <Line type="monotone" dataKey="rpe"  name="RPE"  stroke={TOKEN.colorPrimary} strokeWidth={2} dot={false} />
      <Line type="monotone" dataKey="sono" name="Sono" stroke="#4488FF"            strokeWidth={2} dot={false} strokeDasharray="3 2" />
    </LineChart>
  </ResponsiveContainer>
);

// ─── Intervention Feed ────────────────────────────────────────────────────────

const InterventionFeed: React.FC = () => {
  // key = "alertId:actionId", value = time applied (string) or undefined
  const [applied, setApplied] = useState<Record<string, string>>({});

  const applyAction = (alertId: string, actionId: string) => {
    const key = `${alertId}:${actionId}`;
    if (applied[key]) return; // idempotent
    setApplied(prev => ({
      ...prev,
      [key]: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {INTERVENTION_ALERTS.map(alert => {
        const isStale = alert.lastDataDays >= 7;
        const confColor =
          alert.aiConfidence >= 70 ? TOKEN.green :
          alert.aiConfidence >= 40 ? TOKEN.yellow :
          TOKEN.colorPrimary;

        const cardBorder =
          alert.severity === 'critical' ? 'rgba(255,0,60,0.4)' :
          alert.severity === 'warning'  ? 'rgba(255,203,0,0.3)' :
                                          'rgba(255,203,0,0.3)';
        const cardBg =
          alert.severity === 'critical' ? 'rgba(255,0,60,0.05)' :
          'rgba(255,203,0,0.04)';
        const cardGlow =
          alert.severity === 'critical' ? 'rgba(255,0,60,0.1)' :
          'rgba(255,203,0,0.07)';
        const dotColor =
          alert.severity === 'critical' ? TOKEN.colorPrimary : TOKEN.yellow;

        return (
          <div key={alert.id} style={{
            padding: '14px 16px', borderRadius: 12,
            background: cardBg,
            border: `1.5px solid ${cardBorder}`,
            boxShadow: `0 0 20px ${cardGlow}`,
            opacity: isStale ? 0.62 : 1,
            transition: 'opacity 0.2s',
            position: 'relative',
          }}>

            {/* ── STALE DATA BANNER ── */}
            {isStale && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 5,
                padding: '3px 9px', borderRadius: 6, marginBottom: 10,
                background: 'rgba(255,203,0,0.08)',
                border: `1px solid rgba(255,203,0,0.3)`,
              }}>
                <WarningOutlined style={{ color: TOKEN.yellow, fontSize: 10 }} />
                <Text style={{ color: TOKEN.yellow, fontSize: 9, fontWeight: 700, letterSpacing: '0.08em' }}>
                  DADOS DESATUALIZADOS — última entrada há {alert.lastDataDays} dias
                </Text>
              </div>
            )}

            {/* ── HEADER: name + badge + summary ── */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 10 }}>
              {alert.severity !== 'success' && (
                <div style={{
                  width: 8, height: 8, borderRadius: '50%', marginTop: 5, flexShrink: 0,
                  background: dotColor, boxShadow: `0 0 8px ${dotColor}`,
                  animation: 'pulse 2s infinite',
                }} />
              )}
              {alert.severity === 'success' && (
                <StarFilled style={{ color: TOKEN.yellow, fontSize: 12, marginTop: 3, flexShrink: 0 }} />
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 2 }}>
                  <Text style={{ color: TOKEN.textPri, fontWeight: 700, fontSize: 13 }}>
                    {alert.name}
                  </Text>
                  <Tag style={{
                    background: `${alert.badgeColor}1A`,
                    borderColor: `${alert.badgeColor}55`,
                    color: alert.badgeColor,
                    fontWeight: 700, fontSize: 9, letterSpacing: '0.08em',
                    fontFamily: "'JetBrains Mono', monospace", margin: 0,
                  }}>
                    {alert.badge}
                  </Tag>
                </div>
                <Text style={{ color: TOKEN.textSec, fontSize: 11, lineHeight: 1.4 }}>
                  {alert.summary}
                </Text>
              </div>
            </div>

            {/* ── TRIGGER PILLS ── */}
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 10 }}>
              {alert.triggers.map((t, i) => (
                <Tooltip
                  key={i}
                  title={<span style={{ fontSize: 11, lineHeight: 1.5 }}>{t.detail}</span>}
                  overlayStyle={{ maxWidth: 240 }}
                >
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: 4,
                    padding: '3px 8px', borderRadius: 6, cursor: 'help',
                    background: t.severity === 'high'
                      ? 'rgba(255,0,60,0.08)' : 'rgba(255,203,0,0.07)',
                    border: `1px solid ${t.severity === 'high'
                      ? 'rgba(255,0,60,0.28)' : 'rgba(255,203,0,0.22)'}`,
                  }}>
                    <span style={{
                      fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 700,
                      color: t.severity === 'high' ? TOKEN.colorPrimary : TOKEN.yellow,
                    }}>
                      {t.metric}
                    </span>
                    <span style={{
                      fontFamily: "'JetBrains Mono', monospace", fontSize: 10,
                      color: t.severity === 'high' ? TOKEN.colorPrimary : TOKEN.yellow,
                      opacity: 0.75,
                    }}>
                      {t.delta}
                    </span>
                  </div>
                </Tooltip>
              ))}
            </div>

            {/* ── SPARKLINE (Lucas only) ── */}
            {alert.showSparkline && (
              <div style={{ marginBottom: 10 }}>
                <Sparkline />
                <div style={{ display: 'flex', gap: 14, marginTop: 2 }}>
                  <span style={{ fontSize: 9, color: TOKEN.colorPrimary, fontFamily: "'JetBrains Mono', monospace" }}>
                    ▲ RPE atual: <strong>10</strong>
                  </span>
                  <span style={{ fontSize: 9, color: '#4488FF', fontFamily: "'JetBrains Mono', monospace" }}>
                    ▼ Sono atual: <strong>2/5</strong>
                  </span>
                </div>
              </div>
            )}

            {/* ── AI CONFIDENCE BAR ── */}
            <div style={{
              padding: '8px 10px', borderRadius: 8, marginBottom: 10,
              background: TOKEN.bgPage, border: `1px solid ${TOKEN.border}`,
            }}>
              {isStale ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <WarningOutlined style={{ color: TOKEN.yellow, fontSize: 11 }} />
                  <Text style={{ color: TOKEN.yellow, fontSize: 10, fontWeight: 600 }}>
                    Dados desatualizados: Sugestão baseada em padrões antigos
                  </Text>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <RobotOutlined style={{ color: confColor, fontSize: 11, flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{
                      display: 'flex', justifyContent: 'space-between',
                      alignItems: 'center', marginBottom: 5,
                    }}>
                      <Text style={{
                        color: TOKEN.textMut, fontSize: 9, fontWeight: 700,
                        letterSpacing: '0.12em', textTransform: 'uppercase',
                      }}>
                        Confiança IA
                      </Text>
                      <span style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: 11, fontWeight: 800, color: confColor,
                      }}>
                        {alert.aiConfidence}%
                      </span>
                    </div>
                    {/* Track */}
                    <div style={{
                      height: 4, borderRadius: 2,
                      background: TOKEN.border, overflow: 'hidden',
                    }}>
                      <div style={{
                        height: '100%', borderRadius: 2,
                        width: `${alert.aiConfidence}%`,
                        background: `linear-gradient(90deg, ${confColor}88, ${confColor})`,
                        boxShadow: `0 0 8px ${confColor}55`,
                        transition: 'width 0.6s ease',
                      }} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ── QUICK ACTIONS ── */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {alert.actions.map(action => {
                const key       = `${alert.id}:${action.id}`;
                const appliedAt = applied[key];
                const isDone    = !!appliedAt;

                if (isDone) {
                  const successColor =
                    action.variant === 'danger'  ? TOKEN.colorPrimary :
                    action.variant === 'neutral' ? TOKEN.yellow :
                    TOKEN.green;
                  return (
                    <div key={action.id} style={{
                      display: 'flex', alignItems: 'center', gap: 6, flex: 1, minWidth: 0,
                      padding: '6px 10px', borderRadius: 8,
                      background: `${successColor}0D`,
                      border: `1px solid ${successColor}33`,
                    }}>
                      <CheckCircleOutlined style={{ color: successColor, fontSize: 11, flexShrink: 0 }} />
                      <div style={{ minWidth: 0 }}>
                        <Text style={{
                          color: successColor, fontSize: 10, fontWeight: 700,
                          display: 'block', whiteSpace: 'nowrap',
                          overflow: 'hidden', textOverflow: 'ellipsis',
                        }}>
                          {action.confirmLabel}
                        </Text>
                        <Text style={{
                          color: TOKEN.textMut, fontSize: 9,
                          fontFamily: "'JetBrains Mono', monospace",
                        }}>
                          às {appliedAt}
                        </Text>
                      </div>
                    </div>
                  );
                }

                return (
                  <Button
                    key={action.id}
                    size="small"
                    type={action.variant === 'danger' ? 'primary' : 'default'}
                    onClick={() => applyAction(alert.id, action.id)}
                    style={{
                      fontWeight: 700, fontSize: 10, letterSpacing: '0.05em',
                      borderColor: action.variant === 'danger' ? TOKEN.colorPrimary :
                                   action.variant === 'safe'   ? TOKEN.green + '55' :
                                   TOKEN.border,
                      color: action.variant === 'safe'    ? TOKEN.green :
                             action.variant === 'neutral' ? TOKEN.textSec :
                             undefined,
                      background: action.variant === 'safe'    ? 'rgba(50,203,99,0.08)' :
                                  action.variant === 'neutral' ? TOKEN.bgSurface :
                                  undefined,
                    }}
                  >
                    {action.label}
                  </Button>
                );
              })}
            </div>

          </div>
        );
      })}
    </div>
  );
};

// ─── Finance Shield ───────────────────────────────────────────────────────────

const FinanceShield: React.FC = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

    {/* Revenue */}
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
        <Text style={{ fontSize: 11, color: TOKEN.textSec, fontWeight: 600 }}>FATURAMENTO MENSAL</Text>
        <Tooltip title="Receita total do mês atual somando todas as mensalidades ativas.">
          <QuestionCircleOutlined style={{ color: TOKEN.textMut, fontSize: 11, cursor: 'help' }} />
        </Tooltip>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
        <span style={{
          fontFamily: "'JetBrains Mono', monospace", fontWeight: 800,
          fontSize: 28, color: TOKEN.green, lineHeight: 1,
        }}>
          {FINANCE.monthly}
        </span>
        <Text style={{ color: TOKEN.green, fontSize: 11 }}>
          <RiseOutlined /> {FINANCE.growth} vs mês anterior
        </Text>
      </div>
    </div>

    <Divider style={{ borderColor: TOKEN.border, margin: '0' }} />

    {/* Contract status */}
    <div>
      <Text style={{ fontSize: 11, color: TOKEN.textSec, fontWeight: 600, display: 'block', marginBottom: 10 }}>
        STATUS DE CONTRATOS
      </Text>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {[
          { icon: <CheckCircleOutlined style={{ color: TOKEN.green }} />,     label: 'Ativos',    value: FINANCE.active,   color: TOKEN.green },
          { icon: <ClockCircleOutlined style={{ color: TOKEN.yellow }} />,    label: 'Vencendo',  value: FINANCE.expiring, color: TOKEN.yellow },
          { icon: <ExclamationCircleOutlined style={{ color: TOKEN.colorPrimary }} />, label: 'Inadimplente', value: FINANCE.overdue, color: TOKEN.colorPrimary },
        ].map(row => (
          <div key={row.label} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '8px 12px', borderRadius: 8,
            background: TOKEN.bgSurface, border: `1px solid ${TOKEN.border}`,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {row.icon}
              <Text style={{ color: TOKEN.textSec, fontSize: 12 }}>{row.label}</Text>
            </div>
            <span style={{
              fontFamily: "'JetBrains Mono', monospace", fontWeight: 700,
              fontSize: 16, color: row.color,
            }}>
              {row.value}
            </span>
          </div>
        ))}
      </div>
    </div>

    {/* Action */}
    <Button
      type="primary" size="large" block
      icon={<FileTextOutlined />}
      style={{ borderRadius: 8, fontWeight: 700, fontSize: 12, letterSpacing: '0.08em' }}
    >
      GERAR NOVO CONTRATO
    </Button>
  </div>
);

// ─── Nutrition Donut ──────────────────────────────────────────────────────────

const NutritionDonut: React.FC = () => {
  const hit   = ATHLETES.filter(a => a.proteinHit).length;
  const miss  = ATHLETES.length - hit;
  const pct   = Math.round((hit / ATHLETES.length) * 100);
  const data  = [{ name: 'Atingiram', value: hit }, { name: 'Não atingiram', value: miss }];
  const COLORS = [TOKEN.green, TOKEN.borderSubtle];

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ position: 'relative', width: 96, height: 96, flexShrink: 0 }}>
        <PieChart width={96} height={96}>
          <Pie data={data} cx={43} cy={43} innerRadius={30} outerRadius={44}
            dataKey="value" startAngle={90} endAngle={-270} strokeWidth={0}
          >
            {data.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
          </Pie>
        </PieChart>
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        }}>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 18, color: TOKEN.green, lineHeight: 1 }}>
            {pct}%
          </span>
        </div>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        {data.map((d, i) => (
          <div key={d.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: COLORS[i], flexShrink: 0 }} />
              <Text style={{ fontSize: 11, color: TOKEN.textSec }}>{d.name}</Text>
            </div>
            <Text style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 13, color: i === 0 ? TOKEN.green : TOKEN.textMut }}>
              {d.value}
            </Text>
          </div>
        ))}
        <div style={{
          marginTop: 8, padding: '4px 8px', borderRadius: 6,
          background: pct >= 70 ? 'rgba(50,203,99,0.1)' : 'rgba(255,203,0,0.1)',
          border: `1px solid ${pct >= 70 ? TOKEN.green : TOKEN.yellow}`,
        }}>
          <Text style={{ fontSize: 10, color: pct >= 70 ? TOKEN.green : TOKEN.yellow, fontWeight: 600 }}>
            {pct >= 70 ? '✓ Meta de proteína no alvo' : '⚠ Abaixo da meta do grupo'}
          </Text>
        </div>
      </div>
    </div>
  );
};

// ─── Top Performers ───────────────────────────────────────────────────────────

const TopPerformers: React.FC = () => {
  const top = [...ATHLETES].sort((a, b) => b.strengthProgress - a.strengthProgress).slice(0, 3);
  const medals      = ['🥇', '🥈', '🥉'];
  const medalColors = [TOKEN.yellow, '#C0C0C0', '#CD7F32'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {top.map((a, i) => (
        <div key={a.id} style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 12px', borderRadius: 10,
          background: i === 0 ? 'rgba(255,203,0,0.05)' : TOKEN.bgSurface,
          border: `1px solid ${i === 0 ? 'rgba(255,203,0,0.3)' : TOKEN.border}`,
        }}>
          <span style={{ fontSize: 18, flexShrink: 0 }}>{medals[i]}</span>
          <Avatar size={32} style={{ background: medalColors[i], fontWeight: 700, fontSize: 11, flexShrink: 0 }}>
            {a.initials}
          </Avatar>
          <div style={{ flex: 1, minWidth: 0 }}>
            <Text style={{ color: TOKEN.textPri, fontWeight: 600, fontSize: 12, display: 'block' }}>
              {a.name}
            </Text>
            <Text style={{ color: TOKEN.textSec, fontSize: 10 }}>{a.plan}</Text>
          </div>
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <Text style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 15, color: TOKEN.green, display: 'block', lineHeight: 1 }}>
              +{a.strengthProgress}%
            </Text>
            <Text style={{ fontSize: 9, color: TOKEN.textMut }}>força/semana</Text>
          </div>
        </div>
      ))}
    </div>
  );
};

// ─── At-Risk Students ─────────────────────────────────────────────────────────

const AtRiskStudents: React.FC = () => {
  const atRisk = [...ATHLETES].sort((a, b) => a.recoveryScore - b.recoveryScore).slice(0, 3);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {atRisk.map(a => {
        const sc = a.recoveryScore < 30 ? TOKEN.colorPrimary : a.recoveryScore < 60 ? TOKEN.yellow : TOKEN.green;
        return (
          <div key={a.id} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 12px', borderRadius: 10,
            background: a.recoveryScore < 30 ? 'rgba(255,0,60,0.05)' : TOKEN.bgSurface,
            border: `1px solid ${a.recoveryScore < 30 ? 'rgba(255,0,60,0.3)' : TOKEN.border}`,
          }}>
            <Avatar size={32} style={{ background: sc, fontWeight: 700, fontSize: 11, flexShrink: 0 }}>
              {a.initials}
            </Avatar>
            <div style={{ flex: 1, minWidth: 0 }}>
              <Text style={{ color: TOKEN.textPri, fontWeight: 600, fontSize: 12, display: 'block' }}>{a.name}</Text>
              <div style={{ display: 'flex', gap: 8 }}>
                <Text style={{ color: TOKEN.textSec, fontSize: 10 }}>💤 {a.sleep}/5</Text>
                <Text style={{ color: TOKEN.textSec, fontSize: 10 }}>⚡ {a.energy}/5</Text>
              </div>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <Text style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 15, color: sc, display: 'block', lineHeight: 1 }}>
                {a.recoveryScore}
              </Text>
              <Text style={{ fontSize: 9, color: TOKEN.textMut }}>recuperação</Text>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ─── Status helpers ───────────────────────────────────────────────────────────

const statusColor = (s: AlertLevel) =>
  s === 'critical' ? TOKEN.colorPrimary : s === 'warning' ? TOKEN.yellow : TOKEN.green;

const StatusGlow: React.FC<{ level: AlertLevel }> = ({ level }) => {
  if (level !== 'critical') return null;
  return (
    <div aria-hidden style={{
      position: 'absolute', inset: 0, borderRadius: 10, pointerEvents: 'none',
      boxShadow: `inset 0 0 0 1.5px ${TOKEN.colorPrimary}, 0 0 12px rgba(255,0,60,0.2)`,
    }} />
  );
};

// ─── Athlete Row ──────────────────────────────────────────────────────────────

const AthleteRow: React.FC<{ athlete: Athlete }> = ({ athlete: a }) => {
  const [hovered, setHovered] = useState(false);
  const sc = statusColor(a.status);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative',
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '12px 16px', borderRadius: 10,
        background: hovered ? TOKEN.bgCardHover : a.status === 'critical' ? 'rgba(255,0,60,0.04)' : 'transparent',
        border: `1.5px solid ${a.status === 'critical' ? (hovered ? TOKEN.colorPrimary : 'rgba(255,0,60,0.3)') : TOKEN.borderSubtle}`,
        cursor: 'pointer', marginBottom: 8,
        transition: 'all 0.2s ease',
        boxShadow: hovered && a.status === 'critical' ? `0 0 12px rgba(255,0,60,0.15)` : 'none',
      }}
    >
      {a.status === 'critical' && <StatusGlow level={a.status} />}

      <Avatar style={{ background: sc, flexShrink: 0, fontWeight: 700 }} size={40}>
        {a.initials}
      </Avatar>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Text style={{ color: TOKEN.textPri, fontWeight: 600, fontSize: 13 }}>{a.name}</Text>
          {a.streak >= 14 && (
            <Tooltip title={`${a.streak} dias consecutivos de treino — Elite Streak`}>
              <span style={{
                fontSize: 9, fontWeight: 800, padding: '1px 6px', borderRadius: 10,
                background: a.streak >= 30 ? 'rgba(255,203,0,0.15)' : 'rgba(50,203,99,0.12)',
                border: `1px solid ${a.streak >= 30 ? TOKEN.yellow : TOKEN.green}`,
                color: a.streak >= 30 ? TOKEN.yellow : TOKEN.green,
                letterSpacing: '0.08em', fontFamily: "'JetBrains Mono', monospace",
              }}>
                🔥{a.streak}d
              </span>
            </Tooltip>
          )}
        </div>
        <Text style={{ color: TOKEN.textSec, fontSize: 11 }}>{a.plan}</Text>
      </div>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <Tooltip title="Percepção Subjetiva de Esforço (RPE) — o quanto o atleta sentiu o treino, de 1 a 10">
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 16, color: sc, lineHeight: 1 }}>{a.rpe}</div>
            <Text style={{ fontSize: 9, color: TOKEN.textMut }}>RPE</Text>
          </div>
        </Tooltip>
        <Tooltip title="Qualidade do sono reportada no check-in diário (1–5)">
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 16, color: TOKEN.textPri, lineHeight: 1 }}>{a.sleep}</div>
            <Text style={{ fontSize: 9, color: TOKEN.textMut }}>Sono</Text>
          </div>
        </Tooltip>
        <Tooltip title={`Visto há ${a.lastSeen}`}>
          <Text style={{ fontSize: 10, color: TOKEN.textMut, minWidth: 40, textAlign: 'right' }}>{a.lastSeen}</Text>
        </Tooltip>
      </div>

      <Tag style={{
        background: `${sc}1A`, borderColor: sc, color: sc,
        fontWeight: 700, fontSize: 9, letterSpacing: '0.08em',
        fontFamily: "'JetBrains Mono', monospace", marginRight: 0,
      }}>
        {a.tag}
      </Tag>

      <Button type="text" size="small" icon={<ArrowRightOutlined />} style={{ color: TOKEN.textMut, flexShrink: 0 }} />
    </div>
  );
};

// ─── Command Panel ────────────────────────────────────────────────────────────

const CommandPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'message' | 'loads'>('message');
  const [message,   setMessage]   = useState('');
  const [group,     setGroup]     = useState<string>('all');
  const [activeVol, setActiveVol] = useState<number>(2);

  const templates = ['📉 Reduzir carga', '🔥 Intensificar', '💤 Dia de descanso', '✅ Parabéns pelo PR!'];
  const groupedCount = group === 'all' ? ATHLETES.length : ATHLETES.filter(a => a.group === group).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 14 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        {(['message', 'loads'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            flex: 1, padding: '8px 12px', borderRadius: 8, cursor: 'pointer',
            border: `1.5px solid ${activeTab === tab ? TOKEN.colorPrimary : TOKEN.border}`,
            background: activeTab === tab ? 'rgba(255,0,60,0.1)' : 'transparent',
            color: activeTab === tab ? TOKEN.textPri : TOKEN.textSec,
            fontFamily: 'Inter, sans-serif', fontSize: 11, fontWeight: 600,
            transition: 'all 0.2s ease',
          }}>
            {tab === 'message'
              ? <><MessageOutlined style={{ marginRight: 6 }} />Mensagem</>
              : <><EditOutlined style={{ marginRight: 6 }} />Ajustar Cargas</>
            }
          </button>
        ))}
      </div>

      {activeTab === 'message' ? (
        <>
          <div>
            <Text style={{ fontSize: 11, color: TOKEN.textSec, display: 'block', marginBottom: 6 }}>Para:</Text>
            <Input placeholder="Selecionar atletas ou grupos..." style={{ background: TOKEN.bgSurface, border: `1px solid ${TOKEN.border}`, borderRadius: 8, color: TOKEN.textPri, fontSize: 12 }} />
          </div>
          <div style={{ flex: 1 }}>
            <Text style={{ fontSize: 11, color: TOKEN.textSec, display: 'block', marginBottom: 6 }}>Mensagem:</Text>
            <Input.TextArea rows={3} placeholder="Digite sua mensagem..." value={message} onChange={e => setMessage(e.target.value)} style={{ background: TOKEN.bgSurface, border: `1px solid ${TOKEN.border}`, borderRadius: 8, color: TOKEN.textPri, fontSize: 12, resize: 'none' }} />
          </div>
          <div>
            <Text style={{ fontSize: 10, color: TOKEN.textMut, display: 'block', marginBottom: 8 }}>Templates rápidos:</Text>
            <Space size={6} wrap>
              {templates.map(t => (
                <button key={t} onClick={() => setMessage(t)} style={{
                  padding: '4px 10px', borderRadius: 6, cursor: 'pointer',
                  border: `1px solid ${message === t ? TOKEN.colorPrimary : TOKEN.border}`,
                  background: message === t ? 'rgba(255,0,60,0.08)' : TOKEN.bgSurface,
                  color: message === t ? TOKEN.colorPrimary : TOKEN.textSec,
                  fontSize: 10, fontFamily: 'Inter, sans-serif', transition: 'all 0.15s ease',
                }}>
                  {t}
                </button>
              ))}
            </Space>
          </div>
          <Button type="primary" size="large" block icon={<ArrowRightOutlined />} iconPosition="end" style={{ borderRadius: 8, fontWeight: 700, fontSize: 12, letterSpacing: '0.08em' }}>
            ENVIAR MENSAGEM
          </Button>
        </>
      ) : (
        <>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <Text style={{ fontSize: 11, color: TOKEN.textSec }}>Grupo:</Text>
              <Tooltip title="Filtre por nível para aplicar ajustes diferenciados entre iniciantes e avançados">
                <QuestionCircleOutlined style={{ color: TOKEN.textMut, fontSize: 11, cursor: 'help' }} />
              </Tooltip>
            </div>
            <Select value={group} onChange={setGroup} options={GROUP_OPTIONS} style={{ width: '100%' }}
              styles={{ popup: { root: { background: TOKEN.bgCard, border: `1px solid ${TOKEN.border}` } } }}
            />
            {group !== 'all' && (
              <div style={{ marginTop: 6, padding: '4px 10px', borderRadius: 6, background: 'rgba(255,203,0,0.08)', border: `1px solid rgba(255,203,0,0.3)`, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <TeamOutlined style={{ color: TOKEN.yellow, fontSize: 11 }} />
                <Text style={{ fontSize: 10, color: TOKEN.yellow }}>{groupedCount} atleta{groupedCount !== 1 ? 's' : ''} selecionado{groupedCount !== 1 ? 's' : ''}</Text>
              </div>
            )}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <Text style={{ fontSize: 11, color: TOKEN.textSec }}>Ajuste de volume:</Text>
              <Tooltip title="Aplica um percentual de aumento ou redução no volume total dos treinos do grupo selecionado para a próxima semana">
                <QuestionCircleOutlined style={{ color: TOKEN.textMut, fontSize: 11, cursor: 'help' }} />
              </Tooltip>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {VOLUME_ADJUSTMENTS.map((v, i) => (
                <button key={v} onClick={() => setActiveVol(i)} style={{
                  flex: 1, padding: '10px 0', borderRadius: 8, cursor: 'pointer',
                  border: `1.5px solid ${activeVol === i ? TOKEN.colorPrimary : TOKEN.border}`,
                  background: activeVol === i ? 'rgba(255,0,60,0.1)' : TOKEN.bgSurface,
                  color: activeVol === i ? TOKEN.colorPrimary : TOKEN.textSec,
                  fontSize: 11, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace",
                  transition: 'all 0.15s ease',
                }}>
                  {v}
                </button>
              ))}
            </div>
          </div>
          {activeVol !== 2 && (
            <div style={{ padding: '10px 12px', borderRadius: 8, background: 'rgba(255,0,60,0.06)', border: `1px solid rgba(255,0,60,0.2)` }}>
              <Text style={{ color: TOKEN.textSec, fontSize: 11 }}>
                Aplicar <span style={{ color: TOKEN.colorPrimary, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{VOLUME_ADJUSTMENTS[activeVol]}</span> de volume para{' '}
                <span style={{ color: TOKEN.textPri, fontWeight: 600 }}>{group === 'all' ? 'todos os atletas' : GROUP_OPTIONS.find(g => g.value === group)?.label}</span> na próxima semana.
              </Text>
            </div>
          )}
          <Button type="primary" size="large" block icon={<CheckCircleOutlined />} disabled={activeVol === 2} style={{ borderRadius: 8, fontWeight: 700, fontSize: 12, letterSpacing: '0.08em', marginTop: 'auto' }}>
            APLICAR AJUSTE EM LOTE
          </Button>
        </>
      )}
    </div>
  );
};

// ─── Dashboard Page ───────────────────────────────────────────────────────────

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [collapsed, setCollapsed]   = useState(false);
  const [selectedKey, setSelectedKey] = useState('dashboard');
  const [feedFilter, setFeedFilter]  = useState<'Todos' | 'Alerta' | 'Monitorar' | 'OK'>('Todos');

  const menuItems = [
    { key: 'dashboard', icon: <DashboardOutlined />,    label: 'Dashboard' },
    { key: 'athletes',  icon: <TeamOutlined />,          label: 'Gestão de Atletas', onClick: () => navigate('/students') },
    { key: 'forge',     icon: <ThunderboltOutlined />,   label: 'A Forja (Construtor)', onClick: () => navigate('/forge-builder') },
    { key: 'nutrition', icon: <AppleOutlined />,         label: 'Nutrição' },
    { key: 'finance',   icon: <DollarOutlined />,        label: 'Financeiro' },
  ];

  const criticalCount    = ATHLETES.filter(a => a.status === 'critical').length;
  const filteredAthletes = ATHLETES.filter(a => {
    if (feedFilter === 'Todos')     return true;
    if (feedFilter === 'Alerta')    return a.status === 'critical';
    if (feedFilter === 'Monitorar') return a.status === 'warning';
    if (feedFilter === 'OK')        return a.status === 'ok';
    return true;
  });

  return (
    <ConfigProvider theme={antdTheme}>
      <Layout style={{ minHeight: '100vh', background: TOKEN.bgPage }}>

        {/* ── SIDER ── */}
        <Sider
          collapsible collapsed={collapsed} onCollapse={setCollapsed}
          width={240} theme="dark"
          style={{
            background: TOKEN.bgSurface, borderRight: `1px solid ${TOKEN.border}`,
            overflow: 'auto', position: 'fixed', left: 0, top: 0, bottom: 0, zIndex: 100,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: collapsed ? '20px 8px' : '20px 20px', marginBottom: 4 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 8, background: TOKEN.colorPrimary,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, fontWeight: 800, fontSize: 13, color: '#fff',
              boxShadow: `0 0 12px rgba(255,0,60,0.4)`,
            }}>
              LF
            </div>
            {!collapsed && (
              <div>
                <Text style={{ color: TOKEN.textPri, fontWeight: 700, fontSize: 14, display: 'block', lineHeight: 1.2 }}>
                  Leader Fitness
                </Text>
                <Text style={{ color: TOKEN.textMut, fontSize: 9, letterSpacing: '0.12em', fontFamily: "'JetBrains Mono', monospace" }}>
                  FORGE SYSTEM
                </Text>
              </div>
            )}
          </div>

          {!collapsed && (
            <div style={{ padding: '0 20px 12px' }}>
              <Divider style={{ borderColor: TOKEN.border, margin: '0 0 12px' }} />
              <Text style={{ fontSize: 9, color: TOKEN.textMut, letterSpacing: '0.16em', fontWeight: 700 }}>NAVEGAÇÃO</Text>
            </div>
          )}

          <Menu
            theme="dark" mode="inline"
            selectedKeys={[selectedKey]}
            onSelect={({ key }) => setSelectedKey(key)}
            items={menuItems}
            style={{ background: 'transparent', border: 'none', padding: '0 8px' }}
          />

          {!collapsed && (
            <div style={{
              position: 'absolute', bottom: 0, left: 0, right: 0,
              padding: '16px 20px', borderTop: `1px solid ${TOKEN.border}`, background: TOKEN.bgSurface,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Avatar style={{ background: TOKEN.colorPrimary, fontWeight: 700, flexShrink: 0 }}>RC</Avatar>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Text style={{ color: TOKEN.textPri, fontWeight: 600, fontSize: 12, display: 'block' }}>Rafael Costa</Text>
                  <Text style={{ color: TOKEN.textSec, fontSize: 10 }}>Treinador Chefe</Text>
                </div>
                <Tooltip title="Sair do sistema">
                  <Button type="text" size="small" icon={<LogoutOutlined />} onClick={() => navigate('/')} style={{ color: TOKEN.textMut }} />
                </Tooltip>
              </div>
            </div>
          )}
        </Sider>

        {/* ── MAIN ── */}
        <Layout style={{ marginLeft: collapsed ? 80 : 240, transition: 'margin-left 0.2s', background: TOKEN.bgPage }}>

          {/* HEADER */}
          <Header style={{
            background: TOKEN.bgSurface, borderBottom: `1px solid ${TOKEN.border}`,
            padding: '0 24px', display: 'flex', alignItems: 'center', gap: 16,
            position: 'sticky', top: 0, zIndex: 50, height: 64,
          }}>
            <Input
              prefix={<SearchOutlined style={{ color: TOKEN.textMut }} />}
              placeholder="Buscar atletas, treinos, métricas..."
              style={{ maxWidth: 320, background: TOKEN.bgCard, border: `1px solid ${TOKEN.border}`, borderRadius: 8, color: TOKEN.textPri, fontSize: 12 }}
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 14px', borderRadius: 20, background: 'rgba(50,203,99,0.1)', border: `1px solid ${TOKEN.green}` }}>
              <RobotOutlined style={{ color: TOKEN.green, fontSize: 12 }} />
              <Text style={{ color: TOKEN.green, fontSize: 10, fontWeight: 700, letterSpacing: '0.1em' }}>ENGINE IA: ATIVA</Text>
            </div>
            <div style={{ flex: 1 }} />
            <Tooltip title={`${criticalCount} atletas em estado crítico requerem atenção`}>
              <Badge count={criticalCount} color={TOKEN.colorPrimary}>
                <Button type="text" icon={<BellOutlined />} style={{ color: TOKEN.textSec, fontSize: 16 }} />
              </Badge>
            </Tooltip>
            <Avatar style={{ background: TOKEN.colorPrimary, fontWeight: 700, cursor: 'pointer' }}>RC</Avatar>
          </Header>

          {/* CONTENT */}
          <Content style={{ padding: 24 }}>

            {/* Page heading */}
            <div style={{ marginBottom: 20 }}>
              <Title level={3} style={{ color: TOKEN.textPri, margin: 0, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 18 }}>
                Painel de Controle
              </Title>
              <Text style={{ color: TOKEN.textSec, fontSize: 12 }}>
                Seg, 31 Mar 2026  •  {ATHLETES.length} atletas ativos
              </Text>
            </div>

            {/* ── KPI Row ── */}
            <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
              {KPIS.map(kpi => (
                <Col key={kpi.label} xs={12} sm={12} md={6}>
                  <Card
                    style={{ background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`, borderRadius: 12, overflow: 'hidden', position: 'relative' }}
                    styles={{ body: { padding: '18px 16px 14px' } }}
                  >
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: kpi.color }} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 8 }}>
                      <Text style={{ color: TOKEN.textSec, fontSize: 11 }}>{kpi.label}</Text>
                      <Tooltip title={<span style={{ fontSize: 12, lineHeight: 1.5 }}>{kpi.tooltip}</span>} overlayStyle={{ maxWidth: 260 }}>
                        <QuestionCircleOutlined style={{ color: TOKEN.textMut, fontSize: 11, cursor: 'help' }} />
                      </Tooltip>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 26, color: kpi.color, lineHeight: 1 }}>
                        {kpi.value}
                      </span>
                      {kpi.delta && (
                        <Text style={{ fontSize: 11, color: kpi.up ? TOKEN.colorPrimary : TOKEN.textMut, marginBottom: 2 }}>
                          {kpi.up ? <RiseOutlined /> : <FallOutlined />} {kpi.delta}
                        </Text>
                      )}
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>

            {/* ── Main Bento Grid ── */}
            <Row gutter={[16, 16]}>

              {/* LEFT: Intervention Feed + Readiness Feed */}
              <Col xs={24} xl={16}>
                <Row gutter={[16, 16]}>

                  {/* Central de Intervenção (IA) */}
                  <Col span={24}>
                    <Card
                      style={{ background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`, borderRadius: 12 }}
                      styles={{ body: { padding: '8px 16px 16px' } }}
                      title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{
                            width: 8, height: 8, borderRadius: '50%', background: TOKEN.colorPrimary,
                            boxShadow: `0 0 8px ${TOKEN.colorPrimary}`,
                          }} />
                          <MetricTitle
                            label="Central de Intervenção (IA)"
                            tip="A Engine de IA monitora cada atleta em tempo real cruzando RPE, qualidade do sono e tendências semanais. Aqui aparecem apenas os alertas que requerem ação imediata do treinador."
                            size={14}
                          />
                        </div>
                      }
                    >
                      <InterventionFeed />
                    </Card>
                  </Col>

                  {/* Team Readiness Feed */}
                  <Col span={24}>
                    <Card
                      style={{ background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`, borderRadius: 12 }}
                      styles={{ body: { padding: '16px 16px 8px' } }}
                      title={
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                          <MetricTitle
                            label="Team Readiness Feed"
                            tip="Estado de prontidão de cada atleta com base no check-in diário (sono, energia, dor). Ordenado por urgência para decisão rápida."
                            size={14}
                          />
                          <div style={{ display: 'flex', gap: 5 }}>
                            {(['Todos', 'Alerta', 'Monitorar', 'OK'] as const).map(f => (
                              <button key={f} onClick={() => setFeedFilter(f)} style={{
                                padding: '3px 10px', borderRadius: 6, cursor: 'pointer',
                                fontSize: 10, fontWeight: 600, fontFamily: 'Inter, sans-serif',
                                background: feedFilter === f ? TOKEN.colorPrimary : 'transparent',
                                border: `1px solid ${feedFilter === f ? TOKEN.colorPrimary : TOKEN.border}`,
                                color: feedFilter === f ? '#fff' : TOKEN.textSec,
                                transition: 'all 0.15s ease',
                              }}>
                                {f}
                              </button>
                            ))}
                          </div>
                        </div>
                      }
                    >
                      {filteredAthletes.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '32px 0' }}>
                          <Text style={{ color: TOKEN.textMut, fontSize: 13 }}>Nenhum atleta nesta categoria.</Text>
                        </div>
                      ) : (
                        filteredAthletes.map(a => <AthleteRow key={a.id} athlete={a} />)
                      )}
                    </Card>
                  </Col>
                </Row>
              </Col>

              {/* RIGHT COLUMN */}
              <Col xs={24} xl={8}>
                <Row gutter={[16, 16]}>

                  {/* Finance Shield */}
                  <Col span={24}>
                    <Card
                      style={{ background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`, borderRadius: 12 }}
                      styles={{ body: { padding: '0 16px 16px' } }}
                      title={
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <DollarOutlined style={{ color: TOKEN.green, fontSize: 13 }} />
                          <MetricTitle
                            label="Finance Shield"
                            tip="Visão financeira rápida: receita do mês e status de contratos. Atue em inadimplentes e renovações antes que impactem o faturamento."
                          />
                        </div>
                      }
                    >
                      <FinanceShield />
                    </Card>
                  </Col>

                  {/* Top Performers + At-Risk */}
                  <Col span={24}>
                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={12} xl={24}>
                        <Card
                          style={{ background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`, borderRadius: 12 }}
                          styles={{ body: { padding: '0 16px 16px' } }}
                          title={
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                              <TrophyOutlined style={{ color: TOKEN.yellow, fontSize: 13 }} />
                              <MetricTitle label="Melhores Desempenhos" tip="Atletas com maior progresso de força esta semana, calculado pela evolução de carga máxima nos exercícios principais." />
                            </div>
                          }
                        >
                          <TopPerformers />
                        </Card>
                      </Col>
                      <Col xs={24} sm={12} xl={24}>
                        <Card
                          style={{ background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`, borderRadius: 12 }}
                          styles={{ body: { padding: '0 16px 16px' } }}
                          title={
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                              <AlertOutlined style={{ color: TOKEN.colorPrimary, fontSize: 13 }} />
                              <MetricTitle label="Atletas em Risco" tip="Atletas com menor pontuação de recuperação composta (sono + energia + ausência de dor). Pontuação abaixo de 40 requer intervenção imediata." />
                            </div>
                          }
                        >
                          <AtRiskStudents />
                        </Card>
                      </Col>
                    </Row>
                  </Col>

                  {/* Nutrition Snapshot */}
                  <Col span={24}>
                    <Card
                      style={{ background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`, borderRadius: 12 }}
                      styles={{ body: { padding: '0 16px 16px' } }}
                      title={<MetricTitle label="Resumo Nutricional" tip="Quantos atletas atingiram a meta de proteína diária hoje. A ingestão proteica adequada é diretamente correlacionada com recuperação e ganho de massa magra." />}
                    >
                      <NutritionDonut />
                    </Card>
                  </Col>

                  {/* Command Panel */}
                  <Col span={24}>
                    <Card
                      style={{ background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`, borderRadius: 12 }}
                      styles={{ body: { padding: '0 16px 16px', minHeight: 280 } }}
                      title={<MetricTitle label="Painel de Comando" tip="Envie mensagens individuais ou em grupo, e aplique ajustes de volume de treino em lote segmentando por nível de atleta." />}
                    >
                      <CommandPanel />
                    </Card>
                  </Col>

                </Row>
              </Col>
            </Row>

            {/* ── AI Alert Banner ── */}
            {criticalCount > 0 && (
              <div style={{
                marginTop: 16, padding: '12px 20px', borderRadius: 10,
                background: 'rgba(255,0,60,0.06)', border: `1.5px solid rgba(255,0,60,0.35)`,
                display: 'flex', alignItems: 'center', gap: 12,
              }}>
                <ExclamationCircleOutlined style={{ color: TOKEN.colorPrimary, fontSize: 16, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <Text style={{ color: TOKEN.textPri, fontWeight: 600, fontSize: 13 }}>
                    Engine IA detectou {criticalCount} atleta{criticalCount > 1 ? 's' : ''} em estado crítico
                  </Text>
                  <Text style={{ color: TOKEN.textSec, fontSize: 11, display: 'block' }}>
                    Lucas Mendes (RPE 10) e Carla Souza (RPE 9 + sono 3/5) — considere ajuste imediato de carga ou dia de recuperação ativo.
                  </Text>
                </div>
                <Button type="primary" size="small" style={{ flexShrink: 0, fontWeight: 700, fontSize: 11 }}>
                  Ver Detalhes
                </Button>
              </div>
            )}

          </Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
};

export default Dashboard;
