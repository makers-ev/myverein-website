import type { LucideIcon } from 'lucide-react';
import { Boxes, ClipboardCheck, FileSpreadsheet, FileText, IdCard, Languages, Link2, QrCode, ScanLine, Sparkles, Smartphone, Timer, TimerReset, Trash2, WifiOff } from 'lucide-react';

export type RoadmapStatus = 'planned' | 'in-progress' | 'done';

/** Feature = new functionality. Fix = a scheduled fix for a known bug (see knownBugsData.ts). */
export type RoadmapType = 'feature' | 'fix';

export interface RoadmapItem {
    /** Stable, unique key -- also used as the React list key. */
    id: string;
    icon: LucideIcon;
    type: RoadmapType;
    title: { de: string; en: string };
    description: { de: string; en: string };
    status: RoadmapStatus;
    /** Free-form display label -- a quarter, a month, a year, or "Später" / "Backlog". */
    period: string;
    /**
     * Sort order, ascending. Use `YYYYMM` for a specific month, `YYYYQQ` for a
     * quarter, or `YYYY00` for "sometime that year". Items sharing the same
     * `period` string are grouped under one heading. Use a very large number
     * (999xxx) for an undated backlog/"someday" bucket -- none of the items
     * below have a real target date yet, so they all live in that bucket.
     */
    sortKey: number;
}

/**
 * The MyVerein roadmap, shown at /roadmap. Updated 2026-12-21: everything that
 * shipped (time tracking incl. fixing forgotten clock-outs, "Who is available?" while planning events, member card, documents, public club page, club
 * search, enquiries and trial sessions, sponsors, federation report, help
 * portal) moved to /features and /changelog. What remains are the honest
 * leftovers from the Feature List's "Weiterhin offen" sections. Nothing here
 * has a target date, so everything lives in the single undated "Später"
 * bucket. Billing (dues, dunning, cash book) is deliberately not on the roadmap.
 *
 * To add an entry: append it below. No other file needs to change -- the
 * page groups and sorts entries by `sortKey` automatically.
 */
