// ─── Shared Student Data Model ────────────────────────────────────────────────

export type Goal    = 'Hipertrofia' | 'Performance' | 'Emagrecimento' | 'Definição';
export type Level   = 'Elite' | 'Pro' | 'Rookie';
export type Status  = 'ativo' | 'alerta' | 'inativo';

export interface CheckinDay {
  day:      string;
  sleep:    number;  // 1-10
  stress:   number;  // 1-10
  recovery: number;  // 0-100
  done:     boolean;
}

export interface HistoryPoint {
  week:       string;
  weight:     number;  // kg body weight
  maxLoad:    number;  // kg compound lift
  compliance: number;  // % 0-100
}

export interface StudentFull {
  id:          string;
  name:        string;
  initials:    string;
  goal:        Goal;
  level:       Level;
  status:      Status;
  leaderScore: number;
  streak:      number;
  plan:        string;   // current workout plan

  // Biometrics
  age:        number;
  height:     number;  // cm
  weight:     number;  // kg current
  bodyFat:    number;  // %
  leanMass:   number;  // kg

  // PSR (Prontidão, Stress, Recuperação)
  sleep:      number;  // 1-10
  stress:     number;  // 1-10
  recovery:   number;  // 0-100

  // Workout execution
  rpe:        number;
  energy:     number;  // 1-5

  // 8-week evolution
  history:  HistoryPoint[];
  checkins: CheckinDay[];

