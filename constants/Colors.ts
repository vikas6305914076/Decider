const palette = {
  ink: '#F5F7FB',
  smoke: '#9CA3AF',
  bg: '#050816',
  panel: '#101427',
  panelAlt: '#171C33',
  line: '#222948',
  violet: '#8B5CF6',
  pink: '#EC4899',
  lime: '#A3FF12',
};

const Colors = {
  light: {
    text: '#111827',
    background: '#F8FAFC',
    tint: palette.violet,
    tabIconDefault: '#94A3B8',
    tabIconSelected: palette.violet,
    card: '#FFFFFF',
    muted: '#64748B',
    accent: palette.pink,
  },
  dark: {
    text: palette.ink,
    background: palette.bg,
    tint: palette.lime,
    tabIconDefault: '#6B7280',
    tabIconSelected: palette.lime,
    card: palette.panel,
    muted: palette.smoke,
    accent: palette.pink,
  },
  brand: palette,
};

export default Colors;