export const ROADMAP_ITEMS: RoadmapItem[] = [
    {
        id: 'selbst-check-in',
        icon: ScanLine,
        type: 'feature',
        title: {
            de: 'Selbst-Check-in per Code',
            en: 'Self check-in by code',
        },
        description: {
            de: 'Teilnehmende checken am Platz selbst ein, statt dass die Trainerin sie antippt. Heute erfasst die Trainerin die Anwesenheit.',
            en: 'Participants check in themselves on site instead of the coach tapping them. Today the coach records attendance.',
        },
        status: 'planned',
        period: 'Später',
        sortKey: 999001,
    },
    {
        id: 'vereinsvorlagen',
        icon: FileText,
        type: 'feature',
        title: {
            de: 'Eigene Vorlagen mit Platzhaltern',
            en: 'Your own templates with placeholders',
        },
        description: {
            de: 'Eigene Briefe und Bescheinigungen aus Vereinsvorlagen. Heute sind die PDF-Vorlagen vorgegeben und nur das Branding (Logo, Farben, Briefkopf) lässt sich anpassen.',
            en: 'Your own letters and confirmations from club templates. Today the PDF templates are fixed and only the branding (logo, colours, letterhead) can be adapted.',
        },
        status: 'planned',
        period: 'Später',
        sortKey: 999002,
    },
    {
        id: 'ausweis-offline-pruefung',
        icon: IdCard,
        type: 'feature',
        title: {
            de: 'Ausweis auch ohne Netz prüfen',
            en: 'Check the card without a network',
        },
        description: {
            de: 'Heute prüft man den Mitgliedsausweis nur online. Eine Prüfung ohne Netz ist noch nicht gebaut.',
            en: 'Today the membership card can only be checked online. Checking without a network is not built yet.',
        },
        status: 'planned',
        period: 'Später',
        sortKey: 999003,
    },
    {
        id: 'app-verwaltung',
        icon: Smartphone,
        type: 'feature',
        title: {
            de: 'Mehr Verwaltung in der App',
            en: 'More management in the app',
        },
        description: {
            de: 'Einiges geht heute nur auf der Website, etwa Teilnehmerlisten, Helferplan verwalten, Dokumente hochladen und Stundensätze. Ob und was davon in die App kommt, ist noch offen.',
            en: 'Some things only work on the website today, such as participant lists, managing the helper plan, uploading documents and hourly rates. Whether and what of it comes to the app is still open.',
        },
        status: 'planned',
        period: 'Später',
        sortKey: 999004,
    },
    {
        id: 'website-ausleihe',
        icon: Boxes,
        type: 'feature',
        title: {
            de: 'Ausleihe und Schadensmeldung auf der Website',
            en: 'Lending and damage reports on the website',
        },
        description: {
            de: 'Material ausleihen und Schäden melden geht heute in der App. Die Website soll das später auch können.',
            en: 'Borrowing equipment and reporting damage works in the app today. The website is meant to follow later.',
        },
        status: 'planned',
        period: 'Später',
        sortKey: 999005,
    },
    {
        id: 'stundensaetze-ausbau',
        icon: Timer,
        type: 'feature',
        title: {
            de: 'Stundensätze und Stundenbericht ausbauen',
            en: 'Extend hourly rates and the hours report',
        },
        description: {
            de: 'Stundensätze für weitere Vereinsrollen und zum Bearbeiten, dazu der Stundenbericht-Export in der App. Eine Auszahlung oder Lohnabrechnung ist ausdrücklich nicht geplant.',
            en: 'Hourly rates for more club roles and editing, plus the hours report export in the app. A payout or payroll is explicitly not planned.',
        },
        status: 'planned',
        period: 'Später',
        sortKey: 999006,
    },
    {
        id: 'zeit-hilfe-app',
        icon: TimerReset,
        type: 'feature',
        title: {
            de: 'Hilfe bei hängenden Zeiteinträgen auch in der App',
            en: 'Help with stuck time entries in the app too',
        },
        description: {
            de: 'Hat jemand das Ausstempeln vergessen, kann der Vorstand den Eintrag heute nur auf der Website beenden oder ablehnen. In der App sieht er die Markierung, hat aber noch keine Aktion dafür.',
            en: 'If someone forgot to clock out, the board can only end or reject the entry on the website today. In the app they see the mark but have no action for it yet.',
        },
        status: 'planned',
        period: 'Später',
        sortKey: 999007,
    },
    {
        id: 'verbandsmeldung-ausbau',
        icon: FileSpreadsheet,
        type: 'feature',
        title: {
            de: 'Verbandsmeldung ausbauen',
            en: 'Extend the federation report',
        },
        description: {
            de: 'Die Verbandsmeldung gibt es heute als CSV auf der Website. Eine Tabellendatei (XLSX), ein festes Verbandsformat und die App sind noch nicht gebaut.',
            en: 'The federation report is available as a CSV on the website today. A spreadsheet file (XLSX), a fixed federation format and the app are not built yet.',
        },
        status: 'planned',
        period: 'Später',
        sortKey: 999008,
    },
    {
        id: 'beitrittslink',
        icon: QrCode,
        type: 'feature',
        title: {
            de: 'Einladungslink und QR-Code für neue Mitglieder',
            en: 'Invitation link and QR code for new members',
        },
        description: {
            de: 'Ein Link oder QR-Code für den ganzen Verein, etwa für den Flyer oder das Vereinsheim, und Einladungen an viele Personen auf einmal. Heute treten Interessierte über den Vereinscode, die Vereinssuche oder die Vereinsseite bei und der Vorstand lädt einzeln ein.',
            en: 'One link or QR code for the whole club, for example for a flyer or the clubhouse, and invitations to many people at once. Today interested people join with the club code, the club search or the club page, and the board invites one by one.',
        },
        status: 'planned',
        period: 'Später',
        sortKey: 999099,
    },
    {
        id: 'hilfe-englisch',
        icon: Languages,
        type: 'feature',
        title: {
            de: 'Hilfe-Portal auf Englisch',
            en: 'Help portal in English',
        },
        description: {
            de: 'Handbuch und Anleitungen gibt es bisher nur auf Deutsch. Eine englische Fassung ist noch nicht gebaut.',
            en: 'The manual and guides only exist in German so far. An English version is not built yet.',
        },
        status: 'planned',
        period: 'Später',
        sortKey: 999100,
    },
    {
        id: 'pflichtstunden',
        icon: ClipboardCheck,
        type: 'feature',
        title: {
            de: 'Pflichtstunden und Pflichtteilnahmen',
            en: 'Required hours and attendance',
        },
        description: {
            de: 'Vereine legen fest, wie viele Stunden oder Treffen ein Mitglied pro Zeitraum leisten soll, etwa Trainings für die Zulassung. Der Vorstand sieht je Mitglied Soll und Ist. Zählen sollen abgeschlossene Anwesenheitslisten, Zeiterfassung und Helferschichten. Zuerst auf der Website.',
            en: 'Clubs set how many hours or meetings a member should complete per period, for example trainings for admission. The board sees target and actual per member. Closed attendance lists, time tracking and helper shifts are meant to count. Website first.',
        },
        status: 'planned',
        period: 'Später',
        sortKey: 999101,
    },
    {
        id: 'verein-loeschen',
        icon: Trash2,
        type: 'feature',
        title: {
            de: 'Verein bei MyVerein löschen',
            en: 'Delete a club on MyVerein',
        },
        description: {
            de: 'Der Vorstand kann seinen Verein mit Bedenkzeit, Datenexport und anschließender endgültiger Löschung bei MyVerein entfernen lassen.',
            en: 'The board can have its club removed from MyVerein with a grace period, a data export and final deletion afterwards.',
        },
        status: 'planned',
        period: 'Später',
        sortKey: 999102,
    },
    {
        id: 'app-offline',
        icon: WifiOff,
        type: 'feature',
        title: {
            de: 'Bessere Nutzung der App bei schlechter Verbindung',
            en: 'Better app use with a poor connection',
        },
        description: {
            de: 'Die App soll zuletzt geladene Inhalte lokal vorhalten und anzeigen, ob gerade eine Verbindung besteht. Vollständig offen arbeiten ist damit nicht gemeint.',
            en: 'The app should keep recently loaded content locally and show whether a connection is available. Working fully offline is not part of this.',
        },
        status: 'planned',
        period: 'Später',
        sortKey: 999103,
    },
    {
        id: 'vereinslinks-ausbau',
        icon: Link2,
        type: 'feature',
        title: {
            de: 'Vereinslinks je Abteilung und auf der Vereinsseite',
            en: 'Club links per department and on the club page',
        },
        description: {
            de: 'Die Vereinslinks sollen künftig auch je Abteilung gepflegt und auf der öffentlichen Vereinsseite gezeigt werden können.',
            en: 'Club links should in future also be maintainable per department and shown on the public club page.',
        },
        status: 'planned',
        period: 'Später',
        sortKey: 999104,
    },
    {
        id: 'ki-assistent',
        icon: Sparkles,
        type: 'feature',
        title: {
            de: 'KI-Assistent (Idee)',
            en: 'AI assistant (idea)',
        },
        description: {
            de: 'Wir prüfen, ob ein Assistent bei Routineaufgaben helfen kann, etwa beim Formulieren von Mitteilungen. Das ist eine Ideensammlung und keine Zusage.',
            en: 'We are exploring whether an assistant could help with routine tasks, such as drafting announcements. This is an idea under consideration, not a commitment.',
        },
        status: 'planned',
        period: 'Später',
        sortKey: 999105,
    },
];
