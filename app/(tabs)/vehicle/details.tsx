import React from "react";
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import {
  Car,
  Droplet,
  Filter,
  Wind,
  Fuel,
  Snowflake,
  Wrench,
} from "lucide-react-native";
import {
  Colors,
  Spacing,
  BorderRadius,
  FontSizes,
  FontWeights,
  Shadows,
} from "@/src/constants/Styles";
import { useLocalSearchParams } from "expo-router";
import { useCurrentCustomer } from "@/src/api/hooks/useCustomer";
import { getLatestLabel, findLabelItem } from "@/src/utils/vehicleMaintenance";

const MAINTENANCE_SLOTS = [
  { id: 1, matcher: "óleo motor", icon: Droplet, label: "Óleo Motor", iconColor: "#F59E0B", bgColor: "#FEF3C7" },
  { id: 2, matcher: "filtro de óleo", icon: Filter, label: "Filtro de Óleo Motor", iconColor: "#10B981", bgColor: "#D1FAE5" },
  { id: 3, matcher: "filtro de ar", icon: Wind, label: "Filtro de Ar", iconColor: "#64748B", bgColor: "#F1F5F9" },
  { id: 4, matcher: "filtro de combustível", icon: Fuel, label: "Filtro de Combustível", iconColor: "#64748B", bgColor: "#F1F5F9" },
  { id: 5, matcher: "filtro de cabine", icon: Wind, label: "Filtro de Cabine", iconColor: "#64748B", bgColor: "#F1F5F9" },
  { id: 6, matcher: "óleo de câmbio", icon: Droplet, label: "Óleo de Câmbio", iconColor: "#64748B", bgColor: "#F1F5F9" },
  { id: 7, matcher: "arrefecimento", icon: Snowflake, label: "Arrefecimento", iconColor: "#64748B", bgColor: "#F1F5F9" },
  { id: 8, matcher: "óleo de freio", icon: Wrench, label: "Óleo de Freio", iconColor: "#64748B", bgColor: "#F1F5F9" },
];

export default function DetailsScreen() {
  const { vehicleId } = useLocalSearchParams<{ vehicleId: string }>();
  const { data: customer, isLoading } = useCurrentCustomer();

  const vehicle = customer?.vehicles?.find((v) => v.id === vehicleId);
  const latestLabel = getLatestLabel(vehicle);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </View>
    );
  }

  if (!vehicle) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.emptyText}>Veículo não encontrado.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Card do Veículo */}
        <View style={styles.vehicleCard}>
          <View style={styles.vehicleIconContainer}>
            <Car color="#0F172A" size={32} strokeWidth={2} />
          </View>

          <View style={styles.vehicleInfo}>
            <Text style={styles.vehicleModel}>{vehicle.model}</Text>
            <View style={styles.plateContainer}>
              <View style={styles.plateBorder}>
                <Text style={styles.plateText}>{vehicle.licensePlate}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Título da seção */}
        <Text style={styles.sectionTitle}>Itens de Manutenção</Text>

        {/* Lista de itens de manutenção */}
        <View style={styles.maintenanceList}>
          {MAINTENANCE_SLOTS.map((slot) => {
            const Icon = slot.icon;
            const item = findLabelItem(latestLabel, slot.matcher);
            const value = item
              ? [item.brand, item.viscosity, item.specification]
                  .filter(Boolean)
                  .join(" ")
              : "Sem registro";
            const hasValue = !!item;

            return (
              <View key={slot.id} style={styles.maintenanceItem}>
                <View
                  style={[
                    styles.itemIconContainer,
                    { backgroundColor: slot.bgColor },
                  ]}
                >
                  <Icon color={slot.iconColor} size={22} strokeWidth={2} />
                </View>

                <View style={styles.itemContent}>
                  <Text style={styles.itemLabel}>{slot.label}</Text>
                  <Text
                    style={[
                      styles.itemValue,
                      !hasValue && styles.itemValueEmpty,
                    ]}
                  >
                    {value}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    paddingTop: 56,
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
  },

  // Card do veículo
  vehicleCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  vehicleIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.lg,
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleModel: {
    fontSize: 22,
    fontWeight: FontWeights.bold,
    color: "#0F172A",
    marginBottom: Spacing.sm,
  },
  plateContainer: {
    alignSelf: "flex-start",
  },
  plateBorder: {
    borderWidth: 2,
    borderColor: "#0F172A",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#FFFFFF",
  },
  plateText: {
    fontSize: 16,
    fontWeight: FontWeights.bold,
    color: "#0F172A",
    letterSpacing: 2.5,
    fontFamily: "monospace",
  },

  // Título da seção
  sectionTitle: {
    fontSize: 20,
    fontWeight: FontWeights.bold,
    color: "#0F172A",
    marginBottom: Spacing.lg,
  },

  // Lista de manutenção
  maintenanceList: {
    gap: Spacing.md,
  },
  maintenanceItem: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: Spacing.md,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  itemIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  itemContent: {
    flex: 1,
  },
  itemLabel: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.semibold,
    color: "#64748B",
    marginBottom: 4,
  },
  itemValue: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    color: "#0F172A",
  },
  itemValueEmpty: {
    color: "#94A3B8",
    fontWeight: FontWeights.medium,
    fontStyle: "italic",
  },

  bottomSpacer: {
    height: Spacing.xl,
  },
});
