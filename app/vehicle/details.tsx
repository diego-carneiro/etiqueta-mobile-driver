import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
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

export default function DetailsScreen() {
  const vehicleData = {
    model: "Fiat Argo",
    plate: "RVB2E03",
  };

  const maintenanceItems = [
    {
      id: 1,
      icon: Droplet,
      label: "Óleo Motor",
      value: "5W40",
      iconColor: "#F59E0B",
      bgColor: "#FEF3C7",
    },
    {
      id: 2,
      icon: Filter,
      label: "Filtro de Óleo Motor",
      value: "Tecfil PSL318",
      iconColor: "#10B981",
      bgColor: "#D1FAE5",
    },
    {
      id: 3,
      icon: Wind,
      label: "Filtro de Ar",
      value: "Sem registro",
      iconColor: "#64748B",
      bgColor: "#F1F5F9",
    },
    {
      id: 4,
      icon: Fuel,
      label: "Filtro de Combustível",
      value: "Sem registro",
      iconColor: "#64748B",
      bgColor: "#F1F5F9",
    },
    {
      id: 5,
      icon: Wind,
      label: "Filtro de Cabine",
      value: "Sem registro",
      iconColor: "#64748B",
      bgColor: "#F1F5F9",
    },
    {
      id: 6,
      icon: Droplet,
      label: "Óleo de Câmbio",
      value: "Sem registro",
      iconColor: "#64748B",
      bgColor: "#F1F5F9",
    },
    {
      id: 7,
      icon: Snowflake,
      label: "Arrefecimento",
      value: "Sem registro",
      iconColor: "#64748B",
      bgColor: "#F1F5F9",
    },
    {
      id: 8,
      icon: Wrench,
      label: "Óleo de Freio",
      value: "Sem registro",
      iconColor: "#64748B",
      bgColor: "#F1F5F9",
    },
  ];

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
            <Car color="#1E293B" size={32} strokeWidth={2} />
          </View>

          <View style={styles.vehicleInfo}>
            <Text style={styles.vehicleModel}>{vehicleData.model}</Text>
            <View style={styles.plateContainer}>
              <View style={styles.plateBorder}>
                <Text style={styles.plateText}>{vehicleData.plate}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Título da seção */}
        <Text style={styles.sectionTitle}>Itens de Manutenção</Text>

        {/* Lista de itens de manutenção */}
        <View style={styles.maintenanceList}>
          {maintenanceItems.map((item) => {
            const Icon = item.icon;
            const hasValue = item.value !== "Sem registro";

            return (
              <View key={item.id} style={styles.maintenanceItem}>
                <View
                  style={[
                    styles.itemIconContainer,
                    { backgroundColor: item.bgColor },
                  ]}
                >
                  <Icon color={item.iconColor} size={22} strokeWidth={2} />
                </View>

                <View style={styles.itemContent}>
                  <Text style={styles.itemLabel}>{item.label}</Text>
                  <Text
                    style={[
                      styles.itemValue,
                      !hasValue && styles.itemValueEmpty,
                    ]}
                  >
                    {item.value}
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
    color: "#1E293B",
    marginBottom: Spacing.sm,
  },
  plateContainer: {
    alignSelf: "flex-start",
  },
  plateBorder: {
    borderWidth: 2,
    borderColor: "#1E293B",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#FFFFFF",
  },
  plateText: {
    fontSize: 16,
    fontWeight: FontWeights.bold,
    color: "#1E293B",
    letterSpacing: 2.5,
    fontFamily: "monospace",
  },

  // Título da seção
  sectionTitle: {
    fontSize: 20,
    fontWeight: FontWeights.bold,
    color: "#1E293B",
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
    color: "#1E293B",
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
