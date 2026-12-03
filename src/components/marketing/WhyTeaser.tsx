'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import { useLanguage } from '@/contexts/LanguageContext';

import { Band, MK_LINK, SectionHead } from './Sketch';

/** Homepage pointer to /warum-myverein (comparison, data protection and hosting, one login for several clubs). */
export default function WhyTeaser() {
    const { t } = useLanguage();

    return (
        <Band tone="soft" id="warum" labelledBy="mk-why-title">
            <SectionHead id="mk-why-title" title={t('why.teaser.title')} intro={t('why.teaser.body')} />
            <Link href="/warum-myverein" className={`${MK_LINK} mt-6`}>
                {t('why.teaser.cta')}
                <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
        </Band>
    );
}
