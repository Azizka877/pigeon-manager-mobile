import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert, Platform } from 'react-native'
import { useState } from 'react'
import { router } from 'expo-router'
import { useCreateCouple } from '@/hooks/useCouples'
import { usePigeons } from '@/hooks/usePigeons'
import { useCages } from '@/hooks/useCages'
import DateTimePicker from '@react-native-community/datetimepicker'
import { Ionicons } from '@expo/vector-icons'
import type { Pigeon, Cage } from '@/types'

function PigeonSelector({ 
  label, 
  selected, 
  onSelect, 
  filterSexe 
}: { 
  label: string
  selected: Pigeon | null
  onSelect: (pigeon: Pigeon | null) => void
  filterSexe: 'M' | 'F'
}) {
  const [search, setSearch] = useState('')
  const [showList, setShowList] = useState(false)
  const { data: pigeons } = usePigeons()

  const filtered = pigeons?.filter((p: Pigeon) => 
    p.sexe === filterSexe && 
    p.statut === 'actif' &&
    (!search || p.matricule.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <View style={styles.selectorSection}>
      <Text style={styles.selectorLabel}>{label}</Text>
      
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
          
          {showList && filtered && filtered.length > 0 && (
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
                  <Ionicons 
                    name={pigeon.sexe === 'M' ? 'male' : 'female'} 
                    size={16} 
                    color={pigeon.sexe === 'M' ? '#0D9488' : '#EC4899'} 
                  />
                  <View style={styles.dropdownItemText}>
                    <Text style={styles.dropdownItemMatricule}>{pigeon.matricule}</Text>
                    <Text style={styles.dropdownItemSub}>
                      {pigeon.race} {pigeon.couleur ? `- ${pigeon.couleur}` : ''}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
          
          {showList && search && (!filtered || filtered.length === 0) && (
            <View style={styles.emptyDropdown}>
              <Text style={styles.emptyText}>Aucun pigeon trouvé</Text>
            </View>
          )}
          
          {!showList && (
            <View style={styles.emptyPlaceholder}>
              <Text style={styles.emptyPlaceholderText}>
                Aucun {filterSexe === 'M' ? 'mâle' : 'femelle'} sélectionné
              </Text>
            </View>
          )}
        </>
      ) : (
        <View style={styles.selectedCard}>
          <View style={styles.selectedInfo}>
            <Ionicons 
              name={selected.sexe === 'M' ? 'male' : 'female'} 
              size={18} 
              color={selected.sexe === 'M' ? '#0D9488' : '#EC4899'} 
              style={styles.sexIcon}
            />
            <View>
              <Text style={styles.selectedMatricule}>{selected.matricule}</Text>
              <Text style={styles.selectedSub}>
                {selected.race}{selected.pere ? ` - Lignée ${selected.pere}` : ''}
              </Text>
            </View>
          </View>
          <Pressable onPress={() => onSelect(null)} style={styles.removeBtn}>
            <Ionicons name="close" size={20} color="#EF4444" />
          </Pressable>
        </View>
      )}
    </View>
  )
}

export default function NewCoupleScreen() {
  const [male, setMale] = useState<Pigeon | null>(null)
  const [female, setFemale] = useState<Pigeon | null>(null)
  const [dateUnion, setDateUnion] = useState(new Date())
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [cageId, setCageId] = useState<string | null>(null)
  const [showCageList, setShowCageList] = useState(false)
  const [notes, setNotes] = useState('')
  
  const { mutate: createCouple, isPending } = useCreateCouple()
  const { data: cages } = useCages()

  const availableCages = cages?.filter((c: Cage) => c.statut_actuel === 'libre')

  const selectedCage = cages?.find((c: Cage) => c.id === cageId)

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false)
    if (selectedDate) {
      setDateUnion(selectedDate)
    }
  }

  const handleSubmit = () => {
    if (!male || !female) {
      Alert.alert('Erreur', 'Veuillez sélectionner un mâle et une femelle')
      return
    }

    const payload = {
      male: male.id,
      femelle: female.id,
      date_formation: dateUnion.toISOString().split('T')[0],
      cage_id: cageId || undefined,
      notes: notes || undefined,
    }

    createCouple(payload as any, {
      onSuccess: () => {
        Alert.alert('Succès', 'Le couple a été formé avec succès')
        router.back()
      },
      onError: (error: any) => {
        Alert.alert('Erreur', error?.response?.data?.message || 'Impossible de former le couple')
      }
    })
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color="#0F766E" />
          <Text style={styles.backText}>Retour à la liste des couples</Text>
        </Pressable>
        <Text style={styles.title}>Former un Nouveau Couple</Text>
        <Text style={styles.subtitle}>Configurez une nouvelle union pour la saison de reproduction.</Text>
      </View>

      {/* Form Card */}
      <View style={styles.formCard}>
        {/* Male Selector */}
        <PigeonSelector
          label="MÂLE (DISPONIBLE)"
          selected={male}
          onSelect={setMale}
          filterSexe="M"
        />

        {/* Female Selector */}
        <PigeonSelector
          label="FEMELLE (DISPONIBLE)"
          selected={female}
          onSelect={setFemale}
          filterSexe="F"
        />

        <View style={styles.divider} />

        {/* Date Union */}
        <View style={styles.fieldSection}>
          <Text style={styles.fieldLabel}>DATE D'UNION</Text>
          <Pressable 
            style={styles.dateField} 
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar-outline" size={18} color="#64748B" />
            <Text style={styles.dateText}>
              {dateUnion.toLocaleDateString('fr-FR')}
            </Text>
            <Ionicons name="calendar" size={18} color="#64748B" style={styles.dateIconRight} />
          </Pressable>
          {showDatePicker && (
            <DateTimePicker
              value={dateUnion}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleDateChange}
              maximumDate={new Date()}
            />
          )}
        </View>

        {/* Cage Selection */}
        <View style={styles.fieldSection}>
          <Text style={styles.fieldLabel}>SÉLECTION DU CASIER</Text>
          {!selectedCage ? (
            <>
              <Pressable 
                style={styles.cageField} 
                onPress={() => setShowCageList(!showCageList)}
              >
                <Ionicons name="grid-outline" size={18} color="#64748B" />
                <Text style={styles.cagePlaceholder}>Sélectionner un casier...</Text>
                <Ionicons 
                  name={showCageList ? "chevron-up" : "chevron-down"} 
                  size={18} 
                  color="#64748B" 
                />
              </Pressable>
              
              {showCageList && availableCages && availableCages.length > 0 && (
                <View style={styles.cageDropdown}>
                  {availableCages.map((cage: Cage) => (
                    <Pressable
                      key={cage.id}
                      style={styles.cageItem}
                      onPress={() => {
                        setCageId(cage.id)
                        setShowCageList(false)
                      }}
                    >
                      <Text style={styles.cageItemText}>
                        {cage.nom || `Casier ${cage.numero}`}
                      </Text>
                      <Text style={styles.cageItemSub}>
                        {cage.superficie} • {cage.statut_actuel}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
              
              {showCageList && (!availableCages || availableCages.length === 0) && (
                <View style={styles.emptyDropdown}>
                  <Text style={styles.emptyText}>Aucun casier disponible</Text>
                </View>
              )}
            </>
          ) : (
            <View style={styles.selectedCageCard}>
              <View style={styles.selectedCageInfo}>
                <Ionicons name="grid" size={18} color="#0F766E" />
                <View>
                  <Text style={styles.selectedCageName}>
                    {selectedCage.nom || `Casier ${selectedCage.numero}`}
                  </Text>
                  <Text style={styles.selectedCageSub}>
                    {selectedCage.superficie}
                  </Text>
                </View>
              </View>
              <Pressable onPress={() => setCageId(null)} style={styles.removeBtn}>
                <Ionicons name="close" size={20} color="#EF4444" />
              </Pressable>
            </View>
          )}
        </View>

        {/* Notes */}
        <View style={styles.fieldSection}>
          <Text style={styles.fieldLabel}>NOTES DE REPRODUCTION</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="Observations particulières, objectifs de la lignée, état de santé..."
            placeholderTextColor="#94A3B8"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Pressable 
            style={styles.cancelBtn} 
            onPress={() => router.back()}
          >
            <Text style={styles.cancelText}>Annuler</Text>
          </Pressable>
          <Pressable 
            style={[styles.submitBtn, (!male || !female || isPending) && styles.submitBtnDisabled]} 
            onPress={handleSubmit}
            disabled={!male || !female || isPending}
          >
            <Ionicons name="heart" size={18} color="#FFFFFF" />
            <Text style={styles.submitText}>
              {isPending ? 'Formation...' : 'Former le Couple'}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Info Cards */}
      <View style={styles.infoCard}>
        <View style={styles.infoIconContainer}>
          <Ionicons name="information-circle-outline" size={24} color="#0F766E" />
        </View>
        <View style={styles.infoContent}>
          <Text style={styles.infoTitle}>Conseil d'éleveur</Text>
          <Text style={styles.infoText}>
            Assurez-vous que les deux partenaires ont terminé leur mue et présentent des signes de forme (œil vif, plumage soyeux) avant de les mettre en casier.
          </Text>
        </View>
      </View>

      <View style={[styles.infoCard, styles.warningCard]}>
        <View style={[styles.infoIconContainer, styles.warningIconContainer]}>
          <Ionicons name="stats-chart" size={24} color="#92400E" />
        </View>
        <View style={styles.infoContent}>
          <Text style={[styles.infoTitle, styles.warningTitle]}>
            Le coefficient de consanguinité de ce couple sera calculé automatiquement après la validation.
          </Text>
        </View>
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
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  backText: {
    fontSize: 14,
    color: '#0F766E',
    marginLeft: 4,
    fontWeight: '500',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0F172A',
    lineHeight: 34,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 6,
    lineHeight: 20,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  selectorSection: {
    marginBottom: 20,
  },
  selectorLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 10,
    letterSpacing: 0.5,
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
    marginTop: 8,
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
  dropdownItemText: {
    marginLeft: 10,
    flex: 1,
  },
  dropdownItemMatricule: {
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
    marginTop: 8,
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
    marginTop: 8,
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
    marginTop: 8,
  },
  selectedInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sexIcon: {
    marginRight: 10,
    backgroundColor: '#FFFFFF',
    padding: 6,
    borderRadius: 20,
  },
  selectedMatricule: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  selectedSub: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  removeBtn: {
    padding: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 20,
  },
  fieldSection: {
    marginBottom: 20,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  dateField: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  dateText: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
    marginLeft: 10,
  },
  dateIconRight: {
    marginLeft: 'auto',
  },
  cageField: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cagePlaceholder: {
    flex: 1,
    fontSize: 15,
    color: '#94A3B8',
    marginLeft: 10,
  },
  cageDropdown: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cageItem: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  cageItemText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  cageItemSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  selectedCageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0FDFA',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#CCFBF1',
  },
  selectedCageInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  selectedCageName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
    marginLeft: 10,
  },
  selectedCageSub: {
    fontSize: 13,
    color: '#64748B',
    marginLeft: 10,
    marginTop: 2,
  },
  notesInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    fontSize: 15,
    color: '#0F172A',
    minHeight: 100,
    lineHeight: 22,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  submitBtn: {
    flex: 1.5,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F766E',
    borderRadius: 12,
    gap: 8,
  },
  submitBtnDisabled: {
    backgroundColor: '#94A3B8',
  },
  submitText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#CCFBF1',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#99F6E4',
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
  warningIconContainer: {
    backgroundColor: '#FFFFFF',
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F766E',
    marginBottom: 4,
  },
  warningTitle: {
    color: '#92400E',
    marginBottom: 0,
  },
  infoText: {
    fontSize: 13,
    color: '#0F766E',
    lineHeight: 20,
  },
  bottomSpacer: {
    height: 32,
  },
})