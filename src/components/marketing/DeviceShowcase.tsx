'use client';

import Image from 'next/image';
import { useState } from 'react';

import { useLanguage } from '@/contexts/LanguageContext';

import { MK_WRAP } from './Sketch';

const HOME_SCREENS = ['calendar', 'messages', 'members', 'voting'] as const;
const ALL_SCREENS = ['today', 'calendar', 'messages', 'members', 'card', 'voting', 'places', 'equipment'] as const;
type Screen = (typeof ALL_SCREENS)[number];

/** Desktop (browser) and phone (app) view of the same screen in device frames, with a tab per screen. Sample data. */
export function DeviceDuo({ screen }: { screen: Screen }) {
    const { t, language } = useLanguage();
    const lang = language === 'de' ? 'de' : 'en';

    return (
        <div className="relative mx-auto w-full max-w-[56rem] pb-[2%] pr-[4%]">
            {/* Monitor */}
            <div className="w-[82%]">
                <div className="rounded-[1.1rem] bg-[#1d2432] p-[1.6%] shadow-hero sm:rounded-[1.5rem]">
                    <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-muted sm:rounded-lg">
                        <Image src={`/marketing/devices/dev-${screen}-web.webp`} alt={t(`why.devices.${screen}.web`)} fill sizes="(min-width: 900px) 46rem, 80vw" unoptimized className="object-cover object-top" priority={screen === 'calendar' || screen === 'today'} />
                    </div>
                </div>
                <div aria-hidden="true" className="mx-auto h-[0.9rem] w-[14%] bg-[#1d2432] sm:h-6" />
                <div aria-hidden="true" className="mx-auto h-[0.35rem] w-[26%] rounded-full bg-[#1d2432] sm:h-2" />
            </div>
            {/* Phone */}
            <div className="absolute bottom-0 right-0 w-[24%] rounded-[1.1rem] bg-[#1d2432] p-[0.28rem] shadow-hero sm:rounded-[2rem] sm:p-[0.4rem]">
                <div className="relative overflow-hidden rounded-[0.85rem] bg-muted sm:rounded-[1.6rem]">
                    <span aria-hidden="true" className="absolute left-1/2 top-[1.5%] z-10 h-[1.8%] w-[34%] -translate-x-1/2 rounded-full bg-[#1d2432]" />
                    <Image src={`/marketing/devices/dev-${screen}-app-${lang}.webp`} alt={t(`why.devices.${screen}.app`)} width={640} height={1420} sizes="14rem" unoptimized className="h-auto w-full" />
                </div>
            </div>
        </div>
    );
}

/** `all` shows every screen (the "Warum MyVerein" page); the homepage keeps the four most telling ones. */
export default function DeviceShowcase({ all = false }: { all?: boolean }) {
    const SCREENS: readonly Screen[] = all ? ALL_SCREENS : HOME_SCREENS;
    const { t } = useLanguage();
    const [screen, setScreen] = useState<Screen>('calendar');

    return (
        <section id="ansichten" aria-labelledby="mk-devices-title" className={`${MK_WRAP} pb-16 sm:pb-24`}>
            <h2 id="mk-devices-title" className="sr-only">
                {t('why.devices.title')}
            </h2>
            <div role="tablist" aria-label={t('why.devices.title')} className="mb-8 flex flex-wrap justify-center gap-2">
                {SCREENS.map((s) => (
                    <button
                        key={s}
                        type="button"
                        role="tab"
                        id={`mk-devices-tab-${s}`}
                        aria-selected={screen === s}
                        aria-controls="mk-devices-panel"
                        onClick={() => setScreen(s)}
                        className={`min-h-11 rounded-full px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-text ${screen === s ? 'bg-primary text-primary-foreground' : 'border border-control bg-card text-foreground hover:bg-muted'}`}
                    >
                        {t(`why.devices.${s}.tab`)}
                    </button>
                ))}
            </div>
            <div id="mk-devices-panel" role="tabpanel" aria-labelledby={`mk-devices-tab-${screen}`}>
                <DeviceDuo screen={screen} />
            </div>
        </section>
    );
}
