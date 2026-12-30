import { AccountProvider } from '@/app/_components/account';
import Shell from '@/app/_components/Shell';
import { toCode } from '@/app/lib/errors';
import { toPerson } from '@/app/lib/person';
import { getSession } from '@/app/lib/session';
import { getUsage } from '@/app/lib/usage';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { supabase, user } = await getSession();
  // without the limits the pages still work, and the server checks them again anyway
  const usage = user
    ? await getUsage(supabase, user.id).catch((error) => {
        toCode('layout', error);
        return null;
      })
    : null;

  return (
    <AccountProvider user={user ? toPerson(user) : null} usage={usage}>
      <Shell>{children}</Shell>
    </AccountProvider>
  );
}
