import React, { useCallback, useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Colors,
  Fonts,
  Spacing,
  BorderRadius,
  FontSizes,
  LogoSizes,
} from "@/src/constants/Styles";
import { Button, Logo, TextLink, Title } from "@/components/ui";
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

  const checkStatus = useCallback(async (manual = false) => {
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

      if (current === ApprovalStatus.WaitingApproval && manual) {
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
        { paddingTop: insets.top, paddingBottom: insets.bottom + Spacing.lg },
      ]}
    >
      <View style={styles.content}>
        <Logo variant="isotipo" width={LogoSizes.isotipoEmpty} />

        <Title center style={styles.title}>
          {isRejected ? "Cadastro rejeitado" : "Cadastro pendente"}
        </Title>
        <Text style={styles.subtitle}>
          {isRejected ? "Seu cadastro não foi aprovado" : "Aguardando aprovação"}
        </Text>

        <View style={[styles.notice, isRejected && styles.noticeRejected]}>
          <Text style={styles.noticeText}>
            {isRejected
              ? "Procure uma loja parceira para mais informações."
              : "Vá até uma loja parceira para aprovar o seu cadastro."}
          </Text>
        </View>

        {feedback && <Text style={styles.feedback}>{feedback}</Text>}
      </View>

      <View style={styles.actions}>
        {hasSession && !isRejected && (
          <Button
            title="Verificar aprovação"
            variant="primary"
            onPress={() => checkStatus(true)}
            loading={isChecking}
          />
        )}
        <TextLink
          title="Voltar para o login"
          color={Colors.textSecondary}
          onPress={handleBackToLogin}
          style={styles.backLink}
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
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    marginTop: Spacing.lg,
    fontSize: FontSizes.xl + 2,
  },
  subtitle: {
    marginTop: Spacing.sm,
    fontFamily: Fonts.regular,
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  notice: {
    alignSelf: "stretch",
    marginTop: Spacing.lg,
    backgroundColor: Colors.warningBg,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md + 2,
    paddingHorizontal: Spacing.lg,
  },
  noticeRejected: {
    backgroundColor: Colors.errorBg,
  },
  noticeText: {
    fontFamily: Fonts.regular,
    fontSize: FontSizes.md,
    lineHeight: 21,
    color: Colors.textPrimary,
    textAlign: "center",
  },
  feedback: {
    marginTop: Spacing.md,
    fontFamily: Fonts.regular,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  actions: {
    gap: Spacing.md,
  },
  backLink: {
    alignSelf: "center",
    paddingVertical: Spacing.sm,
  },
});
