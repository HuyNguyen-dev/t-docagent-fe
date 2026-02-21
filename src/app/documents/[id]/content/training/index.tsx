"use client";
import React, { JSX, useCallback, useEffect, useRef, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/custom/tables/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  TIME_FILTER_OPTIONS,
  STATE_FILTER_OPTIONS,
  META_DATA,
  DATE_TIME_LABEL_FORMAT,
  TIME_FILTER_MAPPING,
  DOWNLOAD_TYPE,
} from "@/constants";
import {
  Search,
  Ellipsis,
  Download,
  CheckCircle,
  Circle,
  RotateCw,
  SquareArrowOutUpRight,
  ArrowUpDown,
  Calendar,
  FileText,
  Columns3,
} from "lucide-react";
import DocumentDetailDialog from "@/components/custom/dialog-detail-document-view";
import { useParams } from "next/navigation";
import {
  useDownloadFileWI,
  useTrainingList,
  useUpdateDtTrainingState,
} from "./hooks/use-training";
import { formatDate } from "@/utils/format-date";
import { Checkbox } from "@/components/ui/checkbox";
import { TruncatedText } from "@/components/custom/truncated_text";
import { API_URL } from "@/constants/api-url";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DropdownMenuItem } from "@radix-ui/react-dropdown-menu";
import StateStatus, { State } from "@/components/custom/state-status";
import { FilterDropdownMenu } from "@/components/custom/filter-dropdown-menu";
import { getToken } from "@/services/auth";
import { fetchEventSource } from "@microsoft/fetch-event-source";

const options = [
  {
    label: "Retrain",
    value: "Retrain",
    icon: <RotateCw className="w-4 h-4" />,
  },
  { label: "Ignore", value: "Ignore", icon: <Circle className="w-4 h-4" /> },
  {
    label: "Approve",
    value: "Activated",
    icon: <CheckCircle className="w-4 h-4" />,
  },
];

