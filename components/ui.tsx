/**
 * Componentes do canvas "App Motorista — novo visual".
 * Cada bloco cita o artboard de onde as medidas foram copiadas.
 */
import React from "react";
import {
  ActivityIndicator,
  Image,
  Keyboard,
  KeyboardEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  RefreshControl,
  ScrollView,
  ScrollViewProps,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BorderRadius, Colors, Fonts } from "@/src/constants/Styles";

/** letter-spacing do CSS (em) → React Native (px). */
const ls = (em: number, fontSize: number) => em * fontSize;

/* ------------------------------------------------------------------ */
/* Logo (horizontal azul: C01 220px, C06 150px)                         */
/* ------------------------------------------------------------------ */

const LOGO = require("@/assets/images/brand/ed-logo-horizontal-azul.png");
const LOGO_RATIO = 660 / 128;

export function Logo({
  width = 220,
  style,
}: {
  width?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={style}>
      <Image
        source={LOGO}
        style={{ width, height: width / LOGO_RATIO }}
        resizeMode="contain"
        accessibilityLabel="Etiqueta Digital"
      />
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Ícones (traços copiados do canvas)                                   */
/* ------------------------------------------------------------------ */

export function Icon({
  d,
  size = 24,
  color = Colors.ink,
  strokeWidth = 2,
}: {
  d: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export const ICONS = {
  back: "M15 5l-7 7 7 7",
  chevronRight: "M9 6l6 6-6 6",
  check: "M5 12.5l4.5 4.5L19 7.5",
  alert: "M12 7v6M12 17h.01",
  menu: "M4 7h16M4 12h16M4 17h16",
  bell: "M6 9a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 14 6 9zM10 19a2 2 0 0 0 4 0",
  doc: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
  logout: "M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10",
  camera: "M4 8h3l2-3h6l2 3h3v11H4z",
  home: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
  list: "M4 6h16M4 12h16M4 18h10",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  clock: "M12 7v5l3 2",
};

/** Botão "voltar" de 44×44 (C02, Veículo, Perfil, Termos). */
export function BackButton({
  onPress,
  label = "Voltar",
}: {
  onPress: () => void;
  label?: string;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={styles.iconButton}
      hitSlop={6}
    >
      <Icon d={ICONS.back} strokeWidth={2.4} />
    </TouchableOpacity>
  );
}

/* ------------------------------------------------------------------ */
/* Topo fixo das telas com rolagem (C07, C10, Veículo, Perfil)          */
/* ------------------------------------------------------------------ */

/**
 * Topo com fundo sólido que respeita a área segura (Correções V1 · item 1).
 * Fica fora do ScrollView: o conteúdo rola por baixo dele e nunca passa
 * por cima da barra de status. `divider` mostra o filete quando há rolagem.
 */
export function TopBar({
  children,
  offset = 16,
  divider,
  style,
}: {
  children: React.ReactNode;
  /** Espaço entre a barra de status e o conteúdo do topo. */
  offset?: number;
  divider?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.topBar,
        { paddingTop: insets.top + offset },
        divider && styles.topBarDivider,
        style,
      ]}
    >
      {children}
    </View>
  );
}

/** Liga o filete do TopBar assim que a lista sai do topo. */
export function useScrolled(threshold = 4) {
  const [scrolled, setScrolled] = React.useState(false);
  const onScroll = React.useCallback(
    (e: { nativeEvent: { contentOffset: { y: number } } }) => {
      const next = e.nativeEvent.contentOffset.y > threshold;
      setScrolled((prev) => (prev === next ? prev : next));
    },
    [threshold],
  );
  return { scrolled, onScroll, scrollEventThrottle: 16 } as const;
}

/* ------------------------------------------------------------------ */
/* Tipografia                                                          */
/* ------------------------------------------------------------------ */

/** Rótulo azul acima do título ("CADASTRO"). */
export function Eyebrow({
  children,
  color = Colors.primary,
}: {
  children: React.ReactNode;
  color?: string;
}) {
  return <Text style={[styles.eyebrow, { color }]}>{children}</Text>;
}

/** Rótulo de seção cinza ("ÓLEO DO CARRO", "CONFIGURAÇÃO"). */
export function SectionLabel({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}) {
  return <Text style={[styles.sectionLabel, style]}>{children}</Text>;
}

/** Título de tela: Oxanium 800, 28px, caixa alta. */
export function ScreenTitle({
  children,
  size = 28,
  style,
}: {
  children: React.ReactNode;
  size?: number;
  style?: StyleProp<TextStyle>;
}) {
  return (
    <Text
      style={[
        styles.screenTitle,
        { fontSize: size, lineHeight: Math.round(size * 1.1) },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

/* ------------------------------------------------------------------ */
/* Botões (.btn: pílula 56px, Oxanium 700 17px)                         */
/* ------------------------------------------------------------------ */

type ButtonVariant = "primary" | "outline" | "dark";

export function Button({
  title,
  onPress,
  variant = "primary",
  loading,
  disabled,
  icon,
  height = 56,
  style,
}: {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
  height?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const color = variant === "outline" ? Colors.primary : Colors.onPrimary;
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.85}
      accessibilityRole="button"
      style={[
        styles.button,
        { height },
        variant === "primary" && { backgroundColor: Colors.primary },
        variant === "dark" && { backgroundColor: Colors.ink },
        variant === "outline" && styles.buttonOutline,
        (disabled || loading) && { opacity: 0.6 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        <>
          {icon && <Icon d={icon} size={20} color={color} strokeWidth={2.2} />}
          <Text style={[styles.buttonText, { color }]}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

/** Link de texto azul em negrito ("Esqueci a senha"). */
export function TextLink({
  title,
  onPress,
  color = Colors.primary,
  size = 15,
  style,
}: {
  title: string;
  onPress?: () => void;
  color?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <TouchableOpacity onPress={onPress} hitSlop={10} style={style}>
      <Text style={{ fontFamily: Fonts.bold, fontSize: size, color }}>{title}</Text>
    </TouchableOpacity>
  );
}

/* ------------------------------------------------------------------ */
/* Rolagem de formulário com teclado (Correções V1 · item 2)            */
/* ------------------------------------------------------------------ */

type FormScrollApi = { focus: (node: View | null) => void };
const FormScrollContext = React.createContext<FormScrollApi | null>(null);

/** Folga entre o campo em foco e o teclado (ou o rodapé da tela). */
const FOCUS_MARGIN = 24;

/**
 * ScrollView para formulários: ao tocar num Field, a tela rola sozinha até
 * ele e o campo em foco fica sempre visível, acima do teclado.
 *
 * No Android (edge-to-edge) a janela não encolhe com o teclado; por isso o
 * conteúdo ganha um espaço extra do tamanho do teclado, para que até os
 * últimos campos consigam subir acima dele.
 */
export function FormScrollView({
  children,
  contentContainerStyle,
  onScroll,
  ...props
}: ScrollViewProps) {
  const scrollRef = React.useRef<ScrollView>(null);
  const scrollY = React.useRef(0);
  const focused = React.useRef<View | null>(null);
  const keyboardTop = React.useRef<number | null>(null);
  const [keyboardHeight, setKeyboardHeight] = React.useState(0);

  const reveal = React.useCallback(() => {
    const field = focused.current;
    const scroll = scrollRef.current as unknown as View | null;
    if (!field || !scroll) return;
    scroll.measureInWindow((_sx, sy, _sw, sh) => {
      field.measureInWindow((_fx, fy, _fw, fh) => {
        const kbTop = keyboardTop.current;
        const visibleTop = sy + FOCUS_MARGIN;
        const visibleBottom =
          (kbTop === null ? sy + sh : Math.min(sy + sh, kbTop)) - FOCUS_MARGIN;
        let delta = 0;
        if (fy + fh > visibleBottom) delta = fy + fh - visibleBottom;
        // Campo maior que a área livre: mostra o começo (rótulo + entrada).
        if (fy - delta < visibleTop) delta = fy - visibleTop;
        if (Math.abs(delta) < 1) return;
        scrollRef.current?.scrollTo({
          y: Math.max(0, scrollY.current + delta),
          animated: true,
        });
      });
    });
  }, []);

  React.useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const show = Keyboard.addListener(showEvent, (e: KeyboardEvent) => {
      keyboardTop.current = e.endCoordinates.screenY;
      if (Platform.OS === "android") setKeyboardHeight(e.endCoordinates.height);
      // Espera o layout novo (espaço extra / KeyboardAvoidingView).
      setTimeout(reveal, Platform.OS === "ios" ? 280 : 80);
    });
    const hide = Keyboard.addListener(hideEvent, () => {
      keyboardTop.current = null;
      setKeyboardHeight(0);
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, [reveal]);

  const api = React.useMemo<FormScrollApi>(
    () => ({
      focus: (node) => {
        focused.current = node;
        // Teclado já aberto (troca de campo): rola na hora.
        if (keyboardTop.current !== null) setTimeout(reveal, 0);
      },
    }),
    [reveal],
  );

  return (
    <FormScrollContext.Provider value={api}>
      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        {...props}
        onScroll={(e: NativeSyntheticEvent<NativeScrollEvent>) => {
          scrollY.current = e.nativeEvent.contentOffset.y;
          onScroll?.(e);
        }}
        contentContainerStyle={[
          contentContainerStyle,
          keyboardHeight > 0 && { paddingBottom: keyboardHeight + FOCUS_MARGIN },
        ]}
      >
        {children}
      </ScrollView>
    </FormScrollContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* Campo (.campo: rótulo 15px 700 + entrada 54px, contorno #9AA6BF)    */
/* ------------------------------------------------------------------ */

type FieldProps = TextInputProps & {
  label: string;
  hint?: string;
  /** Mensagem de erro do campo (ex.: `fields[]` do backend); troca a dica. */
  error?: string;
  inputStyle?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
};

export const Field = React.forwardRef<TextInput, FieldProps>(function Field(
  { label, hint, error, inputStyle, containerStyle, onFocus, ...props },
  ref,
) {
  const boxRef = React.useRef<View>(null);
  const formScroll = React.useContext(FormScrollContext);
  return (
    <View ref={boxRef} collapsable={false} style={[styles.field, containerStyle]}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        ref={ref}
        placeholderTextColor={Colors.placeholder}
        accessibilityLabel={label}
        style={[styles.fieldInput, !!error && styles.fieldInputError, inputStyle]}
        onFocus={(e) => {
          formScroll?.focus(boxRef.current);
          onFocus?.(e);
        }}
        {...props}
      />
      {error ? (
        <Text style={styles.fieldError} accessibilityRole="alert">
          {error}
        </Text>
      ) : (
        !!hint && <Text style={styles.fieldHint}>{hint}</Text>
      )}
    </View>
  );
});

/* ------------------------------------------------------------------ */
/* Cartão branco                                                        */
/* ------------------------------------------------------------------ */

export function Card({
  children,
  style,
  onPress,
  radius = BorderRadius.card,
  accessibilityLabel,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  radius?: number;
  accessibilityLabel?: string;
}) {
  const s = [styles.card, { borderRadius: radius }, style];
  if (onPress) {
    return (
      <TouchableOpacity
        style={s}
        onPress={onPress}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
      >
        {children}
      </TouchableOpacity>
    );
  }
  return <View style={s}>{children}</View>;
}

/* ------------------------------------------------------------------ */
/* Pílulas escuras do óleo (C07, Veículo)                               */
/* ------------------------------------------------------------------ */

export function InkPillRow({ labels }: { labels: (string | null | undefined)[] }) {
  const visible = labels.filter((l): l is string => !!l && !!l.trim());
  if (!visible.length) return null;
  return (
    <View style={styles.pillRow}>
      {visible.map((label, i) => (
        <View key={`${label}-${i}`} style={styles.inkPill}>
          <Text style={styles.inkPillText}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Barra de etapas do cadastro (C02/C03/C05)                            */
/* ------------------------------------------------------------------ */

export function StepHeader({
  step,
  total,
  onBack,
}: {
  step: number;
  total: number;
  onBack: () => void;
}) {
  return (
    <View style={styles.stepHeader}>
      <BackButton onPress={onBack} />
      <View style={{ flex: 1, gap: 6 }}>
        <Text style={styles.stepText}>
          Etapa {step} de {total}
        </Text>
        <View style={styles.stepTrack}>
          <View
            style={[
              styles.stepFill,
              { width: `${Math.round((step / total) * 100)}%` },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Caixa de seleção (C02, termos)                                       */
/* ------------------------------------------------------------------ */

export function Checkbox({
  checked,
  onToggle,
  children,
  disabled,
}: {
  checked: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <View style={styles.checkboxRow}>
      <TouchableOpacity
        onPress={onToggle}
        disabled={disabled}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        hitSlop={10}
        style={[styles.checkbox, checked && styles.checkboxOn]}
      >
        {checked && <Icon d={ICONS.check} size={16} color={Colors.onPrimary} strokeWidth={3} />}
      </TouchableOpacity>
      <View style={{ flex: 1 }}>{children}</View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Placa Mercosul (componente "Placa")                                  */
/* ------------------------------------------------------------------ */

export function Placa({
  placa,
  pequena,
  vazia,
}: {
  placa: string;
  pequena?: boolean;
  vazia?: boolean;
}) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Placa ${placa}`}
      style={[styles.placa, { width: pequena ? 150 : 300 }]}
    >
      <View style={styles.placaTopo}>
        <Text
          style={[
            styles.placaTopoText,
            { fontSize: pequena ? 8 : 11, letterSpacing: ls(0.4, pequena ? 8 : 11) },
          ]}
        >
          BRASIL
        </Text>
      </View>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[
          styles.placaText,
          {
            fontSize: pequena ? 22 : 42,
            letterSpacing: ls(0.14, pequena ? 22 : 42),
            paddingTop: pequena ? 2 : 6,
            paddingBottom: pequena ? 4 : 10,
            paddingHorizontal: pequena ? 8 : 14,
            color: vazia ? Colors.statusNone : Colors.ink,
          },
        ]}
      >
        {placa}
      </Text>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Situação da próxima troca (componente "StatusTroca")                 */
/* ------------------------------------------------------------------ */

export type TrocaStatus = {
  rotulo: string;
  cor: string;
  corTexto: string;
  icone: string;
};

/**
 * Regra do manual: 15 dias ou mais = EM DIA (verde); 3 a 14 = ATENÇÃO
 * (laranja); 0 a 2 = TROQUE JÁ e atrasada = VENCIDA (vermelho);
 * sem troca prevista = SEM REGISTRO (cinza).
 */
export function getTrocaStatus(
  dias: number | null,
  opts?: { pendente?: boolean },
): TrocaStatus {
  if (opts?.pendente) {
    return { rotulo: "PENDENTE", cor: Colors.statusPending, corTexto: Colors.onPrimary, icone: ICONS.alert };
  }
  if (dias === null) {
    return { rotulo: "SEM REGISTRO", cor: Colors.statusNone, corTexto: Colors.ink, icone: ICONS.alert };
  }
  if (dias >= 15) return { rotulo: "EM DIA", cor: Colors.statusOk, corTexto: Colors.ink, icone: ICONS.check };
  if (dias >= 3) return { rotulo: "ATENÇÃO", cor: Colors.statusAttention, corTexto: Colors.ink, icone: ICONS.alert };
  return {
    rotulo: dias < 0 ? "VENCIDA" : "TROQUE JÁ",
    cor: Colors.statusUrgent,
    corTexto: Colors.onPrimary,
    icone: ICONS.alert,
  };
}

/** Pílula pequena de situação (Histórico, Perfil). */
export function StatusPill({ status }: { status: TrocaStatus }) {
  return (
    <View style={[styles.statusPill, { backgroundColor: status.cor }]}>
      <Text style={[styles.statusPillText, { color: status.corTexto }]}>{status.rotulo}</Text>
    </View>
  );
}

const RING_C = 2 * Math.PI * 110;

export function StatusTroca({
  dias,
  data,
  km,
  pendente,
  intervalo = 180,
  compacto,
}: {
  /** null = sem troca prevista (SEM REGISTRO). */
  dias: number | null;
  data?: string;
  km?: string;
  pendente?: boolean;
  intervalo?: number;
  compacto?: boolean;
}) {
  const status = getTrocaStatus(dias, { pendente });
  const sem = dias === null || !!pendente;
  let topo: string;
  let numero: string;
  let unidade: string;
  let frac: number;

  if (pendente) {
    topo = "AGUARDANDO"; numero = "—"; unidade = "APROVAÇÃO"; frac = 0;
  } else if (dias === null) {
    topo = "NENHUMA"; numero = "—"; unidade = "TROCA AINDA"; frac = 0;
  } else if (dias < 0) {
    topo = "VENCIDA HÁ"; numero = String(Math.abs(dias));
    unidade = Math.abs(dias) === 1 ? "DIA" : "DIAS"; frac = 1;
  } else if (dias === 0) {
    topo = "A TROCA É"; numero = "HOJE"; unidade = ""; frac = 0.02;
  } else {
    topo = "FALTAM"; numero = String(dias); unidade = dias === 1 ? "DIA" : "DIAS";
    frac = Math.max(0.02, Math.min(1, dias / intervalo));
  }

  const tamanho = compacto ? 210 : 260;
  const k = tamanho / 260;
  const fsTopo = Math.round(13 * k);
  const fsNumero = Math.round((numero === "HOJE" ? 60 : 76) * k);
  const fsUnidade = Math.round(20 * k);
  const legenda =
    !sem && data
      ? dias! < 0
        ? `Era até ${data}${km ? ` ou ${km}` : ""}`
        : `Até ${data}${km ? ` ou ${km}, o que chegar antes` : ""}`
      : "";

  return (
    <View
      style={styles.ringBox}
      accessible
      accessibilityLabel={
        sem
          ? pendente
            ? "Veículo aguardando aprovação"
            : "Sem troca registrada"
          : `${status.rotulo}: ${topo.toLowerCase()} ${numero} ${unidade.toLowerCase()}`
      }
    >
      <View style={{ width: tamanho, height: tamanho }}>
        <Svg width={tamanho} height={tamanho} viewBox="0 0 260 260">
          <Circle cx={130} cy={130} r={110} fill="#FFFFFF" stroke={Colors.brandLight} strokeWidth={20} />
          {frac > 0 && (
            <Circle
              cx={130}
              cy={130}
              r={110}
              fill="none"
              stroke={status.cor}
              strokeWidth={20}
              strokeLinecap="round"
              strokeDasharray={`${(frac * RING_C).toFixed(1)} ${RING_C.toFixed(1)}`}
              transform="rotate(-90 130 130)"
            />
          )}
        </Svg>
        <View style={styles.ringCenter}>
          <Text style={[styles.ringTopo, { fontSize: fsTopo, letterSpacing: ls(0.22, fsTopo) }]}>
            {topo}
          </Text>
          <Text
            style={[
              styles.ringNumero,
              { fontSize: fsNumero, lineHeight: Math.round(fsNumero * 1.05), letterSpacing: ls(0.02, fsNumero) },
            ]}
          >
            {numero}
          </Text>
          {!!unidade && (
            <Text style={[styles.ringUnidade, { fontSize: fsUnidade, letterSpacing: ls(0.18, fsUnidade) }]}>
              {unidade}
            </Text>
          )}
        </View>
      </View>
      <View style={[styles.ringPill, { backgroundColor: status.cor }]}>
        <Icon d={status.icone} size={16} color={status.corTexto} strokeWidth={3} />
        <Text style={[styles.ringPillText, { color: status.corTexto }]}>{status.rotulo}</Text>
      </View>
      {!!legenda && !compacto && <Text style={styles.ringLegenda}>{legenda}</Text>}
    </View>
  );
}

/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* Estados de dados (erro da API / puxar para atualizar)                */
/* ------------------------------------------------------------------ */

/** Cartão de erro com "Tentar novamente", para quando a API falha. */
export function ErrorState({
  title = "Não foi possível carregar",
  message,
  onRetry,
  retrying,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
}) {
  return (
    <Card radius={20} style={styles.errorCard}>
      <Text style={styles.errorTitle}>{title}</Text>
      <Text style={styles.errorText}>{message}</Text>
      {onRetry && (
        <Button
          title="Tentar novamente"
          variant="outline"
          height={48}
          onPress={onRetry}
          loading={retrying}
          style={{ alignSelf: "stretch", marginTop: 4 }}
        />
      )}
    </Card>
  );
}

/**
 * RefreshControl nas cores do app, para "puxar para atualizar". É uma função
 * (não um componente) porque o ScrollView do Android clona o elemento
 * recebido em `refreshControl` e precisa que ele seja o RefreshControl real.
 */
export const pullToRefresh = (refreshing: boolean, onRefresh: () => void) => (
  <RefreshControl
    refreshing={refreshing}
    onRefresh={onRefresh}
    colors={[Colors.primary]}
    tintColor={Colors.primary}
  />
);

const styles = StyleSheet.create({
  errorCard: {
    padding: 20,
    gap: 8,
    alignItems: "center",
  },
  errorTitle: {
    fontFamily: Fonts.bold,
    fontSize: 17,
    color: Colors.ink,
    textAlign: "center",
  },
  errorText: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  topBar: {
    zIndex: 1,
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: "transparent",
  },
  topBarDivider: {
    borderBottomColor: Colors.border,
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  eyebrow: {
    fontFamily: Fonts.subtitle,
    fontSize: 12,
    letterSpacing: ls(0.3, 12),
  },
  sectionLabel: {
    fontFamily: Fonts.subtitle,
    fontSize: 12,
    letterSpacing: ls(0.3, 12),
    color: Colors.textSecondary,
  },
  screenTitle: {
    fontFamily: Fonts.title,
    color: Colors.ink,
    textTransform: "uppercase",
  },

  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 16,
  },
  buttonOutline: {
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  buttonText: {
    fontFamily: Fonts.subtitle,
    fontSize: 17,
    letterSpacing: ls(0.04, 17),
  },

  field: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.ink,
  },
  fieldInput: {
    height: 54,
    borderWidth: 1.5,
    borderColor: Colors.inputBorder,
    borderRadius: BorderRadius.input,
    paddingHorizontal: 16,
    fontFamily: Fonts.regular,
    fontSize: 17,
    color: Colors.ink,
    backgroundColor: Colors.surface,
  },
  fieldHint: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  fieldInputError: {
    borderColor: Colors.statusUrgent,
  },
  fieldError: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    lineHeight: 18,
    color: Colors.statusUrgent,
  },

  card: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  inkPill: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.ink,
  },
  inkPillText: {
    fontFamily: Fonts.subtitle,
    fontSize: 13,
    letterSpacing: ls(0.04, 13),
    color: Colors.onInk,
  },

  stepHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stepText: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  stepTrack: {
    height: 6,
    borderRadius: 6,
    backgroundColor: Colors.track,
    overflow: "hidden",
  },
  stepFill: {
    height: 6,
    borderRadius: 6,
    backgroundColor: Colors.primary,
  },

  checkboxRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingVertical: 6,
  },
  checkbox: {
    width: 24,
    height: 24,
    marginTop: 1,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: Colors.inputBorder,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxOn: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },

  placa: {
    borderWidth: 3,
    borderColor: Colors.ink,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: Colors.surface,
  },
  placaTopo: {
    backgroundColor: Colors.primary,
    borderBottomWidth: 3,
    borderBottomColor: Colors.ink,
    paddingTop: 3,
    paddingBottom: 2,
    alignItems: "center",
  },
  placaTopoText: {
    fontFamily: Fonts.subtitle,
    color: Colors.onPrimary,
  },
  placaText: {
    fontFamily: Fonts.title,
    textAlign: "center",
  },

  statusPill: {
    alignSelf: "flex-start",
    paddingVertical: 3,
    paddingHorizontal: 9,
    borderRadius: BorderRadius.full,
  },
  statusPillText: {
    fontFamily: Fonts.title,
    fontSize: 11,
    letterSpacing: ls(0.12, 11),
  },

  ringBox: {
    alignItems: "center",
    gap: 12,
  },
  ringCenter: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  ringTopo: {
    fontFamily: Fonts.subtitle,
    color: Colors.textSecondary,
  },
  ringNumero: {
    fontFamily: Fonts.title,
    color: Colors.ink,
  },
  ringUnidade: {
    fontFamily: Fonts.title,
    color: Colors.ink,
  },
  ringPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: BorderRadius.full,
  },
  ringPillText: {
    fontFamily: Fonts.title,
    fontSize: 14,
    letterSpacing: ls(0.14, 14),
  },
  ringLegenda: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
  },
});
