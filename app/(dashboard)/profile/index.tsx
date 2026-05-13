import { View, Text, Pressable, ScrollView, StyleSheet, Alert, ActivityIndicator, TextInput } from 'react-native'
import { router } from 'expo-router'
import { useProfile, useUpdateProfile } from '@/hooks/useProfile'
import { useAuthStore } from '@/stores/authStore'
import { Ionicons } from '@expo/vector-icons'
import { useState } from 'react'
import type { User } from '@/types'

function StatCard({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View style={[styles.statCard, accent && styles.statCardFull]}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, accent && styles.statValueAccent]}>{value}</Text>
    </View>
  )
}

function SectionHeader({ title, onEdit }: { title: string; onEdit?: () => void }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {onEdit && (
        <Pressable onPress={onEdit} style={styles.editBtn}>
          <Ionicons name="pencil" size={14} color="#0F766E" />
          <Text style={styles.editText}>Edit</Text>
        </Pressable>
      )}
    </View>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  )
}

function SettingsRow({ icon, label, value, onPress }: { icon: any; label: string; value?: string; onPress?: () => void }) {
  return (
    <Pressable style={styles.settingsRow} onPress={onPress}>
      <View style={styles.settingsLeft}>
        <Ionicons name={icon} size={20} color="#64748B" />
        <Text style={styles.settingsLabel}>{label}</Text>
      </View>
      <View style={styles.settingsRight}>
        {value && <Text style={styles.settingsValue}>{value}</Text>}
        <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
      </View>
    </Pressable>
  )
}

