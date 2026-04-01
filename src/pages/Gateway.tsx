import React, { useState } from 'react';
import { ConfigProvider, Layout, Row, Col, Card, Typography, Button, Space } from 'antd';
import {
  DashboardOutlined,
  ThunderboltOutlined,
  ArrowRightOutlined,
  RocketOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { antdTheme, TOKEN } from '@/theme';

const { Title, Text, Paragraph } = Typography;
const { Content, Footer } = Layout;

interface RoleCard {
  id:          'manager' | 'athlete';
  icon:        React.ReactNode;
  eyebrow:     string;
  title:       string;
  description: string;
  tags:        string[];
  cta:         string;
  ghost:       boolean;
}

const ROLES: RoleCard[] = [
  {
    id:          'manager',
    icon:        <DashboardOutlined />,
    eyebrow:     'GESTOR / PROFESSOR',
    title:       'CENTRO DE\nCOMANDO',
    description: 'Gestão de atletas, análise de biofeedback e engenharia de treinos. Tome decisões em tempo real com suporte da Engine de IA.',
    tags:        ['Painel', 'Biofeedback', 'Motor de IA', 'Relatórios'],
    cta:         'ENTRAR COMO GESTOR',
    ghost:       false,
  },
  {
    id:          'athlete',
    icon:        <ThunderboltOutlined />,
    eyebrow:     'ALUNO',
    title:       'TERMINAL\nDO ATLETA',
    description: 'Acesse sua missão diária, registre cargas e acompanhe sua evolução. Cada série conta. Cada dado importa.',
    tags:        ['Check-in Diário', 'A Forja', 'Registro de RPE', 'Progresso'],
    cta:         'ACESSAR MEU TREINO',
    ghost:       true,
  },
];

// ── Sub-components ────────────────────────────────────────────────────────────

const GridBg: React.FC = () => (
  <div
    aria-hidden
    style={{
      position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
      background: `
        linear-gradient(rgba(255,0,60,0.03) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255,0,60,0.03) 1px, transparent 1px)
      `,
      backgroundSize: '48px 48px',
    }}
  />
);

const TopGlow: React.FC = () => (
  <div
    aria-hidden
    style={{
      position: 'fixed', top: 0, left: '50%', transform: 'translateX(-50%)',
      width: '60vw', height: '1px', zIndex: 1, pointerEvents: 'none',
      background: TOKEN.colorPrimary,
      boxShadow: `0 0 80px 20px ${TOKEN.neonGlowStrong}`,
    }}
  />
);

interface CardItemProps { card: RoleCard; }

const RoleCardItem: React.FC<CardItemProps> = ({ card }) => {
  const [hovered, setHovered] = useState(false);
  const navigate = useNavigate();

  return (
    <Card
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => navigate(card.id === 'manager' ? '/dashboard' : '/athlete')}
      style={{
        background:   hovered ? TOKEN.bgCardHover : TOKEN.bgCard,
        border:       `1.5px solid ${hovered ? TOKEN.colorPrimary : TOKEN.border}`,
        borderRadius: 16,
        cursor:       'pointer',
        height:       '100%',
        transition:   'all 0.28s cubic-bezier(0.4,0,0.2,1)',
        boxShadow:    hovered
          ? `0 0 15px ${TOKEN.neonGlow}, 0 0 40px rgba(255,0,60,0.06), inset 0 1px 0 rgba(255,0,60,0.1)`
          : '0 4px 24px rgba(0,0,0,0.5)',
        transform:    hovered ? 'translateY(-4px)' : 'translateY(0)',
        overflow:     'hidden',
        position:     'relative',
      }}
      styles={{
        body: {
          padding: '40px 36px 36px',
          display: 'flex', flexDirection: 'column', height: '100%',
        },
      }}
    >
      {/* Top accent bar */}
      <div aria-hidden style={{
        position: 'absolute', top: 0, left: 0, right: 0,
        height: hovered ? 3 : 2,
        background: TOKEN.colorPrimary,
        opacity: hovered ? 1 : 0.45,
        transition: 'all 0.28s ease',
        borderRadius: '16px 16px 0 0',
      }} />

      {/* Icon */}
      <div style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 56, height: 56, borderRadius: 12, marginBottom: 28,
        fontSize: 24, color: TOKEN.colorPrimary,
        background: hovered ? 'rgba(255,0,60,0.14)' : 'rgba(255,255,255,0.04)',
        border: `1.5px solid ${hovered ? TOKEN.colorPrimary : TOKEN.border}`,
        boxShadow: hovered ? `0 0 12px rgba(255,0,60,0.35)` : 'none',
        transition: 'all 0.28s ease',
      }}>
        {card.icon}
      </div>

      {/* Eyebrow */}
      <Text style={{
        fontSize: 10, fontWeight: 700, letterSpacing: '0.2em',
        color: TOKEN.textMut, display: 'block', marginBottom: 8,
        fontFamily: "'JetBrains Mono', monospace",
      }}>
        {card.eyebrow}
      </Text>

      {/* Title */}
      <Title level={2} style={{
        color: TOKEN.textPri, margin: '0 0 20px',
        fontSize: 'clamp(26px, 3vw, 34px)', lineHeight: 1.1,
        letterSpacing: '-0.02em', fontWeight: 800, whiteSpace: 'pre-line',
      }}>
        {card.title}
      </Title>

      {/* Description */}
      <Paragraph style={{
        color: TOKEN.textSec, fontSize: 14, lineHeight: 1.65,
        margin: '0 0 24px', flex: 1,
      }}>
        {card.description}
      </Paragraph>

      {/* Tags */}
      <Space size={6} wrap style={{ marginBottom: 32 }}>
        {card.tags.map(tag => (
          <span key={tag} style={{
            padding: '3px 10px', borderRadius: 6,
            border: `1px solid ${TOKEN.border}`,
            background: 'rgba(255,255,255,0.03)',
            fontSize: 10, fontWeight: 600,
            color: TOKEN.textMut, letterSpacing: '0.06em',
            fontFamily: "'JetBrains Mono', monospace",
          }}>
            {tag}
          </span>
        ))}
      </Space>

      {/* CTA */}
      {card.ghost ? (
        <Button
          size="large"
          icon={<ArrowRightOutlined />}
          iconPosition="end"
          style={{
            width: '100%', height: 52, borderRadius: 10,
            fontWeight: 700, fontSize: 13, letterSpacing: '0.1em',
            color: TOKEN.colorPrimary, borderColor: TOKEN.colorPrimary,
            background: hovered ? 'rgba(255,0,60,0.08)' : 'transparent',
            boxShadow: hovered ? `0 0 10px rgba(255,0,60,0.2)` : 'none',
            transition: 'all 0.25s ease',
          }}
        >
          {card.cta}
        </Button>
      ) : (
        <Button
          type="primary" size="large"
          icon={<ArrowRightOutlined />} iconPosition="end"
          style={{
            width: '100%', height: 52, borderRadius: 10,
            fontWeight: 700, fontSize: 13, letterSpacing: '0.1em',
            boxShadow: hovered
              ? `0 0 20px ${TOKEN.neonGlow}, 0 4px 14px rgba(255,0,60,0.4)`
              : `0 2px 8px rgba(255,0,60,0.25)`,
            transition: 'all 0.25s ease',
          }}
        >
          {card.cta}
        </Button>
      )}
    </Card>
  );
};

