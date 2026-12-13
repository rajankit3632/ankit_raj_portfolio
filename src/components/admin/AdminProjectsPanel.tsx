import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { portfolioApi } from '../../services/api';
import type { ProjectItem } from '../../types/portfolio';

interface AdminProjectsPanelProps {
  token: string;
  projects: ProjectItem[];
  onUpdated: () => Promise<void>;
}

const EMPTY_FORM = {
  title: '',
  slug: '',
  category: 'Web Application',
  shortDescription: '',
  fullDescription: '',
  technologiesText: '',
  featuresText: '',
  imageUrl: '',
  liveUrl: '',
  githubUrl: '',
  featured: true,
  order: 0,
};

export function AdminProjectsPanel({ token, projects, onUpdated }: AdminProjectsPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, order: projects.length + 1 });
    setError(null);
    setShowForm(true);
  };

  const openEdit = (project: ProjectItem) => {
    setEditingId(project.id);
    setForm({
      title: project.title,
      slug: project.slug,
      category: project.category,
      shortDescription: project.shortDescription,
      fullDescription: project.fullDescription,
      technologiesText: project.technologies.join(', '),
      featuresText: project.features.join('\n'),
      imageUrl: project.imageUrl,
      liveUrl: project.liveUrl,
      githubUrl: project.githubUrl,
      featured: project.featured,
      order: project.order,
    });
    setError(null);
    setShowForm(true);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const res = await portfolioApi.uploadImage(token, file);
      setForm((prev) => ({ ...prev, imageUrl: res.url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Screenshot upload failed.');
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
        title: form.title.trim(),
        slug: form.slug.trim() || form.title.trim(),
        category: form.category.trim() || 'Web Application',
        shortDescription: form.shortDescription.trim(),
        fullDescription: form.fullDescription.trim(),
        technologies: form.technologiesText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        features: form.featuresText
          .split('\n')
          .map((f) => f.trim())
          .filter(Boolean),
        imageUrl: form.imageUrl.trim(),
        liveUrl: form.liveUrl.trim(),
        githubUrl: form.githubUrl.trim(),
        featured: form.featured,
        order: Number(form.order) || 0,
      };

      if (editingId) {
        await portfolioApi.updateProject(token, editingId, payload);
      } else {
        await portfolioApi.createProject(token, payload);
      }
      await onUpdated();
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      await portfolioApi.deleteProject(token, id);
      await onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete project.');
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
          <h2 className="font-display text-base font-bold text-ink">Projects</h2>
          <p className="text-xs text-ink/60">
            Add, edit, reorder projects, and upload verified application screenshots.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-primary px-4 text-xs font-medium text-white shadow-xs shadow-primary/20 hover:bg-primary-hover transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Add Project</span>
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
              {editingId ? 'Edit Project' : 'New Project'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1 text-ink/60 hover:bg-background hover:text-primary transition-colors cursor-pointer"
              aria-label="Close project form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-ink/80">Project Title</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/80">Category</label>
              <input
                type="text"
                required
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className={inputClass}
              />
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
            <label className="block text-xs font-medium text-ink/80">Short Description</label>
            <textarea
              rows={2}
              required
              value={form.shortDescription}
              onChange={(e) => setForm((p) => ({ ...p, shortDescription: e.target.value }))}
              className={textareaClass}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink/80">Detailed Description</label>
            <textarea
              rows={4}
              required
              value={form.fullDescription}
              onChange={(e) => setForm((p) => ({ ...p, fullDescription: e.target.value }))}
              className={textareaClass}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-ink/80">
                Technologies (comma-separated)
              </label>
              <input
                type="text"
                value={form.technologiesText}
                onChange={(e) => setForm((p) => ({ ...p, technologiesText: e.target.value }))}
                placeholder="React, TypeScript, Node.js, MongoDB"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/80">
                Real Screenshot Image (optional)
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                  placeholder="/uploads/images/... or https://..."
                  className="h-10 flex-1 rounded-[9px] border border-slate-300 bg-surface px-3 text-xs text-ink transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[9px] border border-slate-300 bg-background px-3 text-xs font-medium text-ink hover:border-primary/40 hover:text-primary transition-colors shrink-0">
                  <Upload className="h-3.5 w-3.5 text-secondary" />
                  <span>{uploading ? '...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={uploading}
                  />
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink/80">
              Key Features (one per line)
            </label>
            <textarea
              rows={4}
              value={form.featuresText}
              onChange={(e) => setForm((p) => ({ ...p, featuresText: e.target.value }))}
              className={textareaClass}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-ink/80">Live Demo URL</label>
              <input
                type="url"
                value={form.liveUrl}
                onChange={(e) => setForm((p) => ({ ...p, liveUrl: e.target.value }))}
                placeholder="https://..."
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/80">GitHub URL</label>
              <input
                type="url"
                value={form.githubUrl}
                onChange={(e) => setForm((p) => ({ ...p, githubUrl: e.target.value }))}
                placeholder="https://github.com/..."
                className={inputClass}
              />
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
              {saving ? 'Saving...' : editingId ? 'Update Project' : 'Create Project'}
            </button>
          </div>
        </form>
      )}

      {/* Projects Table */}
      <div className="overflow-hidden rounded-[14px] border border-slate-200 bg-surface shadow-xs">
        {projects.length === 0 ? (
          <div className="p-10 text-center text-sm text-ink/60">
            No projects yet. Click "Add Project" to create one.
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {projects.map((project) => (
              <div
                key={project.id}
                className="flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-medium text-accent tabular-nums">
                      #{project.order}
                    </span>
                    <h3 className="font-display text-sm font-bold text-ink truncate">
                      {project.title}
                    </h3>
                    <span className="text-xs text-ink/60">· {project.category}</span>
                  </div>
                  <p className="mt-1 text-xs text-ink/65 line-clamp-1">
                    {project.shortDescription}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(project)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-surface px-3 text-xs font-medium text-ink hover:border-primary/40 hover:bg-background hover:text-primary transition-colors cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5 text-secondary" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(project.id)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#FECACA] bg-surface px-3 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
