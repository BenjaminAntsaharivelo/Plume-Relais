import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Contribution } from '../types';

type Props = {
  proposal: Contribution;
  isMyProposal: boolean;
  isVoted: string | null;
  canVote: boolean;
  onVote: (id: string) => void;
};

export default function ProposalCard({
  proposal,
  isMyProposal,
  isVoted,
  canVote,
  onVote,
}: Props) {
  const author = (proposal.author as any);
  const isWinner = isVoted && proposal.id === isVoted;

  return (
    <View style={[styles.card, isVoted && styles.cardVoted]}>
      {isMyProposal && (
        <View style={styles.myBadge}>
          <Text style={styles.myBadgeText}>Ma proposition</Text>
        </View>
      )}

      <Text style={styles.content}>{proposal.content}</Text>

      <View style={styles.footer}>
        <Text style={styles.author}>✍️ {author?.pseudo ?? '???'}</Text>

        <View style={styles.voteArea}>
          {/* Barre de progression des votes */}
          <View style={styles.voteBar}>
            <View
              style={[
                styles.voteBarFill,
                { width: `${Math.min(proposal.vote_count * 20, 100)}%` },
              ]}
            />
          </View>
          <Text style={styles.voteCount}>{proposal.vote_count} vote(s)</Text>

          {canVote && !isMyProposal && (
            <TouchableOpacity
              style={[styles.voteBtn, isVoted && styles.voteBtnDone]}
              onPress={() => onVote(proposal.id)}
              disabled={!!isVoted}
            >
              <Text style={styles.voteBtnText}>
                {isVoted ? '✓ Voté' : '👍 Voter'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16,
    marginHorizontal: 16, marginBottom: 12,
    borderWidth: 2, borderColor: 'transparent',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  cardVoted: { borderColor: '#6C47FF' },
  myBadge: {
    backgroundColor: '#f3f0ff', alignSelf: 'flex-start',
    paddingHorizontal: 10, paddingVertical: 3,
    borderRadius: 20, marginBottom: 8,
  },
  myBadgeText: { fontSize: 11, color: '#6C47FF', fontWeight: '700' },
  content: { fontSize: 15, color: '#1a1a2e', lineHeight: 22, marginBottom: 12 },
  footer: { gap: 8 },
  author: { fontSize: 12, color: '#aaa' },
  voteArea: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  voteBar: {
    flex: 1, height: 6, backgroundColor: '#f0f0f0',
    borderRadius: 3, overflow: 'hidden',
  },
  voteBarFill: {
    height: '100%', backgroundColor: '#6C47FF',
    borderRadius: 3,
  },
  voteCount: { fontSize: 12, color: '#888', minWidth: 60 },
  voteBtn: {
    backgroundColor: '#6C47FF', paddingHorizontal: 14,
    paddingVertical: 6, borderRadius: 20,
  },
  voteBtnDone: { backgroundColor: '#22c55e' },
  voteBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
});