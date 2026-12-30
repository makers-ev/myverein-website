/**
 * Links into the docs portal (Nextra, German pages under `/de/...`). The base origin comes from `NEXT_PUBLIC_DOCS_URL`
 * (inlined at build time), falling back to the production portal.
 */
export const DEFAULT_DOCS_URL = 'https://docs.myverein.space';

/** Contextual help topics -> docs path (relative to `/de/`). Every value must exist as a directory in the docs repo (docs.test.ts). */
export const DOCS_TOPICS = {
    today: 'handbuch/konto-und-app/startseite-heute',
    members: 'handbuch/mitglieder',
    calendar: 'handbuch/termine-und-anwesenheit',
    announcements: 'handbuch/mitteilungen',
    documents: 'handbuch/dokumente-und-pdf',
    votes: 'handbuch/abstimmungen-und-versammlung',
    places: 'handbuch/material-und-orte',
    privacy: 'handbuch/datenschutz-und-recht',
    family: 'handbuch/familie-und-eltern',
    setup: 'verein-aufsetzen',
    switchClub: 'anleitungen/mitglieder-und-verein/verein-wechseln',
    // Wave 17: one page per setup step and panel (docs paths of the plan's catalog). Pages that do not exist yet in the docs repo
    // (member numbers, mail sender and template, folder permissions) point to the closest existing page; the dedicated paths are
    // listed in PENDING_DOCS and move here once the docs repo has them.
    branding: 'handbuch/dokumente-und-pdf/branding-und-speicher',
    letterhead: 'anleitungen/kommunikation-und-dokumente/logo-farben-briefkopf',
    departments: 'anleitungen/mitglieder-und-verein/abteilung-anlegen-und-zuordnen',
    roles: 'anleitungen/mitglieder-und-verein/rollen-vergeben-und-entziehen',
    importMembers: 'anleitungen/mitglieder-und-verein/mitgliederliste-aus-excel-importieren',
    inviteMembers: 'anleitungen/mitglieder-und-verein/mitglieder-einladen',
    categories: 'anleitungen/mitglieder-und-verein/kategorie-und-status-wechseln',
    forms: 'handbuch/mitglieder/formulare',
    customFields: 'handbuch/mitglieder/zusatzangaben',
    exit: 'handbuch/mitglieder/austritt',
    privacyNotice: 'handbuch/datenschutz-und-recht/datenschutzhinweis-und-av-vertrag',
    consents: 'handbuch/datenschutz-und-recht/einwilligungen-einfuehren',
    retention: 'handbuch/dokumente-und-pdf/aufbewahrung',
    mailTemplate: 'handbuch/mitteilungen/erinnerungen-und-vorlagen',
    event: 'anleitungen/termine-und-anwesenheit/termin-anlegen',
    archive: 'handbuch/dokumente-und-pdf/archiv',
    publicPage: 'handbuch/aussenwirkung/oeffentliche-vereinsseite',
    firstAnnouncement: 'verein-aufsetzen/schritt-8-erste-mitteilung',
    moreClubs: 'handbuch/konto-und-app/mehrere-vereine',
    foundClub: 'handbuch/mitglieder/verein-gruenden',
} as const;

/** Dedicated docs pages delivered on the docs branch `feature/club-setup-docs` (not on the docs main branch yet); not checked by docs.test.ts. Move into `DOCS_TOPICS` (and point the links at them) once merged. */
export const PENDING_DOCS = {
    memberNumbers: 'handbuch/mitglieder/mitgliedsnummern-und-praefix',
    mailSender: 'handbuch/mitteilungen/email-absender-und-vorlage',
    folderPermissions: 'handbuch/dokumente-und-pdf/ordnerrechte-im-archiv',
    // Wave 18: deleting the club at MyVerein (docs PR in myverein-docs).
    deleteClub: 'handbuch/datenschutz-und-recht/verein-loeschen',
} as const;

export type DocsTopic = keyof typeof DOCS_TOPICS;

/** Absolute docs URL for a path below `/de/` (leading/trailing slashes tolerated); no path = docs home. */
export function docsUrl(path = ''): string {
    const base = (process.env.NEXT_PUBLIC_DOCS_URL?.trim() || DEFAULT_DOCS_URL).replace(/\/+$/, '');
    const clean = path.trim().replace(/^\/+|\/+$/g, '');
    return clean ? `${base}/de/${clean}` : `${base}/de`;
}

export const docsTopicUrl = (topic: DocsTopic): string => docsUrl(DOCS_TOPICS[topic]);
