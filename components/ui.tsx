import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import { ArrowLeft, ArrowRight, Check } from "lucide-react-native";
import {
  ATTENTION_DAYS,
  BorderRadius,
  Colors,
  Fonts,
  FontSizes,
  LogoSizes,
  Spacing,
} from "@/src/constants/Styles";

/* ------------------------------------------------------------------ */
/* Logos (kit de logos · prancha 3)                                    */
/* ------------------------------------------------------------------ */

const LOGOS = {
  isotipo: { src: require("@/assets/images/brand/ed-isotipo-azul.png"), ratio: 384 / 238 },
  vertical: { src: require("@/assets/images/brand/ed-logo-vertical-azul.png"), ratio: 480 / 257 },
  verticalLight: { src: require("@/assets/images/brand/ed-logo-vertical-claro.png"), ratio: 480 / 257 },
  horizontalLight: { src: require("@/assets/images/brand/ed-logo-horizontal-claro.png"), ratio: 660 / 128 },
  wordmark: { src: require("@/assets/images/brand/ed-wordmark-azul.png"), ratio: 480 / 118 },
};

export function Logo({
  variant,
  width,
  style,
}: {
  variant: keyof typeof LOGOS;
  width?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const logo = LOGOS[variant];
  const w =
    width ??
    (variant === "isotipo"
      ? LogoSizes.isotipoHeader
      : variant === "horizontalLight"
        ? LogoSizes.horizontal
        : variant === "wordmark"
          ? LogoSizes.wordmark
          : LogoSizes.vertical);
  return (
    <View style={style}>
      <Image
        source={logo.src}
        style={{ width: w, height: w / logo.ratio }}
        resizeMode="contain"
        accessibilityLabel="Etiqueta Digital"
      />
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Tipografia                                                          */
/* ------------------------------------------------------------------ */

export function Title({
  children,
  style,
  center,
}: {
  children: React.ReactNode;
  style?: StyleProp<any>;
  center?: boolean;
}) {
  return (
    <Text style={[styles.title, center && { textAlign: "center" }, style]}>
      {children}
    </Text>
  );
}

/* ------------------------------------------------------------------ */
/* Botões                                                              */
/* ------------------------------------------------------------------ */

type ButtonVariant = "primary" | "dark" | "light" | "outlinePrimary";

export function Button({
  title,
  onPress,
  variant = "primary",
  loading,
  disabled,
  style,
  icon,
}: {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  icon?: React.ReactNode;
}) {
  const textColor =
    variant === "primary" || variant === "dark"
      ? Colors.onPrimary
      : variant === "outlinePrimary"
        ? Colors.primary
        : Colors.ink;

  return (
    <TouchableOpacity
      style={[
        styles.button,
        variant === "primary" && styles.buttonPrimary,
        variant === "dark" && styles.buttonDark,
        variant === "light" && styles.buttonLight,
        variant === "outlinePrimary" && styles.buttonOutlinePrimary,
        (disabled || loading) && styles.buttonDisabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <View style={styles.buttonContent}>
          {icon}
          <Text style={[styles.buttonText, { color: textColor }]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

/** Link de texto (ex.: "Pular", "Esqueceu a senha?"). */
export function TextLink({
  title,
  onPress,
  color = Colors.primary,
  style,
  disabled,
}: {
  title: string;
  onPress?: () => void;
  color?: string;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}) {
  return (
    <TouchableOpacity onPress={onPress} hitSlop={12} style={style} disabled={disabled}>
      <Text style={[styles.textLink, { color }]}>{title}</Text>
    </TouchableOpacity>
  );
}

/* ------------------------------------------------------------------ */
/* Campos                                                              */
/* ------------------------------------------------------------------ */

export const Field = React.forwardRef<TextInput, TextInputProps>(
  function Field({ style, onFocus, onBlur, ...props }, ref) {
    const [focused, setFocused] = useState(false);
    return (
      <TextInput
        ref={ref}
        placeholderTextColor={Colors.placeholder}
        style={[styles.field, focused && styles.fieldFocused, style]}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        {...props}
      />
    );
  },
);

export function Checkbox({
  checked,
  onToggle,
  label,
  disabled,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      style={styles.checkboxRow}
      onPress={onToggle}
      disabled={disabled}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      hitSlop={8}
    >
      <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
        {checked && <Check color={Colors.onPrimary} size={14} strokeWidth={3} />}
      </View>
      <Text style={styles.checkboxLabel}>{label}</Text>
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/* Chips e pílulas                                                     */
/* ------------------------------------------------------------------ */

/** Chip azul-claro (placa, modelo). */
export function Chip({ label }: { label: string }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.chipText}>{label}</Text>
    </View>
  );
}

/** Pílula preta com a especificação do óleo (Mobil, 5W30, Sintético). */
export function Pill({ label }: { label: string }) {
  return (
    <View style={styles.pill}>
      <Text style={styles.pillText}>{label}</Text>
    </View>
  );
}

export function PillRow({
  labels,
  style,
}: {
  labels: (string | null | undefined)[];
  style?: StyleProp<ViewStyle>;
}) {
  const visible = labels.filter((l): l is string => !!l && !!l.trim());
  if (visible.length === 0) return null;
  return (
    <View style={[styles.pillRow, style]}>
      {visible.map((label, i) => (
        <Pill key={`${label}-${i}`} label={label} />
      ))}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Card                                                                */
/* ------------------------------------------------------------------ */

export function Card({
  children,
  style,
  onPress,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  if (onPress) {
    return (
      <TouchableOpacity style={[styles.card, style]} onPress={onPress} activeOpacity={0.7}>
        {children}
      </TouchableOpacity>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

/* ------------------------------------------------------------------ */
/* Anel de status do painel (prancha 3)                                */
/* ------------------------------------------------------------------ */

export type RingStatus = "pending" | "attention" | "expired" | "ok" | "none";

export function getRingStatus(
  days: number | null,
  vehiclePending: boolean,
): RingStatus {
  if (vehiclePending) return "pending";
  if (days === null) return "none";
  if (days < 0) return "expired";
  if (days <= ATTENTION_DAYS) return "attention";
  return "ok";
}

const RING_COLORS: Record<RingStatus, { ring: string; text: string }> = {
  pending: { ring: Colors.statusPending, text: Colors.statusPending },
  attention: { ring: Colors.statusAttention, text: Colors.statusAttention },
  expired: { ring: Colors.statusExpired, text: Colors.statusExpired },
  ok: { ring: Colors.statusOk, text: Colors.statusOkText },
  none: { ring: Colors.statusNone, text: Colors.statusNone },
};

export function StatusRing({
  status,
  days,
  size = 220,
}: {
  status: RingStatus;
  days: number | null;
  size?: number;
}) {
  const { ring, text } = RING_COLORS[status];
  const abs = days === null ? 0 : Math.abs(days);
  const unit = abs === 1 ? "DIA" : "DIAS";

  let tag = "AVISO";
  let value = `${abs} ${unit}`;
  let caption = "para a próxima\nmanutenção";

  switch (status) {
    case "pending":
      tag = "STATUS";
      value = "PENDENTE";
      caption = "veículo aguardando\naprovação";
      break;
    case "expired":
      value = "VENCIDO";
      caption = abs === 1 ? "prazo da troca\npassou há 1 dia" : `prazo da troca\npassou há ${abs} dias`;
      break;
    case "attention":
      if (abs === 0) {
        value = "HOJE";
        caption = "dia da próxima\nmanutenção";
      }
      break;
    case "ok":
      tag = "EM DIA";
      break;
    case "none":
      tag = "STATUS";
      value = "—";
      caption = "nenhuma troca\nregistrada";
      break;
  }

  const inner = size - 14;
  // Tamanho do número/palavra central conforme o comprimento, para caber no anel.
  const valueSize = value.length <= 6 ? 38 : value.length <= 8 ? 30 : 26;
  return (
    <View
      style={[
        styles.ringOuter,
        { width: size, height: size, borderRadius: size / 2, borderColor: ring },
      ]}
    >
      <View
        style={[
          styles.ringInner,
          { width: inner, height: inner, borderRadius: inner / 2, borderColor: ring },
        ]}
      >
        <Text style={styles.ringTag}>{tag}</Text>
        <Text
          style={[styles.ringValue, { color: text, fontSize: valueSize }]}
          numberOfLines={1}
        >
          {value}
        </Text>
        <Text style={styles.ringCaption}>{caption}</Text>
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Cadastro: progresso segmentado e rodapé                              */
/* ------------------------------------------------------------------ */

export function StepProgress({ step, total }: { step: number; total: number }) {
  return (
    <View style={styles.progressRow}>
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          style={[
            styles.progressSegment,
            { backgroundColor: i < step ? Colors.primary : Colors.track },
          ]}
        />
      ))}
    </View>
  );
}

export function StepNav({
  onBack,
  onNext,
  nextLabel,
  loading,
}: {
  onBack: () => void;
  onNext: () => void;
  nextLabel: string;
  loading?: boolean;
}) {
  return (
    <View style={styles.stepNav}>
      <TouchableOpacity
        style={styles.stepNavButton}
        onPress={onBack}
        disabled={loading}
        hitSlop={12}
      >
        <ArrowLeft color={Colors.ink} size={18} strokeWidth={2.5} />
        <Text style={[styles.stepNavText, { color: Colors.ink }]}>Voltar</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.stepNavButton}
        onPress={onNext}
        disabled={loading}
        hitSlop={12}
      >
        {loading ? (
          <ActivityIndicator color={Colors.primary} />
        ) : (
          <>
            <Text style={[styles.stepNavText, { color: Colors.primary }]}>
              {nextLabel}
            </Text>
            <ArrowRight color={Colors.primary} size={18} strokeWidth={2.5} />
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

/* ------------------------------------------------------------------ */

const styles = StyleSheet.create({
  title: {
    fontFamily: Fonts.title,
    fontSize: FontSizes.xxl,
    color: Colors.textPrimary,
  },

  button: {
    minHeight: 52,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonPrimary: { backgroundColor: Colors.primary },
  buttonDark: { backgroundColor: Colors.ink },
  buttonLight: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  buttonOutlinePrimary: {
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  buttonDisabled: { opacity: 0.55 },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  buttonText: {
    fontFamily: Fonts.bold,
    fontSize: FontSizes.md,
  },
  textLink: {
    fontFamily: Fonts.bold,
    fontSize: FontSizes.md,
  },

  field: {
    minHeight: 52,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    fontFamily: Fonts.regular,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
  },
  fieldFocused: {
    borderColor: Colors.primary,
  },

  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm + 2,
    alignSelf: "flex-start",
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkboxLabel: {
    fontFamily: Fonts.medium,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
  },

  chip: {
    backgroundColor: Colors.brandLight,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md - 4,
    paddingVertical: 6,
  },
  chipText: {
    fontFamily: Fonts.subtitle,
    fontSize: FontSizes.md,
    color: Colors.primary,
  },
  pill: {
    backgroundColor: Colors.ink,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md - 4,
    paddingVertical: 6,
  },
  pillText: {
    fontFamily: Fonts.subtitle,
    fontSize: FontSizes.md,
    color: Colors.onPrimary,
  },
  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: Spacing.sm,
  },

  card: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
  },

  ringOuter: {
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  ringInner: {
    borderWidth: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.sm,
  },
  ringTag: {
    fontFamily: Fonts.semibold,
    fontSize: FontSizes.xs,
    letterSpacing: 2,
    color: Colors.textSecondary,
  },
  ringValue: {
    fontFamily: Fonts.title,
    fontSize: FontSizes.huge,
    marginVertical: 2,
  },
  ringCaption: {
    fontFamily: Fonts.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 17,
  },

  progressRow: {
    flexDirection: "row",
    gap: 6,
  },
  progressSegment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },

  stepNav: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  stepNavButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 44,
  },
  stepNavText: {
    fontFamily: Fonts.bold,
    fontSize: FontSizes.lg,
  },
});
