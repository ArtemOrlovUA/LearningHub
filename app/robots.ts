import type { MetadataRoute } from 'next';
import { siteUrl } from './lib/site';

export default function robots(): MetadataRoute.Robots {
  const site = siteUrl();
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/learn', '/my-flashcards', '/my-quizzes', '/quiz/', '/account'],
    },
    sitemap: site && new URL('/sitemap.xml', site).toString(),
  };
}
