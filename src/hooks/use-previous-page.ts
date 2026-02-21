"use client";

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export function usePreviousPageTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Don't track login page as previous page
      if (pathname !== '/login') {
        sessionStorage.setItem('previousPage', pathname);
      }
    }
  }, [pathname]);
}

export function getPreviousPage(): string | null {
  if (typeof window !== 'undefined') {
    return sessionStorage.getItem('previousPage');
  }
  return null;
}

export function clearPreviousPage(): void {
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem('previousPage');
  }
}
