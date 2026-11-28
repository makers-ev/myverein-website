'use client';

import { useLanguage } from '@/contexts/LanguageContext';

import { breakRows } from './marketingData';
import { Band, SectionHead } from './Sketch';

/**
 * Chapter 1 "Fünf Orte für einen Verein": every classic place (struck through, "Bisher") next to what takes over. Status
 * comes from marketingData, so a planned item would be marked as such instead of being presented as available.
 */
export default function MediaBreaks() {
    const { t } = useLanguage();

    return (
        <Band tone="card" labelledBy="mk-breaks-title" className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] lg:gap-16">
            <div className="flex flex-col gap-5">
                <SectionHead id="mk-breaks-title" title={t('mk.breaks.title')} intro={t('mk.breaks.intro')} />
                <p className="mk-hand max-w-sm -rotate-[1.5deg] rounded-2xl bg-accent-soft px-5 py-4 text-[1.1875rem] leading-snug text-accent-soft-foreground">{t('mk.breaks.note')}</p>
            </div>

            <ul className="border-b border-border">
                {breakRows.map(({ tool, status }) => (
                    <li key={tool} className="grid gap-1 border-t border-border py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] sm:items-baseline sm:gap-6 sm:py-[1.125rem]">
                        <p className="text-[0.9375rem] text-muted-foreground">
                            <span className="line-through decoration-accent decoration-2">{t(`mk.breaks.${tool}.from`)}</span>
                            <span className="block text-[0.8125rem]">{t('mk.breaks.before')}</span>
                        </p>
                        <div>
                            <h3 className="text-lg font-bold tracking-[-0.01em] text-foreground">
                                <span className="sr-only">{t('mk.breaks.to')} </span>
                                {t(`mk.breaks.${tool}.to`)}
                            </h3>
                            <p className="mt-0.5 text-[0.9375rem] text-muted-foreground">{t(`mk.breaks.${tool}.body`)}</p>
                            {status === 'soon' && <p className="mt-1 text-sm font-medium text-muted-foreground">{t('mk.breaks.soon')}</p>}
                        </div>
                    </li>
                ))}
            </ul>
        </Band>
    );
}
