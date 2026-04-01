import React, { useState, useMemo } from 'react';
import {
  ConfigProvider, Layout, Typography, Button, Input,
  Avatar, Tag, Tooltip, Table,
} from 'antd';
import type { TableColumnsType } from 'antd';
import {
  ArrowLeftOutlined, SearchOutlined, TeamOutlined,
  ArrowRightOutlined, PlusOutlined, FilterOutlined,
  RobotOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { antdTheme, TOKEN } from '@/theme';
import {
  STUDENTS, GOAL_COLOR, LEVEL_CONFIG, STATUS_CONFIG, leaderScoreColor,
  type StudentFull, type Goal, type Level, type Status,
} from '@/data/students';

const { Header, Content } = Layout;
const { Title, Text } = Typography;

// ─── Filter chips ─────────────────────────────────────────────────────────────

interface ChipGroupProps<T extends string> {
  label:    string;
  options:  { value: T | 'all'; label: string }[];
  active:   T | 'all';
  onChange: (v: T | 'all') => void;
}

function ChipGroup<T extends string>({ label, options, active, onChange }: ChipGroupProps<T>) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
      <Text style={{ color: TOKEN.textMut, fontSize: 10, letterSpacing: '0.12em', fontFamily: "'JetBrains Mono', monospace", flexShrink: 0 }}>
        {label}
      </Text>
      {options.map(opt => {
        const on = active === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            style={{
              padding: '4px 12px', borderRadius: 20, cursor: 'pointer', fontSize: 11,
              fontFamily: 'Inter, sans-serif', fontWeight: on ? 700 : 400,
              border: `1.5px solid ${on ? TOKEN.colorPrimary : TOKEN.border}`,
              background: on ? 'rgba(255,0,60,0.1)' : 'transparent',
              color: on ? TOKEN.textPri : TOKEN.textSec,
              transition: 'all 0.15s ease',
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

// ─── Shared athlete cell (reused in both column sets) ────────────────────────

const AthleteCell = (r: StudentFull) => {
  const lc = LEVEL_CONFIG[r.level];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <Avatar size={36} style={{
          background: lc.color + '22', border: `2px solid ${lc.color}`,
          boxShadow: lc.glow, fontWeight: 800, fontSize: 12, color: lc.color,
        }}>
          {r.initials}
        </Avatar>
        {r.status === 'alerta' && (
          <span style={{
            position: 'absolute', top: -2, right: -2,
            width: 9, height: 9, borderRadius: '50%',
            background: TOKEN.colorPrimary, border: `2px solid ${TOKEN.bgCard}`,
            boxShadow: `0 0 5px ${TOKEN.colorPrimary}`,
          }} />
        )}
      </div>
      <div style={{ minWidth: 0 }}>
        <Text style={{ color: TOKEN.textPri, fontWeight: 700, fontSize: 13, display: 'block', whiteSpace: 'nowrap' }}>
          {r.name}
        </Text>
        <Text style={{ color: TOKEN.textMut, fontSize: 10, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 160 }}>
          {r.plan}
        </Text>
      </div>
    </div>
  );
};

// ─── Essential columns (4 cols — focus view) ──────────────────────────────────

const buildColumnsEssential = (navigate: ReturnType<typeof useNavigate>): TableColumnsType<StudentFull> => [
  {
    title: 'Atleta',
    key: 'athlete',
    render: (_, r) => AthleteCell(r),
  },
  {
    title: () => (
      <Tooltip title="Pontuação composta de consistência, recuperação e progressão de cargas.">
        <span style={{ cursor: 'help' }}>Leader Score <span style={{ color: TOKEN.textMut, fontSize: 10 }}>ⓘ</span></span>
      </Tooltip>
    ),
    dataIndex: 'leaderScore', key: 'leaderScore', width: 140,
    sorter: (a, b) => b.leaderScore - a.leaderScore,
    render: (score: number) => (
      <span style={{
        fontFamily: "'JetBrains Mono', monospace", fontWeight: 900, fontSize: 18,
        color: leaderScoreColor(score),
        textShadow: score >= 800 ? `0 0 10px ${leaderScoreColor(score)}77` : 'none',
      }}>
        {score}{score >= 800 ? ' 👑' : ''}
      </span>
    ),
  },
  {
    title: () => (
      <Tooltip title="Prontidão real cruzando sono, stress e RPE histórico.">
        <span style={{ cursor: 'help' }}>Prontidão <span style={{ color: TOKEN.textMut, fontSize: 10 }}>ⓘ</span></span>
      </Tooltip>
    ),
    key: 'prontidao', width: 160,
    render: (_, r) => {
      const sc = STATUS_CONFIG[r.status];
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            padding: '3px 10px', borderRadius: 20,
            background: sc.bg, border: `1px solid ${sc.color}44`,
            display: 'inline-flex', alignItems: 'center', gap: 5,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: sc.color, boxShadow: `0 0 4px ${sc.color}`, flexShrink: 0 }} />
            <Text style={{ color: sc.color, fontWeight: 700, fontSize: 10, letterSpacing: '0.08em' }}>{sc.label.toUpperCase()}</Text>
          </div>
          <Text style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: sc.color }}>{r.recovery}%</Text>
        </div>
      );
    },
  },
  {
    title: '', key: 'actions', width: 88,
    render: (_, r) => (
      <Button type="primary" size="small" icon={<ArrowRightOutlined />}
        onClick={() => navigate(`/students/${r.id}`)}
        style={{ fontWeight: 700, fontSize: 10 }}
      >
        PERFIL
      </Button>
    ),
  },
];