  // Extra context
  note:     string;  // coach note
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

export const STUDENTS: StudentFull[] = [
  {
    id: '1', name: 'Beatriz Rocha', initials: 'BR',
    goal: 'Definição', level: 'Elite', status: 'ativo',
    leaderScore: 942, streak: 56, plan: 'Definição Pro — Upper/Lower',
    age: 27, height: 164, weight: 58.4, bodyFat: 14.2, leanMass: 50.1,
    sleep: 9, stress: 2, recovery: 96,
    rpe: 4, energy: 5,
    note: 'Consistência impecável. Avaliar progressão de carga nos compostos.',
    history: [
      { week: 'S-7', weight: 62.1, maxLoad: 60,  compliance: 85 },
      { week: 'S-6', weight: 61.3, maxLoad: 65,  compliance: 90 },
      { week: 'S-5', weight: 60.8, maxLoad: 67,  compliance: 88 },
      { week: 'S-4', weight: 60.0, maxLoad: 70,  compliance: 95 },
      { week: 'S-3', weight: 59.5, maxLoad: 72,  compliance: 100 },
      { week: 'S-2', weight: 59.0, maxLoad: 75,  compliance: 100 },
      { week: 'S-1', weight: 58.7, maxLoad: 77,  compliance: 100 },
      { week: 'Hoje', weight: 58.4, maxLoad: 80, compliance: 100 },
    ],
    checkins: [
      { day: 'Seg', sleep: 9, stress: 2, recovery: 96, done: true  },
      { day: 'Ter', sleep: 8, stress: 3, recovery: 90, done: true  },
      { day: 'Qua', sleep: 9, stress: 2, recovery: 94, done: true  },
      { day: 'Qui', sleep: 8, stress: 2, recovery: 92, done: true  },
      { day: 'Sex', sleep: 9, stress: 1, recovery: 97, done: true  },
      { day: 'Sáb', sleep: 9, stress: 2, recovery: 95, done: true  },
      { day: 'Dom', sleep: 8, stress: 2, recovery: 91, done: true  },
    ],
  },
  {
    id: '2', name: 'Ana Rodrigues', initials: 'AR',
    goal: 'Hipertrofia', level: 'Pro', status: 'ativo',
    leaderScore: 781, streak: 34, plan: 'Hipertrofia B — Push/Pull/Legs',
    age: 24, height: 168, weight: 64.2, bodyFat: 18.5, leanMass: 52.3,
    sleep: 8, stress: 3, recovery: 88,
    rpe: 5, energy: 4,
    note: 'Ótima progressão nos exercícios de isolamento. Focar em compound.',
    history: [
      { week: 'S-7', weight: 63.0, maxLoad: 55,  compliance: 78 },
      { week: 'S-6', weight: 63.2, maxLoad: 60,  compliance: 82 },
      { week: 'S-5', weight: 63.5, maxLoad: 62,  compliance: 80 },
      { week: 'S-4', weight: 63.8, maxLoad: 65,  compliance: 88 },
      { week: 'S-3', weight: 64.0, maxLoad: 68,  compliance: 90 },
      { week: 'S-2', weight: 64.1, maxLoad: 70,  compliance: 92 },
      { week: 'S-1', weight: 64.2, maxLoad: 72,  compliance: 95 },
      { week: 'Hoje', weight: 64.2, maxLoad: 75, compliance: 95 },
    ],
    checkins: [
      { day: 'Seg', sleep: 8, stress: 3, recovery: 88, done: true  },
      { day: 'Ter', sleep: 7, stress: 4, recovery: 80, done: true  },
      { day: 'Qua', sleep: 8, stress: 3, recovery: 85, done: true  },
      { day: 'Qui', sleep: 9, stress: 2, recovery: 92, done: true  },
      { day: 'Sex', sleep: 8, stress: 3, recovery: 87, done: true  },
      { day: 'Sáb', sleep: 7, stress: 3, recovery: 82, done: false },
      { day: 'Dom', sleep: 8, stress: 4, recovery: 80, done: false },
    ],
  },
  {
    id: '3', name: 'Marcos Lima', initials: 'ML',
    goal: 'Performance', level: 'Pro', status: 'ativo',
    leaderScore: 658, streak: 7, plan: 'Resistência — Atletismo Funcional',
    age: 31, height: 178, weight: 82.6, bodyFat: 16.8, leanMass: 68.7,
    sleep: 7, stress: 5, recovery: 74,
    rpe: 6, energy: 4,
    note: 'Melhorar trabalho de mobilidade. Stress ocupacional impactando recuperação.',
    history: [
      { week: 'S-7', weight: 84.0, maxLoad: 90,  compliance: 70 },
      { week: 'S-6', weight: 83.8, maxLoad: 95,  compliance: 72 },
      { week: 'S-5', weight: 83.5, maxLoad: 95,  compliance: 68 },
      { week: 'S-4', weight: 83.2, maxLoad: 100, compliance: 75 },
      { week: 'S-3', weight: 83.0, maxLoad: 102, compliance: 78 },
      { week: 'S-2', weight: 82.8, maxLoad: 105, compliance: 80 },
      { week: 'S-1', weight: 82.7, maxLoad: 108, compliance: 77 },
      { week: 'Hoje', weight: 82.6, maxLoad: 110, compliance: 78 },
    ],
    checkins: [
      { day: 'Seg', sleep: 7, stress: 5, recovery: 74, done: true  },
      { day: 'Ter', sleep: 6, stress: 6, recovery: 68, done: true  },
      { day: 'Qua', sleep: 8, stress: 4, recovery: 80, done: true  },
      { day: 'Qui', sleep: 7, stress: 5, recovery: 72, done: true  },
      { day: 'Sex', sleep: 6, stress: 6, recovery: 65, done: true  },
      { day: 'Sáb', sleep: 8, stress: 3, recovery: 82, done: false },
      { day: 'Dom', sleep: 7, stress: 4, recovery: 74, done: false },
    ],
  },
  {
    id: '4', name: 'Diego Ferreira', initials: 'DF',
    goal: 'Hipertrofia', level: 'Pro', status: 'alerta',
    leaderScore: 512, streak: 9, plan: 'Força Max — 5x5 Compound',
    age: 28, height: 182, weight: 91.3, bodyFat: 19.4, leanMass: 73.6,
    sleep: 5, stress: 6, recovery: 52,
    rpe: 7, energy: 3,
    note: '⚠ Queda de sono nas últimas 2 semanas. Avaliar redução de volume.',
    history: [
      { week: 'S-7', weight: 90.0, maxLoad: 120, compliance: 88 },
      { week: 'S-6', weight: 90.5, maxLoad: 125, compliance: 85 },
      { week: 'S-5', weight: 91.0, maxLoad: 128, compliance: 80 },
      { week: 'S-4', weight: 91.2, maxLoad: 130, compliance: 75 },
      { week: 'S-3', weight: 91.5, maxLoad: 128, compliance: 70 },
      { week: 'S-2', weight: 91.3, maxLoad: 125, compliance: 65 },
      { week: 'S-1', weight: 91.4, maxLoad: 122, compliance: 60 },
      { week: 'Hoje', weight: 91.3, maxLoad: 120, compliance: 58 },
    ],
    checkins: [
      { day: 'Seg', sleep: 6, stress: 6, recovery: 58, done: true  },
      { day: 'Ter', sleep: 5, stress: 7, recovery: 50, done: true  },
      { day: 'Qua', sleep: 5, stress: 6, recovery: 52, done: true  },
      { day: 'Qui', sleep: 4, stress: 7, recovery: 44, done: true  },
      { day: 'Sex', sleep: 5, stress: 6, recovery: 50, done: false },
      { day: 'Sáb', sleep: 6, stress: 5, recovery: 60, done: false },
      { day: 'Dom', sleep: 5, stress: 6, recovery: 52, done: false },
    ],
  },
  {
    id: '5', name: 'Carla Souza', initials: 'CS',
    goal: 'Definição', level: 'Pro', status: 'alerta',
    leaderScore: 489, streak: 21, plan: 'Definição Pro — Push Day',
    age: 26, height: 161, weight: 57.8, bodyFat: 22.1, leanMass: 45.0,
    sleep: 4, stress: 7, recovery: 24,
    rpe: 9, energy: 2,
    note: '🚨 SOBRETREINAMENTO. Reduzir volume imediatamente ou prescrever descanso ativo.',
    history: [
      { week: 'S-7', weight: 60.0, maxLoad: 45, compliance: 90 },
      { week: 'S-6', weight: 59.5, maxLoad: 48, compliance: 95 },
      { week: 'S-5', weight: 59.0, maxLoad: 52, compliance: 90 },
      { week: 'S-4', weight: 58.8, maxLoad: 55, compliance: 88 },
      { week: 'S-3', weight: 58.5, maxLoad: 62, compliance: 95 },
      { week: 'S-2', weight: 58.2, maxLoad: 67, compliance: 85 },
      { week: 'S-1', weight: 57.9, maxLoad: 65, compliance: 75 },
      { week: 'Hoje', weight: 57.8, maxLoad: 60, compliance: 60 },
    ],
    checkins: [
      { day: 'Seg', sleep: 4, stress: 7, recovery: 28, done: true  },
      { day: 'Ter', sleep: 3, stress: 8, recovery: 20, done: true  },
      { day: 'Qua', sleep: 4, stress: 7, recovery: 25, done: true  },
      { day: 'Qui', sleep: 3, stress: 8, recovery: 18, done: true  },
      { day: 'Sex', sleep: 4, stress: 7, recovery: 24, done: true  },
      { day: 'Sáb', sleep: 5, stress: 6, recovery: 32, done: false },
      { day: 'Dom', sleep: 4, stress: 7, recovery: 26, done: false },
    ],
  },
  {
    id: '6', name: 'Lucas Mendes', initials: 'LM',
    goal: 'Hipertrofia', level: 'Rookie', status: 'alerta',
    leaderScore: 298, streak: 3, plan: 'Hipertrofia A — Full Body',
    age: 22, height: 176, weight: 79.2, bodyFat: 24.8, leanMass: 59.5,
    sleep: 2, stress: 9, recovery: 18,
    rpe: 10, energy: 1,
    note: '🚨 RPE 10 + sono crítico. INTERVENÇÃO IMEDIATA. Pausar treino por 48h.',
    history: [
      { week: 'S-7', weight: 80.5, maxLoad: 50, compliance: 60 },
      { week: 'S-6', weight: 80.2, maxLoad: 52, compliance: 55 },
      { week: 'S-5', weight: 80.0, maxLoad: 50, compliance: 50 },
      { week: 'S-4', weight: 79.8, maxLoad: 48, compliance: 45 },
      { week: 'S-3', weight: 79.6, maxLoad: 46, compliance: 40 },
      { week: 'S-2', weight: 79.4, maxLoad: 44, compliance: 38 },
      { week: 'S-1', weight: 79.3, maxLoad: 42, compliance: 35 },
      { week: 'Hoje', weight: 79.2, maxLoad: 40, compliance: 30 },
    ],
    checkins: [
      { day: 'Seg', sleep: 2, stress: 9, recovery: 18, done: true  },
      { day: 'Ter', sleep: 3, stress: 8, recovery: 24, done: true  },
      { day: 'Qua', sleep: 2, stress: 9, recovery: 16, done: true  },
      { day: 'Qui', sleep: 2, stress: 10, recovery: 12, done: true },
      { day: 'Sex', sleep: 3, stress: 9, recovery: 20, done: true  },
      { day: 'Sáb', sleep: 3, stress: 8, recovery: 22, done: false },
      { day: 'Dom', sleep: 2, stress: 9, recovery: 18, done: false },
    ],
  },
  {
    id: '7', name: 'Felipe Santos', initials: 'FS',
    goal: 'Emagrecimento', level: 'Rookie', status: 'inativo',
    leaderScore: 124, streak: 0, plan: 'Emagrecimento — Circuito Metabólico',
    age: 35, height: 174, weight: 98.4, bodyFat: 31.2, leanMass: 67.7,
    sleep: 6, stress: 5, recovery: 55,
    rpe: 0, energy: 0,
    note: 'Sem check-in há 14 dias. Entrar em contato para reengajamento.',
    history: [
      { week: 'S-7', weight: 102.0, maxLoad: 20, compliance: 45 },
      { week: 'S-6', weight: 101.5, maxLoad: 22, compliance: 50 },
      { week: 'S-5', weight: 101.0, maxLoad: 22, compliance: 40 },
      { week: 'S-4', weight: 100.5, maxLoad: 24, compliance: 35 },
      { week: 'S-3', weight: 100.0, maxLoad: 24, compliance: 30 },
      { week: 'S-2', weight: 99.5,  maxLoad: 22, compliance: 20 },
      { week: 'S-1', weight: 99.0,  maxLoad: 20, compliance: 10 },
      { week: 'Hoje', weight: 98.4, maxLoad: 20, compliance: 0  },
    ],
    checkins: [
      { day: 'Seg', sleep: 0, stress: 0, recovery: 0, done: false },
      { day: 'Ter', sleep: 0, stress: 0, recovery: 0, done: false },
      { day: 'Qua', sleep: 0, stress: 0, recovery: 0, done: false },
      { day: 'Qui', sleep: 0, stress: 0, recovery: 0, done: false },
      { day: 'Sex', sleep: 0, stress: 0, recovery: 0, done: false },
      { day: 'Sáb', sleep: 0, stress: 0, recovery: 0, done: false },
      { day: 'Dom', sleep: 0, stress: 0, recovery: 0, done: false },
    ],
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

export const GOAL_COLOR: Record<Goal, string> = {
  Hipertrofia:  '#8B5CF6',
  Performance:  '#4488FF',
  Emagrecimento:'#FF8C00',
  Definição:    '#32CB63',
};

export const LEVEL_CONFIG: Record<Level, { color: string; glow: string; label: string }> = {
  Elite:  { color: '#FFD700', glow: '0 0 24px rgba(255,215,0,0.55)',   label: '👑 Elite'  },
  Pro:    { color: '#8B5CF6', glow: '0 0 18px rgba(139,92,246,0.5)',   label: '⚡ Pro'    },
  Rookie: { color: '#4488FF', glow: '0 0 14px rgba(68,136,255,0.45)',  label: '🌱 Rookie' },
};

export const STATUS_CONFIG: Record<Status, { color: string; label: string; bg: string }> = {
  ativo:   { color: '#32CB63', label: 'Ativo',      bg: 'rgba(50,203,99,0.12)'  },
  alerta:  { color: '#FF003C', label: 'Em Alerta',  bg: 'rgba(255,0,60,0.12)'   },
  inativo: { color: '#555555', label: 'Inativo',    bg: 'rgba(85,85,85,0.12)'   },
};

export const leaderScoreColor = (score: number): string =>
  score >= 800 ? '#FFD700' :
  score >= 600 ? '#8B5CF6' :
  score >= 400 ? '#4488FF' :
  score >= 200 ? '#FFCB00' : '#555';
