import { View, Text, ScrollView, StyleSheet, ActivityIndicator, Pressable } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { usePigeonGenealogy } from '@/hooks/useGenealogy'
import { Ionicons } from '@expo/vector-icons'
import type { Pigeon } from '@/types'

function CartePigeon({ 
  pigeon, 
  estPrincipal = false,
  estPetit = false,
  onPress,
}: { 
  pigeon: Pigeon | null | undefined
  estPrincipal?: boolean
  estPetit?: boolean
  onPress?: () => void
}) {
  if (!pigeon) {
    return (
      <View style={[
        styles.carte,
        styles.carteInconnue,
        estPrincipal && styles.cartePrincipale,
        estPetit && styles.cartePetite,
      ]}>
        <Text style={styles.inconnuText}>Inconnu</Text>
      </View>
    )
  }

  return (
    <Pressable 
      style={[
        styles.carte,
        estPrincipal && styles.cartePrincipale,
        estPetit && styles.cartePetite,
        { borderColor: pigeon.sexe === 'M' ? '#3B82F6' : '#EC4899' }
      ]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={[
        styles.sexeBadge,
        { backgroundColor: pigeon.sexe === 'M' ? '#DBEAFE' : '#FCE7F3' }
      ]}>
        <Text style={{ 
          color: pigeon.sexe === 'M' ? '#3B82F6' : '#EC4899',
          fontWeight: '700',
          fontSize: 16 
        }}>
          {pigeon.sexe === 'M' ? '♂' : '♀'}
        </Text>
      </View>
      
      <Text style={[
        styles.matricule,
        estPrincipal && styles.matriculePrincipal
      ]} numberOfLines={1}>
        {pigeon.matricule}
      </Text>
      
      <Text style={styles.race} numberOfLines={1}>
        {pigeon.race}
      </Text>

      {estPrincipal && (
        <View style={styles.badgeSujet}>
          <Text style={styles.badgeSujetText}>SUJET</Text>
        </View>
      )}
    </Pressable>
  )
}

function Connecteur({ type }: { type: 'vertical' | 'horizontal' | 'tee' | 'corner-left' | 'corner-right' }) {
  return (
    <View style={styles.connecteurContainer}>
      {type === 'vertical' && <View style={styles.ligneVerticale} />}
      {type === 'horizontal' && <View style={styles.ligneHorizontale} />}
      {type === 'tee' && (
        <>
          <View style={styles.ligneVerticale} />
          <View style={[styles.ligneHorizontale, { position: 'absolute', top: 0 }]} />
        </>
      )}
      {(type === 'corner-left' || type === 'corner-right') && (
        <>
          <View style={[styles.ligneVerticale, { height: '50%', alignSelf: type === 'corner-left' ? 'flex-end' : 'flex-start' }]} />
          <View style={[styles.ligneHorizontale, { position: 'absolute', top: '50%' }]} />
        </>
      )}
    </View>
  )
}

export default function PedigreeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { pigeon, pere, mere, grandsParents, enfants, isLoading } = usePigeonGenealogy(id)

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0F766E" />
      </View>
    )
  }

  if (!pigeon) return null

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color="#0F766E" />
        </Pressable>
        <View>
          <Text style={styles.title}>Pedigree</Text>
          <Text style={styles.subtitle}>{pigeon.matricule}</Text>
        </View>
      </View>

      {/* Arbre généalogique */}
      <View style={styles.arbre}>
        {/* Niveau 2 - Grands-parents */}
        <View style={styles.niveau}>
          <View style={styles.groupeParents}>
            <CartePigeon 
              pigeon={grandsParents.pp} 
              estPetit
              onPress={grandsParents.pp ? () => router.push(`/pigeons/${grandsParents.pp!.id}`) : undefined}
            />
            <CartePigeon 
              pigeon={grandsParents.pm} 
              estPetit
              onPress={grandsParents.pm ? () => router.push(`/pigeons/${grandsParents.pm!.id}`) : undefined}
            />
          </View>
          <View style={styles.groupeParents}>
            <CartePigeon 
              pigeon={grandsParents.mp} 
              estPetit
              onPress={grandsParents.mp ? () => router.push(`/pigeons/${grandsParents.mp!.id}`) : undefined}
            />
            <CartePigeon 
              pigeon={grandsParents.mm} 
              estPetit
              onPress={grandsParents.mm ? () => router.push(`/pigeons/${grandsParents.mm!.id}`) : undefined}
            />
          </View>
        </View>

        {/* Connecteurs niveau 2 → 1 */}
        <View style={styles.niveauConnecteurs}>
          <View style={styles.connecteurGroupe}>
            <Connecteur type="corner-right" />
            <Connecteur type="corner-left" />
          </View>
          <View style={styles.connecteurGroupe}>
            <Connecteur type="corner-right" />
            <Connecteur type="corner-left" />
          </View>
        </View>

        {/* Niveau 1 - Parents */}
        <View style={styles.niveau}>
          <View style={styles.groupeParents}>
            <CartePigeon 
              pigeon={pere} 
              onPress={pere ? () => router.push(`/pigeons/${pere.id}`) : undefined}
            />
          </View>
          <View style={styles.groupeParents}>
            <CartePigeon 
              pigeon={mere} 
              onPress={mere ? () => router.push(`/pigeons/${mere.id}`) : undefined}
            />
          </View>
        </View>

        {/* Connecteur niveau 1 → 0 */}
        <View style={styles.niveauConnecteurs}>
          <Connecteur type="tee" />
        </View>

        {/* Niveau 0 - Sujet */}
        <View style={styles.niveau}>
          <CartePigeon pigeon={pigeon} estPrincipal />
        </View>
      </View>

      {/* Descendants */}
      {enfants.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Descendants ({enfants.length})</Text>
          <View style={styles.enfantsList}>
            {enfants.map((enfant: Pigeon) => (
              <Pressable
                key={enfant.id}
                style={styles.enfantCard}
                onPress={() => router.push(`/pigeons/${enfant.id}`)}
              >
                <View style={[
                  styles.enfantSexe,
                  { backgroundColor: enfant.sexe === 'M' ? '#DBEAFE' : '#FCE7F3' }
                ]}>
                  <Text style={{ 
                    color: enfant.sexe === 'M' ? '#3B82F6' : '#EC4899',
                    fontWeight: '700'
                  }}>
                    {enfant.sexe === 'M' ? '♂' : '♀'}
                  </Text>
                </View>
                <View style={styles.enfantInfo}>
                  <Text style={styles.enfantMatricule}>{enfant.matricule}</Text>
                  <Text style={styles.enfantRace}>{enfant.race}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
              </Pressable>
            ))}
          </View>
        </View>
      )}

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
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
  },
  arbre: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    gap: 0,
  },
  niveau: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-start',
    gap: 16,
  },
  groupeParents: {
    flexDirection: 'row',
    gap: 8,
    flex: 1,
    justifyContent: 'center',
  },
  niveauConnecteurs: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    height: 40,
  },
  connecteurGroupe: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'center',
    gap: 8,
  },
  connecteurContainer: {
    width: 80,
    height: 40,
    position: 'relative',
  },
  ligneVerticale: {
    width: 2,
    height: '100%',
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
  },
  ligneHorizontale: {
    height: 2,
    width: '100%',
    backgroundColor: '#CBD5E1',
  },
  carte: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    width: 120,
    minHeight: 80,
  },
  cartePrincipale: {
    width: 160,
    padding: 16,
    borderColor: '#0F766E',
    backgroundColor: '#F0FDFA',
  },
  cartePetite: {
    width: 90,
    padding: 8,
  },
  carteInconnue: {
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    minHeight: 80,
  },
  inconnuText: {
    color: '#94A3B8',
    fontSize: 12,
    fontStyle: 'italic',
  },
  sexeBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  matricule: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'center',
  },
  matriculePrincipal: {
    fontSize: 16,
  },
  race: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
    textAlign: 'center',
  },
  badgeSujet: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#0F766E',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgeSujetText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  enfantsList: {
    gap: 8,
  },
  enfantCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  enfantSexe: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  enfantInfo: {
    flex: 1,
  },
  enfantMatricule: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  enfantRace: {
    fontSize: 12,
    color: '#64748B',
  },
  bottomSpacer: {
    height: 32,
  },
})