/** Text typed on the landing page waits under this key in localStorage until /learn picks it up. */
export const DRAFT_KEY = 'lh-draft';

export function saveDraft(text: string) {
  try {
    if (text.trim()) localStorage.setItem(DRAFT_KEY, text.trim());
  } catch {
    // storage can be turned off: the person types the text again
  }
}
