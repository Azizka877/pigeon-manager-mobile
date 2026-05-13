import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native'
import { useState } from 'react'
import { useCreatePigeon } from '@/hooks/usePigeons'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import DateTimePicker from '@react-native-community/datetimepicker'

export default function NewPigeonScreen() {
  const [matricule, setMatricule] = useState('')
  const [sexe, setSexe] = useState<'M' | 'F'>('M')
  const [race, setRace] = useState('')
  const [couleur, setCouleur] = useState('')
  const [dateNaissance, setDateNaissance] = useState(new Date())
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [poids, setPoids] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)

  const createPigeon = useCreatePigeon()

  const handleSubmit = async () => {
    if (!matricule.trim()) {
      alert('Le matricule est obligatoire')
      return
    }
    if (!race.trim()) {
      alert('La race est obligatoire')
      return
    }

    setLoading(true)
    try {
      await createPigeon.mutateAsync({
        matricule: matricule.trim(),
        sexe,
        race: race.trim(),
        couleur: couleur.trim() || null,
        date_naissance: dateNaissance.toISOString().split('T')[0],
        poids: poids ? parseFloat(poids) : null,
        notes: notes.trim() || null,
        statut: 'actif',
      })
      router.back()
    } catch (err) {
      alert('Erreur lors de la création')
    } finally {
      setLoading(false)
    }
  }

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false)
    if (selectedDate) {
      setDateNaissance(selectedDate)
    }
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.imagePlaceholder}>
          <Ionicons name="logo-twitter" size={60} color="#94A3B8" />
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>NOUVEL ENREGISTREMENT</Text>
        </View>
      </View>

      <View style={styles.form}>
        {/* Matricule */}
        <View style={styles.field}>
          <Text style={styles.label}>MATRICULE (ID) *</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Ex: SN-2024-008"
              placeholderTextColor="#94A3B8"
              value={matricule}
              onChangeText={setMatricule}
              autoCapitalize="characters"
            />
            <Ionicons name="pricetag" size={20} color="#94A3B8" />
          </View>
        </View>

        {/* Sexe */}
        <View style={styles.field}>
          <Text style={styles.label}>SEXE *</Text>
          <View style={styles.sexeRow}>
            <Pressable
              style={[styles.sexeBtn, sexe === 'M' && styles.sexeBtnActive]}
              onPress={() => setSexe('M')}
            >
              <Text style={[styles.sexeIcon, sexe === 'M' && styles.sexeIconActive]}>♂</Text>
              <Text style={[styles.sexeText, sexe === 'M' && styles.sexeTextActive]}>Mâle</Text>
            </Pressable>
            <Pressable
              style={[styles.sexeBtn, sexe === 'F' && styles.sexeBtnActive]}
              onPress={() => setSexe('F')}
            >
              <Text style={[styles.sexeIcon, sexe === 'F' && styles.sexeIconActive]}>♀</Text>
              <Text style={[styles.sexeText, sexe === 'F' && styles.sexeTextActive]}>Femelle</Text>
            </Pressable>
          </View>
        </View>

        {/* Race & Couleur - TextInput libre */}
        <View style={styles.row}>
          <View style={[styles.field, styles.half]}>
            <Text style={styles.label}>RACE *</Text>
            <TextInput
              style={[styles.input, styles.inputBox]}
              placeholder="Ex: Voyageur Belge"
              placeholderTextColor="#94A3B8"
              value={race}
              onChangeText={setRace}
            />
          </View>
          <View style={[styles.field, styles.half]}>
            <Text style={styles.label}>COULEUR</Text>
            <TextInput
              style={[styles.input, styles.inputBox]}
              placeholder="Ex: Bleu"
              placeholderTextColor="#94A3B8"
              value={couleur}
              onChangeText={setCouleur}
            />
          </View>
        </View>

        {/* Date de naissance */}
        <View style={styles.field}>
          <Text style={styles.label}>DATE DE NAISSANCE *</Text>
          <Pressable style={styles.inputWrapper} onPress={() => setShowDatePicker(true)}>
            <Text style={[styles.input, styles.dateText]}>
              {dateNaissance.toLocaleDateString('fr-FR')}
            </Text>
            <Ionicons name="calendar" size={20} color="#94A3B8" />
          </Pressable>
          {showDatePicker && (
            <DateTimePicker
              value={dateNaissance}
              mode="date"
              display="default"
              onChange={onDateChange}
              maximumDate={new Date()}
            />
          )}
        </View>

        {/* Poids */}
        <View style={styles.field}>
          <Text style={styles.label}>POIDS (g)</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Ex: 450"
              placeholderTextColor="#94A3B8"
              value={poids}
              onChangeText={setPoids}
              keyboardType="numeric"
            />
            <Text style={styles.unit}>g</Text>
          </View>
        </View>

        {/* Notes */}
        <View style={styles.field}>
          <Text style={styles.label}>NOTES (OPTIONNEL)</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            placeholder="Informations complémentaires, pedigree, santé..."
            placeholderTextColor="#94A3B8"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Submit */}
        <Pressable 
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]} 
          onPress={handleSubmit}
          disabled={loading}
        >
          <Ionicons name="save" size={20} color="white" />
          <Text style={styles.submitText}>
            {loading ? 'Enregistrement...' : 'Enregistrer le Pigeon'}
          </Text>
        </Pressable>

        <Text style={styles.footer}>
          Toutes les données seront synchronisées avec votre loft numérique.
        </Text>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0FDFA' },
  
  header: {
    margin: 20,
    height: 200,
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
  dateText: { color: '#1F2937' },
  unit: { fontSize: 14, color: '#94A3B8', fontWeight: '500' },

  textarea: {
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 16,
    height: 100,
    fontSize: 16,
  },

  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },

  sexeRow: { flexDirection: 'row', gap: 12 },
  sexeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingVertical: 14,
  },
  sexeBtnActive: {
    borderColor: '#0F766E',
    backgroundColor: '#F0FDFA',
  },
  sexeIcon: { fontSize: 20, color: '#9CA3AF' },
  sexeIconActive: { color: '#0F766E' },
  sexeText: { fontSize: 16, color: '#6B7280', fontWeight: '500' },
  sexeTextActive: { color: '#0F766E', fontWeight: '600' },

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