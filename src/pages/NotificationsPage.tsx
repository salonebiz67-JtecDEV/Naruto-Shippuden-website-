import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCheck } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { authFetch } from '../lib/firebase.ts';
import { EmptyState, SkeletonCard } from '../components/shared/UI.tsx';

interface NotificationRow {
  id: number;
  title: string;
  body: string;
  read: boolean;
  href: string | null;
  createdAt: string;
}

export function NotificationsPage() {
  const { user, openAuthModal, refreshNotificationsCount, pushToast } = useApp();
  const [items, setItems] = useState<NotificationRow[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await authFetch('/api/notifications');
      if (!res.ok) throw new Error();
      const d = (await res.json()) as { items: NotificationRow[] };
      setItems(d.items ?? []);
    } catch {
      pushToast('Could not load notifications.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [user]);

  const markAllRead = async () => {
    try {
      await authFetch('/api/notifications/read-all', { method: 'POST' });
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
      await refreshNotificationsCount();
      pushToast('All notifications marked read.', 'success');
    } catch {
      pushToast('Could not update notifications.', 'error');
    }
  };

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14">
        <EmptyState
          title="Sign in for Notifications"
          description="Receive clan allegiance confirmations, quiz milestones, and account updates here."
          action={
            <button
              type="button"
              onClick={() => openAuthModal('Sign in to view your notifications.')}
              className="px-6 min-h-[46px] rounded-xl bg-[#F47721] text-[#090A0E] font-semibold text-sm"
            >
              Sign In with Google
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#F47721]">Inbox</p>
          <h1 className="font-display text-4xl font-bold text-[#F4F4F6]">Notifications</h1>
        </div>
        {items.some((n) => !n.read) && (
          <button
            type="button"
            onClick={() => void markAllRead()}
            className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-xl bg-[#171923] border border-[#252836] text-xs font-medium text-[#F4F4F6] hover:border-[#F47721]/50"
          >
            <CheckCheck className="w-4 h-4 text-[#F47721]" />
            Mark All Read
          </button>
        )}
      </div>

      {loading ? (
        <SkeletonCard height="h-28" />
      ) : items.length === 0 ? (
        <EmptyState title="All caught up" description="You have no notifications at the moment." />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl border p-4 space-y-1.5 ${
                n.read ? 'bg-[#111219] border-[#252836]' : 'bg-[#171923] border-[#F47721]/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#F4F4F6]">{n.title}</h2>
                <span className="text-[11px] text-[#989AA6]">{new Date(n.createdAt).toLocaleDateString()}</span>
              </div>
              <p className="text-xs text-[#D1D3DC] leading-relaxed">{n.body}</p>
              {n.href && (
                <Link to={n.href} className="inline-block text-xs font-medium text-[#F47721] hover:underline pt-1">
                  View
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
