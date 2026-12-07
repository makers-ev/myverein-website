'use client';

import { useId, useState } from 'react';

import { useLanguage } from '@/contexts/LanguageContext';
import { useClubSetup } from '@/lib/useClubSetup';
import { UI_BTN_SECONDARY } from '@/lib/uiClasses';
import ClubSetupList from '@/components/verein/ClubSetupList';
import LoadingText from '@/components/LoadingText';

/**
 * Tab "Einrichtung" of `/verein` (Wave 17, `club_info:write`): every setup step of the club, grouped by phase, with states, links,
 * guides and "Habe ich geprüft". The checklist on "Heute" can be hidden per club; this is where it comes back.
 */
export default function ClubSetupTab() {
    const { t } = useLanguage();
    const { status, setup, busy, actionError, update, retry } = useClubSetup();
    const titleId = useId();
    const [message, setMessage] = useState('');

    let body;
    if (status === 'error') {
        body = (
            <div role="alert" className="rounded-xl border border-destructive/40 p-4 text-sm">
                <p className="text-destructive">{t('setup.error')}</p>
                <button type="button" onClick={retry} className={`${UI_BTN_SECONDARY} mt-3`}>
                    {t('setup.retry')}
                </button>
            </div>
        );
    } else if (status === 'unavailable' || status === 'idle') {
        body = <p className="text-sm text-muted-foreground">{t('setup.unavailable')}</p>;
    } else if (!setup) {
        body = <LoadingText />;
    } else {
        body = (
            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline px-4 py-3">
                    <p className="min-w-0 flex-1 text-sm text-muted-foreground">{setup.dismissed ? t('setup.dismiss.hint') : t('setup.today.visible')}</p>
                    {/* One toggle for both directions (pressed = hidden on Heute): it keeps the focus when the state flips. */}
                    <button
                        type="button"
                        aria-pressed={setup.dismissed}
                        aria-disabled={busy}
                        onClick={() => {
                            if (busy) return;
                            const next = !setup.dismissed;
                            void update({ dismissed: next }).then((ok) => ok && setMessage(t(next ? 'setup.dismiss.done' : 'setup.show.done')));
                        }}
                        className={`${UI_BTN_SECONDARY} aria-disabled:opacity-50`}
                    >
                        {t('setup.dismiss')}
                    </button>
                    <p role="status" aria-live="polite" className="sr-only">
                        {message}
                    </p>
                </div>
                <div className="rounded-xl shadow-card bg-card p-5">
                    <ClubSetupList setup={setup} busy={busy} error={actionError} onUpdate={update} />
                </div>
            </div>
        );
    }

    return (
        <section aria-labelledby={titleId}>
            <h2 id={titleId} className="text-base font-medium text-foreground">{t('setup.title')}</h2>
            <p className="mb-4 mt-1 text-sm text-muted-foreground">{t('setup.tab.lead')}</p>
            {body}
        </section>
    );
}
