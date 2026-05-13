import { View, Text, Pressable, ScrollView, StyleSheet, Alert, ActivityIndicator } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { useSortie, useDeleteSortie } from '@/hooks/useSorties'
import { usePigeons } from '@/hooks/usePigeons'
import { Ionicons } from '@expo/vector-icons'
import type { Sortie, Pigeon } from '@/types'

const TYPE_CONFIG: Record<string, { bg: string; text: string; label: string; icon: any }> = {
  vente: { bg: '#CCFBF1', text: '#0F766E', label: 'Vente', icon: 'pricetag-outline' },
  deces: { bg: '#FEE2E2', text: '#DC2626', label: 'Décès', icon: 'heart-dislike-outline' },
  perte: { bg: '#F1F5F9', text: '#64748B', label: 'Perte', icon: 'warning-outline' },
}

export default function SortieDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: sortie, isLoading } = useSortie(id)
  const { data: pigeons } = usePigeons()
  const { mutate: deleteSortie } = useDeleteSortie()

  const pigeon = pigeons?.find((p: Pigeon) => p.id === sortie?.pigeon)
  const config = sortie ? TYPE_CONFIG[sortie.type_sortie] : null

  const handleDelete = () => {
    Alert.alert(
      'Confirmer la suppression',
      'Voulez-vous vraiment supprimer cette sortie ? Le pigeon redeviendra actif.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            deleteSortie(id, {
              onSuccess: () => router.back(),
            })
          },
        },
      ]
    )
  }

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0F766E" />
      </View>
    )
  }

  if (!sortie || !config) return null

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color="#0F766E" />
        </Pressable>
        <Text style={styles.title}>Sortie de pigeon</Text>
      </View>

      {/* Pigeon Card */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>SÉLECTION DU PIGEON</Text>
        <View style={styles.pigeonRow}>
          <View style={styles.pigeonAvatar}>
            <Ionicons name="cube-outline" size={24} color="#94A3B8" />
          </View>
          <View style={styles.pigeonInfo}>
            <View style={styles.pigeonTop}>
              <Text style={styles.pigeonMatricule}>{pigeon?.matricule || '—'}</Text>
              <Text style={styles.pigeonSexe}>{pigeon?.sexe_display || '—'}</Text>
            </View>
            <Text style={styles.pigeonSub}>
              {pigeon?.race} {pigeon?.couleur ? `- ${pigeon.couleur}` : ''}
            </Text>
          </View>
          <Ionicons name="checkmark-circle" size={24} color="#0F766E" />
        </View>
      </View>

      {/* Type Card */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>MOTIF DE SORTIE</Text>
        <View style={[styles.typeBox, { backgroundColor: config.bg, borderColor: config.text + '30' }]}>
          <Ionicons name={config.icon} size={22} color={config.text} />
          <Text style={[styles.typeText, { color: config.text }]}>{config.label}</Text>
        </View>
      </View>

      {/* Details */}
      <View style={styles.card}>
        <View style={styles.detailsGrid}>
          {sortie.prix && (
            <View style={styles.detailBlock}>
              <Text style={styles.detailLabel}>PRIX (€)</Text>
              <Text style={styles.detailValue}>
                {parseFloat(sortie.prix).toFixed(2).replace('.', ',')} €
              </Text>
            </View>
          )}
          <View style={styles.detailBlock}>
            <Text style={styles.detailLabel}>DATE</Text>
            <Text style={styles.detailValue}>
              {new Date(sortie.date_sortie).toLocaleDateString('fr-FR')}
            </Text>
          </View>
          {sortie.acheteur && (
            <View style={[styles.detailBlock, styles.detailFull]}>
              <Text style={styles.detailLabel}>NOM DE L'ACHETEUR</Text>
              <Text style={styles.detailValue}>{sortie.acheteur}</Text>
            </View>
          )}
          {sortie.cause && (
            <View style={[styles.detailBlock, styles.detailFull]}>
              <Text style={styles.detailLabel}>CAUSE</Text>
              <Text style={styles.detailValue}>{sortie.cause}</Text>
            </View>
          )}
          {sortie.circonstances && (
            <View style={[styles.detailBlock, styles.detailFull]}>
              <Text style={styles.detailLabel}>CIRCONSTANCES</Text>
              <Text style={styles.detailValue}>{sortie.circonstances}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Notes */}
      {sortie.notes && (
        <View style={styles.card}>
          <Text style={styles.cardLabel}>OBSERVATIONS</Text>
          <Text style={styles.notesText}>{sortie.notes}</Text>
        </View>
      )}

      {/* Info */}
      <View style={[styles.infoCard, styles.warningCard]}>
        <View style={styles.infoIconContainer}>
          <Ionicons name="information-circle-outline" size={24} color="#92400E" />
        </View>
        <View style={styles.infoContent}>
          <Text style={[styles.infoTitle, styles.warningTitle]}>
            Ce pigeon a été retiré de sa cage et marqué comme "Sorti". Ses données restent accessibles dans l'historique.
          </Text>
        </View>
      </View>

      {/* Actions */}
      <Pressable style={styles.deleteBtn} onPress={handleDelete}>
        <Ionicons name="trash-outline" size={18} color="#DC2626" />
        <Text style={styles.deleteText}>Supprimer la sortie</Text>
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
  pigeonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pigeonAvatar: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pigeonInfo: {
    flex: 1,
  },
  pigeonTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 2,
  },
  pigeonMatricule: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  pigeonSexe: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'uppercase',
  },
  pigeonSub: {
    fontSize: 13,
    color: '#64748B',
  },
  typeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  typeText: {
    fontSize: 15,
    fontWeight: '600',
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  detailBlock: {
    flex: 1,
    minWidth: '45%',
  },
  detailFull: {
    minWidth: '100%',
  },
  detailLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  notesText: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 22,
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
  deleteBtn: {
    marginHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#FECACA',
    marginBottom: 16,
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