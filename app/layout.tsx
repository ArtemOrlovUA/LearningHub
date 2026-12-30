import type { Metadata, Viewport } from 'next';
import { Geologica } from 'next/font/google';
import { getLang, getDict } from './i18n/server';
import { I18nProvider } from './i18n/provider';
import { siteUrl } from './lib/site';
import './globals.css';

const geologica = Geologica({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-geologica',
  display: 'swap',
});

export const viewport: Viewport = { themeColor: '#111112', colorScheme: 'dark' };

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = await getDict();
  return {
    metadataBase: siteUrl(),
    title: { default: meta.title, template: '%s | LearningHub' },
    description: meta.description,
    openGraph: {
      type: 'website',
      siteName: 'LearningHub',
      title: meta.title,
      description: meta.description,
    },
    twitter: { card: 'summary_large_image' },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang} className={geologica.variable} data-scroll-behavior="smooth">
      <body>
        <I18nProvider initial={lang}>{children}</I18nProvider>
      </body>
    </html>
  );
}
