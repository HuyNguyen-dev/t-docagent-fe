import { useQuery } from "@tanstack/react-query";
import QUERY_KEY from "@/lib/tanstack-query/query-keys";
import { AxiosError } from "axios";
import { useState } from "react";
import dayjs from "@/utils/dayjs";
import { useDebounce } from "@/utils/debounce";
import { META_DATA } from "@/constants";
import { getListAuditLogs } from "@/services/audit-logs";
import { ListAuditLogsResponse } from "@/types/audit-logs";

export function useListAuditLogs() {
  const [searchParams, setSearchParams] = useState<string>("");
  const debouncedSearchParams = useDebounce(searchParams, 500);
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [statusCode, setStatusCode] = useState<string>("");
  const [pagination, setPagination] = useState<{
    pageIndex: number;
    pageSize: number;
  }>({
    pageIndex: META_DATA.DEFAULT_PAGE - 1,
    pageSize: META_DATA.DEFAULT_PAGE_SIZE,
  });

  const { data, isLoading } = useQuery<ListAuditLogsResponse, AxiosError>({
    queryKey: [
      QUERY_KEY.GET_LIST_AUDIT_LOGS,
      debouncedSearchParams,
      startDate,
      endDate,
      statusCode,
      pagination.pageIndex + 1,
      pagination.pageSize,
    ],
    queryFn: async () => {
      const response = await getListAuditLogs(
        pagination.pageIndex + 1,
        pagination.pageSize,
        debouncedSearchParams,
        startDate ? dayjs(startDate).startOf("day").toISOString() : "",
        endDate ? dayjs(endDate).endOf("day").toISOString() : "",
        statusCode,
      );
      return response.data;
    },
  });

  return {
    data,
    isLoading,
    searchParams,
    setSearchParams,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    statusCode,
    setStatusCode,
    isDebouncing: searchParams !== debouncedSearchParams,
    pagination,
    setPagination,
  };
}