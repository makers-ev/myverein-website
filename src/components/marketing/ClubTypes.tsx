'use client';

import { useState } from 'react';

import { useLanguage } from '@/contexts/LanguageContext';

import { clubIds, clubListKeys, getItem } from './marketingData';
import { Band, Draw, Marker, MarketingPhoto, SectionHead, type PhotoName } from './Sketch';

/** One real photo per club type; null = no CC0 or public-domain photo found, an ink sketch stands in. */
const PHOTOS: Record<(typeof clubIds)[number], PhotoName | null> = {
    sport: 'sporthalle',
    chor: 'chor',
    feuerwehr: 'feuerwehr',
    schach: 'schach',
    tanz: null,
    schuetzen: 'schiessanlage',
    kleingarten: 'kleingarten',
    musik: 'orchester',
};

/** Hand-drawn dancing couple for the club type without a photo. */
const DANCE_SKETCH = [
    'M62 38 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0',
    'M71 47 L71 84 M71 56 L98 70 M71 84 L58 118 M71 84 L84 118',
    'M128 40 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0',
    'M137 49 L137 86 M137 58 L98 70 M137 86 L124 120 M137 86 L150 120',
    'M30 128 H180',
];

function ClubPhoto({ id, alt }: { id: (typeof clubIds)[number]; alt: string }) {
    const photo = PHOTOS[id];
    if (photo) return <MarketingPhoto name={photo} alt={alt} className="h-40 sm:h-[10.625rem]" />;
    return (
        <div role="img" aria-label={alt} className="flex h-40 items-center justify-center rounded-[1.25rem] bg-muted sm:h-[10.625rem]">
            <Draw key={id} paths={DANCE_SKETCH} viewBox="0 0 210 140" className="h-full max-h-36 w-auto" pathClassName="stroke-accent stroke-[3]" />
        </div>
    );
}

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
                    <ClubPhoto id={clubId} alt={t(`mk.clubs.${clubId}.photo`)} />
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
