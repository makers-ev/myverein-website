'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import ClubFinder from '@/components/publicClub/ClubFinder';
import { useLanguage } from '@/contexts/LanguageContext';

import { Band, MK_LINK, SectionHead } from './Sketch';

/** Sketch of a map with three club markers; decorative, the chapter text carries the meaning. */
function MapSketch() {
    const { t } = useLanguage();
    return (
        <div role="img" aria-label={t('mk.finder.map.alt')} className="rounded-[1.75rem] bg-card p-3 shadow-card">
            <svg viewBox="0 0 500 250" className="block h-auto w-full rounded-[1.25rem] bg-muted" aria-hidden="true" focusable="false">
                <g fill="none" strokeLinecap="round" className="stroke-border" strokeWidth="12">
                    <path d="M0 76C90 66 150 100 250 96S420 70 500 64" />
                    <path d="M150 0C130 80 120 170 90 250" />
                    <path d="M330 0C330 70 310 160 300 250" />
                </g>
                <path d="M60 200C120 188 190 190 235 170" fill="none" strokeWidth="2" strokeDasharray="5 5" strokeLinecap="round" className="stroke-muted-foreground" />
                {[
                    { x: 150, y: 70, tone: 'fill-primary' },
                    { x: 330, y: 92, tone: 'fill-primary/60' },
                    { x: 245, y: 160, tone: 'fill-primary/60' },
                ].map(({ x, y, tone }) => (
                    <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
                        <path d="M0 40C-4 28-20 18-20 0A20 20 0 0 1 20 0C20 18 4 28 0 40Z" className={tone} />
                        <circle cx="0" cy="0" r="6" className="fill-card" />
                    </g>
                ))}
            </svg>
        </div>
    );
}

/** Home page chapter "Du suchst einen Verein?": the opt-in club search for people who want to join a club that already uses MyVerein. */
export default function ClubFinderSection() {
    const { t } = useLanguage();
    return (
        <Band tone="soft" id="verein-finden" labelledBy="mk-finder-title" className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <div>
                <SectionHead id="mk-finder-title" title={t('mk.finder.title')} intro={t('mk.finder.intro')} />
                <div className="mt-6">
                    <ClubFinder variant="inline" />
                </div>
                <p className="mt-3 text-sm text-muted-foreground">{t('finder.home.hint')}</p>
                <p className="mt-1">
                    <Link href="/vereinssuche" className={MK_LINK}>
                        {t('cs.home.all')}
                        <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.7} />
                    </Link>
                </p>
            </div>
            <MapSketch />
        </Band>
    );
}
