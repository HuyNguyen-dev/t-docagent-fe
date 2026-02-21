import { ApiError } from "@/lib/axios";
import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import {
  getLicenseStatus,
} from "@/services/auth";
import {
  LicenseStatusResponse,
} from "@/types/auth";
import { useQuery } from "@tanstack/react-query";
import dayjs from "@/utils/dayjs";
import { useState, useEffect } from "react";

export function useAboutUs() {
  const { data, isLoading } = useQuery<
    LicenseStatusResponse,
    ApiError
  >({
    queryKey: [QUERY_KEY.GET_LICENSE_STATUS],
    queryFn: async () => {
      const response = await getLicenseStatus();
      return response.data;
    },
    staleTime: 0, // Always consider data stale to ensure fresh data
    refetchOnWindowFocus: true, // Refetch when window gains focus
    refetchOnMount: true, // Always refetch when component mounts
  });

  const [realTimeDaysRemaining, setRealTimeDaysRemaining] = useState(0);

  // Calculate real-time days remaining
  useEffect(() => {
    
    const calculateRealTimeDays = () => {
      if (!data?.expiry_date) {
        setRealTimeDaysRemaining(0);
        return;
      }
      const daysDiff = dayjs.utc(data.expiry_date).diff(dayjs.utc(), "day");
      setRealTimeDaysRemaining(daysDiff);
    };

    // Calculate immediately
    calculateRealTimeDays();

    // Update every minute (60000ms)
    const interval = setInterval(() => {
      calculateRealTimeDays();
    }, 60000);

    return () => {
      clearInterval(interval);
    };
  }, [data?.expiry_date]);

  return {
    data,
    isLoading,
    realTimeDaysRemaining,
  };
}
