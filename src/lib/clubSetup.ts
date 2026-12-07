import { ApiError, apiFetch } from '@/lib/api-client';
import { can } from '@/lib/clubPermissions';
import type { DocsTopic } from '@/lib/docs';

/**
 * Setup progress of a club (Wave 17), `GET`/`PATCH /clubs/:clubId/setup`. The backend sends only states and booleans, never contents
 * (no texts, addresses or senders). Titles and hints live in `SetupTranslation.ts` under `setup.step.<key>.*`; where a step is done
 * and which guide explains it lives here.
 */

export const SETUP_PHASES = ['grundlagen', 'mitglieder', 'datenschutz', 'kommunikation', 'betrieb', 'aussenwirkung'] as const;
export type SetupPhase = (typeof SETUP_PHASES)[number];

export const SETUP_KEYS = ['logo', 'letterhead', 'departments', 'roles', 'members', 'categories', 'profile_fields', 'exit_form', 'privacy_notice', 'consents', 'retention', 'mail_sender', 'calendar', 'location', 'documents', 'public_page', 'first_announcement'] as const;
export type SetupKey = (typeof SETUP_KEYS)[number];

/** `open` = nothing there yet, `default` = a default applies ("Standard aktiv – hier anpassen"), `custom` = adapted / done. */
export type SetupState = 'open' | 'default' | 'custom';

export interface SetupStep {
    key: SetupKey;
    phase: SetupPhase;
    required: boolean;
    state: SetupState;
    acknowledged: boolean;
    ackable: boolean;
    /** The caller holds the right for the target of this step (otherwise: "Bitte Vorsitz fragen"). */
    canEdit: boolean;
}

export interface ClubSetup {
    steps: SetupStep[];
    progress: { done: number; total: number };
    /** The checklist on "Heute" is hidden (per club). */
    dismissed: boolean;
    /** A newly founded club whose intro with the setup was not seen yet. */
    introPending: boolean;
}

export interface SetupPatch {
    dismissed?: boolean;
    acknowledge?: SetupKey[];
    unacknowledge?: SetupKey[];
    /** Only ever set to `true` (there is no way back). */
    introSeen?: true;
}

/** Right to see and change the setup progress (backend: `club_info:write`, not for guests). */
export const SETUP_PERMISSION = 'club_info:write';
export const canSeeSetup = (permissions: readonly string[] | null | undefined): boolean => can(permissions, SETUP_PERMISSION);

/** The "Heute" checklist folds up once this share of the mandatory steps is done (design system D6 asked for 4 of 5 = 80 %). */
export const SETUP_COLLAPSE_SHARE = 0.8;

interface StepMeta {
    /** Where the step is done on the website. */
    href: string;
    /** Guide for the step. */
    docs: DocsTopic;
    /** A second place where part of the step is done (exit form: the notice period lives in the club settings). */
    extra?: { href: string; labelKey: string };
}

export const SETUP_STEP_META: Record<SetupKey, StepMeta> = {
    logo: { href: '/verein?tab=einstellungen', docs: 'branding' },
    letterhead: { href: '/verein?tab=einstellungen', docs: 'letterhead' },
    departments: { href: '/verein?tab=abteilungen', docs: 'departments' },
    roles: { href: '/verein?tab=mitglieder', docs: 'roles' },
    members: { href: '/verein?tab=mitglieder', docs: 'importMembers' },
    categories: { href: '/verein?tab=einstellungen', docs: 'categories' },
    profile_fields: { href: '/verein?tab=zusatzfelder', docs: 'customFields' },
    exit_form: { href: '/verein?tab=formulare', docs: 'exit', extra: { href: '/verein?tab=einstellungen', labelKey: 'setup.extra.notice' } },
    privacy_notice: { href: '/verein?tab=datenschutz', docs: 'privacyNotice' },
    consents: { href: '/verein?tab=datenschutz', docs: 'consents' },
    retention: { href: '/verein?tab=datenschutz', docs: 'retention' },
    mail_sender: { href: '/verein?tab=einstellungen', docs: 'mailTemplate' },
    calendar: { href: '/kalender', docs: 'event' },
    location: { href: '/standorte', docs: 'places' },
    documents: { href: '/dokumente', docs: 'archive' },
    public_page: { href: '/verein?tab=einstellungen', docs: 'publicPage' },
    first_announcement: { href: '/mitteilungen', docs: 'firstAnnouncement' },
};

