import { useEffect, useRef, useState } from 'react';
import {
  View, Text, SectionList, StyleSheet,
  Alert, TouchableOpacity, ActivityIndicator
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { useStoryStore } from '../../store/storyStore';
import { useContributionStore } from '../../store/contributionStore';
import { joinStory, isMember } from '../../services/storyService';
import { closeTurn } from '../../services/contributionService';
import { supabase } from '../../lib/supabase';
import CanonParagraph from '../../components/CanonParagraph';
import ProposalCard from '../../components/ProposalCard';
import WriteProposal from '../../components/WriteProposal';
import { shareStory } from '../../services/shareService';
import TurnTimer from '../../components/TurnTimer';
import FadeIn from '../../components/FadeIn';
import Toast from '../../components/Toast';
import { useToast } from '../../hooks/useToast';
import { scheduleLocalNotification } from '../../services/notificationService';

export default function StoryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const { currentStory, loadStory } = useStoryStore();
  const {
    canonParagraphs, proposals, myVote, myProposal,
    loading, loadCanon, loadProposals, loadMyVote,
    submit, vote, reset,
  } = useContributionStore();
  const { toast, showToast, hideToast } = useToast();

  const [member, setMember] = useState(false);
  const [joining, setJoining] = useState(false);
  const [closing, setClosing] = useState(false);
  const listRef = useRef<SectionList>(null);

  const story = currentStory;
  const isAuthor = story?.author_id === user?.id;
  const canContribute =
    member &&
    story?.status !== 'finished' &&
    !myProposal;
  const canVote =
    member &&
    story?.status !== 'finished' &&
    !!myProposal &&
    !myVote;

  useEffect(() => {
    if (!id || !user) return;
    reset();
    loadStory(id);
    loadCanon(id);

    isMember(id, user.id).then(setMember);
  }, [id, user]);

  useEffect(() => {
    if (!story || !user) return;
    loadProposals(story.id, story.current_turn);
    loadMyVote(story.id, user.id, story.current_turn);
  }, [story]);

  useEffect(() => {
    if (!id) return;

    const channel = supabase
      .channel(`story-${id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'contributions', filter: `story_id=eq.${id}` },
        () => {
          if (story) loadProposals(id, story.current_turn);
        }
      )
      // Mise à jour des votes
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'contributions', filter: `story_id=eq.${id}` },
        () => {
          if (story) {
            loadProposals(id, story.current_turn);
            loadCanon(id);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'stories', filter: `id=eq.${id}` },
        () => loadStory(id)
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [id, story]);

  const handleJoin = async () => {
    if (!user || !story) return;
    setJoining(true);
    try {
      await joinStory(story.id, user.id);
      setMember(true);
    } catch (e: any) {
      Alert.alert('Erreur', e.message);
    } finally {
      setJoining(false);
    }
  };

  const handleSubmit = async (content: string) => {
    if (!user || !story) return;
    try {
      await submit({
        story_id: story.id,
        author_id: user.id,
        content,
        turn_number: story.current_turn,
      });
    } catch (e: any) {
      Alert.alert('Erreur', e.message);
    }
  };

  const handleVote = async (contributionId: string) => {
    if (!user || !story) return;
    try {
      await vote({ contribution_id: contributionId, story_id: story.id,
        voter_id: user.id, turn_number: story.current_turn });
      showToast('👍 Vote enregistré !', 'success');
    } catch (e: any) {
      showToast(e.message, 'error');
    }
  };

  const handleCloseTurn = async () => {
    if (!story) return;
    Alert.alert(
      'Clôturer le tour ?',
      'La proposition la plus votée deviendra officielle.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Clôturer',
          style: 'destructive',
          onPress: async () => {
            setClosing(true);
            try {
              await closeTurn(story.id, story.current_turn);
              await loadStory(story.id);
              await loadCanon(story.id);
            } catch (e: any) {
              Alert.alert('Erreur', e.message);
            } finally {
              setClosing(false);
            }
          },
        },
      ]
    );
  };

  if (!story) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6C47FF" />
      </View>
    );
  }

  const sections = [
    {
      title: 'canon',
      data: canonParagraphs,
    },
    {
      title: 'proposals',
      data: proposals,
    },
  ];

  return (
    <View style={styles.container}>
      {/* En-tête de l'histoire */}
      <View style={styles.storyHeader}>
        <View style={styles.titleRow}>
          <Text style={styles.storyTitle}>{story.title}</Text>
          <TouchableOpacity onPress={() => shareStory(story)}>
            <Text style={styles.shareBtn}>⬆️</Text>
          </TouchableOpacity>
      </View>

      <View style={styles.metaRow}>
        {story.status !== 'finished' && (
          <TurnTimer
          story={story}
          onExpire={() => showToast('⏱ Temps écoulé !', 'warning' as any)}
          />
        )}
        {story.blind_mode && <Text style={styles.meta}>🙈 Aveugle</Text>}
       </View>
     </View>

      <SectionList
        ref={listRef}
        sections={sections}
        keyExtractor={(item) => item.id}
        renderSectionHeader={({ section }) => {
          if (section.title === 'canon') {
            return (
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>📖 Histoire officielle</Text>
              </View>
            );
          }
          if (section.title === 'proposals' && proposals.length > 0) {
            return (
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  💬 Propositions du tour {story.current_turn}
                </Text>
                {isAuthor && story.status !== 'finished' && (
                  <TouchableOpacity
                    style={styles.closeBtn}
                    onPress={handleCloseTurn}
                    disabled={closing}
                  >
                    <Text style={styles.closeBtnText}>
                      {closing ? '...' : 'Clôturer'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          }
          return null;
        }}
        renderItem={({ item, section }) => {
          if (section.title === 'canon') {
            const index = canonParagraphs.findIndex((p) => p.id === item.id);
            return <CanonParagraph contribution={item} index={index} />;
          }
          if (section.title === 'proposals') {
            return (
              <ProposalCard
                proposal={item}
                isMyProposal={item.author_id === user?.id}
                isVoted={myVote?.contribution_id ?? null}
                canVote={canVote}
                onVote={handleVote}
              />
            );
          }
          return null;
        }}
        ListHeaderComponent={
          <View style={styles.openingCard}>
            <Text style={styles.openingLabel}>Incipit</Text>
            <Text style={styles.openingText}>{story.opening_paragraph}</Text>
          </View>
        }
        ListFooterComponent={
          story.status === 'finished' ? (
            <View style={styles.finishedBanner}>
              <Text style={styles.finishedEmoji}>🎉</Text>
              <Text style={styles.finishedText}>Histoire terminée !</Text>
            </View>
          ) : proposals.length === 0 && member && !myProposal ? (
            <View style={styles.emptyProposals}>
              <Text style={styles.emptyText}>
                Aucune proposition encore.{'\n'}Sois le premier à écrire !
              </Text>
            </View>
          ) : null
        }
        contentContainerStyle={{ paddingBottom: 20 }}
      />

      {/* Bandeau du bas */}
      {!member && story.status !== 'finished' && (
        <View style={styles.joinBar}>
          <Text style={styles.joinText}>Rejoins l'histoire pour participer</Text>
          <TouchableOpacity
            style={styles.joinBtn}
            onPress={handleJoin}
            disabled={joining}
          >
            <Text style={styles.joinBtnText}>
              {joining ? '...' : 'Rejoindre'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {canContribute && (
        <WriteProposal onSubmit={handleSubmit} loading={loading} />
      )}
      {toast && (
        <Toast message={toast.message} type={toast.type} onHide={hideToast} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f7ff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  storyHeader: {
    backgroundColor: '#fff', padding: 16,
    borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
  },
  storyTitle: { fontSize: 20, fontWeight: '800', color: '#1a1a2e', marginBottom: 6 },
  metaRow: { flexDirection: 'row', gap: 12, alignItems: 'center', flexWrap: 'wrap' },
  meta: { fontSize: 12, color: '#888' },
  statusBadge: {
    fontSize: 12, backgroundColor: '#fff8e1',
    color: '#f59e0b', paddingHorizontal: 8,
    paddingVertical: 2, borderRadius: 20,
  },
  statusFinished: { backgroundColor: '#f0fdf4', color: '#22c55e' },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 16,
    paddingVertical: 10, backgroundColor: '#f8f7ff',
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#6C47FF', textTransform: 'uppercase', letterSpacing: 0.5 },
  closeBtn: {
    backgroundColor: '#fee2e2', paddingHorizontal: 12,
    paddingVertical: 4, borderRadius: 20,
  },
  closeBtnText: { color: '#ef4444', fontWeight: '700', fontSize: 12 },
  openingCard: {
    margin: 16, backgroundColor: '#fff', borderRadius: 14,
    padding: 16, borderLeftWidth: 4, borderLeftColor: '#6C47FF',
  },
  openingLabel: { fontSize: 11, color: '#6C47FF', fontWeight: '700', marginBottom: 6, textTransform: 'uppercase' },
  openingText: { fontSize: 15, color: '#1a1a2e', lineHeight: 23, fontStyle: 'italic' },
  emptyProposals: { padding: 30, alignItems: 'center' },
  emptyText: { color: '#aaa', textAlign: 'center', fontSize: 14, lineHeight: 22 },
  finishedBanner: { alignItems: 'center', padding: 30 },
  finishedEmoji: { fontSize: 40, marginBottom: 8 },
  finishedText: { fontSize: 16, fontWeight: '700', color: '#22c55e' },
  joinBar: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', backgroundColor: '#fff',
    padding: 16, borderTopWidth: 1, borderTopColor: '#f0f0f0',
  },
  joinText: { flex: 1, fontSize: 14, color: '#1a1a2e', marginRight: 12 },
  joinBtn: {
    backgroundColor: '#6C47FF', paddingHorizontal: 20,
    paddingVertical: 10, borderRadius: 20,
  },
  joinBtnText: { color: '#fff', fontWeight: '700' },
  titleRow: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  },
  shareBtn: { fontSize: 22, padding: 4 },
});