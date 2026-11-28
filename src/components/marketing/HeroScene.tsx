'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';

import { useLanguage } from '@/contexts/LanguageContext';

import { heroCardLineCount, heroToolIds, heroWordCount } from './marketingData';
import { CheckMark, Draw, MK_BTN_PRIMARY, MK_BTN_SECONDARY, MK_WRAP } from './Sketch';
import { useInView } from './useInView';

const WORD_KEYS = Array.from({ length: heroWordCount }, (_, i) => `mk.hero.word.${i}`);
const CARD_LINES = Array.from({ length: heroCardLineCount }, (_, i) => `mk.hero.card.l${i + 1}`);

/**
 * Chapter 0. The server renders the tidy end state (the five places already live in one MyVerein card). After mount the
 * places lie scattered above the card, and the "Aufräumen" toggle sorts them back into it. With reduced motion the
 * states just swap.
 */
export default function HeroScene() {
    const { t } = useLanguage();
    const { ref, ready } = useInView<HTMLDivElement>();
    const [tidy, setTidy] = useState(false);
    const [touched, setTouched] = useState(false);
    const messy = ready && !tidy;
    const caption = t(messy ? 'mk.hero.caption.messy' : 'mk.hero.caption.tidy');

    return (
        <section aria-labelledby="mk-hero-title">
            <div className={`${MK_WRAP} grid items-center gap-12 pb-16 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-12 lg:pb-24 lg:pt-16`}>
                <div className="flex flex-col items-start gap-6">
                    <h1 id="mk-hero-title" className="text-[3.25rem] font-extrabold leading-none tracking-[-0.035em] text-foreground sm:text-[4.5rem] lg:text-[4.25rem] xl:text-[5rem]">
                        {t('mk.hero.title-1')}
                        <span className="block">{t('mk.hero.title-2')}</span>
                        <Draw
                            paths="M4 11c40-8 90-9 140-5s100 5 150-1"
                            viewBox="0 0 300 18"
                            className="mt-1 block h-4 w-60 max-w-full sm:w-72"
                            pathClassName="stroke-accent stroke-[5]"
                            delay={2}
                        />
                    </h1>
                    <p className="max-w-[30rem] text-lg leading-relaxed text-muted-foreground sm:text-[1.1875rem]">{t('mk.hero.subtitle')}</p>
                    <div className="flex flex-wrap gap-3">
                        <Link href="/contact#beta" className={MK_BTN_PRIMARY}>
                            {t('mk.hero.cta')}
                            <ArrowRight className="size-[1.125rem]" strokeWidth={1.7} aria-hidden="true" />
                        </Link>
                        <a href="#verein-finden" className={MK_BTN_SECONDARY}>
                            <Search className="size-[1.125rem]" strokeWidth={1.7} aria-hidden="true" />
                            {t('mk.hero.cta-find')}
                        </a>
                    </div>
                    <p className="max-w-[28rem] text-sm leading-relaxed text-muted-foreground">{t('mk.hero.words.sr', { words: WORD_KEYS.map((key) => t(key)).join(', ') })}</p>
                </div>

                <div
                    ref={ref}
                    role="group"
                    aria-label={t('mk.hero.stage.alt')}
                    className={`flex min-h-[32rem] flex-col justify-center rounded-[2rem] bg-muted p-4 sm:min-h-[37.5rem] sm:p-6 ${messy ? 'is-messy' : ''}`}
                >
                    <div className="mk-zone">
                        <div>
                            <ul className="flex flex-wrap justify-center gap-x-3 gap-y-4 px-1 pb-2 pt-4 sm:justify-start sm:gap-x-4">
                                {heroToolIds.map((tool, i) => (
                                    <li
                                        key={tool}
                                        className={`mk-chip mk-chip-${i + 1} mk-d${i + 1} flex items-center gap-2 rounded-xl border-[1.5px] border-dashed border-control bg-card px-3 py-2 text-[0.8125rem] font-semibold text-card-foreground shadow-xs sm:px-3.5 sm:text-sm`}
                                    >
                                        <CheckMark className="size-4 text-success" />
                                        {t(`mk.hero.obj.${tool}`)}
                                    </li>
                                ))}
                            </ul>
                            <svg viewBox="0 0 520 70" preserveAspectRatio="none" aria-hidden="true" focusable="false" fill="none" className="mk-arrows block h-14 w-full sm:h-[4.25rem]">
                                <g strokeWidth="2" strokeLinecap="round" className="stroke-control">
                                    <path d="M60 4C60 40 200 36 260 62" vectorEffect="non-scaling-stroke" />
                                    <path d="M180 4C180 36 230 40 260 62" vectorEffect="non-scaling-stroke" />
                                    <path d="M330 4C330 36 290 44 262 62" vectorEffect="non-scaling-stroke" />
                                    <path d="M130 4C130 40 220 40 258 62" vectorEffect="non-scaling-stroke" />
                                    <path d="M250 4C250 30 256 44 260 62" vectorEffect="non-scaling-stroke" />
                                </g>
                                <path d="M250 54l10 12 10-12" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="stroke-primary-text" />
                            </svg>
                        </div>
                    </div>

                    <div className="rounded-3xl border-t-[6px] border-accent bg-primary p-5 text-primary-foreground shadow-hero sm:p-6">
                        <p className="text-[1.75rem] font-extrabold tracking-[-0.03em]">{t('mk.hero.card.title')}</p>
                        <ul className="mt-4 space-y-3 text-base">
                            {CARD_LINES.map((key) => (
                                <li key={key} className="flex items-center gap-2.5">
                                    <CheckMark className="size-[1.125rem]" />
                                    {t(key)}
                                </li>
                            ))}
                        </ul>
                        <p className="mt-4 text-[0.8125rem]">{t('mk.hero.card.note')}</p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <span className="mk-hand inline-block -rotate-2 text-xl text-foreground">{caption}</span>
                        <button
                            type="button"
                            aria-pressed={tidy}
                            onClick={() => {
                                setTouched(true);
                                setTidy((v) => !v);
                            }}
                            className={`inline-flex min-h-11 items-center rounded-lg border px-4 text-sm font-semibold transition-colors active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-text ${
                                tidy ? 'border-primary bg-primary text-primary-foreground' : 'border-control bg-card text-foreground hover:bg-muted'
                            }`}
                        >
                            {t('mk.hero.tidy')}
                        </button>
                        <p role="status" className="sr-only">
                            {touched ? caption : ''}
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
