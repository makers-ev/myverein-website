'use client';

import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { useLanguage } from '@/contexts/LanguageContext';

import { Band, SectionHead } from './Sketch';

/** Clubs that run on MyVerein. Logos live in `public/associations/` (own origin, the CSP blocks third-party images). */
const ASSOCIATIONS = [{ id: 'makers', name: 'Makers e.V.', url: 'https://the-makers.space', logo: '/associations/makers-ev.png' }];

function AssociationList({ copy = false }: { copy?: boolean }) {
    const { t } = useLanguage();

    return (
        // The copy only exists to make the loop seamless: hidden from assistive technology and not focusable.
        <ul className="flex shrink-0 gap-4 pr-4" aria-hidden={copy || undefined} inert={copy}>
            {ASSOCIATIONS.map(({ id, name, url, logo }) => (
                <li key={id}>
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={t('mk.assoc.link', { name })}
                        className="flex min-h-20 items-center gap-4 whitespace-nowrap rounded-2xl border border-border bg-card px-6 py-4 font-bold text-foreground shadow-xs transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-text"
                    >
                        <Image src={logo} alt="" width={48} height={48} unoptimized className="size-12 shrink-0 object-contain" />
                        {name}
                        <ArrowUpRight className="size-4 text-primary-text" strokeWidth={1.7} aria-hidden="true" />
                    </a>
                </li>
            ))}
        </ul>
    );
}

/** Chapter "clubs on MyVerein": a static row as long as all logos fit, a running slider only once they overflow. */
export default function SupportedAssociations() {
    const { t } = useLanguage();
    const viewportRef = useRef<HTMLDivElement>(null);
    const [overflows, setOverflows] = useState(false);

    useEffect(() => {
        const viewport = viewportRef.current;
        const list = viewport?.querySelector('ul');
        if (!viewport || !list) return;
        const observer = new ResizeObserver(() => setOverflows(list.scrollWidth > viewport.clientWidth));
        observer.observe(viewport);
        observer.observe(list);
        return () => observer.disconnect();
    }, []);

    return (
        <Band id="vereine" labelledBy="mk-assoc-title">
            <SectionHead id="mk-assoc-title" className="mx-auto text-center [&>p]:mx-auto" title={t('mk.assoc.title')} intro={t('mk.assoc.intro')} />
            <div ref={viewportRef} className={`mt-10 ${overflows ? 'mk-slider overflow-hidden' : ''}`}>
                <div className={`flex w-max ${overflows ? 'mk-slider-track' : 'mx-auto translate-x-2'}`}>
                    <AssociationList />
                    {overflows && <AssociationList copy />}
                </div>
            </div>
        </Band>
    );
}
