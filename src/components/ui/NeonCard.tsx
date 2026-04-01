/**
 * NeonCard — Card base do sistema Leader Fitness.
 * Aplica bordas, background e efeito glow neon no hover.
 */
import React, { useState } from 'react';
import { Card } from 'antd';
import { TOKEN } from '@/theme';

interface NeonCardProps {
  children:     React.ReactNode;
  title?:       React.ReactNode;
  glow?:        boolean;       // força glow sempre ativo
  alert?:       boolean;       // borda e glow em vermelho neon
  style?:       React.CSSProperties;
  bodyStyle?:   React.CSSProperties;
  accentColor?: string;        // cor do topo decorativo
  onClick?:     () => void;
}

const NeonCard: React.FC<NeonCardProps> = ({
  children, title, glow = false, alert = false,
  style, bodyStyle, accentColor, onClick,
}) => {
  const [hovered, setHovered] = useState(false);
  const active   = hovered || glow;
  const border   = alert
    ? (active ? TOKEN.colorPrimary : 'rgba(255,0,60,0.35)')
    : (active ? TOKEN.colorPrimary : TOKEN.border);
  const shadow   = alert || active
    ? `0 0 15px rgba(255,0,60,0.25), 0 4px 24px rgba(0,0,0,0.5)`
    : '0 4px 24px rgba(0,0,0,0.4)';

  return (
    <Card
      title={title}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background:   active ? TOKEN.bgCardHover : TOKEN.bgCard,
        border:       `1.5px solid ${border}`,
        borderRadius: 12,
        overflow:     'hidden',
        position:     'relative',
        transition:   'all 0.25s cubic-bezier(0.4,0,0.2,1)',
        transform:    active && onClick ? 'translateY(-2px)' : 'none',
        boxShadow:    shadow,
        cursor:       onClick ? 'pointer' : 'default',
        ...style,
      }}
      styles={{ body: { padding: 20, ...bodyStyle } }}
    >
      {/* Faixa decorativa superior */}
      {accentColor && (
        <div aria-hidden style={{
          position: 'absolute', top: 0, left: 0, right: 0,
          height: active ? 3 : 2,
          background: accentColor,
          transition: 'height 0.25s ease',
        }} />
      )}
      {children}
    </Card>
  );
};

export default NeonCard;
