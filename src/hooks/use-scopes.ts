"use client";

import * as React from 'react';
import { getInfoUser } from '@/services/auth';

export function useScopes() {
  const [scopes, setScopes] = React.useState<string[] | undefined>(() => getInfoUser()?.scopes);

  React.useEffect(() => {
    setScopes(getInfoUser()?.scopes);
  }, []);

  return { scopes };
}


