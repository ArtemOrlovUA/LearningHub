'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/** A short message at the top of the screen: `[toast, say]`. */
export function useToast() {
  const [text, setText] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const say = useCallback((message: string) => {
    clearTimeout(timer.current);
    setText(message);
    timer.current = setTimeout(() => setText(''), 3500);
  }, []);

  const toast = <div role="status">{text && <p className="toast">{text}</p>}</div>;
  return [toast, say] as const;
}
