import { AlertCircle, Check, CheckCircle2, Copy, Github, Linkedin, Mail, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { portfolioApi } from '../services/api';
import type { ProfileData } from '../types/portfolio';

interface ContactSectionProps {
  profile: ProfileData;
}

export function ContactSection({ profile }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback not needed; mailto link remains available
    }
  };

  const validateForm = (): string | null => {
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < 2) {
      return 'Please enter your name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return 'Please enter a valid email address.';
    }
    if (cleanSubject.length < 3) {
      return 'Please enter a subject (at least 3 characters).';
    }
    if (cleanMessage.length < 10) {
      return 'Please enter a message of at least 10 characters.';
    }
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const validationError = validateForm();
    if (validationError) {
      setFeedback({ type: 'error', text: validationError });
      return;
    }

    setSubmitting(true);

    try {
      const response = await portfolioApi.submitContact({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
        website,
      });
      setFeedback({
        type: 'success',
        text: response.message || 'Thank you — your message has been delivered.',
      });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setWebsite('');
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Unable to send your message right now. Please email directly.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Direct Channels */}
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-primary">Contact</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">
              Get in touch.
            </h2>
            <p className="mt-4 max-w-[44ch] text-[15px] leading-[1.7] text-[#526077]">
              Open to software engineering internships, campus placement discussions, technical
              collaborations, and engineering opportunities.
            </p>

            <div className="mt-8 space-y-4 border-t border-[#E2E8F0] pt-6">
              <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[#E2E8F0] bg-surface/95 px-4 py-3.5 shadow-[0_4px_14px_rgb(23,32,51,0.03)]">
                <a
                  href={`mailto:${profile.email}`}
                  className="flex items-center gap-3 min-w-0 text-sm font-medium text-ink hover:text-primary transition-colors"
                >
                  <Mail className="h-4 w-4 text-primary shrink-0" />
                  <span className="truncate">{profile.email}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-surface px-2.5 text-xs font-medium text-ink/80 hover:border-primary/40 hover:text-primary transition-colors shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-secondary px-4 text-sm font-semibold text-ink hover:bg-secondary-hover shadow-[0_4px_14px_rgb(56,189,248,0.22)] transition-all duration-150 hover:-translate-y-[1px] whitespace-nowrap shrink-0"
                >
                  <Mail className="h-4 w-4 text-ink" />
                  <span>Send Email</span>
                </a>

                {profile.socialLinks.linkedin && (
                  <a
                    href={profile.socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-[10px] border border-[#CBD5E1] bg-surface px-4 text-sm font-medium text-ink hover:border-primary/40 hover:text-primary transition-colors whitespace-nowrap shrink-0"
                  >
                    <Linkedin className="h-4 w-4 text-secondary" />
                    <span>LinkedIn</span>
                  </a>
                )}

                {profile.socialLinks.github && (
                  <a
                    href={profile.socialLinks.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-[10px] border border-[#CBD5E1] bg-surface px-4 text-sm font-medium text-ink hover:border-primary/40 hover:text-primary transition-colors whitespace-nowrap shrink-0"
                  >
                    <Github className="h-4 w-4 text-primary" />
                    <span>GitHub</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Contact Form backed by POST /api/contact */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-[16px] border border-[#E2E8F0] bg-surface/95 p-6 shadow-[0_8px_28px_rgb(23,32,51,0.04)] sm:p-8"
              noValidate
            >
              {/* Hidden anti-spam honeypot field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-ink/80">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="mt-1.5 h-11 w-full rounded-[10px] border border-[#CBD5E1] bg-surface px-3.5 text-sm text-ink placeholder:text-[#94A3B8] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-ink/80">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={180}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="mt-1.5 h-11 w-full rounded-[10px] border border-[#CBD5E1] bg-surface px-3.5 text-sm text-ink placeholder:text-[#94A3B8] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="contact-subject" className="block text-xs font-medium text-ink/80">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  minLength={3}
                  maxLength={200}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Internship inquiry, collaboration, or role discussion"
                  className="mt-1.5 h-11 w-full rounded-[10px] border border-[#CBD5E1] bg-surface px-3.5 text-sm text-ink placeholder:text-[#94A3B8] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="mt-5">
                <label htmlFor="contact-message" className="block text-xs font-medium text-ink/80">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  minLength={10}
                  maxLength={5000}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message here..."
                  className="mt-1.5 w-full rounded-[10px] border border-[#CBD5E1] bg-surface p-3.5 text-sm text-ink placeholder:text-[#94A3B8] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 resize-y"
                />
              </div>

              {feedback && (
                <div
                  role="status"
                  className={`mt-5 flex items-start gap-2.5 rounded-[10px] border px-4 py-3 text-sm ${
                    feedback.type === 'success'
                      ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
                      : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
                  }`}
                >
                  {feedback.type === 'success' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span>{feedback.text}</span>
                </div>
              )}

              <div className="mt-6 flex items-center justify-between gap-4">
                <p className="text-xs text-[#526077]">
                  Messages are securely stored and reviewed directly.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-primary px-6 text-sm font-medium text-white hover:bg-primary-hover shadow-[0_6px_18px_rgb(108,99,255,0.24)] disabled:opacity-60 transition-all duration-150 hover:-translate-y-[1px] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
