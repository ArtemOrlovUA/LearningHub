/** Public address of the site, for links in search results and previews. */
export function siteUrl() {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (!site) return undefined;
  return new URL(site.startsWith('http') ? site : `https://${site}`);
}
