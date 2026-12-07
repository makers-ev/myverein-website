'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Building2 } from 'lucide-react';

import { apiFetch } from '@/lib/api-client';
import { useLanguage } from '@/contexts/LanguageContext';
import { useActiveClub } from '@/components/shell/ActiveClubProvider';
import ClubRegistrationWizard from '@/components/verein/ClubRegistrationWizard';
import RegistrationStatusCard from '@/components/verein/RegistrationStatusCard';
import type { ClubRegistration, RegistrationNotice } from '@/components/verein/clubRegistration';
import LoadingText from '@/components/LoadingText';

/**
 * "Neuen Verein gründen" for a person who already belongs to a club (Wave 17, decision D1: allowed, the platform review and the rate
 * limits are the brake). Same pieces as the no-club state: the newest registration of the account decides what is shown (resume a
 * draft, or the status view), the wizard opens in place. `startSignal` (counts up) asks to open the wizard, e.g. from the club
 * switcher; an open application is shown instead of a second wizard. `onRefreshClubs` re-reads `/my-clubs` after an approval.
 */
export default function FoundClubCard({ onRefreshClubs, startSignal = 0 }: { onRefreshClubs: () => void; startSignal?: number }) {
    const { t } = useLanguage();
    const { clubs, switchClub, reload } = useActiveClub();
    const [registrations, setRegistrations] = useState<ClubRegistration[] | null>(null);
    const [loadError, setLoadError] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [notice, setNotice] = useState<RegistrationNotice | null>(null);
    // `null` = overview; otherwise the wizard is open, with the registration to continue (or none).
    const [wizard, setWizard] = useState<{ initial: ClubRegistration | null } | null>(null);
    const handledSignal = useRef(0);

    const loadMine = useCallback(async (): Promise<ClubRegistration[] | null> => {
        try {
            const { data } = await apiFetch<{ data: ClubRegistration[] }>('/club-registrations/mine');
            setRegistrations(data);
            setLoadError(false);
            return data;
        } catch {
            setLoadError(true);
            // Keep an empty list so the founding card still renders next to the error.
            setRegistrations((prev) => prev ?? []);
            return null;
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void loadMine();
    }, [loadMine]);

    // An approved application whose club the account already belongs to is history: the founding card shows again.
    const newest = registrations?.[0] ?? null;
    const latestEffective = newest && newest.status === 'approved' && newest.clubId && clubs?.some((c) => c.clubId === newest.clubId) ? null : newest;

    // A start request opens the wizard once the registrations are known (not while an application is under review).
    useEffect(() => {
        if (startSignal <= handledSignal.current || registrations === null) return;
        handledSignal.current = startSignal;
        const latest = latestEffective;
        if (latest?.status === 'pending' || latest?.status === 'needs_info') return;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setWizard({ initial: latest?.status === 'draft' ? latest : null });
    }, [startSignal, registrations, latestEffective]);

    async function handleRefresh() {
        setRefreshing(true);
        try {
            await loadMine();
        } finally {
            setRefreshing(false);
        }
    }

    async function handleWizardDone(wizardNotice?: RegistrationNotice) {
        setNotice(wizardNotice ?? null);
        await loadMine();
        setWizard(null);
    }

    function openWizard(initial: ClubRegistration | null) {
        setNotice(null);
        setWizard({ initial });
    }

    if (registrations === null) return <LoadingText />;

    if (wizard) {
        return (
            <ClubRegistrationWizard
                initial={wizard.initial}
                onCancel={() => {
                    setWizard(null);
                    void loadMine();
                }}
                onDone={handleWizardDone}
            />
        );
    }

    const latest = latestEffective;
    const draft = latest?.status === 'draft' ? latest : null;
    const statusView = latest && latest.status !== 'draft' ? latest : null;

    return (
        <div className="space-y-3">
            {loadError && (
                <div className="flex flex-wrap items-center gap-3 rounded-lg border border-destructive/40 px-3 py-2" role="alert">
                    <p className="text-sm text-destructive">{t('verein.create.loadError')}</p>
                    <button type="button" onClick={() => void handleRefresh()} disabled={refreshing} className="min-h-11 text-sm font-medium text-primary-text hover:underline disabled:opacity-50">
                        {t('verein.create.retry')}
                    </button>
                </div>
            )}
            {notice && (
                <p className="rounded-lg border border-control bg-muted/50 px-3 py-2 text-sm text-foreground" role="status">
                    {t(`verein.create.notice.${notice}`)}
                </p>
            )}
            {statusView ? (
                <RegistrationStatusCard
                    registration={statusView}
                    refreshing={refreshing}
                    className="mt-0"
                    onEdit={() => openWizard(statusView)}
                    onNew={() => openWizard(null)}
                    onRefresh={() => void handleRefresh()}
                    onOpenClub={() => {
                        // Make the new club the active one; the list is re-read so it is known when the choice is applied.
                        if (statusView.clubId) switchClub(statusView.clubId);
                        setNotice('recheck');
                        reload();
                        onRefreshClubs();
                    }}
                />
            ) : (
                <div className="rounded-xl shadow-card bg-card p-5">
                    <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15">
                            <Building2 aria-hidden="true" className="h-5 w-5 text-primary-text" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-foreground">{t('verein.more.create.title')}</h3>
                            <p className="mt-1 text-sm text-muted-foreground">{draft ? t('verein.create.card.resume.body', { name: draft.clubName }) : t('verein.create.card.body')}</p>
                        </div>
                    </div>
                    <button type="button" onClick={() => openWizard(draft)} className="mt-4 min-h-11 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-[filter,transform] hover:brightness-110 active:scale-[0.98]">
                        {t(draft ? 'verein.create.card.resume' : 'verein.create.card.start')}
                    </button>
                </div>
            )}
        </div>
    );
}
