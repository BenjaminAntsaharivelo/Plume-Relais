import { supabase } from '../lib/supabase';
import { Contribution, Vote } from '../types';

// ── Paragraphes canon (histoire officielle) ─────────────────────
export async function fetchCanonContributions(
  storyId: string
): Promise<Contribution[]> {
  const { data, error } = await supabase
    .from('contributions')
    .select('*, author:profiles!author_id(pseudo, avatar_url)')
    .eq('story_id', storyId)
    .eq('is_canon', true)
    .order('turn_number', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

// ── Propositions du tour en cours ───────────────────────────────
export async function fetchTurnProposals(
  storyId: string,
  turnNumber: number
): Promise<Contribution[]> {
  const { data, error } = await supabase
    .from('contributions')
    .select('*, author:profiles!author_id(pseudo, avatar_url)')
    .eq('story_id', storyId)
    .eq('turn_number', turnNumber)
    .eq('is_canon', false)
    .order('vote_count', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

// ── Soumettre une proposition ────────────────────────────────────
export async function submitContribution(payload: {
  story_id: string;
  author_id: string;
  content: string;
  turn_number: number;
}): Promise<Contribution> {
  const { data: existing } = await supabase
    .from('contributions')
    .select('id')
    .eq('story_id', payload.story_id)
    .eq('author_id', payload.author_id)
    .eq('turn_number', payload.turn_number)
    .maybeSingle();

  if (existing) throw new Error('Tu as déjà proposé une suite ce tour.');

  const { data, error } = await supabase
    .from('contributions')
    .insert(payload)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ── Voter pour une proposition ───────────────────────────────────
export async function voteForContribution(payload: {
  contribution_id: string;
  story_id: string;
  voter_id: string;
  turn_number: number;
}): Promise<void> {
  const { error } = await supabase.from('votes').insert(payload);

  if (error && error.code === '23505') {
    throw new Error('Tu as déjà voté ce tour.');
  }
  if (error) throw error;
}

// ── Récupérer son propre vote du tour ───────────────────────────
export async function fetchMyVote(
  storyId: string,
  userId: string,
  turnNumber: number
): Promise<Vote | null> {
  const { data } = await supabase
    .from('votes')
    .select('*')
    .eq('story_id', storyId)
    .eq('voter_id', userId)
    .eq('turn_number', turnNumber)
    .maybeSingle();

  return data;
}

// ── Clôturer le tour ─────────────────────────────────
export async function closeTurn(
  storyId: string,
  turnNumber: number
): Promise<void> {
  const { error } = await supabase.rpc('close_turn', {
    p_story_id: storyId,
    p_turn: turnNumber,
  });
  if (error) throw error;
}