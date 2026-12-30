'use client';

import { Trash2 } from 'lucide-react';

import { useActiveClub } from '@/components/shell/ActiveClubProvider';
import { useLanguage } from '@/contexts/LanguageContext';
import { formatDate } from '@/lib/clubMembers';
import { PENDING_DOCS, docsUrl } from '@/lib/docs';

/**
 * Permanent notice for every role while the active club is in the grace period before its deletion (Wave 18, from
 * `GET /my-clubs` `deletionScheduledFor`, so it shows before any write answers `403 CLUB_DELETION_PENDING`). Reading stays possible.
 */
export default function ClubDeletionBanner() {
    const { t, language } = useLanguage();
    const { activeClub } = useActiveClub();
    const scheduled = activeClub?.deletionScheduledFor;
    if (!scheduled) return null;
    return (
        <div role="status" className="mx-auto mt-4 flex max-w-6xl items-start gap-3 rounded-xl border border-destructive/40 bg-destructive-soft px-4 py-3 text-sm sm:mx-6 lg:mx-8">
            <Trash2 className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden="true" />
            <div className="min-w-0">
                <p className="font-semibold text-foreground">{t('clubDeletion.banner.title', { date: formatDate(scheduled, language) })}</p>
                <p className="mt-1 text-foreground">{t('clubDeletion.banner.body')}</p>
                <a href={docsUrl(PENDING_DOCS.deleteClub)} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block font-semibold text-primary-text underline">
                    {t('clubDeletion.banner.help')}
                </a>
            </div>
        </div>
    );
}
