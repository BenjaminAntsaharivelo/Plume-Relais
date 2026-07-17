import { View, Text, StyleSheet } from 'react-native';
import { Contribution } from '../types';

type Props = { contribution: Contribution; index: number };

export default function CanonParagraph({ contribution, index }: Props) {
  const author = (contribution.author as any);

  return (
    <View style={styles.container}>
      <View style={styles.turnBadge}>
        <Text style={styles.turnText}>§{index + 1}</Text>
      </View>
      <View style={styles.bubble}>
        <Text style={styles.content}>{contribution.content}</Text>
        <Text style={styles.author}>
          ✍️ {author?.pseudo ?? 'Auteur inconnu'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', marginBottom: 16, paddingHorizontal: 16 },
  turnBadge: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: '#6C47FF', justifyContent: 'center',
    alignItems: 'center', marginRight: 10, marginTop: 4,
  },
  turnText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  bubble: {
    flex: 1, backgroundColor: '#fff', borderRadius: 14,
    padding: 14, shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  content: { fontSize: 15, color: '#1a1a2e', lineHeight: 23 },
  author: { fontSize: 12, color: '#aaa', marginTop: 8, textAlign: 'right' },
});