export default function ProfileScreen() {
  const { data: user, isLoading } = useProfile()
  const { mutate: updateProfile } = useUpdateProfile()
  const logout = useAuthStore((state) => state.logout)

  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
  })

  const handleSave = () => {
    updateProfile(editForm, {
      onSuccess: () => {
        setEditing(false)
        Alert.alert('Succès', 'Profil mis à jour')
      },
      onError: () => {
        Alert.alert('Erreur', 'Impossible de mettre à jour le profil')
      },
    })
  }

  const handleLogout = () => {
    Alert.alert(
      'Déconnexion',
      'Voulez-vous vraiment vous déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Déconnexion',
          style: 'destructive',
          onPress: () => {
            logout()
            router.replace('/login')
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

  const fullName = user ? `${user.first_name} ${user.last_name}`.trim() : 'Utilisateur'
  const initials = user ? `${user.first_name?.[0] || ''}${user.last_name?.[0] || ''}`.toUpperCase() : '?'

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Avatar Section */}
      <View style={styles.avatarSection}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Pressable style={styles.editAvatarBtn}>
            <Ionicons name="pencil" size={14} color="#FFFFFF" />
          </Pressable>
        </View>
        <Text style={styles.name}>{fullName}</Text>
        <View style={styles.badge}>
          <Ionicons name="star" size={12} color="#0F766E" />
          <Text style={styles.badgeText}>Premium Account</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <StatCard label="TOTAL PIGEONS" value="142" />
        <StatCard label="ACTIVE COUPLES" value="24" />
      </View>
      <StatCard label="SUCCESS RATE" value="88%" accent />

      {/* Personal Info */}
      <View style={styles.card}>
        <SectionHeader 
          title="Personal Information" 
          onEdit={editing ? undefined : () => {
            setEditForm({
              first_name: user?.first_name || '',
              last_name: user?.last_name || '',
              email: user?.email || '',
            })
            setEditing(true)
          }}
        />
        
        {editing ? (
          <View style={styles.editForm}>
            <View style={styles.editField}>
              <Text style={styles.fieldLabel}>FULL NAME</Text>
              <View style={styles.nameRow}>
                <TextInput
                  style={[styles.input, styles.inputHalf]}
                  value={editForm.first_name}
                  onChangeText={(t) => setEditForm(f => ({ ...f, first_name: t }))}
                  placeholder="Prénom"
                />
                <TextInput
                  style={[styles.input, styles.inputHalf]}
                  value={editForm.last_name}
                  onChangeText={(t) => setEditForm(f => ({ ...f, last_name: t }))}
                  placeholder="Nom"
                />
              </View>
            </View>
            <View style={styles.editField}>
              <Text style={styles.fieldLabel}>EMAIL ADDRESS</Text>
              <TextInput
                style={styles.input}
                value={editForm.email}
                onChangeText={(t) => setEditForm(f => ({ ...f, email: t }))}
                placeholder="Email"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
            <View style={styles.editActions}>
              <Pressable style={styles.cancelBtn} onPress={() => setEditing(false)}>
                <Text style={styles.cancelText}>Annuler</Text>
              </Pressable>
              <Pressable style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveText}>Sauvegarder</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <>
            <InfoRow label="FULL NAME" value={fullName} />
            <InfoRow label="EMAIL ADDRESS" value={user?.email || '—'} />
            <InfoRow label="USERNAME" value={user?.username || '—'} />
          </>
        )}
      </View>

      {/* Subscription */}
      <View style={styles.card}>
        <SectionHeader title="Subscription" />
        <View style={styles.subscriptionRow}>
          <View style={styles.subIconContainer}>
            <Ionicons name="ribbon" size={22} color="#FFFFFF" />
          </View>
          <View style={styles.subInfo}>
            <Text style={styles.subTitle}>Premium Annual Plan</Text>
            <Text style={styles.subSubtitle}>Renouvellement le 12 oct. 2024</Text>
          </View>
          <Pressable style={styles.manageBtn}>
            <Text style={styles.manageText}>MANAGE</Text>
          </Pressable>
        </View>
      </View>

      {/* Settings & Security */}
      <View style={styles.card}>
        <SectionHeader title="Settings & Security" />
        <SettingsRow 
          icon="lock-closed-outline" 
          label="Change Password" 
          onPress={() => router.push('/profile/password')}
        />
        <View style={styles.divider} />
        <SettingsRow 
          icon="notifications-outline" 
          label="Notification Preferences" 
        />
        <View style={styles.divider} />
        <SettingsRow 
          icon="globe-outline" 
          label="App Language" 
          value="Français" 
        />
      </View>

      {/* Logout */}
      <Pressable style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#DC2626" />
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>

      {/* Version */}
      <Text style={styles.version}>VERSION 2.4.0 (BUILD 882)</Text>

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
  avatarSection: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 16,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: '#0F766E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  editAvatarBtn: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#0F766E',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#F8FAFC',
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#CCFBF1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0F766E',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statCardFull: {
    marginHorizontal: 16,
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0F766E',
  },
  statValueAccent: {
    color: '#92400E',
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F766E',
  },
  infoRow: {
    marginBottom: 14,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 15,
    color: '#0F172A',
  },
  editForm: {
    gap: 12,
  },
  editField: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8',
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
  nameRow: {
    flexDirection: 'row',
    gap: 10,
  },
  inputHalf: {
    flex: 1,
  },
  editActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  cancelBtn: {
    flex: 1,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  saveBtn: {
    flex: 1,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: '#0F766E',
  },
  saveText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  subscriptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  subIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#0F766E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  subInfo: {
    flex: 1,
  },
  subTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 2,
  },
  subSubtitle: {
    fontSize: 13,
    color: '#64748B',
  },
  manageBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  manageText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  settingsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingsLabel: {
    fontSize: 15,
    color: '#0F172A',
  },
  settingsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  settingsValue: {
    fontSize: 14,
    color: '#94A3B8',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  logoutBtn: {
    marginHorizontal: 16,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#DC2626',
  },
  version: {
    textAlign: 'center',
    fontSize: 12,
    color: '#94A3B8',
    marginBottom: 20,
    letterSpacing: 0.5,
  },
  bottomSpacer: {
    height: 32,
  },
})