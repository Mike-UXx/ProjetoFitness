/**
 * StatusTag — Badge de status do atleta com cor semântica.
 * Utilizado no Feed de Prontidão e nas listas de atletas.
 */
import React from 'react';
import { Tag } from 'antd';
import { TOKEN } from '@/theme';

export type AlertLevel = 'critical' | 'warning' | 'ok';

export const statusColor = (s: AlertLevel): string =>
  s === 'critical' ? TOKEN.colorPrimary : s === 'warning' ? TOKEN.yellow : TOKEN.green;

interface StatusTagProps {
  label: string;
  level: AlertLevel;
}

const StatusTag: React.FC<StatusTagProps> = ({ label, level }) => {
  const color = statusColor(level);
  return (
    <Tag style={{
      background:    `${color}1A`,
      borderColor:   color,
      color:         color,
      fontWeight:    700,
      fontSize:      9,
      letterSpacing: '0.08em',
      fontFamily:    "'JetBrains Mono', monospace",
      marginRight:   0,
    }}>
      {label}
    </Tag>
  );
};

export default StatusTag;
