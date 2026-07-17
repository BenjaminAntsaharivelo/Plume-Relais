import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Switch, Alert, StatusBar
} from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { useStoryStore } from '../../store/storyStore';
import { createStory } from '../../services/storyService';
import { C, R, S } from '../../constants/theme';

export default function CreateStoryScreen() {
  const { user } = useAuthStore();
  const { loadMyStories } = useStoryStore();

  const [title, setTitle] = useState('');
  const [opening, setOpening] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [blindMode, setBlindMode] = useState(false);
  const [maxContribs, setMaxContribs] = useState('10');
  const [turnDuration, setTurnDuration] = useState('60');
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);

  const handleCreate = async () => {
    if (!title.trim() || !opening.trim()) {
      Alert.alert('Champs manquants', 'Le titre et le paragraphe d\'ouverture sont requis.');
      return;
    }
    if (!user) return;
    setLoading(true);
    try {
      await createStory({
        title: title.trim(),
        opening_paragraph: opening.trim(),
        author_id: user.id,
        visibility: isPublic ? 'public' : 'private',
        blind_mode: blindMode,
        max_contributions: parseInt(maxContribs) || 10,
        turn_duration_minutes: parseInt(turnDuration) || 60,
      });
      await loadMyStories(user.id);
      router.back();
    } catch (e: any) {
      Alert.alert('Erreur', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      <View style={styles.field}>
        <Text style={styles.label}>Titre de l'histoire</Text>
        <TextInput
          style={[styles.input, focused === 'title' && styles.inputFocused]}
          placeholder="Un titre accrocheur…"
          placeholderTextColor={C.t3}
          value={title}
          onChangeText={setTitle}
          maxLength={80}
          onFocus={() => setFocused('title')}
          onBlur={() => setFocused(null)}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Paragraphe d'ouverture</Text>
        <TextInput
          style={[styles.input, styles.textarea, focused === 'opening' && styles.inputFocused]}
          placeholder="Il était une fois…"
          placeholderTextColor={C.t3}
          value={opening}
          onChangeText={setOpening}
          multiline
          numberOfLines={6}
          textAlignVertical="top"
          onFocus={() => setFocused('opening')}
          onBlur={() => setFocused(null)}
        />
        <Text style={styles.charCount}>{opening.length} caractères</Text>
      </View>

      <Text style={styles.sectionHeading}>Paramètres</Text>
      <View style={styles.settingsCard}>
        {/* Visibilité */}
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Histoire publique</Text>
            <Text style={styles.settingDesc}>Visible par tous les auteurs</Text>
          </View>
          <Switch
            value={isPublic}
            onValueChange={setIsPublic}
            trackColor={{ false: C.surfaceHigh, true: C.violet }}
            thumbColor={C.white}
          />
        </View>

        <View style={styles.sep} />

        {/* Mode aveugle */}
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Mode aveugle 🙈</Text>
            <Text style={styles.settingDesc}>Seul le dernier paragraphe est visible</Text>
          </View>
          <Switch
            value={blindMode}
            onValueChange={setBlindMode}
            trackColor={{ false: C.surfaceHigh, true: C.violet }}
            thumbColor={C.white}
          />
        </View>

        <View style={styles.sep} />

        {/* Contributions max */}
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Contributions max</Text>
            <Text style={styles.settingDesc}>Nombre de tours maximum</Text>
          </View>
          <TextInput
            style={styles.numInput}
            value={maxContribs}
            onChangeText={setMaxContribs}
            keyboardType="number-pad"
            maxLength={3}
          />
        </View>

        <View style={styles.sep} />

        {/* Durée du tour */}
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Durée d'un tour</Text>
            <Text style={styles.settingDesc}>En minutes par auteur</Text>
          </View>
          <TextInput
            style={styles.numInput}
            value={turnDuration}
            onChangeText={setTurnDuration}
            keyboardType="number-pad"
            maxLength={4}
          />
        </View>
      </View>

      <TouchableOpacity
        style={[styles.createBtn, loading && styles.createBtnDisabled]}
        onPress={handleCreate}
        disabled={loading}
        activeOpacity={0.8}
      >
        <Text style={styles.createBtnText}>
          {loading ? 'Création…' : '✦ Lancer l\'histoire'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  content: { padding: 20, paddingBottom: 50 },
  field: { marginBottom: 20 },
  label: {
    fontSize: 11, fontWeight: '700', color: C.violetLight,
    textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 8,
  },
  input: {
    backgroundColor: C.surface, borderWidth: 1,
    borderColor: C.sep, borderRadius: R.md,
    paddingHorizontal: 14, paddingVertical: 13,
    fontSize: 15, color: C.t1,
  },
  inputFocused: { borderColor: C.violet, backgroundColor: C.violetDim },
  textarea: { minHeight: 130 },
  charCount: { fontSize: 11, color: C.t3, textAlign: 'right', marginTop: 5 },
  sectionHeading: {
    fontSize: 11, fontWeight: '700', color: C.violetLight,
    textTransform: 'uppercase', letterSpacing: 0.7,
    marginBottom: 10, marginTop: 4,
  },
  settingsCard: {
    backgroundColor: C.surface, borderRadius: R.lg,
    borderWidth: 1, borderColor: C.sep,
    marginBottom: 28,
  },
  settingRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', padding: 16,
  },
  settingInfo: { flex: 1, marginRight: 12 },
  settingLabel: { fontSize: 15, color: C.t1, fontWeight: '500' },
  settingDesc: { fontSize: 12, color: C.t2, marginTop: 2 },
  sep: { height: 1, backgroundColor: C.sep, marginHorizontal: 16 },
  numInput: {
    backgroundColor: C.bg, borderWidth: 1, borderColor: C.sep,
    borderRadius: R.sm, paddingHorizontal: 10, paddingVertical: 8,
    width: 68, textAlign: 'center', fontSize: 15, color: C.t1, fontWeight: '600',
  },
  createBtn: {
    backgroundColor: C.violet, borderRadius: R.md,
    paddingVertical: 16, alignItems: 'center',
    ...S.glow,
  },
  createBtnDisabled: { opacity: 0.5 },
  createBtnText: { color: C.white, fontWeight: '800', fontSize: 16, letterSpacing: 0.2 },
});
