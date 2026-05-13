import { View, Text, Pressable, StyleSheet, Alert } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { useState } from 'react'
import { usePigeons } from '@/hooks/usePigeons'
import { useCouples } from '@/hooks/useCouples'
import { useOccuperCage } from '@/hooks/useCages'
import { Ionicons } from '@expo/vector-icons'

type OccupationType = 'seul' | 'couple'

export default function OccuperCageScreen() {
  const { id, type } = useLocalSearchParams<{ id: string; type: OccupationType }>()
  const [selectedType, setSelectedType] = useState<OccupationType>(type || 'seul')
  const [selectedId, setSelectedId] = useState<string>('')

  const { data: pigeons } = usePigeons()
  const { data: couples } = useCouples()
  const occuperMutation = useOccuperCage()

  const availablePigeons = pigeons?.filter(p => p.statut === 'actif')
  const availableCouples = couples?.filter(c => c.statut === 'actif')

  const handleSubmit = async () => {
    if (!selectedId) {
      alert('Veuillez sélectionner un élément')
      return
    }

    try {
      await occuperMutation.mutateAsync({
        cageId: id,
        pigeonId: selectedType === 'seul' ? selectedId : undefined,
        coupleId: selectedType === 'couple' ? selectedId : undefined,
        type: selectedType,
      })
      router.back()
    } catch (err) {
      alert('Erreur lors de l\'affectation')
    }
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Affecter à la Cage</Text>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="close" size={28} color="#374151" />
        </Pressable>
      </View>

      {/* Type selector */}
      <View style={styles.typeRow}>
        <Pressable
          style={[styles.typeBtn, selectedType === 'seul' && styles.typeBtnActive]}
          onPress={() => {
            setSelectedType('seul')
            setSelectedId('')
          }}
        >
          <Ionicons 
            name="person" 
            size={20} 
            color={selectedType === 'seul' ? '#0F766E' : '#6B7280'} 
          />
          <Text style={[styles.typeText, selectedType === 'seul' && styles.typeTextActive]}>
            Pigeon seul
          </Text>
        </Pressable>
        <Pressable
          style={[styles.typeBtn, selectedType === 'couple' && styles.typeBtnActive]}
          onPress={() => {
            setSelectedType('couple')
            setSelectedId('')
          }}
        >
          <Ionicons 
            name="heart" 
            size={20} 
            color={selectedType === 'couple' ? '#0F766E' : '#6B7280'} 
          />
          <Text style={[styles.typeText, selectedType === 'couple' && styles.typeTextActive]}>
            Couple
          </Text>
        </Pressable>
      </View>

      {/* Liste */}
      <View style={styles.listContainer}>
        {selectedType === 'seul' ? (
          <>
            <Text style={styles.listTitle}>Pigeons disponibles ({availablePigeons?.length || 0})</Text>
            {availablePigeons?.map(pigeon => (
              <Pressable
                key={pigeon.id}
                style={[styles.itemCard, selectedId === pigeon.id && styles.itemCardActive]}
                onPress={() => setSelectedId(pigeon.id)}
              >
                <View style={[styles.itemIcon, { backgroundColor: pigeon.sexe === 'M' ? '#5EEAD4' : '#FDA4AF' }]}>
                  <Ionicons 
                    name={pigeon.sexe === 'M' ? 'male' : 'female'} 
                    size={20} 
                    color={pigeon.sexe === 'M' ? '#0F766E' : '#BE123C'} 
                  />
                </View>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemTitle}>{pigeon.matricule}</Text>
                  <Text style={styles.itemSubtitle}>{pigeon.race}, {pigeon.age} ans</Text>
                </View>
                {selectedId === pigeon.id && (
                  <Ionicons name="checkmark-circle" size={24} color="#0F766E" />
                )}
              </Pressable>
            ))}
          </>
        ) : (
          <>
            <Text style={styles.listTitle}>Couples disponibles ({availableCouples?.length || 0})</Text>
            {availableCouples?.map(couple => (
              <Pressable
                key={couple.id}
                style={[styles.itemCard, selectedId === couple.id && styles.itemCardActive]}
                onPress={() => setSelectedId(couple.id)}
              >
                <View style={[styles.itemIcon, { backgroundColor: '#F3E8FF' }]}>
                  <Ionicons name="heart" size={20} color="#7C3AED" />
                </View>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemTitle}>
                    {couple.male_details?.matricule} + {couple.femelle_details?.matricule}
                  </Text>
                  <Text style={styles.itemSubtitle}>
                    Depuis {new Date(couple.date_formation).toLocaleDateString('fr-FR')}
                  </Text>
                </View>
                {selectedId === couple.id && (
                  <Ionicons name="checkmark-circle" size={24} color="#0F766E" />
                )}
              </Pressable>
            ))}
          </>
        )}
      </View>

      {/* Submit */}
      <View style={styles.footer}>
        <Pressable 
          style={[styles.submitBtn, !selectedId && styles.submitBtnDisabled]} 
          onPress={handleSubmit}
          disabled={!selectedId}
        >
          <Text style={styles.submitText}>Confirmer l'affectation</Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: { fontSize: 22, fontWeight: '700', color: '#1F2937' },

  typeRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  typeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    paddingVertical: 14,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  typeBtnActive: {
    borderColor: '#0F766E',
    backgroundColor: '#F0FDFA',
  },
  typeText: { fontSize: 14, color: '#6B7280', fontWeight: '600' },
  typeTextActive: { color: '#0F766E' },

  listContainer: { flex: 1, paddingHorizontal: 20 },
  listTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
    letterSpacing: 1,
    marginBottom: 12,
    marginTop: 8,
  },

  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'white',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
  },
  itemCardActive: {
    borderColor: '#0F766E',
    backgroundColor: '#F0FDFA',
  },
  itemIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: { flex: 1 },
  itemTitle: { fontSize: 16, fontWeight: '600', color: '#1F2937' },
  itemSubtitle: { fontSize: 13, color: '#6B7280', marginTop: 2 },

  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  submitBtn: {
    backgroundColor: '#0F766E',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitBtnDisabled: { opacity: 0.4 },
  submitText: { color: 'white', fontSize: 16, fontWeight: '600' },
})