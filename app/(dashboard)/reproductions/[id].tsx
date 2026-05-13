import { View, Text, Pressable, ScrollView, StyleSheet, Alert, ActivityIndicator } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { useReproduction, useUpdateReproduction, useDeleteReproduction } from '@/hooks/useReproductions'
import { useCouples } from '@/hooks/useCouples'
import { Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import DateTimePicker from '@react-native-community/datetimepicker'
import { Platform } from 'react-native'
import type { Reproduction, Couple } from '@/types'

export default function ReproductionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: reproduction, isLoading } = useReproduction(id)
  const { data: couples } = useCouples()
  const { mutate: updateReproduction } = useUpdateReproduction()
  const { mutate: deleteReproduction } = useDeleteReproduction()

  const [showDatePicker, setShowDatePicker] = useState(false)
  const [showEclosionPicker, setShowEclosionPicker] = useState(false)

  const couple = couples?.find((c: Couple) => c.id === reproduction?.couple)

  const handleDelete = () => {
    Alert.alert(
      'Confirmer la suppression',
      'Voulez-vous vraiment supprimer cette reproduction ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            deleteReproduction(id, {
              onSuccess: () => router.back(),
            })
          },
        },
      ]
    )
  }

  const handleUpdateEclosion = (date: Date) => {
    updateReproduction({
      id,
      data: {
        date_eclosion: date.toISOString().split('T')[0],
      },
    })
    setShowEclosionPicker(false)
  }

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0F766E" />
      </View>
    )
  }

  if (!reproduction) return null

  const isEclos = !!reproduction.date_eclosion
  const status = isEclos 
    ? (reproduction.nombre_jeunes > 0 ? 'eclos' : 'echec') 
    : 'en_cours'

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color="#0F766E" />
        </Pressable>
        <Text style={styles.title}>Détail Reproduction</Text>
      </View>

      {/* Couple Card */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>COUPLE</Text>
        <View style={styles.coupleRow}>
          <View style={[styles.pigeonTag, styles.pigeonTagMale]}>
            <Ionicons name="male" size={14} color="#0D9488" />
            <Text style={styles.pigeonTagText}>
              {couple?.male_details?.matricule || '—'}
            </Text>
          </View>
          <Text style={styles.cross}>×</Text>
          <View style={[styles.pigeonTag, styles.pigeonTagFemale]}>
            <Ionicons name="female" size={14} color="#EC4899" />
            <Text style={styles.pigeonTagText}>
              {couple?.femelle_details?.matricule || '—'}
            </Text>
          </View>
        </View>
      </View>

      {/* Dates Card */}
      <View style={styles.card}>
        <View style={styles.dateRow}>
          <View style={styles.dateBlock}>
            <Text style={styles.dateLabel}>DATE DE PONTE</Text>
            <Pressable 
              style={styles.dateValueBox}
              onPress={() => setShowDatePicker(true)}
            >
              <Ionicons name="calendar-outline" size={16} color="#64748B" />
              <Text style={styles.dateValue}>
                {new Date(reproduction.date_ponte).toLocaleDateString('fr-FR')}
              </Text>
            </Pressable>
            {showDatePicker && (
              <DateTimePicker
                value={new Date(reproduction.date_ponte)}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(e, d) => {
                  setShowDatePicker(false)
                  if (d) updateReproduction({ id, data: { date_ponte: d.toISOString().split('T')[0] } })
                }}
              />
            )}
          </View>

          <View style={styles.dateBlock}>
            <Text style={styles.dateLabel}>NOMBRE D'ŒUFS</Text>
            <View style={styles.oeufsBox}>
              <Text style={styles.oeufsValue}>{reproduction.nombre_oeufs}</Text>
            </View>
          </View>
        </View>

        {/* Éclosion */}
        <View style={styles.eclosionSection}>
          <Text style={styles.dateLabel}>ÉCLOSION</Text>
          {reproduction.date_eclosion ? (
            <View style={styles.eclosionBox}>
              <Ionicons name="checkmark-circle" size={20} color="#0F766E" />
              <Text style={styles.eclosionText}>
                {new Date(reproduction.date_eclosion).toLocaleDateString('fr-FR')}
              </Text>
              <Text style={styles.eclosionSub}>
                {reproduction.nombre_jeunes} jeune{reproduction.nombre_jeunes > 1 ? 's' : ''}
              </Text>
            </View>
          ) : (
            <Pressable 
              style={styles.addEclosionBtn}
              onPress={() => setShowEclosionPicker(true)}
            >
              <Ionicons name="add-circle-outline" size={20} color="#0F766E" />
              <Text style={styles.addEclosionText}>Ajouter la date d'éclosion</Text>
            </Pressable>
          )}
          {showEclosionPicker && (
            <DateTimePicker
              value={new Date()}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(e, d) => d && handleUpdateEclosion(d)}
            />
          )}
        </View>
      </View>

      {/* Notes */}
      {reproduction.notes && (
        <View style={styles.card}>
          <Text style={styles.cardLabel}>NOTES</Text>
          <Text style={styles.notesText}>{reproduction.notes}</Text>
        </View>
      )}

      {/* Jeunes */}
      {reproduction.jeunes && reproduction.jeunes.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardLabel}>JEUNES ({reproduction.jeunes.length})</Text>
          {reproduction.jeunes.map((jeuneId: string, index: number) => (
            <View key={jeuneId} style={styles.jeuneRow}>
              <View style={styles.jeuneNumber}>
                <Text style={styles.jeuneNumberText}>{index + 1}</Text>
              </View>
              <Text style={styles.jeuneId}>{jeuneId}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Actions */}
      <View style={styles.actions}>
        <Pressable style={styles.deleteBtn} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={18} color="#DC2626" />
          <Text style={styles.deleteText}>Supprimer</Text>
        </Pressable>
      </View>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F172A',
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  coupleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pigeonTag: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pigeonTagMale: {
    borderColor: '#CCFBF1',
    backgroundColor: '#F0FDFA',
  },
  pigeonTagFemale: {
    borderColor: '#FCE7F3',
    backgroundColor: '#FDF2F8',
  },
  pigeonTagText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  cross: {
    fontSize: 16,
    color: '#94A3B8',
    fontWeight: '600',
  },
  dateRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  dateBlock: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  dateValueBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  dateValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  oeufsBox: {
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  oeufsValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F766E',
  },
  eclosionSection: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 16,
  },
  eclosionBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F0FDFA',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#CCFBF1',
  },
  eclosionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F766E',
    flex: 1,
  },
  eclosionSub: {
    fontSize: 12,
    color: '#64748B',
  },
  addEclosionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F0FDFA',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#CCFBF1',
    borderStyle: 'dashed',
  },
  addEclosionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F766E',
  },
  notesText: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 22,
  },
  jeuneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  jeuneNumber: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  jeuneNumberText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748B',
  },
  jeuneId: {
    fontSize: 14,
    color: '#0F172A',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  actions: {
    paddingHorizontal: 16,
    marginTop: 8,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  deleteText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#DC2626',
  },
  bottomSpacer: {
    height: 32,
  },
})