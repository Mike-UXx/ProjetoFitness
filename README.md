# LEADER FITNESS — HIGH-PERFORMANCE FORGE

```
██╗     ███████╗ █████╗ ██████╗ ███████╗██████╗
██║     ██╔════╝██╔══██╗██╔══██╗██╔════╝██╔══██╗
██║     █████╗  ███████║██║  ██║█████╗  ██████╔╝
██║     ██╔══╝  ██╔══██║██║  ██║██╔══╝  ██╔══██╗
███████╗███████╗██║  ██║██████╔╝███████╗██║  ██║
╚══════╝╚══════╝╚═╝  ╚═╝╚═════╝ ╚══════╝╚═╝  ╚═╝
███████╗██╗████████╗███╗   ██╗███████╗███████╗███████╗
██╔════╝██║╚══██╔══╝████╗  ██║██╔════╝██╔════╝██╔════╝
█████╗  ██║   ██║   ██╔██╗ ██║█████╗  ███████╗███████╗
██╔══╝  ██║   ██║   ██║╚██╗██║██╔══╝  ╚════██║╚════██║
██║     ██║   ██║   ██║ ╚████║███████╗███████║███████║
╚═╝     ╚═╝   ╚═╝   ╚═╝  ╚═══╝╚══════╝╚══════╝╚══════╝
```

> **Plataforma SaaS de Gestão de Performance de Elite** — Onde dados viram decisões e decisões viram campeões.

---

## Visão

Leader Fitness não é um app de academia. É um **sistema operacional de performance** construído para gestores e atletas de elite que levam resultados a sério.

Nosso princípio central: **todo dado coletado deve gerar uma ação**. Cada check-in, cada RPE registrado, cada métrica de nutrição existe para que o gestor tome a decisão certa no momento certo.

---

## Os 4 Pilares da Plataforma

| Pilar | Descrição | Status |
|-------|-----------|--------|
| 🧠 **Centro de Comando** | Dashboard do gestor com visão 360° da equipe, alertas de IA e análise de tendências | ✅ MVP |
| ⚡ **Terminal do Atleta** | Check-in biofeedback diário (Sono/Energia/Dor) com sistema de prontidão inteligente | ✅ MVP |
| 🔥 **A Forja** | Motor de execução de treino com logs de RPE, timer de descanso e progressão de cargas | ✅ MVP |
| 🤖 **Engine de IA** | Sistema de análise preditiva para detecção de sobretreinamento e recomendações adaptativas | 🔄 Roadmap |

---

## Estratégia de UX

A interface foi projetada seguindo leis de design cognitivo de alto impacto:

- **Lei de Fitts** — Botões de ação primária com área de toque mínima de 44px
- **Lei de Hick** — Máximo de 3 escolhas por tela (evitar paralisia de decisão)
- **Lei de Jakob** — Padrões familiares de dashboard (sidebar, header, grid de cards)
- **Efeito Von Restorff** — Vermelho Neon `#FF003C` exclusivo para alertas críticos
- **Lei de Miller** — Grupos de no máximo 7±2 itens por widget
- **Princípio da Antecipação** — O sistema mostra o que o atleta precisará *antes* de pedir

### Design Tokens

```
Neon Primary:  #FF003C   ← Acento e alertas críticos
Background:    #0D0D0D   ← Fundo profundo (modo noturno)
Surface:       #141414   ← Sidebar e header
Card:          #1A1A1A   ← Painéis e widgets
Border:        #333333   ← Separadores e contornos
Success:       #32CB63   ← Metas atingidas
Warning:       #FFCB00   ← Alertas moderados
```

---

## Stack Tecnológica

| Camada | Tecnologia | Versão |
|--------|-----------|--------|
| Framework | React | 19.x |
| Linguagem | TypeScript | 5.9 |
| Build Tool | Vite | 8.x |
| UI Library | Ant Design | 6.x |
| CSS Utility | Tailwind CSS | 4.x |
| Charts | Recharts | 2.x |
| Routing | React Router | 7.x |
| Fontes | Inter + JetBrains Mono | Google Fonts |

