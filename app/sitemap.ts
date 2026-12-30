import type { MetadataRoute } from 'next';
import { siteUrl } from './lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const site = siteUrl();
  if (!site) return [];
  return ['/', '/features', '/pricing', '/login'].map((path) => ({
    url: new URL(path, site).toString(),
  }));
}
