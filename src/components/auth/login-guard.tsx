"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated } from "@/services/auth";
import { getPreviousPage, clearPreviousPage } from "@/hooks/use-previous-page";
import LoadingContent from "../custom/loading-content";

interface LoginGuardProps {
  children: React.ReactNode;
}

export default function LoginGuard({ children }: LoginGuardProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      const authenticated = isAuthenticated();
      setIsAuth(authenticated);
      
      if (authenticated) {
        // If already authenticated, redirect to previous page or home
        const previousPage = getPreviousPage();
          
        if (previousPage && previousPage !== '/login' && previousPage !== window.location.pathname) {
          // Clear the stored page and redirect to it
          clearPreviousPage();
          router.replace(previousPage);
        } else {
          // No previous page or previous page was login, redirect to home
          router.replace("/home");
        }
      }
      
      setIsLoading(false);
    };

    // Add a small delay to ensure localStorage is updated
    const timer = setTimeout(checkAuth, 100);
    
    return () => clearTimeout(timer);
  }, [router]);

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingContent />
      </div>
    );
  }

  // If authenticated, return null (will redirect to previous page or home)
  if (isAuth) {
    return null;
  }

  // If not authenticated, render login page
  return <>{children}</>;
}