// ─── Performance columns (all cols — full view) ───────────────────────────────

const buildColumns = (navigate: ReturnType<typeof useNavigate>): TableColumnsType<StudentFull> => [
  {
    title: 'Atleta',
    key: 'athlete',
    width: 220,
    render: (_, r) => AthleteCell(r),
  },
  {
    title: 'Objetivo',
    dataIndex: 'goal',
    key: 'goal',
    width: 130,
    render: (g: Goal) => (
      <Tag style={{
        background: GOAL_COLOR[g] + '18',
        borderColor: GOAL_COLOR[g] + '66',
        color: GOAL_COLOR[g],
        fontWeight: 700, fontSize: 10, letterSpacing: '0.06em',
      }}>
        {g.toUpperCase()}
      </Tag>
    ),
  },
  {
    title: 'Nível',
    dataIndex: 'level',
    key: 'level',
    width: 110,
    render: (l: Level) => {
      const lc = LEVEL_CONFIG[l];
      return (
        <span style={{
          fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 11,
          color: lc.color,
        }}>
          {lc.label}
        </span>
      );
    },
  },
  {
    title: () => (
      <Tooltip title="Pontuação composta de consistência, recuperação e progressão de cargas. Quanto maior, mais elite o atleta.">
        <span style={{ cursor: 'help' }}>
          Leader Score <span style={{ color: TOKEN.textMut, fontSize: 10 }}>ⓘ</span>
        </span>
      </Tooltip>
    ),
    dataIndex: 'leaderScore',
    key: 'leaderScore',
    width: 140,
    sorter: (a, b) => b.leaderScore - a.leaderScore,
    render: (score: number) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{
          fontFamily: "'JetBrains Mono', monospace", fontWeight: 900,
          fontSize: 17, color: leaderScoreColor(score),
          textShadow: score >= 800 ? `0 0 12px ${leaderScoreColor(score)}88` : 'none',
        }}>
          {score}
        </span>
        {score >= 800 && (
          <span style={{ fontSize: 11 }}>👑</span>
        )}
      </div>
    ),
  },
  {
    title: () => (
      <Tooltip title="Este dado cruza a percepção de esforço com a recuperação biológica (sono + stress). Reflete a prontidão real do atleta para treinar.">
        <span style={{ cursor: 'help' }}>
          Prontidão <span style={{ color: TOKEN.textMut, fontSize: 10 }}>ⓘ</span>
        </span>
      </Tooltip>
    ),
    key: 'prontidao',
    width: 150,
    render: (_, r) => {
      const sc = STATUS_CONFIG[r.status];
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            padding: '3px 10px', borderRadius: 20,
            background: sc.bg, border: `1px solid ${sc.color}55`,
            display: 'inline-flex', alignItems: 'center', gap: 5,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: sc.color, boxShadow: `0 0 5px ${sc.color}`, flexShrink: 0 }} />
            <Text style={{ color: sc.color, fontWeight: 700, fontSize: 10, letterSpacing: '0.08em' }}>
              {sc.label.toUpperCase()}
            </Text>
          </div>
          <Tooltip title={`Recuperação: ${r.recovery}%`}>
            <Text style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: sc.color }}>
              {r.recovery}%
            </Text>
          </Tooltip>
        </div>
      );
    },
  },
  {
    title: 'Streak',
    dataIndex: 'streak',
    key: 'streak',
    width: 90,
    sorter: (a, b) => b.streak - a.streak,
    render: (streak: number) => (
      <span style={{
        fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 13,
        color: streak >= 30 ? TOKEN.yellow : streak >= 7 ? TOKEN.green : TOKEN.textMut,
      }}>
        {streak > 0 ? `🔥 ${streak}d` : '—'}
      </span>
    ),
  },
  {
    title: '',
    key: 'actions',
    width: 100,
    render: (_, r) => (
      <div style={{ display: 'flex', gap: 6 }}>
        <Button
          type="primary" size="small"
          icon={<ArrowRightOutlined />}
          onClick={() => navigate(`/students/${r.id}`)}
          style={{ fontWeight: 700, fontSize: 10 }}
        >
          PERFIL
        </Button>
      </div>
    ),
  },
];

