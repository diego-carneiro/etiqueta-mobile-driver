import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
  Alert,
  Keyboard,
} from "react-native";
import {
  Colors,
  Spacing,
  FontSizes,
  FontWeights,
} from "@/src/constants/Styles";
import { Button, Field } from "@/components/ui";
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
      <View
        style={[
          styles.content,
          isKeyboardVisible && styles.contentKeyboardVisible,
        ]}
      >
        {!isKeyboardVisible && (
          <View style={styles.logoContainer}>
            <Image
              source={require("../../assets/images/logo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
        )}

        <View style={styles.form}>
          <Field
            placeholder="Email"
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

          <TouchableOpacity style={styles.forgotPassword} disabled={isLoading}>
            <Text style={styles.forgotPasswordText}>Esqueceu a senha?</Text>
          </TouchableOpacity>

          <Button
            title="Entrar"
            variant="dark"
            onPress={handleLogin}
            loading={isLoading}
          />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>ou</Text>
            <View style={styles.dividerLine} />
          </View>

          <Button
            title="Criar nova conta"
            variant="outline"
            onPress={() => router.push("/(auth)/register")}
            disabled={isLoading}
          />

          <MockLoginHint />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    justifyContent: "center",
  },
  contentKeyboardVisible: {
    justifyContent: "flex-start",
    paddingTop: Spacing.xxl,
  },

  logoContainer: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  logo: {
    width: "75%",
    maxWidth: 300,
    height: undefined,
    aspectRatio: 1800 / 964,
  },

  form: {
    gap: Spacing.md,
  },

  forgotPassword: {
    alignSelf: "flex-end",
    marginBottom: Spacing.sm,
  },
  forgotPasswordText: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeights.semibold,
  },

  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: Spacing.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.borderLight,
  },
  dividerText: {
    marginHorizontal: Spacing.md,
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
  },
});
