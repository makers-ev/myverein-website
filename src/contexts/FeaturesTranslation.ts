// DE/EN only for now (documented gap, same as VereinTranslation.ts/
// LegalTranslation.ts) -- spread only for de/en in LanguageContext.tsx,
// every other language falls back to English via t()'s own per-key
// fallback. The feature texts themselves live in
// app/features/builtFeaturesData.ts (DE/EN records).
type Translation = {
    de: Record<string, string>;
    en: Record<string, string>;
};

const FeaturesTranslation: Translation = {
    de: {
        'features.title-lead': 'Was MyVerein',
        'features.title-mark': 'heute schon kann',
        'features.intro': 'Sechs Bereiche für den Vereinsalltag. Verwalten und Einrichten geht oft am Computer, den Alltag erledigst du auch in der App.',
        'features.missing-title': 'Was bewusst fehlt',
        'features.missing-text': 'Die Abrechnung von Beiträgen gehört nicht zu MyVerein. Alles andere am Vereinsalltag schon.',
        'features.new-title': 'Neu dazugekommen',
        'features.new-tag': 'Neu',
        'features.new-tag-month': 'Neu · November 2026',
        'features.nav-label': 'Bereiche',
        'features.filter-label': 'Plattform',
        'features.filter-all': 'Alle',
        'features.platform.web': 'Website',
        'features.platform.app': 'App',
        'features.platform.both': 'Website & App',
        'features.status-available': 'Verfügbar',
        'features.count': '{{count}} Funktionen',
        'features.count-one': '1 Funktion',
        'features.details': 'Alle Details ({{count}})',
        'features.live-count': '{{count}} Funktionen angezeigt',
        'features.roadmap-title': 'Neugierig, was als Nächstes kommt?',
        'features.roadmap-text': 'Die Roadmap zeigt, woran wir arbeiten und was noch offen ist.',
        'features.roadmap-teaser-link': 'Roadmap ansehen',
    },
    en: {
        'features.title-lead': 'What MyVerein',
        'features.title-mark': 'can do today',
        'features.intro': 'Six areas for everyday club life. Managing and setting up often works on a computer, everyday tasks also work in the app.',
        'features.missing-title': 'What is missing on purpose',
        'features.missing-text': 'Billing of dues is not part of MyVerein. Everything else in everyday club life is.',
        'features.new-title': 'Newly added',
        'features.new-tag': 'New',
        'features.new-tag-month': 'New · November 2026',
        'features.nav-label': 'Areas',
        'features.filter-label': 'Platform',
        'features.filter-all': 'All',
        'features.platform.web': 'Website',
        'features.platform.app': 'App',
        'features.platform.both': 'Website & App',
        'features.status-available': 'Available',
        'features.count': '{{count}} features',
        'features.count-one': '1 feature',
        'features.details': 'All details ({{count}})',
        'features.live-count': '{{count}} features shown',
        'features.roadmap-title': "Curious what's coming next?",
        'features.roadmap-text': 'The roadmap shows what we are working on and what is still open.',
        'features.roadmap-teaser-link': 'See the roadmap',
    },
};

export default FeaturesTranslation;
