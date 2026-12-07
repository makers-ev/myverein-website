import { PUBLIC_PROFILE_PERMISSION } from './publicClub';

/**
 * Permission gating of the club area (Wave 8 W7). The permission strings come from `GET /club-members/me` (`permissions`);
 * the backend enforces every one of them again, the UI only hides or disables what the caller may not use. Deny-by-default:
 * a missing or unknown permission grants nothing. Pure, so the gating rules are unit-tested.
 */

export type ClubTab = 'info' | 'profil' | 'mitglieder' | 'abteilungen' | 'austritte' | 'kennzahlen' | 'formulare' | 'zusatzfelder' | 'einstellungen' | 'fehlt' | 'datenschutz' | 'sponsoren' | 'interessenten' | 'extern' | 'einrichtung';

export const can = (permissions: readonly string[] | null | undefined, permission: string): boolean => !!permissions && permissions.includes(permission);

/** Guardians (external role `erziehungsberechtigt` only, no permissions) have no right to the member list. */
export function isGuardianOnly(permissions: readonly string[], roles: ReadonlyArray<{ roleType: string }>): boolean {
    return permissions.length === 0 && roles.length > 0 && roles.every((r) => r.roleType === 'erziehungsberechtigt');
}

/** Tabs of the club page for a caller, in display order. */
export function visibleTabs(permissions: readonly string[], roles: ReadonlyArray<{ roleType: string }>): ClubTab[] {
    const tabs: ClubTab[] = isGuardianOnly(permissions, roles) ? ['info', 'profil', 'abteilungen'] : ['info', 'profil', 'mitglieder', 'abteilungen'];
    // Wave 17: the setup progress of the club (`club_info:write`: board, secretary); each step shows by itself what the caller may edit.
    if (can(permissions, 'club_info:write')) tabs.push('einrichtung');
    if (can(permissions, 'members:write')) tabs.push('austritte');
    if (can(permissions, 'club_stats:read')) tabs.push('kennzahlen');
    if (can(permissions, 'forms:write')) tabs.push('formulare', 'zusatzfelder');
    // Wave 15: sponsors and partners (`sponsors:read` = board incl. beisitz, changes need `sponsors:write`).
    if (can(permissions, 'sponsors:read') || can(permissions, 'sponsors:write')) tabs.push('sponsoren');
    // Wave 15: prospect pipeline of the club (`leads:write`: board, Abteilungsleitung).
    if (can(permissions, 'leads:write')) tabs.push('interessenten');
    // Wave 15: external logins (sponsors, service providers) are managed with the right to manage roles.
    if (can(permissions, 'roles:write')) tabs.push('extern');
    // Club rules and reminders hang on members:write, the club's mail template on announcements:write (Wave 9 W6).
    // Wave 11: the statute parameters of the general assembly (`assembly:manage`) live there as well.
    // Wave 13: branding (`branding:write`) and the storage overview (`storage:read`) live there too.
    if (can(permissions, 'members:write') || can(permissions, 'announcements:write') || can(permissions, 'assembly:manage') || can(permissions, 'branding:write') || can(permissions, 'storage:read') || can(permissions, PUBLIC_PROFILE_PERMISSION)) tabs.push('einstellungen');
    // Wave 10: "Wer fehlt" for trainers and the board (`absences:read`), "Datenschutz" (consents, access log) for `privacy:read` / `privacy:manage`.
    if (can(permissions, 'absences:read')) tabs.push('fehlt');
    if (can(permissions, 'privacy:read') || can(permissions, 'privacy:manage')) tabs.push('datenschutz');
    return tabs;
}

/** Roles that see the credential overview besides the board (backend `FUNKTIONSTRAEGER_ROLES`). */
const FUNKTIONSTRAEGER = ['trainer', 'abteilungsleitung'] as const;

/**
 * Whether to offer the "Qualifikationen" view: board-level (`members:write` / `members:read_sensitive`) or a Funktionsträger role.
 * Only a signal to show the switch -- the endpoint answers 403 for everybody else and that is handled in the view.
 */
export function canSeeCredentialOverview(permissions: readonly string[] | null | undefined, roles: ReadonlyArray<{ roleType: string }> | null | undefined): boolean {
    return can(permissions, 'members:write') || can(permissions, 'members:read_sensitive') || !!roles?.some((r) => (FUNKTIONSTRAEGER as readonly string[]).includes(r.roleType));
}

/** What the caller may do with forms and custom fields (Wave 8). */
export interface FormsGate {
    /** Form editor, custom field definitions (`forms:write`). */
    manage: boolean;
    /** Edit the custom field values of a member as the board (`members:write`; protected fields additionally need `readSensitive`). */
    editMemberValues: boolean;
    /** See and write protected custom fields, lower their protection (`members:read_sensitive`). */
    readSensitive: boolean;
    /** Decide applications and exit requests, where the submitted answers are shown (`members:write`). */
    review: boolean;
}

export function formsGate(permissions: readonly string[] | null | undefined): FormsGate {
    return {
        manage: can(permissions, 'forms:write'),
        editMemberValues: can(permissions, 'members:write'),
        readSensitive: can(permissions, 'members:read_sensitive'),
        review: can(permissions, 'members:write'),
    };
}
