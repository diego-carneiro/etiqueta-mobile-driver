import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Keyboard,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Colors,
  Fonts,
  Spacing,
  FontSizes,
  LogoSizes,
} from "@/src/constants/Styles";
import { Button, Field, Logo, TextLink, Title } from "@/components/ui";
import { useLoginAuth } from "@/src/api/hooks/useLoginAuth";
import { isApproved } from "@/src/api/types/enums";
import { getApiErrorMessage } from "@/src/api/errors";
import { useRouter } from "expo-router";
import { MOCK_LOGIN, MOCK_MODE } from "@/src/mock/config";
import { MockLoginHint } from "@/src/mock/MockBadge";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState(MOCK_MODE ? MOCK_LOGIN.email : "");
  const [password, setPassword] = useState(MOCK_MODE ? MOCK_LOGIN.password : "");
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const { mutateAsync: login, isPending: isLoading } = useLoginAuth();
  const insets = useSafeAreaInsets();

  React.useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", () => {
      setIsKeyboardVisible(true);
    });
    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      setIsKeyboardVisible(false);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Campos obrigatórios", "Informe e-mail e senha.");
      return;
    }

    try {
      const data = await login({
        email: email.trim(),
        password,
      });

      if (isApproved(data.approvalStatus, data.approvalStatusDescription)) {
        router.replace("/(tabs)/home");
      } else {
        router.replace("/(auth)/pending-approval");
      }
    } catch (error: any) {
      const status = error?.response?.status;
      const message =
        status === 401
          ? "E-mail ou senha inválidos."
          : getApiErrorMessage(error, "Não foi possível realizar login.");
      // Clientes rejeitados recebem 400 no login (ver swagger POST /customers/login).
      Alert.alert("Erro no login", message);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + (isKeyboardVisible ? Spacing.lg : 72),
            paddingBottom: insets.bottom + Spacing.lg,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo vertical azul · 160 dp, centralizado, 72 dp abaixo da barra de status */}
        {!isKeyboardVisible && (
          <Logo variant="vertical" width={LogoSizes.vertical} style={styles.logo} />
        )}

        <Title center style={styles.title}>Entrar</Title>
        <Text style={styles.subtitle}>
          A troca de óleo do seu carro{"\n"}no padrão certo.
        </Text>

        <View style={styles.spacer} />

        <View style={styles.form}>
          <Field
            placeholder="E-mail"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            editable={!isLoading}
          />
          <Field
            placeholder="Senha"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="password"
            editable={!isLoading}
          />

          <TextLink
            title="Esqueceu a senha?"
            color={Colors.textSecondary}
            style={styles.forgot}
            disabled={isLoading}
          />

          <Button
            title="Entrar"
            variant="dark"
            onPress={handleLogin}
            loading={isLoading}
          />
          <Button
            title="Criar conta"
            variant="light"
            onPress={() => router.push("/(auth)/register")}
            disabled={isLoading}
          />

          <MockLoginHint />
        </View>
      </ScrollView>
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
    paddingHorizontal: Spacing.lg,
  },
  logo: {
    alignSelf: "center",
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: FontSizes.xxl,
  },
  subtitle: {
    marginTop: Spacing.sm,
    fontFamily: Fonts.regular,
    fontSize: FontSizes.md,
    lineHeight: 21,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  spacer: {
    flexGrow: 1,
    minHeight: Spacing.xl,
  },
  form: {
    gap: Spacing.sm + 4,
  },
  forgot: {
    alignSelf: "flex-end",
    marginBottom: Spacing.xs,
  },
});
