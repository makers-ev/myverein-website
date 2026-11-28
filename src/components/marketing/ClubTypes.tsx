'use client';

import { useState } from 'react';

import { useLanguage } from '@/contexts/LanguageContext';

import { clubIds, clubListKeys, getItem } from './marketingData';
import { Band, Marker, PhotoPlaceholder, SectionHead } from './Sketch';

/** Chapter 4 "Jeder Verein tickt anders": pick a club type, see how such a club could set MyVerein up. */
export default function ClubTypes() {
    const { t } = useLanguage();
    const [clubId, setClubId] = useState<(typeof clubIds)[number]>('sport');
    const forms = getItem('custom-forms');

    return (
        <Band id="vielfalt" labelledBy="vielfalt-title">
            <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-14">
                <div>
                    <SectionHead
                        id="vielfalt-title"
                        title={
                            <>
                                {t('mk.clubs.title.before')} <Marker>{t('mk.clubs.title.marked')}</Marker>
                            </>
                        }
                        intro={t('mk.clubs.intro')}
                    />
                    <div role="group" aria-label={t('mk.clubs.pick')} className="mt-6 flex flex-wrap gap-2">
                        {clubIds.map((id) => (
                            <button
                                key={id}
                                type="button"
                                aria-pressed={clubId === id}
                                onClick={() => setClubId(id)}
                                className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-text ${
                                    clubId === id ? 'border-primary bg-primary text-primary-foreground' : 'border-control bg-card text-foreground hover:bg-muted'
                                }`}
                            >
                                {t(`mk.clubs.${id}.name`)}
                            </button>
                        ))}
                    </div>
                </div>

                <div aria-live="polite" className="flex flex-col gap-5 rounded-[1.75rem] bg-card p-4 shadow-card sm:p-5">
                    <PhotoPlaceholder caption={t(`mk.clubs.${clubId}.photo`)} className="h-40 sm:h-[10.625rem]" />
                    <div className="px-1 sm:px-2">
                        <h3 className="text-[1.375rem] font-bold leading-tight tracking-[-0.02em] text-card-foreground">{t(`mk.clubs.${clubId}.name`)}</h3>
                        <p className="mt-1 text-[0.9375rem] text-muted-foreground">{t(`mk.clubs.${clubId}.scene`)}</p>
                    </div>
                    <div className="grid gap-5 px-1 pb-2 text-[0.9375rem] sm:grid-cols-3 sm:gap-4 sm:px-2">
                        {clubListKeys.map((key) => (
                            <div key={key}>
                                <h4 className="mb-1.5 text-sm font-semibold text-muted-foreground">{t(`mk.clubs.list.${key}`)}</h4>
                                <ul className="space-y-0.5 text-card-foreground">
                                    {[1, 2, 3].map((n) => (
                                        <li key={n}>{t(`mk.clubs.${clubId}.${key}${n}`)}</li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <p className="mt-5 max-w-[38.75rem] text-sm text-muted-foreground">
                {t('mk.clubs.forms')}
                {forms.status === 'soon' && ` ${t('mk.status.soon')}`}
            </p>
        </Band>
    );
}
