import { useEffect, useState } from 'react';
import {
  View, Text, Image, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, StatusBar, Platform
} from 'react-native';
import { useAuthStore } from '../../store/authStore';
import { fetchUserStats, updateProfile } from '../../services/profileService';
import { pickImage, uploadAvatar } from '../../services/storageService';
import { registerForPushNotifications } from '../../services/notificationService';
import { computeBadges } from '../../utils/badges';
import { C, R, S } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';

type Stats = { storiesCreated: number; storiesJoined: number; canonContributions: number };

export default function ProfileScreen() {
  const { user, setUser, logout } = useAuthStore();
  const [stats, setStats] = useState<Stats | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [notifEnabled, setNotifEnabled] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetchUserStats(user.id).then(setStats);
  }, [user]);

  if (!user) return null;

  const badges = stats ? computeBadges({ ...stats, score: user.profile.score }) : [];

  const handleAvatarChange = async () => {
    try {
      const base64 = await pickImage();
      if (!base64) return;
      setUploadingAvatar(true);
      const url = await uploadAvatar(user.id, base64);
      const updated = await updateProfile(user.id, { avatar_url: url });
      setUser({ ...user, profile: updated });
    } catch (e: any) {
      Alert.alert('Erreur', e.message);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleEnableNotifications = async () => {
    const token = await registerForPushNotifications(user.id);
    if (token) { setNotifEnabled(true); Alert.alert('✅', 'Notifications activées !'); }
    else Alert.alert('Refusé', 'Active les notifications dans les réglages.');
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Confirmer la déconnexion ?')) {
        logout();
      }
    } else {
      Alert.alert('Déconnexion', 'Confirmer la déconnexion ?', [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Déconnexion', style: 'destructive', onPress: logout },
      ]);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      {/* Hero profil */}
      <View style={styles.hero}>
        <TouchableOpacity onPress={handleAvatarChange} disabled={uploadingAvatar} style={styles.avatarWrap}>
          {user.profile.avatar_url ? (
            <Image source={{ uri: user.profile.avatar_url }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarFallback}>
              <Text style={styles.avatarInitial}>{user.profile.pseudo[0].toUpperCase()}</Text>
            </View>
          )}
          {uploadingAvatar && (
            <View style={styles.avatarOverlay}>
              <ActivityIndicator color={C.white} />
            </View>
          )}
          <View style={styles.editBadge}>
            <Ionicons name="camera" size={12} color={C.white} />
          </View>
        </TouchableOpacity>

        <Text style={styles.pseudo}>{user.profile.pseudo}</Text>
        <Text style={styles.email}>{user.email}</Text>

        <View style={styles.scorePill}>
          <Text style={styles.scoreIcon}>✦</Text>
          <Text style={styles.scoreText}>{user.profile.score} pts</Text>
        </View>
      </View>

      {/* Stats */}
      {stats && (
        <View style={styles.statsRow}>
          <StatBox value={stats.storiesCreated} label="Créées" icon="create-outline" />
          <View style={styles.statDivider} />
          <StatBox value={stats.storiesJoined} label="Rejointes" icon="people-outline" />
          <View style={styles.statDivider} />
          <StatBox value={stats.canonContributions} label="Canon" icon="star-outline" />
        </View>
      )}

      {/* Badges */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Badges</Text>
        <View style={styles.badgesGrid}>
          {badges.map((badge) => (
            <View key={badge.id} style={[styles.badgeCard, !badge.unlocked && styles.badgeLocked]}>
              <Text style={styles.badgeEmoji}>{badge.emoji}</Text>
              <Text style={[styles.badgeName, !badge.unlocked && { color: C.t3 }]}>{badge.label}</Text>
              <Text style={styles.badgeDesc}>{badge.description}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Paramètres */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Paramètres</Text>
        <View style={styles.settingsCard}>
          <TouchableOpacity style={styles.settingRow} onPress={handleEnableNotifications}>
            <View style={styles.settingLeft}>
              <View style={styles.settingIcon}>
                <Ionicons name="notifications-outline" size={18} color={C.violetLight} />
              </View>
              <Text style={styles.settingLabel}>Notifications push</Text>
            </View>
            <Text style={styles.settingValue}>{notifEnabled ? '✅ Actives' : 'Activer'}</Text>
          </TouchableOpacity>

          <View style={styles.settingSep} />

          <TouchableOpacity style={styles.settingRow} onPress={handleLogout}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: 'rgba(248,113,113,0.12)' }]}>
                <Ionicons name="log-out-outline" size={18} color={C.danger} />
              </View>
              <Text style={[styles.settingLabel, { color: C.danger }]}>Déconnexion</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={C.t3} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

function StatBox({ value, label, icon }: { value: number; label: string; icon: string }) {
  return (
    <View style={styles.statBox}>
      <Ionicons name={icon as any} size={18} color={C.violetLight} style={{ marginBottom: 6 }} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  hero: {
    backgroundColor: C.surface, alignItems: 'center',
    paddingTop: 64, paddingBottom: 28, paddingHorizontal: 20,
    borderBottomWidth: 1, borderBottomColor: C.sep,
  },
  avatarWrap: { marginBottom: 14, position: 'relative' },
  avatar: { width: 96, height: 96, borderRadius: 48, borderWidth: 3, borderColor: C.violet },
  avatarFallback: {
    width: 96, height: 96, borderRadius: 48,
    backgroundColor: C.violet, justifyContent: 'center',
    alignItems: 'center', borderWidth: 3, borderColor: C.violetLight,
    ...S.glow,
  },
  avatarInitial: { fontSize: 38, color: C.white, fontWeight: '800' },
  avatarOverlay: {
    position: 'absolute', inset: 0, borderRadius: 48,
    backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center',
  },
  editBadge: {
    position: 'absolute', bottom: 2, right: 2,
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: C.violet, justifyContent: 'center',
    alignItems: 'center', borderWidth: 2, borderColor: C.surface,
  },
  pseudo: { fontSize: 22, fontWeight: '800', color: C.t1, letterSpacing: -0.2 },
  email: { fontSize: 13, color: C.t2, marginTop: 3, marginBottom: 12 },
  scorePill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: C.goldDim, borderWidth: 1,
    borderColor: 'rgba(233,201,107,0.3)',
    paddingHorizontal: 14, paddingVertical: 5, borderRadius: R.pill,
  },
  scoreIcon: { fontSize: 13, color: C.gold },
  scoreText: { color: C.gold, fontWeight: '700', fontSize: 14 },
  statsRow: {
    flexDirection: 'row', backgroundColor: C.surface,
    marginHorizontal: 16, marginTop: 16,
    borderRadius: R.lg, borderWidth: 1, borderColor: C.sep,
    ...S.card,
  },
  statBox: { flex: 1, alignItems: 'center', paddingVertical: 18 },
  statDivider: { width: 1, backgroundColor: C.sep, marginVertical: 14 },
  statValue: { fontSize: 22, fontWeight: '800', color: C.t1 },
  statLabel: { fontSize: 11, color: C.t2, marginTop: 2, fontWeight: '500' },
  section: { marginHorizontal: 16, marginTop: 24 },
  sectionLabel: {
    fontSize: 11, fontWeight: '700', color: C.violetLight,
    textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12,
  },
  badgesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  badgeCard: {
    width: '30%', backgroundColor: C.surface,
    borderRadius: R.md, padding: 12, alignItems: 'center',
    borderWidth: 1, borderColor: C.sep,
  },
  badgeLocked: { opacity: 0.3 },
  badgeEmoji: { fontSize: 26, marginBottom: 5 },
  badgeName: { fontSize: 11, fontWeight: '700', color: C.t1, textAlign: 'center' },
  badgeDesc: { fontSize: 9, color: C.t3, textAlign: 'center', marginTop: 2 },
  settingsCard: {
    backgroundColor: C.surface, borderRadius: R.lg,
    borderWidth: 1, borderColor: C.sep, overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', padding: 16,
  },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingIcon: {
    width: 34, height: 34, borderRadius: R.sm,
    backgroundColor: C.violetDim,
    justifyContent: 'center', alignItems: 'center',
  },
  settingLabel: { fontSize: 15, color: C.t1, fontWeight: '500' },
  settingValue: { fontSize: 13, color: C.violetLight, fontWeight: '600' },
  settingSep: { height: 1, backgroundColor: C.sep, marginHorizontal: 16 },
});
