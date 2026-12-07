'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

import ClubFinder from '@/components/publicClub/ClubFinder';
import FoundClubCard from '@/components/verein/FoundClubCard';
import JoinClubCard from '@/components/verein/JoinClubCard';
import { useLanguage } from '@/contexts/LanguageContext';
import { CLUB_INTENT_EVENT, consumeClubIntent } from '@/lib/joinIntent';

/**
 * "Einem weiteren Verein beitreten oder einen neuen gründen" on the club page of a person who already is in a club (the join card of
 * the no-club state does not show then). Closed by default; opened by a "Beitreten" click on the public club page or the club finder
 * (`joinIntent`), or by the club switcher's entries, which also ask for the founding wizard (`create`).
 */
export default function MoreClubsSection({ onRefreshClubs }: { onRefreshClubs: () => void }) {
    const { t } = useLanguage();
    // Lazy: the section only mounts after the club list was loaded in the browser, so reading storage here is safe.
    const [initial] = useState(() => consumeClubIntent());
    const [open, setOpen] = useState(initial.join || initial.create);
    const [createSignal, setCreateSignal] = useState(initial.create ? 1 : 0);
    const section = useRef<HTMLElement>(null);
    // The club switcher can ask while this page is already open; either way the area scrolls into view.
    useEffect(() => {
        const reveal = () => section.current?.scrollIntoView?.({ block: 'start' });
        if (initial.join || initial.create) reveal();
        const onIntent = () => {
            const intent = consumeClubIntent();
            if (!intent.join && !intent.create) return;
            setOpen(true);
            if (intent.create) setCreateSignal((n) => n + 1);
            // After the open state has rendered.
            window.setTimeout(reveal, 0);
        };
        window.addEventListener(CLUB_INTENT_EVENT, onIntent);
        return () => window.removeEventListener(CLUB_INTENT_EVENT, onIntent);
    }, [initial]);
    const [picked, setPicked] = useState<string | undefined>(undefined);
    return (
        <section ref={section} className="mt-8 scroll-mt-32 rounded-xl border border-hairline">
            <h2 className="text-base font-semibold text-foreground">
                <button type="button" aria-expanded={open} aria-controls="more-clubs-body" onClick={() => setOpen((v) => !v)} className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-4 text-left">
                    {t('verein.more.title')}
                    <ChevronDown aria-hidden className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
            </h2>
            {open && (
                <div id="more-clubs-body" className="space-y-4 px-4 pb-4">
                    <p className="text-sm text-muted-foreground">{t('verein.more.body')}</p>
                    <ClubFinder onPick={setPicked} heading="h3" />
                    {picked && (
                        <p role="status" className="rounded-lg border border-control bg-muted/50 px-3 py-2 text-sm text-foreground">
                            {t('finder.picked', { slug: picked })}
                        </p>
                    )}
                    <JoinClubCard onRefresh={onRefreshClubs} className="mt-0" suggestedSlug={picked} />
                    <FoundClubCard onRefreshClubs={onRefreshClubs} startSignal={createSignal} />
                </div>
            )}
        </section>
    );
}
