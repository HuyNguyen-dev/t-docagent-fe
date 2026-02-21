"use client";

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogTitle,
} from "@/components/ui/dialog";
import { FC, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  ArrowUpDown,
  Calendar,
  Search,
  SquareArrowOutUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { DataTable } from "@/components/custom/tables/data-table";
import { Input } from "@/components/ui/input";
import {
  TIME_FILTER_OPTIONS,
  STATE_FILTER_OPTIONS,
  DATE_TIME_LABEL_FORMAT,
  TIME_FILTER_MAPPING,
} from "@/constants";
import { PaymentRemittanceDetail } from "@/types/agent-payment-remittance";
import { ColumnDef } from "@tanstack/react-table";
import useDashboardList from "@/app/documents/[id]/content/dashboard/hooks/use-dashboad";
import StateStatus from "@/components/custom/state-status";
import { TruncatedText } from "@/components/custom/truncated_text";
import { isValidDateTime, formatDate } from "@/utils/format-date";
import { Checkbox } from "@/components/ui/checkbox";
import DocumentDetailDialog from "@/components/custom/dialog-detail-document-view";
import { CreateConversationRequest } from "@/types/agent";
import { FilterDropdownMenu } from "@/components/custom/filter-dropdown-menu";

const SearchDocumentDialog: FC<PaymentRemittanceDetail> = ({
  id_agt,
  dt_id,
  open,
  onOpenChange,
  onCreateWorkItem,
}) => {
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [dwiId, setDwiId] = useState<string>("");
  const [visibleColumns, setVisibleColumns] = useState<string[]>([]);
  const [resetSelectionTrigger, setResetSelectionTrigger] = useState<number>(0); // To trigger selection reset
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());

  // Use React Query to fetch data
  const {
    data: apiData,
    metadata,
    column_names,
    isLoading,
    setTimeFilters,
    setStateFilters,
    setSearchParams,
    searchParams,
    isDebouncing,
    pagination,
    setPagination,
  } = useDashboardList({
    id: dt_id || "",
  });
  // Initialize visible columns when column_names changes
  useEffect(() => {
    if (column_names) {
      const allColumns = Object.keys(column_names).filter(
        (key) => key !== "id"
      );
      setVisibleColumns(allColumns);
    }
  }, [column_names]);

  // Handle select all rows
  const handleSelectAllRows = (isSelected: boolean) => {
    if (isSelected && apiData && apiData.length > 0) {
      const allRowIds = apiData.map((row) => String(row.id));
      setSelectedRows(new Set(allRowIds));
    } else {
      setSelectedRows(new Set());
    }
  };

  // Handle row selection
  const handleRowSelectionChange = (rowId: string, isSelected: boolean) => {
    setSelectedRows((prev) => {
      const newSet = new Set(prev);
      if (isSelected) {
        newSet.add(rowId);
      } else {
        newSet.delete(rowId);
      }
      return newSet;
    });
  };

  // Handle time filter changes
  const handleTimeFilterChange = ([selectedValue]: string[]) => {
    if (!selectedValue) return;
    setTimeFilters(TIME_FILTER_MAPPING[selectedValue]);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleStateFilterChange = (newStateFilter: string[]) => {
    setStateFilters(newStateFilter);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  // Generate columns dynamically based on column_names from API
  const generateDynamicColumns = (): ColumnDef<Record<string, unknown>>[] => {
    const dataColumns: ColumnDef<Record<string, unknown>>[] = [];

    if (column_names) {
      const sortableKeys = ["state", "stage"];
      Object.entries(column_names).forEach(([key, displayName]) => {
        if (key === "id" || !visibleColumns.includes(key)) {
          return;
        }

        if (key === "state" || key === "stage") {
          dataColumns.push({
            id: key,
            accessorKey: key,
            header: ({ column }) => {
              return (
                <div
                  className="flex items-center cursor-pointer"
                  onClick={() =>
                    column.toggleSorting(column.getIsSorted() === "asc")
                  }>
                  <TruncatedText
                    text={String(displayName)}
                    className="mr-2"
                    tooltipSide="top"
                  />
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </div>
              );
            },
            cell: ({ row }) => {
              const value = row.original[key];
              return (
                <StateStatus state={value as string} noIcon={key === "stage"} />
              );
            },
            filterFn: (row, columnId, filterValues) => {
              const rowValue = row.getValue(columnId) as string;
              // If filterValues is an array, check if row value is included
              if (Array.isArray(filterValues)) {
                return filterValues.includes(rowValue);
              }
              // Fallback for other filter types
              return String(rowValue)
                .toLowerCase()
                .includes(String(filterValues).toLowerCase());
            },
            size: key === "stage" ? 150 : 250,
          });
        } else if (key === "created_at") {
          dataColumns.push({
            id: key,
            accessorKey: key,
            header: ({ column }) => {
              return (
                <div
                  className="flex items-center cursor-pointer"
                  onClick={() =>
                    column.toggleSorting(column.getIsSorted() === "asc")
                  }>
                  <Calendar className="h-4 w-4 mr-2" />
                  <div className="truncate">
                    <TruncatedText
                      text={String(displayName)}
                      tooltipSide="top"
                    />
                  </div>
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </div>
              );
            },
            cell: ({ row }) => {
              const value = row.original[key];
              const formattedValue = isValidDateTime(value as string | Date)
                ? formatDate(value as string, DATE_TIME_LABEL_FORMAT)
                : (value as string) || "--";
              return <TruncatedText text={formattedValue} tooltipSide="top" />;
            },
            size: 200,
          });
        } else if (key === "last_run") {
          dataColumns.push({
            id: key,
            accessorKey: key,
            header: ({ column }) => {
              return (
                <div
                  className="flex items-center cursor-pointer"
                  onClick={() =>
                    column.toggleSorting(column.getIsSorted() === "asc")
                  }>
                  <TruncatedText
                    text={String(displayName)}
                    className="mr-2"
                    tooltipSide="top"
                  />
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </div>
              );
            },
            cell: ({ row }) => {
              const value = row.original[key];
              const formattedValue = isValidDateTime(value as string | Date)
                ? formatDate(value as string, DATE_TIME_LABEL_FORMAT)
                : (value as string) || "--";
              return <TruncatedText text={formattedValue} tooltipSide="top" />;
            },
            size: 200,
          });
        } else if (key === "doc_name") {
          dataColumns.push({
            id: key,
            accessorKey: key,
            header: ({ column }) => {
              return (
                <div
                  className="flex items-center cursor-pointer"
                  onClick={() =>
                    column.toggleSorting(column.getIsSorted() === "asc")
                  }>
                  <TruncatedText
                    text={String(displayName)}
                    className="mr-2"
                    tooltipSide="top"
                  />
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </div>
              );
            },
            cell: ({ row }) => {
              const value = row.original[key];
              return (
                <div
                  className="flex items-center gap-2 cursor-pointer"
                  onClick={() => {
                    setDwiId(String(row.original.id));
                    setIsDialogOpen(true);
                  }}>
                  <TruncatedText
                    text={(value as string) || "--"}
                    className="mr-1 max-w-[140px] truncate"
                    tooltipSide="top"
                  />

                  <SquareArrowOutUpRight size={16} />
                </div>
              );
            },
            size: 200,
            ...(sortableKeys.includes(key) && { enableSorting: true }),
          });
        } else if (key === "df_name") {
          dataColumns.push({
            id: key,
            accessorKey: key,
            header: () => {
              return (
                <div className="flex items-center cursor-pointer">
                  <TruncatedText
                    text={String(displayName)}
                    className="mr-2"
                    tooltipSide="top"
                  />
                </div>
              );
            },
            cell: ({ row }) => {
              const value = row.original[key];
              return (
                <div className="flex items-center gap-2 cursor-pointer">
                  <TruncatedText
                    text={(value as string) || "--"}
                    className="mr-1 "
                    tooltipSide="top"
                  />
                </div>
              );
            },
            size: 200,
            ...(sortableKeys.includes(key) && { enableSorting: true }),
          });
        } else {
          // General column for other keys
          dataColumns.push({
            id: key,
            accessorKey: key,
            header: ({ column }) => {
              return (
                <div
                  className="flex items-center cursor-pointer"
                  onClick={() =>
                    column.toggleSorting(column.getIsSorted() === "asc")
                  }>
                  <TruncatedText
                    text={String(displayName)}
                    className="mr-2"
                    tooltipSide="top"
                  />
                  <ArrowUpDown className="ml-2 h-4 w-4" />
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
            size: 200,
            ...(sortableKeys.includes(key) && { enableSorting: true }),
          });
        }
      });
    }
    const actionSelectColumns: ColumnDef<Record<string, unknown>>[] = [
      {
        id: "select",
        header: () => (
          <Checkbox
            checked={
              apiData &&
              apiData.length > 0 &&
              selectedRows.size > 0 &&
              apiData.every((row) => selectedRows.has(String(row.id)))
            }
            onCheckedChange={(value) => handleSelectAllRows(!!value)}
            aria-label="Select all"
          />
        ),
        cell: ({ row }) => {
          return (
            <Checkbox
              checked={selectedRows.has(String(row.original.id))}
              onCheckedChange={(value) =>
                handleRowSelectionChange(String(row.original.id), !!value)
              }
              aria-label="Select row"
            />
          );
        },
        size: 40,
      },
    ];

    return [...actionSelectColumns, ...dataColumns];
  };
  const handleCreateWI = async () => {
    if (isCreating) return;
    try {
      setIsCreating(true);
      const data: CreateConversationRequest = {
        agent_id: id_agt || "",
        dwi_ids: Array.from(selectedRows),
      };
      await onCreateWorkItem(data);
      setSelectedRows(new Set());
      setResetSelectionTrigger((prev) => prev + 1);
      onOpenChange?.(false);
    } catch (error) {
      console.error("Failed to create work item:", error);
    } finally {
      setIsCreating(false);
    }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogOverlay
        className={cn("fixed inset-0 z-50 bg-black/50 pointer-events-none")}
      />
      <DialogContent className="sm:max-w-[95vw] sm:max-h-[95vh] p-0">
        <DialogHeader className="px-6 pt-3 pb-1">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-semibold">
              Search Documents
            </DialogTitle>
          </div>
        </DialogHeader>
        <div className="mx-auto w-[calc(100vw-120px)] px-5">
          {/* Filters and Search */}
          <div className="flex flex-wrap justify-between gap-4 mb-5">
            <div className="flex items-center gap-4">
              <FilterDropdownMenu
                options={TIME_FILTER_OPTIONS}
                onFilterChange={handleTimeFilterChange}
                label="Time"
              />
              <FilterDropdownMenu
                options={STATE_FILTER_OPTIONS}
                onFilterChange={handleStateFilterChange}
                label="State"
              />
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 size-4" />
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
            </div>
          </div>
          {visibleColumns.length > 0 ? (
            <div className="content-document-table h-[72vh]">
              <DataTable
                columns={column_names ? generateDynamicColumns() : []}
                data={apiData || []}
                showPagination={true}
                isLoading={isLoading}
                loadingRowsCount={pagination.pageSize}
                pagination={pagination}
                setPagination={setPagination}
                manualPagination={true}
                pageCount={metadata?.total_pages || 1}
                resetSelectionTrigger={resetSelectionTrigger}
              />
              {isDialogOpen && (
                <DocumentDetailDialog
                  id={dwiId}
                  open={isDialogOpen}
                  onOpenChange={setIsDialogOpen}
                />
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center flex-1 text-gray-500 h-[72vh]">
              <div className="text-center">
                <p className="text-lg font-medium">No columns visible</p>
                <p className="text-sm mt-2">
                  Please select at least one column to display the table
                </p>
              </div>
            </div>
          )}
        </div>
        <DialogFooter className="px-6 pb-4 pt-2">
          <Button
            className="flex items-center"
            onClick={handleCreateWI}
            disabled={isCreating || selectedRows.size <= 0}>
            {isCreating && (
              <svg
                className="animate-spin mr-2 h-4 w-4 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
              </svg>
            )}
            Create Work Item <ArrowRight size={15} />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SearchDocumentDialog;
