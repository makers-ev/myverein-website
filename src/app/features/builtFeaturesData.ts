import type { LucideIcon } from 'lucide-react';
import {
    Baby,
    Bell,
    Boxes,
    Building2,
    CalendarDays,
    Camera,
    Car,
    CheckCheck,
    ClipboardList,
    Clock,
    FileDown,
    FileSpreadsheet,
    FileText,
    FolderOpen,
    Gavel,
    Globe,
    Handshake,
    IdCard,
    Inbox,
    KeyRound,
    LayoutDashboard,
    ListChecks,
    Lock,
    Mail,
    MapPin,
    Megaphone,
    NotebookText,
    Pin,
    Scale,
    ScanLine,
    Search,
    Timer,
    UserCheck,
    UserRound,
    UserRoundCheck,
    Users,
    Vote,
    Wifi,
} from 'lucide-react';

/** Which platform(s) a built capability ships on today. */
export type BuiltPlatform = 'web' | 'app' | 'both';

export interface BuiltCapability {
    label: { de: string; en: string };
    platform: BuiltPlatform;
}

/** One card on /features: a short text plus the concrete capabilities behind it. */
export interface BuiltFeature {
    /** Stable, unique key -- also the card's anchor id (`#<id>`) and React list key. */
    id: string;
    icon: LucideIcon;
    title: { de: string; en: string };
    text: { de: string; en: string };
    /** Recently delivered; shown with a "New" tag and in the "Neu dazugekommen" block. */
    isNew?: boolean;
    capabilities: BuiltCapability[];
}

/** One of the six groups (anchor navigation sections) on /features. */
export interface BuiltFeatureGroup {
    /** Stable, unique key -- also the section anchor id (`#<id>`). */
    id: string;
    icon: LucideIcon;
    title: { de: string; en: string };
    /** Short label for the anchor chip. */
    nav: { de: string; en: string };
    summary: { de: string; en: string };
    features: BuiltFeature[];
}

/**
 * What's already built and usable today, shown at /features -- the
 * "here's what you get right now" answer, in six groups of feature cards,
 * each card carrying the capabilities behind it with the platform(s) each
 * ships on. See /roadmap for what's planned but not yet built.
 *
 * Updated 2026-11-28 for the delivered work up to the time tracking recovery and availability hints (Feature List §11-§24).
 * Sourced 1:1 from the internal Feature List (`lpj-its-vault`, "Feature
 * List - MyVerein.md"), which is the verified source of truth for shipped
 * status. Only customer-visible ✅ rows are included here -- backend-only
 * plumbing without any direct UI and the still-⬜ items are deliberately
 * left out -- those belong on /roadmap instead, not here. Platform tags
 * follow the Feature List's "Plattform" column, so management screens that
 * only exist on the website are tagged 'web'. The platform shown on a card
 * is derived from its capabilities (see `featuresFilter.ts`).
 *
 * To add an entry: append a capability to the matching card, or a card to
 * the matching group. No other file needs to change.
 */
