'use client';

import HelpLink from '@/components/HelpLink';
import type { DocsTopic } from '@/lib/docs';
import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import { apiFetch } from '@/lib/api-client';
import { chooseClub } from '@/lib/activeClub';
import { useThrottledCallback } from '@/lib/useThrottledCallback';
import { memberErrorKey } from '@/lib/clubMembers';
import { type ClubTab, canSeeCredentialOverview, formsGate, isGuardianOnly, visibleTabs } from '@/lib/clubPermissions';
import { documentsGate } from '@/lib/documentAccess';
import { useLanguage } from '@/contexts/LanguageContext';
import ApplicationsPanel from '@/components/verein/ApplicationsPanel';
import NoClubSection from '@/components/verein/NoClubSection';
import MoreClubsSection from '@/components/verein/MoreClubsSection';
import CategoriesPanel from '@/components/verein/CategoriesPanel';
import AssemblyRulesPanel from '@/components/assembly/AssemblyRulesPanel';
import { ExpiringRolesCard, TermBadge } from '@/components/assembly/TermsOfOffice';
import BrandingPanel from '@/components/documents/BrandingPanel';
import StoragePanel from '@/components/documents/StoragePanel';
import ClubLinksCard from '@/components/verein/ClubLinksCard';
import ClubInfoDialog from '@/components/documents/ClubInfoDialog';
import ClubDeletionPanel from '@/components/verein/ClubDeletionPanel';
import ClubSettingsPanel from '@/components/verein/ClubSettingsPanel';
import PublicProfilePanel from '@/components/verein/PublicProfilePanel';
import { PUBLIC_PROFILE_PERMISSION } from '@/lib/publicClub';
import ClubRemindersPanel from '@/components/verein/ClubRemindersPanel';
import ClubMailTemplatePanel from '@/components/verein/ClubMailTemplatePanel';
import CredentialsPanel from '@/components/verein/CredentialsPanel';
import ClubStatsPanel from '@/components/verein/ClubStatsPanel';
import ClubSetupTab from '@/components/verein/ClubSetupTab';
import CustomFieldsPanel from '@/components/verein/CustomFieldsPanel';
import FormsPanel from '@/components/verein/FormsPanel';
import ExitQueuePanel from '@/components/verein/ExitQueuePanel';
import AbsencesBoardPanel from '@/components/verein/AbsencesBoardPanel';
import PrivacyPanel, { type PrivacyView } from '@/components/privacy/PrivacyPanel';
import DpaBanner from '@/components/privacy/DpaBanner';
import { useDpaCurrent } from '@/components/privacy/useDpaCurrent';
import OwnAbsencesPanel from '@/components/absences/OwnAbsencesPanel';
import MyDocumentsPanel from '@/components/documents/MyDocumentsPanel';
import MyPrivacyPanel from '@/components/privacy/MyPrivacyPanel';
import MemberList from '@/components/verein/MemberList';
import MemberAvatar from '@/components/verein/MemberAvatar';
import RoleBadge from '@/components/verein/RoleBadge';
import LeadsPanel from '@/components/leads/LeadsPanel';
import ExternalAccessPanel from '@/components/verein/ExternalAccessPanel';
import { canConvertLeads } from '@/lib/leads';
import SponsorsPanel from '@/components/sponsors/SponsorsPanel';
import ProfilTab, { type OwnMembership } from '@/components/verein/ProfilTab';
import LoadingText from '@/components/LoadingText';
import { useConfirm } from '@/components/useConfirm';
import LoadError from '@/components/LoadError';
import { canExportArchive, isClubOwner } from '@/lib/clubDeletion';

interface MyClub {
    clubId: string;
    memberId: string;
    clubName: string | null;
    orgRole: string;
}

interface BoardMember {
    memberId: string;
    name: string | null;
    roleType: string;
    termEndsAt: string | null;
    /** Signed short-lived URL; only for own row / members:write / read_sensitive, else `null`. */
    photoUrl?: string | null;
}

interface Department {
    id: string;
    clubId: string;
    name: string;
    leadMemberId: string | null;
}

/** Metadata only (Wave 13): the text is fetched per slug by `ClubInfoDialog`. */
interface ClubInfoPage {
    id: string;
    clubId: string;
    slug: string;
    title: string;
    externalUrl: string | null;
    hasContent: boolean;
    hasAttachment: boolean;
    validFrom: string | null;
    currentVersion: number;
    updatedAt: string;
}

interface ClubInfo {
    board: BoardMember[];
    departments: Department[];
    pages: ClubInfoPage[];
}

type Tab = ClubTab;

