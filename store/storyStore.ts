import { create } from 'zustand';
import { Story } from '../types';
import {
  fetchOpenStories,
  fetchMyStories,
  fetchStory,
} from '../services/storyService';

type StoryStore = {
  myStories: Story[];
  openStories: Story[];
  currentStory: Story | null;
  loading: boolean;
  error: string | null;

  loadMyStories: (userId: string) => Promise<void>;
  loadOpenStories: () => Promise<void>;
  loadStory: (storyId: string) => Promise<void>;
  setCurrentStory: (story: Story | null) => void;
};

export const useStoryStore = create<StoryStore>((set) => ({
  myStories: [],
  openStories: [],
  currentStory: null,
  loading: false,
  error: null,

  loadMyStories: async (userId) => {
    set({ loading: true, error: null });
    try {
      const data = await fetchMyStories(userId);
      set({ myStories: data });
    } catch (e: any) {
      set({ error: e.message });
    } finally {
      set({ loading: false });
    }
  },

  loadOpenStories: async () => {
    set({ loading: true, error: null });
    try {
      const data = await fetchOpenStories();
      set({ openStories: data });
    } catch (e: any) {
      set({ error: e.message });
    } finally {
      set({ loading: false });
    }
  },

  loadStory: async (storyId) => {
    set({ loading: true, error: null });
    try {
      const data = await fetchStory(storyId);
      set({ currentStory: data });
    } catch (e: any) {
      set({ error: e.message });
    } finally {
      set({ loading: false });
    }
  },

  setCurrentStory: (story) => set({ currentStory: story }),
}));