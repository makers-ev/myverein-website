'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, CalendarDays, CircleHelp, ClipboardCheck, FileText, Home, Megaphone, MapPin, Settings as SettingsIcon, Timer, UserCircle, type LucideIcon } from 'lucide-react';

import { useLanguage } from '@/contexts/LanguageContext';
import { docsUrl } from '@/lib/docs';
import { buildNavGroups, type NavGroup } from '@/lib/navigation';
import { UI_BTN_PRIMARY, UI_BTN_SECONDARY } from '@/lib/uiClasses';
import { useActiveClub } from '@/components/shell/ActiveClubProvider';
import ClubSetupList from '@/components/verein/ClubSetupList';
import { useClubSetup } from '@/lib/useClubSetup';
import { Modal } from './Modal';

export const INTRO_SEEN_KEY = 'intro-seen';
/** Per club: the intro already opened on the setup step on this device (`intro-seen` stays global and is not touched). */
export const SETUP_INTRO_SEEN_PREFIX = 'setup-intro-seen:';
/** Steps every member sees; the administrators get a fourth one, "Einrichtung" (club setup progress, Wave 17). */
const BASE_STEPS = 3;
const SETUP_STEP = 3;

const LINK_CLASS = 'rounded-lg border border-hairline px-3 text-sm text-foreground transition-colors hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-text';

/** Icon + title + text row used by steps 1 and 3. */
function Row({ icon: Icon, title, children, href, external, onNavigate }: { icon: LucideIcon; title: string; children: string; href?: string; external?: boolean; onNavigate?: () => void }) {
  const body = (
    <>
      <Icon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />
      <span className="min-w-0">
        <span className="block font-medium text-foreground">{title}</span>
        <span className="block text-sm leading-relaxed text-muted-foreground">{children}</span>
      </span>
    </>
  );
  if (!href) return <li className="flex gap-3 py-1.5">{body}</li>;
  const cls = `-mx-2 flex min-h-11 gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-text`;
  return (
    <li>
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer" onClick={onNavigate} className={cls}>
          {body}
        </a>
      ) : (
        <Link href={href} onClick={onNavigate} className={cls}>
          {body}
        </Link>
      )}
    </li>
  );
}

function WelcomeStep() {
  const { t } = useLanguage();
  return (
    <>
      <p className="mb-2 text-sm text-muted-foreground">{t('intro-modal.step1.lead')}</p>
      <ul>
        <Row icon={Home} title={t('nav.heute')}>{t('intro-modal.step1.today')}</Row>
        <Row icon={CalendarDays} title={t('nav.kalender')}>{t('intro-modal.step1.calendar')}</Row>
        <Row icon={Megaphone} title={t('intro-modal.step1.communication.title')}>{t('intro-modal.step1.communication')}</Row>
        <Row icon={FileText} title={t('nav.dokumente')}>{t('intro-modal.step1.documents')}</Row>
        <Row icon={MapPin} title={t('nav.group.places')}>{t('intro-modal.step1.places')}</Row>
        <Row icon={Timer} title={t('time.tab')}>{t('intro-modal.step1.time')}</Row>
      </ul>
    </>
  );
}

