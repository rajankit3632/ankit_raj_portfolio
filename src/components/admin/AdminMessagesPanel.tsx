import { Mail, MailOpen, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { portfolioApi } from '../../services/api';
import type { ContactMessageItem } from '../../types/portfolio';

interface AdminMessagesPanelProps {
  token: string;
  messages: ContactMessageItem[];
  onUpdated: () => Promise<void>;
}

export function AdminMessagesPanel({ token, messages, onUpdated }: AdminMessagesPanelProps) {
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [error, setError] = useState<string | null>(null);

  const visibleMessages =
    filter === 'unread' ? messages.filter((m) => !m.read) : messages;

  const toggleRead = async (msg: ContactMessageItem) => {
    setError(null);
    try {
      await portfolioApi.markMessageRead(token, msg.id, !msg.read);
      await onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update message.');
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      await portfolioApi.deleteMessage(token, id);
      await onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete message.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-base font-bold text-ink">Contact Messages</h2>
          <p className="text-xs text-ink/60">
            Messages submitted through your public portfolio contact form.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-[10px] border border-slate-200 bg-surface p-1 self-start shadow-xs">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`rounded-[7px] px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              filter === 'all'
                ? 'bg-primary text-white shadow-xs'
                : 'text-ink/70 hover:text-primary'
            }`}
          >
            All ({messages.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('unread')}
            className={`rounded-[7px] px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              filter === 'unread'
                ? 'bg-primary text-white shadow-xs'
                : 'text-ink/70 hover:text-primary'
            }`}
          >
            Unread ({messages.filter((m) => !m.read).length})
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B]">
          {error}
        </div>
      )}

      {visibleMessages.length === 0 ? (
        <div className="rounded-[14px] border border-slate-200 bg-surface p-12 text-center shadow-xs">
          <Mail className="mx-auto h-7 w-7 text-secondary" />
          <p className="mt-3 text-sm font-medium text-ink">
            {filter === 'unread' ? 'No unread messages.' : 'No contact submissions yet.'}
          </p>
          <p className="mt-1 text-xs text-ink/60">
            Submissions from recruiters and collaborators will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleMessages.map((msg) => (
            <article
              key={msg.id}
              className={`rounded-[14px] border p-5 shadow-xs transition-colors ${
                msg.read
                  ? 'border-slate-200 bg-surface'
                  : 'border-primary/35 bg-primary/[0.04]'
              }`}
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-ink">{msg.name}</span>
                    <span className="text-ink/35">·</span>
                    <a
                      href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: ${msg.subject}`)}`}
                      className="text-primary hover:underline"
                    >
                      {msg.email}
                    </a>
                    <span className="text-ink/35">·</span>
                    <span className="font-mono text-[11px] text-ink/60 tabular-nums">
                      {new Date(msg.createdAt).toLocaleString()}
                    </span>
                    {!msg.read && (
                      <>
                        <span className="text-ink/35">·</span>
                        <span className="font-medium text-primary">Unread</span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-sm font-bold text-ink">
                    {msg.subject}
                  </h3>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void toggleRead(msg)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-surface px-3 text-xs font-medium text-ink hover:border-primary/40 hover:bg-background hover:text-primary transition-colors cursor-pointer"
                  >
                    {msg.read ? (
                      <>
                        <Mail className="h-3.5 w-3.5 text-secondary" />
                        <span>Mark Unread</span>
                      </>
                    ) : (
                      <>
                        <MailOpen className="h-3.5 w-3.5 text-primary" />
                        <span>Mark Read</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(msg.id)}
                    aria-label="Delete message"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#FECACA] bg-surface px-2.5 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink/80">
                {msg.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
