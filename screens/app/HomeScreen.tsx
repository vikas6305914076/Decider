import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import Colors from '@/constants/Colors';
import { useAuth } from '@/hooks/useAuth';
import { castVote, fetchActivePolls } from '@/services/poll-service';
import { supabase, type FeedPoll, POLL_DURATION_MS, toFeedPoll, type PollRow } from '@/services/supabase';

function predictVibe(optionA: string, optionB: string, votesA: number, votesB: number) {
  const total = votesA + votesB;
  if (total === 0) {
    return 'AI Shadow sees a dead heat for now.';
  }

  const pctA = (votesA / total) * 100;
  const pctB = (votesB / total) * 100;
  const leader = pctA >= pctB ? optionA : optionB;

  if (Math.abs(pctA - pctB) < 8) {
    return `AI Shadow predicts a toss-up, but ${leader} is inching ahead.`;
  }

  return `The crowd is leaning toward ${leader}.`;
}

export default function HomeScreen() {
  const { user, showToast } = useAuth();
  const [polls, setPolls] = useState<FeedPoll[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyVoteId, setBusyVoteId] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());

  const refreshFeed = useCallback(async () => {
    try {
      const nextPolls = await fetchActivePolls(user?.id);
      setPolls(nextPolls);
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Failed to load polls.');
    } finally {
      setLoading(false);
    }
  }, [showToast, user?.id]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setLoading(true);
    refreshFeed();
  }, [refreshFeed]);

  useEffect(() => {
    const channel = supabase
      .channel('public:polls')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'polls' }, (payload) => {
        const updated = payload.new as PollRow;
        setPolls((current) =>
          current.map((poll) => (poll.id === updated.id ? toFeedPoll(updated, poll.userVote) : poll))
        );
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'polls' }, (payload) => {
        const inserted = payload.new as PollRow;
        setPolls((current) => {
          const exists = current.some((poll) => poll.id === inserted.id);
          if (exists) {
            return current;
          }

          return [toFeedPoll(inserted, null), ...current];
        });
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, []);

  const handleVote = async (poll: FeedPoll, option: 'A' | 'B') => {
    if (!user) {
      showToast('error', 'You must be logged in to vote.');
      return;
    }

    if (poll.userVote) {
      showToast('info', `You already voted ${poll.userVote} on this poll.`);
      return;
    }

    if (poll.expiresAtMs <= now) {
      showToast('error', 'This poll already expired.');
      return;
    }

    setBusyVoteId(poll.id);
    try {
      const result = await castVote(poll, option, user.id);
      if (result.alreadyVoted) {
        setPolls((current) =>
          current.map((currentPoll) =>
            currentPoll.id === poll.id
              ? { ...currentPoll, userVote: result.existingVote }
              : currentPoll
          )
        );
        showToast('info', `Vote already recorded as ${result.existingVote}.`);
        return;
      }

      setPolls((current) =>
        current.map((currentPoll) =>
          currentPoll.id === poll.id
            ? { ...(result.poll ?? currentPoll), userVote: option }
            : currentPoll
        )
      );
      showToast('success', `Vote ${option} sent. Realtime updates are active.`);
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Vote failed.');
    } finally {
      setBusyVoteId(null);
    }
  };

  const livePolls = useMemo(() => {
    return polls.filter((poll) => poll.expiresAtMs > now);
  }, [now, polls]);

  return (
    <LinearGradient colors={['#050816', '#0B1020', '#150F2E']} style={styles.container}>
      <FlatList
        data={livePolls}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.kicker}>REALTIME FEED</Text>
            <Text style={styles.title}>The Decider</Text>
            <Text style={styles.subtitle}>
              Poll updates stream in from Supabase without refresh. Vote once, then watch the table update live.
            </Text>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.emptyState}>
              <ActivityIndicator color={Colors.brand.lime} />
              <Text style={styles.emptyText}>Loading live feed...</Text>
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No live polls</Text>
              <Text style={styles.emptyText}>Create one in the Create tab and it will appear here.</Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <PollCard poll={item} now={now} busy={busyVoteId === item.id} onVote={handleVote} />
        )}
      />
    </LinearGradient>
  );
}

