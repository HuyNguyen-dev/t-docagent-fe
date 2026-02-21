import { useRef, useState, useEffect } from "react";

interface UseSmartLoadingOptions {
  isLoading: boolean;
  minimumLoadingTime?: number; // in milliseconds, default 2000ms (2s)
}

interface UseSmartLoadingReturn {
  shouldShowLoading: boolean;
}

/**
 * Hook to manage smart loading - only show loading when API call takes 2s or more
 * This helps avoid loading flash that's too fast and annoying for users
 */
export function useSmartLoading({
  isLoading,
  minimumLoadingTime = 2000, // 2 seconds default
}: UseSmartLoadingOptions): UseSmartLoadingReturn {
  const [shouldShowLoading, setShouldShowLoading] = useState(false);
  const loadingStartTimeRef = useRef<number | null>(null);
  const showLoadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isLoading) {
      // Record the start time of loading
      loadingStartTimeRef.current = Date.now();
      
      // Set timeout to show loading after minimumLoadingTime
      showLoadingTimeoutRef.current = setTimeout(() => {
        // Only show loading if still loading
        if (isLoading) {
          setShouldShowLoading(true);
        }
      }, minimumLoadingTime);
    } else {
      // API call completed
      if (showLoadingTimeoutRef.current) {
        // If timeout hasn't triggered yet, clear it
        clearTimeout(showLoadingTimeoutRef.current);
        showLoadingTimeoutRef.current = null;
      }
      
      // Reset loading state
      setShouldShowLoading(false);
      loadingStartTimeRef.current = null;
    }

    // Cleanup function
    return () => {
      if (showLoadingTimeoutRef.current) {
        clearTimeout(showLoadingTimeoutRef.current);
        showLoadingTimeoutRef.current = null;
      }
    };
  }, [isLoading, minimumLoadingTime]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (showLoadingTimeoutRef.current) {
        clearTimeout(showLoadingTimeoutRef.current);
      }
    };
  }, []);

  return {
    shouldShowLoading,
  };
} 