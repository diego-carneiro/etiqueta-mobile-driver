import React, { useEffect, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Colors, Fonts } from "@/src/constants/Styles";
import { Button, Card, Logo, Placa, ScreenTitle, SectionLabel } from "@/components/ui";
import { authStorage } from "@/src/api/authStorage";
import { endSession } from "@/src/api/axios";
import { useCurrentCustomer } from "@/src/api/hooks/useCustomer";
import { ApprovalStatus, parseApprovalStatus } from "@/src/api/types/enums";
import { getApiErrorMessage } from "@/src/api/errors";
import { getMainVehicle, getVehicleName } from "@/src/utils/vehicleMaintenance";
import { notifyClientApproved } from "@/src/notifications/approval";

const STEPS = [
  "Escolha uma loja parceira perto de você.",
  "Na loja, informe a placa do carro.",
  "A loja confere seus dados e aprova na hora.",
];

/** Enquanto aguarda aprovação, consulta GET /customers/me a cada 30 s. */
const POLL_INTERVAL_MS = 30 * 1000;

export default function PendingApprovalScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  // Vindos do cadastro, quando ainda não há sessão.
  const params = useLocalSearchParams<{ plate?: string; car?: string; name?: string }>();
  const [hasSession, setHasSession] = useState<boolean | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const handledApproval = useRef(false);

  useEffect(() => {
    authStorage.getToken().then((token) => setHasSession(!!token));
  }, []);

  const {
    data: customer,
    error,
    isFetching,
    refetch,
  } = useCurrentCustomer({
    enabled: hasSession === true,
    // O polling só roda com o app em primeiro plano (focusManager).
    refetchInterval: (data) =>
      parseApprovalStatus(data?.approvalStatus, data?.approvalStatusDescription) ===
      ApprovalStatus.WaitingApproval || !data
        ? POLL_INTERVAL_MS
        : false,
  });

  const status = customer
    ? parseApprovalStatus(customer.approvalStatus, customer.approvalStatusDescription)
    : null;

  useEffect(() => {
    if (!customer) return;
    authStorage.setApproval(customer.approvalStatus, customer.approvalStatusDescription);

    if (status === ApprovalStatus.Approved && !handledApproval.current) {
      handledApproval.current = true;
      // Item 3 (Correções V1): avisa "Cliente aprovado" e guarda a data.
      notifyClientApproved(customer.id);
      router.replace("/(tabs)/home");
    }
  }, [customer, status, router]);

  const checkStatus = async () => {
    setFeedback(null);
    const result = await refetch();
    if (result.error) {
      setFeedback(getApiErrorMessage(result.error, "Não foi possível verificar o status agora."));
      return;
    }
    const current = parseApprovalStatus(
      result.data?.approvalStatus,
      result.data?.approvalStatusDescription,
    );
    if (current === ApprovalStatus.WaitingApproval) {
      setFeedback("Seu cadastro ainda aguarda aprovação.");
    }
  };

  const handleBackToLogin = async () => {
    await endSession();
    router.replace("/(auth)/login");
  };

  const errorMessage =
    !feedback && error && !customer
      ? getApiErrorMessage(error, "Não foi possível verificar o status agora.")
      : null;

  const isRejected = status === ApprovalStatus.Rejected;
  const vehicle = getMainVehicle(customer);
  const plate = vehicle?.licensePlate ?? params.plate ?? "";
  const carLine = [
    vehicle
      ? [getVehicleName(vehicle), vehicle.year || null].filter(Boolean).join(" ")
      : params.car,
    customer?.name ?? params.name,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Logo width={150} />

        <View style={{ gap: 10 }}>
          <View style={styles.badge}>
            <Svg width={14} height={14} viewBox="0 0 24 24">
              <Circle cx={12} cy={12} r={9} fill="none" stroke={Colors.onInk} strokeWidth={2.4} />
              <Path d="M12 7v5l3 2" fill="none" stroke={Colors.onInk} strokeWidth={2.4} strokeLinecap="round" />
            </Svg>
            <Text style={styles.badgeText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
              {isRejected ? "CADASTRO NÃO APROVADO" : "CADASTRO PENDENTE · AGUARDANDO APROVAÇÃO"}
            </Text>
          </View>
          <ScreenTitle>{isRejected ? "Cadastro não aprovado" : "Falta só um passo"}</ScreenTitle>
          <Text style={styles.lead}>
            {isRejected
              ? "Procure uma loja parceira para saber mais sobre o seu cadastro."
              : "Vá até uma loja parceira com o carro. A loja busca sua placa e aprova seu cadastro na hora."}
          </Text>
        </View>

        {!!plate && (
          <Card radius={24} style={styles.carCard}>
            <SectionLabel>INFORME NA LOJA</SectionLabel>
            <Placa placa={plate} />
            {!!carLine && <Text style={styles.carLine}>{carLine}</Text>}
          </Card>
        )}

        {!isRejected && (
          <View style={styles.steps}>
            {STEPS.map((text, index) => (
              <View key={text} style={styles.step}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{index + 1}</Text>
                </View>
                <Text style={styles.stepText}>{text}</Text>
              </View>
            ))}
          </View>
        )}

        {!!(feedback || errorMessage) && (
          <Text style={styles.feedback}>{feedback || errorMessage}</Text>
        )}

        <View style={styles.actions}>
          {hasSession && !isRejected && (
            <Button
              title="Verificar aprovação"
              onPress={checkStatus}
              loading={isFetching}
            />
          )}
          <Button
            title="Voltar para login"
            variant="outline"
            height={52}
            onPress={handleBackToLogin}
          />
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
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    gap: 16,
  },
  badge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: Colors.ink,
    maxWidth: "100%",
  },
  badgeText: {
    flexShrink: 1,
    fontFamily: Fonts.subtitle,
    fontSize: 12,
    letterSpacing: 1.92,
    color: Colors.onInk,
  },
  lead: {
    fontFamily: Fonts.regular,
    fontSize: 16,
    lineHeight: 25,
    color: Colors.textSecondary,
  },
  carCard: {
    padding: 20,
    alignItems: "center",
    gap: 12,
  },
  carLine: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  steps: {
    gap: 8,
  },
  step: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumberText: {
    fontFamily: Fonts.title,
    fontSize: 14,
    color: Colors.primary,
  },
  stepText: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Colors.ink,
  },
  feedback: {
    fontFamily: Fonts.semibold,
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  actions: {
    marginTop: "auto",
    gap: 10,
  },
});
