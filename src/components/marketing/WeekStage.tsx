'use client';

import { useState } from 'react';

import { useLanguage } from '@/contexts/LanguageContext';

import { getItem, weekDayIds } from './marketingData';
import { Band, Marker, PhotoPlaceholder, SectionHead } from './Sketch';

type Day = { id: (typeof weekDayIds)[number]; item: string; extras: string[] };

// Each day shows one live feature from marketingData (never a copy of its own) plus related ones as small extras.
const DAYS: Day[] = [
    { id: 'mo', item: 'application', extras: ['member-number', 'account-invite'] },
    { id: 'di', item: 'recurring-events', extras: ['training-attendance', 'calendar', 'ical'] },
    { id: 'mi', item: 'meetings', extras: ['scheduling-poll', 'voting', 'minutes'] },
    { id: 'do', item: 'material-lending', extras: ['damage-report', 'keys'] },
    { id: 'fr', item: 'wifi-qr', extras: ['places', 'shift-planning', 'rides'] },
    { id: 'sa', item: 'members-no-account', extras: ['csv-import-export', 'member-search'] },
    { id: 'so', item: 'club-stats', extras: ['hours-report', 'exit-checklist', 'status-lifecycle'] },
];

const DEFAULT_DAY = 1;

/** Chapter 2 "Eine Woche im Verein": seven small scenes; tapping a day shows the matching example and the features behind it. */
export default function WeekStage() {
    const { t } = useLanguage();
    const [active, setActive] = useState(DEFAULT_DAY);
    const day = DAYS[active];

    return (
        <Band id="woche" labelledBy="woche-title" className="grid items-start gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14">
            <div>
                <SectionHead
                    id="woche-title"
                    className="max-w-[37.5rem]"
                    title={
                        <>
                            {t('mk.week.title.before')} <Marker>{t('mk.week.title.marked')}</Marker>
                        </>
                    }
                    intro={t('mk.week.intro')}
                />

                <ol aria-label={t('mk.week.days')} className="mt-8 overflow-hidden rounded-3xl bg-card shadow-card">
                    {DAYS.map((d, index) => (
                        <li key={d.id} className="border-t border-hairline first:border-t-0">
                            <button
                                type="button"
                                aria-current={active === index ? 'true' : undefined}
                                aria-controls="mk-week-card"
                                onClick={() => setActive(index)}
                                className="mk-day-row grid min-h-11 w-full grid-cols-[4.75rem_minmax(0,1fr)] gap-3 px-4 py-4 text-left hover:bg-muted focus-visible:-outline-offset-2 sm:grid-cols-[6rem_minmax(0,1fr)] sm:px-5"
                            >
                                <span>
                                    <span className={`block text-[1.375rem] font-extrabold leading-tight tracking-[-0.02em] ${active === index ? 'text-primary-text' : 'text-foreground'}`}>{t(`mk.week.${d.id}.short`)}</span>
                                    <span className="block text-xs text-muted-foreground">{t(`mk.week.${d.id}.name`)}</span>
                                </span>
                                <span className="text-[0.9375rem] leading-normal text-card-foreground">{t(`mk.week.${d.id}.story`)}</span>
                            </button>
                        </li>
                    ))}
                </ol>
            </div>

            <div className="flex flex-col gap-4 lg:pt-2">
                <PhotoPlaceholder caption={t('mk.week.photo')} className="h-60 sm:h-[18.75rem]" />

                <div id="mk-week-card" aria-live="polite" className="rounded-[1.375rem] bg-card p-5 shadow-card">
                    <p className="text-sm font-semibold text-muted-foreground">{t('mk.week.example', { day: t(`mk.week.${day.id}.name`) })}</p>
                    <p className="mb-0.5 mt-1 text-2xl font-extrabold tracking-[-0.03em] text-card-foreground">{t(`mk.week.${day.id}.card.title`)}</p>
                    <p className="text-sm text-muted-foreground">{t(`mk.week.${day.id}.card.meta`)}</p>
                    <div aria-hidden="true" className="mt-3.5 flex flex-wrap gap-2">
                        <span className="inline-flex min-h-9 items-center rounded-full bg-primary-soft px-4 text-sm font-semibold text-primary-soft-foreground">{t(`mk.week.${day.id}.card.a`)}</span>
                        <span className="inline-flex min-h-9 items-center rounded-full bg-muted px-4 text-sm font-semibold text-muted-foreground">{t(`mk.week.${day.id}.card.b`)}</span>
                    </div>
                    <div className="mt-4 border-t border-hairline pt-3">
                        <p className="text-sm font-medium text-card-foreground">{t('mk.week.also')}</p>
                        <ul className="mt-2 flex flex-wrap gap-2">
                            {[day.item, ...day.extras].map((extraId) => {
                                const extra = getItem(extraId);
                                return (
                                    <li
                                        key={extraId}
                                        className={`rounded-md border px-2.5 py-1 text-sm ${
                                            extra.status === 'live' ? 'border-solid border-border bg-background text-foreground' : 'border-dashed border-muted-foreground text-muted-foreground'
                                        }`}
                                    >
                                        {t(`${extra.i18nKey}.title`)}
                                        {extra.status === 'soon' && ` · ${t('mk.status.soon')}`}
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>

                <p className="mk-hand rotate-2 pl-2 text-[1.1875rem] leading-snug text-foreground">{t('mk.week.note')}</p>
            </div>
        </Band>
    );
}
