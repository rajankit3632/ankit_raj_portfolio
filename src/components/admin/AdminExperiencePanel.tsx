import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { portfolioApi } from '../../services/api';
import type { ExperienceItem, ExperienceType } from '../../types/portfolio';

interface AdminExperiencePanelProps {
  token: string;
  experiences: ExperienceItem[];
  onUpdated: () => Promise<void>;
}

const EMPTY_FORM = {
  organization: '',
  role: '',
  type: 'leadership' as ExperienceType,
  startDate: '',
  endDate: '',
  current: false,
  description: '',
  responsibilitiesText: '',
  skillsText: '',
  logoUrl: '',
  order: 0,
};

export function AdminExperiencePanel({
  token,
  experiences,
  onUpdated,
}: AdminExperiencePanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, order: experiences.length + 1 });
    setError(null);
    setShowForm(true);
  };

  const openEdit = (item: ExperienceItem) => {
    setEditingId(item.id);
    setForm({
      organization: item.organization,
      role: item.role,
      type: item.type,
      startDate: item.startDate,
      endDate: item.endDate,
      current: item.current,
      description: item.description,
      responsibilitiesText: item.responsibilities.join('\n'),
      skillsText: item.skillsDeveloped.join(', '),
      logoUrl: item.logoUrl,
      order: item.order,
    });
    setError(null);
    setShowForm(true);
  };

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const res = await portfolioApi.uploadImage(token, file);
      setForm((prev) => ({ ...prev, logoUrl: res.url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Logo upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        organization: form.organization.trim(),
        role: form.role.trim(),
        type: form.type,
        startDate: form.startDate.trim(),
        endDate: form.current ? '' : form.endDate.trim(),
        current: form.current,
        description: form.description.trim(),
        responsibilities: form.responsibilitiesText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        skillsDeveloped: form.skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        logoUrl: form.logoUrl.trim(),
        order: Number(form.order) || 0,
      };
      if (editingId) {
        await portfolioApi.updateExperience(token, editingId, payload);
      } else {
        await portfolioApi.createExperience(token, payload);
      }
      await onUpdated();
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save entry.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      await portfolioApi.deleteExperience(token, id);
      await onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete entry.');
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
          <h2 className="font-display text-base font-bold text-ink">
            Experience &amp; Leadership
          </h2>
          <p className="text-xs text-ink/60">
            Add internships, employment, leadership roles, and cohort programs.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-primary px-4 text-xs font-medium text-white shadow-xs shadow-primary/20 hover:bg-primary-hover transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Add Entry</span>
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
              {editingId ? 'Edit Experience / Leadership' : 'New Entry'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1 text-ink/60 hover:bg-background hover:text-primary transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-ink/80">Organization</label>
              <input
                type="text"
                required
                value={form.organization}
                onChange={(e) => setForm((p) => ({ ...p, organization: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/80">Role / Program</label>
              <input
                type="text"
                required
                value={form.role}
                onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/80">Category</label>
              <select
                value={form.type}
                onChange={(e) =>
                  setForm((p) => ({ ...p, type: e.target.value as ExperienceType }))
                }
                className={inputClass}
              >
                <option value="leadership">Campus Leadership</option>
                <option value="program">Development Program</option>
                <option value="internship">Internship</option>
                <option value="employment">Full-Time Employment</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-medium text-ink/80">Start Date</label>
              <input
                type="text"
                value={form.startDate}
                onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
                placeholder="e.g. Jan 2026"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/80">End Date</label>
              <input
                type="text"
                disabled={form.current}
                value={form.endDate}
                onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                placeholder="e.g. Dec 2026"
                className={`${inputClass} disabled:bg-background disabled:text-ink/45`}
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-ink/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.current}
                  onChange={(e) => setForm((p) => ({ ...p, current: e.target.checked }))}
                  className="h-4 w-4 rounded border-slate-300 accent-primary"
                />
                <span>Currently active</span>
              </label>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/80">Display Order</label>
              <input
                type="number"
                min={0}
                value={form.order}
                onChange={(e) => setForm((p) => ({ ...p, order: Number(e.target.value) }))}
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink/80">Description</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className={textareaClass}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink/80">
              Responsibilities (one per line, optional)
            </label>
            <textarea
              rows={3}
              value={form.responsibilitiesText}
              onChange={(e) => setForm((p) => ({ ...p, responsibilitiesText: e.target.value }))}
              className={textareaClass}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-ink/80">
                Skills Developed (comma-separated)
              </label>
              <input
                type="text"
                value={form.skillsText}
                onChange={(e) => setForm((p) => ({ ...p, skillsText: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/80">
                Organization Logo (optional)
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  type="text"
                  value={form.logoUrl}
                  onChange={(e) => setForm((p) => ({ ...p, logoUrl: e.target.value }))}
                  placeholder="/uploads/images/..."
                  className="h-10 flex-1 rounded-[9px] border border-slate-300 bg-surface px-3 text-xs text-ink transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[9px] border border-slate-300 bg-background px-3 text-xs font-medium text-ink hover:border-primary/40 hover:text-primary transition-colors">
                  <Upload className="h-3.5 w-3.5 text-secondary" />
                  <span>{uploading ? '...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleLogoUpload}
                    className="hidden"
                    disabled={uploading}
                  />
                </label>
              </div>
            </div>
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
              {saving ? 'Saving...' : editingId ? 'Update Entry' : 'Create Entry'}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-[14px] border border-slate-200 bg-surface shadow-xs divide-y divide-slate-200">
        {experiences.length === 0 ? (
          <div className="p-10 text-center text-sm text-ink/60">No entries yet.</div>
        ) : (
          experiences.map((exp) => (
            <div
              key={exp.id}
              className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-display text-sm font-bold text-ink">
                  {exp.role} · <span className="font-medium text-ink/70">{exp.organization}</span>
                </p>
                <p className="mt-0.5 text-xs text-ink/60 capitalize">
                  <span className="font-medium text-accent">{exp.type}</span>
                  {exp.startDate ? ` · ${exp.startDate}${exp.current ? ' – Present' : exp.endDate ? ` – ${exp.endDate}` : ''}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(exp)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-surface px-3 text-xs font-medium text-ink hover:border-primary/40 hover:bg-background hover:text-primary transition-colors cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5 text-secondary" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(exp.id)}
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
