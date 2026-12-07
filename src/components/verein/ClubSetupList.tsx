'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Check, Circle, CircleCheck, CircleDot } from 'lucide-react';

import { useLanguage } from '@/contexts/LanguageContext';
import { docsTopicUrl } from '@/lib/docs';
import { type ClubSetup, type SetupActionError, type SetupPatch, type SetupStep, SETUP_STEP_META, groupByPhase, isSetupComplete } from '@/lib/clubSetup';
import { UI_BTN_SECONDARY } from '@/lib/uiClasses';

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-text';
const TEXT_BTN = `inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-medium text-primary-text underline-offset-2 hover:underline disabled:opacity-50 ${FOCUS}`;

/** "x of y required steps done" with a bar; the figures are in the text, the bar is only a visual aid. */
export function SetupProgress({ setup }: { setup: ClubSetup }) {
    const { t } = useLanguage();
    const { done, total } = setup.progress;
    return (
        <div>
            <p className="text-sm font-medium text-foreground">{isSetupComplete(setup) ? t('setup.allDone') : t('setup.progress', { done, total })}</p>
            {total > 0 && (
                <div role="progressbar" aria-label={t('setup.progress.label')} aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.min(done, total)} className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${Math.min(100, (done / total) * 100)}%` }} />
                </div>
            )}
        </div>
    );
}

/** Why a change failed, in words (403 no right, DPA_REQUIRED, state moved on, otherwise try again). */
export function SetupActionNotice({ error }: { error: SetupActionError | null }) {
    const { t } = useLanguage();
    if (!error) return null;
    return (
        <p role="alert" className="rounded-lg border border-destructive/40 px-3 py-2 text-sm text-destructive">
            {t(`setup.err.${error}`)}
        </p>
    );
}

function StepRow({ step, busy, onUpdate, onNavigate, announce }: { step: SetupStep; busy: boolean; onUpdate: (patch: SetupPatch) => Promise<boolean>; onNavigate?: () => void; announce: (message: string) => void }) {
    const { t } = useLanguage();
    const meta = SETUP_STEP_META[step.key];
    const title = t(`setup.step.${step.key}.title`);
    const checked = step.ackable && step.acknowledged;
    const Icon = step.state === 'custom' ? CircleCheck : step.state === 'default' ? CircleDot : Circle;
    const iconColor = step.state === 'custom' ? 'text-success' : step.state === 'default' ? 'text-primary-text' : 'text-muted-foreground';
    const stateText = checked ? t('setup.state.checked') : t(`setup.state.${step.state}`);
    const action = t(`setup.action.${step.state}`);
    return (
        <li className="flex items-start gap-3 border-t border-hairline py-3 first:border-t-0">
            <Icon aria-hidden="true" strokeWidth={1.5} className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} />
            <div className="min-w-0 flex-1">
                <p className="font-medium text-foreground">
                    {title}
                    {!step.required && <span className="ml-2 text-xs font-normal text-muted-foreground">({t('setup.optional')})</span>}
                </p>
                <p className="text-sm text-muted-foreground">{t(`setup.step.${step.key}.hint`)}</p>
                <p className={`mt-1 text-sm font-medium ${step.state === 'custom' ? 'text-success' : step.state === 'default' ? 'text-primary-text' : 'text-foreground'}`}>{stateText}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                    {step.canEdit ? (
                        <>
                            <Link href={meta.href} onClick={onNavigate} aria-label={t('setup.action.sr', { action, title })} className={`${UI_BTN_SECONDARY} ${FOCUS}`}>
                                {action}
                            </Link>
                            {meta.extra && (
                                <Link href={meta.extra.href} onClick={onNavigate} aria-label={t('setup.action.sr', { action: t(meta.extra.labelKey), title })} className={`${UI_BTN_SECONDARY} ${FOCUS}`}>
                                    {t(meta.extra.labelKey)}
                                </Link>
                            )}
                            {step.ackable && (
                                // One button for both directions: it keeps the focus when the state flips.
                                <button
                                    type="button"
                                    aria-pressed={step.acknowledged}
                                    aria-disabled={busy}
                                    aria-label={t('setup.ack.sr', { title })}
                                    onClick={() => {
                                        if (busy) return;
                                        const next = !step.acknowledged;
                                        void onUpdate(next ? { acknowledge: [step.key] } : { unacknowledge: [step.key] }).then((ok) => ok && announce(t(next ? 'setup.ack.done' : 'setup.unack.done', { title })));
                                    }}
                                    className={`${TEXT_BTN} aria-disabled:opacity-50`}
                                >
                                    {step.acknowledged && <Check aria-hidden="true" strokeWidth={2} className="h-4 w-4" />}
                                    {t('setup.ack')}
                                </button>
                            )}
                        </>
                    ) : (
                        <span className="inline-flex min-h-11 items-center text-sm text-muted-foreground">{t('setup.askChair')}</span>
                    )}
                    <a href={docsTopicUrl(meta.docs)} target="_blank" rel="noopener noreferrer" aria-label={t('setup.docs.sr', { title })} className={TEXT_BTN}>
                        {t('setup.docs')}
                    </a>
                </div>
            </div>
        </li>
    );
}

/**
 * All setup steps of a club grouped by phase (intro step "Einrichtung" and the tab "Einrichtung"): progress, and per step title, state
 * (offen / Standard aktiv – hier anpassen / angepasst), link to where it is done, guide, "Bitte Vorsitz fragen" without the right and
 * "Habe ich geprüft" for steps that cannot be measured. `onNavigate` lets a dialog close when a link is followed.
 */
export default function ClubSetupList({ setup, busy, error = null, onUpdate, onNavigate }: { setup: ClubSetup; busy: boolean; error?: SetupActionError | null; onUpdate: (patch: SetupPatch) => Promise<boolean>; onNavigate?: () => void }) {
    const { t } = useLanguage();
    const [message, setMessage] = useState('');
    return (
        <div className="space-y-5">
            <SetupProgress setup={setup} />
            <SetupActionNotice error={error} />
            <p role="status" aria-live="polite" className="sr-only">
                {message}
            </p>
            {groupByPhase(setup.steps).map((g) => (
                <section key={g.phase} aria-labelledby={`setup-phase-${g.phase}`}>
                    <h3 id={`setup-phase-${g.phase}`} className="text-sm font-semibold text-foreground">
                        {t(`setup.phase.${g.phase}`)}
                    </h3>
                    <ul className="mt-1">
                        {g.steps.map((s) => (
                            <StepRow key={s.key} step={s} busy={busy} onUpdate={onUpdate} onNavigate={onNavigate} announce={setMessage} />
                        ))}
                    </ul>
                </section>
            ))}
        </div>
    );
}
