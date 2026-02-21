"use client";

import { ArrowUpDown, CalendarIcon, TextSearch } from "lucide-react";
import { DataTable } from "@/components/custom/tables/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { Input } from "@/components/ui/input";
import { useListAuditLogs } from "./hooks/use-audit-logs";
import { ItemAuditLogsResponse } from "@/types/audit-logs";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { TruncatedText } from "@/components/custom/truncated_text";
import { DATE_FORMAT } from "@/constants";
import { formatDate, userTimeZone } from "@/utils/format-date";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import dayjs from "@/utils/dayjs";
import { Status, StatusBadge } from "@/utils/status-badge";

const columns: ColumnDef<ItemAuditLogsResponse>[] = [
  {
    accessorKey: "timestamp",
    header: ({ column }) => {
      return (
        <div
          className="flex items-center"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Timestamp
          <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
        </div>
      );
    },
    cell: ({ row }) => {
      const timestamp = row.original.timestamp;
      const userTime = dayjs.utc(timestamp).tz(userTimeZone).format();
      return <div>{userTime}</div>;
    },
    size: 200,
  },
  {
    accessorKey: "auth_type",
    header: ({ column }) => {
      return (
        <div
          className="flex items-center"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Auth
          <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
        </div>
      );
    },
    cell: ({ row }) => <div>{row.original.auth_type}</div>,
    size: 80,
  },
  {
    accessorKey: "user_id",
    header: ({ column }) => {
      return (
        <div
          className="flex items-center"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          User ID
          <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
        </div>
      );
    },
    cell: ({ row }) => TruncatedText({ text: row.original.user_id }),
    size: 200,
  },
  {
    accessorKey: "token_id",
    header: ({ column }) => {
      return (
        <div
          className="flex items-center"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Token ID
          <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
        </div>
      );
    },
    cell: ({ row }) => TruncatedText({ text: row.original.token_id || "-" }),
    size: 200,
  },
  {
    accessorKey: "endpoint",
    header: ({ column }) => {
      return (
        <div
          className="flex items-center"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Endpoint
          <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
        </div>
      );
    },
    cell: ({ row }) => TruncatedText({ text: row.original.endpoint || "-" }),
    size: 200,
  },
  {
    accessorKey: "method",
    header: ({ column }) => {
      return (
        <div
          className="flex items-center"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Method
          <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
        </div>
      );
    },
    cell: ({ row }) => <div>{row.original.method ? StatusBadge({ status: row.original.method as Status }) : "-"}</div>,
    size: 120,
  },
  {
    accessorKey: "ip_address",
    header: ({ column }) => {
      return (
        <div
          className="flex items-center"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          IP Address
          <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
        </div>
      );
    },
    cell: ({ row }) => <div>{row.original.ip_address || "-"}</div>,
    size: 150,
  },
  {
    accessorKey: "status_code",
    header: ({ column }) => {
      return (
        <div
          className="flex items-center"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Status
          <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
        </div>
      );
    },
    cell: ({ row }) => (
      <div>
          {row.original.status_code ? StatusBadge({ status: row.original.status_code.toString()  as Status }) : "-"}
      </div>
    ),
    size: 100,
  },
  {
    accessorKey: "risk_level",
    header: ({ column }) => {
      return (
        <div
          className="flex items-center"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Risk
          <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
        </div>
      );
    },
    cell: ({ row }) => <div>{row.original.risk_level ? StatusBadge({ status: row.original.risk_level as Status }) : "-"}</div>,
    size: 100,
  },
];
export default function AuditLogsPage() {
  const {
    data,
    isLoading,
    setPagination,
    pagination,
    setSearchParams,
    searchParams,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    statusCode,
    setStatusCode,
    isDebouncing,
  } = useListAuditLogs();

  return (
    <div className="container mx-auto w-full p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-center">
        <div className="flex flex-col items-center gap-2 w-full">
          <div className="flex items-center gap-2">
            <TextSearch size={40} strokeWidth={2} color="#1a5c78" />
            <div className="text-4xl font-bold text-gray-800 dark:text-gray-300">
              Audit Log Management
            </div>
          </div>
          <div className="text-gray-600 dark:text-gray-500">
            Track and monitor all security and operational events.
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-3"></div>

      {/* Title + Action */}
      <div className="flex flex-wrap gap-4 items-center">
        <div className="flex flex-col gap-2">
          <Label>Search</Label>
          <div className="relative">
            <Input
              placeholder="Search by Endpoint, Token ID, User ID, IP Address"
              value={searchParams}
              onChange={(e) => {
                setSearchParams(e.target.value);
                setPagination((prev) => ({ ...prev, pageIndex: 0 }));
              }}
              className="w-80"
            />
            {isDebouncing && (
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                <div className="animate-spin h-4 w-4 border-2 border-gray-400 border-t-transparent rounded-full"></div>
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Label>Status Code</Label>
          <Select
            value={statusCode || "all"}
            onValueChange={(value) => {
              setStatusCode(value === "all" ? "" : value);
              setPagination((prev) => ({ ...prev, pageIndex: 0 }));
            }}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="All Status Codes" />
            </SelectTrigger>
            <SelectContent className="overflow-visible">
              <SelectItem value="all">All Status Codes</SelectItem>
              <SelectItem value="200">200</SelectItem>
              <SelectItem value="201">201</SelectItem>
              <SelectItem value="400">400</SelectItem>
              <SelectItem value="401">401</SelectItem>
              <SelectItem value="403">403</SelectItem>
              <SelectItem value="404">404</SelectItem>
              <SelectItem value="405">405</SelectItem>
              <SelectItem value="500">500</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-4">
          <div className="flex flex-col gap-2">
            <Label>From</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-[240px] pl-3 text-left font-normal",
                    !startDate && "text-muted-foreground"
                  )}>
                  {startDate ? (
                    formatDate(startDate, DATE_FORMAT)
                  ) : (
                    <span>Pick start date</span>
                  )}
                  <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={startDate}
                  onSelect={(date) => {
                    setStartDate(date);
                    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
                  }}
                  disabled={(date) =>
                    date > new Date() || date < new Date("1900-01-01")
                  }
                  captionLayout="dropdown"
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="flex flex-col gap-2">
            <Label>To</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-[240px] pl-3 text-left font-normal",
                    !endDate && "text-muted-foreground"
                  )}>
                  {endDate ? (
                    formatDate(endDate, DATE_FORMAT)
                  ) : (
                    <span>Pick end date</span>
                  )}
                  <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={endDate}
                  onSelect={(date) => {
                    setEndDate(date);
                    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
                  }}
                  disabled={(date) =>
                    date > new Date() || date < new Date("1900-01-01")
                  }
                  captionLayout="dropdown"
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label className="opacity-0">Actions</Label>
          <Button
            variant="outline"
            onClick={() => {
              setStartDate(undefined);
              setEndDate(undefined);
              setStatusCode("");
              setSearchParams("");
            }}
            className="px-4">
            Clear All Filters
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <DataTable
        data={data?.items || []}
        columns={columns}
        showPagination={true}
        isLoading={isLoading}
        loadingRowsCount={pagination.pageSize}
        pagination={pagination}
        setPagination={setPagination}
        manualPagination={true}
        pageCount={data?.metadata?.total_pages || 1}
      />
    </div>
  );
}
