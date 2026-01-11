// app/styles/colors.js
export const colors = {
  // Couleurs principales
  primary: '#151427',
  primary2: '#F1B40E',
  secondary: '#EEF4F8',
  secondary2: '#121313',
  secondary3: '#19A9A1',
  third: '#303141',
  layoutSider: '#341a98ff',

  // Couleurs du menu
  sidebarBackground: '#303141',
  sidebarText: '#ffffff',
  sidebarTextMuted: 'rgba(255, 255, 255, 0.65)',
  sidebarSelected: '#F5A623',
  sidebarHover: 'rgba(255, 255, 255, 0.08)',

  // Couleurs de statut
  success: '#10b981',
  error: '#ef4444',
  warning: '#f59e0b',
  info: '#3b82f6',

  // Couleurs dynamiques (mode clair/sombre)
  background: {
    light: '#ffffff',
    dark: '#1f2937',
  },
  foreground: {
    light: '#111827',
    dark: '#f9fafb',
  },
};

// Fonts
export const fonts = {
  primary: 'var(--font-montserrat), Montserrat, sans-serif',
  secondary: 'var(--font-nunito), Nunito, sans-serif',
};

export default colors;
