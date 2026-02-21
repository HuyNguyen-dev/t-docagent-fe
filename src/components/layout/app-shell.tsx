"use client";

import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/app-sidebar";
import Header from "@/components/layout/header";
import AuthGuard from "@/components/auth/auth-guard";
import OnboardingGuard from "@/components/auth/onboarding-guard";
import { usePreviousPageTracker } from "@/hooks/use-previous-page";

interface AppShellProps {
  children: ReactNode;
  defaultOpen?: boolean;
}

export default function AppShell({ children, defaultOpen }: AppShellProps) {
  const pathname = usePathname();
  const isLoginRoute = pathname?.startsWith("/login");
  
  // Track previous page for better UX
  usePreviousPageTracker();

  if (isLoginRoute) {
    return (
      <OnboardingGuard>
        {children}
      </OnboardingGuard>
    );
  }

  return (
    <OnboardingGuard>
      <AuthGuard>
        <Header />
        <SidebarProvider className="flex flex-row sidebar-menu" defaultOpen={defaultOpen}>
          <AppSidebar collapsible="icon" className="flex-1 mt-[81px] h-[calc(100vh-81px)]" />
          <main
            id="main-scroll-container"
            className="flex-1 mt-[81px] h-[calc(100vh-81px)] overflow-y-auto overflow-x-hidden scrollbar-gutter-stable">
            {children}
          </main>
        </SidebarProvider>
      </AuthGuard>
    </OnboardingGuard>
  );
}


