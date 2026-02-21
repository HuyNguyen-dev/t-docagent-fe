"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { isAuthenticated, removeInfoUser, removeToken } from "@/services/auth";
import LoadingContent from "../custom/loading-content";

interface AuthGuardProps {
  children: React.ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuth, setIsAuth] = useState(false);

  const pathname = usePathname();
  const isLoginPage = pathname === "/login";

  useEffect(() => {
    const checkAuth = () => {
      const authenticated = isAuthenticated();
      setIsAuth(authenticated);

      if (!authenticated && !isLoginPage) {
        removeToken();
        removeInfoUser();
        router.replace("/login");
      }

      setIsLoading(false);
    };

    // Add a small delay to ensure localStorage is updated
    const timer = setTimeout(checkAuth, 100);

    return () => clearTimeout(timer);
  }, [router, isLoginPage]);

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingContent />
      </div>
    );
  }

  // If not authenticated and not on login page, return null (will redirect to login)
  if (!isAuth && !isLoginPage) {
    return null;
  }

  // If on login page, always render children regardless of auth status
  if (isLoginPage) {
    return <>{children}</>;
  }

  // If authenticated, render children
  return <>{children}</>;
}
