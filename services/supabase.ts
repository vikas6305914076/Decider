export { assertSupabaseConfigured, supabase, supabaseConfig, supabaseConfigError } from '@/services/supabaseClient';

export const POLL_DURATION_MS = 60_000;

export type PollRow = {
  id: string;
  created_by: string | null;
  question: string;
  emoji_a: string;
  emoji_b: string;
  option_a_image_url: string | null;
  option_b_image_url: string | null;
  votes_a: number;
  votes_b: number;
  is_active: boolean;
  created_at: string;
};

export type VoteRow = {
  id: string;
  poll_id: string;
  user_id: string;
  option_selected: 'A' | 'B';
  created_at: string;
};

export type FeedPoll = PollRow & {
  userVote: 'A' | 'B' | null;
  expiresAtMs: number;
  totalVotes: number;
};

export function toFeedPoll(poll: PollRow, userVote: 'A' | 'B' | null): FeedPoll {
  const votesA = poll.votes_a ?? 0;
  const votesB = poll.votes_b ?? 0;

  return {
    ...poll,
    votes_a: votesA,
    votes_b: votesB,
    userVote,
    expiresAtMs: new Date(poll.created_at).getTime() + POLL_DURATION_MS,
    totalVotes: votesA + votesB,
  };
}
