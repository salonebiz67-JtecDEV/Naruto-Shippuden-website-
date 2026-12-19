import { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { getDailyQuizQuestions, QUIZ_QUESTIONS } from '../data/quizzes.ts';
import { useApp } from '../context/AppContext.tsx';
import { authFetch } from '../lib/firebase.ts';
import { MetadataLine } from '../components/shared/UI.tsx';
import type { QuizQuestion } from '../types/index.ts';

interface AttemptRow {
  id: number;
  mode: string;
  difficulty: string;
  score: number;
  total: number;
  quizDate: string;
  createdAt: string;
}

export function QuizzesPage() {
  const { user, openAuthModal, pushToast, refreshProfile } = useApp();
  const todayStr = new Date().toISOString().slice(0, 10);

  const [mode, setMode] = useState<'daily' | 'practice' | null>(null);
  const [difficulty, setDifficulty] = useState<'Mixed' | 'Easy' | 'Medium' | 'Hard'>('Mixed');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [rewardInfo, setRewardInfo] = useState<{ earnedPoints: number; rank: string } | null>(null);
  const [history, setHistory] = useState<AttemptRow[]>([]);

  useEffect(() => {
    if (!user) {
      setHistory([]);
      return;
    }
    authFetch('/api/quizzes/history')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { history?: AttemptRow[] } | null) => {
        if (d?.history) setHistory(d.history);
      })
      .catch(() => {});
  }, [user, finished]);

  const startDaily = () => {
    setMode('daily');
    setDifficulty('Mixed');
    setQuestions(getDailyQuizQuestions(todayStr));
    setIndex(0);
    setSelectedIdx(null);
    setScore(0);
    setFinished(false);
    setRewardInfo(null);
  };

  const startPractice = (diff: 'Mixed' | 'Easy' | 'Medium' | 'Hard') => {
    const pool = diff === 'Mixed' ? [...QUIZ_QUESTIONS] : QUIZ_QUESTIONS.filter((q) => q.difficulty === diff);
    pool.sort(() => Math.random() - 0.5);
    setMode('practice');
    setDifficulty(diff);
    setQuestions(pool.slice(0, 6));
    setIndex(0);
    setSelectedIdx(null);
    setScore(0);
    setFinished(false);
    setRewardInfo(null);
  };

  const currentQ = questions[index];

  const handleSelectOption = (optIdx: number) => {
    if (selectedIdx !== null || !currentQ) return;
    setSelectedIdx(optIdx);
    if (optIdx === currentQ.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = async () => {
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setSelectedIdx(null);
      return;
    }
    setFinished(true);
    if (user && mode) {
      try {
        const res = await authFetch('/api/quizzes/attempts', {
          method: 'POST',
          body: JSON.stringify({
            mode,
            difficulty,
            score,
            total: questions.length,
            quizDate: todayStr,
          }),
        });
        if (res.ok) {
          const d = (await res.json()) as { earnedPoints: number; rank: string };
          setRewardInfo({ earnedPoints: d.earnedPoints, rank: d.rank });
          await refreshProfile();
          pushToast(`Quiz recorded! +${d.earnedPoints} Ninja ID points.`, 'success');
        }
      } catch {
        pushToast('Completed locally, but could not sync score.', 'error');
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <div>
        <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#F47721]">Shinobi Academy</p>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-[#F4F4F6] mt-1">Ninja Quizzes</h1>
        <p className="text-sm text-[#989AA6] mt-1">
          Test your knowledge of villages, jutsu, clans, and history to advance your Ninja ID rank.
        </p>
      </div>

      {!mode ? (
        <div className="space-y-6">
          <div className="rounded-2xl bg-[#171923] border border-[#F47721]/45 p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#F47721]">
              <Sparkles className="w-5 h-5" />
              <span className="text-xs font-semibold uppercase tracking-wider">Daily Trial · {todayStr}</span>
            </div>
            <h2 className="font-display text-3xl font-bold text-[#F4F4F6]">Five-Question Daily Quiz</h2>
            <p className="text-sm text-[#D1D3DC]">
              Earn 5 points per correct answer when signed in. Same curated challenge for fans worldwide today.
            </p>
            <button
              type="button"
              onClick={startDaily}
              className="px-6 min-h-[48px] rounded-xl bg-[#F47721] text-[#090A0E] font-semibold text-sm hover:bg-[#FF8A3D] transition-colors"
            >
              Start Daily Quiz
            </button>
          </div>

          <div className="rounded-2xl bg-[#171923] border border-[#252836] p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#F4F4F6]">Practice Mode</h2>
            <p className="text-sm text-[#989AA6]">Choose a difficulty tier to sharpen your lore knowledge (2 points per correct answer).</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(['Mixed', 'Easy', 'Medium', 'Hard'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => startPractice(d)}
                  className="min-h-[46px] rounded-xl bg-[#111219] border border-[#252836] hover:border-[#F47721]/60 text-sm font-semibold text-[#F4F4F6] transition-colors"
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {history.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-display text-2xl font-bold text-[#F4F4F6]">Your Recent Attempts</h2>
              <div className="space-y-2">
                {history.slice(0, 6).map((h) => (
                  <div
                    key={h.id}
                    className="rounded-xl bg-[#171923] border border-[#252836] px-4 py-3 flex items-center justify-between text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#F4F4F6] capitalize">
                        {h.mode} Quiz ({h.difficulty})
                      </p>
                      <p className="text-xs text-[#989AA6]">{h.quizDate}</p>
                    </div>
                    <span className="font-mono font-semibold text-[#F47721] tabular-nums">
                      {h.score}/{h.total}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : finished ? (
        <div className="rounded-2xl bg-[#171923] border border-[#252836] p-8 text-center space-y-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#F47721]">Trial Complete</p>
          <h2 className="font-display text-5xl font-bold text-[#F4F4F6] tabular-nums">
            {score} / {questions.length}
          </h2>
          <p className="text-sm text-[#D1D3DC]">
            {score === questions.length
              ? 'Flawless mastery! True Hokage-level lore recall.'
              : score >= Math.ceil(questions.length * 0.6)
                ? 'Solid shinobi instincts. Keep sharpening your knowledge.'
                : 'Good training session. Review the archives and try again.'}
          </p>
          {rewardInfo && (
            <p className="text-sm font-medium text-[#F47721]">
              +{rewardInfo.earnedPoints} points awarded · Current rank: {rewardInfo.rank}
            </p>
          )}
          {!user && (
            <button
              type="button"
              onClick={() => openAuthModal('Sign in so future quiz scores count toward your Ninja ID rank.')}
              className="text-xs text-[#F47721] hover:underline"
            >
              Sign in to save future scores & rank up
            </button>
          )}
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setMode(null)}
              className="inline-flex items-center gap-2 px-5 min-h-[46px] rounded-xl bg-[#F47721] text-[#090A0E] font-semibold text-sm"
            >
              <RotateCcw className="w-4 h-4" />
              Play Again
            </button>
          </div>
        </div>
      ) : currentQ ? (
        <div className="rounded-2xl bg-[#171923] border border-[#252836] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <MetadataLine items={[currentQ.category, currentQ.difficulty, `Question ${index + 1} of ${questions.length}`]} />
            <span className="font-mono text-sm text-[#F47721] tabular-nums">Score: {score}</span>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F4F6] leading-snug">
            {currentQ.question}
          </h2>

          <div className="space-y-2.5">
            {currentQ.options.map((opt, optIdx) => {
              const revealed = selectedIdx !== null;
              const isSelected = selectedIdx === optIdx;
              const isCorrect = optIdx === currentQ.correctIndex;
              let style = 'bg-[#111219] border-[#252836] text-[#F4F4F6] hover:border-[#F47721]/50';
              if (revealed) {
                if (isCorrect) style = 'bg-[#4D9E6E]/20 border-[#4D9E6E] text-[#F4F4F6]';
                else if (isSelected) style = 'bg-[#A91D2B]/20 border-[#A91D2B] text-[#F4F4F6]';
                else style = 'bg-[#111219] border-[#252836] text-[#989AA6] opacity-70';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={revealed}
                  onClick={() => handleSelectOption(optIdx)}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm font-medium flex items-center justify-between gap-3 transition-colors min-h-[48px] ${style}`}
                >
                  <span>{opt}</span>
                  {revealed && isCorrect && <CheckCircle2 className="w-5 h-5 text-[#4D9E6E] shrink-0" />}
                  {revealed && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-[#A91D2B] shrink-0" />}
                </button>
              );
            })}
          </div>

          {selectedIdx !== null && (
            <div className="rounded-xl bg-[#111219] border border-[#252836] p-4 space-y-3">
              <p className="text-sm text-[#D1D3DC] leading-relaxed">{currentQ.explanation}</p>
              <button
                type="button"
                onClick={() => void handleNext()}
                className="w-full min-h-[46px] rounded-xl bg-[#F47721] text-[#090A0E] font-semibold text-sm hover:bg-[#FF8A3D]"
              >
                {index + 1 < questions.length ? 'Next Question' : 'View Results'}
              </button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
