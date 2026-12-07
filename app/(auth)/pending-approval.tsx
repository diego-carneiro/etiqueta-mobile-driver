import React, { useCallback, useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Colors,
  Spacing,
  BorderRadius,
  FontSizes,
  FontWeights,
} from "@/src/constants/Styles";
import { Button } from "@/components/ui";
import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { authStorage } from "@/src/api/authStorage";
import { getCurrentCustomer } from "@/src/api/services/customerService";
import { ApprovalStatus, parseApprovalStatus } from "@/src/api/types/enums";
import { getApiErrorMessage } from "@/src/api/errors";

export default function PendingApprovalScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [hasSession, setHasSession] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [status, setStatus] = useState<ApprovalStatus | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const checkStatus = useCallback(async () => {
    const token = await authStorage.getToken();
    setHasSession(!!token);
    if (!token) {
      return;
    }

    setIsChecking(true);
    setFeedback(null);
    try {
      const customer = await getCurrentCustomer();
      const current = parseApprovalStatus(
        customer.approvalStatus,
        customer.approvalStatusDescription,
      );
      setStatus(current);
      await authStorage.setApproval(
        customer.approvalStatus,
        customer.approvalStatusDescription,
      );

      if (current === ApprovalStatus.Approved) {
        queryClient.setQueryData(["customerMe"], customer);
        router.replace("/(tabs)/home");
        return;
      }

      if (current === ApprovalStatus.WaitingApproval) {
        setFeedback("Seu cadastro ainda aguarda aprovação.");
      }
    } catch (error: any) {
      setFeedback(
        getApiErrorMessage(error, "Não foi possível verificar o status agora."),
      );
    } finally {
      setIsChecking(false);
    }
  }, [queryClient, router]);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  const handleBackToLogin = async () => {
    await authStorage.clear();
    queryClient.clear();
    router.replace("/(auth)/login");
  };

  const isRejected = status === ApprovalStatus.Rejected;
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + Spacing.xxl, paddingBottom: insets.bottom + Spacing.lg },
      ]}
    >
      <Text style={styles.title}>
        {isRejected
          ? "Seu cadastro não foi aprovado"
          : "Vá até uma loja parceira para aprovação do cadastro"}
      </Text>

      <View style={[styles.card, isRejected && styles.cardRejected]}>
        <MaterialIcons
          name={isRejected ? "block" : "directions-walk"}
          size={56}
          color="#8A8A8A"
        />
        <Text style={styles.cardText}>
          {isRejected ? "Cadastro rejeitado" : "Cadastro pendente"}
          {"\n"}
          {isRejected
            ? "Procure uma loja parceira para mais informações"
            : "Aguardando aprovação"}
        </Text>
      </View>

      {feedback && <Text style={styles.feedback}>{feedback}</Text>}

      <View style={styles.actions}>
        {hasSession && !isRejected && (
          <Button
            title="Verificar aprovação"
            variant="dark"
            onPress={checkStatus}
            loading={isChecking}
          />
        )}
        <Button
          title="Voltar para login"
          variant="outline"
          onPress={handleBackToLogin}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.lg,
  },
  title: {
    fontSize: FontSizes.xxl,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    textAlign: "center",
    lineHeight: 34,
    paddingHorizontal: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  card: {
    backgroundColor: Colors.warningBg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.xl + Spacing.sm,
    paddingHorizontal: Spacing.lg,
    alignItems: "center",
    gap: Spacing.lg,
  },
  cardRejected: {
    backgroundColor: Colors.errorBg,
  },
  cardText: {
    fontSize: FontSizes.xl,
    color: Colors.textPrimary,
    textAlign: "center",
    lineHeight: 30,
  },
  feedback: {
    marginTop: Spacing.lg,
    textAlign: "center",
    color: Colors.textSecondary,
    fontSize: FontSizes.sm,
  },
  actions: {
    marginTop: "auto",
    gap: Spacing.md,
  },
});
