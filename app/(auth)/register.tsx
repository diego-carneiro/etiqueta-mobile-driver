import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { ChevronLeft, Check } from 'lucide-react-native';
import { Colors, Spacing, BorderRadius, FontSizes, FontWeights, Shadows, IconSizes } from '@/src/constants/Styles';
import { useRouter } from 'expo-router';

export default function RegisterScreen() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [stepOneData, setStepOneData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [stepTwoData, setStepTwoData] = useState({
    name: '',
    cpf: '',
    cep: '',
    street: '',
    neighborhood: '',
  });

  const [stepThreeData, setStepThreeData] = useState({
    plate: '',
    manufacturer: '',
    model: '',
    year: '',
  });

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    } else {
      router.replace('/(tabs)');
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      router.back();
    }
  };

  const ProgressBar = () => (
    <View style={styles.progressContainer}>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${(currentStep / 3) * 100}%` }]} />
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
          onChangeText={(text) => setStepOneData({...stepOneData, email: text})}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Senha"
          placeholderTextColor={Colors.textLight}
          value={stepOneData.password}
          onChangeText={(text) => setStepOneData({...stepOneData, password: text})}
          secureTextEntry
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Confirmar senha"
          placeholderTextColor={Colors.textLight}
          value={stepOneData.confirmPassword}
          onChangeText={(text) => setStepOneData({...stepOneData, confirmPassword: text})}
          secureTextEntry
        />
      </View>

      <TouchableOpacity 
        style={styles.checkboxContainer}
        onPress={() => setTermsAccepted(!termsAccepted)}
      >
        <View style={[styles.checkbox, termsAccepted && styles.checkboxChecked]}>
          {termsAccepted && <Check color={Colors.cardBg} size={16} strokeWidth={3} />}
        </View>
        <Text style={styles.checkboxLabel}>Aceito os termos de uso</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.primaryButton} onPress={handleNext}>
        <Text style={styles.primaryButtonText}>Avançar</Text>
      </TouchableOpacity>
    </View>
  );

  const renderStepTwo = () => (
    <View style={styles.formContainer}>
      <Text style={styles.formTitle}>Cadastro</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Nome"
          placeholderTextColor={Colors.textLight}
          value={stepTwoData.name}
          onChangeText={(text) => setStepTwoData({...stepTwoData, name: text})}
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="CPF"
          placeholderTextColor={Colors.textLight}
          value={stepTwoData.cpf}
          onChangeText={(text) => setStepTwoData({...stepTwoData, cpf: text})}
          keyboardType="numeric"
        />
      </View>

      <Text style={styles.sectionTitle}>Endereço</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Cep"
          placeholderTextColor={Colors.textLight}
          value={stepTwoData.cep}
          onChangeText={(text) => setStepTwoData({...stepTwoData, cep: text})}
          keyboardType="numeric"
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Rua / numero"
          placeholderTextColor={Colors.textLight}
          value={stepTwoData.street}
          onChangeText={(text) => setStepTwoData({...stepTwoData, street: text})}
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Estado/bairro"
          placeholderTextColor={Colors.textLight}
          value={stepTwoData.neighborhood}
          onChangeText={(text) => setStepTwoData({...stepTwoData, neighborhood: text})}
        />
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.secondaryButton} onPress={handleBack}>
          <Text style={styles.secondaryButtonText}>Voltar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.primaryButton, styles.flexButton]} onPress={handleNext}>
          <Text style={styles.primaryButtonText}>Avançar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderStepThree = () => (
    <View style={styles.formContainer}>
      <Text style={styles.formTitle}>CADASTRO VEÍCULO</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Placa do veículo"
          placeholderTextColor={Colors.textLight}
          value={stepThreeData.plate}
          onChangeText={(text) => setStepThreeData({...stepThreeData, plate: text})}
          autoCapitalize="characters"
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Fabricante"
          placeholderTextColor={Colors.textLight}
          value={stepThreeData.manufacturer}
          onChangeText={(text) => setStepThreeData({...stepThreeData, manufacturer: text})}
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Modelo"
          placeholderTextColor={Colors.textLight}
          value={stepThreeData.model}
          onChangeText={(text) => setStepThreeData({...stepThreeData, model: text})}
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Ano de fabricação"
          placeholderTextColor={Colors.textLight}
          value={stepThreeData.year}
          onChangeText={(text) => setStepThreeData({...stepThreeData, year: text})}
          keyboardType="numeric"
        />
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.secondaryButton} onPress={handleBack}>
          <Text style={styles.secondaryButtonText}>Voltar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.primaryButton, styles.flexButton]} onPress={handleNext}>
          <Text style={styles.primaryButtonText}>Concluir</Text>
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
          {currentStep < 3 && (
            <TouchableOpacity onPress={() => router.replace('/(tabs)')}>
              <Text style={styles.skipText}>Skip</Text>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipContainer: {
    minWidth: 60,
    alignItems: 'flex-end',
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
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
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
    textAlign: 'center',
  },

  sectionTitle: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.bold,
    color: Colors.textPrimary,
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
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
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.border,
    marginRight: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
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
    flexDirection: 'row',
    gap: Spacing.md,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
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
    alignItems: 'center',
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