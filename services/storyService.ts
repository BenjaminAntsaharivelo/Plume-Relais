import { supabase } from '../lib/supabase';
import { Story } from '../types';

// ── Créer une histoire ──────────────────────────────────────────
export async function createStory(payload: {
  title: string;
  opening_paragraph: string;
  author_id: string;
  visibility: 'public' | 'private';
  blind_mode: boolean;
  max_contributions: number;
  turn_duration_minutes: number;
  cover_url?: string;
}): Promise<Story> {
  const { data, error } = await supabase
    .from('stories')
    .insert(payload)
    .select()
    .single();

  if (error) throw error;

  await supabase.from('story_members').insert({
    story_id: data.id,
    user_id: payload.author_id,
  });

  return data;
}

// ── Histoires publiques ouvertes (Explorer) ─────────────────────
export async function fetchOpenStories(): Promise<Story[]> {
  const { data, error } = await supabase
    .from('stories')
    .select(`
      *,
      author:profiles!author_id(pseudo, avatar_url),
      member_count:story_members(count)
    `)
    .eq('visibility', 'public')
    .in('status', ['open', 'in_progress'])
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

// ── Mes histoires ───────────────────────────────────
export async function fetchMyStories(userId: string): Promise<Story[]> {
  const { data, error } = await supabase
    .from('story_members')
    .select(`
      story:stories(
        *,
        author:profiles!author_id(pseudo, avatar_url)
      )
    `)
    .eq('user_id', userId)
    .order('joined_at', { ascending: false });

  if (error) throw error;
  return (data ?? []).map((row: any) => row.story).filter(Boolean);
}

// ── Détail d'une histoire ───────────────────────────────────────
export async function fetchStory(storyId: string): Promise<Story> {
  const { data, error } = await supabase
    .from('stories')
    .select(`
      *,
      author:profiles!author_id(pseudo, avatar_url)
    `)
    .eq('id', storyId)
    .single();

  if (error) throw error;
  return data;
}

// ── Rejoindre une histoire ──────────────────────────────────────
export async function joinStory(storyId: string, userId: string) {
  const { error } = await supabase
    .from('story_members')
    .insert({ story_id: storyId, user_id: userId });

  if (error && error.code !== '23505') throw error; // ignore doublon
}

// ── Vérifier si membre ──────────────────────────────────────────
export async function isMember(storyId: string, userId: string): Promise<boolean> {
  const { data } = await supabase
    .from('story_members')
    .select('id')
    .eq('story_id', storyId)
    .eq('user_id', userId)
    .maybeSingle();

  return !!data;
}