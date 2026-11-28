'use client';

import { ArrowUpRight } from 'lucide-react';

import { useLanguage } from '@/contexts/LanguageContext';
import { docsUrl } from '@/lib/docs';

import { Band, Marker, SectionHead } from './Sketch';

const LINKS: { id: 'setup' | 'handbook' | 'guides'; path: string }[] = [
    { id: 'setup', path: 'verein-aufsetzen' },
    { id: 'handbook', path: 'handbuch' },
    { id: 'guides', path: 'anleitungen' },
];

/** Chapter "Hilfe & Anleitungen": pointers to the documentation portal (German pages; links open in a new tab). */
export default function HelpSection() {
    const { t } = useLanguage();

    return (
        <Band tone="card" id="hilfe" labelledBy="mk-help-title" className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
            <div>
                <SectionHead
                    id="mk-help-title"
                    title={
                        <>
                            {t('mk.help.title.pre')} <Marker>{t('mk.help.title.mark')}</Marker>
                        </>
                    }
                    intro={t('mk.help.intro')}
                />
                <p className="mt-3.5 text-sm text-muted-foreground">{t('mk.help.note')}</p>
            </div>

            <ul className="border-b border-border">
                {LINKS.map(({ id, path }) => (
                    <li key={id} className="border-t border-border">
                        <a
                            href={docsUrl(path)}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={t(`mk.help.${id}.label`)}
                            className="group grid gap-2 py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-text sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-6 sm:py-[1.375rem]"
                        >
                            <span>
                                <span className="block text-[1.375rem] font-bold tracking-[-0.02em] text-foreground">{t(`mk.help.${id}.title`)}</span>
                                <span className="mt-1 block max-w-[32.5rem] text-[0.9375rem] text-muted-foreground">{t(`mk.help.${id}.body`)}</span>
                            </span>
                            <span className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap font-semibold text-primary-text underline-offset-4 group-hover:underline">
                                {t(`mk.help.${id}.cta`)}
                                <ArrowUpRight className="size-4" strokeWidth={1.7} aria-hidden="true" />
                            </span>
                        </a>
                    </li>
                ))}
            </ul>
        </Band>
    );
}
