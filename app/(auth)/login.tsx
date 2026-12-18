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
import { useRouter } from "expo-router";
import { Colors, Fonts } from "@/src/constants/Styles";
import { Button, Card, Field, FormScrollView, Logo, ScreenTitle, TextLink } from "@/components/ui";
import { useLoginAuth } from "@/src/api/hooks/useLoginAuth";
import { isApproved } from "@/src/api/types/enums";
import { getApiErrorMessage, getApiErrorStatus } from "@/src/api/errors";
import { notifyClientApproved } from "@/src/notifications/approval";

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { mutateAsync: login, isPending: isLoading } = useLoginAuth();

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Campos obrigatórios", "Informe e-mail e senha.");
      return;
    }

    try {
      const data = await login({ email: email.trim(), password });

      if (isApproved(data.approvalStatus, data.approvalStatusDescription)) {
        // Item 3 (Correções V1): se a loja aprovou com o app fechado, o
        // cliente entra direto no C07 sem passar pelo C06. Avisa "Cliente
        // aprovado" e guarda a data aqui (só uma vez por cliente).
        void notifyClientApproved(data.id);
        router.replace("/(tabs)/home");
      } else {
        router.replace("/(auth)/pending-approval");
      }
    } catch (error) {
      const status = getApiErrorStatus(error);
      // 404 "User not found." (e-mail inexistente) e 401 (senha errada) são
      // erro de credencial. Rejeitado/desativado chegam como 400 com mensagem.
      const message =
        status === 401 || status === 404
          ? "E-mail ou senha inválidos."
          : getApiErrorMessage(error, "Não foi possível realizar login.");
      Alert.alert("Erro no login", message);
    }
  };

  const handleForgotPassword = () => {
    router.push({
      pathname: "/(auth)/forgot-password",
      params: email.trim() ? { email: email.trim() } : {},
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <FormScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 56, paddingBottom: insets.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <Logo width={220} />
          <ScreenTitle size={26} style={styles.headline}>
            Você sabe o que o seu carro precisa.
          </ScreenTitle>
        </View>

        <Card radius={24} style={styles.form}>
          <Field
            label="E-mail"
            placeholder="voce@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            editable={!isLoading}
          />
          <Field
            label="Senha"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="password"
            editable={!isLoading}
            onSubmitEditing={handleLogin}
          />
          <TextLink
            title="Esqueci a senha"
            onPress={handleForgotPassword}
            style={styles.forgot}
          />
          <Button title="Entrar" onPress={handleLogin} loading={isLoading} />
        </Card>

        <View style={styles.footer}>
          <Text style={styles.firstTime}>Primeira vez aqui?</Text>
          <Button
            title="Criar minha conta"
            variant="outline"
            onPress={() => router.push("/(auth)/register")}
            disabled={isLoading}
            style={{ alignSelf: "stretch" }}
          />
        </View>
      </FormScrollView>
    </KeyboardAvoidingView>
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
    gap: 28,
  },
  hero: {
    alignItems: "center",
    gap: 18,
  },
  headline: {
    textAlign: "center",
    letterSpacing: 0.78,
  },
  form: {
    padding: 22,
    gap: 16,
  },
  forgot: {
    alignSelf: "flex-end",
    paddingVertical: 4,
  },
  footer: {
    marginTop: "auto",
    alignItems: "center",
    gap: 12,
  },
  firstTime: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Colors.textSecondary,
  },
});
