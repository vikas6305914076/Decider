import { assertSupabaseConfigured, supabase, type FeedPoll, type PollRow, POLL_DURATION_MS, toFeedPoll } from '@/services/supabase';

type CreatePollParams = {
  question: string;
  optionA: string;
  optionB: string;
  optionAImageUrl: string | null;
  optionBImageUrl: string | null;
  createdBy: string;
};

export async function fetchActivePolls(userId?: string) {
  assertSupabaseConfigured();

  const { data: polls, error } = await supabase
    .from('polls')
    .select(
      'id, created_by, question, emoji_a, emoji_b, option_a_image_url, option_b_image_url, votes_a, votes_b, is_active, created_at'
    )
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(25);

  if (error) {
    throw error;
  }

  const livePolls = (polls ?? []).filter((poll) => {
    return new Date(poll.created_at).getTime() + POLL_DURATION_MS > Date.now();
  });

  let voteMap = new Map<string, 'A' | 'B'>();
  if (userId && livePolls.length > 0) {
    const pollIds = livePolls.map((poll) => poll.id);
    const { data: votes, error: votesError } = await supabase
      .from('votes')
      .select('poll_id, option_selected')
      .eq('user_id', userId)
      .in('poll_id', pollIds);

    if (votesError) {
      throw votesError;
    }

    voteMap = new Map(
      (votes ?? []).map((vote) => [vote.poll_id as string, vote.option_selected as 'A' | 'B'])
    );
  }

  return livePolls.map((poll) => toFeedPoll(poll, voteMap.get(poll.id) ?? null));
}

export async function createPoll({
  question,
  optionA,
  optionB,
  optionAImageUrl,
  optionBImageUrl,
  createdBy,
}: CreatePollParams) {
  assertSupabaseConfigured();

  const normalizedQuestion = question.trim();
  const normalizedOptionA = optionA.trim();
  const normalizedOptionB = optionB.trim();

  if (!createdBy) {
    throw new Error('You must be signed in to create a poll.');
  }

  if (!normalizedQuestion || !normalizedOptionA || !normalizedOptionB) {
    throw new Error('Question and both options are required.');
  }

  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError) {
    console.error('[poll-service] Failed to read session before createPoll', sessionError);
    throw sessionError;
  }

  if (!session?.user?.id) {
    throw new Error('Your session expired. Please sign in again.');
  }

  if (session.user.id !== createdBy) {
    throw new Error('Signed-in user does not match poll owner.');
  }

  const payload = {
    created_by: createdBy,
    question: normalizedQuestion,
    emoji_a: normalizedOptionA,
    emoji_b: normalizedOptionB,
    option_a_image_url: optionAImageUrl,
    option_b_image_url: optionBImageUrl,
    votes_a: 0,
    votes_b: 0,
    is_active: true,
  };

  const { data, error } = await supabase
    .from('polls')
    .insert(payload)
    .select(
      'id, created_by, question, emoji_a, emoji_b, option_a_image_url, option_b_image_url, votes_a, votes_b, is_active, created_at'
    )
    .single();

  if (error) {
    console.error('[poll-service] createPoll failed', { payload, error });
    throw error;
  }

  return data as PollRow;
}

export async function hasUserVoted(pollId: string, userId: string) {
  assertSupabaseConfigured();

  const { data, error } = await supabase
    .from('votes')
    .select('id, option_selected')
    .eq('poll_id', pollId)
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ? (data.option_selected as 'A' | 'B') : null;
}

export async function castVote(poll: FeedPoll, option: 'A' | 'B', userId: string) {
  assertSupabaseConfigured();

  const existingVote = await hasUserVoted(poll.id, userId);
  if (existingVote) {
    return {
      alreadyVoted: true,
      existingVote,
      poll: null as FeedPoll | null,
    };
  }

  const { error: voteError } = await supabase.from('votes').insert({
    poll_id: poll.id,
    user_id: userId,
    option_selected: option,
  });

  if (voteError) {
    throw voteError;
  }

  const patch =
    option === 'A'
      ? { votes_a: (poll.votes_a ?? 0) + 1 }
      : { votes_b: (poll.votes_b ?? 0) + 1 };

  const { data, error: pollError } = await supabase
    .from('polls')
    .update(patch)
    .eq('id', poll.id)
    .select(
      'id, created_by, question, emoji_a, emoji_b, option_a_image_url, option_b_image_url, votes_a, votes_b, is_active, created_at'
    )
    .single();

  if (pollError) {
    throw pollError;
  }

  return {
    alreadyVoted: false,
    existingVote: null as 'A' | 'B' | null,
    poll: toFeedPoll(data as PollRow, option),
  };
}
