'use client';

import { ArrowDown, ArrowRight } from 'lucide-react';

import { useLanguage } from '@/contexts/LanguageContext';

import { breakRows } from './marketingData';
import { Band, SectionHead } from './Sketch';

/**
 * Chapter 1 "Fünf Orte für einen Verein": a ledger. Left the old place (struck through, "Bisher"), right what takes over.
 * On phones every row becomes a stacked pair. Status comes from marketingData, so a planned item is marked as such.
 */
export default function MediaBreaks() {
    const { t } = useLanguage();

    return (
        <Band tone="card" id="fuenf-orte" labelledBy="mk-breaks-title" className="grid grid-cols-[minmax(0,1fr)] items-start gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] lg:gap-16">
            <div className="flex flex-col gap-8">
                <SectionHead id="mk-breaks-title" title={t('mk.breaks.title')} intro={t('mk.breaks.intro')} />
                {/* Pinned paper slip: tape, slight tilt, soft shadow. */}
                <div className="relative max-w-sm -rotate-[1.5deg] rounded-md bg-accent-soft px-6 pb-5 pt-6 shadow-md">
                    <span aria-hidden="true" className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-2 rounded-sm bg-accent/25" />
                    <p className="mk-hand text-[1.25rem] leading-snug text-accent-soft-foreground">{t('mk.breaks.note')}</p>
                </div>
            </div>

            <div>
                <div aria-hidden="true" className="hidden border-b-2 border-foreground/80 pb-2 text-sm font-semibold text-muted-foreground sm:grid sm:grid-cols-[minmax(0,1fr)_2rem_minmax(0,1.25fr)] sm:gap-4">
                    <span>{t('mk.breaks.before')}</span>
                    <span />
                    <span className="text-primary-text">{t('mk.breaks.to')}</span>
                </div>
                <ul>
                    {breakRows.map(({ tool, status }) => (
                        <li
                            key={tool}
                            className="grid grid-cols-1 items-start gap-1 border-b border-border py-5 sm:grid-cols-[minmax(0,1fr)_2rem_minmax(0,1.25fr)] sm:gap-4 sm:py-[1.375rem]"
                        >
                            <p className="text-[0.9375rem] text-muted-foreground">
                                <span className="mb-0.5 block text-xs font-semibold uppercase tracking-wide sm:hidden">{t('mk.breaks.before')}</span>
                                <span className="line-through decoration-accent decoration-2">{t(`mk.breaks.${tool}.from`)}</span>
                            </p>
                            <span aria-hidden="true" className="flex items-center text-accent sm:justify-center sm:pt-0.5">
                                <ArrowRight className="hidden size-5 sm:block" strokeWidth={1.8} />
                                <ArrowDown className="my-1 size-5 sm:hidden" strokeWidth={1.8} />
                            </span>
                            <div>
                                <h3 className="text-lg font-bold leading-snug tracking-[-0.01em] text-foreground">
                                    <span className="sr-only">{t('mk.breaks.to')}: </span>
                                    {t(`mk.breaks.${tool}.to`)}
                                </h3>
                                <p className="mt-1 text-[0.9375rem] text-muted-foreground">{t(`mk.breaks.${tool}.body`)}</p>
                                {status === 'soon' && <p className="mt-1 text-sm font-medium text-muted-foreground">{t('mk.breaks.soon')}</p>}
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </Band>
    );
}