export const FEATURE_GROUPS: BuiltFeatureGroup[] = [
    {
        id: 'mitglieder',
        icon: Users,
        title: { de: 'Mitglieder & Familie', en: 'Members & family' },
        nav: { de: 'Mitglieder', en: 'Members' },
        summary: { de: 'Wer gehört dazu, und wer darf was sehen?', en: 'Who belongs, and who may see what?' },
        features: [
            {
                id: 'mitglieder-verwalten',
                icon: Users,
                title: { de: 'Mitglieder verwalten', en: 'Manage members' },
                text: { de: 'Liste mit Suche, Filtern und CSV-Import und -Export, Verlauf und Austritt mit Rückgabe-Checkliste.', en: 'List with search, filters and CSV import and export, history and exit with a hand-back checklist.' },
                capabilities: [
                    { label: { de: 'Stammdaten & Mitgliederliste einsehen', en: 'View member records & roster' }, platform: 'both' },
                    { label: { de: 'Mitgliederdaten bearbeiten', en: 'Edit member data' }, platform: 'web' },
                    { label: { de: 'Geburtsdatum & Notfallkontakt selbst pflegen', en: 'Maintain your own birth date & emergency contact' }, platform: 'both' },
                    { label: { de: 'Suchen, filtern, CSV-Import und -Export der Mitgliederliste', en: 'Search, filter, CSV import and export of the member list' }, platform: 'web' },
                    { label: { de: 'Status-Verlauf, Kategorien und Austritt mit Rückgabe-Checkliste', en: 'Status history, categories and exit with a hand-back checklist' }, platform: 'web' },
                    { label: { de: 'Zusatzfelder und Profil-Bausteine am Mitglied', en: 'Extra fields and profile modules on the member' }, platform: 'web' },
                ],
            },
            {
                id: 'aufnahmeantrag',
                icon: ClipboardList,
                title: { de: 'Digitaler Aufnahmeantrag', en: 'Digital membership application' },
                text: { de: 'Antrag mit eigenen Fragen, Entwurf speichern, Vorstand entscheidet im Verein.', en: 'Application with your own questions, save a draft, the board decides within the club.' },
                capabilities: [
                    { label: { de: 'Digitaler Aufnahmeantrag', en: 'Digital membership application' }, platform: 'both' },
                    { label: { de: 'Aufnahme- und Austrittsformular mit eigenen Fragen gestalten', en: 'Design the application and exit forms with your own questions' }, platform: 'web' },
                    { label: { de: 'Antrag mit dem Vereinsformular stellen, Entwurf speichern', en: 'Apply with the club form, save a draft' }, platform: 'both' },
                ],
            },
            {
                id: 'mitglieder-ohne-konto',
                icon: UserRound,
                title: { de: 'Mitglieder ohne Konto', en: 'Members without an account' },
                text: { de: 'Führen und später per E-Mail einladen. Anwesenheit und Dokumente gehen auch ohne Konto.', en: 'Keep them on the list and invite them by email later. Attendance and documents work without an account too.' },
                capabilities: [
                    { label: { de: 'Mitglieder ohne Konto führen und später per E-Mail einladen', en: 'Keep members without an account and invite them by email later' }, platform: 'web' },
                ],
            },
            {
                id: 'familie',
                icon: Baby,
                title: { de: 'Familie & Eltern', en: 'Family & parents' },
                text: { de: 'Zu- und Absage für Kinder, Krankmeldung ohne Diagnose, Antrag und Einwilligungen fürs Kind.', en: 'Accept or decline for children, sick notice without a diagnosis, application and consents for the child.' },
                capabilities: [
                    { label: { de: 'Eltern-Zugang mit Kinderübersicht, vom Vorstand bestätigt', en: 'Parent access with an overview of the children, confirmed by the board' }, platform: 'both' },
                    { label: { de: 'Zu- und Absage für Kinder ohne eigenes Konto', en: 'Accept or decline for children without an account of their own' }, platform: 'both' },
                    { label: { de: 'Krankmeldung ohne Diagnose, Trainer:innen werden benachrichtigt', en: 'Sick notice without a diagnosis, coaches are notified' }, platform: 'both' },
                    { label: { de: 'Aufnahmeantrag für das eigene Kind', en: 'Membership application for your own child' }, platform: 'web' },
                    { label: { de: 'Einwilligungen und Bestätigungen für das Kind', en: 'Consents and confirmations for the child' }, platform: 'both' },
                ],
            },
            {
                id: 'rollen-abteilungen',
                icon: Building2,
                title: { de: 'Rollen & Abteilungen', en: 'Roles & departments' },
                text: { de: 'Der Verein vergibt Rechte bewusst. Abteilungen mit Farbe, Vorstand einsehbar.', en: 'The club assigns rights deliberately. Color-coded departments, the board is visible.' },
                capabilities: [
                    { label: { de: 'Vereinsrollen zuweisen', en: 'Assign club roles' }, platform: 'web' },
                    { label: { de: 'Abteilungen anlegen', en: 'Create departments' }, platform: 'web' },
                    { label: { de: 'Abteilungen einsehen (mit Farbcodierung)', en: 'Browse departments (color-coded)' }, platform: 'both' },
                    { label: { de: 'Aktuellen Vorstand einsehen', en: 'View the current board' }, platform: 'both' },
                ],
            },
            {
                id: 'datenschutz',
                icon: Lock,
                title: { de: 'Datenschutz & Einwilligungen', en: 'Data protection & consents' },
                text: { de: 'Einwilligungen mit Textversionen, Sichtbarkeit je Feld, Auskunft und Löschung mit Prüf-Plan.', en: 'Consents with text versions, visibility per field, data access and deletion with a review plan.' },
                capabilities: [
                    { label: { de: 'Freiwillige Einwilligungen mit Textversionen, erteilen und widerrufen', en: 'Voluntary consents with text versions, give and withdraw' }, platform: 'both' },
                    { label: { de: 'Übersicht Mitglieder × Zweck und Erinnerung an Offene', en: 'Overview of members × purpose and a reminder for open ones' }, platform: 'web' },
                    { label: { de: 'Datenauskunft als Export und Löschung mit Prüf-Plan', en: 'Data access export and deletion with a review plan' }, platform: 'web' },
                    { label: { de: 'Anfragen mit Fristanzeige und Legal Hold', en: 'Requests with a deadline indicator and legal hold' }, platform: 'both' },
                    { label: { de: 'Datenschutzhinweis des Vereins aus Vorlage (Muster, keine Rechtsberatung)', en: 'Club privacy notice from a template (sample, not legal advice)' }, platform: 'both' },
                    { label: { de: 'Aufbewahrungsfristen als Vorschlag, Zugriffs- und Änderungsprotokoll', en: 'Retention periods as a suggestion, access and change log' }, platform: 'web' },
                    { label: { de: 'Sichtbarkeit je Feld (Telefon, E-Mail, Anschrift, Foto) einstellen', en: 'Set visibility per field (phone, email, address, photo)' }, platform: 'both' },
                ],
            },
        ],
    },
    {
        id: 'kalender',
        icon: CalendarDays,
        title: { de: 'Kalender & Treffen', en: 'Calendar & meetings' },
        nav: { de: 'Kalender', en: 'Calendar' },
        summary: { de: 'Planen, zusagen, anwesend sein.', en: 'Plan, respond, be there.' },
        features: [
            {
                id: 'kalender-zusagen',
                icon: CalendarDays,
                title: { de: 'Kalender mit Zu- und Absage', en: 'Calendar with RSVP' },
                text: { de: 'Monats- und Tagesansicht, Anmeldung mit Warteliste, Serientermine, iCal-Export und abonnierbarer Link.', en: 'Month and day view, registration with a waiting list, recurring events, iCal export and a subscribable link.' },
                capabilities: [
                    { label: { de: 'Termine einsehen (nach Sichtbarkeit gefiltert)', en: 'View events (filtered by visibility)' }, platform: 'both' },
                    { label: { de: 'Monatskalender mit Tagesansicht', en: 'Month calendar with day view' }, platform: 'both' },
                    { label: { de: 'Termine anlegen & bearbeiten', en: 'Create & edit events' }, platform: 'both' },
                    { label: { de: 'An-/Abmelden zu Terminen inkl. Warteliste', en: 'RSVP to events, with waitlist support' }, platform: 'both' },
                    { label: { de: 'Kalender mit rollenbasierten Sichtbarkeits-Freigaben', en: 'Calendars with role-based visibility rules' }, platform: 'both' },
                    { label: { de: 'Serientermine mit Feiertags-Überspringen, mehrtägige und ganztägige Termine', en: 'Recurring events that can skip public holidays, multi-day and all-day events' }, platform: 'both' },
                    { label: { de: 'Serie bearbeiten oder absagen: nur ein Termin, ab hier oder alle', en: 'Edit or cancel a series: one date, from here on, or all' }, platform: 'both' },
                    { label: { de: 'Kalender als abonnierbarer Link (widerrufbar) und iCal-Export', en: 'Calendar as a subscribable link (revocable) and iCal export' }, platform: 'both' },
                    { label: { de: 'Anmeldung mit Formular, Begleitpersonen, Kapazität und Warteliste', en: 'Registration with a form, companions, capacity and waiting list' }, platform: 'both' },
                    { label: { de: 'Teilnehmerliste mit Antworten und CSV-Export', en: 'Participant list with answers and CSV export' }, platform: 'web' },
                    { label: { de: 'Gäste-Anmeldung ohne Konto per Link mit E-Mail-Bestätigung', en: 'Guest registration without an account via link with email confirmation' }, platform: 'web' },
                ],
            },
            {
                id: 'wer-hat-zeit',
                icon: Clock,
                title: { de: 'Wer hat Zeit?', en: 'Who is available?' },
                text: { de: 'Verfügbarkeit der Mitglieder sehen, bevor du einen Termin planst, als Hinweis.', en: 'See members\' availability before you plan an event, as a hint only.' },
                isNew: true,
                capabilities: [
                    { label: { de: '„Wer hat Zeit?“ beim Planen: Zähler für verfügbar, nicht verfügbar und unbekannt, nur als Hinweis', en: '"Who is available?" while planning: counts for available, unavailable and unknown, as a hint only' }, platform: 'both' },
                    { label: { de: 'Wiederkehrende Verfügbarkeit pflegen', en: 'Set recurring availability' }, platform: 'both' },
                    { label: { de: 'Ausnahmen eintragen (Urlaub, zusätzlich verfügbar)', en: 'Log exceptions (time off, extra availability)' }, platform: 'both' },
                ],
            },
            {
                id: 'terminfindung',
                icon: ListChecks,
                title: { de: 'Terminfindung statt Umfrage-Link', en: 'Scheduling instead of a poll link' },
                text: { de: 'Kandidatentermine vorschlagen, Verfügbarkeiten abgleichen, den besten Termin wählen.', en: 'Propose candidate dates, compare availability, pick the best date.' },
                capabilities: [
                    { label: { de: 'Terminfindung per Verfügbarkeitsabgleich', en: 'Scheduling polls based on real availability' }, platform: 'both' },
                ],
            },
            {
                id: 'anwesenheit',
                icon: UserCheck,
                title: { de: 'Anwesenheit mit einem Tipp', en: 'Attendance with one tap' },
                text: { de: 'Auch für Mitglieder ohne Konto und Gäste, Auswertung als CSV.', en: 'Also for members without an account and guests, reports as CSV.' },
                capabilities: [
                    { label: { de: 'Anwesenheit antippen, auch für Mitglieder ohne Konto und Gäste', en: 'Tap attendance, also for members without an account and guests' }, platform: 'both' },
                    { label: { de: 'Anwesenheits-Auswertung je Person, Gruppe und Termin mit CSV-Export', en: 'Attendance reports per person, group and event with CSV export' }, platform: 'web' },
                    { label: { de: 'Zu-/Absagen, Anwesenheit & Abstimmungen erfassen', en: 'Track RSVPs, attendance & voting results' }, platform: 'both' },
                ],
            },
            {
                id: 'treffen',
                icon: NotebookText,
                title: { de: 'Treffen mit Agenda & Protokoll', en: 'Meetings with agenda & minutes' },
                text: { de: 'Sitzungen mit Tagesordnung, Anwesenheit und Beschlüssen.', en: 'Meetings with an agenda, attendance and resolutions.' },
                capabilities: [
                    { label: { de: 'Sitzungen mit Agenda & Protokoll', en: 'Meetings with agenda & minutes' }, platform: 'both' },
                ],
            },
            {
                id: 'helfer-fahrten',
                icon: Car,
                title: { de: 'Helferplan & Fahrgemeinschaften', en: 'Helper plan & carpools' },
                text: { de: 'Schichten eintragen, abgeben, tauschen. Fahrten anbieten und anfragen.', en: 'Sign up for shifts, hand them over, swap them. Offer and request rides.' },
                capabilities: [
                    { label: { de: 'Helferplan mit Schichten, Eintragen, Abgeben und Tauschen', en: 'Helper plan with shifts: sign up, hand over and swap' }, platform: 'both' },
                    { label: { de: 'Fahrgemeinschaften anbieten und anfragen', en: 'Offer and request carpools' }, platform: 'both' },
                ],
            },
            {
                id: 'heute-suche',
                icon: LayoutDashboard,
                title: { de: 'Heute, Suche & Hilfe', en: 'Today, search & help' },
                text: { de: 'Startseite mit dem, was ansteht, globale Suche, Offline-Kopien in der App und das Hilfe-Portal.', en: 'A start page with what is coming up, global search, offline copies in the app and the help portal.' },
                capabilities: [
                    { label: { de: 'Startseite „Heute“ mit dem, was ansteht', en: 'A "Today" start page with what is coming up' }, platform: 'both' },
                    { label: { de: 'Globale Suche nach Mitgliedern (mit Recht), Terminen, Dokumenten und Orten', en: 'Global search for members (with permission), events, documents and places' }, platform: 'both' },
                    { label: { de: 'Offline-Lesekopien von Terminen und Vereinsliste in der App', en: 'Offline read copies of events and the club list in the app' }, platform: 'app' },
                    { label: { de: 'Anmelden zum nächsten Termin mit einem Tap direkt auf „Heute“', en: 'Sign up for the next event with one tap right on "Heute"' }, platform: 'app' },
                    { label: { de: 'Passwort beim Anmelden anzeigen oder verbergen, standardmäßig helles Design', en: 'Show or hide the password when signing in, light design by default' }, platform: 'both' },
                    { label: { de: 'Hilfe-Portal mit Handbuch, Anleitungen, Glossar und FAQ, mit Link zur passenden Seite (nur Deutsch)', en: 'Help portal with manual, guides, glossary and FAQ, with a link to the matching page (German only)' }, platform: 'both' },
                ],
            },
        ],
    },
    {
        id: 'orte-material',
        icon: MapPin,
        title: { de: 'Zeit, Orte & Material', en: 'Time, places & equipment' },
        nav: { de: 'Orte & Material', en: 'Places & equipment' },
        summary: { de: 'Stunden, Räume und Sachen im Griff.', en: 'Hours, rooms and equipment under control.' },
        features: [
            {
                id: 'zeiterfassung',
                icon: Timer,
                title: { de: 'Zeiterfassung & Stundenbericht', en: 'Time tracking & hours report' },
                text: { de: 'Ein- und ausstempeln, Bestätigung durch die Abteilungsleitung, Bericht als CSV und Tabellendatei.', en: 'Clock in and out, confirmation by the department lead, report as CSV and spreadsheet.' },
                capabilities: [
                    { label: { de: 'Ein- und Ausstempeln, wer einen Stundensatz hat', en: 'Clock in and out for everyone who has an hourly rate' }, platform: 'both' },
                    { label: { de: 'Vorschlag aus der Anwesenheit, Bestätigung durch die Abteilungsleitung', en: 'Suggestion from attendance, confirmation by the department lead' }, platform: 'web' },
                    { label: { de: 'Manuelle Zeiteinträge und Stundensätze verwalten', en: 'Manual time entries and managing hourly rates' }, platform: 'web' },
                    { label: { de: 'Stundenbericht nach Person, Rolle, Abteilung und Termin', en: 'Hours report by person, role, department and event' }, platform: 'web' },
                    { label: { de: 'Export als CSV und Tabellendatei (XLSX) als Berechnungsgrundlage (keine Abrechnung, keine Auszahlung)', en: 'Export as CSV and spreadsheet file (XLSX) as a basis for calculation (no billing, no payout)' }, platform: 'web' },
                    { label: { de: '„Meine Stunden“ und „Team-Stunden“ pro Monat', en: '"My hours" and "Team hours" per month' }, platform: 'app' },
                    { label: { de: 'Vergessenes Ausstempeln beheben: Ende nachtragen oder Eintrag verwerfen, mit Hinweis bei langer Laufzeit', en: 'Fix a forgotten clock-out: add the end time or discard the entry, with a notice when it runs long' }, platform: 'both' },
                    { label: { de: 'Vorstand beendet oder lehnt hängende Einträge anderer ab, die Person wird benachrichtigt', en: 'The board ends or rejects stuck entries of others, the person is notified' }, platform: 'web' },
                    { label: { de: 'Automatisches Beenden nach 24 Stunden und Erinnerung nach 10 Stunden; Bestätigung bleibt von Hand', en: 'Automatic ending after 24 hours and a reminder after 10 hours; confirmation stays manual' }, platform: 'both' },
                    { label: { de: 'Korrigierte und automatisch beendete Einträge sind markiert, auch im Stundenbericht', en: 'Corrected and automatically ended entries are marked, also in the hours report' }, platform: 'both' },
                ],
            },
            {
                id: 'standorte',
                icon: MapPin,
                title: { de: 'Standorte mit Anfahrt', en: 'Locations with directions' },
                text: { de: 'Adresse, Anfahrt und Öffnungszeiten für jeden Ort.', en: 'Address, directions and opening hours for every place.' },
                capabilities: [
                    { label: { de: 'Standorte einsehen (Adresse, Anfahrt, Öffnungszeiten)', en: 'View locations (address, directions, hours)' }, platform: 'both' },
                    { label: { de: 'Standorte anlegen, bearbeiten & löschen', en: 'Add, edit & remove locations' }, platform: 'both' },
                ],
            },
            {
                id: 'wlan',
                icon: Wifi,
                title: { de: 'WLAN per QR-Code', en: 'WiFi by QR code' },
                text: { de: 'Zugangsdaten sehen und mit einem Scan verbinden.', en: 'See the credentials and connect with one scan.' },
                capabilities: [
                    { label: { de: 'WLAN-Zugangsdaten & weiterführende Links einsehen', en: 'View WiFi credentials & useful links' }, platform: 'both' },
                    { label: { de: 'WLAN-QR-Code zum schnellen Verbinden', en: 'WiFi QR code for quick connecting' }, platform: 'both' },
                    { label: { de: 'WLAN-Netze & Links verwalten', en: 'Manage WiFi networks & links' }, platform: 'both' },
                ],
            },
            {
                id: 'material',
                icon: Boxes,
                title: { de: 'Material ausleihen', en: 'Borrow equipment' },
                text: { de: 'Inventar, Ausleihe und Rückgabe per Selbstbedienung, Überfälliges auf einen Blick.', en: 'Inventory, self-service check-out and return, overdue items at a glance.' },
                capabilities: [
                    { label: { de: 'Inventarliste einsehen', en: 'View the inventory list' }, platform: 'both' },
                    { label: { de: 'Inventar anlegen, bearbeiten & löschen', en: 'Add, edit & remove inventory items' }, platform: 'both' },
                    { label: { de: 'Ausleihe & Rückgabe per Selbstbedienung', en: 'Self-service check-out & return' }, platform: 'app' },
                    { label: { de: 'Schadensmeldungen bearbeiten (Triage)', en: 'Triage damage reports' }, platform: 'both' },
                    { label: { de: 'Überfälligkeits- & Wartungsstatus auf einen Blick', en: 'Overdue & maintenance status at a glance' }, platform: 'both' },
                ],
            },
            {
                id: 'schaden',
                icon: Camera,
                title: { de: 'Schaden mit Foto melden', en: 'Report damage with a photo' },
                text: { de: 'Meldung aus der App, Bearbeitung durch den Verein.', en: 'Report from the app, handled by the club.' },
                capabilities: [
                    { label: { de: 'Schadensmeldung mit Foto', en: 'Report damage with a photo' }, platform: 'app' },
                ],
            },
            {
                id: 'schluessel-raeume',
                icon: KeyRound,
                title: { de: 'Schlüssel & Räume buchen', en: 'Keys & room booking' },
                text: { de: 'Schlüssel verwalten, Räume und Plätze buchen mit Kollisionswarnung.', en: 'Manage keys, book rooms and pitches with a clash warning.' },
                capabilities: [
                    { label: { de: 'Schlüsselverwaltung', en: 'Key management' }, platform: 'web' },
                    { label: { de: 'Räume und Plätze buchen mit Kollisionswarnung', en: 'Book rooms and pitches with a clash warning' }, platform: 'web' },
                ],
            },
        ],
    },
    {
        id: 'mitteilungen',
        icon: Megaphone,
        title: { de: 'Mitteilungen & Abstimmungen', en: 'Announcements & votes' },
        nav: { de: 'Mitteilungen', en: 'Announcements' },
        summary: { de: 'Alle erreichen und gemeinsam entscheiden.', en: 'Reach everyone and decide together.' },
        features: [
            {
                id: 'schwarzes-brett',
                icon: Pin,
                title: { de: 'Schwarzes Brett', en: 'Notice board' },
                text: { de: 'Mitteilungen mit Anpinnen, Dringend-Kennzeichen und Lesestatus.', en: 'Announcements with pinning, an urgent flag and read status.' },
                capabilities: [
                    { label: { de: 'Schwarzes Brett mit Anpinnen, Dringend-Kennzeichen und Ungelesen-Zähler', en: 'Notice board with pinning, an urgent flag and an unread counter' }, platform: 'both' },
                ],
            },
            {
                id: 'mitteilung-gruppe',
                icon: Mail,
                title: { de: 'Mitteilung an die richtige Gruppe', en: 'Announcements to the right group' },
                text: { de: 'Verein, Abteilung, Rolle oder Einzelne, mit Empfänger-Vorschau und Planung.', en: 'Club, department, role or individuals, with recipient preview and scheduling.' },
                capabilities: [
                    { label: { de: 'Mitteilungen an Verein, Abteilung, Rolle oder Einzelne schreiben, planen und zurückziehen', en: 'Write, schedule and withdraw announcements to the club, a department, a role or individuals' }, platform: 'web' },
                    { label: { de: 'Empfänger-Vorschau und Zustell- und Lesestatus', en: 'Recipient preview and delivery and read status' }, platform: 'web' },
                ],
            },
            {
                id: 'benachrichtigungen',
                icon: Bell,
                title: { de: 'Benachrichtigungen', en: 'Notifications' },
                text: { de: 'Push mit Direkt-Link, Erinnerungen, Einstellung je Kategorie und Kanal.', en: 'Push with a direct link, reminders, settings per category and channel.' },
                capabilities: [
                    { label: { de: 'Push-Mitteilungen mit Direkt-Link auf Mitteilung oder Termin', en: 'Push notifications that open the announcement or event directly' }, platform: 'app' },
                    { label: { de: 'Erinnerungen an Termine, Rückgaben und fehlende Zusagen', en: 'Reminders for events, returns and missing answers' }, platform: 'both' },
                    { label: { de: 'Benachrichtigungen je Kategorie und Kanal einstellen, Abmeldelink in jeder optionalen Mail', en: 'Set notifications per category and channel, unsubscribe link in every optional email' }, platform: 'both' },
                    { label: { de: 'Termin absagen statt löschen, Betroffene werden benachrichtigt', en: 'Cancel an event instead of deleting it, affected people are notified' }, platform: 'both' },
                ],
            },
            {
                id: 'abstimmungen',
                icon: Vote,
                title: { de: 'Abstimmungen', en: 'Votes' },
                text: { de: 'Offen oder geheim abstimmen, mit Auszählung.', en: 'Vote openly or secretly, with counting.' },
                capabilities: [
                    { label: { de: 'Digital abstimmen, offen oder geheim, mit Auszählung', en: 'Vote digitally, open or secret, with counting' }, platform: 'both' },
                ],
            },
            {
                id: 'versammlung',
                icon: Gavel,
                title: { de: 'Versammlung & Protokoll', en: 'Assembly & minutes' },
                text: { de: 'Einladung mit Frist, Check-in, Beschlussfähigkeit und Protokoll mit Freigabe.', en: 'Invitation with a deadline, check-in, quorum and minutes with approval.' },
                capabilities: [
                    { label: { de: 'Satzungsparameter, Tagesordnung und fristgeprüfte Einladung mit Versandnachweis', en: 'Statute parameters, agenda and an invitation checked against the deadline with proof of dispatch' }, platform: 'web' },
                    { label: { de: 'Zu- und Absage, Vollmacht, Check-in und Beschlussfähigkeit live', en: 'Accept or decline, proxy, check-in and live quorum' }, platform: 'both' },
                    { label: { de: 'Protokoll mit Freigabe, Berichtigung und Export', en: 'Minutes with approval, corrections and export' }, platform: 'web' },
                    { label: { de: 'Protokolle und Amtszeit-Hinweise lesen', en: 'Read minutes and term notices' }, platform: 'app' },
                ],
            },
            {
                id: 'wahlen',
                icon: Scale,
                title: { de: 'Wahlen & Umlaufbeschlüsse', en: 'Elections & circular resolutions' },
                text: { de: 'Kandidaturen und Wahlgänge, Umlaufbeschluss wenn die Satzung es erlaubt.', en: 'Candidacies and rounds, circular resolutions if the statutes allow it.' },
                capabilities: [
                    { label: { de: 'Umlaufbeschlüsse, wenn die Satzung das erlaubt', en: 'Circular resolutions, if the statutes allow it' }, platform: 'web' },
                    { label: { de: 'Wahlen mit Kandidaturen, Wahlgängen und Amtszeit-Überwachung', en: 'Elections with candidacies, rounds and term monitoring' }, platform: 'web' },
                ],
            },
        ],
    },
    {
        id: 'dokumente',
        icon: FileText,
        title: { de: 'Dokumente & Ausweis', en: 'Documents & member card' },
        nav: { de: 'Dokumente', en: 'Documents' },
        summary: { de: 'Alles Wichtige griffbereit, auch offline.', en: 'Everything important at hand, even offline.' },
        features: [
            {
                id: 'dokumentenarchiv',
                icon: FolderOpen,
                title: { de: 'Dokumentenarchiv', en: 'Document archive' },
                text: { de: 'Ordnerrechte, Versionen, Suche und Papierkorb, dazu Satzung und Ordnungen und das Vereins-Branding.', en: 'Folder permissions, versions, search and trash, plus bylaws and rules and the club branding.' },
                capabilities: [
                    { label: { de: 'Dokumentenarchiv mit Ordnerrechten, Versionen, Suche und Papierkorb', en: 'Document archive with folder permissions, versions, search and recycle bin' }, platform: 'both' },
                    { label: { de: 'Vereinsdokumente (Satzung, Ordnungen, ...) mit Version und „gültig seit“ lesen', en: 'Read club documents (bylaws, rules, ...) with version and "valid since"' }, platform: 'both' },
                    { label: { de: 'Vereins-Branding (Logo, Farben, Briefkopf) und Speicher-Übersicht', en: 'Club branding (logo, colours, letterhead) and storage overview' }, platform: 'web' },
                ],
            },
            {
                id: 'meine-dokumente',
                icon: FileText,
                title: { de: 'Meine Dokumente', en: 'My documents' },
                text: { de: 'Persönliche Ablage, auch für Mitglieder ohne Konto.', en: 'Personal storage, also for members without an account.' },
                capabilities: [
                    { label: { de: '„Meine Dokumente“ als persönliche Ablage, auch für Mitglieder ohne Konto', en: '"My documents" as personal storage, also for members without an account' }, platform: 'both' },
                ],
            },
            {
                id: 'mitgliedsausweis',
                icon: IdCard,
                title: { de: 'Digitaler Vereinsausweis', en: 'Digital membership card' },
                text: { de: 'Ausweis mit QR-Code, druckbar als PDF.', en: 'Card with a QR code, printable as PDF.' },
                isNew: true,
                capabilities: [
                    { label: { de: 'Digitaler Mitgliedsausweis mit QR-Code und druckbarem PDF', en: 'Digital membership card with QR code and printable PDF' }, platform: 'both' },
                ],
            },
            {
                id: 'ausweis-kontrolle',
                icon: ScanLine,
                title: { de: 'Ausweis offline und Kontrolle per Scan', en: 'Offline card and check by scan' },
                text: { de: 'Ausweis auch ohne Netz in der App, Kontrolle mit der Kamera.', en: 'The card without a connection in the app, checking with the camera.' },
                capabilities: [
                    { label: { de: 'Ausweis offline in der App und Kontrolle per Kamera-Scan', en: 'Card offline in the app and checking by camera scan' }, platform: 'app' },
                ],
            },
            {
                id: 'bestaetigung',
                icon: CheckCheck,
                title: { de: 'Digitale Bestätigung', en: 'Digital confirmation' },
                text: { de: 'Bestätigungen einsammeln, mit Nachweis-PDF (keine qualifizierte Signatur).', en: 'Collect confirmations, with a proof PDF (not a qualified signature).' },
                capabilities: [
                    { label: { de: 'Digitale Bestätigung einsammeln, mit Nachweis-PDF (keine qualifizierte Signatur)', en: 'Collect digital confirmations with a proof PDF (not a qualified signature)' }, platform: 'both' },
                ],
            },
            {
                id: 'pdf-vorlagen',
                icon: FileDown,
                title: { de: 'PDF-Vorlagen', en: 'PDF templates' },
                text: { de: 'Aufnahmebeleg, Mitgliedsbestätigung, Mitgliederliste, Protokoll, Teilnehmerliste.', en: 'Admission receipt, membership confirmation, member list, minutes, participant list.' },
                capabilities: [
                    { label: { de: 'PDF: Aufnahmebeleg, Mitgliedsbestätigung, Mitgliederliste, Protokoll, Teilnehmerliste', en: 'PDF: admission receipt, membership confirmation, member list, minutes, attendee list' }, platform: 'both' },
                ],
            },
        ],
    },
    {
        id: 'aussenwirkung',
        icon: Globe,
        title: { de: 'Außenwirkung', en: 'Outreach' },
        nav: { de: 'Außenwirkung', en: 'Outreach' },
        summary: { de: 'Gefunden werden und Partner einbinden.', en: 'Be found and involve partners.' },
        features: [
            {
                id: 'vereinsseite',
                icon: Globe,
                title: { de: 'Öffentliche Vereinsseite', en: 'Public club page' },
                text: { de: 'Mit Editor und Vorschau, standardmäßig aus und jederzeit zurücknehmbar.', en: 'With an editor and preview, off by default and revocable at any time.' },
                isNew: true,
                capabilities: [
                    { label: { de: 'Öffentliche Vereinsseite mit Editor und Vorschau, standardmäßig aus und jederzeit zurücknehmbar', en: 'Public club page with editor and preview, off by default and withdrawable at any time' }, platform: 'web' },
                ],
            },
            {
                id: 'vereinssuche',
                icon: Search,
                title: { de: 'Vereinssuche', en: 'Club search' },
                text: { de: 'Suche nach Name oder Ort. Es erscheinen nur Vereine, die sich freigegeben haben.', en: 'Search by name or place. Only clubs that opted in appear.' },
                isNew: true,
                capabilities: [
                    { label: { de: 'Verein finden: Suche nach Name oder Ort, nur Vereine, die sich dafür freigegeben haben', en: 'Find a club: search by name or place, only clubs that opted in' }, platform: 'both' },
                ],
            },
            {
                id: 'anfragen',
                icon: Inbox,
                title: { de: 'Anfragen & Probetraining', en: 'Enquiries & trial sessions' },
                text: { de: 'Anfragen über die Vereinsseite mit Status, Notizen, Wartelisten und Übernahme als Mitglied ohne Konto.', en: 'Enquiries via the club page with status, notes, waiting lists and takeover as a member without an account.' },
                isNew: true,
                capabilities: [
                    { label: { de: 'Anfragen und Probetraining über die Vereinsseite, Liste mit Status und Notizen, Wartelisten, Übernahme als Mitglied ohne Konto', en: 'Enquiries and trial sessions via the club page, list with status and notes, waiting lists, conversion into a member without an account' }, platform: 'web' },
                ],
            },
            {
                id: 'sponsoren',
                icon: Handshake,
                title: { de: 'Sponsoren & Partner', en: 'Sponsors & partners' },
                text: { de: 'Verwalten, Logos auf Wunsch auf der Vereinsseite. In der App nur lesen.', en: 'Manage them, logos on the club page if wanted. Read-only in the app.' },
                isNew: true,
                capabilities: [
                    { label: { de: 'Sponsoren und Partner verwalten, Logos auf Wunsch auf der Vereinsseite', en: 'Manage sponsors and partners, logos on the club page if wanted' }, platform: 'web' },
                    { label: { de: 'Sponsorenliste für den Vorstand in der App (nur lesen)', en: 'Sponsor list for the board in the app (read only)' }, platform: 'app' },
                ],
            },
            {
                id: 'verbandsmeldung',
                icon: FileSpreadsheet,
                title: { de: 'Verbandsmeldung', en: 'Federation report' },
                text: { de: 'Meldung als CSV mit Stichtag und wählbaren Spalten.', en: 'Report as CSV with a cut-off date and selectable columns.' },
                capabilities: [
                    { label: { de: 'Verbandsmeldung als CSV mit Stichtag und wählbaren Spalten', en: 'Federation report as CSV with cut-off date and selectable columns' }, platform: 'web' },
                ],
            },
            {
                id: 'sponsoren-zugang',
                icon: UserRoundCheck,
                title: { de: 'Zugang für Sponsoren', en: 'Access for sponsors' },
                text: { de: 'Einladen, widerrufen und Einsätze freigeben. Eingeschränkter App-Zugang ohne Mitgliederdaten.', en: 'Invite, revoke and approve assignments. Restricted app access without member data.' },
                capabilities: [
                    { label: { de: 'Externe Zugänge für Sponsoren und Dienstleister einladen, widerrufen und Einsätze freigeben', en: 'Invite and revoke external access for sponsors and service providers and release assignments' }, platform: 'web' },
                    { label: { de: 'Eingeschränkter App-Zugang für Sponsoren und Dienstleister ohne Mitgliederdaten', en: 'Restricted app access for sponsors and service providers without member data' }, platform: 'app' },
                ],
            },
        ],
    },
];

/** A tile of the "Neu dazugekommen" block; links to the card `featureId` (an `isNew` card). */
export interface NewHighlight {
    featureId: string;
    icon: LucideIcon;
    title: { de: string; en: string };
    text: { de: string; en: string };
}

export const NEW_HIGHLIGHTS: NewHighlight[] = [
    {
        featureId: 'wer-hat-zeit',
        icon: Clock,
        title: { de: 'Wer hat Zeit?', en: 'Who is available?' },
        text: { de: 'Beim Planen eines Termins siehst du, wer Zeit hat.', en: 'While planning an event you see who is available.' },
    },
    {
        featureId: 'vereinsseite',
        icon: Globe,
        title: { de: 'Vereinsseite & Vereinssuche', en: 'Club page & club search' },
        text: { de: 'Öffentlich auffindbar, wenn ihr es freigebt.', en: 'Publicly findable when you allow it.' },
    },
    {
        featureId: 'sponsoren',
        icon: Handshake,
        title: { de: 'Sponsoren & Partner', en: 'Sponsors & partners' },
        text: { de: 'Verwalten und auf der Vereinsseite zeigen.', en: 'Manage them and show them on the club page.' },
    },
];
