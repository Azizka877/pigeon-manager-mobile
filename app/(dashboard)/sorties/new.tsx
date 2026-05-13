import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform } from 'react-native'
import { useState } from 'react'
import { router } from 'expo-router'
import { useCreateSortie } from '@/hooks/useSorties'
import { usePigeons } from '@/hooks/usePigeons'
import DateTimePicker from '@react-native-community/datetimepicker'
import { Ionicons } from '@expo/vector-icons'
import type { Pigeon } from '@/types'

const TYPES = [
  { key: 'vente', label: 'Vente', icon: 'pricetag-outline', color: '#0F766E' },
  { key: 'deces', label: 'Décès', icon: 'heart-dislike-outline', color: '#DC2626' },
  { key: 'perte', label: 'Perte', icon: 'warning-outline', color: '#64748B' },
] as const

function PigeonSelector({
  selected,
  onSelect,
}: {
  selected: Pigeon | null
  onSelect: (pigeon: Pigeon | null) => void
}) {
  const [search, setSearch] = useState('')
  const [showList, setShowList] = useState(false)
  const { data: pigeons } = usePigeons()

  const filtered: Pigeon[] = (pigeons || []).filter((p: Pigeon) =>
    p.statut === 'actif' &&
    (!search || p.matricule.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <View style={styles.selectorSection}>
      {!selected ? (
        <>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={18} color="#94A3B8" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Rechercher par matricule..."
              placeholderTextColor="#94A3B8"
              value={search}
              onChangeText={setSearch}
              onFocus={() => setShowList(true)}
            />
          </View>

          {showList && filtered.length > 0 && (
            <View style={styles.dropdownList}>
              {filtered.map((pigeon: Pigeon) => (
                <Pressable
                  key={pigeon.id}
                  style={styles.dropdownItem}
                  onPress={() => {
                    onSelect(pigeon)
                    setShowList(false)
                    setSearch('')
                  }}
                >
                  <View style={styles.dropdownAvatar}>
                    <Ionicons name="cube-outline" size={20} color="#94A3B8" />
                  </View>
                  <View style={styles.dropdownItemContent}>
                    <Text style={styles.dropdownItemTitle}>{pigeon.matricule}</Text>
                    <Text style={styles.dropdownItemSub}>
                      {pigeon.race} {pigeon.couleur ? `- ${pigeon.couleur}` : ''} - {pigeon.sexe_display}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          )}

          {showList && search && filtered.length === 0 && (
            <View style={styles.emptyDropdown}>
              <Text style={styles.emptyText}>Aucun pigeon trouvé</Text>
            </View>
          )}

          {!showList && (
            <View style={styles.emptyPlaceholder}>
              <Text style={styles.emptyPlaceholderText}>Aucun pigeon sélectionné</Text>
            </View>
          )}
        </>
      ) : (
        <View style={styles.selectedCard}>
          <View style={styles.selectedAvatar}>
            <Ionicons name="cube-outline" size={24} color="#94A3B8" />
          </View>
          <View style={styles.selectedInfo}>
            <View style={styles.selectedTop}>
              <Text style={styles.selectedMatricule}>{selected.matricule}</Text>
              <Text style={styles.selectedSexe}>{selected.sexe_display}</Text>
            </View>
            <Text style={styles.selectedSub}>
              {selected.race} {selected.couleur ? `- ${selected.couleur}` : ''}
            </Text>
          </View>
          <Pressable onPress={() => onSelect(null)} style={styles.removeBtn}>
            <Ionicons name="close" size={20} color="#EF4444" />
          </Pressable>
        </View>
      )}
    </View>
  )
}

export default function NewSortieScreen() {
  const [pigeon, setPigeon] = useState<Pigeon | null>(null)
  const [typeSortie, setTypeSortie] = useState<'vente' | 'deces' | 'perte'>('vente')
  const [prix, setPrix] = useState('')
  const [dateSortie, setDateSortie] = useState(new Date())
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [acheteur, setAcheteur] = useState('')
  const [cause, setCause] = useState('')
  const [circonstances, setCirconstances] = useState('')
  const [notes, setNotes] = useState('')

  const { mutate: createSortie, isPending } = useCreateSortie()

  const handleSubmit = () => {
    if (!pigeon) {
      Alert.alert('Erreur', 'Veuillez sélectionner un pigeon')
      return
    }

    const payload: any = {
      pigeon: pigeon.id,
      type_sortie: typeSortie,
      date_sortie: dateSortie.toISOString().split('T')[0],
      notes: notes || undefined,
    }

    if (typeSortie === 'vente') {
      payload.prix = prix || undefined
      payload.acheteur = acheteur || undefined
    } else {
      payload.cause = cause || undefined
      payload.circonstances = circonstances || undefined
    }

    createSortie(payload, {
      onSuccess: () => {
        Alert.alert('Succès', 'La sortie a été déclarée')
        router.back()
      },
      onError: (error: any) => {
        Alert.alert('Erreur', error?.response?.data?.message || 'Impossible de déclarer la sortie')
      },
    })
  }

  const typeConfig = TYPES.find(t => t.key === typeSortie)!

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color="#0F766E" />
        </Pressable>
        <Text style={styles.title}>Sortie de pigeon</Text>
      </View>

      {/* Pigeon Selection */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>SÉLECTION DU PIGEON</Text>
        <PigeonSelector selected={pigeon} onSelect={setPigeon} />
      </View>

      {/* Type Selection */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>MOTIF DE SORTIE</Text>
        <View style={styles.typesList}>
          {TYPES.map((t) => (
            <Pressable
              key={t.key}
              style={[
                styles.typeRow,
                typeSortie === t.key && styles.typeRowActive,
                { borderColor: typeSortie === t.key ? t.color + '40' : '#E2E8F0' }
              ]}
              onPress={() => setTypeSortie(t.key)}
            >
              <View style={styles.typeLeft}>
                <Ionicons name={t.icon} size={20} color={typeSortie === t.key ? t.color : '#94A3B8'} />
                <Text style={[
                  styles.typeLabel,
                  typeSortie === t.key && { color: t.color, fontWeight: '700' }
                ]}>
                  {t.label}
                </Text>
              </View>
              <View style={[
                styles.radio,
                typeSortie === t.key && { borderColor: t.color, backgroundColor: t.color }
              ]}>
                {typeSortie === t.key && <View style={styles.radioInner} />}
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Fields */}
      <View style={styles.card}>
        <View style={styles.fieldsRow}>
          {typeSortie === 'vente' && (
            <View style={styles.fieldBlock}>
              <Text style={styles.fieldLabel}>PRIX (€)</Text>
              <TextInput
                style={styles.input}
                placeholder="0.00"
                placeholderTextColor="#94A3B8"
                value={prix}
                onChangeText={setPrix}
                keyboardType="decimal-pad"
              />
            </View>
          )}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>DATE</Text>
            <Pressable style={styles.dateField} onPress={() => setShowDatePicker(true)}>
              <Text style={styles.dateText}>
                {dateSortie.toLocaleDateString('fr-FR')}
              </Text>
              <Ionicons name="calendar" size={18} color="#64748B" />
            </Pressable>
            {showDatePicker && (
              <DateTimePicker
                value={dateSortie}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(e, d) => {
                  setShowDatePicker(false)
                  if (d) setDateSortie(d)
                }}
                maximumDate={new Date()}
              />
            )}
          </View>
        </View>

        {typeSortie === 'vente' && (
          <View style={[styles.fieldBlock, { marginTop: 12 }]}>
            <Text style={styles.fieldLabel}>NOM DE L'ACHETEUR</Text>
            <TextInput
              style={styles.input}
              placeholder="ex: Jean Dupont"
              placeholderTextColor="#94A3B8"
              value={acheteur}
              onChangeText={setAcheteur}
            />
          </View>
        )}

        {typeSortie !== 'vente' && (
          <>
            <View style={[styles.fieldBlock, { marginTop: 12 }]}>
              <Text style={styles.fieldLabel}>CAUSE</Text>
              <TextInput
                style={styles.input}
                placeholder="Cause du décès / perte..."
                placeholderTextColor="#94A3B8"
                value={cause}
                onChangeText={setCause}
              />
            </View>
            <View style={[styles.fieldBlock, { marginTop: 12 }]}>
              <Text style={styles.fieldLabel}>CIRCONSTANCES</Text>
              <TextInput
                style={styles.input}
                placeholder="Détails sur les circonstances..."
                placeholderTextColor="#94A3B8"
                value={circonstances}
                onChangeText={setCirconstances}
              />
            </View>
          </>
        )}
      </View>

      {/* Notes */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>OBSERVATIONS / CAUSES</Text>
        <TextInput
          style={styles.notesInput}
          placeholder="Détails supplémentaires sur la sortie..."
          placeholderTextColor="#94A3B8"
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />
      </View>

      {/* Info */}
      <View style={[styles.infoCard, styles.warningCard]}>
        <View style={styles.infoIconContainer}>
          <Ionicons name="information-circle-outline" size={24} color="#92400E" />
        </View>
        <View style={styles.infoContent}>
          <Text style={[styles.infoTitle, styles.warningTitle]}>
            Ce pigeon sera retiré de sa cage actuelle et marqué comme "Sorti". Cependant, ses données resteront accessibles dans l'historique de votre colombier pour préserver l'intégrité de vos arbres généalogiques.
          </Text>
        </View>
      </View>

      {/* Submit */}
      <Pressable
        style={[styles.submitBtn, (!pigeon || isPending) && styles.submitBtnDisabled]}
        onPress={handleSubmit}
        disabled={!pigeon || isPending}
      >
        <Text style={styles.submitText}>
          {isPending ? 'Traitement...' : 'Confirmer la Sortie'}
        </Text>
      </Pressable>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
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
    fontSize: 22,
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
  selectorSection: {
    gap: 8,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
    height: '100%',
  },
  dropdownList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    maxHeight: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dropdownAvatar: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  dropdownItemContent: {
    flex: 1,
  },
  dropdownItemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  dropdownItemSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  emptyDropdown: {
    padding: 16,
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyText: {
    fontSize: 14,
    color: '#94A3B8',
    fontStyle: 'italic',
  },
  emptyPlaceholder: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
  },
  emptyPlaceholderText: {
    fontSize: 14,
    color: '#94A3B8',
    fontStyle: 'italic',
  },
  selectedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  selectedAvatar: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  selectedInfo: {
    flex: 1,
  },
  selectedTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 2,
  },
  selectedMatricule: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  selectedSexe: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'uppercase',
  },
  selectedSub: {
    fontSize: 13,
    color: '#64748B',
  },
  removeBtn: {
    padding: 4,
  },
  typesList: {
    gap: 8,
  },
  typeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  typeRowActive: {
    backgroundColor: '#F0FDFA',
  },
  typeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  typeLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#475569',
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
  },
  fieldsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  fieldBlock: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    fontSize: 15,
    color: '#0F172A',
    height: 44,
  },
  dateField: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    height: 44,
  },
  dateText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  notesInput: {
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    fontSize: 14,
    color: '#0F172A',
    minHeight: 100,
    lineHeight: 20,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#CCFBF1',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#99F6E4',
    marginBottom: 12,
  },
  warningCard: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F766E',
    lineHeight: 20,
  },
  warningTitle: {
    color: '#92400E',
  },
  submitBtn: {
    marginHorizontal: 16,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0F766E',
    borderRadius: 12,
    marginBottom: 16,
  },
  submitBtnDisabled: {
    backgroundColor: '#94A3B8',
  },
  submitText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  bottomSpacer: {
    height: 32,
  },
})