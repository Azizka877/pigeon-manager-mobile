import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform } from 'react-native'
import { useState } from 'react'
import { router } from 'expo-router'
import { useCreateReproduction } from '@/hooks/useReproductions'
import { useCouples } from '@/hooks/useCouples'
import DateTimePicker from '@react-native-community/datetimepicker'
import { Ionicons } from '@expo/vector-icons'
import type { Couple } from '@/types'

function CoupleSelector({
  selected,
  onSelect,
}: {
  selected: Couple | null
  onSelect: (couple: Couple | null) => void
}) {
  const [search, setSearch] = useState('')
  const [showList, setShowList] = useState(false)
  const { data: couples } = useCouples()

  const filtered: Couple[] = (couples || []).filter((c: Couple) =>
    c.statut === 'actif' &&
    (!search ||
      c.male_details?.matricule.toLowerCase().includes(search.toLowerCase()) ||
      c.femelle_details?.matricule.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <View style={styles.selectorSection}>
      {!selected ? (
        <>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={18} color="#94A3B8" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Rechercher un couple..."
              placeholderTextColor="#94A3B8"
              value={search}
              onChangeText={setSearch}
              onFocus={() => setShowList(true)}
            />
          </View>

          {showList && filtered.length > 0 && (
            <View style={styles.dropdownList}>
              {filtered.map((couple: Couple) => (
                <Pressable
                  key={couple.id}
                  style={styles.dropdownItem}
                  onPress={() => {
                    onSelect(couple)
                    setShowList(false)
                    setSearch('')
                  }}
                >
                  <View style={styles.dropdownItemContent}>
                    <Text style={styles.dropdownItemTitle}>
                      {couple.male_details?.matricule || '—'} × {couple.femelle_details?.matricule || '—'}
                    </Text>
                    <Text style={styles.dropdownItemSub}>
                      {couple.male_details?.race} × {couple.femelle_details?.race}
                    </Text>
                  </View>
                  {/* {selected?.id === couple.id && (
                    <Ionicons name="checkmark-circle" size={20} color="#0F766E" />
                  )} */}
                </Pressable>
              ))}
            </View>
          )}

          {showList && search && filtered.length === 0 && (
            <View style={styles.emptyDropdown}>
              <Text style={styles.emptyText}>Aucun couple trouvé</Text>
            </View>
          )}

          {!showList && (
            <View style={styles.emptyPlaceholder}>
              <Text style={styles.emptyPlaceholderText}>Aucun couple sélectionné</Text>
            </View>
          )}
        </>
      ) : (
        <View style={styles.selectedCard}>
          <View style={styles.selectedInfo}>
            <Text style={styles.selectedTitle}>
              {selected.male_details?.matricule || '—'} × {selected.femelle_details?.matricule || '—'}
            </Text>
            <Text style={styles.selectedSub}>
              {selected.male_details?.race} × {selected.femelle_details?.race}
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

export default function NewReproductionScreen() {
  const [couple, setCouple] = useState<Couple | null>(null)
  const [datePonte, setDatePonte] = useState(new Date())
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [nombreOeufs, setNombreOeufs] = useState(2)
  const [notes, setNotes] = useState('')
  const [eclosionActive, setEclosionActive] = useState(false)
  const [dateEclosion, setDateEclosion] = useState<Date | null>(null)
  const [showEclosionPicker, setShowEclosionPicker] = useState(false)
  const [nombreJeunes, setNombreJeunes] = useState(0)

  const { mutate: createReproduction, isPending } = useCreateReproduction()

  const dateEclosionPrevue = new Date(datePonte)
  dateEclosionPrevue.setDate(dateEclosionPrevue.getDate() + 18)

  const joursRestants = Math.ceil(
    (dateEclosionPrevue.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  )

  const handleSubmit = () => {
    if (!couple) {
      Alert.alert('Erreur', 'Veuillez sélectionner un couple')
      return
    }

    const payload: any = {
      couple: couple.id,
      date_ponte: datePonte.toISOString().split('T')[0],
      nombre_oeufs: nombreOeufs,
      notes: notes || undefined,
    }

    if (eclosionActive && dateEclosion) {
      payload.date_eclosion = dateEclosion.toISOString().split('T')[0]
      payload.nombre_jeunes = nombreJeunes
    }

    createReproduction(payload, {
      onSuccess: () => {
        Alert.alert('Succès', 'La reproduction a été enregistrée')
        router.back()
      },
      onError: (error: any) => {
        Alert.alert('Erreur', error?.response?.data?.message || 'Impossible d\'enregistrer')
      },
    })
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color="#0F766E" />
        </Pressable>
        <Text style={styles.title}>Nouveau Suivi</Text>
      </View>

      {/* Couple Selection */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>SÉLECTION DU COUPLE</Text>
        <CoupleSelector selected={couple} onSelect={setCouple} />
      </View>

      {/* Dates & Oeufs */}
      <View style={styles.card}>
        <View style={styles.dateOeufsRow}>
          <View style={styles.dateBlock}>
            <Text style={styles.fieldLabel}>DATE DE PONTE</Text>
            <Pressable style={styles.dateField} onPress={() => setShowDatePicker(true)}>
              <Text style={styles.dateText}>
                {datePonte.toLocaleDateString('fr-FR')}
              </Text>
              <Ionicons name="calendar" size={18} color="#64748B" />
            </Pressable>
            {showDatePicker && (
              <DateTimePicker
                value={datePonte}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(e, d) => {
                  setShowDatePicker(false)
                  if (d) setDatePonte(d)
                }}
                maximumDate={new Date()}
              />
            )}
          </View>

          <View style={styles.oeufsBlock}>
            <Text style={styles.fieldLabel}>NOMBRE D'ŒUFS</Text>
            <View style={styles.oeufsControl}>
              <Pressable
                style={styles.oeufsBtn}
                onPress={() => setNombreOeufs(Math.max(1, nombreOeufs - 1))}
              >
                <Text style={styles.oeufsBtnText}>−</Text>
              </Pressable>
              <Text style={styles.oeufsValue}>{nombreOeufs}</Text>
              <Pressable
                style={styles.oeufsBtn}
                onPress={() => setNombreOeufs(Math.min(4, nombreOeufs + 1))}
              >
                <Text style={styles.oeufsBtnText}>+</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Éclosion prévue */}
        <View style={styles.previsionSection}>
          <Text style={styles.fieldLabel}>ÉCLOSION PRÉVUE (AUTO)</Text>
          <View style={styles.previsionBox}>
            <Ionicons name="calendar-outline" size={20} color="#0F766E" />
            <Text style={styles.previsionDate}>
              {dateEclosionPrevue.toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </Text>
            <Text style={styles.previsionJours}>J-{Math.max(0, joursRestants)}</Text>
          </View>
        </View>
      </View>

      {/* Éclosion Toggle */}
      <View style={[styles.card, eclosionActive && styles.cardActive]}>
        <View style={styles.toggleRow}>
          <View style={styles.toggleLeft}>
            <Ionicons name="egg-outline" size={22} color={eclosionActive ? '#92400E' : '#64748B'} />
            <Text style={[styles.toggleText, eclosionActive && styles.toggleTextActive]}>Éclosion</Text>
          </View>
          <Pressable
            style={[styles.toggle, eclosionActive && styles.toggleOn]}
            onPress={() => setEclosionActive(!eclosionActive)}
          >
            <View style={[styles.toggleCircle, eclosionActive && styles.toggleCircleOn]} />
          </Pressable>
        </View>

        {eclosionActive && (
          <View style={styles.eclosionForm}>
            <Text style={styles.fieldLabel}>BAGUES DES PIGEONNEAUX</Text>
            <View style={styles.jeunesList}>
              {Array.from({ length: nombreJeunes }).map((_, i) => (
                <View key={i} style={styles.jeuneRow}>
                  <View style={styles.jeuneNumber}>
                    <Text style={styles.jeuneNumberText}>{i + 1}</Text>
                  </View>
                  <TextInput
                    style={styles.jeuneInput}
                    placeholder="FR-2024-000000"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
              ))}
              <Pressable
                style={styles.addJeuneBtn}
                onPress={() => setNombreJeunes(Math.min(nombreOeufs, nombreJeunes + 1))}
              >
                <Ionicons name="add" size={18} color="#0F766E" />
                <Text style={styles.addJeuneText}>Ajouter un pigeonneau</Text>
              </Pressable>
            </View>

            <Text style={[styles.fieldLabel, { marginTop: 16 }]}>DATE D'ÉCLOSION RÉELLE</Text>
            <Pressable
              style={styles.dateField}
              onPress={() => setShowEclosionPicker(true)}
            >
              <Text style={styles.dateText}>
                {dateEclosion
                  ? dateEclosion.toLocaleDateString('fr-FR')
                  : 'Sélectionner une date...'
                }
              </Text>
              <Ionicons name="calendar" size={18} color="#64748B" />
            </Pressable>
            {showEclosionPicker && (
              <DateTimePicker
                value={dateEclosion || new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(e, d) => {
                  setShowEclosionPicker(false)
                  if (d) setDateEclosion(d)
                }}
              />
            )}
          </View>
        )}
      </View>

      {/* Notes */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>NOTES</Text>
        <TextInput
          style={styles.notesInput}
          placeholder="Observations, état des œufs..."
          placeholderTextColor="#94A3B8"
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />
      </View>

      {/* Submit */}
      <Pressable
        style={[styles.submitBtn, (!couple || isPending) && styles.submitBtnDisabled]}
        onPress={handleSubmit}
        disabled={!couple || isPending}
      >
        <Ionicons name="save-outline" size={20} color="#FFFFFF" />
        <Text style={styles.submitText}>
          {isPending ? 'Enregistrement...' : 'Enregistrer la Reproduction'}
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
  cardActive: {
    borderColor: '#FDBA74',
    borderLeftWidth: 4,
    borderLeftColor: '#EA580C',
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
    justifyContent: 'space-between',
    backgroundColor: '#F0FDFA',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#CCFBF1',
  },
  selectedInfo: {
    flex: 1,
  },
  selectedTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F766E',
  },
  selectedSub: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  removeBtn: {
    padding: 4,
  },
  dateOeufsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  dateBlock: {
    flex: 1.2,
  },
  oeufsBlock: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 8,
    letterSpacing: 0.5,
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
  oeufsControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    height: 44,
    overflow: 'hidden',
  },
  oeufsBtn: {
    width: 44,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E2E8F0',
  },
  oeufsBtnText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#64748B',
  },
  oeufsValue: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
    color: '#0F766E',
  },
  previsionSection: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 16,
  },
  previsionBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#CCFBF1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#99F6E4',
  },
  previsionDate: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#0F766E',
  },
  previsionJours: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F766E',
    opacity: 0.7,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  toggleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748B',
  },
  toggleTextActive: {
    color: '#92400E',
  },
  toggle: {
    width: 52,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#CBD5E1',
    padding: 2,
  },
  toggleOn: {
    backgroundColor: '#EA580C',
  },
  toggleCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  toggleCircleOn: {
    marginLeft: 'auto',
  },
  eclosionForm: {
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 16,
  },
  jeunesList: {
    gap: 8,
  },
  jeuneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  jeuneNumber: {
    width: 40,
    height: 44,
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
  jeuneInput: {
    flex: 1,
    height: 44,
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#0F172A',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  addJeuneBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  addJeuneText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F766E',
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
    minHeight: 80,
    lineHeight: 20,
  },
  submitBtn: {
    marginHorizontal: 16,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F766E',
    borderRadius: 12,
    gap: 10,
    marginTop: 8,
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