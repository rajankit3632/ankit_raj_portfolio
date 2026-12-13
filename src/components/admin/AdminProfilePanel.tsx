import { CheckCircle2, Download, FileText, Trash2, Upload } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { portfolioApi } from '../../services/api';
import type { ProfileData } from '../../types/portfolio';

interface AdminProfilePanelProps {
  token: string;
  profile: ProfileData;
  onUpdated: () => Promise<void>;
}

export function AdminProfilePanel({ token, profile, onUpdated }: AdminProfilePanelProps) {
  const [name, setName] = useState(profile.name);
  const [headline, setHeadline] = useState(profile.headline);
  const [intro, setIntro] = useState(profile.intro);
  const [aboutSummaryText, setAboutSummaryText] = useState(profile.aboutSummary.join('\n\n'));
  const [focusAreasText, setFocusAreasText] = useState(profile.aboutFocusAreas.join('\n'));
  const [email, setEmail] = useState(profile.email);
  const [location, setLocation] = useState(profile.location);
  const [university, setUniversity] = useState(profile.university);
  const [degree, setDegree] = useState(profile.degree);
  const [graduationYear, setGraduationYear] = useState(profile.graduationYear);
  const [stage, setStage] = useState(profile.stage);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl);
  const [github, setGithub] = useState(profile.socialLinks.github);
  const [linkedin, setLinkedin] = useState(profile.socialLinks.linkedin);
  const [website, setWebsite] = useState(profile.socialLinks.website || '');

  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      await portfolioApi.updateProfile(token, {
        name,
        headline,
        intro,
        aboutSummary: aboutSummaryText
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean),
        aboutFocusAreas: focusAreasText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        email,
        location,
        university,
        degree,
        graduationYear,
        stage,
        avatarUrl,
        socialLinks: {
          github,
          linkedin,
          email,
          website,
        },
      });
      await onUpdated();
      setStatus({ type: 'success', text: 'Profile and social links saved.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setStatus(null);
    try {
      const uploaded = await portfolioApi.uploadImage(token, file);
      setAvatarUrl(uploaded.url);
      setStatus({
        type: 'success',
        text: 'Profile image uploaded. Click "Save Profile" to publish.',
      });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Image upload failed.',
      });
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleResumeUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingResume(true);
    setStatus(null);
    try {
      await portfolioApi.uploadResume(token, file);
      await onUpdated();
      setStatus({ type: 'success', text: 'Custom résumé PDF uploaded and live.' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Resume upload failed.',
      });
    } finally {
      setUploadingResume(false);
      e.target.value = '';
    }
  };

  const handleResetResume = async () => {
    setStatus(null);
    try {
      await portfolioApi.deleteResume(token);
      await onUpdated();
      setStatus({
        type: 'success',
        text: 'Custom PDF removed. Visitors will now download the live generated PDF résumé.',
      });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to reset resume.',
      });
    }
  };

  const inputClass =
    'mt-1 h-10 w-full rounded-[9px] border border-slate-300 bg-surface px-3 text-sm text-ink transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';
  const textareaClass =
    'mt-1 w-full rounded-[9px] border border-slate-300 bg-surface p-3 text-sm text-ink transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';

  return (
    <div className="space-y-6">
      {/* Resume PDF Management */}
      <div className="rounded-[14px] border border-slate-200 bg-surface p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-slate-200 bg-background text-primary shrink-0">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-ink">Résumé PDF</h2>
              <p className="mt-0.5 text-xs text-ink/60">
                {profile.hasCustomResume
                  ? `Serving uploaded PDF: ${profile.resumeFileName}`
                  : 'Currently serving a live generated PDF built from your portfolio records. Upload your own PDF anytime.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={portfolioApi.getResumeDownloadUrl()}
              download={profile.resumeFileName || 'Ankit_Raj_Resume.pdf'}
              className="inline-flex h-9 items-center gap-1.5 rounded-[9px] bg-secondary px-3.5 text-xs font-medium text-ink hover:bg-secondary-hover transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Preview PDF</span>
            </a>

            <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[9px] bg-primary px-3.5 text-xs font-medium text-white shadow-xs shadow-primary/20 hover:bg-primary-hover transition-colors">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadingResume ? 'Uploading...' : 'Upload PDF'}</span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleResumeUpload}
                className="hidden"
                disabled={uploadingResume}
              />
            </label>

            {profile.hasCustomResume && (
              <button
                type="button"
                onClick={handleResetResume}
                className="inline-flex h-9 items-center gap-1.5 rounded-[9px] border border-[#FECACA] bg-surface px-3 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Profile Form */}
      <form
        onSubmit={handleSave}
        className="rounded-[14px] border border-slate-200 bg-surface p-6 shadow-xs space-y-6"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-display text-base font-bold text-ink">
              Profile, About &amp; Social Links
            </h2>
            <p className="text-xs text-ink/60">
              Updates reflect immediately across the public Hero, About, Navigation, and Contact sections.
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="h-10 rounded-[10px] bg-primary px-5 text-xs font-medium text-white shadow-xs shadow-primary/20 hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>

        {status && (
          <div
            className={`flex items-center gap-2 rounded-[10px] border px-4 py-3 text-xs ${
              status.type === 'success'
                ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
                : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{status.text}</span>
          </div>
        )}

        {/* Avatar Upload */}
        <div className="flex flex-col gap-4 rounded-[12px] border border-slate-200 bg-background p-4 sm:flex-row sm:items-center">
          <div className="h-16 w-16 overflow-hidden rounded-[12px] border border-slate-300 bg-surface shrink-0">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="Profile preview"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top"
              />
            ) : null}
          </div>
          <div className="flex-1 min-w-0">
            <label className="block text-xs font-medium text-ink/80">Profile Photograph</label>
            <input
              type="text"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="/uploads/images/... or https://..."
              className="mt-1.5 h-9 w-full rounded-[8px] border border-slate-300 bg-surface px-3 text-xs text-ink transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[9px] border border-slate-300 bg-surface px-3.5 text-xs font-medium text-ink hover:border-primary/40 hover:text-primary transition-colors shrink-0 self-start sm:self-end">
            <Upload className="h-3.5 w-3.5 text-secondary" />
            <span>{uploadingPhoto ? 'Uploading...' : 'Upload Photo'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoUpload}
              className="hidden"
              disabled={uploadingPhoto}
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-ink/80">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink/80">Professional Headline</label>
            <input
              type="text"
              required
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-ink/80">Hero Introduction</label>
          <textarea
            rows={2}
            required
            value={intro}
            onChange={(e) => setIntro(e.target.value)}
            className={textareaClass}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-medium text-ink/80">University</label>
            <input
              type="text"
              required
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink/80">Degree</label>
            <input
              type="text"
              required
              value={degree}
              onChange={(e) => setDegree(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink/80">Graduation Year</label>
            <input
              type="text"
              required
              value={graduationYear}
              onChange={(e) => setGraduationYear(e.target.value)}
              className={`${inputClass} font-mono`}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink/80">Current Stage</label>
            <input
              type="text"
              required
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-ink/80">
            About Summary Paragraphs (separate paragraphs with a blank line)
          </label>
          <textarea
            rows={6}
            value={aboutSummaryText}
            onChange={(e) => setAboutSummaryText(e.target.value)}
            className={`${textareaClass} leading-relaxed`}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-ink/80">
            Areas of Focus (one per line)
          </label>
          <textarea
            rows={4}
            value={focusAreasText}
            onChange={(e) => setFocusAreasText(e.target.value)}
            className={textareaClass}
          />
        </div>

        <div className="grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-ink/80">Public Contact Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink/80">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink/80">GitHub Profile URL</label>
            <input
              type="url"
              value={github}
              onChange={(e) => setGithub(e.target.value)}
              placeholder="https://github.com/..."
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink/80">LinkedIn Profile URL</label>
            <input
              type="url"
              value={linkedin}
              onChange={(e) => setLinkedin(e.target.value)}
              placeholder="https://www.linkedin.com/in/..."
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-ink/80">Personal Website URL (optional)</label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://..."
              className={inputClass}
            />
          </div>
        </div>
      </form>
    </div>
  );
}
