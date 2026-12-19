import React, { useEffect, useState } from 'react';
import { Flag, Heart, MessageSquare, Plus, Send, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { authFetch, optionalAuthFetch } from '../lib/firebase.ts';
import { EmptyState, MetadataLine, SkeletonCard } from '../components/shared/UI.tsx';
import type { CommunityCommentDTO, CommunityPostDTO } from '../types/index.ts';

const POST_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'general', label: 'General' },
  { id: 'theory', label: 'Theories' },
  { id: 'clan', label: 'Clans' },
  { id: 'village', label: 'Villages' },
];

export function CommunityPage() {
  const { user, openAuthModal, pushToast } = useApp();
  const [category, setCategory] = useState('all');
  const [posts, setPosts] = useState<CommunityPostDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [postCat, setPostCat] = useState<'general' | 'theory' | 'clan' | 'village'>('general');
  const [submitting, setSubmitting] = useState(false);

  const [expandedPostId, setExpandedPostId] = useState<number | null>(null);
  const [commentsByPost, setCommentsByPost] = useState<Record<number, CommunityCommentDTO[]>>({});
  const [commentText, setCommentText] = useState('');
  const [reportTargetId, setReportTargetId] = useState<number | null>(null);
  const [reportReason, setReportReason] = useState('');

  const loadPosts = async (cat: string) => {
    setLoading(true);
    try {
      const res = await optionalAuthFetch(`/api/community/posts?category=${encodeURIComponent(cat)}`);
      if (!res.ok) throw new Error();
      const d = (await res.json()) as { posts: CommunityPostDTO[] };
      setPosts(d.posts ?? []);
    } catch {
      pushToast('Could not load community discussions.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPosts(category);
  }, [category, user?.uid]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal('Sign in to publish a discussion post.');
      return;
    }
    if (title.trim().length < 4 || body.trim().length < 8) {
      pushToast('Please write a headline (4+ chars) and message (8+ chars).', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await authFetch('/api/community/posts', {
        method: 'POST',
        body: JSON.stringify({ category: postCat, title: title.trim(), body: body.trim() }),
      });
      const data = (await res.json()) as { post?: CommunityPostDTO; error?: string };
      if (!res.ok) {
        pushToast(data.error || 'Could not publish post.', 'error');
        return;
      }
      if (data.post) {
        setPosts((prev) => [data.post!, ...prev]);
      }
      setTitle('');
      setBody('');
      setComposerOpen(false);
      pushToast('Discussion published.', 'success');
    } catch {
      pushToast('Failed to publish discussion.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (postId: number) => {
    if (!user) {
      openAuthModal('Sign in to react to community posts.');
      return;
    }
    try {
      const res = await authFetch(`/api/community/posts/${postId}/like`, { method: 'POST' });
      if (!res.ok) return;
      const d = (await res.json()) as { liked: boolean; likesCount: number };
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, likedByMe: d.liked, likesCount: d.likesCount } : p)),
      );
    } catch {
      pushToast('Could not update reaction.', 'error');
    }
  };

  const handleDelete = async (postId: number) => {
    try {
      const res = await authFetch(`/api/community/posts/${postId}`, { method: 'DELETE' });
      if (!res.ok) {
        pushToast('You can only delete your own posts.', 'error');
        return;
      }
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      pushToast('Post deleted.', 'info');
    } catch {
      pushToast('Could not delete post.', 'error');
    }
  };

  const toggleComments = async (postId: number) => {
    if (expandedPostId === postId) {
      setExpandedPostId(null);
      return;
    }
    setExpandedPostId(postId);
    try {
      const res = await fetch(`/api/community/posts/${postId}/comments`);
      if (!res.ok) return;
      const d = (await res.json()) as { comments: CommunityCommentDTO[] };
      setCommentsByPost((prev) => ({ ...prev, [postId]: d.comments ?? [] }));
    } catch {
      // Non-fatal
    }
  };

  const handleAddComment = async (postId: number) => {
    if (!user) {
      openAuthModal('Sign in to reply to discussions.');
      return;
    }
    if (commentText.trim().length < 2) return;
    try {
      const res = await authFetch(`/api/community/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ body: commentText.trim() }),
      });
      const d = (await res.json()) as { comment?: CommunityCommentDTO; error?: string };
      if (!res.ok) {
        pushToast(d.error || 'Could not post comment.', 'error');
        return;
      }
      if (d.comment) {
        setCommentsByPost((prev) => ({ ...prev, [postId]: [...(prev[postId] ?? []), d.comment!] }));
        setPosts((prev) =>
          prev.map((p) => (p.id === postId ? { ...p, commentsCount: p.commentsCount + 1 } : p)),
        );
      }
      setCommentText('');
    } catch {
      pushToast('Could not submit reply.', 'error');
    }
  };

  const handleReportSubmit = async () => {
    if (!user || reportTargetId === null) {
      openAuthModal('Sign in to report posts for moderation.');
      return;
    }
    if (reportReason.trim().length < 4) return;
    try {
      const res = await authFetch(`/api/community/posts/${reportTargetId}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason: reportReason.trim() }),
      });
      if (!res.ok) throw new Error();
      setReportTargetId(null);
      setReportReason('');
      pushToast('Report submitted for moderation review.', 'success');
    } catch {
      pushToast('Could not submit report.', 'error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#F47721]">Worldwide Hub</p>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-[#F4F4F6] mt-1">
            Shinobi Community
          </h1>
          <p className="text-sm text-[#989AA6] mt-1">
            Share theories, debate legendary battles, and talk with clans worldwide.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!user) {
              openAuthModal('Sign in to start a community discussion.');
              return;
            }
            setComposerOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-5 min-h-[46px] rounded-xl bg-[#F47721] text-[#090A0E] font-semibold text-sm hover:bg-[#FF8A3D] transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          New Post
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {POST_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.id)}
            className={`px-4 min-h-[38px] rounded-lg border text-xs font-medium whitespace-nowrap ${
              category === c.id
                ? 'bg-[#F47721] border-[#F47721] text-[#090A0E]'
                : 'bg-[#171923] border-[#252836] text-[#989AA6] hover:text-[#F4F4F6]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Post Composer */}
      {composerOpen && (
        <form
          onSubmit={handlePublish}
          className="rounded-2xl bg-[#171923] border border-[#F47721]/50 p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-[#F4F4F6]">Create Discussion</h2>
            <button type="button" onClick={() => setComposerOpen(false)} aria-label="Close composer" className="text-[#989AA6] p-1">
              <X className="w-5 h-5" />
            </button>
          </div>
          <select
            value={postCat}
            onChange={(e) => setPostCat(e.target.value as 'general' | 'theory' | 'clan' | 'village')}
            className="w-full sm:w-48 min-h-[42px] px-3 rounded-lg bg-[#111219] border border-[#252836] text-xs font-medium text-[#F4F4F6]"
          >
            <option value="general">General</option>
            <option value="theory">Theory</option>
            <option value="clan">Clan Discussion</option>
            <option value="village">Village Discussion</option>
          </select>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Discussion headline"
            maxLength={120}
            className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#111219] border border-[#252836] text-sm text-[#F4F4F6] placeholder-[#989AA6] focus:outline-none focus:border-[#F47721]"
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Share your thoughts respectfully with the community..."
            rows={4}
            maxLength={2000}
            className="w-full p-3.5 rounded-xl bg-[#111219] border border-[#252836] text-sm text-[#F4F4F6] placeholder-[#989AA6] focus:outline-none focus:border-[#F47721]"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="px-4 min-h-[44px] rounded-xl border border-[#252836] text-sm text-[#989AA6]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 min-h-[44px] rounded-xl bg-[#F47721] text-[#090A0E] text-sm font-semibold hover:bg-[#FF8A3D]"
            >
              {submitting ? 'Publishing...' : 'Publish'}
            </button>
          </div>
        </form>
      )}

      {/* Feed */}
      {loading ? (
        <div className="space-y-4">
          <SkeletonCard height="h-36" />
          <SkeletonCard height="h-36" />
        </div>
      ) : posts.length === 0 ? (
        <EmptyState
          title="No discussions yet"
          description="Be the first shinobi to share a theory, debate a battle, or rally your clan here."
          action={
            <button
              type="button"
              onClick={() => (user ? setComposerOpen(true) : openAuthModal('Sign in to publish the first post.'))}
              className="px-5 min-h-[44px] rounded-xl bg-[#F47721] text-[#090A0E] text-sm font-semibold"
            >
              Write First Post
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const isExpanded = expandedPostId === post.id;
            const comments = commentsByPost[post.id] ?? [];
            return (
              <article
                key={post.id}
                className="rounded-2xl bg-[#171923] border border-[#252836] p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <MetadataLine
                      items={[
                        post.author.username,
                        post.author.clanSlug ? post.author.clanSlug.toUpperCase() : post.author.rank,
                        post.category,
                        new Date(post.createdAt).toLocaleDateString(),
                      ]}
                    />
                    <h2 className="font-display text-2xl font-bold text-[#F4F4F6] mt-1">{post.title}</h2>
                  </div>
                  {post.isOwner && (
                    <button
                      type="button"
                      onClick={() => void handleDelete(post.id)}
                      aria-label="Delete your post"
                      className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-[#989AA6] hover:text-[#A91D2B]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <p className="text-sm text-[#D1D3DC] leading-relaxed whitespace-pre-line">{post.body}</p>

                <div className="flex items-center gap-4 pt-2 border-t border-[#252836]">
                  <button
                    type="button"
                    onClick={() => void handleLike(post.id)}
                    className={`inline-flex items-center gap-1.5 text-xs font-medium min-h-[36px] ${
                      post.likedByMe ? 'text-[#A91D2B]' : 'text-[#989AA6] hover:text-[#F4F4F6]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${post.likedByMe ? 'fill-[#A91D2B]' : ''}`} />
                    <span className="tabular-nums">{post.likesCount}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleComments(post.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#989AA6] hover:text-[#F4F4F6] min-h-[36px]"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span className="tabular-nums">{post.commentsCount} Replies</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportTargetId(post.id)}
                    className="inline-flex items-center gap-1.5 text-xs text-[#989AA6] hover:text-[#F47721] ml-auto min-h-[36px]"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    Report
                  </button>
                </div>

                {isExpanded && (
                  <div className="pt-3 border-t border-[#252836] space-y-3">
                    {comments.map((cm) => (
                      <div key={cm.id} className="rounded-xl bg-[#111219] border border-[#252836] p-3">
                        <MetadataLine items={[cm.author.username, cm.author.rank, new Date(cm.createdAt).toLocaleDateString()]} />
                        <p className="text-sm text-[#D1D3DC] mt-1">{cm.body}</p>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder={user ? 'Write a reply...' : 'Sign in to reply...'}
                        className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#111219] border border-[#252836] text-sm text-[#F4F4F6] placeholder-[#989AA6] focus:outline-none focus:border-[#F47721]"
                      />
                      <button
                        type="button"
                        onClick={() => void handleAddComment(post.id)}
                        aria-label="Send reply"
                        className="min-h-[42px] min-w-[44px] rounded-xl bg-[#F47721] text-[#090A0E] flex items-center justify-center"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Report Modal */}
      {reportTargetId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75">
          <div className="w-full max-w-md rounded-2xl bg-[#111219] border border-[#252836] p-5 space-y-4">
            <h3 className="font-display text-2xl font-bold text-[#F4F4F6]">Report Discussion</h3>
            <p className="text-xs text-[#989AA6]">Help keep SHINOBIVERSE respectful. Briefly describe why this post should be reviewed.</p>
            <textarea
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              rows={3}
              placeholder="Spam, harassment, unmarked spoilers..."
              className="w-full p-3 rounded-xl bg-[#171923] border border-[#252836] text-sm text-[#F4F4F6]"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReportTargetId(null)} className="px-4 min-h-[42px] rounded-lg border border-[#252836] text-sm text-[#989AA6]">
                Cancel
              </button>
              <button type="button" onClick={() => void handleReportSubmit()} className="px-4 min-h-[42px] rounded-lg bg-[#A91D2B] text-[#F4F4F6] text-sm font-semibold">
                Submit Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
