import {
  Award,
  Briefcase,
  Code2,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  User,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AdminEducationPanel } from '../components/admin/AdminEducationPanel';
import { AdminExperiencePanel } from '../components/admin/AdminExperiencePanel';
import { AdminHonorsPanel } from '../components/admin/AdminHonorsPanel';
import { AdminMessagesPanel } from '../components/admin/AdminMessagesPanel';
import { AdminProfilePanel } from '../components/admin/AdminProfilePanel';
import { AdminProjectsPanel } from '../components/admin/AdminProjectsPanel';
import { AdminSkillsPanel } from '../components/admin/AdminSkillsPanel';
import { useAuth } from '../context/AuthContext';
import { portfolioApi } from '../services/api';
import type { AdminOverview, ContactMessageItem, PortfolioPayload } from '../types/portfolio';

type AdminTab =
  | 'overview'
  | 'profile'
  | 'projects'
  | 'skills'
  | 'experience'
  | 'education'
  | 'honors'
  | 'messages';

const NAV_TABS: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile & Résumé', icon: User },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'skills', label: 'Skills', icon: Code2 },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'honors', label: 'Certifications & Awards', icon: Award },
  { id: 'messages', label: 'Messages', icon: Mail },
];

export function AdminDashboardPage() {
  const { token, admin, isAuthenticated, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [portfolio, setPortfolio] = useState<PortfolioPayload | null>(null);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    if (!token) return;
    setError(null);
    try {
      const [portfolioRes, overviewRes, messagesRes] = await Promise.all([
        portfolioApi.getPortfolio(),
        portfolioApi.getOverview(token),
        portfolioApi.listMessages(token),
      ]);
      setPortfolio(portfolioRes);
      setOverview(overviewRes);
      setMessages(messagesRes.messages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (isAuthenticated) {
      void loadAll();
    }
  }, [isAuthenticated, loadAll]);

  if (!isAuthenticated || !token || !admin) {
    return <Navigate to="/admin/login" replace />;
  }

  const currentTabMeta = NAV_TABS.find((t) => t.id === activeTab) || NAV_TABS[0];

  return (
    <div className="min-h-screen bg-background text-ink">
      <div className="flex min-h-screen flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="w-full border-b border-slate-200 bg-surface lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0">
          <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
            <span className="font-display text-sm font-bold tracking-[0.05em] text-ink">
              PORTFOLIO <span className="text-primary">ADMIN</span>
            </span>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline lg:hidden"
            >
              <span>Public Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>

          <nav
            aria-label="Admin sections"
            className="flex gap-1 overflow-x-auto p-3 lg:flex-col lg:overflow-visible"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              const unread =
                tab.id === 'messages' ? overview?.counts.unreadMessages || 0 : 0;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-between gap-2.5 rounded-[10px] px-3 py-2.5 text-left text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-primary text-white shadow-xs shadow-primary/25'
                      : 'text-ink/70 hover:bg-secondary/12 hover:text-primary'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${active ? 'text-white' : 'text-secondary'}`}
                    />
                    <span>{tab.label}</span>
                  </span>
                  {unread > 0 && (
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? 'text-white' : 'font-semibold text-primary'
                      }`}
                    >
                      {unread}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="hidden border-t border-slate-200 p-4 lg:block">
            <p className="truncate text-xs font-medium text-ink">{admin.name}</p>
            <p className="truncate text-[11px] text-ink/60">{admin.email}</p>
            <button
              type="button"
              onClick={logout}
              className="mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-[9px] border border-slate-300 bg-surface text-xs font-medium text-ink/80 hover:border-primary/40 hover:bg-background hover:text-primary transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 min-w-0">
          <header className="flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-surface px-5 sm:px-8">
            <div className="flex items-center gap-2 text-xs text-ink/60">
              <span>Admin</span>
              <span className="text-accent">/</span>
              <span className="font-semibold text-ink">{currentTabMeta.label}</span>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to="/"
                className="inline-flex h-9 items-center gap-1.5 rounded-[9px] bg-secondary px-3.5 text-xs font-medium text-ink hover:bg-secondary-hover transition-colors whitespace-nowrap shrink-0"
              >
                <span>View Public Site</span>
                <ExternalLink className="h-3.5 w-3.5 text-ink" />
              </Link>
              <button
                type="button"
                onClick={logout}
                className="inline-flex h-9 items-center gap-1.5 rounded-[9px] border border-slate-300 bg-surface px-3 text-xs font-medium text-ink/80 hover:border-primary/40 hover:text-primary transition-colors lg:hidden cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </header>

          <main className="mx-auto max-w-5xl p-5 sm:p-8">
            {error && (
              <div className="mb-6 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B]">
                {error}
              </div>
            )}

            {loading || !portfolio || !overview ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-24 animate-pulse rounded-[14px] border border-slate-200 bg-surface"
                  />
                ))}
              </div>
            ) : (
              <>
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div>
                      <h1 className="font-display text-xl font-bold text-ink">
                        Dashboard Overview
                      </h1>
                      <p className="mt-1 text-xs text-ink/60">
                        Live summary of published portfolio sections and incoming contact messages.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      {[
                        { label: 'Projects', value: overview.counts.projects, tab: 'projects' as AdminTab },
                        { label: 'Technical Skills', value: overview.counts.skills, tab: 'skills' as AdminTab },
                        { label: 'Experience Entries', value: overview.counts.experiences, tab: 'experience' as AdminTab },
                        {
                          label: 'Unread Messages',
                          value: overview.counts.unreadMessages,
                          sub: `${overview.counts.totalMessages} total`,
                          tab: 'messages' as AdminTab,
                        },
                      ].map((stat) => (
                        <button
                          key={stat.label}
                          type="button"
                          onClick={() => setActiveTab(stat.tab)}
                          className="rounded-[14px] border border-slate-200 bg-surface p-5 text-left shadow-xs hover:border-primary/45 transition-colors cursor-pointer"
                        >
                          <p className="text-xs font-medium text-ink/60">{stat.label}</p>
                          <p className="mt-2 font-mono text-2xl font-semibold text-primary tabular-nums">
                            {stat.value}
                          </p>
                          {stat.sub && (
                            <p className="mt-1 text-[11px] text-ink/55">{stat.sub}</p>
                          )}
                        </button>
                      ))}
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                      <div className="rounded-[14px] border border-slate-200 bg-surface p-6 shadow-xs">
                        <h2 className="font-display text-sm font-bold text-ink">
                          Portfolio Status
                        </h2>
                        <dl className="mt-4 space-y-3 text-xs">
                          <div className="flex justify-between border-b border-slate-100 pb-2.5">
                            <dt className="text-ink/60">Database Backend</dt>
                            <dd className="font-mono font-medium text-ink">
                              {overview.storageMode === 'mongodb'
                                ? 'MongoDB (Mongoose)'
                                : 'Local Persistent Store'}
                            </dd>
                          </div>
                          <div className="flex justify-between border-b border-slate-100 pb-2.5">
                            <dt className="text-ink/60">Résumé PDF</dt>
                            <dd className="font-medium text-ink">
                              {overview.hasCustomResume
                                ? 'Custom Uploaded PDF'
                                : 'Live Auto-Generated PDF'}
                            </dd>
                          </div>
                          <div className="flex justify-between border-b border-slate-100 pb-2.5">
                            <dt className="text-ink/60">Education Entries</dt>
                            <dd className="font-mono text-ink tabular-nums">
                              {overview.counts.education}
                            </dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-ink/60">Certifications &amp; Achievements</dt>
                            <dd className="font-mono text-ink tabular-nums">
                              {overview.counts.certifications + overview.counts.achievements}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <div className="rounded-[14px] border border-slate-200 bg-surface p-6 shadow-xs">
                        <div className="flex items-center justify-between">
                          <h2 className="font-display text-sm font-bold text-ink">
                            Recent Messages
                          </h2>
                          <button
                            type="button"
                            onClick={() => setActiveTab('messages')}
                            className="text-xs font-medium text-primary hover:underline cursor-pointer"
                          >
                            View all
                          </button>
                        </div>
                        {overview.recentMessages.length === 0 ? (
                          <p className="mt-6 text-center text-xs text-ink/60">
                            No messages received yet.
                          </p>
                        ) : (
                          <ul className="mt-4 divide-y divide-slate-100">
                            {overview.recentMessages.map((m) => (
                              <li key={m.id} className="py-2.5">
                                <div className="flex items-center justify-between gap-2 text-xs">
                                  <span className="font-medium text-ink truncate">
                                    {m.name} — {m.subject}
                                  </span>
                                  <span className="font-mono text-[11px] text-accent shrink-0 tabular-nums">
                                    {new Date(m.createdAt).toLocaleDateString()}
                                  </span>
                                </div>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'profile' && (
                  <AdminProfilePanel
                    token={token}
                    profile={portfolio.profile}
                    onUpdated={loadAll}
                  />
                )}

                {activeTab === 'projects' && (
                  <AdminProjectsPanel
                    token={token}
                    projects={portfolio.projects}
                    onUpdated={loadAll}
                  />
                )}

                {activeTab === 'skills' && (
                  <AdminSkillsPanel token={token} skills={portfolio.skills} onUpdated={loadAll} />
                )}

                {activeTab === 'experience' && (
                  <AdminExperiencePanel
                    token={token}
                    experiences={portfolio.experiences}
                    onUpdated={loadAll}
                  />
                )}

                {activeTab === 'education' && (
                  <AdminEducationPanel
                    token={token}
                    education={portfolio.education}
                    onUpdated={loadAll}
                  />
                )}

                {activeTab === 'honors' && (
                  <AdminHonorsPanel
                    token={token}
                    certifications={portfolio.certifications}
                    achievements={portfolio.achievements}
                    onUpdated={loadAll}
                  />
                )}

                {activeTab === 'messages' && (
                  <AdminMessagesPanel token={token} messages={messages} onUpdated={loadAll} />
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