export const clubSetupPath = (clubId: string) => `/clubs/${encodeURIComponent(clubId)}/setup`;

const isKey = (v: unknown): v is SetupKey => (SETUP_KEYS as readonly unknown[]).includes(v);
const isPhase = (v: unknown): v is SetupPhase => (SETUP_PHASES as readonly unknown[]).includes(v);
const isState = (v: unknown): v is SetupState => v === 'open' || v === 'default' || v === 'custom';

/** Defensive parse of the response body (`{ data }` unwrapped by the caller): unknown steps are dropped, so a newer backend never breaks the page. */
export function normalizeClubSetup(raw: unknown): ClubSetup | null {
    if (!raw || typeof raw !== 'object') return null;
    const o = raw as Record<string, unknown>;
    if (!Array.isArray(o.steps)) return null;
    const steps: SetupStep[] = o.steps.flatMap((s): SetupStep[] => {
        if (!s || typeof s !== 'object') return [];
        const r = s as Record<string, unknown>;
        if (!isKey(r.key) || !isPhase(r.phase) || !isState(r.state)) return [];
        return [{ key: r.key, phase: r.phase, required: r.required === true, state: r.state, acknowledged: r.acknowledged === true, ackable: r.ackable === true, canEdit: r.canEdit === true }];
    });
    const progress = o.progress && typeof o.progress === 'object' ? (o.progress as Record<string, unknown>) : {};
    const required = steps.filter((s) => s.required);
    return {
        steps,
        progress: {
            done: typeof progress.done === 'number' ? progress.done : required.filter((s) => s.state === 'custom').length,
            total: typeof progress.total === 'number' ? progress.total : required.length,
        },
        dismissed: o.dismissed === true,
        introPending: o.introPending === true,
    };
}

/** Steps grouped by phase in the order the backend sent them; empty phases are left out. */
export function groupByPhase(steps: readonly SetupStep[]): { phase: SetupPhase; steps: SetupStep[] }[] {
    return SETUP_PHASES.flatMap((phase) => {
        const inPhase = steps.filter((s) => s.phase === phase);
        return inPhase.length > 0 ? [{ phase, steps: inPhase }] : [];
    });
}

/** Whether the "Heute" checklist shows only its header line (at least 80 % of the mandatory steps done). */
export const shouldCollapse = (setup: ClubSetup): boolean => setup.progress.total > 0 && setup.progress.done / setup.progress.total >= SETUP_COLLAPSE_SHARE;
/** Every mandatory step is done. */
export const isSetupComplete = (setup: ClubSetup): boolean => setup.progress.total > 0 && setup.progress.done >= setup.progress.total;

/** The caller may not see the setup at all (no right / endpoint missing on an older backend): the feature simply does not appear. */
export function isSetupUnavailable(err: unknown): boolean {
    return err instanceof ApiError && (err.status === 403 || err.status === 404);
}

/**
 * What went wrong with a change, for the person: `forbidden` (403, no right), `dpa` (403 `DPA_REQUIRED`, processor agreement first),
 * `stale` (422, the state changed meanwhile: reload it) or `retry` (network, 5xx, anything else).
 */
export type SetupActionError = 'forbidden' | 'dpa' | 'stale' | 'retry';

export function classifySetupError(err: unknown): SetupActionError {
    if (err instanceof ApiError) {
        if (err.status === 403) return err.code === 'DPA_REQUIRED' || (err.details as { code?: unknown } | undefined)?.code === 'DPA_REQUIRED' ? 'dpa' : 'forbidden';
        if (err.status === 422) return 'stale';
    }
    return 'retry';
}

export async function loadClubSetup(clubId: string, signal?: AbortSignal): Promise<ClubSetup> {
    const res = await apiFetch<{ data: unknown }>(clubSetupPath(clubId), signal ? { signal } : {});
    const setup = normalizeClubSetup(res.data);
    if (!setup) throw new Error('Unexpected setup response');
    return setup;
}

export async function patchClubSetup(clubId: string, patch: SetupPatch): Promise<ClubSetup> {
    const res = await apiFetch<{ data: unknown }>(clubSetupPath(clubId), { method: 'PATCH', body: patch });
    const setup = normalizeClubSetup(res.data);
    if (!setup) throw new Error('Unexpected setup response');
    return setup;
}
