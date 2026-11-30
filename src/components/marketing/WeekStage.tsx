'use client';

import { useRef, useState, type KeyboardEvent } from 'react';

import { useLanguage } from '@/contexts/LanguageContext';

import { getItem, weekDayIds } from './marketingData';
import { Band, Draw, Marker, MarketingPhoto, SectionHead } from './Sketch';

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
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-text';

/**
 * Chapter 2 "Eine Woche im Verein": a weekly sheet Mon-Sun with one marked day. From `lg` the whole sheet is a list; on phones the
 * days are a horizontal picker (tabs, arrow keys) and only the chosen day's scene is shown. The example card follows the day.
 */
export default function WeekStage() {
    const { t } = useLanguage();
    const [active, setActive] = useState(DEFAULT_DAY);
    const tabs = useRef<(HTMLButtonElement | null)[]>([]);
    const day = DAYS[active];

    const onKeyDown = (event: KeyboardEvent, index: number) => {
        const next =
            event.key === 'ArrowRight' ? (index + 1) % DAYS.length : event.key === 'ArrowLeft' ? (index + DAYS.length - 1) % DAYS.length : event.key === 'Home' ? 0 : event.key === 'End' ? DAYS.length - 1 : -1;
        if (next < 0) return;
        event.preventDefault();
        setActive(next);
        tabs.current[next]?.focus();
    };

    return (
        <Band id="woche" labelledBy="woche-title" className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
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

                {/* Phones: horizontal day picker with the chosen scene below it. */}
                <div className="lg:hidden">
                    <div role="tablist" aria-label={t('mk.week.days')} className="-mx-4 mt-7 flex snap-x gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
                        {DAYS.map((d, index) => (
                            <button
                                key={d.id}
                                ref={(el) => {
                                    tabs.current[index] = el;
                                }}
                                type="button"
                                role="tab"
                                id={`woche-tab-${d.id}`}
                                aria-selected={active === index}
                                aria-controls="woche-panel"
                                tabIndex={active === index ? 0 : -1}
                                onClick={() => setActive(index)}
                                onKeyDown={(event) => onKeyDown(event, index)}
                                className={`min-h-12 min-w-14 shrink-0 snap-start rounded-2xl border px-3 text-base font-extrabold tracking-[-0.01em] transition-colors ${FOCUS} ${
                                    active === index ? 'border-primary bg-primary text-primary-foreground' : 'border-control bg-card text-foreground'
                                }`}
                            >
                                {t(`mk.week.${d.id}.short`)}
                            </button>
                        ))}
                    </div>
                    <div role="tabpanel" id="woche-panel" aria-labelledby={`woche-tab-${day.id}`} className="mt-4 rounded-3xl bg-card p-5 shadow-card">
                        <p className="text-sm font-semibold text-muted-foreground">{t(`mk.week.${day.id}.name`)}</p>
                        <p className="mt-1 text-[1.0625rem] leading-relaxed text-card-foreground">{t(`mk.week.${day.id}.story`)}</p>
                    </div>
                </div>

                {/* Desktop: the weekly sheet. The marked day carries a bar, a tint and the large day name in blue. */}
                <ol aria-label={t('mk.week.days')} className="mt-9 hidden overflow-hidden rounded-3xl bg-card shadow-card lg:block">
                    {DAYS.map((d, index) => (
                        <li key={d.id} className="border-t border-hairline first:border-t-0">
                            <button
                                type="button"
                                aria-current={active === index ? 'true' : undefined}
                                aria-controls="mk-week-card"
                                onClick={() => setActive(index)}
                                className="mk-day-row grid min-h-11 w-full grid-cols-[6rem_minmax(0,1fr)] gap-3 border-l-4 border-transparent px-5 py-4 text-left hover:bg-muted focus-visible:-outline-offset-2 aria-[current=true]:border-primary"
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

            <div className="flex flex-col gap-5 lg:pt-2">
                {/* On phones the example card comes first (right under the picker), the photo follows. */}
                <div id="mk-week-card" aria-live="polite" className="relative order-1 rounded-[1.375rem] bg-card p-5 shadow-card lg:order-2">
                    <span aria-hidden="true" className="absolute -top-2.5 left-8 h-5 w-16 -rotate-3 rounded-sm bg-accent/25" />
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

                <MarketingPhoto name="sporthalle-aussen" alt={t('mk.week.photo')} className="order-2 h-52 sm:h-[16rem] lg:order-1 lg:h-[18.75rem]" />

                <div className="order-3 flex items-start gap-3 pl-1">
                    <Draw paths={['M6 4C8 22 22 30 44 30', 'M36 22l9 8-9 7']} viewBox="0 0 52 40" className="mt-1 hidden h-9 w-11 shrink-0 -scale-y-100 sm:block" pathClassName="stroke-accent stroke-[2.5]" />
                    <p className="mk-hand rotate-1 text-[1.1875rem] leading-snug text-foreground">{t('mk.week.note')}</p>
                </div>
            </div>
        </Band>
    );
}