function PollCard({
  poll,
  now,
  busy,
  onVote,
}: {
  poll: FeedPoll;
  now: number;
  busy: boolean;
  onVote: (poll: FeedPoll, option: 'A' | 'B') => void;
}) {
  const remainingMs = Math.max(poll.expiresAtMs - now, 0);
  const ratio = remainingMs / POLL_DURATION_MS;
  const ringColor = remainingMs > 10_000 ? Colors.brand.lime : Colors.brand.pink;
  const aiText = predictVibe(poll.emoji_a, poll.emoji_b, poll.votes_a, poll.votes_b);

  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View>
          <Text style={styles.handle}>Public pulse</Text>
          <Text style={styles.creatorMeta}>{new Date(poll.created_at).toLocaleTimeString()}</Text>
        </View>
        <View style={[styles.timerBadge, { borderColor: ringColor }]}>
          <Text style={[styles.timerText, { color: ringColor }]}>{Math.ceil(remainingMs / 1000)}s</Text>
          <View style={styles.timerTrack}>
            <View
              style={[
                styles.timerFill,
                { width: `${Math.max(ratio, 0) * 100}%`, backgroundColor: ringColor },
              ]}
            />
          </View>
        </View>
      </View>

      <Text style={styles.question}>{poll.question}</Text>
      <Text style={styles.aiText}>{aiText}</Text>

      <VoteOption
        option="A"
        label={poll.emoji_a}
        imageUrl={poll.option_a_image_url}
        votes={poll.votes_a}
        totalVotes={poll.totalVotes}
        selected={poll.userVote === 'A'}
        disabled={busy || remainingMs <= 0 || !!poll.userVote}
        onPress={() => onVote(poll, 'A')}
      />
      <VoteOption
        option="B"
        label={poll.emoji_b}
        imageUrl={poll.option_b_image_url}
        votes={poll.votes_b}
        totalVotes={poll.totalVotes}
        selected={poll.userVote === 'B'}
        disabled={busy || remainingMs <= 0 || !!poll.userVote}
        onPress={() => onVote(poll, 'B')}
      />
    </View>
  );
}

function VoteOption({
  option,
  label,
  imageUrl,
  votes,
  totalVotes,
  selected,
  disabled,
  onPress,
}: {
  option: 'A' | 'B';
  label: string;
  imageUrl: string | null;
  votes: number;
  totalVotes: number;
  selected: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const percentage = totalVotes === 0 ? 0 : (votes / totalVotes) * 100;

  return (
    <Pressable
      style={[styles.optionButton, selected ? styles.optionButtonSelected : null]}
      onPress={onPress}
      disabled={disabled}>
      <View style={styles.optionBarBase}>
        <View style={[styles.optionBarFill, { width: `${percentage}%` }]} />
      </View>
      {imageUrl ? <Image source={{ uri: imageUrl }} style={styles.optionImage} /> : null}
      <View style={styles.optionRow}>
        <Text style={styles.optionPill}>{option}</Text>
        <Text style={styles.optionText}>{label}</Text>
        <Text style={styles.optionMeta}>{votes}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { padding: 18, paddingTop: 54, paddingBottom: 120 },
  header: { marginBottom: 18, gap: 10 },
  kicker: {
    color: Colors.brand.lime,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
  },
  title: { color: '#F5F7FB', fontSize: 38, fontWeight: '900' },
  subtitle: { color: '#A7B0C1', fontSize: 16, lineHeight: 23 },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 40, gap: 10 },
  emptyTitle: { color: '#F5F7FB', fontSize: 22, fontWeight: '800' },
  emptyText: { color: '#A7B0C1', textAlign: 'center', lineHeight: 21 },
  card: {
    backgroundColor: 'rgba(16,20,39,0.96)',
    borderWidth: 1,
    borderColor: '#222948',
    borderRadius: 28,
    padding: 18,
    marginBottom: 16,
    gap: 12,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  handle: { color: '#F5F7FB', fontSize: 16, fontWeight: '800' },
  creatorMeta: { color: '#909CB2', fontSize: 13 },
  timerBadge: {
    minWidth: 92,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#090E1E',
  },
  timerText: { fontWeight: '900', fontSize: 18 },
  timerTrack: {
    width: 64,
    height: 6,
    borderRadius: 999,
    backgroundColor: '#1F2743',
    overflow: 'hidden',
  },
  timerFill: { height: '100%', borderRadius: 999 },
  question: { color: '#F5F7FB', fontSize: 24, fontWeight: '900', lineHeight: 29 },
  aiText: { color: '#A3FF12', fontSize: 14, fontWeight: '700', lineHeight: 20 },
  optionButton: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2A3156',
    backgroundColor: '#0B1020',
    overflow: 'hidden',
  },
  optionButtonSelected: { borderColor: Colors.brand.lime },
  optionBarBase: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0B1020',
  },
  optionBarFill: { height: '100%', backgroundColor: 'rgba(139,92,246,0.24)' },
  optionImage: {
    width: '100%',
    height: 170,
  },
  optionRow: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  optionPill: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#24173E',
    color: '#E9D5FF',
    textAlign: 'center',
    lineHeight: 28,
    fontWeight: '900',
  },
  optionText: { color: '#F5F7FB', fontSize: 16, fontWeight: '800', flex: 1 },
  optionMeta: { color: Colors.brand.lime, fontWeight: '800' },
});
