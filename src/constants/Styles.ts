/**
 * Tema visual — Nova Versão (protótipo MIRO "Etiqueta digital").
 *
 * Linguagem: fundo branco, caixas com contorno fino escuro, pílulas escuras
 * para especificações do óleo, verde para ação principal, azul para
 * navegação/ação secundária e laranja para o aviso de manutenção.
 */
export const Colors = {
  // Navegação / destaque (aba ativa, links, indicadores de carregamento)
  primary: '#3B64B0',
  accentBlue: '#5E97EE',      // Botão secundário azul ("Histórico completo") e seta
  secondary: '#F99F4C',      // Laranja do aviso de manutenção

  success: '#2EC55A',        // Verde: ação principal / item concluído
  warning: '#F99F4C',
  warningBg: '#FFF5B8',      // Fundo amarelo do cadastro pendente
  error: '#E07070',          // Vermelho suave (próxima revisão / rejeitado)
  errorBg: '#FDE3E3',

  ink: '#2B2C31',            // Botões escuros, pílulas, contornos
  background: '#FFFFFF',
  cardBg: '#FFFFFF',
  panel: '#EFEFF1',          // Painel cinza da seção "Configuração"
  avatarBg: '#D6D6D6',

  badgeNeutral: '#EFEFF1',
  badgeDark: '#2B2C31',

  textPrimary: '#1F1F1F',
  textSecondary: '#5C5C5C',
  textLight: '#8E8E8E',

  border: '#2B2C31',         // Contorno das caixas e campos
  borderLight: '#DADADA',    // Contorno suave dos cards do perfil
  track: '#BDBDBD',          // Trilho da barra de progresso do cadastro

  overlay: 'rgba(0, 0, 0, 0.5)',
  whiteTransparent: 'rgba(255, 255, 255, 0.2)',
  whiteTransparent80: 'rgba(255, 255, 255, 0.8)',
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
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 999,
};

export const FontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
  massive: 60,
};

export const FontWeights = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

// O protótipo é "flat": sem sombras. Mantido para compatibilidade.
export const Shadows = {
  card: {},
  button: {},
  header: {},
  floatingButton: {},
  counter: {},
};

export const IconSizes = {
  sm: 20,
  md: 24,
  lg: 28,
  xl: 32,
};

export const CommonStyles = {
  // Caixa com contorno (campos, linhas de lista)
  outlinedBox: {
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.sm,
  },

  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    padding: Spacing.md,
  },

  badgeDark: {
    backgroundColor: Colors.badgeDark,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.md,
  },

  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  paddingHorizontal: {
    paddingHorizontal: Spacing.lg,
  },
};