// ─── Stable theme (outside component to avoid recreation on every render) ─────

const studentsTheme = {
  ...antdTheme,
  components: {
    ...antdTheme.components,
    Table: {
      headerBg:         TOKEN.bgSurface,
      headerColor:      TOKEN.textSec,
      rowHoverBg:       TOKEN.bgCardHover,
      borderColor:      TOKEN.border,
      colorText:        TOKEN.textPri,
      colorBgContainer: TOKEN.bgCard,
    },
  },
};

// ─── Students Page ────────────────────────────────────────────────────────────

const Students: React.FC = () => {
  const navigate = useNavigate();

  const [search,     setSearch]     = useState('');
  const [statusF,    setStatusF]    = useState<Status  | 'all'>('all');
  const [goalF,      setGoalF]      = useState<Goal    | 'all'>('all');
  const [levelF,     setLevelF]     = useState<Level   | 'all'>('all');
  const [viewMode,   setViewMode]   = useState<'essential' | 'performance'>('essential');

  const filtered = useMemo(() =>
    STUDENTS.filter(s => {
      const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
                          s.plan.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusF === 'all' || s.status === statusF;
      const matchGoal   = goalF   === 'all' || s.goal   === goalF;
      const matchLevel  = levelF  === 'all' || s.level  === levelF;
      return matchSearch && matchStatus && matchGoal && matchLevel;
    }),
  [search, statusF, goalF, levelF]);

  const alerts   = STUDENTS.filter(s => s.status === 'alerta').length;
  const inactive = STUDENTS.filter(s => s.status === 'inativo').length;

  const columns = useMemo(
    () => viewMode === 'essential'
      ? buildColumnsEssential(navigate)
      : buildColumns(navigate),
    [viewMode, navigate],
  );

  return (
    <ConfigProvider theme={studentsTheme}>
      <Layout style={{ minHeight: '100vh', background: TOKEN.bgPage }}>

        {/* ── HEADER ── */}
        <Header style={{
          background: TOKEN.bgSurface,
          borderBottom: `1px solid ${TOKEN.border}`,
          padding: '0 24px',
          height: 64,
          lineHeight: '64px',
          position: 'sticky', top: 0, zIndex: 100,
          display: 'flex', alignItems: 'center',
        }}>
          {/* LEFT: back + brand — shrink: 0 so it never wraps */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <Button
              type="text" size="small"
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate('/dashboard')}
              style={{ color: TOKEN.textSec, padding: 0, height: 28, width: 28 }}
            />
            <div style={{
              width: 30, height: 30, borderRadius: 8, background: '#8B5CF6',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 12px rgba(139,92,246,0.45)', flexShrink: 0,
            }}>
              <TeamOutlined style={{ color: '#fff', fontSize: 13 }} />
            </div>
            <div style={{ lineHeight: 1 }}>
              <Text style={{
                color: TOKEN.textPri, fontWeight: 800, fontSize: 14,
                display: 'block', whiteSpace: 'nowrap',
              }}>
                GESTÃO DE ATLETAS
              </Text>
              <Text style={{
                color: TOKEN.textMut, fontSize: 8, letterSpacing: '0.14em',
                fontFamily: "'JetBrains Mono', monospace", display: 'block',
              }}>
                THE ROSTER
              </Text>
            </div>
          </div>

          {/* MIDDLE: breadcrumb */}
          <div style={{
            flex: 1, display: 'flex', alignItems: 'center',
            gap: 6, paddingLeft: 20, overflow: 'hidden',
          }}>
            <Text
              onClick={() => navigate('/dashboard')}
              style={{ color: TOKEN.textMut, fontSize: 11, cursor: 'pointer', whiteSpace: 'nowrap' }}
            >
              Dashboard
            </Text>
            <Text style={{ color: TOKEN.textMut, fontSize: 11 }}>›</Text>
            <Text style={{ color: TOKEN.textSec, fontSize: 11, whiteSpace: 'nowrap' }}>
              Gestão de Atletas
            </Text>
            <Text style={{ color: TOKEN.textMut, fontSize: 11 }}>›</Text>
            <Text style={{
              color: TOKEN.colorPrimary, fontSize: 11, fontWeight: 600,
              fontFamily: "'JetBrains Mono', monospace", whiteSpace: 'nowrap',
            }}>
              The Roster
            </Text>
          </div>

          {/* RIGHT: badges + action — shrink: 0 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            {alerts > 0 && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 5,
                padding: '4px 10px', borderRadius: 20,
                background: 'rgba(255,0,60,0.1)', border: `1px solid rgba(255,0,60,0.35)`,
              }}>
                <span style={{
                  width: 6, height: 6, borderRadius: '50%',
                  background: TOKEN.colorPrimary, boxShadow: `0 0 5px ${TOKEN.colorPrimary}`,
                  flexShrink: 0,
                }} />
                <Text style={{ color: TOKEN.colorPrimary, fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>
                  {alerts} EM ALERTA
                </Text>
              </div>
            )}
            {inactive > 0 && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 5,
                padding: '4px 10px', borderRadius: 20,
                background: 'rgba(85,85,85,0.15)', border: `1px solid #3a3a3a`,
              }}>
                <Text style={{ color: TOKEN.textMut, fontSize: 10, fontWeight: 600, whiteSpace: 'nowrap' }}>
                  {inactive} INATIVOS
                </Text>
              </div>
            )}
            <Button
              type="primary" size="small"
              icon={<PlusOutlined />}
              style={{ fontWeight: 700, fontSize: 11, whiteSpace: 'nowrap' }}
            >
              NOVO ALUNO
            </Button>
          </div>
        </Header>

        {/* ── CONTENT ── */}
        <Content style={{ padding: '20px 24px' }}>

          {/* ── FILTER BAR ── separate card, breathes on its own line */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              padding: '14px 20px', borderRadius: 14, marginBottom: 16,
              background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`,
            }}
          >
            {/* Row 1: search */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <Input
                prefix={<SearchOutlined style={{ color: TOKEN.textMut }} />}
                placeholder="Buscar por nome ou plano de treino..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                allowClear
                style={{
                  maxWidth: 380, background: TOKEN.bgPage,
                  border: `1px solid ${TOKEN.border}`, borderRadius: 8,
                  color: TOKEN.textPri, fontSize: 12,
                }}
              />
              <div style={{ width: 1, height: 20, background: TOKEN.border }} />
              <FilterOutlined style={{ color: TOKEN.textMut, fontSize: 13 }} />
              <Text style={{ color: TOKEN.textMut, fontSize: 10, letterSpacing: '0.1em', fontFamily: "'JetBrains Mono', monospace' " }}>
                FILTROS
              </Text>
            </div>

            {/* Row 2: chip groups on one clean line */}
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'flex-start' }}>
              <ChipGroup<Status>
                label="STATUS"
                active={statusF}
                onChange={setStatusF}
                options={[
                  { value: 'all',     label: 'Todos' },
                  { value: 'ativo',   label: 'Ativo' },
                  { value: 'alerta',  label: 'Em Alerta' },
                  { value: 'inativo', label: 'Inativo' },
                ]}
              />
              <ChipGroup<Goal>
                label="OBJETIVO"
                active={goalF}
                onChange={setGoalF}
                options={[
                  { value: 'all',          label: 'Todos' },
                  { value: 'Hipertrofia',  label: 'Hipertrofia' },
                  { value: 'Performance',  label: 'Performance' },
                  { value: 'Emagrecimento',label: 'Emagrecimento' },
                  { value: 'Definição',    label: 'Definição' },
                ]}
              />
              <ChipGroup<Level>
                label="NÍVEL"
                active={levelF}
                onChange={setLevelF}
                options={[
                  { value: 'all',    label: 'Todos' },
                  { value: 'Elite',  label: '👑 Elite' },
                  { value: 'Pro',    label: '⚡ Pro' },
                  { value: 'Rookie', label: '🌱 Rookie' },
                ]}
              />
            </div>
          </motion.div>

          {/* Results count bar */}
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            marginBottom: 10, padding: '0 4px',
          }}>
            <Text style={{ color: TOKEN.textSec, fontSize: 12 }}>
              <span style={{
                color: TOKEN.textPri, fontWeight: 700,
                fontFamily: "'JetBrains Mono', monospace",
              }}>
                {filtered.length}
              </span>{' '}
              atleta{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}
              {(statusF !== 'all' || goalF !== 'all' || levelF !== 'all' || search) && (
                <button
                  onClick={() => { setSearch(''); setStatusF('all'); setGoalF('all'); setLevelF('all'); }}
                  style={{
                    marginLeft: 10, background: 'none', border: 'none',
                    color: TOKEN.colorPrimary, fontSize: 11, cursor: 'pointer',
                    fontFamily: 'Inter, sans-serif', padding: 0,
                  }}
                >
                  × Limpar filtros
                </button>
              )}
            </Text>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {/* View toggle pill */}
              <div style={{
                display: 'flex', gap: 3, padding: 3, borderRadius: 10,
                background: TOKEN.bgSurface, border: `1px solid ${TOKEN.border}`,
              }}>
                {(['essential', 'performance'] as const).map(mode => (
                  <button
                    key={mode}
                    onClick={e => { e.stopPropagation(); setViewMode(mode); }}
                    style={{
                      padding: '4px 14px', borderRadius: 7, cursor: 'pointer',
                      background: viewMode === mode ? TOKEN.bgCard : 'transparent',
                      border: `1px solid ${viewMode === mode ? TOKEN.border : 'transparent'}`,
                      color: viewMode === mode ? TOKEN.textPri : TOKEN.textMut,
                      fontSize: 10, fontWeight: viewMode === mode ? 700 : 400,
                      fontFamily: 'Inter, sans-serif', letterSpacing: '0.06em',
                      transition: 'all 0.15s ease', whiteSpace: 'nowrap',
                    }}
                  >
                    {mode === 'essential' ? 'ESSENCIAL' : 'PERFORMANCE'}
                  </button>
                ))}
              </div>

              {/* ENGINE IA badge */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <RobotOutlined style={{ color: TOKEN.green, fontSize: 11 }} />
                <Text style={{ color: TOKEN.green, fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>
                  ENGINE IA: {STUDENTS.length} ATLETAS
                </Text>
              </div>
            </div>
          </div>

          {/* Table */}
          <Table<StudentFull>
            dataSource={filtered}
            columns={columns}
            rowKey="id"
            pagination={false}
            onRow={record => ({
              onClick:      () => navigate(`/students/${record.id}`),
              onMouseEnter: e => { (e.currentTarget as HTMLElement).style.cursor = 'pointer'; },
            })}
            style={{ borderRadius: 14, overflow: 'hidden', border: `1.5px solid ${TOKEN.border}` }}
            rowClassName={(record) =>
              record.status === 'alerta' ? 'row-alert' : ''
            }
            locale={{
              emptyText: (
                <div style={{ padding: '40px 0', color: TOKEN.textMut, fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}>
                  Nenhum atleta encontrado para os filtros selecionados.
                </div>
              ),
            }}
          />

          {/* Inline style for alert row glow */}
          <style>{`
            .row-alert td { background: rgba(255,0,60,0.03) !important; }
            .ant-table-row:hover td { background: ${TOKEN.bgCardHover} !important; }
            .ant-table-thead > tr > th {
              font-size: 11px !important;
              letter-spacing: 0.1em !important;
              text-transform: uppercase !important;
              font-family: 'JetBrains Mono', monospace !important;
            }
          `}</style>

        </Content>
      </Layout>
    </ConfigProvider>
  );
};

export default Students;
