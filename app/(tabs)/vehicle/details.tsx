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
  Colors,
  Spacing,
  FontSizes,
  FontWeights,
} from "@/src/constants/Styles";
import { OutlinedBox, BadgeRow } from "@/components/ui";
import { useCurrentCustomer } from "@/src/api/hooks/useCustomer";
import {
  getLatestLabel,
  findLabelItem,
  formatDate,
} from "@/src/utils/vehicleMaintenance";

const MAINTENANCE_SLOTS = [
  { id: 1, matcher: "óleo motor", label: "Óleo Motor" },
  { id: 2, matcher: "filtro de óleo", label: "Filtro óleo motor" },
  { id: 3, matcher: "filtro de ar", label: "Filtro de ar" },
  { id: 4, matcher: "filtro de combustível", label: "Filtro combustível" },
  { id: 5, matcher: "filtro de cabine", label: "Filtro cabine" },
  { id: 6, matcher: "óleo de câmbio", label: "Óleo câmbio" },
  { id: 7, matcher: "arrefecimento", label: "Arrefecimento" },
  { id: 8, matcher: "óleo de freio", label: "Óleo de freio" },
];

export default function DetailsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { vehicleId } = useLocalSearchParams<{ vehicleId: string }>();
  const { data: customer, isLoading } = useCurrentCustomer();

  const vehicle = customer?.vehicles?.find((v) => v.id === vehicleId);
  const latestLabel = getLatestLabel(vehicle);
  const motorOilItem = findLabelItem(latestLabel, "óleo motor");

  if (isLoading || !vehicle) {
    return (
      <View style={styles.centered}>
        {isLoading ? (
          <ActivityIndicator color={Colors.primary} size="large" />
        ) : (
          <Text style={styles.emptyText}>Veículo não encontrado.</Text>
        )}
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.md }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleRow}>
          <TouchableOpacity
            onPress={() => router.back()}
            hitSlop={12}
            accessibilityLabel="Voltar"
          >
            <ChevronLeft color={Colors.ink} size={26} strokeWidth={2.5} />
          </TouchableOpacity>
          <Text style={styles.title}>Veículo</Text>
        </View>

        <View style={styles.vehicleRow}>
          <OutlinedBox style={styles.modelBox}>{vehicle.model ?? "-"}</OutlinedBox>
          <OutlinedBox style={styles.plateBox}>
            {vehicle.licensePlate ?? "-"}
          </OutlinedBox>
        </View>

        {motorOilItem && (
          <BadgeRow
            style={styles.badges}
            labels={[
              motorOilItem.brand,
              motorOilItem.viscosity,
              motorOilItem.composition,
              motorOilItem.packageType,
            ]}
          />
        )}

        <View style={styles.list}>
          {MAINTENANCE_SLOTS.map((slot) => {
            const item = findLabelItem(latestLabel, slot.matcher);
            const detail = item
              ? [item.brand, item.viscosity, item.specification]
                  .filter(Boolean)
                  .join(" ") || formatDate(item.lastChangeDate)
              : "";

            return (
              <OutlinedBox key={slot.id} style={styles.listItem}>
                <View style={styles.listItemContent}>
                  <Text style={styles.listItemLabel}>{slot.label}</Text>
                  {!!detail && (
                    <Text style={styles.listItemValue} numberOfLines={1}>
                      {detail}
                    </Text>
                  )}
                </View>
              </OutlinedBox>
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
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: FontSizes.xxl,
    fontWeight: FontWeights.regular,
    color: Colors.textPrimary,
  },
  vehicleRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginLeft: Spacing.md,
  },
  modelBox: {
    minWidth: 130,
    maxWidth: "55%",
  },
  plateBox: {
    minWidth: 100,
  },
  badges: {
    justifyContent: "flex-start",
    marginTop: Spacing.lg,
  },
  list: {
    marginTop: Spacing.xl,
    gap: Spacing.md,
  },
  listItem: {
    paddingVertical: 18,
  },
  listItemContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.md,
  },
  listItemLabel: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
  },
  listItemValue: {
    flexShrink: 1,
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.semibold,
    color: Colors.textPrimary,
  },
});
