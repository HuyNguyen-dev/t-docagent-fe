'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { getInfoUser } from '@/services/auth';
import LoadingContent from '@/components/custom/loading-content';
import { getDefaultRedirectForScopes, isRouteAllowed } from '@/components/auth/permissions';
import { User } from '@/types/auth';

interface ScopeGuardProps {
  children: React.ReactNode;
}

// Block access to routes not allowed by user's scopes
export const ScopeGuard: React.FC<ScopeGuardProps> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [checking, setChecking] = React.useState(true);
  const [allowed, setAllowed] = React.useState(true);

  React.useEffect(() => {
    const user = getInfoUser() as User | null;
    const scopes = user?.scopes;

    // No user or empty scopes => allow rendering
    if (!user || !scopes || scopes.length === 0) {
      setAllowed(true);
      setChecking(false);
      return;
    }

    const ok = isRouteAllowed(scopes, pathname);
    setAllowed(ok);

    if (!ok) {
      const redirectTo = getDefaultRedirectForScopes(scopes);
      router.replace(redirectTo);
    }

    setChecking(false);
  }, [pathname, router]);

  if (checking) {
    return <LoadingContent />;
  }

  if (!allowed) return null;

  return <>{children}</>;
};

export default ScopeGuard;


