import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Colors, Fonts } from "@/src/constants/Styles";
import {
  Button,
  Eyebrow,
  Field,
  FormScrollView,
  ScreenTitle,
  StepHeader,
  TextLink,
} from "@/components/ui";
import {
  useConfirmPasswordRecovery,
  useRequestPasswordRecovery,
} from "@/src/api/hooks/usePasswordRecovery";
import { getApiErrorMessage } from "@/src/api/errors";
import { PASSWORD_HINT, validatePassword } from "@/src/utils/password";

const TOTAL_STEPS = 2;
const CODE_LENGTH = 6;

/**
 * Recuperação de senha (POST /auth/password-recovery e /confirm).
 * 1. O motorista informa o e-mail e recebe um código de 6 caracteres.
 * 2. Digita o código e a nova senha.
 */
export default function ForgotPasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ email?: string }>();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState(params.email ?? "");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const requestCode = useRequestPasswordRecovery();
  const confirm = useConfirmPasswordRecovery();
  const isPending = requestCode.isPending || confirm.isPending;

  const goToLogin = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(auth)/login");
  };

  const handleBack = () => {
    if (step > 1) setStep(1);
    else goToLogin();
  };

  const sendCode = async () => {
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      Alert.alert("E-mail inválido", "Informe o e-mail da sua conta.");
      return false;
    }
    try {
      await requestCode.mutateAsync(trimmed);
      return true;
    } catch (error) {
      Alert.alert(
        "Não foi possível enviar",
        getApiErrorMessage(error, "Não foi possível enviar o código agora."),
      );
      return false;
    }
  };

  const handleSendCode = async () => {
    if (await sendCode()) setStep(2);
  };

  const handleResend = async () => {
    if (await sendCode()) {
      Alert.alert("Código reenviado", "Confira sua caixa de entrada e o spam.");
    }
  };

  const handleConfirm = async () => {
    const cleanCode = code.replace(/\s/g, "").toUpperCase();
    if (cleanCode.length !== CODE_LENGTH) {
      Alert.alert("Código inválido", `O código tem ${CODE_LENGTH} caracteres.`);
      return;
    }
    const passwordError = validatePassword(password);
    if (passwordError) {
      Alert.alert("Senha inválida", passwordError);
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Senha inválida", "As senhas informadas não coincidem.");
      return;
    }

    try {
      await confirm.mutateAsync({
        email: email.trim(),
        code: cleanCode,
        newPassword: password,
      });
      Alert.alert("Senha alterada", "Agora é só entrar com a nova senha.", [
        { text: "Entrar", onPress: goToLogin },
      ]);
    } catch (error) {
      Alert.alert(
        "Não foi possível alterar",
        getApiErrorMessage(error, "Não foi possível alterar a senha."),
      );
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[styles.top, { paddingTop: insets.top + 20 }]}>
        <StepHeader step={step} total={TOTAL_STEPS} onBack={handleBack} />
      </View>

      <FormScrollView
        key={step}
        style={{ flex: 1 }}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {step === 1 ? (
          <>
            <View style={styles.intro}>
              <Eyebrow>RECUPERAR SENHA</Eyebrow>
              <ScreenTitle>Esqueceu a senha?</ScreenTitle>
              <Text style={styles.lead}>
                Informe o e-mail da sua conta. Vamos enviar um código para você criar uma
                nova senha.
              </Text>
            </View>
            <View style={styles.form}>
              <Field
                label="E-mail"
                placeholder="voce@email.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                editable={!isPending}
                onSubmitEditing={handleSendCode}
              />
            </View>
          </>
        ) : (
          <>
            <View style={styles.intro}>
              <Eyebrow>RECUPERAR SENHA</Eyebrow>
              <ScreenTitle>Crie a nova senha</ScreenTitle>
              <Text style={styles.lead}>
                Se houver uma conta com <Text style={styles.strong}>{email.trim()}</Text>, você
                vai receber um código de {CODE_LENGTH} caracteres. Ele vale por 30 minutos.
              </Text>
            </View>
            <View style={styles.form}>
              <Field
                label="Código"
                value={code}
                onChangeText={(text) => setCode(text.toUpperCase())}
                autoCapitalize="characters"
                autoCorrect={false}
                autoComplete="one-time-code"
                maxLength={CODE_LENGTH + 2}
                inputStyle={styles.codeInput}
                editable={!isPending}
              />
              <Field
                label="Nova senha"
                hint={PASSWORD_HINT}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="new-password"
                editable={!isPending}
              />
              <Field
                label="Repita a nova senha"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                autoComplete="new-password"
                editable={!isPending}
                onSubmitEditing={handleConfirm}
              />
              <TextLink
                title="Reenviar código"
                onPress={handleResend}
                style={{ alignSelf: "flex-start", paddingVertical: 4 }}
              />
            </View>
          </>
        )}
      </FormScrollView>

      <View style={[styles.actions, { paddingBottom: insets.bottom + 24 }]}>
        {step === 1 ? (
          <Button
            title="Enviar código"
            onPress={handleSendCode}
            loading={requestCode.isPending}
          />
        ) : (
          <Button
            title="Alterar senha"
            onPress={handleConfirm}
            loading={confirm.isPending}
            disabled={requestCode.isPending}
          />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  top: {
    paddingHorizontal: 24,
  },
  scroll: {
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 16,
    gap: 22,
  },
  intro: {
    gap: 8,
  },
  lead: {
    fontFamily: Fonts.regular,
    fontSize: 16,
    lineHeight: 23,
    color: Colors.textSecondary,
  },
  strong: {
    fontFamily: Fonts.bold,
    color: Colors.ink,
  },
  form: {
    gap: 16,
  },
  codeInput: {
    fontFamily: Fonts.subtitle,
    letterSpacing: 4,
  },
  actions: {
    paddingHorizontal: 24,
    paddingTop: 12,
  },
});
