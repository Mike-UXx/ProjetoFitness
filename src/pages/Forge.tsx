import React, { useState, useMemo } from 'react';
import {
  ConfigProvider, Layout, Typography, Button, Input, Tag, Select,
  Tooltip, Switch, Slider, Divider, Avatar, Modal, Progress,
} from 'antd';
import {
  SearchOutlined, PlusOutlined, DeleteOutlined, ArrowLeftOutlined,
  ThunderboltOutlined, QuestionCircleOutlined, SaveOutlined,
  CopyOutlined, ExpandOutlined, CompressOutlined,
  RobotOutlined, CheckCircleOutlined, TeamOutlined,
  FireOutlined, WarningOutlined, LockOutlined,
} from '@ant-design/icons';
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer,
  Cell, Tooltip as ReTooltip,
} from 'recharts';
import {
  motion, AnimatePresence, Reorder,
} from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { antdTheme, TOKEN } from '@/theme';
import {
  STUDENTS, LEVEL_CONFIG, STATUS_CONFIG, GOAL_COLOR, leaderScoreColor,
  type StudentFull,
} from '@/data/students';

const { Header, Content, Sider } = Layout;
const { Text } = Typography;

// ─── Types ────────────────────────────────────────────────────────────────────

type MuscleGroup  = 'peito' | 'costas' | 'ombros' | 'biceps' | 'triceps' | 'pernas' | 'core' | 'gluteos';
type Complexity   = 'básico' | 'intermediário' | 'avançado';

interface ExerciseTemplate {
  id:         string;
  name:       string;
  muscle:     MuscleGroup;
  type:       'composto' | 'isolamento';
  complexity: Complexity;
  tip:        string;
  baseLoad:   number;
}

interface WorkoutExercise {
  uid:       string;
  exercise:  ExerciseTemplate;
  sets:      number;
  reps:      number;
  load:      number;
  rest:      number;
  autoRpe:   boolean;
  expanded:  boolean;
  rpeTarget: number;
}

interface WorkoutTemplate {
  id:      string;
  name:    string;
  items:   WorkoutExercise[];
  savedAt: string;
}

// ─── Exercise Library ─────────────────────────────────────────────────────────

const EXERCISE_LIBRARY: ExerciseTemplate[] = [
  { id:'e01', name:'Supino Reto',        muscle:'peito',   type:'composto',   complexity:'intermediário', tip:'Controle a descida em 3s. Escápulas retraídas.',                              baseLoad:60  },
  { id:'e02', name:'Supino Inclinado',   muscle:'peito',   type:'composto',   complexity:'intermediário', tip:'Inclinação de 30–45°. Evite hiperextensão lombar.',                           baseLoad:52  },
  { id:'e03', name:'Crucifixo',          muscle:'peito',   type:'isolamento', complexity:'básico',        tip:'Foco na fase excêntrica. Cotovelos semiflexionados.',                         baseLoad:16  },
  { id:'e04', name:'Peck Deck',          muscle:'peito',   type:'isolamento', complexity:'básico',        tip:'Amplitude máxima controlada. Sem compensação de ombro.',                     baseLoad:40  },
  { id:'e05', name:'Remada Curvada',     muscle:'costas',  type:'composto',   complexity:'avançado',      tip:'Tronco a 45°. Puxe para o umbigo, não para o peito.',                        baseLoad:70  },
  { id:'e06', name:'Puxada Frontal',     muscle:'costas',  type:'composto',   complexity:'intermediário', tip:'Deprime a escápula antes de puxar. Cotovelos para baixo.',                    baseLoad:55  },
  { id:'e07', name:'Remada Unilateral',  muscle:'costas',  type:'composto',   complexity:'intermediário', tip:'Rotação leve do tronco. Foco em retração escapular total.',                   baseLoad:28  },
  { id:'e08', name:'Pull-over',          muscle:'costas',  type:'isolamento', complexity:'intermediário', tip:'Mantém quadril baixo. Foco em grande dorsal.',                               baseLoad:20  },
  { id:'e09', name:'Desenvolvimento',    muscle:'ombros',  type:'composto',   complexity:'intermediário', tip:'Cotovelos alinhados ao tronco. Evite extensão total no topo.',               baseLoad:40  },
  { id:'e10', name:'Elevação Lateral',   muscle:'ombros',  type:'isolamento', complexity:'básico',        tip:'Cotovelos levemente flexionados. Polegar para baixo no topo.',                baseLoad:10  },
  { id:'e11', name:'Elevação Frontal',   muscle:'ombros',  type:'isolamento', complexity:'básico',        tip:'Controle a descida. Evite usar o impulso do tronco.',                        baseLoad:8   },
  { id:'e12', name:'Rosca Direta',       muscle:'biceps',  type:'isolamento', complexity:'básico',        tip:'Cotovelos fixos. Supine no topo. Descida em 2s.',                            baseLoad:30  },
  { id:'e13', name:'Rosca Martelo',      muscle:'biceps',  type:'isolamento', complexity:'básico',        tip:'Ativa braquial e braquiorradial. Cotovelos fixos.',                          baseLoad:14  },
  { id:'e14', name:'Tríceps Corda',      muscle:'triceps', type:'isolamento', complexity:'básico',        tip:'Abertura da corda ao final. Cotovelos ao lado do tronco.',                   baseLoad:20  },
  { id:'e15', name:'Tríceps Francês',    muscle:'triceps', type:'isolamento', complexity:'intermediário', tip:'Cotovelos apontando para cima. Descida controlada.',                         baseLoad:24  },
  { id:'e16', name:'Agachamento Livre',  muscle:'pernas',  type:'composto',   complexity:'intermediário', tip:'Profundidade mínima: paralelo. Joelhos no alinhamento dos pés.',             baseLoad:80  },
  { id:'e17', name:'Leg Press 45°',      muscle:'pernas',  type:'composto',   complexity:'básico',        tip:'Não trave os joelhos. Pés na largura dos ombros.',                           baseLoad:150 },
  { id:'e18', name:'Cadeira Extensora',  muscle:'pernas',  type:'isolamento', complexity:'básico',        tip:'Pausa de 1s no topo. Descida em 3s.',                                       baseLoad:45  },
  { id:'e19', name:'Mesa Flexora',       muscle:'pernas',  type:'isolamento', complexity:'básico',        tip:'Pelve neutra. Evite compensação de quadril.',                               baseLoad:38  },
  { id:'e20', name:'Stiff',              muscle:'gluteos', type:'composto',   complexity:'intermediário', tip:'Joelhos semiflexionados. Descida até sentir o alongamento.',                 baseLoad:60  },
  { id:'e21', name:'Hip Thrust',         muscle:'gluteos', type:'composto',   complexity:'intermediário', tip:'Pausa de 1–2s na extensão. Pelve posteriorizada.',                          baseLoad:90  },
  { id:'e22', name:'Elevação de Quadril',muscle:'gluteos', type:'isolamento', complexity:'básico',        tip:'Amplitude máxima. Squeeze isométrico no topo.',                             baseLoad:0   },
  { id:'e23', name:'Prancha',            muscle:'core',    type:'isolamento', complexity:'básico',        tip:'Quadril neutro. Respire normalmente. Não segure o ar.',                     baseLoad:0   },
  { id:'e24', name:'Crunch Abdominal',   muscle:'core',    type:'isolamento', complexity:'básico',        tip:'Só eleve o tronco, não o lombar. Mãos nas têmporas.',                       baseLoad:0   },
  { id:'e25', name:'Levantamento Terra', muscle:'costas',  type:'composto',   complexity:'avançado',      tip:'Coluna neutra do início ao fim. Empurre o chão, não puxe a barra.',         baseLoad:100 },
];

const MUSCLE_LABELS: Record<MuscleGroup, string> = {
  peito:'Peito', costas:'Costas', ombros:'Ombros',
  biceps:'Bíceps', triceps:'Tríceps', pernas:'Pernas',
  core:'Core', gluteos:'Glúteos',
};

