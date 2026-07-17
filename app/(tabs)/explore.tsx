import { useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, StatusBar } from 'react-native';
import { useStoryStore } from '../../store/storyStore';
import StoryCard from '../../components/StoryCard';
import { C, R, S } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function ExploreScreen() {
  const { openStories, loading, loadOpenStories } = useStoryStore();

  useEffect(() => { loadOpenStories(); }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      <View style={styles.header}>
        <Text style={styles.title}>Explorer</Text>
        <Text style={styles.subtitle}>Histoires ouvertes à tous les auteurs</Text>
      </View>

      <FlatList
        data={openStories}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <StoryCard story={item} />}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={loadOpenStories}
            tintColor={C.violet}
            colors={[C.violet]}
          />
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Ionicons name="globe-outline" size={40} color={C.violetLight} />
              </View>
              <Text style={styles.emptyTitle}>Aucune histoire publique</Text>
              <Text style={styles.emptyText}>
                Soyez le premier à partager une histoire avec la communauté.
              </Text>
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
    paddingHorizontal: 20, paddingTop: 58, paddingBottom: 16,
    backgroundColor: C.surface,
    borderBottomWidth: 1, borderBottomColor: C.sep,
  },
  title: { fontSize: 24, fontWeight: '800', color: C.t1, letterSpacing: -0.3 },
  subtitle: { fontSize: 13, color: C.t2, marginTop: 3 },
  empty: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 40, paddingTop: 60,
  },
  emptyIcon: {
    width: 80, height: 80, borderRadius: R.xl,
    backgroundColor: C.violetDim, justifyContent: 'center',
    alignItems: 'center', marginBottom: 20,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: C.t1, marginBottom: 8 },
  emptyText: { textAlign: 'center', color: C.t2, fontSize: 14, lineHeight: 21 },
});
