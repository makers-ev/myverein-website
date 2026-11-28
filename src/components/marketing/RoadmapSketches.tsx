'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import { useLanguage } from '@/contexts/LanguageContext';

import { roadmapGroups, soonItems } from './marketingData';
import { Band, Marker, MK_LINK, SectionHead, StatusSketch } from './Sketch';

/** Chapter "Das lassen wir bewusst aus": billing stays out on purpose, everything planned lives on the roadmap (no dates). */
export default function RoadmapSketches() {
    const { t } = useLanguage();
    // Everything shipped today, so no group is planned; a planned item shows up here as a dashed sketch until it ships.
    const groups = roadmapGroups.map((group) => [group, soonItems.filter((item) => item.group === group)] as const).filter(([, items]) => items.length > 0);

    return (
        <Band id="roadmap-teaser" labelledBy="mk-road-title" className="pb-0 sm:pb-0">
            <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14">
                <div>
                    <SectionHead
                        id="mk-road-title"
                        title={
                            <>
                                {t('mk.road.title.pre')} <Marker>{t('mk.road.title.mark')}</Marker>
                            </>
                        }
                        intro={t('mk.road.intro')}
                    />
                    <p className="mt-5">
                        <Link href="/roadmap" className={MK_LINK}>
                            {t('mk.road.link')}
                            <ArrowRight className="size-4" strokeWidth={1.7} aria-hidden="true" />
                        </Link>
                    </p>
                </div>
                <div className="rotate-[1.2deg] rounded-3xl bg-card p-6 shadow-card sm:p-7">
                    <h3 className="text-2xl font-extrabold tracking-[-0.02em] text-card-foreground line-through decoration-accent decoration-[3px]">{t('mk.road.billing.title')}</h3>
                    <p className="mt-2.5 text-[0.9375rem] text-muted-foreground">{t('mk.road.billing.body')}</p>
                </div>
            </div>

            {groups.length > 0 && (
                <div className="mt-12 space-y-8">
                    {groups.map(([group, items]) => (
                        <div key={group}>
                            <h3 className="mb-4 text-sm font-medium text-muted-foreground">{t(`mk.road.group.${group}`)}</h3>
                            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {items.map((item) => (
                                    <StatusSketch key={item.id} as="li" status={item.status} className="h-full">
                                        <h4 className="font-semibold">{t(`${item.i18nKey}.title`)}</h4>
                                        <p className="mt-1.5 text-sm leading-relaxed">{t(`${item.i18nKey}.body`)}</p>
                                    </StatusSketch>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            )}
        </Band>
    );
}