const MUSCLE_COLORS: Record<MuscleGroup, string> = {
  peito:'#FF6B9D', costas:'#4488FF', ombros:'#FFB347',
  biceps:'#32CB63', triceps:'#AA66FF', pernas:'#FFCB00',
  core:'#FF6B6B', gluteos:'#66FFD4',
};

const COMPLEXITY_CONFIG: Record<Complexity, { label: string; color: string }> = {
  'básico':        { label: 'BÁSICO',   color: TOKEN.green        },
  'intermediário': { label: 'INTER.',   color: TOKEN.yellow       },
  'avançado':      { label: 'AVANÇADO', color: TOKEN.colorPrimary },
};

// Smart presets by goal: exercise IDs for each training focus
const SMART_PRESETS: Record<string, string[]> = {
  'Hipertrofia':    ['e01', 'e05', 'e09', 'e06', 'e16', 'e21'],
  'Performance':    ['e25', 'e16', 'e05', 'e01', 'e20'],
  'Emagrecimento':  ['e16', 'e01', 'e06', 'e21', 'e23', 'e17'],
  'Definição':      ['e02', 'e06', 'e09', 'e18', 'e14', 'e23'],
};

// Bulk edit muscle groups
type BulkGroup = 'todos' | 'empurrar' | 'puxar' | 'pernas' | 'core';

const BULK_GROUPS: Record<BulkGroup, { label: string; emoji: string; muscles: MuscleGroup[] | null }> = {
  todos:    { label: 'Todos',    emoji: '⚡', muscles: null },
  empurrar: { label: 'Empurrar', emoji: '💪', muscles: ['peito', 'ombros', 'triceps'] },
  puxar:    { label: 'Puxar',    emoji: '🦾', muscles: ['costas', 'biceps'] },
  pernas:   { label: 'Pernas',   emoji: '🦵', muscles: ['pernas', 'gluteos'] },
  core:     { label: 'Core',     emoji: '🔥', muscles: ['core'] },
};

// ─── Volume Tooltip ───────────────────────────────────────────────────────────

const VolumeTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div style={{ background: TOKEN.bgCard, border: `1px solid ${TOKEN.border}`, borderRadius: 8, padding: '8px 12px', fontSize: 11 }}>
      <div style={{ color: MUSCLE_COLORS[d.muscle as MuscleGroup], fontWeight: 700, marginBottom: 4 }}>
        {MUSCLE_LABELS[d.muscle as MuscleGroup]}
      </div>
      <div style={{ color: TOKEN.textSec, fontFamily: "'JetBrains Mono', monospace" }}>
        {d.tonnage.toFixed(0)} kg / tonelagem
      </div>
    </div>
  );
};

// ─── Auto-RPE suggestion ──────────────────────────────────────────────────────

const suggestLoad = (base: number, rpeTarget: number): number => {
  const pct = 0.5 + (rpeTarget - 1) * (0.5 / 9);
  return Math.round(base * pct);
};

// ─── Exercise Drawer ──────────────────────────────────────────────────────────

interface DrawerProps {
  onAdd:        (ex: ExerciseTemplate) => void;
  added:        Set<string>;
  athleteLevel?: string;
  athleteGoal?:  string;
}

