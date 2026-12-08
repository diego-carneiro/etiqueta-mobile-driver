/**
 * Tema visual — "Cliente · Novo Visual" (pranchas MIRO em assets/guide/Miro)
 * + Manual da marca v1 (assets/guide/Etiqueta_Digital_Manual_v1.pdf).
 *
 * Paleta oficial: #121CFA (azul elétrico), #5EC667 (verde de apoio),
 * #00020E (preto profundo), #E5F4FF (azul muito claro).
 * Tipografia: Oxanium (títulos/subtítulos) + Manrope (texto corrido).
 *
 * Regra do projeto: NENHUMA tela usa fundo branco puro. O fundo é um branco
 * levemente acinzentado (#E5E5EA, o cinza claro do sistema da Apple).
 * Branco puro só aparece em superfícies sobre o fundo (cards, campos).
 */
export const Colors = {
  // Marca
  primary: '#121CFA',        // Azul elétrico — ação principal, aba ativa, links
  brandGreen: '#5EC667',     // Verde de apoio — anel "Em dia"
  ink: '#00020E',            // Preto profundo — títulos, pílulas, botão escuro
  brandLight: '#E5F4FF',     // Azul muito claro — chips de placa/modelo, avatar

  // Fundo e superfícies
  background: '#E5E5EA',     // Fundo de TODAS as telas (nunca #FFF)
  surface: '#FFFFFF',        // Cards e campos sobre o fundo
  border: '#D3D7DF',         // Contorno de cards e campos
  divider: '#D3D7DF',        // Linhas entre itens
  track: '#C9CED8',          // Parte vazia da barra de progresso

  // Texto
  textPrimary: '#00020E',
  textSecondary: '#5B6270',
  textMuted: '#8A919C',
  placeholder: '#8A919C',
  onPrimary: '#FFFFFF',

  // Anel de status do painel
  statusPending: '#121CFA',  // Pendente — azul da marca
  statusAttention: '#F0892A',// Atenção — poucos dias
  statusExpired: '#C8102E',  // Vencido
  statusOk: '#5EC667',       // Em dia — verde só no anel
  statusOkText: '#2E7D32',   // Em dia — número em verde escuro
  statusNone: '#8A919C',     // Sem etiqueta

  // Avisos
  warningBg: '#FBF0C9',      // Card amarelo do cadastro pendente
  errorBg: '#FBE3E6',

  overlay: 'rgba(0, 2, 14, 0.5)',
};

/** Famílias carregadas em app/_layout.tsx (pacotes @expo-google-fonts). */
export const Fonts = {
  title: 'Oxanium_800ExtraBold',     // Títulos
  subtitle: 'Oxanium_700Bold',       // Subtítulos, números, pílulas
  regular: 'Manrope_400Regular',     // Texto corrido
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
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
  md: 10,
  lg: 12,
  xl: 16,
  full: 999,
};

export const FontSizes = {
  xs: 12,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 26,
  huge: 40,
};

/** Tamanhos de logo definidos nas pranchas (largura em dp). */
export const LogoSizes = {
  isotipoHeader: 48,   // Topo das telas
  isotipoEmpty: 96,    // Estados vazios / cadastro pendente
  vertical: 160,       // Splash e login
  horizontal: 220,     // Cartão da etiqueta
  wordmark: 160,       // Rodapé do perfil
};

/** Dias restantes a partir dos quais o anel passa de "Em dia" para "Atenção". */
export const ATTENTION_DAYS = 15;
