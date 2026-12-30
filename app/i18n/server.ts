import { cookies, headers } from 'next/headers';
import { dict, isLang, LANG_COOKIE, pickLang, type Lang } from '.';

export async function getLang(): Promise<Lang> {
  const saved = (await cookies()).get(LANG_COOKIE)?.value;
  return isLang(saved) ? saved : pickLang((await headers()).get('accept-language'));
}

export const getDict = async () => dict[await getLang()];