---

## Estrutura do Projeto

```
ironstack-app/
├── public/
├── src/
│   ├── components/
│   │   ├── athlete/
│   │   │   └── MetricSlider.tsx      # Slider de biofeedback (Sono/Energia/Dor)
│   │   ├── dashboard/
│   │   │   ├── NutritionDonut.tsx    # Gráfico de rosca nutricional
│   │   │   └── PulseChart.tsx        # Gráfico de linha Team Pulse
│   │   └── ui/
│   │       ├── AIStatusBadge.tsx     # Badge status da Engine IA
│   │       ├── MetricTitle.tsx       # Título de métrica com tooltip
│   │       ├── NeonCard.tsx          # Card reutilizável com glow neon
│   │       └── StatusTag.tsx         # Tag de status do atleta
│   ├── pages/
│   │   ├── Gateway.tsx               # Seleção de perfil (Gestor / Atleta)
│   │   ├── Dashboard.tsx             # Centro de Comando (Gestor)
│   │   ├── AthleteHome.tsx           # Terminal do Atleta + Check-in
│   │   └── WorkoutForge.tsx          # A Forja — execução de treino
│   ├── styles/
│   │   └── cyber-performance.css     # Sistema de design global + overrides AntD
│   ├── theme/
│   │   └── index.ts                  # Tokens de design + configuração AntD
│   ├── App.tsx                       # Roteamento principal
│   ├── main.tsx                      # Entry point
│   └── index.css                     # Base CSS + Google Fonts
├── .gitignore
├── index.html
├── package.json
├── tsconfig.app.json
├── tsconfig.json
└── vite.config.ts
```

---

## Instalação e Execução

### Pré-requisitos

- Node.js 18+
- npm 9+

### Setup

```bash
# Clone o repositório
git clone https://github.com/SEU_USUARIO/Leader-Fitness.git
cd Leader-Fitness/ironstack-app

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

A aplicação estará disponível em `http://localhost:5173`

### Scripts Disponíveis

```bash
npm run dev        # Servidor de desenvolvimento com HMR
npm run build      # Build de produção (TypeScript + Vite)
npm run preview    # Preview do build de produção
npm run lint       # Análise estática com ESLint
```

---

## Fluxo de Navegação

```
Gateway (/)
├── Gestor ──→ Dashboard (/dashboard)
│                └── A Forja (/forge)
└── Atleta ──→ Terminal do Atleta (/athlete)
                 └── A Forja (/forge)
```

---

## Roadmap

### v1.0 — MVP (atual)
- [x] Gateway de seleção de perfil
- [x] Dashboard do Gestor (Centro de Comando)
- [x] Check-in Biofeedback do Atleta
- [x] Motor de Execução de Treino (A Forja)
- [x] Sistema de Design Cyber-Performance
- [x] Componentes reutilizáveis (NeonCard, MetricSlider, PulseChart)

### v1.1 — Dados Reais
- [ ] Integração com backend (API REST / Supabase)
- [ ] Autenticação JWT (Gestor / Atleta)
- [ ] Persistência de check-ins e logs de treino
- [ ] Notificações push (atletas em risco)

### v2.0 — Engine de IA
- [ ] Modelo preditivo de fadiga (ACWR — Acute:Chronic Workload Ratio)
- [ ] Recomendação automática de carga (Progressive Overload AI)
- [ ] Análise de padrões de sono e recuperação
- [ ] Dashboard de insights semanais para o gestor

### v2.1 — Mobile
- [ ] App React Native com design system compartilhado
- [ ] Wearable integration (Apple Watch / Garmin)
- [ ] Offline-first com sync automático

---

## Licença

Propriedade de **Leader Fitness**. Todos os direitos reservados.

---

<div align="center">

**Leader Fitness Engine v1.0**

*Performance Potencializada por IA*

</div>
