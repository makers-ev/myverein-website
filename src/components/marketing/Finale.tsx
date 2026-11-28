'use client';

import Link from 'next/link';
import { Search } from 'lucide-react';

import { useLanguage } from '@/contexts/LanguageContext';

import { MK_BTN_ON_PRIMARY, MK_BTN_OUTLINE_ON_PRIMARY, MK_WRAP } from './Sketch';

/** Last chapter: one dark card with the two ways in (found a club, find a club). */
export default function Finale() {
    const { t } = useLanguage();

    return (
        <section id="finale" aria-labelledby="mk-finale-title" className="pb-16 sm:pb-24">
            <div className={MK_WRAP}>
                <div className="rounded-[2rem] bg-primary px-6 py-16 text-center text-primary-foreground shadow-hero sm:px-12 sm:py-20">
                    <h2 id="mk-finale-title" className="text-[2.5rem] font-extrabold leading-[1.08] tracking-[-0.03em] sm:text-[3.5rem]">
                        {t('mk.finale.title.pre')}
                        <span className="block">{t('mk.finale.title.mark')}</span>
                    </h2>
                    <p className="mx-auto mb-8 mt-5 max-w-[35rem] text-lg sm:text-[1.1875rem]">{t('mk.finale.body')}</p>
                    <div className="flex flex-wrap justify-center gap-3">
                        <Link href="/contact#beta" className={MK_BTN_ON_PRIMARY}>
                            {t('mk.finale.cta')}
                        </Link>
                        <a href="#verein-finden" className={MK_BTN_OUTLINE_ON_PRIMARY}>
                            <Search className="size-[1.125rem]" strokeWidth={1.7} aria-hidden="true" />
                            {t('mk.hero.cta-find')}
                        </a>
                    </div>
                    <p className="mx-auto mt-6 max-w-[35rem] text-sm">{t('mk.finale.honest')}</p>
                </div>
            </div>
        </section>
    );
}
