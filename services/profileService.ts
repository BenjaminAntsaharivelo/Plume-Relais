import { supabase } from '../lib/supabase';
import { Profile } from '../types';

// ── Récupérer un profil ─────────────────────────────────────────
export async function fetchProfile(userId: string): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) throw error;
  return data;
}

// ── Mettre à jour pseudo / avatar ───────────────────────────────
export async function updateProfile(
  userId: string,
  updates: Partial<Pick<Profile, 'pseudo' | 'avatar_url'>>
): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ── Stats de l'utilisateur ──────────────────────────────────────
export async function fetchUserStats(userId: string): Promise<{
  storiesCreated: number;
  storiesJoined: number;
  canonContributions: number;
}> {
  const [created, joined, canon] = await Promise.all([
    supabase
      .from('stories')
      .select('id', { count: 'exact', head: true })
      .eq('author_id', userId),
    supabase
      .from('story_members')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId),
    supabase
      .from('contributions')
      .select('id', { count: 'exact', head: true })
      .eq('author_id', userId)
      .eq('is_canon', true),
  ]);

  return {
    storiesCreated: created.count ?? 0,
    storiesJoined: joined.count ?? 0,
    canonContributions: canon.count ?? 0,
  };
}

// ── Enregistrer le token push ────────────────────────────────────
export async function savePushToken(
  userId: string,
  token: string
): Promise<void> {
  await supabase
    .from('profiles')
    .update({ push_token: token } as any)
    .eq('id', userId);
}