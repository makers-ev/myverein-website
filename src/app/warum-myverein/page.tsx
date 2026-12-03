import { connection } from 'next/server';

import { createSiteMetadata } from '@/seo/createSiteMetadata';
import { title, url, keywords } from '../../../project.config.json';

import WhyPageContent from './WhyPageContent';

export const metadata = createSiteMetadata({
    title: `Warum MyVerein - ${title}`,
    description: 'Warum MyVerein: eine Plattform für Vorstand und Mitglieder, ein Zugang für mehrere Vereine und ein ehrlicher Vergleich mit anderen Lösungen.',
    url: `${url}/warum-myverein`,
    keywords: [...keywords, 'warum myverein', 'vereinssoftware vergleich', 'vereinsverwaltung'],
});

export default async function WhyPage() {
    // Forces dynamic rendering so the proxy's per-request CSP nonce applies -- see login-signup/page.tsx.
    await connection();

    return <WhyPageContent />;
}
