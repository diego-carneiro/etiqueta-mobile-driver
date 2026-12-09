/**
 * Tema visual — canvas "App Motorista — novo visual" (C01–C13).
 *
 * Fundo azul muito claro (#F4F9FF), cartões brancos com contorno #DCE6F5,
 * texto #00020E / #4A5170, ação principal azul #121CFA em botões-pílula.
 * Tipografia: Oxanium (títulos, rótulos, números) + Manrope (texto).
 */
export const Colors = {
  // Marca
  primary: '#121CFA',        // Azul elétrico — botões, links, aba ativa
  ink: '#00020E',            // Preto profundo — texto, pílulas, botão "Sair"
  brandLight: '#E5F4FF',     // Azul muito claro — avatar, chips, trilho do anel

  // Fundo e superfícies
  background: '#F4F9FF',     // Fundo de todas as telas
  surface: '#FFFFFF',        // Cartões, campos, barra de abas
  border: '#DCE6F5',         // Contorno de cartões e divisórias
  divider: '#DCE6F5',
  track: '#DCE6F5',          // Parte vazia da barra de etapas
  inputBorder: '#9AA6BF',    // Contorno dos campos

  // Texto
  textPrimary: '#00020E',
  textSecondary: '#4A5170',
  textMuted: '#4A5170',
  placeholder: '#9AA6BF',
  onPrimary: '#FFFFFF',
  onInk: '#E5F4FF',          // Texto das pílulas escuras

  // Situação da próxima troca (regra do manual)
  statusOk: '#5EC667',       // EM DIA · 15 dias ou mais
  statusAttention: '#FF9A3C',// ATENÇÃO · 3 a 14 dias
  statusUrgent: '#D62828',   // TROQUE JÁ (0–2 dias) / VENCIDA
  statusNone: '#9AA6BF',     // SEM REGISTRO
  statusPending: '#121CFA',  // Veículo aguardando aprovação

  overlay: 'rgba(0, 2, 14, 0.5)',
};

/** Famílias carregadas em app/_layout.tsx (pacotes @expo-google-fonts). */
export const Fonts = {
  title: 'Oxanium_800ExtraBold',     // Títulos, números, rótulos fortes
  subtitle: 'Oxanium_700Bold',       // Botões, rótulos de seção, pílulas
  regular: 'Manrope_400Regular',     // Texto corrido
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
  extrabold: 'Manrope_800ExtraBold',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 8,
  input: 14,
  card: 18,
  cardLg: 20,
  panel: 24,
  full: 999,
};

export const FontSizes = {
  xs: 12,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 28,
};
