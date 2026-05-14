import { View, Text, ScrollView, Pressable, StyleSheet, Image } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { usePigeon, usePigeonEvents } from '@/hooks/usePigeons'
import { useState } from 'react'
import { Ionicons } from '@expo/vector-icons'

type TabType = 'genealogie' | 'palmares' | 'sante'

function InfoRow({ label, value, icon, color = '#0F766E' }: { 
  label: string
  value: string
  icon: keyof typeof Ionicons.glyphMap
  color?: string 
}) {
  return (
    <View style={styles.infoRow}>
      <View style={[styles.infoIcon, { backgroundColor: color + '15' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <View>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={[styles.infoValue, { color }]}>{value}</Text>
      </View>
    </View>
  )
}

function GenealogieTab({ pigeon }: { pigeon: any }) {
  return (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Arbre Généalogique</Text>
      
      {/* 🔗 BOUTON PEDIGREE COMPLET */}
      <Pressable 
        style={styles.pedigreeBtn}
        onPress={() => router.push(`/pigeons/${pigeon.id}/pedigree`)}
      >
        <Ionicons name="leaf-outline" size={22} color="#0F766E" />
        <View style={styles.pedigreeBtnText}>
          <Text style={styles.pedigreeBtnTitle}>Voir le Pedigree complet</Text>
          <Text style={styles.pedigreeBtnSub}>3 générations + descendants</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#0F766E" />
      </Pressable>

      {/* Père */}
      {pigeon.pere ? (
        <View style={styles.parentCard}>
          <View style={[styles.parentIcon, { backgroundColor: '#0F766E' }]}>
            <Ionicons name="male" size={20} color="white" />
          </View>
          <View>
            <Text style={styles.parentLabel}>PÈRE</Text>
            <Text style={styles.parentValue}>{pigeon.pere}</Text>
          </View>
        </View>
      ) : (
        <View style={styles.parentCard}>
          <View style={[styles.parentIcon, { backgroundColor: '#CBD5E1' }]}>
            <Ionicons name="male" size={20} color="white" />
          </View>
          <Text style={styles.parentEmpty}>Père non renseigné</Text>
        </View>
      )}

      {/* Mère */}
      {pigeon.mere ? (
        <View style={styles.parentCard}>
          <View style={[styles.parentIcon, { backgroundColor: '#C2410C' }]}>
            <Ionicons name="female" size={20} color="white" />
          </View>
          <View>
            <Text style={styles.parentLabel}>MÈRE</Text>
            <Text style={styles.parentValue}>{pigeon.mere}</Text>
          </View>
        </View>
      ) : (
        <View style={styles.parentCard}>
          <View style={[styles.parentIcon, { backgroundColor: '#CBD5E1' }]}>
            <Ionicons name="female" size={20} color="white" />
          </View>
          <Text style={styles.parentEmpty}>Mère non renseignée</Text>
        </View>
      )}

      {/* Sujet actuel */}
      <View style={styles.currentSubject}>
        <Text style={styles.currentLabel}>SUJET ACTUEL</Text>
        <Text style={styles.currentValue}>{pigeon.matricule}</Text>
        {pigeon.notes && (
          <Text style={styles.currentNote}>"{pigeon.notes}"</Text>
        )}
      </View>
    </View>
  )
}

function SanteTab({ pigeonId }: { pigeonId: string }) {
  const { data: events } = usePigeonEvents(pigeonId)

  return (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Historique Santé</Text>
      
      {events?.map(event => (
        <View key={event.id} style={styles.eventCard}>
          <View style={styles.eventHeader}>
            <View style={[styles.eventDot, { 
              backgroundColor: 
                event.type === 'medical' ? '#EF4444' :
                event.type === 'vaccination' ? '#22C55E' :
                event.type === 'reproduction' ? '#8B5CF6' :
                event.type === 'concours' ? '#F59E0B' : '#6B7280'
            }]} />
            <Text style={styles.eventType}>{event.type}</Text>
            <Text style={styles.eventDate}>{event.date}</Text>
          </View>
          <Text style={styles.eventDesc}>{event.description}</Text>
        </View>
      ))}

      {(!events || events.length === 0) && (
        <View style={styles.emptyTab}>
          <Ionicons name="medical" size={48} color="#CBD5E1" />
          <Text style={styles.emptyText}>Aucun événement santé</Text>
        </View>
      )}
    </View>
  )
}

function PalmaresTab() {
  return (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Palmarès</Text>
      <View style={styles.emptyTab}>
        <Ionicons name="trophy" size={48} color="#CBD5E1" />
        <Text style={styles.emptyText}>Palmarès à venir</Text>
      </View>
    </View>
  )
}

export default function PigeonDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: pigeon, isLoading } = usePigeon(id)
  const [activeTab, setActiveTab] = useState<TabType>('genealogie')

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Ionicons name="cube-outline" size={48} color="#CBD5E1" />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    )
  }

  if (!pigeon) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle" size={48} color="#EF4444" />
        <Text style={styles.errorText}>Pigeon non trouvé</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header Image */}
        <View style={styles.imageContainer}>
          <View style={[styles.imagePlaceholder, { backgroundColor: '#E2E8F0' }]}>
            <Ionicons name="cube-outline" size={80} color="#94A3B8" />
          </View>
          <View style={styles.matriculeOverlay}>
            <Text style={styles.matriculeText}>{pigeon.matricule}</Text>
          </View>
        </View>

        {/* Infos principales */}
        <View style={styles.infoSection}>
          <InfoRow label="RACE" value={pigeon.race} icon="flag" />
          <InfoRow label="COULEUR" value={pigeon.couleur || 'Non renseigné'} icon="color-palette" />
          <InfoRow 
            label="SEXE" 
            value={pigeon.sexe === 'M' ? '♂ Mâle' : '♀ Femelle'} 
            icon={pigeon.sexe === 'M' ? 'male' : 'female'}
            color={pigeon.sexe === 'M' ? '#0F766E' : '#C2410C'}
          />
        </View>

        {/* Cards info */}
        <View style={styles.cardsSection}>
          <View style={[styles.infoCard, { backgroundColor: '#F0FDFA' }]}>
            <Ionicons name="calendar" size={24} color="#0F766E" />
            <Text style={styles.cardLabel}>ÂGE</Text>
            <Text style={styles.cardValue}>{pigeon.age} ans</Text>
          </View>
          
          <View style={[styles.infoCard, { backgroundColor: '#ECFDF5' }]}>
            <Ionicons name="pulse" size={24} color="#059669" />
            <Text style={styles.cardLabel}>STATUT</Text>
            <Text style={[styles.cardValue, { color: '#059669' }]}>{pigeon.statut_display}</Text>
          </View>
          
          <View style={[styles.infoCard, { backgroundColor: '#FFF7ED' }]}>
            <Ionicons name="cube" size={24} color="#C2410C" />
            <Text style={styles.cardLabel}>CAGE</Text>
            <Text style={[styles.cardValue, { color: '#C2410C' }]}>A03</Text>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <Pressable 
            style={[styles.tab, activeTab === 'genealogie' && styles.tabActive]}
            onPress={() => setActiveTab('genealogie')}
          >
            <Text style={[styles.tabText, activeTab === 'genealogie' && styles.tabTextActive]}>
              Généalogie
            </Text>
          </Pressable>
          <Pressable 
            style={[styles.tab, activeTab === 'palmares' && styles.tabActive]}
            onPress={() => setActiveTab('palmares')}
          >
            <Text style={[styles.tabText, activeTab === 'palmares' && styles.tabTextActive]}>
              Palmarès
            </Text>
          </Pressable>
          <Pressable 
            style={[styles.tab, activeTab === 'sante' && styles.tabActive]}
            onPress={() => setActiveTab('sante')}
          >
            <Text style={[styles.tabText, activeTab === 'sante' && styles.tabTextActive]}>
              Santé
            </Text>
          </Pressable>
        </View>

        {/* Tab Content */}
        {activeTab === 'genealogie' && <GenealogieTab pigeon={pigeon} />}
        {activeTab === 'palmares' && <PalmaresTab />}
        {activeTab === 'sante' && <SanteTab pigeonId={id} />}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* FAB Edit */}
      <Pressable style={styles.fab}>
        <Ionicons name="create" size={24} color="white" />
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: '#94A3B8', fontSize: 16 },
  errorText: { color: '#EF4444', fontSize: 16 },

  imageContainer: { 
    position: 'relative', 
    height: 280,
    backgroundColor: '#F1F5F9',
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  matriculeOverlay: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    backgroundColor: '#0F766E',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  matriculeText: { color: 'white', fontWeight: '700', fontSize: 14 },

  infoSection: { padding: 20, gap: 16 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoLabel: { fontSize: 11, color: '#94A3B8', fontWeight: '600', letterSpacing: 1 },
  infoValue: { fontSize: 16, fontWeight: '600', marginTop: 2 },

  cardsSection: { 
    flexDirection: 'row', 
    gap: 12, 
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  infoCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  cardLabel: { fontSize: 10, color: '#64748B', fontWeight: '600', letterSpacing: 1 },
  cardValue: { fontSize: 16, fontWeight: '700', color: '#1E293B' },

  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    marginHorizontal: 20,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#0F766E',
  },
  tabText: { fontSize: 14, color: '#64748B', fontWeight: '500' },
  tabTextActive: { color: '#0F766E', fontWeight: '600' },

  tabContent: { padding: 20 },
  tabTitle: { fontSize: 18, fontWeight: '700', color: '#1E293B', marginBottom: 16 },

  // 🔗 NOUVEAU : Bouton Pedigree
  pedigreeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F0FDFA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#CCFBF1',
  },
  pedigreeBtnText: {
    flex: 1,
  },
  pedigreeBtnTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F766E',
  },
  pedigreeBtnSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },

  parentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  parentIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  parentLabel: { fontSize: 10, color: '#94A3B8', fontWeight: '600', letterSpacing: 1 },
  parentValue: { fontSize: 15, fontWeight: '600', color: '#1E293B', marginTop: 2 },
  parentEmpty: { fontSize: 14, color: '#94A3B8' },

  currentSubject: {
    borderWidth: 2,
    borderColor: '#0F766E',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginTop: 8,
  },
  currentLabel: { fontSize: 10, color: '#94A3B8', fontWeight: '600', letterSpacing: 1 },
  currentValue: { fontSize: 20, fontWeight: '700', color: '#1E293B', marginTop: 4 },
  currentNote: { fontSize: 14, color: '#64748B', fontStyle: 'italic', marginTop: 4 },

  eventCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  eventHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  eventDot: { width: 8, height: 8, borderRadius: 4 },
  eventType: { fontSize: 13, fontWeight: '600', color: '#374151', flex: 1 },
  eventDate: { fontSize: 12, color: '#94A3B8' },
  eventDesc: { fontSize: 14, color: '#4B5563', lineHeight: 20 },

  emptyTab: { alignItems: 'center', paddingVertical: 40, gap: 12 },
  emptyText: { fontSize: 14, color: '#94A3B8' },

  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#0F766E',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F766E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
})