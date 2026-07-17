import { useEffect } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  TouchableOpacity, RefreshControl, StatusBar
} from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { useStoryStore } from '../../store/storyStore';
import StoryCard from '../../components/StoryCard';
import { C, R, S } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function MyStoriesScreen() {
  const { user } = useAuthStore();
  const { myStories, loading, loadMyStories } = useStoryStore();

  useEffect(() => {
    if (user) loadMyStories(user.id);
  }, [user]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Bonjour{user ? `, ${user.profile?.pseudo}` : ''} 👋</Text>
          <Text style={styles.title}>Mes histoires</Text>
        </View>
        <TouchableOpacity
          style={styles.newBtn}
          onPress={() => router.push('/story/create')}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={20} color={C.white} />
          <Text style={styles.newBtnText}>Nouvelle</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={myStories}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <StoryCard story={item} />}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => user && loadMyStories(user.id)}
            tintColor={C.violet}
            colors={[C.violet]}
          />
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Ionicons name="book-outline" size={40} color={C.violetLight} />
              </View>
              <Text style={styles.emptyTitle}>Aucune histoire</Text>
              <Text style={styles.emptyText}>
                Lance la première phrase et invite d'autres auteurs à continuer.
              </Text>
              <TouchableOpacity
                style={styles.emptyBtn}
                onPress={() => router.push('/story/create')}
              >
                <Text style={styles.emptyBtnText}>Commencer une histoire</Text>
              </TouchableOpacity>
            </View>
          ) : null
        }
        contentContainerStyle={{ paddingVertical: 12, flexGrow: 1 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-end', paddingHorizontal: 20,
    paddingTop: 58, paddingBottom: 16,
    backgroundColor: C.surface,
    borderBottomWidth: 1, borderBottomColor: C.sep,
  },
  greeting: { fontSize: 13, color: C.t2, marginBottom: 2 },
  title: { fontSize: 24, fontWeight: '800', color: C.t1, letterSpacing: -0.3 },
  newBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: C.violet,
    paddingHorizontal: 14, paddingVertical: 9,
    borderRadius: R.pill, ...S.glow,
  },
  newBtnText: { color: C.white, fontWeight: '700', fontSize: 14 },
  empty: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 40, paddingTop: 60,
  },
  emptyIcon: {
    width: 80, height: 80, borderRadius: R.xl,
    backgroundColor: C.violetDim,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: C.t1, marginBottom: 8 },
  emptyText: { textAlign: 'center', color: C.t2, fontSize: 14, lineHeight: 21, marginBottom: 24 },
  emptyBtn: {
    backgroundColor: C.violet, borderRadius: R.md,
    paddingHorizontal: 20, paddingVertical: 12, ...S.glow,
  },
  emptyBtnText: { color: C.white, fontWeight: '700', fontSize: 14 },
});
