export type Profile = {
  id: string;
  pseudo: string;
  avatar_url: string | null;
  score: number;
  created_at: string;
};

export type AuthUser = {
  id: string;
  email: string;
  profile: Profile;
};

export type StoryStatus = 'open' | 'in_progress' | 'finished';
export type StoryVisibility = 'public' | 'private';

export type Story = {
  id: string;
  title: string;
  cover_url: string | null;
  opening_paragraph: string;
  author_id: string;
  status: StoryStatus;
  visibility: StoryVisibility;
  blind_mode: boolean;
  max_contributions: number;
  turn_duration_minutes: number;
  current_turn: number;
  created_at: string;
  author?: Profile;
  member_count?: number;
};

export type Contribution = {
  id: string;
  story_id: string;
  author_id: string;
  content: string;
  turn_number: number;
  is_canon: boolean;
  vote_count: number;
  created_at: string;
  author?: Profile;
};

export type Vote = {
  id: string;
  contribution_id: string;
  story_id: string;
  voter_id: string;
  turn_number: number;
  created_at: string;
};