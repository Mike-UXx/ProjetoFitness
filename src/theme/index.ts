import { theme } from 'antd';
import type { ThemeConfig } from 'antd';

export const TOKEN = {
  colorPrimary:  '#FF003C',
  bgPage:        '#0D0D0D',
  bgSurface:     '#141414',
  bgCard:        '#1A1A1A',
  bgCardHover:   '#1F1F1F',
  border:        '#333333',
  borderSubtle:  '#222222',
  textPri:       '#F2F2F2',
  textSec:       '#8C8C8C',
  textMut:       '#4D4D4D',
  white:         '#FFFFFF',
  green:         '#32CB63',
  yellow:        '#FFCB00',
  neonGlow:      'rgba(255, 0, 60, 0.28)',
  neonGlowStrong:'rgba(255, 0, 60, 0.55)',
  greenGlow:     'rgba(50, 203, 99, 0.25)',
} as const;

export const antdTheme: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    colorPrimary:    TOKEN.colorPrimary,
    colorBgBase:     TOKEN.bgPage,
    colorTextBase:   TOKEN.textPri,
    borderRadius:    10,
    fontFamily:      "'Inter', -apple-system, sans-serif",
    colorBorder:     TOKEN.border,
    colorBgContainer:TOKEN.bgCard,
    colorBgElevated: TOKEN.bgSurface,
  },
  components: {
    Card: {
      colorBgContainer: TOKEN.bgCard,
      colorBorderSecondary: TOKEN.border,
    },
    Button: {
      primaryShadow: 'none',
    },
    Layout: {
      siderBg: TOKEN.bgSurface,
      headerBg: TOKEN.bgSurface,
      bodyBg:  TOKEN.bgPage,
      triggerBg: TOKEN.bgCard,
    },
    Menu: {
      darkItemBg:         TOKEN.bgSurface,
      darkSubMenuItemBg:  TOKEN.bgCard,
      darkItemSelectedBg: 'rgba(255,0,60,0.12)',
      darkItemColor:      TOKEN.textSec,
      darkItemSelectedColor: TOKEN.textPri,
      darkItemHoverColor: TOKEN.textPri,
      itemBorderRadius:   8,
    },
    Table: {
      colorBgContainer: TOKEN.bgCard,
      headerBg:         TOKEN.bgSurface,
      borderColor:      TOKEN.border,
      rowHoverBg:       TOKEN.bgCardHover,
    },
    Badge: {
      colorError: TOKEN.colorPrimary,
    },
    Statistic: {
      contentFontSize: 28,
    },
  },
};
