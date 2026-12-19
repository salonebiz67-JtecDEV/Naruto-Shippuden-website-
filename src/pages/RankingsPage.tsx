import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import { CLANS } from '../data/clans.ts';
import { useApp } from '../context/AppContext.tsx';
import { authFetch, optionalAuthFetch } from '../lib/firebase.ts';
import { MetadataLine, SkeletonCard } from '../components/shared/UI.tsx';
import type { PollDTO } from '../types/index.ts';

interface LeaderboardRow {
  id: number;
  username: string;
  ninjaId: string;
  rank: string;
  quizPoints: number;
  selectedClanSlug: string | null;
  selectedVillageSlug: string;
}

export function RankingsPage() {
  const { user, openAuthModal, pushToast } = useApp();
  const [polls, setPolls] = useState<PollDTO[]>([]);
  const [clanCounts, setClanCounts] = useState<Record<string, number>>({});
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [votingSlug, setVotingSlug] = useState<string | null>(null);

  const loadRankings = async () => {
    setLoading(true);
    try {
      const res = await optionalAuthFetch('/api/rankings');
      if (!res.ok) throw new Error();
      const d = (await res.json()) as {
        polls: PollDTO[];
        clanCounts: Record<string, number>;
        leaderboard: LeaderboardRow[];
      };
      setPolls(d.polls ?? []);
      setClanCounts(d.clanCounts ?? {});
      setLeaderboard(d.leaderboard ?? []);
    } catch {
      pushToast('Could not load rankings right now.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRankings();
  }, [user?.uid]);

  const handleVote = async (slug: string, optionId: string) => {
    if (!user) {
      openAuthModal('Sign in to cast your vote in community polls.');
      return;
    }
    setVotingSlug(slug);
    try {
      const res = await authFetch(`/api/polls/${slug}/vote`, {
        method: 'POST',
        body: JSON.stringify({ optionId }),
      });
      const d = (await res.json()) as { polls?: PollDTO[]; error?: string };
      if (!res.ok) {
        pushToast(d.error || 'Could not record vote.', 'error');
        return;
      }
      if (d.polls) setPolls(d.polls);
      pushToast('Vote recorded!', 'success');
    } catch {
      pushToast('Network error submitting vote.', 'error');
    } finally {
      setVotingSlug(null);
    }
  };

  const clanStandings = [...CLANS]
    .map((c) => ({ ...c, count: clanCounts[c.slug] ?? 0 }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 space-y-8">
      <div>
        <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#F47721]">Live Fan Votes</p>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-[#F4F4F6] mt-1">
          Polls & Rankings
        </h1>
        <p className="text-sm text-[#989AA6] mt-1">
          All tallies come directly from registered SHINOBIVERSE votes—one vote per member per poll.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          <SkeletonCard height="h-56" />
          <SkeletonCard height="h-56" />
        </div>
      ) : (
        <>
          {/* Live Polls */}
          <section className="space-y-4">
            <h2 className="font-display text-3xl font-bold text-[#F4F4F6]">Community Polls</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {polls.map((poll) => (
                <div key={poll.slug} className="rounded-2xl bg-[#171923] border border-[#252836] p-5 space-y-4">
                  <div>
                    <MetadataLine items={[poll.category, `${poll.totalVotes} vote(s)`]} />
                    <h3 className="font-display text-2xl font-bold text-[#F4F4F6] mt-1 leading-snug">
                      {poll.question}
                    </h3>
                  </div>

                  <div className="space-y-2.5">
                    {poll.options.map((opt) => {
                      const picked = poll.userVoteOptionId === opt.id;
                      const showBar = poll.userVoteOptionId !== null || poll.totalVotes > 0;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={Boolean(poll.userVoteOptionId) || votingSlug === poll.slug}
                          onClick={() => void handleVote(poll.slug, opt.id)}
                          className={`relative w-full text-left rounded-xl border overflow-hidden px-3.5 py-2.5 transition-colors min-h-[48px] ${
                            picked
                              ? 'border-[#F47721] bg-[#111219]'
                              : 'border-[#252836] bg-[#111219] hover:border-[#F47721]/50'
                          }`}
                        >
                          {showBar && (
                            <div
                              className="absolute inset-y-0 left-0 transition-all duration-500"
                              style={{
                                width: `${opt.percentage}%`,
                                backgroundColor: picked ? 'rgba(244,119,33,0.25)' : 'rgba(255,255,255,0.06)',
                              }}
                            />
                          )}
                          <div className="relative z-10 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-[#F4F4F6] truncate">{opt.label}</p>
                              {opt.subtitle && <p className="text-[11px] text-[#989AA6] truncate">{opt.subtitle}</p>}
                            </div>
                            <span className="font-mono text-xs text-[#F4F4F6] tabular-nums shrink-0">
                              {opt.percentage}% ({opt.votes})
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Clan Membership Standings & Quiz Leaderboard */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="rounded-2xl bg-[#171923] border border-[#252836] p-5 space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#F4F4F6]">Clan Membership Standings</h2>
              <div className="space-y-2.5">
                {clanStandings.map((c, idx) => (
                  <div key={c.slug} className="flex items-center justify-between py-2 border-b border-[#252836] last:border-0 text-sm">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-[#989AA6] w-5 tabular-nums">{idx + 1}.</span>
                      <span className="text-[#F4F4F6] font-medium">{c.name}</span>
                    </div>
                    <span className="font-mono text-xs text-[#F47721] tabular-nums">{c.count} members</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl bg-[#171923] border border-[#252836] p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#F47721]" />
                <h2 className="font-display text-2xl font-bold text-[#F4F4F6]">Top Quiz Shinobi</h2>
              </div>
              {leaderboard.length === 0 ? (
                <p className="text-sm text-[#989AA6]">Complete a daily quiz while signed in to claim the first spot.</p>
              ) : (
                <div className="space-y-2.5">
                  {leaderboard.map((row, idx) => (
                    <div key={row.id} className="flex items-center justify-between py-2 border-b border-[#252836] last:border-0 text-sm">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-xs text-[#989AA6] w-5 tabular-nums">{idx + 1}.</span>
                        <div className="min-w-0">
                          <p className="text-[#F4F4F6] font-medium truncate">{row.username}</p>
                          <p className="text-[11px] text-[#989AA6]">{row.rank} · {row.ninjaId}</p>
                        </div>
                      </div>
                      <span className="font-mono text-xs text-[#F47721] tabular-nums shrink-0">{row.quizPoints} pts</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
