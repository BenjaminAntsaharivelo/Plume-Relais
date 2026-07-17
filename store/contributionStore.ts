import { create } from 'zustand';
import { Contribution, Vote } from '../types';
import {
  fetchCanonContributions,
  fetchTurnProposals,
  submitContribution,
  voteForContribution,
  fetchMyVote,
} from '../services/contributionService';

type ContributionStore = {
  canonParagraphs: Contribution[];
  proposals: Contribution[];
  myVote: Vote | null;
  myProposal: Contribution | null;
  loading: boolean;
  error: string | null;

  loadCanon: (storyId: string) => Promise<void>;
  loadProposals: (storyId: string, turn: number) => Promise<void>;
  loadMyVote: (storyId: string, userId: string, turn: number) => Promise<void>;
  submit: (payload: {
    story_id: string;
    author_id: string;
    content: string;
    turn_number: number;
  }) => Promise<void>;
  vote: (payload: {
    contribution_id: string;
    story_id: string;
    voter_id: string;
    turn_number: number;
  }) => Promise<void>;
  reset: () => void;
};

export const useContributionStore = create<ContributionStore>((set, get) => ({
  canonParagraphs: [],
  proposals: [],
  myVote: null,
  myProposal: null,
  loading: false,
  error: null,

  loadCanon: async (storyId) => {
    set({ loading: true, error: null });
    try {
      const data = await fetchCanonContributions(storyId);
      set({ canonParagraphs: data });
    } catch (e: any) {
      set({ error: e.message });
    } finally {
      set({ loading: false });
    }
  },

  loadProposals: async (storyId, turn) => {
    try {
      const data = await fetchTurnProposals(storyId, turn);
      set({ proposals: data });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  loadMyVote: async (storyId, userId, turn) => {
    const vote = await fetchMyVote(storyId, userId, turn);
    set({ myVote: vote });
  },

  submit: async (payload) => {
    set({ loading: true, error: null });
    try {
      const contribution = await submitContribution(payload);
      set((state) => ({
        proposals: [...state.proposals, contribution],
        myProposal: contribution,
      }));
    } catch (e: any) {
      set({ error: e.message });
      throw e;
    } finally {
      set({ loading: false });
    }
  },

  vote: async (payload) => {
    try {
      await voteForContribution(payload);
      set((state) => ({
        proposals: state.proposals.map((p) =>
          p.id === payload.contribution_id
            ? { ...p, vote_count: p.vote_count + 1 }
            : p
        ),
        myVote: {
          id: 'temp',
          ...payload,
          created_at: new Date().toISOString(),
        },
      }));
    } catch (e: any) {
      set({ error: e.message });
      throw e;
    }
  },

  reset: () =>
    set({
      canonParagraphs: [],
      proposals: [],
      myVote: null,
      myProposal: null,
      error: null,
    }),
}));