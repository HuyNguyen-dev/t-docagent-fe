"use client";

import { useOnBoardingStatus } from "@/app/login/hooks/use-auth";
import LoadingContent from "../custom/loading-content";
import InitialSetupForm from "./initial-setup-form";

interface OnboardingGuardProps {
  children: React.ReactNode;
}

export default function OnboardingGuard({ children }: OnboardingGuardProps) {
  const { isLoading, requiresOnboarding } = useOnBoardingStatus();

  // Show loading while checking onboarding status
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingContent />
      </div>
    );
  }

  // Show setup form only when onboarding is required and there's no owner
  if (requiresOnboarding) {
    return <InitialSetupForm />;
  }

  // Otherwise render children
  return <>{children}</>;
}
