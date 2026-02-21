"use client";
import React, { useState, useEffect } from "react";
import { DataTable } from "@/components/custom/tables/data-table";
import { FilterDropdownMenu } from "@/components/custom/filter-dropdown-menu";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  STATE_FILTER_OPTIONS,
  DATE_TIME_LABEL_FORMAT,
  TIME_FILTER_MAPPING,
  TIME_FILTER_OPTIONS,
} from "@/constants";
import { Search, ArrowUpDown, Calendar, Trash2 } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import useDashboardList, { useDeleteDTDashboard } from "./hooks/use-dashboad";
import { useParams } from "next/navigation";
import { Checkbox } from "@/components/ui/checkbox";
import { formatDate, isValidDateTime } from "@/utils/format-date";
import { TruncatedText } from "@/components/custom/truncated_text";
import StateStatus, { State } from "@/components/custom/state-status";
import DialogConfirm from "@/components/custom/dialog-confirm";

export default function DocumentDashboardPageAuto({
  setDtTypeName,
}: Readonly<{
  setDtTypeName: React.Dispatch<React.SetStateAction<string>>;
}>) {
  const params = useParams();

  const [visibleColumns, setVisibleColumns] = useState<string[]>([]);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const { deleteDTDashboardMutate, isPending, isSuccess } =
    useDeleteDTDashboard();
  const [isShowDialogDelete, setIsShowDialogDelete] = useState<boolean>(false);
  const id = params.id as string;
  // Use React Query to fetch data
  const {
    data: apiData,
    nameTitle,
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
    id,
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

  // Update local data when API data changes
  useEffect(() => {
    if (nameTitle) {
      setDtTypeName(nameTitle || "");
    }
  }, [nameTitle, setDtTypeName]);

  useEffect(() => {
    if (isSuccess) {
      setSelectedRows(new Set());
    }
  }, [isSuccess]);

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

  // Handle select all rows
  const handleSelectAllRows = (isSelected: boolean) => {
    if (isSelected && apiData) {
      const allRowIds = apiData.map((row) => String(row.id));
      setSelectedRows(new Set(allRowIds));
    } else {
      setSelectedRows(new Set());
    }
  };

  // Handle delete selected rows
  const handleDeleteSelected = async () => {
    if (selectedRows.size === 0) return;
    try {
      await deleteDTDashboardMutate(Array.from(selectedRows));
      setIsShowDialogDelete(false);
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  // Handle time filter changes
  const handleTimeFilterChange = (newTimeFilter: string[]) => {
    const selectedValue = newTimeFilter[0];
    if (!selectedValue) return;
    const formattedValue = TIME_FILTER_MAPPING[selectedValue];
    setTimeFilters(formattedValue);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  // Handle column visibility changes
  const handleFilterColumTableChange = (selectedColumns: string[]) => {
    if (!column_names) return;

    // Remove "All Columns" from the selection if it exists
    const filteredSelection = selectedColumns.filter(
      (col) => col !== "All Columns"
    );

    if (filteredSelection.length === 0) {
      // If no specific columns are selected, show no columns (empty array)
      setVisibleColumns([]);
      return;
    }

    const displayNameToKeyMap = Object.entries(column_names).reduce(
      (acc, [key, displayName]) => {
        if (key !== "id" && typeof displayName === "string") {
          acc[displayName] = key;
        }
        return acc;
      },
      {} as Record<string, string>
    );

    const selectedKeys = filteredSelection
      .map((displayName) => displayNameToKeyMap[displayName])
      .filter((key) => key !== undefined);
    setVisibleColumns(selectedKeys);
  };

  // Handle state filter changes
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

        if (key === "state") {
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
              const state = row.original.state as State;
              return <StateStatus state={state} />;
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
            size: 250,
          });
        } else if (key === "stage") {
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
              const stage = row.original.stage as string;
              return <StateStatus state={stage} noIcon={true} />;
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
            size: 150,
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

    if (dataColumns.length > 0) {
      const actionSelectColumns: ColumnDef<Record<string, unknown>>[] = [
        {
          id: "select",
          header: ({}) => (
            <Checkbox
              checked={
                selectedRows.size > 0 &&
                apiData?.every((row) => selectedRows.has(String(row.id)))
              }
              onCheckedChange={(value) => handleSelectAllRows(!!value)}
              aria-label="Select all"
            />
          ),
          cell: ({ row }) => (
            <Checkbox
              checked={selectedRows.has(String(row.original.id))}
              onCheckedChange={(value) =>
                handleRowSelectionChange(String(row.original.id), !!value)
              }
              aria-label="Select row"
            />
          ),
          enableSorting: false,
          enableHiding: false,
          size: 40,
        },
      ];

      return [...actionSelectColumns, ...dataColumns];
    }

    return dataColumns;
  };

  return (
    <div className="mx-auto">
      {/* Filters and Search */}
      <div className="flex flex-wrap justify-between gap-4 py-4">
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
          {/* Delete Button */}

          {selectedRows.size !== 0 && (
            <DialogConfirm
              type="delete"
              open={isShowDialogDelete}
              onOpenChange={(open) => setIsShowDialogDelete(open)}
              isLoading={isPending}
              title="Delete Dashboard"
              description="Are you sure you want to delete document?"
              confirmText="Delete"
              cancelText="Cancel"
              onCancel={() => setIsShowDialogDelete(false)}
              onConfirm={handleDeleteSelected}
              triggerElement={
                <Button
                  variant="outline"
                  size="lg"
                  disabled={isPending}
                  className="flex h-[36px] items-center gap-2">
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              }
            />
          )}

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
          <FilterDropdownMenu
            options={
              column_names
                ? [
                    "All Columns",
                    ...Object.values(column_names).filter(
                      (value): value is string =>
                        typeof value === "string" &&
                        value !== "ID" &&
                        value !== "Id"
                    ),
                  ]
                : ["All Columns"]
            }
            onFilterChange={handleFilterColumTableChange}
            label="Column"
            showXIcon={false}
          />
        </div>
      </div>
      {visibleColumns.length > 0 ? (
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
        />
      ) : (
        <div className="flex items-center justify-center h-64 text-gray-500">
          <div className="text-center">
            <p className="text-lg font-medium">No columns visible</p>
            <p className="text-sm mt-2">
              Please select at least one column to display the table
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
