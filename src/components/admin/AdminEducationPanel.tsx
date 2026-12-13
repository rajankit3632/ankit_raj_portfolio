import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { portfolioApi } from '../../services/api';
import type { EducationItem } from '../../types/portfolio';

interface AdminEducationPanelProps {
  token: string;
  education: EducationItem[];
  onUpdated: () => Promise<void>;
}

const EMPTY_FORM = {
  institution: '',
  degree: '',
  department: '',
  duration: '',
  description: '',
  highlightsText: '',
  order: 0,
};

export function AdminEducationPanel({
  token,
  education,
  onUpdated,
}: AdminEducationPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, order: education.length + 1 });
    setError(null);
    setShowForm(true);
  };

  const openEdit = (item: EducationItem) => {
    setEditingId(item.id);
    setForm({
      institution: item.institution,
      degree: item.degree,
      department: item.department,
      duration: item.duration,
      description: item.description,
      highlightsText: item.highlights.join('\n'),
      order: item.order,
    });
    setError(null);
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        institution: form.institution.trim(),
        degree: form.degree.trim(),
        department: form.department.trim(),
        duration: form.duration.trim(),
        description: form.description.trim(),
        highlights: form.highlightsText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        order: Number(form.order) || 0,
      };
      if (editingId) {
        await portfolioApi.updateEducation(token, editingId, payload);
      } else {
        await portfolioApi.createEducation(token, payload);
      }
      await onUpdated();
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save education entry.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      await portfolioApi.deleteEducation(token, id);
      await onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete education entry.');
    }
  };

  const inputClass =
    'mt-1 h-10 w-full rounded-[9px] border border-slate-300 bg-surface px-3 text-sm text-ink transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';
  const textareaClass =
    'mt-1 w-full rounded-[9px] border border-slate-300 bg-surface p-3 text-sm text-ink transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-base font-bold text-ink">Education</h2>
          <p className="text-xs text-ink/60">
            Manage degrees, universities, coursework summaries, and academic highlights.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-primary px-4 text-xs font-medium text-white shadow-xs shadow-primary/20 hover:bg-primary-hover transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Add Education</span>
        </button>
      </div>

      {error && (
        <div className="rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B]">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-[14px] border border-slate-200 bg-surface p-6 shadow-xs space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-display text-sm font-bold text-ink">
              {editingId ? 'Edit Education' : 'New Education Entry'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1 text-ink/60 hover:bg-background hover:text-primary transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-ink/80">Institution</label>
              <input
                type="text"
                required
                value={form.institution}
                onChange={(e) => setForm((p) => ({ ...p, institution: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/80">Duration</label>
              <input
                type="text"
                required
                value={form.duration}
                onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))}
                placeholder="2025–2029"
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/80">Degree</label>
              <input
                type="text"
                required
                value={form.degree}
                onChange={(e) => setForm((p) => ({ ...p, degree: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/80">Department</label>
              <input
                type="text"
                required
                value={form.department}
                onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink/80">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className={textareaClass}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink/80">
              Academic Highlights (one per line)
            </label>
            <textarea
              rows={3}
              value={form.highlightsText}
              onChange={(e) => setForm((p) => ({ ...p, highlightsText: e.target.value }))}
              className={textareaClass}
            />
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="h-10 rounded-[9px] border border-slate-300 bg-surface px-4 text-xs font-medium text-ink/80 hover:border-primary/40 hover:bg-background transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-10 rounded-[9px] bg-primary px-5 text-xs font-medium text-white shadow-xs shadow-primary/20 hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
            >
              {saving ? 'Saving...' : editingId ? 'Update Education' : 'Create Education'}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-[14px] border border-slate-200 bg-surface shadow-xs divide-y divide-slate-200">
        {education.length === 0 ? (
          <div className="p-10 text-center text-sm text-ink/60">No education records yet.</div>
        ) : (
          education.map((edu) => (
            <div
              key={edu.id}
              className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-display text-sm font-bold text-ink">{edu.institution}</p>
                <p className="mt-0.5 text-xs text-ink/60">
                  {edu.degree} · {edu.department} ·{' '}
                  <span className="font-mono text-accent">{edu.duration}</span>
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(edu)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-surface px-3 text-xs font-medium text-ink hover:border-primary/40 hover:bg-background hover:text-primary transition-colors cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5 text-secondary" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(edu.id)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#FECACA] bg-surface px-3 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
