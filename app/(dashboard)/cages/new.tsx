import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native'
import { useState } from 'react'
import { useCreateCage } from '@/hooks/useCages'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

export default function NewCageScreen() {
  const [numero, setNumero] = useState('')
  const [nom, setNom] = useState('')
  const [superficie, setSuperficie] = useState('')
  const [positionX, setPositionX] = useState('')
  const [positionY, setPositionY] = useState('')
  const [loading, setLoading] = useState(false)

  const createCage = useCreateCage()

  const handleSubmit = async () => {
    if (!numero.trim()) {
      alert('Le numéro est obligatoire')
      return
    }

    setLoading(true)
    try {
      await createCage.mutateAsync({
        numero: numero.trim(),
        nom: nom.trim() || null,
        superficie: superficie.trim() || '0',
        position_x: parseFloat(positionX) || 0,
        position_y: parseFloat(positionY) || 0,
        est_active: true,
      })
      router.back()
    } catch (err) {
      alert('Erreur lors de la création')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.imagePlaceholder}>
          <Ionicons name="grid" size={60} color="#94A3B8" />
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>NOUVELLE CAGE</Text>
        </View>
      </View>

      <View style={styles.form}>
        {/* Numéro */}
        <View style={styles.field}>
          <Text style={styles.label}>NUMÉRO *</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Ex: A03"
              placeholderTextColor="#94A3B8"
              value={numero}
              onChangeText={setNumero}
              autoCapitalize="characters"
            />
            <Ionicons name="pricetag" size={20} color="#94A3B8" />
          </View>
        </View>

        {/* Nom */}
        <View style={styles.field}>
          <Text style={styles.label}>NOM (OPTIONNEL)</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Ex: Cage principale"
              placeholderTextColor="#94A3B8"
              value={nom}
              onChangeText={setNom}
            />
            <Ionicons name="text" size={20} color="#94A3B8" />
          </View>
        </View>

        {/* Superficie */}
        <View style={styles.field}>
          <Text style={styles.label}>SUPERFICIE</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Ex: 2.5"
              placeholderTextColor="#94A3B8"
              value={superficie}
              onChangeText={setSuperficie}
              keyboardType="numeric"
            />
            <Text style={styles.unit}>m²</Text>
          </View>
        </View>

        {/* Position */}
        <View style={styles.row}>
          <View style={[styles.field, styles.half]}>
            <Text style={styles.label}>POSITION X</Text>
            <TextInput
              style={[styles.input, styles.inputBox]}
              placeholder="0"
              placeholderTextColor="#94A3B8"
              value={positionX}
              onChangeText={setPositionX}
              keyboardType="numeric"
            />
          </View>
          <View style={[styles.field, styles.half]}>
            <Text style={styles.label}>POSITION Y</Text>
            <TextInput
              style={[styles.input, styles.inputBox]}
              placeholder="0"
              placeholderTextColor="#94A3B8"
              value={positionY}
              onChangeText={setPositionY}
              keyboardType="numeric"
            />
          </View>
        </View>

        {/* Submit */}
        <Pressable 
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]} 
          onPress={handleSubmit}
          disabled={loading}
        >
          <Ionicons name="save" size={20} color="white" />
          <Text style={styles.submitText}>
            {loading ? 'Création...' : 'Créer la Cage'}
          </Text>
        </Pressable>

        <Text style={styles.footer}>
          La cage sera disponible immédiatement dans votre volière.
        </Text>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDFA' },
  
  header: {
    margin: 20,
    height: 180,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    bottom: 16,
    backgroundColor: '#0F766E',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },

  form: { paddingHorizontal: 20, paddingBottom: 40 },
  
  field: { marginBottom: 20 },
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
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
  },
  inputBox: {
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  unit: { fontSize: 14, color: '#94A3B8', fontWeight: '500' },

  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },

  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0F766E',
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 8,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitText: { color: 'white', fontSize: 16, fontWeight: '600' },

  footer: {
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 16,
    lineHeight: 20,
  },
})