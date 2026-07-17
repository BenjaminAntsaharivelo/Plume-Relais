import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Story } from '../types';

const STATUS_LABEL: Record<string, string> = {
  open: '🟢 Ouverte',
  in_progress: '🟡 En cours',
  finished: '✅ Terminée',
};

const STATUS_COLOR: Record<string, string> = {
  open: '#22c55e',
  in_progress: '#f59e0b',
  finished: '#6b7280',
};

type Props = { story: Story };

export default function StoryCard({ story }: Props) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/story/${story.id}`)}
      activeOpacity={0.85}
    >
      {story.cover_url ? (
        <Image source={{ uri: story.cover_url }} style={styles.cover} />
      ) : (
        <View style={styles.coverPlaceholder}>
          <Text style={styles.coverEmoji}>📖</Text>
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.row}>
          <Text
            style={[styles.status, { color: STATUS_COLOR[story.status] }]}
          >
            {STATUS_LABEL[story.status]}
          </Text>
          {story.blind_mode && (
            <Text style={styles.badge}>🙈 Aveugle</Text>
          )}
        </View>

        <Text style={styles.title} numberOfLines={2}>{story.title}</Text>
        <Text style={styles.excerpt} numberOfLines={2}>
          {story.opening_paragraph}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.meta}>
            ✍️ {(story.author as any)?.pseudo ?? 'Inconnu'}
          </Text>
          <Text style={styles.meta}>
            Tour {story.current_turn}/{story.max_contributions}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  cover: { width: '100%', height: 130, resizeMode: 'cover' },
  coverPlaceholder: {
    width: '100%', height: 130,
    backgroundColor: '#f3f0ff',
    justifyContent: 'center', alignItems: 'center',
  },
  coverEmoji: { fontSize: 40 },
  content: { padding: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  status: { fontSize: 12, fontWeight: '600' },
  badge: {
    fontSize: 11, backgroundColor: '#f3f0ff',
    color: '#6C47FF', paddingHorizontal: 8,
    paddingVertical: 2, borderRadius: 20,
  },
  title: { fontSize: 17, fontWeight: '700', color: '#1a1a2e', marginBottom: 4 },
  excerpt: { fontSize: 13, color: '#888', lineHeight: 18, marginBottom: 10 },
  footer: { flexDirection: 'row', justifyContent: 'space-between' },
  meta: { fontSize: 12, color: '#aaa' },
});