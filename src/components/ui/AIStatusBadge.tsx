/**
 * AIStatusBadge — Indicador de estado da Engine de IA.
 * Exibido no Header do Dashboard para sinalizar que o motor de IA está ativo.
 */
import React from 'react';
import { Typography } from 'antd';
import { RobotOutlined, DisconnectOutlined } from '@ant-design/icons';
import { TOKEN } from '@/theme';

const { Text } = Typography;

interface AIStatusBadgeProps {
  active?: boolean;
}

const AIStatusBadge: React.FC<AIStatusBadgeProps> = ({ active = true }) => {
  const color  = active ? TOKEN.green : TOKEN.textMut;
  const bgRgba = active ? 'rgba(50,203,99,0.1)' : 'rgba(80,80,80,0.1)';
  const border = active ? TOKEN.green : TOKEN.border;

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '6px 14px', borderRadius: 20,
      background: bgRgba, border: `1px solid ${border}`,
      transition: 'all 0.3s ease',
    }}>
      {active
        ? <RobotOutlined style={{ color, fontSize: 12 }} />
        : <DisconnectOutlined style={{ color, fontSize: 12 }} />
      }
      <Text style={{ color, fontSize: 10, fontWeight: 700, letterSpacing: '0.1em' }}>
        ENGINE IA: {active ? 'ATIVA' : 'OFFLINE'}
      </Text>
    </div>
  );
};

export default AIStatusBadge;
