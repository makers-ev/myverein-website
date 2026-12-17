'use client';

import { useEffect, useState, FormEvent } from 'react';
import { Mail, Send } from 'lucide-react';

import { PageHeader } from '@/components/PageHeader';
import { useLanguage } from '@/contexts/LanguageContext';
import { appName } from '../../../project.config.json';
import type { ContactCategory } from '../api/contact/route';

const CATEGORIES: ContactCategory[] = ['beta', 'bug', 'feature', 'general'];

// TODO: point this at your real support address before shipping (also used by the mailto fallback below).
const CONTACT_EMAIL = 'contact@myverein.space';

function mailtoFallback(name: string, email: string, category: ContactCategory, message: string): string {
  const subject = encodeURIComponent(`${appName} contact form (${category})`);
  const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
  return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
}

export default function ContactForm() {
  const { t } = useLanguage();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<ContactCategory>('general');
  const [message, setMessage] = useState('');
  const [referral, setReferral] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error' | 'rateLimited'>('idle');

  useEffect(() => {
    // Deep-link support for `/contact#beta` and `/contact#bug` -- shareable
    // links straight into a given category (used by the homepage's beta CTA
    // and the roadmap page's bug-report link).
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reacting to the URL hash on mount, not derived render state
    if (window.location.hash === '#beta') setCategory('beta');
    else if (window.location.hash === '#bug') setCategory('bug');
  }, []);

  const isBeta = category === 'beta';
  const canSubmit = name.trim() && email.trim() && (isBeta ? true : message.trim());

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!canSubmit || submitting) return;

    setSubmitting(true);
    setStatus('idle');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          category,
          message: isBeta ? undefined : message,
          referral: isBeta ? referral.trim() || undefined : undefined,
          honeypot,
        }),
      });
      setStatus(res.ok ? 'success' : res.status === 429 ? 'rateLimited' : 'error');
    } catch {
      setStatus('error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader title={t('contact.title')} intro={t('contact.description')} className="mb-10" />

      {status === 'success' ? (
        <p className="rounded-2xl shadow-card bg-card p-6 text-center text-foreground ">{t(isBeta ? 'contact.beta-success' : 'contact.success')}</p>
      ) : (
    <form onSubmit={(e) => void handleSubmit(e)} className="rounded-2xl shadow-card bg-card p-6 sm:p-8">
      {/* Honeypot -- off-screen, not display:none (some bots skip hidden fields but not off-screen ones), real users never see or fill it. */}
      <input
        type="text"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute left-[-9999px]"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-foreground">{t('contact.field-name')}</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 block w-full min-h-11 rounded-lg border border-control bg-background px-3 py-2 text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground">{t('contact.field-email')}</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 block w-full min-h-11 rounded-lg border border-control bg-background px-3 py-2 text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
          />
        </div>
      </div>

      <div className="mt-4">
        <label className="block text-sm font-medium text-foreground">{t('contact.field-category')}</label>
        <div className="mt-2 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`min-h-11 rounded-lg border px-4 text-sm font-medium transition-colors active:scale-[0.98] ${
                category === c ? 'border-primary bg-primary text-primary-foreground' : 'border-control bg-card text-foreground hover:bg-muted'
              }`}
            >
              {t(`contact.category-${c}`)}
            </button>
          ))}
        </div>
      </div>

      {isBeta ? (
        <div id="beta" className="mt-4 space-y-4">
          <p className="text-sm text-muted-foreground">{t('contact.beta-description')}</p>
          <div>
            <label className="block text-sm font-medium text-foreground">{t('contact.field-referral')}</label>
            <input
              value={referral}
              onChange={(e) => setReferral(e.target.value)}
              placeholder={t('contact.beta-referral-placeholder')}
              className="mt-1 block w-full min-h-11 rounded-lg border border-control bg-background px-3 py-2 text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>
          <p className="text-xs text-muted-foreground">{t('contact.beta-privacy')}</p>
        </div>
      ) : (
        <div id={category === 'bug' ? 'bug' : undefined} className="mt-4">
          <label className="block text-sm font-medium text-foreground">{t('contact.field-message')}</label>
          <textarea
            required
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="mt-1 block w-full min-h-11 rounded-lg border border-control bg-background px-3 py-2 text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
          />
        </div>
      )}

      {status === 'rateLimited' && <p className="mt-3 text-sm text-destructive">{t('contact.rate-limited')}</p>}

      {status === 'error' && (
        <div className="mt-3">
          <p className="text-sm text-destructive">{t('contact.error')}</p>
          <a
            href={mailtoFallback(name, email, category, isBeta ? (referral.trim() ? `Referred by: ${referral.trim()}` : '') : message)}
            className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-primary-text underline-offset-4 hover:underline"
          >
            <Mail className="h-4 w-4" />
            {t('contact.mailto-fallback')}
          </a>
        </div>
      )}

      <button
        type="submit"
        disabled={!canSubmit || submitting}
        className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-[filter,transform] hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
      >
        <Send className="h-4 w-4" strokeWidth={1.5} />
        {submitting ? t('contact.submitting') : t('contact.submit')}
      </button>
    </form>
      )}
    </div>
  );
}
