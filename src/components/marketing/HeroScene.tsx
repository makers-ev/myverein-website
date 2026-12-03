'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';

import { useLanguage } from '@/contexts/LanguageContext';

import { heroCardLineCount, heroToolIds, heroWordCount, type ToolId } from './marketingData';
import Network from './Network';
import { CheckMark, Draw, MK_BTN_PRIMARY, MK_BTN_SECONDARY, MK_WRAP } from './Sketch';
import { useInView } from './useInView';

const WORD_KEYS = Array.from({ length: heroWordCount }, (_, i) => `mk.hero.word.${i}`);
const ICONS: Record<ToolId, ReactNode> = {
    excel: (
        <>
            <rect x="4" y="5" width="24" height="22" rx="2" />
            <path d="M4 12h24M4 19h24M12 5v22M20 5v22" />
        </>
    ),
    whatsapp: (
        <>
            <path d="M6 7h20a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H15l-6 5v-5H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" />
            <path d="M10 14h.01M16 14h.01M22 14h.01" strokeWidth="3" />
        </>
    ),
    doodle: (
        <>
            <rect x="4" y="6" width="24" height="21" rx="2" />
            <path d="M4 12h24M10 3v6M22 3v6M9 20l2.5 2.5L15 17M19 20h6" />
        </>
    ),
    zettel: (
        <>
            <path d="M6 5h20v16l-6 6H6z" />
            <path d="M20 27v-6h6M10 11h12M10 16h8" />
        </>
    ),
    anwesenheit: (
        <>
            <rect x="7" y="6" width="18" height="22" rx="2" />
            <rect x="12" y="3" width="8" height="5" rx="1" />
            <path d="M11 14l1.5 1.5L15 12M18 14h4M11 21l1.5 1.5L15 19M18 21h4" />
        </>
    ),
};

/** Small hand-drawn glyph for one of the five classic club places. Decorative; the label is always next to it. */
function ToolIcon({ tool }: { tool: ToolId }) {
    return (
        <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-8 shrink-0 stroke-current">
            {ICONS[tool]}
        </svg>
    );
}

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

                <div>
                    <div
                        ref={ref}
                        role="group"
                        aria-label={t('mk.hero.stage.alt')}
                        className={`relative h-[32rem] overflow-hidden rounded-[2rem] bg-muted sm:h-[34rem] lg:h-[37.5rem] ${messy ? 'mk-b1-messy' : ''}`}
                    >
                        <Network className="absolute inset-0 size-full opacity-40" />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="mk-b1-card w-[15.5rem] rounded-3xl border-t-[6px] border-accent bg-primary p-5 text-primary-foreground shadow-hero sm:w-80 sm:p-6">
                                <p className="text-[1.5rem] font-extrabold tracking-[-0.03em] sm:text-[1.75rem]">{t('mk.hero.card.title')}</p>
                                <ul className="mt-3 space-y-2.5 text-[0.9375rem] sm:mt-4 sm:space-y-3 sm:text-base">
                                    {CARD_LINES.map((key) => (
                                        <li key={key} className="flex gap-2.5">
                                            <CheckMark className="mt-0.5 size-[1.125rem]" />
                                            {t(key)}
                                        </li>
                                    ))}
                                </ul>
                                <p className="mt-4 text-[0.8125rem]">{t('mk.hero.card.note')}</p>
                            </div>
                        </div>
                        {heroToolIds.map((tool, i) => (
                            <div key={tool} aria-hidden="true" className={`mk-b1-obj mk-b1-o${i + 1} mk-d${i + 1}`}>
                                <div className="flex w-[5.5rem] flex-col items-center gap-1.5 rounded-xl bg-card px-2 py-3 text-foreground shadow-md sm:w-28">
                                    <ToolIcon tool={tool} />
                                    <span className="text-center text-xs font-medium leading-tight">{t(`mk.hero.obj.${tool}`)}</span>
                                </div>
                            </div>
                        ))}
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
