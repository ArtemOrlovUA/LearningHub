'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Usage } from '@/app/lib/plans';

export interface Person {
  name: string;
  email: string;
}

interface Account {
  /** null for a guest */
  user: Person | null;
  /** null for a guest or when the limits did not load */
  usage: Usage | null;
  setUsage: (usage: Usage) => void;
}

const Context = createContext<Account>({ user: null, usage: null, setUsage: () => {} });

export function AccountProvider({
  user,
  usage,
  children,
}: Pick<Account, 'user' | 'usage'> & { children: ReactNode }) {
  // the server sends the limits once, and every generation answers with fresh ones
  const [fresh, setUsage] = useState<Usage | null>(null);
  return <Context value={{ user, usage: fresh ?? usage, setUsage }}>{children}</Context>;
}

export const useAccount = () => useContext(Context);
