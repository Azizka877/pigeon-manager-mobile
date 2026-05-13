import { View, Text, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native'
import { useState } from 'react'
import { Link, router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

export default function RegisterScreen() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleRegister = async () => {
    if (!fullName || !email || !password) {
      alert('Veuillez remplir tous les champs obligatoires')
      return
    }
    if (password !== confirmPassword) {
      alert('Les mots de passe ne correspondent pas')
      return
    }
    if (!acceptedTerms) {
      alert('Veuillez accepter les conditions d\'utilisation')
      return
    }

    setLoading(true)
    // TODO: Appeler l'API d'inscription quand elle sera prête
    setTimeout(() => {
      setLoading(false)
      alert('Inscription réussie ! Veuillez vous connecter.')
      router.replace('/(public)/login')
    }, 1500)
  }

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Logo */}
        <View style={styles.logoSection}>
          <View style={styles.logoBox}>
            <Ionicons name="logo-twitter" size={40} color="white" />
          </View>
          <Text style={styles.brand}>PigeonManager</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.title}>Créer un compte</Text>
          <Text style={styles.subtitle}>Rejoignez la communauté des éleveurs passionnés.</Text>

          {/* Full Name */}
          <View style={styles.field}>
            <Text style={styles.label}>NOM COMPLET</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="person-outline" size={20} color="#94A3B8" />
              <TextInput
                style={styles.input}
                placeholder="Jean Dupont"
                placeholderTextColor="#94A3B8"
                value={fullName}
                onChangeText={setFullName}
              />
            </View>
          </View>

          {/* Email */}
          <View style={styles.field}>
            <Text style={styles.label}>ADRESSE EMAIL</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={20} color="#94A3B8" />
              <TextInput
                style={styles.input}
                placeholder="jean.dupont@exemple.com"
                placeholderTextColor="#94A3B8"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>
          </View>

          {/* Password */}
          <View style={styles.field}>
            <Text style={styles.label}>MOT DE PASSE</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color="#94A3B8" />
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor="#94A3B8"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Ionicons 
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'} 
                  size={20} 
                  color="#94A3B8" 
                />
              </Pressable>
            </View>
          </View>

          {/* Confirm Password */}
          <View style={styles.field}>
            <Text style={styles.label}>CONFIRMER LE MOT DE PASSE</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="shield-checkmark-outline" size={20} color="#94A3B8" />
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor="#94A3B8"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirm}
              />
              <Pressable onPress={() => setShowConfirm(!showConfirm)}>
                <Ionicons 
                  name={showConfirm ? 'eye-off-outline' : 'eye-outline'} 
                  size={20} 
                  color="#94A3B8" 
                />
              </Pressable>
            </View>
          </View>

          {/* Terms */}
          <Pressable 
            style={styles.termsRow}
            onPress={() => setAcceptedTerms(!acceptedTerms)}
          >
            <View style={[styles.checkbox, acceptedTerms && styles.checkboxActive]}>
              {acceptedTerms && <Ionicons name="checkmark" size={14} color="white" />}
            </View>
            <Text style={styles.termsText}>
              J'accepte les <Text style={styles.termsLink}>Conditions d'utilisation</Text> et la <Text style={styles.termsLink}>Politique de confidentialité</Text>.
            </Text>
          </Pressable>

          {/* Submit */}
          <Pressable 
            style={[styles.submitBtn, loading && styles.submitBtnDisabled]} 
            onPress={handleRegister}
            disabled={loading}
          >
            <Text style={styles.submitText}>
              {loading ? 'Inscription...' : 'S\'inscrire'}
            </Text>
            {!loading && <Ionicons name="arrow-forward" size={20} color="white" />}
          </Pressable>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Déjà un compte ? </Text>
          <Link href="/(public)/login" asChild>
            <Pressable>
              <Text style={styles.footerLink}>Se connecter</Text>
            </Pressable>
          </Link>
        </View>

        {/* Copyright */}
        <Text style={styles.copyright}>
          © 2024 PIGEONMANAGER • SYSTÈME EXPERT D'ÉLEVAGE
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F0FDFA',
  },
  scroll: {
    padding: 20,
    paddingTop: 40,
  },
  
  logoSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoBox: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#0F766E',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  brand: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F766E',
  },

  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 24,
    lineHeight: 20,
  },

  field: { marginBottom: 16 },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
  },

  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 20,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxActive: {
    backgroundColor: '#0F766E',
    borderColor: '#0F766E',
  },
  termsText: {
    flex: 1,
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 20,
  },
  termsLink: {
    color: '#0F766E',
    fontWeight: '600',
  },

  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0F766E',
    borderRadius: 12,
    paddingVertical: 16,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitText: { color: 'white', fontSize: 16, fontWeight: '600' },

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  footerText: { fontSize: 14, color: '#6B7280' },
  footerLink: { fontSize: 14, color: '#0F766E', fontWeight: '600' },

  copyright: {
    textAlign: 'center',
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 24,
    letterSpacing: 0.5,
    lineHeight: 18,
  },
})