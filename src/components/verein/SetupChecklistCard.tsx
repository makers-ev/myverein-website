'use client';

import Link from 'next/link';
import { useId, useState } from 'react';
import { ChevronDown, Circle, CircleCheck, CircleDot } from 'lucide-react';

import { useLanguage } from '@/contexts/LanguageContext';
import { docsTopicUrl } from '@/lib/docs';
import { type ClubSetup, type SetupActionError, type SetupPatch, type SetupStep, SETUP_STEP_META, shouldCollapse } from '@/lib/clubSetup';
import { SetupActionNotice, SetupProgress } from '@/components/verein/ClubSetupList';

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-text';
const LINK = `inline-flex min-h-11 items-center whitespace-nowrap rounded-lg border border-control bg-card px-4 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted active:scale-[0.98] ${FOCUS}`;
const TEXT_BTN = `inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-primary-text underline-offset-2 hover:underline disabled:opacity-50 ${FOCUS}`;

function Row({ step }: { step: SetupStep }) {
    const { t } = useLanguage();
    const title = t(`setup.step.${step.key}.title`);
    const Icon = step.state === 'custom' ? CircleCheck : step.state === 'default' ? CircleDot : Circle;
    const color = step.state === 'custom' ? 'text-success' : step.state === 'default' ? 'text-primary-text' : 'text-muted-foreground';
    const action = t(`setup.action.${step.state}`);
    return (
        <li className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-hairline py-1.5 text-sm first:border-t-0">
            <span className="flex min-w-0 items-center gap-2.5">
                <Icon aria-hidden="true" strokeWidth={1.5} className={`h-[18px] w-[18px] shrink-0 ${color}`} />
                <span className="min-w-0">
                    <span className={`block ${step.state === 'custom' ? 'text-muted-foreground' : 'text-foreground'}`}>{title}</span>
                    <span className={`block text-xs ${step.state === 'default' ? 'text-primary-text' : 'text-muted-foreground'}`}>{t(`setup.state.${step.state}`)}</span>
                </span>
            </span>
            {step.state !== 'custom' &&
                (step.canEdit ? (
                    <Link href={SETUP_STEP_META[step.key].href} aria-label={t('setup.action.sr', { action, title })} className={LINK}>
                        {action}
                    </Link>
                ) : (
                    <span className="text-xs text-muted-foreground">{t('setup.askChair')}</span>
                ))}
        </li>
    );
}

/**
 * The setup checklist on "Heute" (Wave 17, same data as the tab "Einrichtung"): the mandatory steps with their state. Folds up once
 * four mandatory steps are done (design system D6), can be folded back out by hand, and can be hidden per club (`PATCH {dismissed}`);
 * the tab "Einrichtung" brings it back.
 */
export default function SetupChecklistCard({ setup, busy, error = null, onUpdate }: { setup: ClubSetup; busy: boolean; error?: SetupActionError | null; onUpdate: (patch: SetupPatch) => Promise<boolean> }) {
    const { t } = useLanguage();
    const bodyId = useId();
    // `null` = automatic (folded from four done steps on); a click on the toggle takes over.
    const [manual, setManual] = useState<boolean | null>(null);
    const collapsed = manual ?? shouldCollapse(setup);
    const required = setup.steps.filter((s) => s.required);
    return (
        <section aria-labelledby={`${bodyId}-title`} className="rounded-xl shadow-card bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id={`${bodyId}-title`} className="text-base font-medium text-foreground">
                    {t('today.setup.title')}
                </h2>
                <a href={docsTopicUrl('setup')} target="_blank" rel="noopener noreferrer" className={LINK}>
                    {t('help.setup.link')}
                    <span className="sr-only"> {t('help.nav.label')}</span>
                </a>
            </div>
            <div className="mt-2">
                <SetupProgress setup={setup} />
            </div>
            {error && (
                <div className="mt-3">
                    <SetupActionNotice error={error} />
                </div>
            )}
            {!collapsed && (
                <ul id={bodyId} className="mt-3">
                    {required.map((s) => (
                        <Row key={s.key} step={s} />
                    ))}
                </ul>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-x-1 gap-y-1">
                <button type="button" aria-expanded={!collapsed} aria-controls={collapsed ? undefined : bodyId} onClick={() => setManual(!collapsed)} className={TEXT_BTN}>
                    <ChevronDown aria-hidden="true" strokeWidth={1.5} className={`h-4 w-4 transition-transform ${collapsed ? '' : 'rotate-180'}`} />
                    {t(collapsed ? 'setup.expand' : 'setup.collapse')}
                </button>
                <Link href="/verein?tab=einrichtung" className={TEXT_BTN}>
                    {t('setup.today.collapsed')}
                </Link>
                <button type="button" aria-disabled={busy} onClick={() => !busy && void onUpdate({ dismissed: true })} className={`${TEXT_BTN} aria-disabled:opacity-50`}>
                    {t('setup.hide')}
                </button>
            </div>
        </section>
    );
}
