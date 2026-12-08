import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import {
  BorderRadius,
  Colors,
  Fonts,
  FontSizes,
  LogoSizes,
  Spacing,
} from "@/src/constants/Styles";
import { Logo, Title } from "@/components/ui";
import { useCurrentCustomer } from "@/src/api/hooks/useCustomer";
import {
  findLabelItem,
  formatDate,
  getLatestLabel,
  getMainVehicle,
} from "@/src/utils/vehicleMaintenance";

const MAINTENANCE_SLOTS = [
  { matcher: "óleo motor", label: "Óleo do motor" },
  { matcher: "filtro de óleo", label: "Filtro de óleo" },
  { matcher: "filtro de ar", label: "Filtro de ar" },
  { matcher: "filtro de combustível", label: "Filtro de combustível" },
  { matcher: "filtro de cabine", label: "Filtro de cabine" },
  { matcher: "óleo de câmbio", label: "Óleo do câmbio" },
  { matcher: "arrefecimento", label: "Arrefecimento" },
  { matcher: "óleo de freio", label: "Óleo de freio" },
];

export default function LabelScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { labelId, from } = useLocalSearchParams<{
    labelId?: string;
    from?: string;
  }>();
  const { data: customer, isLoading } = useCurrentCustomer();

  const vehicles = customer?.vehicles ?? [];
  const vehicle = labelId
    ? vehicles.find((v) => v.labels?.some((l) => l.id === labelId))
    : getMainVehicle(customer);
  const latest = getLatestLabel(vehicle);
  const label = labelId
    ? vehicle?.labels?.find((l) => l.id === labelId)
    : latest;
  const isCurrent = !!label && label.id === latest?.id;

  const goBack = () => {
    if (from === "home") router.navigate("/(tabs)/home");
    else if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/history");
  };

  if (isLoading || !label || !vehicle) {
    return (
      <View style={styles.centered}>
        {isLoading ? (
          <ActivityIndicator color={Colors.primary} size="large" />
        ) : (
          <Text style={styles.emptyText}>Etiqueta não encontrada.</Text>
        )}
      </View>
    );
  }

  const motorOil = findLabelItem(label, "óleo motor");
  const rows = [
    {
      key: "Veículo",
      value: [vehicle.model, vehicle.licensePlate].filter(Boolean).join(" · "),
    },
    {
      key: "Óleo",
      value: motorOil
        ? [motorOil.brand, motorOil.viscosity, motorOil.composition]
            .filter(Boolean)
            .join(" ")
        : "",
    },
    { key: "Tipo", value: motorOil?.packageType ?? "" },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.md }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={goBack} hitSlop={12} accessibilityLabel="Voltar">
          <ChevronLeft color={Colors.ink} size={26} strokeWidth={2.5} />
        </TouchableOpacity>
        <Title style={styles.title}>
          {isCurrent ? "Etiqueta atual" : `Etiqueta de ${formatDate(label.createdAt)}`}
        </Title>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.labelCard}>
          <Logo
            variant="horizontalLight"
            width={LogoSizes.horizontal}
            style={styles.labelLogo}
          />
          {rows.map((row) => (
            <View key={row.key} style={styles.labelRow}>
              <Text style={styles.labelKey}>{row.key}</Text>
              <Text style={styles.labelValue} numberOfLines={1}>
                {row.value || "—"}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.items}>
          {MAINTENANCE_SLOTS.map((slot, index) => {
            const changed = !!findLabelItem(label, slot.matcher);
            return (
              <View
                key={slot.matcher}
                style={[
                  styles.itemRow,
                  index < MAINTENANCE_SLOTS.length - 1 && styles.itemDivider,
                ]}
              >
                <Text style={styles.itemLabel}>{slot.label}</Text>
                <Text style={changed ? styles.itemChanged : styles.itemNone}>
                  {changed ? "Trocado" : "—"}
                </Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centered: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontFamily: Fonts.regular,
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
  },
  title: {
    flex: 1,
    fontSize: FontSizes.xl + 2,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
  },

  labelCard: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  labelLogo: {
    marginBottom: Spacing.md,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: Spacing.md,
    paddingVertical: Spacing.sm + 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(255,255,255,0.35)",
  },
  labelKey: {
    fontFamily: Fonts.regular,
    fontSize: FontSizes.md,
    color: "rgba(255,255,255,0.85)",
  },
  labelValue: {
    flexShrink: 1,
    fontFamily: Fonts.subtitle,
    fontSize: FontSizes.md,
    color: Colors.onPrimary,
    textAlign: "right",
  },

  items: {
    marginTop: Spacing.md,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.md - 2,
  },
  itemDivider: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  itemLabel: {
    fontFamily: Fonts.regular,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
  },
  itemChanged: {
    fontFamily: Fonts.bold,
    fontSize: FontSizes.sm,
    color: Colors.primary,
  },
  itemNone: {
    fontFamily: Fonts.regular,
    fontSize: FontSizes.md,
    color: Colors.textMuted,
  },
});
