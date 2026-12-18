import React from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Colors, Fonts } from "@/src/constants/Styles";
import {
  BackButton,
  Card,
  ErrorState,
  InkPillRow,
  Placa,
  ScreenTitle,
  SectionLabel,
  TopBar,
  pullToRefresh,
  useScrolled,
} from "@/components/ui";
import { useCurrentCustomer } from "@/src/api/hooks/useCustomer";
import { useRefreshByUser } from "@/src/api/hooks/useRefreshByUser";
import { getApiErrorMessage } from "@/src/api/errors";
import {
  findLabelItem,
  getLatestLabel,
  getMainVehicle,
  getVehicleName,
} from "@/src/utils/vehicleMaintenance";

import {
  getMaintenanceType,
  isLabelItemExpired,
  MAINTENANCE_ITEM_LABELS,
  MaintenanceItemType,
  VEHICLE_SCREEN_ITEMS,
} from "@/src/utils/maintenanceItems";

/** Situação de cada item na última etiqueta ("Etiqueta atual" do canvas). */
const ITEM_STATUS = {
  changed: { text: "Trocado", color: Colors.primary },
  expired: { text: "Vencido", color: Colors.statusUrgent },
  none: { text: "—", color: Colors.textSecondary },
} as const;

export default function VehicleScreen() {
  const router = useRouter();
  const { scrolled, ...scrollProps } = useScrolled();
  const { vehicleId } = useLocalSearchParams<{ vehicleId?: string }>();
  const { data: customer, isLoading, isError, error, refetch, isRefetching } =
    useCurrentCustomer();
  const { isRefetchingByUser, refetchByUser } = useRefreshByUser(refetch);

  const vehicle =
    customer?.vehicles?.find((v) => v.id === vehicleId) ?? getMainVehicle(customer);
  const latest = getLatestLabel(vehicle);
  const motorOil = findLabelItem(latest, MaintenanceItemType.EngineOil);
  const applied = latest?.itemsApplied ?? [];
  // Os 8 itens do canvas + qualquer outro tipo que a loja tenha aplicado.
  const extraTypes = applied
    .map(getMaintenanceType)
    .filter((t): t is MaintenanceItemType => !!t && !VEHICLE_SCREEN_ITEMS.includes(t));
  const items = [...VEHICLE_SCREEN_ITEMS, ...new Set(extraTypes)].map((type) => {
    const item = applied.find((i) => getMaintenanceType(i) === type);
    const status = !item ? ITEM_STATUS.none : isLabelItemExpired(item) ? ITEM_STATUS.expired : ITEM_STATUS.changed;
    return { type, label: MAINTENANCE_ITEM_LABELS[type], status };
  });

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/home");
  };

  return (
    <View style={styles.container}>
      <TopBar divider={scrolled} style={styles.header}>
        <BackButton onPress={goBack} label="Voltar ao início" />
        <ScreenTitle size={24} style={styles.title}>Veículo</ScreenTitle>
      </TopBar>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={pullToRefresh(isRefetchingByUser, refetchByUser)}
        {...scrollProps}
      >

        {isLoading ? (
          <ActivityIndicator color={Colors.primary} size="large" style={{ marginTop: 80 }} />
        ) : isError && !customer ? (
          <ErrorState
            message={getApiErrorMessage(error, "Não foi possível carregar o veículo.")}
            onRetry={() => refetch()}
            retrying={isRefetching}
          />
        ) : !vehicle ? (
          <Text style={styles.empty}>Veículo não encontrado.</Text>
        ) : (
          <>
            <Card radius={24} style={styles.summary}>
              <Placa placa={vehicle.licensePlate ?? "—"} />
              <Text style={styles.vehicleName}>
                {[getVehicleName(vehicle), vehicle.year || null].filter(Boolean).join(" ")}
              </Text>
              {motorOil && (
                <InkPillRow
                  labels={[
                    motorOil.brand,
                    motorOil.viscosity,
                    motorOil.composition,
                    motorOil.packageType,
                  ]}
                />
              )}
            </Card>

            <View style={{ gap: 8 }}>
              <SectionLabel>ITENS DE MANUTENÇÃO</SectionLabel>
              <Card radius={20} style={styles.list}>
                {items.map((item, index) => (
                  <View
                    key={item.type}
                    style={[styles.item, index > 0 && styles.itemDivider]}
                    accessibilityLabel={`${item.label}: ${item.status.text === "—" ? "sem troca na última etiqueta" : item.status.text}`}
                  >
                    <Text style={styles.itemText}>{item.label}</Text>
                    <Text style={[styles.itemStatus, { color: item.status.color }]}>
                      {item.status.text}
                    </Text>
                  </View>
                ))}
              </Card>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 12,
    gap: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    flex: 1,
    letterSpacing: 0.96,
  },
  empty: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 80,
  },
  summary: {
    padding: 18,
    alignItems: "center",
    gap: 12,
  },
  vehicleName: {
    fontFamily: Fonts.bold,
    fontSize: 17,
    color: Colors.ink,
  },
  list: {
    overflow: "hidden",
  },
  item: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 16,
  },
  itemDivider: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  itemText: {
    flex: 1,
    fontFamily: Fonts.semibold,
    fontSize: 15,
    color: Colors.ink,
  },
  itemStatus: {
    fontFamily: Fonts.bold,
    fontSize: 14,
  },
});
