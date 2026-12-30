import { AccountProvider } from '@/app/_components/account';
import Shell from '@/app/_components/Shell';
import { toCode } from '@/app/lib/errors';
import { getUser } from '@/app/lib/session';
import { getUsage } from '@/app/lib/usage';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  // without the limits the pages still work, and the server checks them again anyway
  const usage = user
    ? await getUsage(user.uid).catch((error) => {
        toCode('layout', error);
        return null;
      })
    : null;

  return (
    <AccountProvider user={user && { name: user.name, email: user.email }} usage={usage}>
      <Shell>{children}</Shell>
    </AccountProvider>
  );
}