const TrainingContentAuto = ({
  setDtTypeName,
}: Readonly<{
  setDtTypeName: React.Dispatch<React.SetStateAction<string>>;
}>) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedRowsCount, setSelectedRowsCount] = useState(0);
  const [selectedDfIds, setSelectedDfIds] = useState<number[]>([]);
  const [selectedDwiIds, setSelectedDwiIds] = useState<string[]>([]);
  const [dwiId, setDwiId] = useState<string>("");
  const [openDropdown, setOpenDropdown] = useState<boolean>(false);
  const [stateUpdates, setStateUpdates] = useState<Record<string, string>>({});
  const controllerRef = useRef<AbortController | null>(null);
  const params = useParams();
  const id = params.id as string;

  // Use React Query to fetch data
  const {
    data,
    isLoading,
    setTimeFilters,
    setStateFilters,
    setSearchParams,
    searchParams,
    isDebouncing,
    pagination,
    setPagination,
  } = useTrainingList({
    id,
  });
  const { downloadFile, isLoadingFile } = useDownloadFileWI();
  const { updateDtTrainingStateMutate } = useUpdateDtTrainingState();
  const handleDownload = useCallback(
    (type: string) => {
      if (!selectedDwiIds) return;
      try {
        downloadFile({ type, dwi_ids: selectedDwiIds.map(String) });
        setOpenDropdown(false);
      } catch (error) {
        console.error(`Download ${type} failed:`, error);
      }
    },
    [selectedDwiIds, downloadFile]
  );

  const handleDownloadFile = () => handleDownload(DOWNLOAD_TYPE.SOURCE);
  const handleDownloadContent = () => handleDownload(DOWNLOAD_TYPE.CONTENT);
  const handleDownloadLogs = () => handleDownload(DOWNLOAD_TYPE.LOGS);

  useEffect(() => {
    if (controllerRef.current || !id) return;

    const token = getToken();
    const controller = new AbortController();
    controllerRef.current = controller;

    fetchEventSource(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}${API_URL.DOCUMENT_TYPE.ITEM}/${id}/${API_URL.DOCUMENT_TYPE.TRAINING_STATE}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "text/event-stream",
        },
        signal: controller.signal,
        openWhenHidden: true,

        onmessage(event) {
          try {
            const update = JSON.parse(event.data);
            if (update && update.dwi && update.state) {
              setStateUpdates((prev) => ({
                ...prev,
                [update.dwi]: update.state,
              }));
            }
          } catch (error) {
            console.error("❌ Failed to parse SSE data", error);
          }
        },

        onerror(err) {
          console.error("❌ SSE connection error:", err);
        },
      }
    );

    return () => {
      controller.abort();
      controllerRef.current = null;
    };
  }, [id]);

  useEffect(() => {
    if (data) {
      setDtTypeName(data.dt_name || "");
    }
  }, [data, setDtTypeName]);

  // Handle time filter changes
  const handleTimeFilterChange = (newTimeFilter: string[]) => {
    const selectedValue = newTimeFilter[0];
    if (!selectedValue) return;
    const formattedValue = TIME_FILTER_MAPPING[selectedValue];
    setTimeFilters(formattedValue);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  // Handle state filter changes
  const handleStateFilterChange = (newStateFilter: string[]) => {
    setStateFilters(newStateFilter);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleSelectAction = (label: string) => {
    updateDtTrainingStateMutate({
      state: label,
      df_ids: selectedDfIds.map(String),
    });
  };

  // Function to handle individual df_id selection
  const handleDfIdToggle = (dfId: number, dwiIdRaw: string | string[], isSelected: boolean) => {
    const dwiIdArr = Array.isArray(dwiIdRaw) ? dwiIdRaw.map(String) : [String(dwiIdRaw)];
    setSelectedDfIds((prev) => {
      if (isSelected) {
        return prev.includes(dfId) ? prev : [...prev, dfId];
      } else {
        return prev.filter((id) => id !== dfId);
      }
    });
    setSelectedDwiIds((prev) => {
      if (isSelected) {
        return [...prev, ...dwiIdArr.filter(id => !prev.includes(id))];
      } else {
        return prev.filter(id => !dwiIdArr.includes(id));
      }
    });
  };

  // Function to handle select all df_ids
  const handleSelectAllDfIds = (isSelectAll: boolean) => {
    if (isSelectAll) {
      const allDfIds = (data?.items || [])
        .map((item) => item.df_id as number)
        .filter((dfId) => dfId !== undefined);
      setSelectedDfIds(allDfIds);
      const allDwiIds = (data?.items || [])
        .map((item) => item.id)
        .flat()
        .map((id) => String(id));
      setSelectedDwiIds(allDwiIds);
    } else {
      setSelectedDfIds([]);
      setSelectedDwiIds([]);
    }
  };
  useEffect(() => {
    setSelectedRowsCount(selectedDfIds.length);
  }, [selectedDfIds]);
  const generateDynamicColumns = (): ColumnDef<Record<string, unknown>>[] => {
    const dataColumns: ColumnDef<Record<string, unknown>>[] = [];

    if (data?.column_names) {
      Object.entries(data?.column_names).forEach(([key, displayName]) => {
        switch (key) {
          case "df_id":
          case "id":
            break;
          case "doc_name":
            dataColumns.push({
              id: key,
              accessorKey: key,
              header: ({ column }) => {
                return (
                  <div
                    className="flex items-center gap-2"
                    onClick={() =>
                      column.toggleSorting(column.getIsSorted() === "asc")
                    }>
                    <TruncatedText
                      text={displayName || "--"}
                      className="mr-2"
                      tooltipSide="top"
                    />
                    <ArrowUpDown className="h-4 w-4 cursor-pointer" />
                  </div>
                );
              },
              cell: ({ row }) => {
                return (
                  <div
                    className="flex items-center gap-2 cursor-pointer"
                    onClick={() => {
                      setDwiId(String(row.original.id));
                      setIsDialogOpen(true);
                    }}>
                    <TruncatedText
                      text={(row.original?.[key] as string) || "--"}
                      className="mr-1 "
                      tooltipSide="top"
                    />

                    <SquareArrowOutUpRight
                      size={16}
                      className="flex-shrink-0"
                    />
                  </div>
                );
              },
              size: 200,
            });
            break;
          case "training_status":
          case "stage":
            dataColumns.push({
              id: key,
              accessorKey: key,
              header: ({ column }) => {
                return (
                  <div
                    className="flex items-center"
                    onClick={() =>
                      column.toggleSorting(column.getIsSorted() === "asc")
                    }>
                    <TruncatedText text={displayName} tooltipSide="top" />
                    <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
                  </div>
                );
              },
              cell: ({ row }) => {
                const value = row.original[key] as string;
                return <StateStatus state={value} noIcon={true} />;
              },
              filterFn: (row, columnId, filterValue) => {
                if (!filterValue || filterValue.length === 0) {
                  return true;
                }
                const rowValue = String(row.getValue(columnId));
                return filterValue.includes(rowValue);
              },
              size: 150,
            });
            break;
          case "state":
            dataColumns.push({
              id: key,
              accessorKey: key,
              header: ({ column }) => {
                return (
                  <div
                    className="flex items-center"
                    onClick={() =>
                      column.toggleSorting(column.getIsSorted() === "asc")
                    }>
                    <TruncatedText text={displayName} tooltipSide="top" />
                    <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
                  </div>
                );
              },
              cell: ({ row }) => {
                const state = row.original.state as State;
                return <StateStatus state={state} />;
              },
              filterFn: (row, columnId, filterValue) => {
                if (!filterValue || filterValue.length === 0) {
                  return true;
                }
                const rowValue = String(row.getValue(columnId));
                return filterValue.includes(rowValue);
              },
              size: 200,
            });
            break;
          case "created_at":
          case "last_run":
            dataColumns.push({
              id: key,
              accessorKey: key,
              header: ({ column }) => {
                return (
                  <div
                    className="flex items-center"
                    onClick={() =>
                      column.toggleSorting(column.getIsSorted() === "asc")
                    }>
                    <Calendar className="h-4 w-4 mr-2" />
                    <div className="truncate mr-2">{displayName}</div>
                    <ArrowUpDown className="h-4 w-4 cursor-pointer" />
                  </div>
                );
              },
              cell: ({ row }) => {
                const value = row.original[key];
                return formatDate(value as string, DATE_TIME_LABEL_FORMAT);
              },
              size: 150,
            });
            break;
          default:
            dataColumns.push({
              id: key,
              accessorKey: key,
              header: ({ column }) => {
                return (
                  <div
                    className="flex items-center"
                    onClick={() =>
                      column.toggleSorting(column.getIsSorted() === "asc")
                    }>
                    <TruncatedText
                      text={displayName || "--"}
                      className="mr-2"
                      tooltipSide="top"
                    />
                    <ArrowUpDown className="h-4 w-4 cursor-pointer" />
                  </div>
                );
              },
              cell: ({ row }) => {
                const value = row.original[key];
                return (
                  <TruncatedText
                    text={(value as string) || "--"}
                    tooltipSide="top"
                  />
                );
              },
              size: 150,
            });
            break;
        }
      });
    }

    const actionSelectColumns: ColumnDef<Record<string, unknown>>[] = [
      {
        id: "df_id",
        accessorKey: "df_id",
        header: () => {
          const allDfIds = (data?.items || [])
            .map((item) => item.df_id as number)
            .filter((dfId) => dfId !== undefined);
          const isAllSelected =
            allDfIds.length > 0 &&
            allDfIds.every((dfId) => selectedDfIds.includes(dfId));
          const isSomeSelected = selectedDfIds.length > 0 && !isAllSelected;

          return (
            <Checkbox
              checked={isAllSelected || (isSomeSelected && "indeterminate")}
              onCheckedChange={(value) => handleSelectAllDfIds(!!value)}
              aria-label="Select all"
            />
          );
        },
        cell: ({ row }) => {
          const dfId = row.getValue("df_id") as number;
          const dwiId = row.original.id as string[];
          return (
            <Checkbox
              checked={selectedDfIds.includes(dfId)}
              onCheckedChange={(value) => handleDfIdToggle(dfId, dwiId, !!value)}
              aria-label="Select row"
            />
          );
        },
        size: 40,
      },
    ];

    return [...actionSelectColumns, ...dataColumns];
  };
  const renderDownloadItem = useCallback(
    (
      icon: JSX.Element,
      title: string,
      description: string,
      onClick: () => void
    ) => (
      <DropdownMenuItem
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onClick();
          setOpenDropdown(false);
        }}
        className="flex items-center gap-3 p-3 rounded-md hover:bg-muted cursor-pointer"
      >
        {icon}
        <div className="flex flex-col">
          <span className="font-medium text-sm">{title}</span>
          <span className="text-xs text-muted-foreground">{description}</span>
        </div>
      </DropdownMenuItem>
    ),
    []
  );

  return (
    <div className="mx-auto">
      {/* Filters and Controls */}
      <div className="flex flex-wrap justify-between gap-4 py-4 ">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search..."
              value={searchParams}
              onChange={(e) => setSearchParams(e.target.value)}
              className="pl-10"
            />
            {isDebouncing && (
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                <div className="animate-spin h-4 w-4 border-2 border-gray-400 border-t-transparent rounded-full"></div>
              </div>
            )}
          </div>
          <FilterDropdownMenu
            options={TIME_FILTER_OPTIONS}
            onFilterChange={handleTimeFilterChange}
          />
          <FilterDropdownMenu
            options={STATE_FILTER_OPTIONS}
            onFilterChange={handleStateFilterChange}
            label="State"
          />
        </div>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                disabled={selectedRowsCount === 0}
                variant="outline"
                size="icon">
                <Ellipsis className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="p-0 overflow-visible" sideOffset={5}>
              {options.map((option, index) => (
                <DropdownMenuItem
                  key={index}
                  onClick={() => handleSelectAction(option.value)}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer transition-colors">
                  {option.icon}
                  {option.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu open={openDropdown} onOpenChange={setOpenDropdown}>
            <DropdownMenuTrigger asChild>
              <Button loading={isLoadingFile} disabled={isLoadingFile || selectedRowsCount === 0}>
                Download <Download />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-72 p-2 z-50 bg-white border rounded-xl mt-1 overflow-visible mr-7"
              align="start"
              side="bottom"
            >
              {renderDownloadItem(
                <FileText size={20} />,
                "Source PDF",
                "Download Source PDF of Document",
                handleDownloadFile
              )}
              {renderDownloadItem(
                <Columns3 size={20} />,
                "Extract Content",
                "Download Extract of Document",
                handleDownloadContent
              )}
              {renderDownloadItem(
                <Columns3 size={20} />,
                "Logs",
                "Download Extract of Document",
                handleDownloadLogs
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        columns={data?.column_names ? generateDynamicColumns() : []}
        data={(data?.items || []).map((item) => {
          const updatedState = stateUpdates[item.id as string];
          return updatedState ? { ...item, state: updatedState } : item;
        })}
        showPagination={true}
        isLoading={isLoading}
        loadingRowsCount={pagination.pageSize}
        manualPagination={true}
        onSelectedRowsChange={setSelectedRowsCount}
        pageCount={data?.metadata?.total_pages || META_DATA.DEFAULT_PAGE}
        pagination={pagination}
        setPagination={setPagination}
      />
      <DocumentDetailDialog
        id={dwiId}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
      />
    </div>
  );
};

export default TrainingContentAuto;
