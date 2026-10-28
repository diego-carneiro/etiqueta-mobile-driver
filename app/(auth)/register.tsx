import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { ChevronLeft, Check } from "lucide-react-native";
import {
  Colors,
  Spacing,
  BorderRadius,
  FontSizes,
  FontWeights,
  Shadows,
  IconSizes,
} from "@/src/constants/Styles";
import { useRouter } from "expo-router";
import { useRegisterAuth } from "@/src/api/hooks/useRegisterAuth";

export default function RegisterScreen() {
  const router = useRouter();
  const { mutateAsync: register, isPending } = useRegisterAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [stepOneData, setStepOneData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [stepTwoData, setStepTwoData] = useState({
    name: "",
    phoneNumber: "",
    customerTaxId: "",
  });

  const [stepThreeData, setStepThreeData] = useState({
    postalCode: "",
    street: "",
    number: "",
    additionalInfo: "",
    neighborhood: "",
    city: "",
    state: "",
  });

  const [stepFourData, setStepFourData] = useState({
    licensePlate: "",
    brand: "",
    model: "",
    year: "",
  });

  const validateStepOne = () => {
    if (!stepOneData.email.trim() || !stepOneData.password || !stepOneData.confirmPassword) {
      Alert.alert("Campos obrigatórios", "Preencha e-mail e senha.");
      return false;
    }

    if (stepOneData.password !== stepOneData.confirmPassword) {
      Alert.alert("Senha inválida", "As senhas informadas não coincidem.");
      return false;
    }

    if (!termsAccepted) {
      Alert.alert("Termos de uso", "Você deve aceitar os termos para continuar.");
      return false;
    }

    return true;
  };

  const validateStepTwo = () => {
    if (!stepTwoData.name.trim() || !stepTwoData.phoneNumber.trim() || !stepTwoData.customerTaxId.trim()) {
      Alert.alert("Campos obrigatórios", "Preencha nome, telefone e CPF/CNPJ.");
      return false;
    }

    return true;
  };

  const validateStepThree = () => {
    if (
      !stepThreeData.postalCode.trim() ||
      !stepThreeData.street.trim() ||
      !stepThreeData.number.trim() ||
      !stepThreeData.neighborhood.trim() ||
      !stepThreeData.city.trim() ||
      !stepThreeData.state.trim()
    ) {
      Alert.alert("Campos obrigatórios", "Preencha os campos principais de endereço.");
      return false;
    }

    return true;
  };

  const validateStepFour = () => {
    if (
      !stepFourData.licensePlate.trim() ||
      !stepFourData.brand.trim() ||
      !stepFourData.model.trim() ||
      !stepFourData.year.trim()
    ) {
      Alert.alert("Campos obrigatórios", "Preencha os campos principais do veículo.");
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateStepFour()) {
      return;
    }

    const numberValue = Number(stepThreeData.number);
    const yearValue = Number(stepFourData.year);

    if (Number.isNaN(numberValue)) {
      Alert.alert("Número inválido", "Informe um número válido para o endereço.");
      return;
    }

    if (Number.isNaN(yearValue)) {
      Alert.alert("Ano inválido", "Informe um ano válido para o veículo.");
      return;
    }

    try {
      await register({
        name: stepTwoData.name.trim(),
        email: stepOneData.email.trim(),
        password: stepOneData.password,
        phoneNumber: stepTwoData.phoneNumber.trim(),
        customerTaxId: stepTwoData.customerTaxId.trim(),
        vehicle: {
          licensePlate: stepFourData.licensePlate.trim().toUpperCase(),
          brand: stepFourData.brand.trim(),
          model: stepFourData.model.trim(),
          year: yearValue,
        },
        address: {
          postalCode: stepThreeData.postalCode.trim(),
          street: stepThreeData.street.trim(),
          number: numberValue,
          additionalInfo: stepThreeData.additionalInfo.trim(),
          neighborhood: stepThreeData.neighborhood.trim(),
          city: stepThreeData.city.trim(),
          state: stepThreeData.state.trim(),
        },
      });

      router.replace("/(auth)/pending-approval");
    } catch (error: any) {
      const message =
        error?.response?.data?.message ?? "Não foi possível concluir o cadastro.";
      Alert.alert("Erro no cadastro", message);
    }
  };

  const handleNext = () => {
    if (currentStep === 1 && !validateStepOne()) {
      return;
    }

    if (currentStep === 2 && !validateStepTwo()) {
      return;
    }

    if (currentStep === 3 && !validateStepThree()) {
      return;
    }

    if (currentStep < 4) {
      setCurrentStep((prev) => prev + 1);
      return;
    }

    handleSubmit();
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    } else {
      router.back();
    }
  };

  const ProgressBar = () => (
    <View style={styles.progressContainer}>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${(currentStep / 4) * 100}%` }]} />
      </View>
    </View>
  );

  const renderStepOne = () => (
    <View style={styles.formContainer}>
      <Text style={styles.formTitle}>Cadastro</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={Colors.textLight}
          value={stepOneData.email}
          onChangeText={(text) => setStepOneData({ ...stepOneData, email: text })}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!isPending}
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Senha"
          placeholderTextColor={Colors.textLight}
          value={stepOneData.password}
          onChangeText={(text) => setStepOneData({ ...stepOneData, password: text })}
          secureTextEntry
          editable={!isPending}
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Confirmar senha"
          placeholderTextColor={Colors.textLight}
          value={stepOneData.confirmPassword}
          onChangeText={(text) =>
            setStepOneData({ ...stepOneData, confirmPassword: text })
          }
          secureTextEntry
          editable={!isPending}
        />
      </View>

      <TouchableOpacity
        style={styles.checkboxContainer}
        onPress={() => setTermsAccepted(!termsAccepted)}
        disabled={isPending}
      >
        <View style={[styles.checkbox, termsAccepted && styles.checkboxChecked]}>
          {termsAccepted && <Check color={Colors.cardBg} size={16} strokeWidth={3} />}
        </View>
        <Text style={styles.checkboxLabel}>Aceito os termos de uso</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.primaryButton} onPress={handleNext} disabled={isPending}>
        <Text style={styles.primaryButtonText}>Avançar</Text>
      </TouchableOpacity>
    </View>
  );

  const renderStepTwo = () => (
    <View style={styles.formContainer}>
      <Text style={styles.formTitle}>Dados pessoais</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Nome"
          placeholderTextColor={Colors.textLight}
          value={stepTwoData.name}
          onChangeText={(text) => setStepTwoData({ ...stepTwoData, name: text })}
          editable={!isPending}
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Telefone"
          placeholderTextColor={Colors.textLight}
          value={stepTwoData.phoneNumber}
          onChangeText={(text) => setStepTwoData({ ...stepTwoData, phoneNumber: text })}
          keyboardType="phone-pad"
          editable={!isPending}
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="CPF/CNPJ"
          placeholderTextColor={Colors.textLight}
          value={stepTwoData.customerTaxId}
          onChangeText={(text) => setStepTwoData({ ...stepTwoData, customerTaxId: text })}
          keyboardType="numeric"
          editable={!isPending}
        />
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.secondaryButton} onPress={handleBack} disabled={isPending}>
          <Text style={styles.secondaryButtonText}>Voltar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.primaryButton, styles.flexButton]}
          onPress={handleNext}
          disabled={isPending}
        >
          <Text style={styles.primaryButtonText}>Avançar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderStepThree = () => (
    <View style={styles.formContainer}>
      <Text style={styles.formTitle}>Endereço</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="CEP"
          placeholderTextColor={Colors.textLight}
          value={stepThreeData.postalCode}
          onChangeText={(text) => setStepThreeData({ ...stepThreeData, postalCode: text })}
          keyboardType="numeric"
          editable={!isPending}
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Rua"
          placeholderTextColor={Colors.textLight}
          value={stepThreeData.street}
          onChangeText={(text) => setStepThreeData({ ...stepThreeData, street: text })}
          editable={!isPending}
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Número"
          placeholderTextColor={Colors.textLight}
          value={stepThreeData.number}
          onChangeText={(text) => setStepThreeData({ ...stepThreeData, number: text })}
          keyboardType="numeric"
          editable={!isPending}
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Complemento"
          placeholderTextColor={Colors.textLight}
          value={stepThreeData.additionalInfo}
          onChangeText={(text) => setStepThreeData({ ...stepThreeData, additionalInfo: text })}
          editable={!isPending}
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Bairro"
          placeholderTextColor={Colors.textLight}
          value={stepThreeData.neighborhood}
          onChangeText={(text) => setStepThreeData({ ...stepThreeData, neighborhood: text })}
          editable={!isPending}
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Cidade"
          placeholderTextColor={Colors.textLight}
          value={stepThreeData.city}
          onChangeText={(text) => setStepThreeData({ ...stepThreeData, city: text })}
          editable={!isPending}
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="UF (ex.: SP)"
          placeholderTextColor={Colors.textLight}
          value={stepThreeData.state}
          onChangeText={(text) =>
            setStepThreeData({ ...stepThreeData, state: text.toUpperCase() })
          }
          autoCapitalize="characters"
          maxLength={2}
          editable={!isPending}
        />
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.secondaryButton} onPress={handleBack} disabled={isPending}>
          <Text style={styles.secondaryButtonText}>Voltar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.primaryButton, styles.flexButton]}
          onPress={handleNext}
          disabled={isPending}
        >
          <Text style={styles.primaryButtonText}>Avançar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderStepFour = () => (
    <View style={styles.formContainer}>
      <Text style={styles.formTitle}>Veículo</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Placa"
          placeholderTextColor={Colors.textLight}
          value={stepFourData.licensePlate}
          onChangeText={(text) =>
            setStepFourData({ ...stepFourData, licensePlate: text.toUpperCase() })
          }
          autoCapitalize="characters"
          editable={!isPending}
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Marca"
          placeholderTextColor={Colors.textLight}
          value={stepFourData.brand}
          onChangeText={(text) => setStepFourData({ ...stepFourData, brand: text })}
          editable={!isPending}
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Modelo"
          placeholderTextColor={Colors.textLight}
          value={stepFourData.model}
          onChangeText={(text) => setStepFourData({ ...stepFourData, model: text })}
          editable={!isPending}
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Ano"
          placeholderTextColor={Colors.textLight}
          value={stepFourData.year}
          onChangeText={(text) => setStepFourData({ ...stepFourData, year: text })}
          keyboardType="numeric"
          editable={!isPending}
        />
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.secondaryButton} onPress={handleBack} disabled={isPending}>
          <Text style={styles.secondaryButtonText}>Voltar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.primaryButton, styles.flexButton]}
          onPress={handleNext}
          disabled={isPending}
        >
          {isPending ? (
            <ActivityIndicator color={Colors.cardBg} />
          ) : (
            <Text style={styles.primaryButtonText}>Concluir</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <ChevronLeft color={Colors.textPrimary} size={IconSizes.lg} />
        </TouchableOpacity>
        <View style={styles.skipContainer}>
          {currentStep < 4 && (
            <TouchableOpacity onPress={() => router.replace("/(auth)/login")}>
              <Text style={styles.skipText}>Pular</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ProgressBar />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {currentStep === 1 && renderStepOne()}
        {currentStep === 2 && renderStepTwo()}
        {currentStep === 3 && renderStepThree()}
        {currentStep === 4 && renderStepFour()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  header: {
    paddingTop: 56,
    paddingBottom: Spacing.md,
    paddingHorizontal: Spacing.lg,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  skipContainer: {
    minWidth: 60,
    alignItems: "flex-end",
  },
  skipText: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    fontWeight: FontWeights.semibold,
  },

  progressContainer: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  progressBar: {
    height: 6,
    backgroundColor: Colors.border,
    borderRadius: BorderRadius.full,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
  },

  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },

  formContainer: {
    backgroundColor: Colors.cardBg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadows.card,
  },
  formTitle: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
    textAlign: "center",
  },

  inputContainer: {
    marginBottom: Spacing.md,
  },
  input: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: FontSizes.md,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.border,
    marginRight: Spacing.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkboxLabel: {
    fontSize: FontSizes.sm,
    color: Colors.textPrimary,
  },

  buttonRow: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: "center",
    ...Shadows.button,
  },
  primaryButtonText: {
    color: Colors.cardBg,
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
  },
  secondaryButton: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    minWidth: 100,
  },
  secondaryButtonText: {
    color: Colors.textPrimary,
    fontSize: FontSizes.md,
    fontWeight: FontWeights.semibold,
  },
  flexButton: {
    flex: 1,
  },
});
