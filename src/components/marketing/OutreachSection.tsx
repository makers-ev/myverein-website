'use client';

import { useLanguage } from '@/contexts/LanguageContext';

import { getItem, outreachItemIds } from './marketingData';
import { Band, CheckMark, Marker, MarketingPhoto, SectionHead } from './Sketch';

const LOGOS = [1, 2, 3];

/** Example of a public club page. Static illustration, not interactive. */
function ClubPagePreview() {
    const { t } = useLanguage();
    return (
        <div role="group" aria-label={t('mk.out.preview.alt')} className="overflow-hidden rounded-[1.75rem] bg-card shadow-card">
            <div className="flex items-center gap-2.5 border-b border-hairline bg-background px-5 py-3.5">
                <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">{t('mk.out.preview.tag')}</span>
                <span className="text-[0.8125rem] text-muted-foreground">{t('mk.out.preview.title')}</span>
            </div>
            <div className="flex flex-col gap-4 p-5">
                <MarketingPhoto name="vereinsheim" alt={t('mk.out.preview.photo')} className="h-44 sm:h-[12.5rem]" />
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-[1.375rem] font-bold leading-tight tracking-[-0.02em] text-card-foreground">{t('mk.out.preview.name')}</p>
                        <p className="text-sm text-muted-foreground">{t('mk.out.preview.meta')}</p>
                    </div>
                    <span className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground">{t('mk.out.preview.cta')}</span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <span className="text-[0.8125rem] text-muted-foreground">{t('mk.out.preview.supporters')}</span>
                    {LOGOS.map((n) => (
                        <span key={n} className="inline-flex h-9 w-[5.25rem] items-center justify-center rounded-[0.625rem] border border-dashed border-control bg-muted text-xs text-muted-foreground">
                            {t('mk.out.preview.logo')}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}

/** Chapter "Dein Verein nach außen": public club page, enquiries, sponsors and the federation report. */
export default function OutreachSection() {
    const { t } = useLanguage();

    return (
        <Band id="aussenwirkung" labelledBy="mk-out-title" className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14">
            <div className="order-2 lg:order-1">
                <ClubPagePreview />
            </div>
            <div className="order-1 lg:order-2">
                <SectionHead
                    id="mk-out-title"
                    title={
                        <>
                            {t('mk.out.title.pre')} <Marker>{t('mk.out.title.mark')}</Marker>
                        </>
                    }
                    intro={t('mk.out.intro')}
                />
                <ul className="mt-5">
                    {outreachItemIds.map((id) => {
                        const planned = getItem(id).status === 'soon';
                        return (
                            <li key={id} className="flex gap-3 border-t border-border py-3">
                                <CheckMark className="mt-0.5 size-[1.125rem] text-primary-text" />
                                <div>
                                    <h3 className="font-bold text-foreground">{t(`mk.out.${id}.title`)}</h3>
                                    <p className="mt-0.5 text-[0.9375rem] text-muted-foreground">
                                        {t(`mk.out.${id}.body`)}
                                        {planned && ` ${t('mk.status.soon')}`}
                                    </p>
                                </div>
                            </li>
                        );
                    })}
                </ul>
                <p className="mt-4 rounded-[1.125rem] bg-accent-soft px-5 py-4 text-[0.9375rem] text-accent-soft-foreground">{t('mk.out.note')}</p>
            </div>
        </Band>
    );
}
