import { BadgeCheck, Pencil, Plus, Star, Trash2, Upload, X } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { CERTIFICATE_CATEGORY_OPTIONS } from '../credentials/credentialUtils';
import { portfolioApi } from '../../services/api';
import type { AchievementItem, CertificationItem } from '../../types/portfolio';

interface AdminHonorsPanelProps {
  token: string;
  certifications: CertificationItem[];
  achievements: AchievementItem[];
  onUpdated: () => Promise<void>;
}

type HonorKind = 'certification' | 'achievement';

const EMPTY_FORM = {
  kind: 'certification' as HonorKind,
  title: '',
  issuer: '',
  issuerLogo: '',
  date: '',
  category: 'Courses & Programs',
  credentialId: '',
  credentialUrl: '',
  imageUrl: '',
  description: '',
  verified: false,
  featured: false,
  order: 0,
};

export function AdminHonorsPanel({
  token,
  certifications,
  achievements,
  onUpdated,
}: AdminHonorsPanelProps) {
  const [editing, setEditing] = useState<{ id: string; kind: HonorKind } | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<'imageUrl' | 'issuerLogo' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const openCreate = (kind: HonorKind) => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      kind,
      category: kind === 'certification' ? 'Technical' : 'Competition',
      order: kind === 'certification' ? certifications.length + 1 : achievements.length + 1,
    });
    setError(null);
    setShowForm(true);
  };

  const openEditCert = (c: CertificationItem) => {
    setEditing({ id: c.id, kind: 'certification' });
    setForm({
      kind: 'certification',
      title: c.title,
      issuer: c.issuer,
      issuerLogo: c.issuerLogo || '',
      date: c.issueDate,
      category: c.category || 'Courses & Programs',
      credentialId: c.credentialId || '',
      credentialUrl: c.credentialUrl,
      imageUrl: c.imageUrl,
      description: c.description,
      verified: Boolean(c.verified),
      featured: Boolean(c.featured),
      order: c.order,
    });
    setError(null);
    setShowForm(true);
  };

  const openEditAch = (a: AchievementItem) => {
    setEditing({ id: a.id, kind: 'achievement' });
    setForm({
      kind: 'achievement',
      title: a.title,
      issuer: a.organization,
      issuerLogo: '',
      date: a.date,
      category: a.category,
      credentialId: '',
      credentialUrl: a.credentialUrl,
      imageUrl: a.imageUrl,
      description: a.description,
      verified: false,
      featured: false,
      order: a.order,
    });
    setError(null);
    setShowForm(true);
  };

  const handleImageUpload =
    (field: 'imageUrl' | 'issuerLogo') => async (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setUploadingField(field);
      setError(null);
      try {
        const res = await portfolioApi.uploadImage(token, file);
        setForm((prev) => ({ ...prev, [field]: res.url }));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Image upload failed.');
      } finally {
        setUploadingField(null);
        e.target.value = '';
      }
    };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (form.kind === 'certification') {
        const payload = {
          title: form.title.trim(),
          issuer: form.issuer.trim(),
          issuerLogo: form.issuerLogo.trim(),
          category: form.category.trim() || 'Courses & Programs',
          issueDate: form.date.trim(),
          credentialId: form.credentialId.trim(),
          credentialUrl: form.credentialUrl.trim(),
          imageUrl: form.imageUrl.trim(),
          description: form.description.trim(),
          verified: Boolean(form.verified),
          featured: Boolean(form.featured),
          order: Number(form.order) || 0,
        };
        if (editing) {
          await portfolioApi.updateCertification(token, editing.id, payload);
        } else {
          await portfolioApi.createCertification(token, payload);
        }
      } else {
        const payload = {
          title: form.title.trim(),
          organization: form.issuer.trim(),
          date: form.date.trim(),
          category: form.category.trim() || 'Technical',
          credentialUrl: form.credentialUrl.trim(),
          imageUrl: form.imageUrl.trim(),
          description: form.description.trim(),
          order: Number(form.order) || 0,
        };
        if (editing) {
          await portfolioApi.updateAchievement(token, editing.id, payload);
        } else {
          await portfolioApi.createAchievement(token, payload);
        }
      }
      await onUpdated();
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save entry.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCert = async (id: string) => {
    setError(null);
    try {
      await portfolioApi.deleteCertification(token, id);
      await onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete certification.');
    }
  };

  const handleDeleteAch = async (id: string) => {
    setError(null);
    try {
      await portfolioApi.deleteAchievement(token, id);
      await onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete achievement.');
    }
  };

  const inputClass =
    'mt-1 h-10 w-full rounded-[9px] border border-slate-300 bg-surface px-3 text-sm text-ink transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';
  const textareaClass =
    'mt-1 w-full rounded-[9px] border border-slate-300 bg-surface p-3 text-sm text-ink transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-base font-bold text-ink">
            Certifications &amp; Achievements
          </h2>
          <p className="text-xs text-ink/60">
            Manage Credential Vault certificates, organization logos, verification status, and
            competition milestones.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openCreate('certification')}
            className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-primary px-3.5 text-xs font-medium text-white shadow-xs shadow-primary/20 hover:bg-primary-hover transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Add Certification</span>
          </button>
          <button
            type="button"
            onClick={() => openCreate('achievement')}
            className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-secondary px-3.5 text-xs font-medium text-ink hover:bg-secondary-hover transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Add Achievement</span>
          </button>
        </div>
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
              {editing
                ? `Edit ${form.kind === 'certification' ? 'Certification' : 'Achievement'}`
                : `New ${form.kind === 'certification' ? 'Certification' : 'Achievement'}`}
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
              <label className="block text-xs font-medium text-ink/80">Title</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/80">
                {form.kind === 'certification' ? 'Issuing Organization' : 'Organization / Event'}
              </label>
              <input
                type="text"
                required
                value={form.issuer}
                onChange={(e) => setForm((p) => ({ ...p, issuer: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/80">Category</label>
              {form.kind === 'certification' ? (
                <select
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  className={inputClass}
                >
                  {CERTIFICATE_CATEGORY_OPTIONS.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  placeholder="Competition, Hackathon, Award"
                  className={inputClass}
                />
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-ink/80">Issue Date (optional)</label>
              <input
                type="text"
                value={form.date}
                onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                placeholder="e.g. Nov 2025"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {form.kind === 'certification' && (
              <div>
                <label className="block text-xs font-medium text-ink/80">
                  Credential ID (optional)
                </label>
                <input
                  type="text"
                  value={form.credentialId}
                  onChange={(e) => setForm((p) => ({ ...p, credentialId: e.target.value }))}
                  placeholder="e.g. AWS-SAA-2025-8812"
                  className={inputClass}
                />
              </div>
            )}
            <div className={form.kind === 'achievement' ? 'sm:col-span-2' : ''}>
              <label className="block text-xs font-medium text-ink/80">
                Verification / Credential URL (optional)
              </label>
              <input
                type="url"
                value={form.credentialUrl}
                onChange={(e) => setForm((p) => ({ ...p, credentialUrl: e.target.value }))}
                placeholder="https://..."
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {form.kind === 'certification' && (
              <div>
                <label className="block text-xs font-medium text-ink/80">
                  Issuer Logo (optional)
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    value={form.issuerLogo}
                    onChange={(e) => setForm((p) => ({ ...p, issuerLogo: e.target.value }))}
                    placeholder="https://... or /uploads/images/..."
                    className="h-10 flex-1 rounded-[9px] border border-slate-300 bg-surface px-3 text-xs text-ink transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[9px] border border-slate-300 bg-background px-3 text-xs font-medium text-ink hover:border-primary/40 hover:text-primary transition-colors">
                    <Upload className="h-3.5 w-3.5 text-secondary" />
                    <span>{uploadingField === 'issuerLogo' ? '...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload('issuerLogo')}
                      className="hidden"
                      disabled={Boolean(uploadingField)}
                    />
                  </label>
                </div>
              </div>
            )}

            <div className={form.kind === 'achievement' ? 'sm:col-span-2' : ''}>
              <label className="block text-xs font-medium text-ink/80">
                Certificate Image (optional)
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                  placeholder="/uploads/images/..."
                  className="h-10 flex-1 rounded-[9px] border border-slate-300 bg-surface px-3 text-xs text-ink transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[9px] border border-slate-300 bg-background px-3 text-xs font-medium text-ink hover:border-primary/40 hover:text-primary transition-colors">
                  <Upload className="h-3.5 w-3.5 text-secondary" />
                  <span>{uploadingField === 'imageUrl' ? '...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageUpload('imageUrl')}
                    className="hidden"
                    disabled={Boolean(uploadingField)}
                  />
                </label>
              </div>
            </div>
          </div>

          {form.kind === 'certification' && (
            <div className="flex flex-wrap items-center gap-6 rounded-[10px] border border-slate-200 bg-background px-4 py-3">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.verified}
                  onChange={(e) => setForm((p) => ({ ...p, verified: e.target.checked }))}
                  className="h-4 w-4 rounded border-slate-300 accent-primary cursor-pointer"
                />
                <span>Verified credential (displays Verified badge)</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                  className="h-4 w-4 rounded border-slate-300 accent-primary cursor-pointer"
                />
                <span>Featured in Credential Vault</span>
              </label>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-ink/80">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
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
              {saving ? 'Saving...' : editing ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      )}

      {/* Certifications List */}
      <div className="rounded-[14px] border border-slate-200 bg-surface shadow-xs overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 bg-background px-5 py-3 text-xs font-semibold text-ink/80">
          <span>Certifications</span>
          <span className="font-mono text-accent tabular-nums">{certifications.length}</span>
        </div>
        <div className="divide-y divide-slate-200">
          {certifications.length === 0 ? (
            <p className="p-6 text-center text-xs text-ink/60">No certifications added yet.</p>
          ) : (
            certifications.map((cert) => (
              <div
                key={cert.id}
                className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-sm font-bold text-ink">{cert.title}</p>
                    {cert.verified && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-primary">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        <span>Verified</span>
                      </span>
                    )}
                    {cert.featured && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-accent">
                        <Star className="h-3 w-3" />
                        <span>Featured</span>
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-ink/60">
                    {cert.issuer}
                    {cert.category ? ` · ${cert.category}` : ''}
                    {cert.issueDate ? ` · ${cert.issueDate}` : ''}
                    {cert.credentialId ? ` · ID ${cert.credentialId}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditCert(cert)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-surface px-3 text-xs font-medium text-ink hover:border-primary/40 hover:bg-background hover:text-primary transition-colors cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5 text-secondary" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteCert(cert.id)}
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

      {/* Achievements List */}
      <div className="rounded-[14px] border border-slate-200 bg-surface shadow-xs overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 bg-background px-5 py-3 text-xs font-semibold text-ink/80">
          <span>Achievements</span>
          <span className="font-mono text-accent tabular-nums">{achievements.length}</span>
        </div>
        <div className="divide-y divide-slate-200">
          {achievements.length === 0 ? (
            <p className="p-6 text-center text-xs text-ink/60">No achievements added yet.</p>
          ) : (
            achievements.map((ach) => (
              <div
                key={ach.id}
                className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-display text-sm font-bold text-ink">{ach.title}</p>
                  <p className="mt-0.5 text-xs text-ink/60">
                    {ach.organization} ·{' '}
                    <span className="font-medium text-accent">{ach.category}</span>
                    {ach.date ? ` · ${ach.date}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditAch(ach)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-surface px-3 text-xs font-medium text-ink hover:border-primary/40 hover:bg-background hover:text-primary transition-colors cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5 text-secondary" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteAch(ach.id)}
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
    </div>
  );
}
