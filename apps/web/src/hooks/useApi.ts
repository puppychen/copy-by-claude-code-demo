'use client';

import { useSession } from 'next-auth/react';
import { useCallback } from 'react';

export function useApi() {
  const { data: session } = useSession();
  const token = session?.user?.accessToken || '';

  const withToken = useCallback(
    <T extends unknown[], R>(
      apiFunction: (token: string, ...args: T) => Promise<R>
    ) => {
      return (...args: T) => apiFunction(token, ...args);
    },
    [token]
  );

  return {
    token,
    isAuthenticated: !!token,
    withToken,
  };
}
