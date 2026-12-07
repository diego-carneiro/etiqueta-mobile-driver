import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ArrowBigRight, Car } from "lucide-react-native";
import {
  Colors,
  Spacing,
  FontSizes,
  FontWeights,
} from "@/src/constants/Styles";
import { OutlinedBox, BadgeRow } from "@/components/ui";
import { authStorage } from "@/src/api/authStorage";
import { useCurrentCustomer } from "@/src/api/hooks/useCustomer";
import {
  getMainVehicle,
  getLatestLabel,
  getSoonestItem,
  getDaysUntil,
  findLabelItem,
} from "@/src/utils/vehicleMaintenance";

const RING_SIZE = 240;

function MaintenanceCounter({ days }: { days: number | null }) {
  const overdue = days !== null && days < 0;
  const value = days === null ? "--" : Math.abs(days);
  const unit = days !== null && Math.abs(days) === 1 ? "DIA" : "DIAS";
  const color = overdue ? Colors.error : Colors.secondary;

  let caption = "PARA A PRÓXIMA\nMANUTENÇÃO";
  if (days === null) caption = "SEM MANUTENÇÃO\nPREVISTA";
  else if (overdue) caption = "DE ATRASO NA\nMANUTENÇÃO";
  else if (days === 0) caption = "MANUTENÇÃO\nPREVISTA PARA HOJE";

  return (
    <View style={[styles.ringOuter, { borderColor: color }]}>
      <View style={[styles.ringInner, { backgroundColor: color }]}>
        <Text style={styles.ringTag}>AVISO</Text>
        <Text style={styles.ringValue}>
          {value} {unit}
        </Text>
        <Text style={styles.ringCaption}>{caption}</Text>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState("Usuário");
  const { data: customer, isLoading } = useCurrentCustomer();

  useEffect(() => {
    authStorage.getUsername().then((stored) => {
      if (stored) setUsername(stored);
    });
  }, []);

  useEffect(() => {
    if (customer?.name) {
      setUsername(customer.name);
    }
  }, [customer?.name]);

  const vehicle = getMainVehicle(customer);
  const latestLabel = getLatestLabel(vehicle);
  const soonestItem = getSoonestItem(latestLabel);
  const daysUntilChange = getDaysUntil(soonestItem?.nextChangeDate);
  const motorOilItem = findLabelItem(latestLabel, "óleo motor");

  const openDetails = () => {
    if (!vehicle) return;
    router.push({
      pathname: "/vehicle/details",
      params: { vehicleId: vehicle.id },
    });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.md }]}>
      <Text style={styles.greeting} numberOfLines={2}>
        Olá, {username}
      </Text>

      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={Colors.primary} size="large" />
        </View>
      ) : !vehicle ? (
        <View style={styles.centered}>
          <Car color={Colors.textSecondary} size={40} strokeWidth={2} />
          <Text style={styles.emptyText}>Nenhum veículo cadastrado ainda.</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.vehicleRow}>
            <OutlinedBox style={styles.vehicleBox}>
              {vehicle.licensePlate ?? "-"}
            </OutlinedBox>
            <OutlinedBox style={[styles.vehicleBox, styles.modelBox]}>
              {vehicle.model ?? "-"}
            </OutlinedBox>
          </View>

          <View style={styles.counterRow}>
            <View style={styles.arrowSpacer} />
            <MaintenanceCounter days={daysUntilChange} />
            <TouchableOpacity
              style={styles.arrowButton}
              onPress={openDetails}
              accessibilityLabel="Ver detalhes do veículo"
              hitSlop={12}
            >
              <ArrowBigRight
                color={Colors.accentBlue}
                fill={Colors.accentBlue}
                size={48}
                strokeWidth={1}
              />
            </TouchableOpacity>
          </View>

          {motorOilItem && (
            <BadgeRow
              large
              style={styles.badges}
              labels={[
                motorOilItem.brand,
                motorOilItem.viscosity,
                motorOilItem.composition,
                motorOilItem.packageType,
              ]}
            />
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  greeting: {
    fontSize: 34,
    fontWeight: FontWeights.regular,
    color: Colors.textPrimary,
    paddingHorizontal: Spacing.xl,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.md,
  },
  emptyText: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: Spacing.lg,
  },

  vehicleRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.xl + Spacing.md,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  vehicleBox: {
    minWidth: 110,
    maxWidth: "45%",
  },
  modelBox: {
    minWidth: 140,
  },

  counterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  arrowSpacer: {
    width: 56,
  },
  arrowButton: {
    width: 56,
    alignItems: "flex-end",
  },
  ringOuter: {
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    borderWidth: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  ringInner: {
    width: RING_SIZE - 52,
    height: RING_SIZE - 52,
    borderRadius: (RING_SIZE - 52) / 2,
    borderWidth: 1,
    borderColor: "#6B6B6B",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.md,
  },
  ringTag: {
    color: "#FFFFFF",
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
    marginBottom: Spacing.md,
  },
  ringValue: {
    color: "#FFFFFF",
    fontSize: 40,
    fontWeight: FontWeights.bold,
    textDecorationLine: "underline",
  },
  ringCaption: {
    color: "#FFFFFF",
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
    textAlign: "center",
    marginTop: Spacing.sm,
  },
  badges: {
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    columnGap: Spacing.xl,
    rowGap: Spacing.sm,
  },
});
