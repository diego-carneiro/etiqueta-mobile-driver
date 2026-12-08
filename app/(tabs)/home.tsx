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
import { ChevronRight } from "lucide-react-native";
import {
  Colors,
  Fonts,
  FontSizes,
  LogoSizes,
  Spacing,
} from "@/src/constants/Styles";
import {
  Chip,
  Logo,
  PillRow,
  StatusRing,
  getRingStatus,
} from "@/components/ui";
import { authStorage } from "@/src/api/authStorage";
import { useCurrentCustomer } from "@/src/api/hooks/useCustomer";
import { ApprovalStatus } from "@/src/api/types/enums";
import {
  getMainVehicle,
  getLatestLabel,
  getSoonestItem,
  getDaysUntil,
  findLabelItem,
} from "@/src/utils/vehicleMaintenance";

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState("");
  const { data: customer, isLoading } = useCurrentCustomer();

  useEffect(() => {
    authStorage.getUsername().then((stored) => {
      if (stored) setUsername(stored);
    });
  }, []);

  useEffect(() => {
    if (customer?.name) setUsername(customer.name);
  }, [customer?.name]);

  const vehicle = getMainVehicle(customer);
  const latestLabel = getLatestLabel(vehicle);
  const soonestItem = getSoonestItem(latestLabel);
  const days = getDaysUntil(soonestItem?.nextChangeDate);
  const motorOil = findLabelItem(latestLabel, "óleo motor");
  const vehiclePending =
    !!vehicle && vehicle.approvalStatus === ApprovalStatus.WaitingApproval;
  const ringStatus = getRingStatus(days, vehiclePending);

  const openCurrentLabel = () => {
    if (!latestLabel) return;
    // withAnchor: coloca a lista do Histórico por baixo da Etiqueta, para a
    // aba Histórico não ficar presa na Etiqueta. `from` faz o "voltar" da
    // Etiqueta retornar à Home, de onde o usuário veio.
    router.push(
      {
        pathname: "/(tabs)/history/label",
        params: { labelId: latestLabel.id, from: "home" },
      },
      { withAnchor: true },
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.md }]}>
      <View style={styles.header}>
        <Logo variant="isotipo" width={LogoSizes.isotipoHeader} />
        <Text style={styles.greeting} numberOfLines={1}>
          Olá{username ? `, ${username}` : ""}
        </Text>
      </View>

      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={Colors.primary} size="large" />
        </View>
      ) : !vehicle ? (
        <View style={styles.centered}>
          <Logo variant="isotipo" width={LogoSizes.isotipoEmpty} />
          <Text style={styles.emptyTitle}>Nenhum veículo</Text>
          <Text style={styles.emptyText}>
            Seu veículo aparece aqui assim que for cadastrado.
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.chips}>
            {!!vehicle.licensePlate && <Chip label={vehicle.licensePlate} />}
            {!!vehicle.model && <Chip label={vehicle.model} />}
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={openCurrentLabel}
            disabled={!latestLabel}
            accessibilityLabel="Ver etiqueta atual"
            style={styles.ring}
          >
            <StatusRing status={ringStatus} days={days} />
          </TouchableOpacity>

          {motorOil && (
            <PillRow
              labels={[motorOil.brand, motorOil.viscosity, motorOil.composition]}
            />
          )}

          {latestLabel && (
            <TouchableOpacity
              style={styles.link}
              onPress={openCurrentLabel}
              hitSlop={12}
            >
              <Text style={styles.linkText}>Ver etiqueta atual</Text>
              <ChevronRight color={Colors.primary} size={18} strokeWidth={2.5} />
            </TouchableOpacity>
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm + 4,
    paddingHorizontal: Spacing.lg,
  },
  greeting: {
    flex: 1,
    fontFamily: Fonts.subtitle,
    fontSize: FontSizes.xl,
    color: Colors.textPrimary,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xl,
    gap: Spacing.sm,
  },
  emptyTitle: {
    marginTop: Spacing.lg,
    fontFamily: Fonts.title,
    fontSize: FontSizes.xl,
    color: Colors.textPrimary,
  },
  emptyText: {
    fontFamily: Fonts.regular,
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  content: {
    alignItems: "center",
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  ring: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  link: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    marginTop: Spacing.xl,
  },
  linkText: {
    fontFamily: Fonts.bold,
    fontSize: FontSizes.md,
    color: Colors.primary,
  },
});
