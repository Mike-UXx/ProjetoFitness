import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ConfigProvider, Layout, Typography, Button,
  Card, Progress, Tooltip, Avatar, Tag,
} from 'antd';
import {
  ArrowLeftOutlined, PlayCircleOutlined, PauseOutlined,
  CheckOutlined, ThunderboltOutlined, ClockCircleOutlined,
  FireOutlined, TrophyOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { antdTheme, TOKEN } from '@/theme';

const { Content } = Layout;
const { Title, Text } = Typography;

// ─── Types ────────────────────────────────────────────────────────────────────

interface Exercise {
  id:          string;
  name:        string;
  muscle:      string;
  type:        string;
  sets:        number;
  targetReps:  number;
  targetWeight:number;
  restSecs:    number;
  tip:         string;
}

interface SetLog {
  weight: number;
  reps:   number;
  rpe:    number;
  done:   boolean;
}

// ─── Workout Data ─────────────────────────────────────────────────────────────

const WORKOUT: Exercise[] = [
  { id:'1', name:'Supino Reto com Barra',   muscle:'Peitoral', type:'Composto',    sets:4, targetReps:8,  targetWeight:80,  restSecs:120, tip:'Desça a barra até tocar levemente o peito. Cotovelos a 45°.' },
  { id:'2', name:'Agachamento Livre',        muscle:'Quadríceps', type:'Composto',  sets:4, targetReps:6,  targetWeight:100, restSecs:180, tip:'Joelhos alinhados com os pés. Desça até a paralela ou abaixo.' },
  { id:'3', name:'Remada Curvada',           muscle:'Costas',   type:'Composto',    sets:3, targetReps:10, targetWeight:60,  restSecs:90,  tip:'Mantenha o tronco estático. Puxe a barra até o abdômen.' },
  { id:'4', name:'Desenvolvimento Militar',  muscle:'Ombro',    type:'Composto',    sets:3, targetReps:10, targetWeight:50,  restSecs:90,  tip:'Núcleo contraído. Não hiperextenda a lombar.' },
  { id:'5', name:'Rosca Direta',             muscle:'Bíceps',   type:'Isolamento',  sets:3, targetReps:12, targetWeight:30,  restSecs:60,  tip:'Evite balanço do tronco. Controle a fase excêntrica.' },
  { id:'6', name:'Tríceps Testa',            muscle:'Tríceps',  type:'Isolamento',  sets:3, targetReps:12, targetWeight:35,  restSecs:60,  tip:'Cotovelos fixos apontando para cima durante o movimento.' },
  { id:'7', name:'Panturrilha em Pé',        muscle:'Panturrilha', type:'Isolamento', sets:4, targetReps:15, targetWeight:60, restSecs:45, tip:'Amplitude máxima. Pause 1s no topo de cada rep.' },
];

const RPE_LABELS: Record<number, string> = {
  1:'Muito leve', 2:'Leve', 3:'Moderado', 4:'Razoável',
  5:'Difícil', 6:'Muito difícil', 7:'Pesado',
  8:'Muito pesado', 9:'Quase falha', 10:'Falha total',
};
const RPE_COLORS = (v: number) =>
  v <= 4 ? TOKEN.green : v <= 6 ? TOKEN.yellow : v <= 8 ? '#FF8C00' : TOKEN.colorPrimary;

// ─── Rest Timer ───────────────────────────────────────────────────────────────

const RestTimer: React.FC<{ seconds: number; onDone: () => void }> = ({ seconds, onDone }) => {
  const [remaining, setRemaining] = useState(seconds);
  const [paused, setPaused]       = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setRemaining(seconds);
    setPaused(false);
  }, [seconds]);

  useEffect(() => {
    if (paused) { if (intervalRef.current) clearInterval(intervalRef.current); return; }
    intervalRef.current = setInterval(() => {
      setRemaining(r => {
        if (r <= 1) { clearInterval(intervalRef.current!); onDone(); return 0; }
        return r - 1;
      });
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [paused, onDone]);

  const pct = Math.round((remaining / seconds) * 100);
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;

  return (
    <div style={{
      padding: '16px 20px', borderRadius: 12,
      background: TOKEN.bgSurface,
      border: `1.5px solid ${remaining <= 10 ? TOKEN.colorPrimary : TOKEN.border}`,
      boxShadow: remaining <= 10 ? `0 0 16px rgba(255,0,60,0.2)` : 'none',
      transition: 'all 0.3s ease',
      display: 'flex', alignItems: 'center', gap: 16,
    }}>
      {/* Circular progress */}
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <Progress
          type="circle" percent={pct} size={72}
          strokeColor={remaining <= 10 ? TOKEN.colorPrimary : TOKEN.green}
          trailColor={TOKEN.borderSubtle}
          strokeWidth={6}
          format={() => (
            <span style={{
              fontFamily: "'JetBrains Mono', monospace", fontWeight: 700,
              fontSize: 14, color: remaining <= 10 ? TOKEN.colorPrimary : TOKEN.green,
            }}>
              {mins > 0 ? `${mins}:${String(secs).padStart(2,'0')}` : `${secs}s`}
            </span>
          )}
        />
      </div>

      <div style={{ flex: 1 }}>
        <Text style={{ color: TOKEN.textPri, fontWeight: 700, fontSize: 13, display: 'block' }}>
          <ClockCircleOutlined style={{ marginRight: 6, color: TOKEN.green }} />
          Timer de Descanso
        </Text>
        <Text style={{ color: TOKEN.textSec, fontSize: 11 }}>
          {remaining === 0 ? '✓ Descanso completo — próxima série!' : 'Inicia ao salvar a série'}
        </Text>
      </div>

      <button
        onClick={() => setPaused(p => !p)}
        style={{
          width: 36, height: 36, borderRadius: 18,
          background: paused ? 'rgba(255,0,60,0.12)' : TOKEN.bgCard,
          border: `1.5px solid ${paused ? TOKEN.colorPrimary : TOKEN.border}`,
          color: paused ? TOKEN.colorPrimary : TOKEN.textSec,
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, fontSize: 14, transition: 'all 0.2s ease',
        }}
      >
        {paused ? <PlayCircleOutlined /> : <PauseOutlined />}
      </button>
    </div>
  );
};

// ─── RPE Selector ────────────────────────────────────────────────────────────

const RPESelector: React.FC<{ value: number; onChange: (v: number) => void }> = ({ value, onChange }) => (
  <div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
      <Text style={{ color: TOKEN.textSec, fontSize: 11 }}>
        Intensidade (RPE — Escala de Borg)
      </Text>
      <Tooltip title="Percepção Subjetiva de Esforço: quão difícil foi a série? 10 = impossível fazer mais uma repetição sequer.">
        <Text style={{ color: TOKEN.textMut, fontSize: 11, cursor: 'help' }}>?</Text>
      </Tooltip>
    </div>
    <div style={{ display: 'flex', gap: 4 }}>
      {Array.from({ length: 10 }, (_, i) => i + 1).map(v => {
        const isSel = v === value;
        const c = RPE_COLORS(v);
        return (
          <button
            key={v}
            onClick={() => onChange(v)}
            style={{
              flex: 1, height: 44, borderRadius: 8, cursor: 'pointer',
              border: `1.5px solid ${isSel ? c : v >= 9 ? `${c}66` : TOKEN.border}`,
              background: isSel ? c : v >= 9 ? `${c}20` : TOKEN.bgSurface,
              color: isSel ? '#fff' : v >= 9 ? c : TOKEN.textSec,
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 700, fontSize: isSel ? 15 : 12,
              transition: 'all 0.15s ease',
              boxShadow: isSel ? `0 0 10px ${c}55` : 'none',
            }}
          >
            {v}
          </button>
        );
      })}
    </div>
    {value > 0 && (
      <Text style={{
        fontSize: 11, color: RPE_COLORS(value), display: 'block', marginTop: 6,
        fontWeight: 600,
      }}>
        {value} — {RPE_LABELS[value]}
      </Text>
    )}
  </div>
);

// ─── Number Stepper ───────────────────────────────────────────────────────────

const Stepper: React.FC<{
  label: string; unit: string; value: number;
  step?: number; min?: number;
  onChange: (v: number) => void;
}> = ({ label, unit, value, step = 1, min = 0, onChange }) => (
  <div style={{
    flex: 1, padding: '14px 12px', borderRadius: 12,
    background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`,
    position: 'relative', overflow: 'hidden',
  }}>
    <div style={{
      position: 'absolute', top: 0, left: 0, right: 0, height: 2.5,
      background: TOKEN.colorPrimary, opacity: 0.6,
    }} />
    <Text style={{ color: TOKEN.textMut, fontSize: 9, letterSpacing: '0.14em', fontWeight: 700, display: 'block', marginBottom: 8 }}>
      {label}
    </Text>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <button
        onClick={() => onChange(Math.max(min, value - step))}
        style={{
          width: 36, height: 36, borderRadius: 8, cursor: 'pointer',
          background: TOKEN.bgSurface, border: `1px solid ${TOKEN.border}`,
          color: TOKEN.textSec, fontSize: 18, fontWeight: 700,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'border-color 0.15s',
        }}
      >−</button>
      <div style={{ flex: 1, textAlign: 'center' }}>
        <span style={{
          fontFamily: "'JetBrains Mono', monospace", fontWeight: 700,
          fontSize: 32, color: TOKEN.textPri, lineHeight: 1,
        }}>
          {value}
        </span>
        <Text style={{ color: TOKEN.textSec, fontSize: 13, marginLeft: 4 }}>{unit}</Text>
      </div>
      <button
        onClick={() => onChange(value + step)}
        style={{
          width: 36, height: 36, borderRadius: 8, cursor: 'pointer',
          background: 'rgba(255,0,60,0.1)', border: `1px solid ${TOKEN.colorPrimary}`,
          color: TOKEN.colorPrimary, fontSize: 18, fontWeight: 700,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: `0 0 8px rgba(255,0,60,0.2)`,
          transition: 'all 0.15s',
        }}
      >+</button>
    </div>
  </div>
);

// ─── The Forge Page ───────────────────────────────────────────────────────────

const WorkoutForge: React.FC = () => {
  const navigate   = useNavigate();
  const [exIndex,  setExIndex]  = useState(0);
  const [setIndex, setSetIndex] = useState(0);
  const [resting,  setResting]  = useState(false);
  const [done,     setDone]     = useState(false);

  const exercise = WORKOUT[exIndex];
  const totalSets = WORKOUT.reduce((s, e) => s + e.sets, 0);
  const completedSets = WORKOUT.slice(0, exIndex).reduce((s, e) => s + e.sets, 0) + setIndex;
  const overallPct = Math.round((completedSets / totalSets) * 100);

  // Per-set logs
  const [setLogs, setSetLogs] = useState<SetLog[]>(() =>
    Array.from({ length: exercise.sets }, () => ({
      weight: exercise.targetWeight, reps: exercise.targetReps, rpe: 0, done: false,
    }))
  );

  // Reset logs when exercise changes
  useEffect(() => {
    setSetLogs(Array.from({ length: exercise.sets }, () => ({
      weight: exercise.targetWeight, reps: exercise.targetReps, rpe: 0, done: false,
    })));
    setSetIndex(0);
    setResting(false);
  }, [exIndex, exercise]);

  const currentLog = setLogs[setIndex] ?? { weight: exercise.targetWeight, reps: exercise.targetReps, rpe: 0, done: false };

  const updateLog = (field: keyof SetLog, value: number) => {
    setSetLogs(prev => prev.map((l, i) => i === setIndex ? { ...l, [field]: value } : l));
  };

  const handleSaveSet = useCallback(() => {
    setSetLogs(prev => prev.map((l, i) => i === setIndex ? { ...l, done: true } : l));
    setResting(true);
  }, [setIndex]);

  const handleRestDone = useCallback(() => {
    setResting(false);
    const nextSet = setIndex + 1;
    if (nextSet < exercise.sets) {
      setSetIndex(nextSet);
    } else {
      const nextEx = exIndex + 1;
      if (nextEx < WORKOUT.length) {
        setExIndex(nextEx);
      } else {
        setDone(true);
      }
    }
  }, [setIndex, exIndex, exercise.sets]);

  // ── Workout Done screen ──
  if (done) {
    return (
      <ConfigProvider theme={antdTheme}>
        <Layout style={{ minHeight: '100vh', background: TOKEN.bgPage, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Content style={{ maxWidth: 400, width: '100%', padding: '40px 24px', textAlign: 'center' }}>
            <div style={{ fontSize: 64, marginBottom: 24 }}>🏆</div>
            <Title level={2} style={{ color: TOKEN.textPri, margin: '0 0 8px', fontWeight: 900 }}>
              TREINO CONCLUÍDO!
            </Title>
            <Text style={{ color: TOKEN.textSec, fontSize: 14, display: 'block', marginBottom: 32 }}>
              {WORKOUT.length} exercícios · {totalSets} séries · Parabéns!
            </Text>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 32 }}>
              {[
                { icon:'💪', label:'Exercícios', val: WORKOUT.length },
                { icon:'🔁', label:'Séries',     val: totalSets },
                { icon:'⚡', label:'Volume',     val: `${WORKOUT.reduce((s,e)=>s+e.sets*e.targetReps*e.targetWeight,0).toLocaleString()}kg` },
              ].map(s => (
                <div key={s.label} style={{
                  flex: 1, padding: '14px 8px', borderRadius: 12,
                  background: TOKEN.bgCard, border: `1px solid ${TOKEN.border}`,
                  textAlign: 'center',
                }}>
                  <div style={{ fontSize: 22 }}>{s.icon}</div>
                  <div style={{
                    fontFamily: "'JetBrains Mono', monospace", fontWeight: 700,
                    fontSize: 18, color: TOKEN.colorPrimary, lineHeight: 1.2,
                  }}>{s.val}</div>
                  <Text style={{ fontSize: 9, color: TOKEN.textMut }}>{s.label}</Text>
                </div>
              ))}
            </div>
            <Button
              type="primary" size="large" block
              icon={<TrophyOutlined />}
              onClick={() => navigate('/athlete')}
              style={{ height: 52, borderRadius: 12, fontWeight: 800, fontSize: 13, boxShadow: `0 0 20px rgba(255,0,60,0.35)` }}
            >
              VER MEU PROGRESSO
            </Button>
          </Content>
        </Layout>
      </ConfigProvider>
    );
  }

  // ── Main Forge screen ──
  return (
    <ConfigProvider theme={antdTheme}>
      <Layout style={{ minHeight: '100vh', background: TOKEN.bgPage }}>

        {/* Header */}
        <div style={{
          position: 'sticky', top: 0, zIndex: 50,
          background: TOKEN.bgSurface, borderBottom: `1px solid ${TOKEN.border}`,
          padding: '0 20px', height: 64,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: TOKEN.colorPrimary }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Button
              type="text" icon={<ArrowLeftOutlined />}
              onClick={() => navigate('/athlete')}
              style={{ color: TOKEN.textSec, padding: '4px 8px' }}
            />
            <div>
              <Text style={{ color: TOKEN.textPri, fontWeight: 700, fontSize: 15, display: 'block', lineHeight: 1.2 }}>
                A Forja
              </Text>
              <Text style={{ color: TOKEN.textSec, fontSize: 11 }}>
                Treino A — Força e Hipertrofia
              </Text>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <Text style={{
              fontFamily: "'JetBrains Mono', monospace", fontWeight: 700,
              fontSize: 13, color: TOKEN.colorPrimary, display: 'block',
            }}>
              {overallPct}%
            </Text>
            <Text style={{ color: TOKEN.textMut, fontSize: 10 }}>concluído</Text>
          </div>
        </div>

        {/* Global progress bar */}
        <div style={{ height: 4, background: TOKEN.bgSurface }}>
          <div style={{
            height: '100%', width: `${overallPct}%`,
            background: TOKEN.colorPrimary, transition: 'width 0.5s ease',
            boxShadow: `0 0 8px ${TOKEN.colorPrimary}`,
          }} />
        </div>

        <Content style={{ padding: '16px 20px 120px', maxWidth: 540, margin: '0 auto', width: '100%' }}>

          {/* Exercise navigator */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 16, overflowX: 'auto', paddingBottom: 4 }}>
            {WORKOUT.map((ex, i) => {
              const isActive   = i === exIndex;
              const isPast     = i < exIndex;
              const stepColor  = isPast ? TOKEN.green : isActive ? TOKEN.colorPrimary : TOKEN.border;
              return (
                <Tooltip key={ex.id} title={ex.name}>
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: isPast ? `${TOKEN.green}20` : isActive ? `rgba(255,0,60,0.15)` : TOKEN.bgSurface,
                    border: `2px solid ${stepColor}`,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    boxShadow: isActive ? `0 0 8px rgba(255,0,60,0.35)` : 'none',
                  }}>
                    {isPast
                      ? <CheckOutlined style={{ fontSize: 11, color: TOKEN.green }} />
                      : <Text style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 11, color: stepColor }}>{i+1}</Text>
                    }
                  </div>
                </Tooltip>
              );
            })}
          </div>

          {/* Exercise card */}
          <Card
            style={{
              background: TOKEN.bgCard, border: `1.5px solid ${TOKEN.border}`,
              borderRadius: 16, marginBottom: 16, overflow: 'hidden',
            }}
            styles={{ body: { padding: 0 } }}
          >
            {/* Video placeholder */}
            <div style={{
              height: 180, background: '#0A0A0A',
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: 8,
              position: 'relative',
            }}>
              <div style={{
                width: 56, height: 56, borderRadius: 28,
                background: 'rgba(255,0,60,0.85)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: `0 0 20px rgba(255,0,60,0.5)`,
                cursor: 'pointer',
              }}>
                <PlayCircleOutlined style={{ fontSize: 24, color: '#fff' }} />
              </div>
              <Text style={{ color: TOKEN.textMut, fontSize: 10 }}>Animação / Vídeo de Execução Técnica</Text>
              {/* Exercise number badge */}
              <div style={{
                position: 'absolute', top: 10, right: 10,
                padding: '3px 10px', borderRadius: 20,
                background: 'rgba(0,0,0,0.7)', border: `1px solid ${TOKEN.border}`,
              }}>
                <Text style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: TOKEN.textSec }}>
                  {exIndex + 1}/{WORKOUT.length}
                </Text>
              </div>
            </div>

            {/* Exercise info */}
            <div style={{ padding: '16px 20px 20px', position: 'relative' }}>
              <div style={{
                position: 'absolute', left: 0, top: 0, width: 4, bottom: 0,
                background: TOKEN.colorPrimary,
              }} />

              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                <div>
                  <Title level={4} style={{ color: TOKEN.textPri, margin: '0 0 4px', fontWeight: 800, fontSize: 18 }}>
                    {exercise.name}
                  </Title>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Tag style={{ background: 'rgba(255,0,60,0.1)', borderColor: TOKEN.colorPrimary, color: TOKEN.colorPrimary, fontSize: 9, margin: 0 }}>
                      {exercise.muscle}
                    </Tag>
                    <Tag style={{ background: TOKEN.bgSurface, borderColor: TOKEN.border, color: TOKEN.textMut, fontSize: 9, margin: 0 }}>
                      {exercise.type}
                    </Tag>
                  </div>
                </div>
                <div style={{
                  padding: '6px 12px', borderRadius: 8, flexShrink: 0,
                  background: 'rgba(255,0,60,0.1)', border: `1.5px solid rgba(255,0,60,0.4)`,
                  textAlign: 'center',
                }}>
                  <Text style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 11, color: TOKEN.colorPrimary, display: 'block' }}>
                    {exercise.sets}×{exercise.targetReps}
                  </Text>
                  <Text style={{ fontSize: 9, color: TOKEN.textMut }}>@ {exercise.targetWeight}kg</Text>
                </div>
              </div>

              <Text style={{ color: TOKEN.textMut, fontSize: 11, display: 'block', marginTop: 10, fontStyle: 'italic' }}>
                💡 {exercise.tip}
              </Text>
            </div>
          </Card>

          {/* Set tracker pills */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
            {setLogs.map((log, i) => (
              <div key={i} style={{
                flex: 1, height: 36, borderRadius: 8,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: log.done ? `${TOKEN.green}20` : i === setIndex ? 'rgba(255,0,60,0.1)' : TOKEN.bgSurface,
                border: `1.5px solid ${log.done ? TOKEN.green : i === setIndex ? TOKEN.colorPrimary : TOKEN.border}`,
                transition: 'all 0.2s ease',
                cursor: 'pointer',
              }} onClick={() => !log.done && setSetIndex(i)}>
                {log.done
                  ? <CheckOutlined style={{ color: TOKEN.green, fontSize: 13 }} />
                  : <Text style={{
                      fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 12,
                      color: i === setIndex ? TOKEN.colorPrimary : TOKEN.textMut,
                    }}>
                      S{i + 1}
                    </Text>
                }
              </div>
            ))}
          </div>

          {/* Load inputs */}
          {!currentLog.done && (
            <>
              <Text style={{ color: TOKEN.textSec, fontSize: 11, letterSpacing: '0.12em', fontWeight: 700, display: 'block', marginBottom: 10 }}>
                REGISTRAR SÉRIE {setIndex + 1}
              </Text>
              <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                <Stepper
                  label="PESO (kg)" unit="kg"
                  value={currentLog.weight} step={2.5}
                  onChange={v => updateLog('weight', v)}
                />
                <Stepper
                  label="REPETIÇÕES" unit="reps"
                  value={currentLog.reps} step={1} min={1}
                  onChange={v => updateLog('reps', v)}
                />
              </div>

              {/* RPE */}
              <div style={{ marginBottom: 16 }}>
                <RPESelector value={currentLog.rpe} onChange={v => updateLog('rpe', v)} />
              </div>
            </>
          )}

          {/* Rest Timer */}
          {resting && (
            <div style={{ marginBottom: 16 }}>
              <RestTimer key={`${exIndex}-${setIndex}`} seconds={exercise.restSecs} onDone={handleRestDone} />
            </div>
          )}

          {/* Previous sets summary */}
          {setLogs.some(l => l.done) && (
            <div style={{ marginBottom: 16 }}>
              <Text style={{ color: TOKEN.textMut, fontSize: 10, letterSpacing: '0.1em', display: 'block', marginBottom: 8 }}>
                SÉRIES ANTERIORES
              </Text>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {setLogs.filter(l => l.done).map((log, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '8px 12px', borderRadius: 8,
                    background: TOKEN.bgSurface, border: `1px solid ${TOKEN.border}`,
                  }}>
                    <Avatar size={24} style={{ background: TOKEN.green, fontSize: 10, fontWeight: 700 }}>
                      S{i + 1}
                    </Avatar>
                    <Text style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: TOKEN.textPri }}>
                      {log.weight}kg × {log.reps}
                    </Text>
                    <div style={{ flex: 1 }} />
                    {log.rpe > 0 && (
                      <Tag style={{
                        background: `${RPE_COLORS(log.rpe)}15`,
                        borderColor: RPE_COLORS(log.rpe),
                        color: RPE_COLORS(log.rpe),
                        fontSize: 9, margin: 0,
                      }}>
                        RPE {log.rpe}
                      </Tag>
                    )}
                    <CheckOutlined style={{ color: TOKEN.green, fontSize: 11 }} />
                  </div>
                ))}
              </div>
            </div>
          )}

        </Content>

        {/* Fixed CTA */}
        <div style={{
          position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 50,
          padding: '12px 20px 20px',
          background: TOKEN.bgPage, borderTop: `1px solid ${TOKEN.border}`,
        }}>
          {!currentLog.done && !resting ? (
            <Button
              type="primary" size="large" block
              disabled={currentLog.rpe === 0}
              icon={<FireOutlined />}
              onClick={handleSaveSet}
              style={{
                height: 56, borderRadius: 12, fontWeight: 800, fontSize: 13,
                letterSpacing: '0.1em',
                boxShadow: currentLog.rpe > 0 ? `0 0 20px rgba(255,0,60,0.4)` : 'none',
                transition: 'all 0.25s ease',
              }}
            >
              {currentLog.rpe === 0
                ? 'SELECIONE O RPE PARA SALVAR'
                : `SALVAR SÉRIE ${setIndex + 1} E INICIAR DESCANSO`}
            </Button>
          ) : resting ? (
            <Button
              size="large" block
              onClick={handleRestDone}
              icon={<ThunderboltOutlined />}
              style={{
                height: 56, borderRadius: 12, fontWeight: 700, fontSize: 13,
                letterSpacing: '0.1em',
                border: `1.5px solid ${TOKEN.colorPrimary}`,
                color: TOKEN.colorPrimary, background: 'rgba(255,0,60,0.08)',
              }}
            >
              PULAR DESCANSO →
            </Button>
          ) : (
            <Button
              type="primary" size="large" block
              icon={<ArrowLeftOutlined />}
              onClick={handleRestDone}
              style={{
                height: 56, borderRadius: 12, fontWeight: 800, fontSize: 13,
                boxShadow: `0 0 20px rgba(255,0,60,0.35)`,
              }}
            >
              PRÓXIMO EXERCÍCIO →
            </Button>
          )}
        </div>

      </Layout>
    </ConfigProvider>
  );
};

export default WorkoutForge;