// ── Gateway Page ──────────────────────────────────────────────────────────────

const Gateway: React.FC = () => (
  <ConfigProvider theme={antdTheme}>
    <Layout style={{ minHeight: '100vh', background: TOKEN.bgPage, position: 'relative', overflow: 'hidden' }}>
      <GridBg />
      <TopGlow />

      <Content style={{
        position: 'relative', zIndex: 2,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        minHeight: '100vh',
        padding: 'clamp(32px, 5vh, 80px) clamp(16px, 4vw, 48px)',
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 'clamp(40px, 6vh, 72px)', maxWidth: 800 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 10,
            padding: '8px 18px', borderRadius: 40, marginBottom: 28,
            border: `1px solid rgba(255,0,60,0.3)`,
            background: 'rgba(255,0,60,0.06)',
          }}>
            <RocketOutlined style={{ color: TOKEN.colorPrimary, fontSize: 14 }} />
            <Text style={{
              color: TOKEN.colorPrimary, fontSize: 10, fontWeight: 700,
              letterSpacing: '0.2em', fontFamily: "'JetBrains Mono', monospace",
            }}>
              DESEMPENHO POTENCIALIZADO POR IA
            </Text>
          </div>

          <Title level={1} style={{
            color: TOKEN.textPri,
            fontSize: 'clamp(28px, 5vw, 56px)',
            fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1.05,
            margin: '0 0 16px',
          }}>
            IRONSTACK{' '}
            <span style={{ color: TOKEN.colorPrimary, textShadow: `0 0 30px rgba(255,0,60,0.5)` }}>—</span>
            {' '}A FORJA DE PERFORMANCE
          </Title>

          <Text style={{ color: TOKEN.textSec, fontSize: 'clamp(13px, 1.4vw, 16px)', display: 'block', lineHeight: 1.6 }}>
            Selecione seu perfil de acesso para continuar.
          </Text>
        </div>

        {/* Cards */}
        <Row gutter={[24, 24]} justify="center" style={{ width: '100%', maxWidth: 960 }}>
          {ROLES.map(card => (
            <Col key={card.id} xs={24} sm={24} md={12} style={{ display: 'flex' }}>
              <RoleCardItem card={card} />
            </Col>
          ))}
        </Row>

        {/* Divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 'clamp(32px, 4vh, 56px)', opacity: 0.4 }}>
          <div style={{ width: 80, height: 1, background: TOKEN.border }} />
          <Text style={{ color: TOKEN.textMut, fontSize: 10, fontFamily: "'JetBrains Mono', monospace", letterSpacing: '0.1em' }}>
            IRONSTACK ENGINE v1.0
          </Text>
          <div style={{ width: 80, height: 1, background: TOKEN.border }} />
        </div>
      </Content>

      <Footer style={{
        position: 'relative', zIndex: 2, textAlign: 'center',
        background: 'transparent', padding: '16px 24px',
        borderTop: `1px solid ${TOKEN.border}`,
      }}>
        <Text style={{ color: TOKEN.textMut, fontSize: 11, fontFamily: "'JetBrains Mono', monospace", letterSpacing: '0.08em' }}>
          IronStack Engine v1.0 | Performance Potencializada por IA
        </Text>
      </Footer>
    </Layout>
  </ConfigProvider>
);

export default Gateway;