function MapStep({ groups, ready, onNavigate }: { groups: NavGroup[]; ready: boolean; onNavigate: () => void }) {
  const { t } = useLanguage();
  if (!ready || groups.length === 0) return <p className="text-muted-foreground">{t('intro-modal.step2.empty')}</p>;
  return (
    <>
      <p className="mb-4 text-muted-foreground">{t('intro-modal.step2.lead')}</p>
      <div className="space-y-4">
        {groups.map((g) => (
          <section key={g.id} aria-labelledby={`intro-group-${g.id}`}>
            <h3 id={`intro-group-${g.id}`} className="font-medium text-foreground">{t(g.labelKey)}</h3>
            <p className="mb-2 text-sm text-muted-foreground">{t(`intro-modal.map.${g.id}`)}</p>
            <ul className="flex flex-wrap gap-2">
              {g.entries.map((e) => (
                <li key={e.id}>
                  <Link href={e.href} onClick={onNavigate} className={`${LINK_CLASS} inline-flex min-h-11 items-center`}>
                    {t(e.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

function AreaStep({ hasProfile, onNavigate }: { hasProfile: boolean; onNavigate: () => void }) {
  const { t } = useLanguage();
  return (
    <>
      <p className="mb-3 text-muted-foreground">{t('intro-modal.step3.lead')}</p>
      <ul>
        {hasProfile && (
          <Row icon={UserCircle} title={t('nav.profile')} href="/verein?tab=profil" onNavigate={onNavigate}>{t('intro-modal.step3.profile')}</Row>
        )}
        <Row icon={Bell} title={t('nav.notifications')} href="/notifications" onNavigate={onNavigate}>{t('intro-modal.step3.notifications')}</Row>
        <Row icon={SettingsIcon} title={t('nav.settings')} href="/settings" onNavigate={onNavigate}>{t('intro-modal.step3.settings')}</Row>
        <Row icon={CircleHelp} title={t('help.sidebar')} href={docsUrl()} external onNavigate={onNavigate}>{t('intro-modal.step3.help')}</Row>
      </ul>
      <p className="mt-3 border-t border-hairline pt-3 text-sm text-muted-foreground">{t('intro-modal.step3.legal')}</p>
    </>
  );
}

function SetupStep({ fresh, onNavigate }: { fresh: boolean; onNavigate: () => void }) {
  const { t } = useLanguage();
  const { status, setup, busy, actionError, update, retry } = useClubSetup();
  if (status === 'error') {
    return (
      <div role="alert" className="text-sm">
        <p className="text-destructive">{t('setup.error')}</p>
        <button type="button" onClick={retry} className={`${UI_BTN_SECONDARY} mt-3`}>{t('setup.retry')}</button>
      </div>
    );
  }
  if (!setup) return <p role="status" className="text-muted-foreground">{t('setup.loading')}</p>;
  return (
    <>
      <p className="mb-4 text-muted-foreground">{t(fresh ? 'intro-modal.step4.new' : 'intro-modal.step4.lead')}</p>
      <ClubSetupList setup={setup} busy={busy} error={actionError} onUpdate={update} onNavigate={onNavigate} />
      <p className="mt-4 border-t border-hairline pt-3 text-sm">
        <Link href="/verein?tab=einrichtung" onClick={onNavigate} className="inline-flex min-h-11 items-center rounded-lg font-medium text-primary-text underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-text">
          <ClipboardCheck aria-hidden="true" className="mr-2 h-[18px] w-[18px]" strokeWidth={1.5} />
          {t('intro-modal.step4.all')}
        </Link>
      </p>
    </>
  );
}

/**
 * First-visit walkthrough "what is MyVerein and where do I find what", mounted once via `AppShell`'s `overlay` slot in
 * `(protected)/layout.tsx` (it needs the active club's rights). Same `localStorage` + custom-event-to-reopen pattern as
 * `CookieConsent.tsx` -- Settings dispatches `'open-intro'` to replay it. Step 2 renders `buildNavGroups` (the sidebar's own model),
 * so it never shows an entry the person may not open.
 */
export default function IntroModal() {
  const { t } = useLanguage();
  const { clubs, activeClub, hasWards, permissions, roles } = useActiveClub();
  const [isVisible, setIsVisible] = useState(false);
  const [step, setStep] = useState(0);
  // The club was just founded: the dialog opened by itself on the setup step.
  const [fresh, setFresh] = useState(false);
  const { status, setup, update } = useClubSetup();
  const clubId = activeClub?.clubId ?? null;
  // Clubs whose "intro pending" flag was answered in this tab (set back on the server once; `intro-seen` stays global).
  const acked = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!localStorage.getItem(INTRO_SEEN_KEY)) {
      // localStorage is a browser-only API, unavailable during SSR -- this can only run after mount.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsVisible(true);
    }

    const handleOpenIntro = (e: Event) => {
      // `detail: { step: 'setup' }` jumps to the setup step (clamped when the person has none).
      setStep((e as CustomEvent<{ step?: string } | undefined>).detail?.step === 'setup' ? SETUP_STEP : 0);
      setFresh(false);
      setIsVisible(true);
    };
    window.addEventListener('open-intro', handleOpenIntro);
    return () => window.removeEventListener('open-intro', handleOpenIntro);
  }, []);

  // A newly founded club opens the intro once on the setup step (decision D7), whatever `intro-seen` says. A first-time visitor's
  // walk-through is left where it is (it includes the step); the server is told "seen" only once the step was shown (effect below).
  const introPending = setup?.introPending === true;
  const opened = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!introPending || !clubId || opened.current.has(clubId)) return;
    opened.current.add(clubId);
    // This device already showed it for this club (the PATCH may have failed): only tell the server again.
    if (localStorage.getItem(`${SETUP_INTRO_SEEN_PREFIX}${clubId}`)) {
      void update({ introSeen: true });
      return;
    }
    if (!isVisible && localStorage.getItem(INTRO_SEEN_KEY)) {
      /* eslint-disable react-hooks/set-state-in-effect */
      setStep(SETUP_STEP);
      setFresh(true);
      setIsVisible(true);
      /* eslint-enable react-hooks/set-state-in-effect */
    }
  }, [introPending, clubId, isVisible, update]);

  const ready = clubs !== null;
  const hasClub = (clubs?.length ?? 0) > 0;
  const groups = useMemo(() => (ready && hasClub ? buildNavGroups({ hasClub, hasWards, permissions, roles }) : []), [ready, hasClub, hasWards, permissions, roles]);
  const hasProfile = groups.some((g) => g.entries.some((e) => e.id === 'profile'));

  const handleClose = () => {
    localStorage.setItem(INTRO_SEEN_KEY, '1');
    setIsVisible(false);
  };

  // The setup step belongs to the club's administrators (`club_info:write`); it drops out on 403/404 and for everybody else.
  const hasSetupStep = status === 'loading' || status === 'ready' || status === 'error';
  const stepCount = hasSetupStep ? BASE_STEPS + 1 : BASE_STEPS;
  const current = Math.min(step, stepCount - 1);
  const titles = [t('intro-modal.step1.title'), t('intro-modal.step2.title'), t('intro-modal.step3.title'), ...(hasSetupStep ? [t('intro-modal.step4.title')] : [])];
  const last = current === stepCount - 1;

  // The setup step is on screen: now the club's "intro pending" flag may be answered (and remembered on this device).
  useEffect(() => {
    if (!introPending || !clubId || !isVisible || !hasSetupStep || current !== SETUP_STEP || acked.current.has(clubId)) return;
    acked.current.add(clubId);
    localStorage.setItem(`${SETUP_INTRO_SEEN_PREFIX}${clubId}`, '1');
    void update({ introSeen: true });
  }, [introPending, clubId, isVisible, hasSetupStep, current, update]);

  return (
    <Modal
      open={isVisible}
      onClose={handleClose}
      title={titles[current]!}
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            <p aria-live="polite" className="text-sm text-muted-foreground">
              {t('intro-modal.progress', { current: String(current + 1), total: String(stepCount), title: titles[current]! })}
            </p>
            <div className="-mr-2 flex">
              {titles.map((title, i) => (
                <button
                  key={title}
                  type="button"
                  onClick={() => setStep(i)}
                  aria-label={t('intro-modal.dot', { n: String(i + 1) })}
                  aria-current={i === current ? 'step' : undefined}
                  className="flex h-11 w-9 items-center justify-center rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-text"
                >
                  <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full transition-colors ${i === current ? 'bg-primary' : 'bg-border'}`} />
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!last && (
              <button type="button" onClick={handleClose} className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-text">
                {t('intro-modal.skip')}
              </button>
            )}
            <div className="ml-auto flex gap-2">
              {current > 0 && (
                <button type="button" onClick={() => setStep(current - 1)} className={UI_BTN_SECONDARY}>
                  {t('intro-modal.back')}
                </button>
              )}
              <button type="button" onClick={last ? handleClose : () => setStep(current + 1)} className={UI_BTN_PRIMARY}>
                {t(last ? 'intro-modal.done' : 'intro-modal.next')}
              </button>
            </div>
          </div>
        </div>
      }
    >
      {current === 0 && <WelcomeStep />}
      {current === 1 && <MapStep groups={groups} ready={ready} onNavigate={handleClose} />}
      {current === 2 && <AreaStep hasProfile={hasProfile} onNavigate={handleClose} />}
      {current === SETUP_STEP && hasSetupStep && <SetupStep fresh={fresh} onNavigate={handleClose} />}
    </Modal>
  );
}
