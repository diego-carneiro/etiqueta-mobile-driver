import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Colors, Fonts } from "@/src/constants/Styles";
import {
  Card,
  ErrorState,
  ICONS,
  Icon,
  InkPillRow,
  Placa,
  SectionLabel,
  StatusTroca,
  TopBar,
  pullToRefresh,
  useScrolled,
} from "@/components/ui";
import { authStorage } from "@/src/api/authStorage";
import { useCurrentCustomer } from "@/src/api/hooks/useCustomer";
import { useRefreshByUser } from "@/src/api/hooks/useRefreshByUser";
import { getApiErrorMessage } from "@/src/api/errors";
import { ApprovalStatus } from "@/src/api/types/enums";
import {
  findLabelItem,
  getFirstName,
  getMainVehicle,
  getNextChange,
  getVehicleName,
} from "@/src/utils/vehicleMaintenance";
import { MaintenanceItemType } from "@/src/utils/maintenanceItems";

/** Mensagem abaixo do anel (C07, regra por dias restantes). */
const getMessage = (days: number | null, pending: boolean) => {
  if (pending) return "Seu carro aguarda aprovação. Passe numa loja parceira.";
  if (days === null) return "Ainda não há troca prevista para este carro.";
  if (days >= 15) return "Tudo certo com o óleo. A gente avisa quando a troca estiver perto.";
  if (days >= 3) return "Sua troca está chegando. Que tal já combinar com a loja?";
  if (days >= 0) return "É hora de trocar o óleo. Passe numa loja parceira.";
  return "A troca passou da data. Passe numa loja parceira o quanto antes.";
};

export default function HomeScreen() {
  const router = useRouter();
  const { scrolled, ...scrollProps } = useScrolled();
  const [username, setUsername] = useState("");
  const { data: customer, isLoading, isError, error, refetch, isRefetching } =
    useCurrentCustomer();
  const { isRefetchingByUser, refetchByUser } = useRefreshByUser(refetch);

  useEffect(() => {
    authStorage.getUsername().then((stored) => {
      if (stored) setUsername(stored);
    });
  }, []);

  useEffect(() => {
    if (customer?.name) setUsername(customer.name);
  }, [customer?.name]);

  const vehicle = getMainVehicle(customer);
  const { latest, days, date, km } = getNextChange(vehicle);
  const motorOil = findLabelItem(latest, MaintenanceItemType.EngineOil);
  const pending =
    !!vehicle && vehicle.approvalStatus === ApprovalStatus.WaitingApproval;
  const vehicleName = getVehicleName(vehicle);

  const openVehicle = () => {
    if (!vehicle) return;
    router.push({
      pathname: "/(tabs)/home/vehicle",
      params: { vehicleId: vehicle.id },
    });
  };

  return (
    <View style={styles.container}>
      <TopBar divider={scrolled}>
        <Text style={styles.hello}>Olá,</Text>
        <Text style={styles.name} numberOfLines={1}>
          {getFirstName(username) || "motorista"}
        </Text>
      </TopBar>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={pullToRefresh(isRefetchingByUser, refetchByUser)}
        {...scrollProps}
      >

        {isLoading ? (
          <View style={styles.centered}>
            <ActivityIndicator color={Colors.primary} size="large" />
          </View>
        ) : isError && !customer ? (
          <ErrorState
            message={getApiErrorMessage(error, "Não foi possível carregar seus dados.")}
            onRetry={() => refetch()}
            retrying={isRefetching}
          />
        ) : !vehicle ? (
          <Card radius={18} style={styles.emptyCard}>
            <Placa placa="———————" pequena vazia />
            <Text style={styles.emptyTitle}>Nenhum carro cadastrado</Text>
            <Text style={styles.emptyText}>
              Seu carro aparece aqui assim que for cadastrado.
            </Text>
          </Card>
        ) : (
          <>
            <Card
              radius={18}
              onPress={openVehicle}
              style={styles.vehicleCard}
              accessibilityLabel={`Ver detalhes do veículo: ${vehicleName} ${vehicle.year || ""}, placa ${vehicle.licensePlate ?? ""}`}
            >
              <Placa placa={vehicle.licensePlate ?? "—"} pequena />
              <View style={{ flex: 1 }}>
                <Text style={styles.vehicleName} numberOfLines={1}>
                  {vehicleName || "Meu carro"}
                </Text>
                {!!vehicle.year && <Text style={styles.vehicleYear}>{vehicle.year}</Text>}
              </View>
              <View style={styles.vehicleArrow}>
                <Icon d={ICONS.chevronRight} size={20} color={Colors.onPrimary} strokeWidth={2.6} />
              </View>
            </Card>

            <View style={styles.ring}>
              <StatusTroca dias={days} data={date} km={km} pendente={pending} />
            </View>

            <Text style={styles.message}>{getMessage(days, pending)}</Text>

            {motorOil && (
              <Card radius={18} style={styles.oilCard}>
                <SectionLabel>ÓLEO DO CARRO</SectionLabel>
                <InkPillRow
                  labels={[
                    motorOil.brand,
                    motorOil.viscosity,
                    motorOil.composition,
                    motorOil.packageType,
                  ]}
                />
              </Card>
            )}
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
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 12,
    gap: 12,
  },
  hello: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  name: {
    fontFamily: Fonts.title,
    fontSize: 22,
    letterSpacing: 0.44,
    color: Colors.ink,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
  },
  vehicleCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  vehicleName: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    color: Colors.ink,
  },
  vehicleYear: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  vehicleArrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  ring: {
    alignItems: "center",
  },
  message: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.ink,
    textAlign: "center",
    paddingHorizontal: 8,
  },
  oilCard: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 8,
  },
  emptyCard: {
    alignItems: "center",
    gap: 10,
    paddingVertical: 28,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontFamily: Fonts.title,
    fontSize: 18,
    color: Colors.ink,
    textTransform: "uppercase",
  },
  emptyText: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: "center",
  },
});
