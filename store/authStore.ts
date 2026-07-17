import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { AuthUser, Profile } from '../types';

type AuthStore = {
  user: AuthUser | null;
  loading: boolean;
  setUser: (user: AuthUser | null) => void;
  logout: () => Promise<void>;
  fetchProfile: (userId: string) => Promise<Profile | null>;
};

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  loading: true,

  setUser: (user) => set({ user, loading: false }),

  logout: async () => {
    await supabase.auth.signOut();
    set({ user: null });
  },

  fetchProfile: async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !data) return null;
    return data as Profile;
  },
}));