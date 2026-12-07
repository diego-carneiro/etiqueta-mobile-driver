import React from "react";
import {
  ActivityIndicator,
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
import { ArrowLeft, ArrowRight, ChevronLeft, Menu } from "lucide-react-native";
import {
  BorderRadius,
  Colors,
  FontSizes,
  FontWeights,
  Spacing,
} from "@/src/constants/Styles";

/** Caixa com contorno fino (placa, modelo, linhas de lista). */
export function OutlinedBox({
  children,
  style,
  textStyle,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}) {
  return (
    <View style={[styles.outlinedBox, style]}>
      {typeof children === "string" || typeof children === "number" ? (
        <Text style={[styles.outlinedBoxText, textStyle]} numberOfLines={1}>
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}

/** Pílula escura com a especificação do óleo (marca, viscosidade...). */
export function DarkBadge({
  label,
  large,
}: {
  label: string;
  large?: boolean;
}) {
  return (
    <View style={[styles.badge, large && styles.badgeLarge]}>
      <Text style={[styles.badgeText, large && styles.badgeTextLarge]}>
        {label}
      </Text>
    </View>
  );
}

export function BadgeRow({
  labels,
  large,
  style,
}: {
  labels: (string | null | undefined)[];
  large?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const visible = labels.filter((l): l is string => !!l && !!l.trim());
  if (visible.length === 0) {
    return null;
  }
  return (
    <View style={[styles.badgeRow, style]}>
      {visible.map((label, index) => (
        <DarkBadge key={`${label}-${index}`} label={label} large={large} />
      ))}
    </View>
  );
}

type ButtonVariant = "green" | "dark" | "blue" | "outline";

/** Botão retangular de largura total (Salvar, Avançar, Histórico...). */
export function Button({
  title,
  onPress,
  variant = "dark",
  loading,
  disabled,
  style,
}: {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const isOutline = variant === "outline";
  return (
    <TouchableOpacity
      style={[
        styles.button,
        variant === "green" && { backgroundColor: Colors.success },
        variant === "dark" && { backgroundColor: Colors.ink },
        variant === "blue" && { backgroundColor: Colors.accentBlue },
        isOutline && styles.buttonOutline,
        (disabled || loading) && styles.buttonDisabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={isOutline ? Colors.ink : "#FFFFFF"} />
      ) : (
        <Text style={[styles.buttonText, isOutline && styles.buttonTextOutline]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

/** Campo de texto com contorno, no padrão das telas de cadastro. */
export const Field = React.forwardRef<TextInput, TextInputProps>(
  function Field({ style, ...props }, ref) {
    return (
      <TextInput
        ref={ref}
        placeholderTextColor={Colors.textSecondary}
        style={[styles.field, style]}
        {...props}
      />
    );
  },
);

/** Cabeçalho "‹  Título  ≡" (tela de Perfil). */
export function ScreenHeader({
  title,
  onBack,
  onMenu,
}: {
  title: string;
  onBack?: () => void;
  onMenu?: () => void;
}) {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.headerSide}
        onPress={onBack}
        disabled={!onBack}
        hitSlop={12}
        accessibilityLabel="Voltar"
      >
        {onBack && <ChevronLeft color={Colors.ink} size={28} strokeWidth={2.5} />}
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{title}</Text>
      <TouchableOpacity
        style={[styles.headerSide, { alignItems: "flex-end" }]}
        onPress={onMenu}
        disabled={!onMenu}
        hitSlop={12}
        accessibilityLabel="Menu"
      >
        {onMenu && <Menu color={Colors.ink} size={28} strokeWidth={2.5} />}
      </TouchableOpacity>
    </View>
  );
}

/** Rodapé "⇦ Voltar        Avançar →" das etapas de cadastro. */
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
        <ArrowLeft color={Colors.ink} size={20} strokeWidth={1.5} />
        <Text style={styles.stepNavText}>Voltar</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.stepNavButton}
        onPress={onNext}
        disabled={loading}
        hitSlop={12}
      >
        {loading ? (
          <ActivityIndicator color={Colors.ink} />
        ) : (
          <>
            <Text style={styles.stepNavText}>{nextLabel}</Text>
            <ArrowRight color={Colors.ink} size={22} strokeWidth={2.5} />
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

/** Barra de progresso fina com marcador (topo das telas de cadastro). */
export function StepProgress({ step, total }: { step: number; total: number }) {
  const percent = (step / (total + 1)) * 100;
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${percent}%` }]} />
      <View style={[styles.progressThumb, { left: `${percent}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  outlinedBox: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.cardBg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    justifyContent: "center",
  },
  outlinedBoxText: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
  },

  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  badge: {
    backgroundColor: Colors.badgeDark,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    minWidth: 56,
    alignItems: "center",
  },
  badgeLarge: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.medium,
  },
  badgeTextLarge: {
    fontSize: 28,
  },

  button: {
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 54,
  },
  buttonOutline: {
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
  },
  buttonTextOutline: {
    color: Colors.ink,
  },

  field: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.cardBg,
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  headerSide: {
    width: 44,
    height: 44,
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
  },

  stepNav: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  stepNavButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    minHeight: 44,
  },
  stepNavText: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
  },

  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.track,
    marginHorizontal: Spacing.lg,
    justifyContent: "center",
  },
  progressFill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 2,
    backgroundColor: Colors.textLight,
  },
  progressThumb: {
    position: "absolute",
    width: 16,
    height: 16,
    borderRadius: 8,
    marginLeft: -8,
    backgroundColor: Colors.track,
  },
});
