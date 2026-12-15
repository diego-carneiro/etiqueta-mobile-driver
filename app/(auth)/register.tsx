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
import {
  Button,
  Checkbox,
  Eyebrow,
  Field,
  FormScrollView,
  Placa,
  ScreenTitle,
  SectionLabel,
  StepHeader,
} from "@/components/ui";
import { useRegisterAuth } from "@/src/api/hooks/useRegisterAuth";
import { useLoginAuth } from "@/src/api/hooks/useLoginAuth";
import { getApiErrorMessage } from "@/src/api/errors";
import { isValidPlate, normalizePlate, onlyDigits } from "@/src/utils/normalize";
import { PASSWORD_HINT, validatePassword } from "@/src/utils/password";
import { formatCpf, isValidCpf } from "@/src/utils/cpf";

const TOTAL_STEPS = 3;

export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { mutateAsync: register, isPending: isRegistering } = useRegisterAuth();
  const { mutateAsync: login, isPending: isLoggingIn } = useLoginAuth();
  const isPending = isRegistering || isLoggingIn;

  const [currentStep, setCurrentStep] = useState(1);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [accountData, setAccountData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [personalData, setPersonalData] = useState({
    name: "",
    phoneNumber: "",
    cpf: "",
    postalCode: "",
    street: "",
    number: "",
    additionalInfo: "",
    neighborhood: "",
    city: "",
    state: "",
  });

  const [vehicleData, setVehicleData] = useState({
    licensePlate: "",
    brand: "",
    model: "",
    year: "",
  });

  const setAccount = (key: keyof typeof accountData) => (text: string) =>
    setAccountData((prev) => ({ ...prev, [key]: text }));
  const setPersonal = (key: keyof typeof personalData) => (text: string) =>
    setPersonalData((prev) => ({ ...prev, [key]: text }));
  const setVehicle = (key: keyof typeof vehicleData) => (text: string) =>
    setVehicleData((prev) => ({ ...prev, [key]: text }));

  const validateAccount = () => {
    const d = accountData;
    if (!d.email.trim() || !d.password || !d.confirmPassword) {
      Alert.alert("Campos obrigatórios", "Preencha e-mail e senha.");
      return false;
    }
    if (!d.email.trim().includes("@")) {
      Alert.alert("E-mail inválido", "Informe um e-mail válido.");
      return false;
    }
    const passwordError = validatePassword(d.password);
    if (passwordError) {
      Alert.alert("Senha inválida", passwordError);
      return false;
    }
    if (d.password !== d.confirmPassword) {
      Alert.alert("Senha inválida", "As senhas informadas não coincidem.");
      return false;
    }
    if (!termsAccepted) {
      Alert.alert("Termos de uso", "Você deve aceitar os termos para continuar.");
      return false;
    }
    return true;
  };

  const validatePersonal = () => {
    const d = personalData;
    if (!d.name.trim() || !d.phoneNumber.trim() || !d.cpf.trim()) {
      Alert.alert("Campos obrigatórios", "Preencha nome, celular e CPF.");
      return false;
    }
    // `taxId` no backend: somente CPF. Os dígitos verificadores são
    // conferidos aqui, porque o backend só confere a quantidade de dígitos.
    if (!isValidCpf(d.cpf)) {
      Alert.alert("CPF inválido", "Confira o CPF informado.");
      return false;
    }
    const phoneDigits = onlyDigits(d.phoneNumber);
    if (phoneDigits.length < 10 || phoneDigits.length > 13) {
      Alert.alert("Celular inválido", "Informe o celular com DDD.");
      return false;
    }
    if (
      !d.postalCode.trim() ||
      !d.street.trim() ||
      !d.number.trim() ||
      !d.neighborhood.trim() ||
      !d.city.trim() ||
      !d.state.trim()
    ) {
      Alert.alert("Campos obrigatórios", "Preencha os campos principais do endereço.");
      return false;
    }
    if (onlyDigits(d.postalCode).length !== 8) {
      Alert.alert("CEP inválido", "Informe um CEP com 8 dígitos.");
      return false;
    }
    if (!/^[A-Z]{2}$/.test(d.state.trim().toUpperCase())) {
      Alert.alert("Estado inválido", "Informe a sigla do estado com 2 letras (ex.: SP).");
      return false;
    }
    const numberValue = Number(d.number.trim());
    if (!Number.isInteger(numberValue) || numberValue <= 0) {
      Alert.alert("Número inválido", "Informe um número válido para o endereço.");
      return false;
    }
    return true;
  };

  const validateVehicle = () => {
    const d = vehicleData;
    if (!d.licensePlate.trim() || !d.brand.trim() || !d.model.trim() || !d.year.trim()) {
      Alert.alert("Campos obrigatórios", "Preencha placa, fabricante, modelo e ano.");
      return false;
    }
    if (!isValidPlate(d.licensePlate)) {
      Alert.alert("Placa inválida", "Informe a placa no formato ABC1234 ou ABC1D23.");
      return false;
    }
    const yearValue = Number(d.year.trim());
    const maxYear = new Date().getFullYear() + 1;
    if (!Number.isInteger(yearValue) || yearValue < 1950 || yearValue > maxYear) {
      Alert.alert("Ano inválido", `Informe um ano entre 1950 e ${maxYear}.`);
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateVehicle()) return;

    const plate = normalizePlate(vehicleData.licensePlate);
    const email = accountData.email.trim();
    try {
      await register({
        name: personalData.name.trim(),
        email,
        password: accountData.password,
        phoneNumber: onlyDigits(personalData.phoneNumber),
        // CPF vai em `taxId`, só com dígitos.
        taxId: onlyDigits(personalData.cpf),
        vehicle: {
          licensePlate: plate,
          brand: vehicleData.brand.trim(),
          model: vehicleData.model.trim(),
          year: Number(vehicleData.year.trim()),
        },
        address: {
          postalCode: onlyDigits(personalData.postalCode),
          street: personalData.street.trim(),
          number: Number(personalData.number.trim()),
          additionalInfo: personalData.additionalInfo.trim(),
          neighborhood: personalData.neighborhood.trim(),
          city: personalData.city.trim(),
          state: personalData.state.trim().toUpperCase(),
        },
      });
    } catch (error) {
      Alert.alert(
        "Erro no cadastro",
        getApiErrorMessage(error, "Não foi possível concluir o cadastro."),
      );
      return;
    }

    // Conta pendente já faz login (200 com isActive=false) e o token permite
    // consultar GET /customers/me: a tela de pendente verifica a aprovação.
    try {
      await login({ email, password: accountData.password });
    } catch {
      // Sem sessão a tela de pendente ainda mostra a placa informada aqui;
      // o motorista entra depois pelo login.
    }
    router.replace({
      pathname: "/(auth)/pending-approval",
      params: {
        plate,
        car: [vehicleData.brand.trim(), vehicleData.model.trim(), vehicleData.year.trim()]
          .filter(Boolean)
          .join(" "),
        name: personalData.name.trim(),
      },
    });
  };

  const handleNext = () => {
    if (currentStep === 1 && !validateAccount()) return;
    if (currentStep === 2 && !validatePersonal()) return;
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep((prev) => prev + 1);
      return;
    }
    handleSubmit();
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep((prev) => prev - 1);
    else if (router.canGoBack()) router.back();
    else router.replace("/(auth)/login");
  };

  const openTerms = () => router.push("/(auth)/terms");

  const renderAccountStep = () => (
    <>
      <View style={styles.intro}>
        <Eyebrow>CADASTRO</Eyebrow>
        <ScreenTitle>Crie sua conta</ScreenTitle>
        <Text style={styles.lead}>
          Com ela você acompanha as trocas do seu carro em qualquer celular.
        </Text>
      </View>
      <View style={styles.form}>
        <Field
          label="E-mail"
          value={accountData.email}
          onChangeText={setAccount("email")}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          editable={!isPending}
        />
        <Field
          label="Senha"
          hint={PASSWORD_HINT}
          value={accountData.password}
          onChangeText={setAccount("password")}
          secureTextEntry
          autoComplete="new-password"
          editable={!isPending}
        />
        <Field
          label="Repita a senha"
          value={accountData.confirmPassword}
          onChangeText={setAccount("confirmPassword")}
          secureTextEntry
          autoComplete="new-password"
          editable={!isPending}
        />
        <Checkbox checked={termsAccepted} onToggle={() => setTermsAccepted((v) => !v)}>
          <Text style={styles.termsText}>
            Li e aceito os{" "}
            <Text style={styles.termsLink} onPress={openTerms}>
              Termos de uso
            </Text>{" "}
            e a{" "}
            <Text style={styles.termsLink} onPress={openTerms}>
              Política de privacidade
            </Text>
            .
          </Text>
        </Checkbox>
      </View>
    </>
  );

  const renderPersonalStep = () => (
    <>
      <View style={styles.intro}>
        <Eyebrow>CADASTRO</Eyebrow>
        <ScreenTitle>Seus dados e endereço</ScreenTitle>
      </View>
      <View style={styles.form}>
        <Field
          label="Nome completo"
          value={personalData.name}
          onChangeText={setPersonal("name")}
          autoComplete="name"
          editable={!isPending}
        />
        <Field
          label="Celular (WhatsApp)"
          value={personalData.phoneNumber}
          onChangeText={setPersonal("phoneNumber")}
          keyboardType="phone-pad"
          autoComplete="tel"
          editable={!isPending}
        />
        <Field
          label="CPF"
          placeholder="000.000.000-00"
          value={personalData.cpf}
          onChangeText={(text) => setPersonal("cpf")(formatCpf(text))}
          maxLength={14}
          keyboardType="number-pad"
          editable={!isPending}
        />

        <SectionLabel style={{ marginTop: 6 }}>ENDEREÇO</SectionLabel>
        <Field
          label="CEP"
          value={personalData.postalCode}
          onChangeText={setPersonal("postalCode")}
          keyboardType="number-pad"
          autoComplete="postal-code"
          editable={!isPending}
        />
        <View style={styles.row}>
          <Field
            label="Rua"
            containerStyle={{ flex: 2.2 }}
            value={personalData.street}
            onChangeText={setPersonal("street")}
            autoComplete="street-address"
            editable={!isPending}
          />
          <Field
            label="Número"
            containerStyle={{ flex: 1 }}
            value={personalData.number}
            onChangeText={setPersonal("number")}
            keyboardType="number-pad"
            editable={!isPending}
          />
        </View>
        <Field
          label="Complemento"
          placeholder="Opcional"
          value={personalData.additionalInfo}
          onChangeText={setPersonal("additionalInfo")}
          editable={!isPending}
        />
        <Field
          label="Bairro"
          value={personalData.neighborhood}
          onChangeText={setPersonal("neighborhood")}
          editable={!isPending}
        />
        <View style={styles.row}>
          <Field
            label="Cidade"
            containerStyle={{ flex: 2.2 }}
            value={personalData.city}
            onChangeText={setPersonal("city")}
            editable={!isPending}
          />
          <Field
            label="Estado"
            containerStyle={{ flex: 1 }}
            value={personalData.state}
            onChangeText={setPersonal("state")}
            autoCapitalize="characters"
            maxLength={2}
            editable={!isPending}
          />
        </View>
      </View>
    </>
  );

  const plate = normalizePlate(vehicleData.licensePlate);
  const renderVehicleStep = () => (
    <>
      <View style={styles.intro}>
        <Eyebrow>CADASTRO</Eyebrow>
        <ScreenTitle>Seu carro</ScreenTitle>
        <Text style={styles.lead}>O histórico fica ligado à placa. Confira se está certa.</Text>
      </View>
      <View style={{ alignItems: "center" }}>
        <Placa placa={plate || "ABC1D23"} vazia={!plate} />
      </View>
      <View style={[styles.form, { gap: 14 }]}>
        <Field
          label="Placa"
          hint="Placa nova (Mercosul) ou antiga. Só letras e números."
          value={vehicleData.licensePlate}
          onChangeText={setVehicle("licensePlate")}
          autoCapitalize="characters"
          maxLength={8}
          inputStyle={styles.plateInput}
          editable={!isPending}
        />
        <View style={styles.row}>
          <Field
            label="Fabricante"
            containerStyle={{ flex: 1 }}
            value={vehicleData.brand}
            onChangeText={setVehicle("brand")}
            editable={!isPending}
          />
          <Field
            label="Modelo"
            containerStyle={{ flex: 1 }}
            value={vehicleData.model}
            onChangeText={setVehicle("model")}
            editable={!isPending}
          />
        </View>
        <Field
          label="Ano"
          containerStyle={{ width: "50%" }}
          value={vehicleData.year}
          onChangeText={setVehicle("year")}
          keyboardType="number-pad"
          maxLength={4}
          editable={!isPending}
        />
      </View>
    </>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[styles.top, { paddingTop: insets.top + 20 }]}>
        <StepHeader step={currentStep} total={TOTAL_STEPS} onBack={handleBack} />
      </View>

      {/* key: cada etapa abre do topo. */}
      <FormScrollView
        key={currentStep}
        style={{ flex: 1 }}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {currentStep === 1 && renderAccountStep()}
        {currentStep === 2 && renderPersonalStep()}
        {currentStep === 3 && renderVehicleStep()}
      </FormScrollView>

      <View style={[styles.actions, { paddingBottom: insets.bottom + 24 }]}>
        {currentStep === 1 ? (
          <Button title="Continuar" onPress={handleNext} />
        ) : (
          <View style={styles.actionRow}>
            <Button
              title="Voltar"
              variant="outline"
              onPress={handleBack}
              disabled={isPending}
              style={{ flex: 1 }}
            />
            <Button
              title={currentStep === TOTAL_STEPS ? "Concluir" : "Continuar"}
              onPress={handleNext}
              loading={isPending}
              style={{ flex: 2 }}
            />
          </View>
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
  form: {
    gap: 16,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  termsText: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.ink,
  },
  termsLink: {
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  plateInput: {
    fontFamily: Fonts.subtitle,
    letterSpacing: 2,
  },
  actions: {
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  actionRow: {
    flexDirection: "row",
    gap: 12,
  },
});
