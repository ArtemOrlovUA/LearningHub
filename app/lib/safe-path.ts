/** Only a path inside this site is allowed after sign-in: `//evil.com` and `/\evil.com` are not. */
export function safePath(next: string | null | undefined, fallback = '/learn'): string {
  if (!next || !next.startsWith('/') || /^\/[/\\]/.test(next) || /[\u0000-\u001f\\]/.test(next)) {
    return fallback;
  }
  return next;
}