const ExerciseDrawer: React.FC<DrawerProps> = ({ onAdd, added, athleteLevel, athleteGoal }) => {
  const [search,       setSearch]       = useState('');
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | 'all'>('all');
  const [showPresets,  setShowPresets]  = useState(true);

  // Filter out 'avançado' for Rookies entirely; warn on 'avançado' for Pros
  const complexityLimit: Complexity | null =
    athleteLevel === 'Rookie' ? 'intermediário' : null;

  const filtered = useMemo(() =>
    EXERCISE_LIBRARY.filter(e => {
      const matchSearch = e.name.toLowerCase().includes(search.toLowerCase());
      const matchMuscle = muscleFilter === 'all' || e.muscle === muscleFilter;
      // Rookies never see 'avançado'
      const matchLevel  = !complexityLimit || e.complexity !== 'avançado';
      return matchSearch && matchMuscle && matchLevel;
    }),
  [search, muscleFilter, complexityLimit]);

  const presetExercises = useMemo(() => {
    if (!athleteGoal) return [];
    const ids = SMART_PRESETS[athleteGoal] || [];
    return EXERCISE_LIBRARY.filter(e => ids.includes(e.id) && (!complexityLimit || e.complexity !== 'avançado'));
  }, [athleteGoal, complexityLimit]);

  const muscleOptions = [
    { value: 'all', label: 'Todos' },
    ...Object.entries(MUSCLE_LABELS).map(([v, label]) => ({ value: v, label })),
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 10 }}>

      {/* Search + filter */}
      <div>
        <Text style={{ color: TOKEN.textMut, fontSize: 9, letterSpacing: '0.16em', fontFamily: "'JetBrains Mono', monospace", display: 'block', marginBottom: 8 }}>
          BIBLIOTECA DE EXERCÍCIOS
        </Text>
        <Input
          prefix={<SearchOutlined style={{ color: TOKEN.textMut }} />}
          placeholder="Buscar exercício..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ background: TOKEN.bgPage, border: `1px solid ${TOKEN.border}`, borderRadius: 8, color: TOKEN.textPri, fontSize: 12, marginBottom: 8 }}
        />
        <Select
          value={muscleFilter}
          onChange={v => setMuscleFilter(v as MuscleGroup | 'all')}
          options={muscleOptions}
          style={{ width: '100%' }}
          styles={{ popup: { root: { background: TOKEN.bgCard, border: `1px solid ${TOKEN.border}` } } }}
        />
      </div>

      {/* Rookie filter notice */}
      {athleteLevel === 'Rookie' && (
        <div style={{
          padding: '6px 10px', borderRadius: 8,
          background: 'rgba(255,203,0,0.06)', border: `1px solid rgba(255,203,0,0.22)`,
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          <LockOutlined style={{ color: TOKEN.yellow, fontSize: 10 }} />
          <Text style={{ color: TOKEN.yellow, fontSize: 9, fontWeight: 600 }}>
            Exercícios avançados ocultos para Rookie
          </Text>
        </div>
      )}

      <Divider style={{ borderColor: TOKEN.border, margin: '0' }} />

      {/* Smart Presets section */}
      {presetExercises.length > 0 && (
        <div>
          <button
            onClick={() => setShowPresets(p => !p)}
            style={{
              width: '100%', background: 'rgba(255,0,60,0.05)',
              border: `1px solid rgba(255,0,60,0.22)`, borderRadius: 8,
              padding: '7px 10px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 7,
            }}
          >
            <RobotOutlined style={{ color: TOKEN.colorPrimary, fontSize: 11 }} />
            <Text style={{ color: TOKEN.colorPrimary, fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', flex: 1, textAlign: 'left' }}>
              SUGESTÕES IA — {athleteGoal?.toUpperCase()}
            </Text>
            <span style={{ color: TOKEN.textMut, fontSize: 10 }}>{showPresets ? '▲' : '▼'}</span>
          </button>

          <AnimatePresence>
            {showPresets && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.18 }}
                style={{ overflow: 'hidden' }}
              >
                <div style={{ paddingTop: 6, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {presetExercises.map(ex => {
                    const isAdded = added.has(ex.id);
                    const color   = MUSCLE_COLORS[ex.muscle];
                    return (
                      <div
                        key={ex.id}
                        onClick={() => !isAdded && onAdd(ex)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 8,
                          padding: '8px 10px', borderRadius: 8, cursor: isAdded ? 'default' : 'pointer',
                          background: isAdded ? TOKEN.bgSurface : `${TOKEN.colorPrimary}08`,
                          border: `1px solid ${isAdded ? TOKEN.border : `${TOKEN.colorPrimary}33`}`,
                          opacity: isAdded ? 0.5 : 1,
                          transition: 'all 0.15s',
                        }}
                      >
                        <div style={{ width: 3, height: 28, borderRadius: 3, background: isAdded ? TOKEN.textMut : color, boxShadow: isAdded ? 'none' : `0 0 6px ${color}88`, flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <Text style={{ color: isAdded ? TOKEN.textMut : TOKEN.textPri, fontWeight: 600, fontSize: 11, display: 'block' }}>
                            {ex.name}
                          </Text>
                          <Text style={{ color: color, fontSize: 8, fontWeight: 700, letterSpacing: '0.08em', fontFamily: "'JetBrains Mono', monospace" }}>
                            {MUSCLE_LABELS[ex.muscle].toUpperCase()}
                          </Text>
                        </div>
                        {isAdded
                          ? <CheckCircleOutlined style={{ color: TOKEN.textMut, fontSize: 12 }} />
                          : <PlusOutlined style={{ color: TOKEN.colorPrimary, fontSize: 12 }} />
                        }
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <Divider style={{ borderColor: TOKEN.border, margin: '8px 0 0' }} />
        </div>
      )}

      {/* Full library list */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 5 }}>
        <AnimatePresence>
          {filtered.map(ex => {
            const isAdded   = added.has(ex.id);
            const color     = MUSCLE_COLORS[ex.muscle];
            const compCfg   = COMPLEXITY_CONFIG[ex.complexity];
            const isAdvWarn = !isAdded && athleteLevel === 'Pro' && ex.complexity === 'avançado';
            return (
              <motion.div
                key={ex.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
              >
                <Tooltip title={isAdvWarn ? `Exercício avançado — confirme que ${athleteLevel} tem técnica adequada` : ex.tip} overlayStyle={{ maxWidth: 240 }}>
                  <div
                    onClick={() => !isAdded && onAdd(ex)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '9px 10px', borderRadius: 10, cursor: isAdded ? 'default' : 'pointer',
                      background: isAdvWarn ? 'rgba(255,0,60,0.04)' : (isAdded ? TOKEN.bgSurface : TOKEN.bgCard),
                      border: `1.5px solid ${isAdvWarn ? 'rgba(255,0,60,0.25)' : (isAdded ? TOKEN.border + '44' : TOKEN.border)}`,
                      opacity: isAdded ? 0.42 : 1,
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{
                      width: 4, height: 32, borderRadius: 4, flexShrink: 0,
                      background: isAdded ? TOKEN.textMut : color,
                      boxShadow: isAdded ? 'none' : `0 0 7px ${color}77`,
                    }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <Text style={{ color: isAdded ? TOKEN.textMut : TOKEN.textPri, fontWeight: 600, fontSize: 11, lineHeight: 1.2 }}>
                          {ex.name}
                        </Text>
                        {isAdvWarn && <WarningOutlined style={{ color: TOKEN.colorPrimary, fontSize: 10 }} />}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}>
                        <span style={{ fontSize: 8, color, fontWeight: 700, letterSpacing: '0.08em', fontFamily: "'JetBrains Mono', monospace" }}>
                          {MUSCLE_LABELS[ex.muscle].toUpperCase()}
                        </span>
                        <span style={{ fontSize: 8, color: TOKEN.textMut }}>•</span>
                        <span style={{
                          fontSize: 8, fontWeight: 700, letterSpacing: '0.06em',
                          color: compCfg.color, fontFamily: "'JetBrains Mono', monospace",
                        }}>
                          {compCfg.label}
                        </span>
                      </div>
                    </div>
                    {isAdded
                      ? <CheckCircleOutlined style={{ color: TOKEN.textMut, fontSize: 12 }} />
                      : <PlusOutlined style={{ color: TOKEN.textSec, fontSize: 12 }} />
                    }
                  </div>
                </Tooltip>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '28px 0' }}>
            <Text style={{ color: TOKEN.textMut, fontSize: 11 }}>Nenhum exercício encontrado.</Text>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Exercise Card ────────────────────────────────────────────────────────────

interface ExerciseCardProps {
  item:     WorkoutExercise;
  index:    number;
  onChange: (uid: string, patch: Partial<WorkoutExercise>) => void;
  onRemove: (uid: string) => void;
  bulkHighlight?: boolean;
}

const ExerciseCard: React.FC<ExerciseCardProps> = ({ item, index, onChange, onRemove, bulkHighlight }) => {
  const color = MUSCLE_COLORS[item.exercise.muscle];
  const e     = item.exercise;

  const fieldStyle = (active?: boolean): React.CSSProperties => ({
    background:   TOKEN.bgPage,
    border:       `1.5px solid ${active ? color : TOKEN.border}`,
    borderRadius: 8,
    color:        TOKEN.textPri,
    fontSize:     12,
    boxShadow:    active ? `0 0 10px ${color}33` : 'none',
    transition:   'border-color 0.2s ease, box-shadow 0.2s ease',
  });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -16, scale: 0.96 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      style={{
        borderRadius: 14,
        background:   TOKEN.bgCard,
        border:       `1.5px solid ${bulkHighlight ? '#8B5CF6' : (item.autoRpe ? color : TOKEN.border)}`,
        boxShadow:    bulkHighlight ? '0 0 14px rgba(139,92,246,0.2)' : (item.autoRpe ? `0 0 18px ${color}22` : 'none'),
        overflow:     'hidden',
        transition:   'border-color 0.3s ease, box-shadow 0.3s ease',
      }}
    >
      {/* Card header */}
      <div
        style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '12px 14px',
          borderBottom: item.expanded ? `1px solid ${TOKEN.border}22` : 'none',
          cursor: 'pointer',
        }}
        onClick={() => onChange(item.uid, { expanded: !item.expanded })}
      >
        <div style={{
          width: 4, height: 36, borderRadius: 4, flexShrink: 0,
          background: color, boxShadow: `0 0 10px ${color}77`,
        }} />
        <div style={{
          width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
          background: `${color}20`, border: `1.5px solid ${color}55`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 11, color }}>
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <Text style={{ color: TOKEN.textPri, fontWeight: 700, fontSize: 13, display: 'block', lineHeight: 1.2 }}>
            {e.name}
          </Text>
          <Text style={{ color: TOKEN.textSec, fontSize: 10 }}>
            {item.sets}×{item.reps} · {item.load}kg · {item.rest}s descanso
          </Text>
        </div>

        {item.autoRpe && (
          <Tooltip title="Auto-RPE ativo — carga sugerida pela Engine IA">
            <div style={{
              display: 'flex', alignItems: 'center', gap: 4, padding: '3px 8px', borderRadius: 20,
              background: `${color}15`, border: `1px solid ${color}55`,
            }}>
              <RobotOutlined style={{ color, fontSize: 10 }} />
              <Text style={{ color, fontSize: 9, fontWeight: 700, letterSpacing: '0.1em' }}>AUTO-RPE</Text>
            </div>
          </Tooltip>
        )}

        <div style={{ display: 'flex', gap: 4 }}>
          <Button
            type="text" size="small"
            icon={item.expanded ? <CompressOutlined /> : <ExpandOutlined />}
            style={{ color: TOKEN.textMut }}
            onClick={ev => { ev.stopPropagation(); onChange(item.uid, { expanded: !item.expanded }); }}
          />
          <Button
            type="text" size="small" icon={<DeleteOutlined />}
            style={{ color: TOKEN.textMut }}
            onClick={ev => { ev.stopPropagation(); onRemove(item.uid); }}
          />
        </div>
      </div>

      {/* Expanded body */}
      <AnimatePresence>
        {item.expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 14 }}>

              <div style={{ padding: '8px 12px', borderRadius: 8, background: `${color}0D`, border: `1px solid ${color}22` }}>
                <Text style={{ fontSize: 11, color: TOKEN.textSec }}>💡 {e.tip}</Text>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 10 }}>
                {[
                  { label: 'Séries',   key: 'sets'  as const, min: 1,  max: 10,  suffix: ''   },
                  { label: 'Reps',     key: 'reps'  as const, min: 1,  max: 50,  suffix: ''   },
                  { label: 'Carga',    key: 'load'  as const, min: 0,  max: 300, suffix: 'kg' },
                  { label: 'Descanso', key: 'rest'  as const, min: 15, max: 300, suffix: 's'  },
                ].map(field => (
                  <div key={field.key}>
                    <Text style={{ fontSize: 10, color: TOKEN.textSec, display: 'block', marginBottom: 5 }}>{field.label}</Text>
                    <div style={{ display: 'flex', alignItems: 'center', ...fieldStyle(false), padding: '6px 8px', gap: 4 }}>
                      <button
                        onClick={() => onChange(item.uid, { [field.key]: Math.max(field.min, item[field.key] - (field.key === 'rest' ? 15 : 1)) })}
                        style={{ background: 'none', border: 'none', color: TOKEN.textSec, cursor: 'pointer', fontSize: 14, lineHeight: 1, padding: '0 2px' }}
                      >−</button>
                      <span style={{ flex: 1, textAlign: 'center', fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 14, color }}>
                        {item[field.key]}{field.suffix}
                      </span>
                      <button
                        onClick={() => onChange(item.uid, { [field.key]: Math.min(field.max, item[field.key] + (field.key === 'rest' ? 15 : 1)) })}
                        style={{ background: 'none', border: 'none', color: TOKEN.textSec, cursor: 'pointer', fontSize: 14, lineHeight: 1, padding: '0 2px' }}
                      >+</button>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 12px', borderRadius: 10,
                background: item.autoRpe ? `${color}0D` : TOKEN.bgPage,
                border: `1.5px solid ${item.autoRpe ? `${color}44` : TOKEN.border}`,
                transition: 'all 0.25s ease',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Switch
                    size="small"
                    checked={item.autoRpe}
                    onChange={v => {
                      const newLoad = v ? suggestLoad(e.baseLoad, item.rpeTarget) : item.load;
                      onChange(item.uid, { autoRpe: v, load: newLoad });
                    }}
                    style={{ background: item.autoRpe ? color : TOKEN.border }}
                  />
                  <div>
                    <Text style={{ color: item.autoRpe ? color : TOKEN.textSec, fontWeight: 600, fontSize: 12 }}>Auto-RPE</Text>
                    <Text style={{ color: TOKEN.textMut, fontSize: 10, display: 'block' }}>
                      {item.autoRpe ? `IA sugere ${item.load}kg para RPE ${item.rpeTarget}` : 'IA sugere carga ideal por biofeedback'}
                    </Text>
                  </div>
                </div>
                <Tooltip title="Engine IA cruza os dados de check-in do atleta para sugerir a carga ideal que maximize o estímulo sem risco de overtraining.">
                  <QuestionCircleOutlined style={{ color: TOKEN.textMut, fontSize: 13, cursor: 'help' }} />
                </Tooltip>
              </div>

              <AnimatePresence>
                {item.autoRpe && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.18 }}
                    style={{ overflow: 'hidden' }}
                  >
                    <div style={{ padding: '10px 12px', borderRadius: 10, background: TOKEN.bgPage, border: `1px solid ${TOKEN.border}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                        <Text style={{ fontSize: 11, color: TOKEN.textSec }}>RPE Alvo</Text>
                        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 18, color }}>
                          {item.rpeTarget}<span style={{ fontSize: 10, color: TOKEN.textMut, marginLeft: 4 }}>/10</span>
                        </span>
                      </div>
                      <ConfigProvider theme={{ ...antdTheme, token: { ...antdTheme.token, colorPrimary: color } }}>
                        <Slider
                          min={6} max={10} step={0.5}
                          value={item.rpeTarget}
                          onChange={v => {
                            const newLoad = suggestLoad(e.baseLoad, v);
                            onChange(item.uid, { rpeTarget: v, load: newLoad });
                          }}
                          marks={{ 6: '6', 7: '7', 8: '8', 9: '9', 10: '10' }}
                          tooltip={{ formatter: v => `RPE ${v}` }}
                        />
                      </ConfigProvider>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// ─── Volume Chart ─────────────────────────────────────────────────────────────

const VolumeChart: React.FC<{ items: WorkoutExercise[] }> = ({ items }) => {
  const MAX_SAFE = 12000;

  const muscleVolume = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of items) {
      const key = item.exercise.muscle;
      map[key] = (map[key] || 0) + item.sets * item.reps * item.load;
    }
    return Object.entries(map).map(([muscle, tonnage]) => ({ muscle, tonnage }));
  }, [items]);

  const total      = muscleVolume.reduce((s, d) => s + d.tonnage, 0);
  const pct        = Math.min(100, Math.round((total / MAX_SAFE) * 100));
  const overloaded = total > MAX_SAFE;

  if (items.length === 0) {
    return <Text style={{ color: TOKEN.textMut, fontSize: 11, fontStyle: 'italic', whiteSpace: 'nowrap' }}>Adicione exercícios para ver o volume</Text>;
  }

  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', width: '100%', height: '100%', minWidth: 0 }}>
      <div style={{ flex: 1, height: 40, minWidth: 0, overflow: 'hidden' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={muscleVolume} margin={{ top: 4, right: 0, left: -32, bottom: 0 }}>
            <XAxis
              dataKey="muscle"
              tick={{ fill: TOKEN.textMut, fontSize: 9, fontFamily: "'JetBrains Mono', monospace" }}
              tickFormatter={v => MUSCLE_LABELS[v as MuscleGroup]?.substring(0, 3).toUpperCase() || v}
              axisLine={false} tickLine={false}
            />
            <YAxis hide />
            <ReTooltip content={<VolumeTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Bar dataKey="tonnage" radius={[4, 4, 0, 0]} maxBarSize={40}>
              {muscleVolume.map((entry, i) => (
                <Cell key={i} fill={MUSCLE_COLORS[entry.muscle as MuscleGroup]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div style={{ textAlign: 'right', flexShrink: 0, lineHeight: 1 }}>
        <div style={{
          fontFamily: "'JetBrains Mono', monospace", fontWeight: 900, fontSize: 15,
          color: overloaded ? TOKEN.colorPrimary : total > MAX_SAFE * 0.75 ? TOKEN.yellow : TOKEN.green,
          transition: 'color 0.3s ease',
        }}>
          {total >= 1000 ? `${(total / 1000).toFixed(1)}t` : `${total}kg`}
        </div>
        <Text style={{ fontSize: 8, color: overloaded ? TOKEN.colorPrimary : TOKEN.textMut, letterSpacing: '0.08em', fontWeight: overloaded ? 700 : 400 }}>
          {overloaded ? '⚠ SOBRECARGA' : `${pct}% LIM`}
        </Text>
      </div>
    </div>
  );
};

// ─── Save Template Modal ──────────────────────────────────────────────────────

const SaveModal: React.FC<{
  open: boolean; items: WorkoutExercise[];
  onSave: (name: string) => void; onCancel: () => void;
}> = ({ open, items, onSave, onCancel }) => {
  const [name, setName] = useState('');
  return (
    <Modal
      open={open} onCancel={onCancel} footer={null} closable
      title={<Text style={{ color: TOKEN.textPri, fontWeight: 700 }}>Salvar como Template</Text>}
      styles={{
        content: { background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`, borderRadius: 16 },
        header:  { background: TOKEN.bgCard, borderBottom: `1px solid ${TOKEN.border}` },
        mask:    { backdropFilter: 'blur(4px)' },
      }}
    >
      <div style={{ padding: '16px 0', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Text style={{ color: TOKEN.textSec, fontSize: 13 }}>
          Este template ficará disponível para replicar para qualquer aluno com 1 clique.
        </Text>
        <div style={{ padding: '12px 14px', borderRadius: 10, background: TOKEN.bgSurface, border: `1px solid ${TOKEN.border}` }}>
          <Text style={{ color: TOKEN.textMut, fontSize: 10, display: 'block', marginBottom: 6 }}>RESUMO</Text>
          <Text style={{ color: TOKEN.textPri, fontSize: 12 }}>
            {items.length} exercícios  ·  {items.reduce((s, i) => s + i.sets, 0)} séries totais
          </Text>
        </div>
        <div>
          <Text style={{ color: TOKEN.textSec, fontSize: 11, display: 'block', marginBottom: 8 }}>Nome do template:</Text>
          <Input
            placeholder="Ex: Base Hipertrofia A — Peito/Ombros"
            value={name}
            onChange={e => setName(e.target.value)}
            style={{ background: TOKEN.bgPage, border: `1.5px solid ${TOKEN.border}`, borderRadius: 8, color: TOKEN.textPri, fontSize: 13 }}
            onPressEnter={() => name.trim() && onSave(name)}
          />
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button block onClick={onCancel} style={{ borderColor: TOKEN.border, color: TOKEN.textSec, background: 'transparent' }}>Cancelar</Button>
          <Button type="primary" block disabled={!name.trim()} onClick={() => onSave(name)} style={{ fontWeight: 700 }}>
            SALVAR TEMPLATE
          </Button>
        </div>
      </div>
    </Modal>
  );
};

// ─── Replicate Modal ──────────────────────────────────────────────────────────

const MOCK_STUDENTS = [
  { id:'s1', name:'Lucas Mendes',   initials:'LM', plan:'Hipertrofia A' },
  { id:'s2', name:'Carla Souza',    initials:'CS', plan:'Definição Pro' },
  { id:'s3', name:'Diego Ferreira', initials:'DF', plan:'Força Max'     },
  { id:'s4', name:'Ana Rodrigues',  initials:'AR', plan:'Hipertrofia B' },
  { id:'s5', name:'Marcos Lima',    initials:'ML', plan:'Resistência'   },
  { id:'s6', name:'Beatriz Rocha',  initials:'BR', plan:'Definição Pro' },
];

const ReplicateModal: React.FC<{
  open: boolean; templateName: string; onClose: () => void;
}> = ({ open, templateName, onClose }) => {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [done,     setDone]     = useState(false);

  const toggle = (id: string) => setSelected(prev => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });

  const handleApply = () => {
    setDone(true);
    setTimeout(() => { setDone(false); setSelected(new Set()); onClose(); }, 1600);
  };

  return (
    <Modal
      open={open} onCancel={onClose} footer={null} closable
      title={<Text style={{ color: TOKEN.textPri, fontWeight: 700 }}>Replicar Template</Text>}
      styles={{
        content: { background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`, borderRadius: 16 },
        header:  { background: TOKEN.bgCard, borderBottom: `1px solid ${TOKEN.border}` },
        mask:    { backdropFilter: 'blur(4px)' },
      }}
    >
      <div style={{ padding: '16px 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Text style={{ color: TOKEN.textSec, fontSize: 12 }}>
          Aplicar <strong style={{ color: TOKEN.textPri }}>"{templateName}"</strong> para:
        </Text>
        {MOCK_STUDENTS.map(s => (
          <div
            key={s.id}
            onClick={() => toggle(s.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 14px', borderRadius: 10, cursor: 'pointer',
              background: selected.has(s.id) ? 'rgba(255,0,60,0.06)' : TOKEN.bgSurface,
              border: `1.5px solid ${selected.has(s.id) ? TOKEN.colorPrimary : TOKEN.border}`,
              transition: 'all 0.15s',
            }}
          >
            <Avatar size={32} style={{ background: selected.has(s.id) ? TOKEN.colorPrimary : TOKEN.border, fontWeight: 700, fontSize: 11, flexShrink: 0 }}>
              {s.initials}
            </Avatar>
            <div style={{ flex: 1 }}>
              <Text style={{ color: TOKEN.textPri, fontWeight: 600, fontSize: 12, display: 'block' }}>{s.name}</Text>
              <Text style={{ color: TOKEN.textSec, fontSize: 10 }}>{s.plan}</Text>
            </div>
            {selected.has(s.id) && <CheckCircleOutlined style={{ color: TOKEN.colorPrimary, fontSize: 16 }} />}
          </div>
        ))}
        <Button
          type="primary" block size="large"
          icon={done ? <CheckCircleOutlined /> : <TeamOutlined />}
          disabled={selected.size === 0}
          onClick={handleApply}
          style={{ borderRadius: 10, fontWeight: 700, fontSize: 13, letterSpacing: '0.08em' }}
        >
          {done
            ? `✓ Aplicado para ${selected.size} aluno${selected.size > 1 ? 's' : ''}`
            : `APLICAR PARA ${selected.size} ALUNO${selected.size !== 1 ? 'S' : ''}`
          }
        </Button>
      </div>
    </Modal>
  );
};

// ─── Bulk Edit Bar ────────────────────────────────────────────────────────────

interface BulkEditBarProps {
  canvas:   WorkoutExercise[];
  onChange: (uid: string, patch: Partial<WorkoutExercise>) => void;
  highlightGroup: BulkGroup;
  onGroupChange:  (g: BulkGroup) => void;
}

const BulkEditBar: React.FC<BulkEditBarProps> = ({ canvas, onChange, highlightGroup, onGroupChange }) => {
  const [pct,     setPct]     = useState(10);
  const [mode,    setMode]    = useState<'+' | '-'>('+');
  const [applied, setApplied] = useState<'load' | 'rpe' | null>(null);

  const matchingItems = useMemo(() => {
    const muscles = BULK_GROUPS[highlightGroup].muscles;
    if (!muscles) return canvas;
    return canvas.filter(i => muscles.includes(i.exercise.muscle));
  }, [canvas, highlightGroup]);

  const applyBulk = (field: 'load' | 'rpe') => {
    const factor = mode === '+' ? 1 + pct / 100 : 1 - pct / 100;
    matchingItems.forEach(item => {
      if (field === 'load') {
        onChange(item.uid, { load: Math.max(0, Math.round(item.load * factor)) });
      } else {
        const newRpe = Math.min(10, Math.max(6, +(item.rpeTarget * factor).toFixed(1)));
        onChange(item.uid, { rpeTarget: newRpe, autoRpe: true, load: suggestLoad(item.exercise.baseLoad, newRpe) });
      }
    });
    setApplied(field);
    setTimeout(() => setApplied(null), 2200);
  };

  const accentColor = mode === '+' ? TOKEN.green : TOKEN.colorPrimary;
  const accentBg    = mode === '+' ? 'rgba(50,203,99,0.08)' : 'rgba(255,0,60,0.07)';

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        padding: '12px 16px', borderRadius: 12, marginBottom: 16,
        background: TOKEN.bgCard,
        border: `1.5px solid rgba(139,92,246,0.3)`,
        boxShadow: '0 0 20px rgba(139,92,246,0.07)',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <div style={{ width: 20, height: 20, borderRadius: 6, background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <RobotOutlined style={{ color: '#8B5CF6', fontSize: 10 }} />
          </div>
          <Text style={{ color: TOKEN.textSec, fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Edição em Massa
          </Text>
        </div>
        <div style={{
          padding: '2px 10px', borderRadius: 20,
          background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.25)',
        }}>
          <Text style={{ color: '#8B5CF6', fontSize: 9, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>
            {matchingItems.length} EX. AFETADOS
          </Text>
        </div>
      </div>

      {/* Group chips */}
      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 10 }}>
        {(Object.entries(BULK_GROUPS) as [BulkGroup, typeof BULK_GROUPS[BulkGroup]][]).map(([key, def]) => {
          const active = highlightGroup === key;
          return (
            <button
              key={key}
              onClick={() => onGroupChange(key)}
              style={{
                padding: '4px 11px', borderRadius: 20, cursor: 'pointer',
                fontFamily: 'Inter, sans-serif', fontSize: 10,
                fontWeight: active ? 700 : 400,
                background: active ? 'rgba(139,92,246,0.12)' : 'transparent',
                border: `1.5px solid ${active ? '#8B5CF6' : TOKEN.border}`,
                color: active ? '#8B5CF6' : TOKEN.textSec,
                transition: 'all 0.15s',
              }}
            >
              {def.emoji} {def.label}
            </button>
          );
        })}
      </div>

      {/* Controls row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>

        {/* +/- toggle */}
        <div style={{ display: 'flex', borderRadius: 8, overflow: 'hidden', border: `1px solid ${TOKEN.border}`, flexShrink: 0 }}>
          {(['+', '-'] as const).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              style={{
                width: 34, height: 30, cursor: 'pointer', fontSize: 18, fontWeight: 800,
                background: mode === m ? accentBg : TOKEN.bgPage,
                border: 'none',
                color: mode === m ? accentColor : TOKEN.textMut,
                lineHeight: 1, transition: 'all 0.15s',
              }}
            >
              {m}
            </button>
          ))}
        </div>

        {/* % pills */}
        {[5, 10, 15].map(p => (
          <button
            key={p}
            onClick={() => setPct(p)}
            style={{
              padding: '5px 12px', borderRadius: 8, cursor: 'pointer',
              fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 12,
              background: pct === p ? accentBg : TOKEN.bgPage,
              border: `1.5px solid ${pct === p ? accentColor : TOKEN.border}`,
              color: pct === p ? accentColor : TOKEN.textSec,
              transition: 'all 0.15s',
            }}
          >
            {p}%
          </button>
        ))}

        <div style={{ flex: 1 }} />

        {/* Apply Carga */}
        <Tooltip title="Aplica o percentual de ajuste no campo Carga (kg) de todos os exercícios selecionados">
          <Button
            size="small"
            type={applied === 'load' ? 'default' : 'primary'}
            disabled={matchingItems.length === 0 || applied !== null}
            onClick={() => applyBulk('load')}
            style={{
              fontWeight: 700, fontSize: 10, letterSpacing: '0.04em',
              ...(applied === 'load' ? { background: 'rgba(50,203,99,0.1)', borderColor: TOKEN.green, color: TOKEN.green } : {}),
            }}
          >
            {applied === 'load' ? '✓ CARGA APLICADA' : `${mode}${pct}% CARGA`}
          </Button>
        </Tooltip>

        {/* Apply RPE */}
        <Tooltip title="Ajusta o RPE alvo e recalcula a carga sugerida pela IA para todos os exercícios selecionados">
          <Button
            size="small"
            disabled={matchingItems.length === 0 || applied !== null}
            onClick={() => applyBulk('rpe')}
            style={{
              fontWeight: 700, fontSize: 10, letterSpacing: '0.04em',
              borderColor: applied === 'rpe' ? TOKEN.green : 'rgba(139,92,246,0.5)',
              color: applied === 'rpe' ? TOKEN.green : '#8B5CF6',
              background: applied === 'rpe' ? 'rgba(50,203,99,0.08)' : 'rgba(139,92,246,0.06)',
            }}
          >
            {applied === 'rpe' ? '✓ RPE APLICADO' : `${mode}${pct}% RPE`}
          </Button>
        </Tooltip>
      </div>
    </motion.div>
  );
};

// ─── Athlete Context Panel ────────────────────────────────────────────────────

const AthleteContextPanel: React.FC<{ student: StudentFull }> = ({ student }) => {
  const s  = student;
  const lc = LEVEL_CONFIG[s.level];
  const goalColor = GOAL_COLOR[s.goal];

  const advisory =
    s.recovery >= 80 ? {
      text: 'PERFORMANCE TOTAL',   color: TOKEN.green,
      bg: 'rgba(50,203,99,0.07)',  note: 'Condição ideal. Progressão de carga segura.',
    } :
    s.recovery >= 60 ? {
      text: 'REDUZIR VOLUME 10%',  color: TOKEN.yellow,
      bg: 'rgba(255,203,0,0.07)', note: 'Reduza 1 série por exercício. Monitore RPE.',
    } :
    s.recovery >= 40 ? {
      text: 'REDUZIR CARGA 15%',   color: '#FF8C00',
      bg: 'rgba(255,140,0,0.07)', note: 'Priorize técnica. Evite falha muscular.',
    } : {
      text: 'DESCANSO RECOMENDADO', color: TOKEN.colorPrimary,
      bg: 'rgba(255,0,60,0.07)',   note: 'Recovery crítico. Substitua por cardio leve.',
    };

  const psrMetrics = [
    { label: 'Sono',        value: s.sleep,    max: 10,  color: '#4488FF',          invert: false, tip: 'Qualidade do sono reportada (1–10)'                   },
    { label: 'Stress',      value: s.stress,   max: 10,  color: TOKEN.colorPrimary, invert: true,  tip: 'Stress percebido (1–10) — menor é melhor'            },
    { label: 'Recuperação', value: s.recovery, max: 100, color: TOKEN.green,        invert: false, tip: 'Score composto de recuperação — meta ≥ 80%'          },
    { label: 'RPE Atual',   value: s.rpe,      max: 10,  color: TOKEN.yellow,       invert: true,  tip: 'Percepção de esforço na última sessão (1–10)'        },
  ];

  return (
    <div style={{
      width: 256, flexShrink: 0,
      background: TOKEN.bgSurface,
      borderLeft: `1px solid ${TOKEN.border}`,
      overflowY: 'auto', height: '100%',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{ padding: '14px 14px', display: 'flex', flexDirection: 'column', gap: 12 }}>

        {/* Section label */}
        <Text style={{ color: TOKEN.textMut, fontSize: 9, letterSpacing: '0.18em', fontFamily: "'JetBrains Mono', monospace" }}>
          CONTEXTO DO ATLETA
        </Text>

        {/* Athlete card */}
        <div style={{
          padding: '12px 12px', borderRadius: 12,
          background: TOKEN.bgCard,
          border: `1.5px solid ${lc.color}2A`,
          boxShadow: lc.glow,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <div style={{
              width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
              background: lc.color + '1A', border: `2px solid ${lc.color}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 900, fontSize: 12, color: lc.color }}>
                {s.initials}
              </span>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <Text style={{ color: TOKEN.textPri, fontWeight: 700, fontSize: 13, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {s.name}
              </Text>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 3 }}>
                <span style={{ fontSize: 8, fontWeight: 700, padding: '1px 7px', borderRadius: 20, background: lc.color + '15', border: `1px solid ${lc.color}44`, color: lc.color, fontFamily: "'JetBrains Mono', monospace" }}>
                  {lc.label}
                </span>
                <span style={{ fontSize: 8, fontWeight: 700, padding: '1px 7px', borderRadius: 20, background: goalColor + '15', border: `1px solid ${goalColor}44`, color: goalColor, fontFamily: "'JetBrains Mono', monospace" }}>
                  {s.goal.toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          {/* PSR metrics */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {psrMetrics.map(m => {
              const pct      = Math.round((m.value / m.max) * 100);
              const good     = m.invert ? pct <= 40 : pct >= 60;
              const barColor = good ? m.color : (pct >= 40 ? TOKEN.yellow : TOKEN.colorPrimary);
              const fill     = m.invert ? Math.max(0, 100 - pct) : pct;
              return (
                <div key={m.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                    <Tooltip title={m.tip}>
                      <Text style={{ color: TOKEN.textSec, fontSize: 10, fontWeight: 600, cursor: 'help' }}>{m.label}</Text>
                    </Tooltip>
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 12, color: barColor }}>
                      {m.value}<span style={{ fontSize: 8, color: TOKEN.textMut }}>/{m.max}</span>
                    </span>
                  </div>
                  <div style={{ height: 4, borderRadius: 2, background: TOKEN.border, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', borderRadius: 2, width: `${fill}%`, background: barColor,
                      boxShadow: `0 0 5px ${barColor}44`, transition: 'width 0.5s ease',
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Advisory */}
        <div style={{
          padding: '10px 12px', borderRadius: 10,
          background: advisory.bg, border: `1.5px solid ${advisory.color}44`,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <RobotOutlined style={{ color: advisory.color, fontSize: 11 }} />
            <Text style={{ color: advisory.color, fontWeight: 800, fontSize: 9, letterSpacing: '0.1em' }}>
              {advisory.text}
            </Text>
          </div>
          <Text style={{ color: TOKEN.textSec, fontSize: 10, lineHeight: 1.4 }}>
            {advisory.note}
          </Text>
          {/* Recovery bar */}
          <div style={{ marginTop: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
              <Text style={{ color: TOKEN.textMut, fontSize: 8, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Recovery</Text>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 800, color: advisory.color }}>{s.recovery}%</span>
            </div>
            <div style={{ height: 4, borderRadius: 2, background: TOKEN.border, overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: 2, width: `${s.recovery}%`,
                background: `linear-gradient(90deg, ${advisory.color}88, ${advisory.color})`,
                boxShadow: `0 0 7px ${advisory.color}55`,
              }} />
            </div>
          </div>
        </div>

        {/* Level filter notice */}
        {s.level === 'Rookie' && (
          <div style={{
            padding: '9px 12px', borderRadius: 10,
            background: 'rgba(255,203,0,0.05)', border: `1px solid rgba(255,203,0,0.22)`,
            display: 'flex', alignItems: 'flex-start', gap: 7,
          }}>
            <LockOutlined style={{ color: TOKEN.yellow, fontSize: 11, marginTop: 1, flexShrink: 0 }} />
            <Text style={{ color: TOKEN.textSec, fontSize: 10, lineHeight: 1.4 }}>
              <strong style={{ color: TOKEN.yellow }}>Filtro de Nível:</strong>{' '}
              exercícios avançados ocultados para {s.name} (Rookie).
            </Text>
          </div>
        )}

        {s.level === 'Pro' && (
          <div style={{
            padding: '9px 12px', borderRadius: 10,
            background: 'rgba(139,92,246,0.05)', border: `1px solid rgba(139,92,246,0.22)`,
            display: 'flex', alignItems: 'flex-start', gap: 7,
          }}>
            <WarningOutlined style={{ color: '#8B5CF6', fontSize: 11, marginTop: 1, flexShrink: 0 }} />
            <Text style={{ color: TOKEN.textSec, fontSize: 10, lineHeight: 1.4 }}>
              <strong style={{ color: '#8B5CF6' }}>Pro:</strong>{' '}
              exercícios avançados disponíveis com aviso de técnica.
            </Text>
          </div>
        )}

        {/* Quick stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          {[
            { label: 'Streak', value: `🔥 ${s.streak}d`, color: TOKEN.yellow },
            { label: 'Leader Score', value: `${s.leaderScore}`, color: leaderScoreColor(s.leaderScore) },
          ].map(stat => (
            <div key={stat.label} style={{
              padding: '8px 10px', borderRadius: 10, textAlign: 'center',
              background: TOKEN.bgCard, border: `1px solid ${TOKEN.border}`,
            }}>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 15, color: stat.color, display: 'block', lineHeight: 1 }}>
                {stat.value}
              </span>
              <Text style={{ fontSize: 8, color: TOKEN.textMut, marginTop: 3, display: 'block' }}>{stat.label}</Text>
            </div>
          ))}
        </div>

        {/* Plan */}
        <div style={{ padding: '8px 12px', borderRadius: 10, background: TOKEN.bgCard, border: `1px solid ${TOKEN.border}` }}>
          <Text style={{ color: TOKEN.textMut, fontSize: 8, letterSpacing: '0.12em', fontFamily: "'JetBrains Mono', monospace", display: 'block', marginBottom: 3 }}>
            TREINO ATUAL
          </Text>
          <Text style={{ color: TOKEN.textPri, fontWeight: 600, fontSize: 11 }}>{s.plan}</Text>
        </div>

      </div>
    </div>
  );
};

// ─── Forge Page ───────────────────────────────────────────────────────────────

const Forge: React.FC = () => {
  const navigate           = useNavigate();
  const [searchParams]     = useSearchParams();
  const studentId          = searchParams.get('student');
  const student            = studentId ? STUDENTS.find(s => s.id === studentId) ?? null : null;

  const [canvas,          setCanvas]          = useState<WorkoutExercise[]>([]);
  const [saveModalOpen,   setSaveModalOpen]   = useState(false);
  const [repModalOpen,    setRepModalOpen]    = useState(false);
  const [lastTemplate,    setLastTemplate]    = useState<WorkoutTemplate | null>(null);
  const [savedTemplates,  setSavedTemplates]  = useState<WorkoutTemplate[]>([]);
  const [drawerCollapsed, setDrawerCollapsed] = useState(false);
  const [bulkGroup,       setBulkGroup]       = useState<BulkGroup>('todos');

  const addedIds = useMemo(() => new Set(canvas.map(c => c.exercise.id)), [canvas]);

  // Which canvas items are highlighted by bulk group
  const bulkHighlightIds = useMemo(() => {
    const muscles = BULK_GROUPS[bulkGroup].muscles;
    if (!muscles) return new Set(canvas.map(i => i.uid));
    return new Set(canvas.filter(i => muscles.includes(i.exercise.muscle)).map(i => i.uid));
  }, [canvas, bulkGroup]);

  const handleAdd = (ex: ExerciseTemplate) => {
    const uid = `${ex.id}-${Date.now()}`;
    setCanvas(prev => [...prev, {
      uid, exercise: ex,
      sets: 4, reps: 10, load: ex.baseLoad || 20, rest: 90,
      autoRpe: false, expanded: true, rpeTarget: 8,
    }]);
  };

  const handleChange = (uid: string, patch: Partial<WorkoutExercise>) =>
    setCanvas(prev => prev.map(i => i.uid === uid ? { ...i, ...patch } : i));

  const handleRemove = (uid: string) =>
    setCanvas(prev => prev.filter(i => i.uid !== uid));

  const handleSaveTemplate = (name: string) => {
    const tpl: WorkoutTemplate = { id: `t-${Date.now()}`, name, items: canvas, savedAt: new Date().toLocaleTimeString('pt-BR') };
    setSavedTemplates(prev => [...prev, tpl]);
    setLastTemplate(tpl);
    setSaveModalOpen(false);
  };

  const totalSets = canvas.reduce((s, i) => s + i.sets, 0);
  const totalTime = Math.round(canvas.reduce((s, i) => s + (i.sets * (i.reps * 4 + i.rest)), 0) / 60);

  return (
    <ConfigProvider theme={antdTheme}>
      <Layout style={{ height: '100vh', overflow: 'hidden', background: TOKEN.bgPage, display: 'flex', flexDirection: 'column' }}>

        {/* ── HEADER ── */}
        <Header style={{
          background: TOKEN.bgSurface, borderBottom: `1px solid ${TOKEN.border}`,
          padding: '0 16px', height: 'auto', minHeight: 56, flexShrink: 0,
          display: 'flex', alignItems: 'center', gap: 10,
          position: 'relative', zIndex: 100, flexWrap: 'nowrap',
        }}>
          {/* Zone 1: Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <Button
              type="text" size="small" icon={<ArrowLeftOutlined />}
              onClick={() => student ? navigate(`/students/${student.id}`) : navigate('/dashboard')}
              style={{ color: TOKEN.textSec, padding: 0, height: 28, width: 28 }}
            />
            <div style={{
              width: 28, height: 28, borderRadius: 6, background: TOKEN.colorPrimary,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: `0 0 10px rgba(255,0,60,0.45)`, flexShrink: 0,
            }}>
              <ThunderboltOutlined style={{ color: '#fff', fontSize: 12 }} />
            </div>
            <div style={{ lineHeight: 1 }}>
              <Text style={{ color: TOKEN.textPri, fontWeight: 800, fontSize: 13, display: 'block' }}>A FORJA</Text>
              <Text style={{ color: TOKEN.textMut, fontSize: 8, letterSpacing: '0.1em', fontFamily: "'JetBrains Mono', monospace" }}>
                {student ? `EDITANDO: ${student.name.split(' ')[0].toUpperCase()}` : 'CONSTRUTOR'}
              </Text>
            </div>
          </div>

          {student && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '3px 10px', borderRadius: 20, flexShrink: 0,
              background: LEVEL_CONFIG[student.level].color + '14',
              border: `1px solid ${LEVEL_CONFIG[student.level].color}33`,
            }}>
              <div style={{ width: 5, height: 5, borderRadius: '50%', background: STATUS_CONFIG[student.status].color, flexShrink: 0 }} />
              <Text style={{ color: LEVEL_CONFIG[student.level].color, fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', fontFamily: "'JetBrains Mono', monospace" }}>
                {student.level.toUpperCase()} · {STATUS_CONFIG[student.status].label.toUpperCase()}
              </Text>
            </div>
          )}

          <div style={{ width: 1, height: 28, background: TOKEN.border, flexShrink: 0 }} />

          {/* Zone 2: Volume chart */}
          <div style={{
            flex: 1, minWidth: 0, height: 48, padding: '2px 10px',
            background: TOKEN.bgCard, borderRadius: 8, border: `1px solid ${TOKEN.border}`,
            display: 'flex', alignItems: 'center', overflow: 'hidden',
          }}>
            <VolumeChart items={canvas} />
          </div>

          <div style={{ width: 1, height: 28, background: TOKEN.border, flexShrink: 0 }} />

          {/* Zone 3: Stats */}
          <div style={{ display: 'flex', gap: 14, flexShrink: 0 }}>
            {[
              { label: 'EX',    value: canvas.length  },
              { label: 'SÉR',   value: totalSets       },
              { label: 'TEMPO', value: `${totalTime}m` },
            ].map(s => (
              <div key={s.label} style={{ textAlign: 'center', lineHeight: 1 }}>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 16, color: TOKEN.textPri }}>{s.value}</div>
                <Text style={{ fontSize: 8, color: TOKEN.textMut, letterSpacing: '0.1em' }}>{s.label}</Text>
              </div>
            ))}
          </div>

          <div style={{ width: 1, height: 28, background: TOKEN.border, flexShrink: 0 }} />

          {/* Zone 4: Actions */}
          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
            {lastTemplate && (
              <Tooltip title={`Replicar "${lastTemplate.name}" para outros alunos`}>
                <Button
                  size="small" icon={<CopyOutlined />}
                  onClick={() => setRepModalOpen(true)}
                  style={{ background: 'rgba(255,0,60,0.08)', borderColor: TOKEN.colorPrimary, color: TOKEN.colorPrimary, fontWeight: 700, fontSize: 10 }}
                >
                  REPLICAR
                </Button>
              </Tooltip>
            )}
            <Button
              type="primary" size="small" icon={<SaveOutlined />}
              disabled={canvas.length === 0}
              onClick={() => setSaveModalOpen(true)}
              style={{ fontWeight: 700, fontSize: 10, letterSpacing: '0.04em' }}
            >
              SALVAR TEMPLATE
            </Button>
          </div>
        </Header>

        {/* ── BODY ── */}
        <Layout style={{ background: TOKEN.bgPage, flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'row' }}>

          {/* LEFT: Exercise Library Drawer */}
          <Sider
            width={284}
            collapsedWidth={0}
            collapsed={drawerCollapsed}
            style={{
              background: TOKEN.bgSurface, borderRight: `1px solid ${TOKEN.border}`,
              overflowY: 'auto', overflowX: 'hidden', height: '100%', flexShrink: 0,
            }}
          >
            <div style={{ padding: '16px 14px 8px', height: '100%', display: 'flex', flexDirection: 'column' }}>
              <ExerciseDrawer
                onAdd={handleAdd}
                added={addedIds}
                athleteLevel={student?.level}
                athleteGoal={student?.goal}
              />
            </div>
          </Sider>

          {/* Collapse toggle */}
          <button
            onClick={() => setDrawerCollapsed(p => !p)}
            title={drawerCollapsed ? 'Abrir gaveta' : 'Fechar gaveta'}
            style={{
              width: 20, background: TOKEN.bgSurface,
              border: 'none', borderRight: `1px solid ${TOKEN.border}`,
              cursor: 'pointer', color: TOKEN.textMut, fontSize: 12,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {drawerCollapsed ? '›' : '‹'}
          </button>

          {/* CENTER: Canvas */}
          <Content style={{ padding: 20, overflowY: 'auto', flex: 1, minWidth: 0 }}>

            {canvas.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  height: '60vh', gap: 16, textAlign: 'center',
                }}
              >
                <div style={{
                  width: 72, height: 72, borderRadius: 20,
                  background: 'rgba(255,0,60,0.08)', border: '1.5px solid rgba(255,0,60,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <ThunderboltOutlined style={{ color: TOKEN.colorPrimary, fontSize: 28 }} />
                </div>
                <div>
                  <Text style={{ color: TOKEN.textPri, fontWeight: 700, fontSize: 18, display: 'block' }}>Canvas vazio</Text>
                  <Text style={{ color: TOKEN.textMut, fontSize: 13 }}>
                    {student
                      ? `Adicione exercícios para ${student.name.split(' ')[0]} — as Sugestões IA estão ativas.`
                      : 'Selecione exercícios na gaveta à esquerda para montar o treino.'}
                  </Text>
                </div>
              </motion.div>
            ) : (
              <>
                {/* Bulk Edit Bar */}
                <BulkEditBar
                  canvas={canvas}
                  onChange={handleChange}
                  highlightGroup={bulkGroup}
                  onGroupChange={setBulkGroup}
                />

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                  <div>
                    <Text style={{ color: TOKEN.textPri, fontWeight: 800, fontSize: 16, display: 'block', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Canvas de Montagem
                    </Text>
                    <Text style={{ color: TOKEN.textSec, fontSize: 12 }}>
                      {canvas.length} exercício{canvas.length !== 1 ? 's' : ''} · arraste para reordenar
                    </Text>
                  </div>
                  <Button
                    type="text" size="small"
                    onClick={() => setCanvas(p => p.map(i => ({ ...i, expanded: false })))}
                    style={{ color: TOKEN.textSec, fontSize: 11 }}
                  >
                    Recolher todos
                  </Button>
                </div>

                <Reorder.Group
                  axis="y"
                  values={canvas}
                  onReorder={setCanvas}
                  style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}
                >
                  <AnimatePresence>
                    {canvas.map((item, index) => (
                      <Reorder.Item key={item.uid} value={item} style={{ cursor: 'grab' }}>
                        <ExerciseCard
                          item={item}
                          index={index}
                          onChange={handleChange}
                          onRemove={handleRemove}
                          bulkHighlight={bulkHighlightIds.has(item.uid)}
                        />
                      </Reorder.Item>
                    ))}
                  </AnimatePresence>
                </Reorder.Group>

                {savedTemplates.length > 0 && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: 32 }}>
                    <Divider style={{ borderColor: TOKEN.border }}>
                      <Text style={{ color: TOKEN.textMut, fontSize: 11, letterSpacing: '0.12em', fontFamily: "'JetBrains Mono', monospace" }}>
                        TEMPLATES SALVOS
                      </Text>
                    </Divider>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
                      {savedTemplates.map(tpl => (
                        <div key={tpl.id} style={{
                          display: 'flex', alignItems: 'center', gap: 12,
                          padding: '12px 16px', borderRadius: 12,
                          background: TOKEN.bgCard, border: `1px solid ${TOKEN.border}`,
                        }}>
                          <SaveOutlined style={{ color: TOKEN.colorPrimary, fontSize: 14 }} />
                          <div style={{ flex: 1 }}>
                            <Text style={{ color: TOKEN.textPri, fontWeight: 600, fontSize: 13, display: 'block' }}>{tpl.name}</Text>
                            <Text style={{ color: TOKEN.textMut, fontSize: 10 }}>
                              {tpl.items.length} exercícios · salvo às {tpl.savedAt}
                            </Text>
                          </div>
                          <Button
                            size="small" icon={<CopyOutlined />}
                            onClick={() => { setLastTemplate(tpl); setRepModalOpen(true); }}
                            style={{ borderColor: TOKEN.border, color: TOKEN.textSec, background: 'transparent', fontSize: 11 }}
                          >
                            Replicar
                          </Button>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </>
            )}
          </Content>

          {/* RIGHT: Athlete Context Panel (only when student is loaded) */}
          {student && <AthleteContextPanel student={student} />}

        </Layout>

        <SaveModal
          open={saveModalOpen} items={canvas}
          onSave={handleSaveTemplate}
          onCancel={() => setSaveModalOpen(false)}
        />
        <ReplicateModal
          open={repModalOpen}
          templateName={lastTemplate?.name || ''}
          onClose={() => setRepModalOpen(false)}
        />

      </Layout>
    </ConfigProvider>
  );
};

export default Forge;
