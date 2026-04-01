/**
 * MetricTitle — Título de métrica com ícone de ajuda contextual.
 * Exibe um QuestionCircleOutlined com tooltip explicativo ao lado do rótulo.
 */
import React from 'react';
import { Typography, Tooltip } from 'antd';
import { QuestionCircleOutlined } from '@ant-design/icons';
import { TOKEN } from '@/theme';

const { Text } = Typography;

interface MetricTitleProps {
  label: string;
  tip:   string;
  size?: number;
}

const MetricTitle: React.FC<MetricTitleProps> = ({ label, tip, size = 13 }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
    <Text style={{ color: TOKEN.textPri, fontWeight: 700, fontSize: size }}>
      {label}
    </Text>
    <Tooltip
      title={<span style={{ fontSize: 12, lineHeight: 1.5 }}>{tip}</span>}
      overlayStyle={{ maxWidth: 280 }}
    >
      <QuestionCircleOutlined
        style={{ color: TOKEN.textMut, fontSize: 12, cursor: 'help' }}
      />
    </Tooltip>
  </span>
);

export default MetricTitle;