/** Guide of the page header per tab (panels with several parts carry their own links); everything else is the member chapter. */
const TAB_HELP: Partial<Record<Tab, DocsTopic>> = { abteilungen: 'departments', austritte: 'exit', einrichtung: 'setup', datenschutz: 'privacy', formulare: 'forms', zusatzfelder: 'customFields' };

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="rounded-xl shadow-card bg-card p-4">
            <h2 className="mb-3 text-base font-medium text-foreground">{title}</h2>
            {children}
        </div>
    );
}

function VereinsinfoTab({ info, t, onPhotoExpired, termsClubId, clubId, canWriteInfo, onInfoChanged }: { info: ClubInfo; t: (key: string) => string; onPhotoExpired: () => void; termsClubId: string | null; clubId: string; canWriteInfo: boolean; onInfoChanged: () => void }) {
    // Slug of the open club document; '' = the editor for a new one.
    const [openSlug, setOpenSlug] = useState<string | null>(null);
    return (
        <div className="grid gap-4 sm:grid-cols-2">
            {termsClubId && (
                <div className="sm:col-span-2">
                    <ExpiringRolesCard clubId={termsClubId} />
                </div>
            )}
            <SectionCard title={t('verein.info.board')}>
                {info.board.length === 0 ? (
                    <p className="text-sm text-muted-foreground">{t('verein.info.board.empty')}</p>
                ) : (
                    <ul className="space-y-2">
                        {info.board.map((m) => (
                            <li key={m.memberId} className="flex items-center justify-between gap-2">
                                <span className="flex min-w-0 items-center gap-2 text-sm text-foreground">
                                    <MemberAvatar name={m.name} photoUrl={m.photoUrl} onExpired={onPhotoExpired} />
                                    <span className="truncate">{m.name ?? '—'}</span>
                                </span>
                                <span className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                                    <TermBadge termEndsAt={m.termEndsAt} />
                                    <RoleBadge roleType={m.roleType} />
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </SectionCard>

            <SectionCard title={t('verein.info.pages')}>
                {info.pages.length === 0 ? (
                    <p className="text-sm text-muted-foreground">{t('verein.info.pages.empty')}</p>
                ) : (
                    <ul className="space-y-2">
                        {info.pages.map((p) => (
                            <li key={p.id} className="text-sm text-foreground">
                                <button type="button" onClick={() => setOpenSlug(p.slug)} className="text-left font-medium text-primary-text underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-text">
                                    {p.title}
                                </button>
                                {p.hasAttachment && <span className="ml-2 text-xs text-muted-foreground">PDF</span>}
                            </li>
                        ))}
                    </ul>
                )}
                {canWriteInfo && (
                    <button type="button" onClick={() => setOpenSlug('')} className="mt-3 rounded-lg border border-control px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted">
                        {t('docs.info.new')}
                    </button>
                )}
            </SectionCard>
            <div className="sm:col-span-2 empty:hidden">
                <ClubLinksCard clubId={clubId} canWrite={canWriteInfo} />
            </div>
            {openSlug !== null && <ClubInfoDialog clubId={clubId} slug={openSlug || null} canWrite={canWriteInfo} existingSlugs={info.pages.map((p) => p.slug)} onClose={() => setOpenSlug(null)} onChanged={onInfoChanged} />}
        </div>
    );
}

function AbteilungenTab({
    departments,
    clubId,
    canEdit,
    t,
    onChange,
}: {
    departments: Department[];
    clubId: string;
    canEdit: boolean;
    t: (key: string) => string;
    onChange: () => void;
}) {
    const [name, setName] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    async function handleCreate(e: React.FormEvent) {
        e.preventDefault();
        if (!name.trim()) return;
        setSubmitting(true);
        setError(null);
        try {
            await apiFetch(`/departments?clubId=${clubId}`, { method: 'POST', body: { name: name.trim() } });
            setName('');
            onChange();
        } catch (err) {
            // ForbiddenError surfaces here for a caller without
            // departments:write -- shown inline instead of a silent no-op,
            // so a non-board member understands why the form didn't work.
            setError(t(memberErrorKey(err)));
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="space-y-4">
            {canEdit && (
                <form onSubmit={(e) => void handleCreate(e)} className="flex gap-2">
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={t('verein.departments.new.placeholder')}
                        className="flex-1 rounded-lg border border-control bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                    />
                    <button
                        type="submit"
                        disabled={submitting || !name.trim()}
                        className="min-h-11 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-[filter,transform] hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
                    >
                        {t('verein.departments.new.submit')}
                    </button>
                </form>
            )}
            {error && <p className="text-sm text-destructive">{error}</p>}

            {departments.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t('verein.departments.empty')}</p>
            ) : (
                <ul className="space-y-2">
                    {departments.map((d) => (
                        <li key={d.id} className="rounded-lg border border-control bg-card px-3 py-2 text-sm text-foreground">
                            {d.name}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default function VereinPageContent() {
    const { t } = useLanguage();
    const [clubs, setClubs] = useState<MyClub[] | null>(null);
    const [clubsError, setClubsError] = useState(false);
    const [info, setInfo] = useState<ClubInfo | null>(null);
    const [me, setMe] = useState<OwnMembership | null>(null);
    // The tab lives in the URL (`/verein?tab=austritte`), so the sidebar, breadcrumbs, reload and links share it.
    const router = useRouter();
    const tab = (useSearchParams().get('tab') ?? 'info') as Tab;
    const setTab = (next: Tab) => router.replace(next === 'info' ? '/verein' : `/verein?tab=${next}`, { scroll: false });
    // Bumped whenever the member list must reload (an application was decided, ...).
    const [membersReload, setMembersReload] = useState(0);
    // The form editor holds unsaved changes (guards the tab switch).
    const [formsDirty, setFormsDirty] = useState(false);
    const onFormsDirty = useCallback((dirty: boolean) => setFormsDirty(dirty), []);
    // Own custom field edits in "Mein Profil" (separate save button).
    const [publicDirty, setPublicDirty] = useState(false);
    const onPublicDirty = useCallback((dirty: boolean) => setPublicDirty(dirty), []);
    const [profilDirty, setProfilDirty] = useState(false);
    const onProfilDirty = useCallback((dirty: boolean) => setProfilDirty(dirty), []);
    // "Qualifikationen" next to the member list: offered by role, hidden once the endpoint says 403/404.
    const [credentialsDenied, setCredentialsDenied] = useState(false);
    const [memberView, setMemberView] = useState<'list' | 'credentials'>('list');
    const { confirm, dialog: confirmDialog } = useConfirm();
    // Processor agreement (AV-Vertrag): banner for the people who work on privacy, and a way to open the signing page from it.
    const [dpaReload, setDpaReload] = useState(0);
    const [privacyStart, setPrivacyStart] = useState<{ view: PrivacyView; n: number }>({ view: 'consents', n: 0 });

    const activeClub = chooseClub(clubs) ?? null;

    // Signed photo URLs expire: a failed image load refetches only the resource that carried the URL, throttled.
    const refetchBoardPhotos = useThrottledCallback(async () => {
        if (!activeClub) return;
        const res = await apiFetch<{ data: ClubInfo }>(`/club-info?clubId=${activeClub.clubId}`);
        setInfo(res.data);
    });
    const refetchOwnPhoto = useThrottledCallback(async () => {
        if (!activeClub) return;
        const res = await apiFetch<{ data: OwnMembership }>(`/club-members/me?clubId=${activeClub.clubId}`);
        setMe(res.data);
    });

    function loadClubs() {
        apiFetch<{ data: MyClub[] }>('/my-clubs')
            .then(({ data }) => {
                setClubs(data);
                setClubsError(false);
            })
            .catch(() => setClubsError(true));
    }

    // setClubs runs inside the .then() callback, not synchronously in the effect body.
    useEffect(loadClubs, []);

    async function refreshClubData(clubId: string) {
        const [infoRes, meRes] = await Promise.all([
            apiFetch<{ data: ClubInfo }>(`/club-info?clubId=${clubId}`),
            apiFetch<{ data: OwnMembership }>(`/club-members/me?clubId=${clubId}`),
        ]);
        setInfo(infoRes.data);
        setMe(meRes.data);
        setMembersReload((n) => n + 1);
    }

    useEffect(() => {
        if (!activeClub) return;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void refreshClubData(activeClub.clubId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeClub?.clubId]);

    const permissions = me?.permissions ?? [];
    const dpa = useDpaCurrent(activeClub?.clubId ?? null, permissions.includes('privacy:read') || permissions.includes('privacy:manage'), dpaReload);
    const gate = formsGate(permissions);
    const docsGate = documentsGate(permissions);
    // Every tab beyond the basics hangs on a permission from GET /club-members/me (the backend enforces them too).
    // Guardians (external role) have no right to the member list; hide the tab instead of showing a 403.
    const tabs: Tab[] = visibleTabs(permissions, me?.roles ?? []);
    const currentTab: Tab = tabs.includes(tab) ? tab : 'info';

    // The switch comes from permissions/roles alone (no request on opening the tab); the view itself asks the endpoint and reports
    // 403/404 as "not for you", which hides the switch again.
    const credentialsAvailable = !credentialsDenied && canSeeCredentialOverview(permissions, me?.roles ?? []);
    const view: 'list' | 'credentials' = credentialsAvailable ? memberView : 'list';

    async function selectTab(next: Tab) {
        // Unsaved edits (form editor, own custom fields) survive only inside their tab: leaving it needs a confirmation.
        const unsaved = next !== currentTab && ((currentTab === 'formulare' && formsDirty) || (currentTab === 'profil' && profilDirty) || (currentTab === 'einstellungen' && publicDirty));
        if (unsaved && !(await confirm({ title: t('forms.editor.leave.title'), body: t(currentTab === 'formulare' ? 'forms.editor.leaveConfirm' : currentTab === 'einstellungen' ? 'forms.editor.discardChanges.body' : 'verein.profil.leaveConfirm'), confirmLabel: t('forms.editor.leave.confirm'), nonWrite: true, danger: true }))) return;
        setTab(next);
    }

    return (
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="flex items-center gap-1">
                <h1 className="text-[1.75rem] font-bold leading-9 text-foreground">
                    {activeClub?.clubName ?? t('verein.page.title')}
                </h1>
                <HelpLink topic={TAB_HELP[currentTab] ?? 'members'} />
            </div>

            {clubsError ? (
                <LoadError className="mt-6" onRetry={loadClubs} />
            ) : clubs === null ? (
                <LoadingText className="mt-6" />
            ) : !activeClub ? (
                <NoClubSection onRefreshClubs={loadClubs} />
            ) : (
                <>
                    <DpaBanner
                        current={dpa}
                        onOpen={() => {
                            setPrivacyStart((s) => ({ view: 'dpa', n: s.n + 1 }));
                            void selectTab('datenschutz');
                        }}
                    />

                    <div className="mt-4">
                        {currentTab === 'info' && (info ? <VereinsinfoTab info={info} t={t} onPhotoExpired={refetchBoardPhotos} termsClubId={permissions.includes('assembly:manage') || permissions.includes('roles:write') ? activeClub.clubId : null} clubId={activeClub.clubId} canWriteInfo={docsGate.editClubInfo} onInfoChanged={() => void refreshClubData(activeClub.clubId)} /> : <LoadingText />)}
                        {currentTab === 'info' && <MoreClubsSection onRefreshClubs={loadClubs} />}
                        {currentTab === 'profil' &&
                            (me ? (
                                <div className="space-y-6">
                                    <ProfilTab me={me} clubId={activeClub.clubId} onDirtyChange={onProfilDirty} onSaved={() => void refreshClubData(activeClub.clubId)} onPhotoExpired={refetchOwnPhoto} onOpenCustomFields={() => void selectTab('zusatzfelder')} />
                                    {!isGuardianOnly(permissions, me.roles) && <OwnAbsencesPanel clubId={activeClub.clubId} />}
                                    {!isGuardianOnly(permissions, me.roles) && me.clubMemberId && <MyDocumentsPanel clubId={activeClub.clubId} />}
                                    {!isGuardianOnly(permissions, me.roles) && me.clubMemberId && <MyPrivacyPanel clubId={activeClub.clubId} clubMemberId={me.clubMemberId} />}
                                </div>
                            ) : (
                                <LoadingText />
                            ))}
                        {currentTab === 'mitglieder' && credentialsAvailable && (
                            <div role="group" aria-label={t('verein.members.view.label')} className="mb-4 inline-flex rounded-lg border border-control p-0.5">
                                {(['list', 'credentials'] as const).map((value) => (
                                    <button
                                        key={value}
                                        type="button"
                                        aria-pressed={view === value}
                                        onClick={() => setMemberView(value)}
                                        className={`rounded-md px-3 py-1.5 text-sm font-medium ${view === value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                                    >
                                        {t(`verein.members.view.${value}`)}
                                    </button>
                                ))}
                            </div>
                        )}
                        {currentTab === 'mitglieder' && view === 'credentials' && (
                            <CredentialsPanel clubId={activeClub.clubId} onUnavailable={() => setCredentialsDenied(true)} canIncludeFormer={permissions.includes('members:write') || permissions.includes('members:read_sensitive')} />
                        )}
                        {currentTab === 'mitglieder' && view === 'list' && permissions.includes('members:write') && (
                            <ApplicationsPanel
                                clubId={activeClub.clubId}
                                onDecided={() => refreshClubData(activeClub.clubId)}
                            />
                        )}
                        {currentTab === 'mitglieder' && view === 'list' &&
                            (me && info ? (
                                <MemberList
                                    clubId={activeClub.clubId}
                                    permissions={permissions}
                                    departments={info.departments.map((d) => ({ id: d.id, name: d.name }))}
                                    reloadToken={membersReload}
                                />
                            ) : (
                                <LoadingText />
                            ))}
                        {currentTab === 'austritte' && permissions.includes('members:write') && (
                            <ExitQueuePanel
                                clubId={activeClub.clubId}
                                ownMemberId={me?.memberId ?? null}
                                ownClubMemberId={me?.clubMemberId ?? null}
                                canProtectedExit={permissions.includes('roles:write')}
                                onChanged={() => void refreshClubData(activeClub.clubId)}
                            />
                        )}
                        {currentTab === 'abteilungen' &&
                            (info ? (
                                <AbteilungenTab
                                    departments={info.departments}
                                    clubId={activeClub.clubId}
                                    canEdit={permissions.includes('departments:write')}
                                    t={t}
                                    onChange={() => void refreshClubData(activeClub.clubId)}
                                />
                            ) : (
                                <LoadingText />
                            ))}
                        {currentTab === 'einrichtung' && permissions.includes('club_info:write') && <ClubSetupTab />}
                        {currentTab === 'kennzahlen' && <ClubStatsPanel clubId={activeClub.clubId} canSensitive={permissions.includes('members:read_sensitive')} />}
                        {currentTab === 'formulare' && gate.manage && <FormsPanel clubId={activeClub.clubId} permissions={permissions} onDirtyChange={onFormsDirty} onOpenCategorySettings={tabs.includes('einstellungen') ? () => void selectTab('einstellungen') : undefined} />}
                        {currentTab === 'zusatzfelder' && gate.manage && <CustomFieldsPanel clubId={activeClub.clubId} permissions={permissions} />}
                        {currentTab === 'sponsoren' && (permissions.includes('sponsors:read') || permissions.includes('sponsors:write')) && <SponsorsPanel clubId={activeClub.clubId} canWrite={permissions.includes('sponsors:write')} />}
                        {currentTab === 'extern' && permissions.includes('roles:write') && <ExternalAccessPanel clubId={activeClub.clubId} />}
                        {currentTab === 'interessenten' && permissions.includes('leads:write') && <LeadsPanel clubId={activeClub.clubId} canConvertMember={canConvertLeads(permissions)} departments={(info?.departments ?? []).map((d) => ({ id: d.id, name: d.name }))} />}
                        {currentTab === 'fehlt' && permissions.includes('absences:read') && (
                            <AbsencesBoardPanel clubId={activeClub.clubId} departments={(info?.departments ?? []).map((d) => ({ id: d.id, name: d.name }))} />
                        )}
                        {currentTab === 'datenschutz' && <PrivacyPanel key={privacyStart.n} clubId={activeClub.clubId} permissions={permissions} startView={privacyStart.view} onDpaAccepted={() => setDpaReload((n) => n + 1)} />}
                        {currentTab === 'einstellungen' && (
                            <div className="space-y-6">
                                {permissions.includes('assembly:manage') && <AssemblyRulesPanel clubId={activeClub.clubId} canReadHistory={permissions.includes('privacy:read')} />}
                                {permissions.includes('members:write') && <ClubSettingsPanel clubId={activeClub.clubId} />}
                                {permissions.includes('members:write') && <ClubRemindersPanel clubId={activeClub.clubId} />}
                                {permissions.includes('announcements:write') && <ClubMailTemplatePanel clubId={activeClub.clubId} />}
                                {docsGate.branding && <BrandingPanel clubId={activeClub.clubId} />}
                                {permissions.includes(PUBLIC_PROFILE_PERMISSION) && <PublicProfilePanel onDirtyChange={onPublicDirty} clubId={activeClub.clubId} clubName={activeClub.clubName ?? ''} departments={(info?.departments ?? []).map((d) => ({ id: d.id, name: d.name }))} />}
                                {docsGate.storage && <StoragePanel clubId={activeClub.clubId} canEmptyTrash={docsGate.manage} />}
                                {permissions.includes('members:write') && <CategoriesPanel clubId={activeClub.clubId} onChanged={() => setMembersReload((n) => n + 1)} />}
                                <ClubDeletionPanel clubId={activeClub.clubId} clubName={activeClub.clubName ?? ''} isOwner={isClubOwner(activeClub.orgRole)} canExport={canExportArchive(isClubOwner(activeClub.orgRole), permissions)} />
                            </div>
                        )}
                    </div>
                </>
            )}
            {confirmDialog}
        </div>
    );
}
