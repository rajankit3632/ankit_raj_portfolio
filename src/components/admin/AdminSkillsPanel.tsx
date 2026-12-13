import { Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { portfolioApi } from '../../services/api';
import type { SkillItem } from '../../types/portfolio';

interface AdminSkillsPanelProps {
  token: string;
  skills: SkillItem[];
  onUpdated: () => Promise<void>;
}

const DEFAULT_CATEGORIES = [
  'Programming Languages',
  'Frontend Development',
  'Backend Development',
  'Database',
  'Tools & Platforms',
  'Core Computer Science',
];

export function AdminSkillsPanel({ token, skills, onUpdated }: AdminSkillsPanelProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState(DEFAULT_CATEGORIES[0]);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setAdding(true);
    setError(null);
    try {
      const sameCategoryCount = skills.filter((s) => s.category === category).length;
      await portfolioApi.createSkill(token, {
        name: name.trim(),
        category: category.trim(),
        order: sameCategoryCount + 1,
      });
      setName('');
      await onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add skill.');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      await portfolioApi.deleteSkill(token, id);
      await onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove skill.');
    }
  };

  const categories = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...skills.map((s) => s.category)]),
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-base font-bold text-ink">Technical Skills</h2>
        <p className="text-xs text-ink/60">
          Add or remove skills across technical categories without implied proficiency scores.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="flex flex-col gap-3 rounded-[14px] border border-slate-200 bg-surface p-5 shadow-xs sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label className="block text-xs font-medium text-ink/80">Skill Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Docker, PostgreSQL, Next.js"
            className="mt-1 h-10 w-full rounded-[9px] border border-slate-300 bg-surface px-3 text-sm text-ink placeholder:text-ink/40 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div className="sm:w-64">
          <label className="block text-xs font-medium text-ink/80">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1 h-10 w-full rounded-[9px] border border-slate-300 bg-surface px-3 text-sm text-ink transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={adding}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[9px] bg-primary px-4 text-xs font-medium text-white shadow-xs shadow-primary/20 hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>{adding ? 'Adding...' : 'Add Skill'}</span>
        </button>
      </form>

      {error && (
        <div className="rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B]">
          {error}
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {categories.map((cat) => {
          const items = skills.filter((s) => s.category === cat);
          return (
            <div key={cat} className="rounded-[14px] border border-slate-200 bg-surface p-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-display text-sm font-bold text-ink">{cat}</h3>
                <span className="font-mono text-xs font-medium text-accent tabular-nums">
                  {items.length}
                </span>
              </div>
              {items.length === 0 ? (
                <p className="mt-3 text-xs text-ink/45">No skills in this category.</p>
              ) : (
                <ul className="mt-3 divide-y divide-background">
                  {items.map((skill) => (
                    <li
                      key={skill.id}
                      className="flex items-center justify-between py-2 text-sm text-ink/85"
                    >
                      <span>{skill.name}</span>
                      <button
                        type="button"
                        onClick={() => void handleDelete(skill.id)}
                        aria-label={`Remove ${skill.name}`}
                        className="rounded p-1.5 text-ink/40 hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
