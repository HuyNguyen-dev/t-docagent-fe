"use client";

import * as React from "react";
import {
  ColumnDef,
  ColumnFiltersState,
  Row,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { HasId } from "@/types/document-type";
import {
  DEFAULT_COLUMN_HEADER,
  DEFAULT_LOADING_ROWS_COUNT,
  PAGE_SIZE_OPTIONS,
} from "@/constants";
import { useSmartLoading } from "@/hooks/use-smart-loading";

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  showPagination?: boolean;
  pageSizeOptions?: number[];
  columnFilters?: ColumnFiltersState;
  setSelectedIds?: (ids: number[]) => void;
  onRowClick?: (row: Row<TData>) => void
  onSelectedRowsChange?: (selectedRowsCount: number) => void;
  // Server-side pagination props
  manualPagination?: boolean;
  pageCount?: number;
  onPaginationChange?: (pageIndex: number, pageSize: number) => void;
  isLoading?: boolean;
  loadingRowsCount?: number;
  loadingColumnsCount?: number;
  resetSelectionTrigger?: number; // Add prop to trigger selection reset
  pagination?: {
    pageIndex: number;
    pageSize: number;
  };
  setPagination?: (pagination: { pageIndex: number; pageSize: number }) => void;
}

// Loading skeleton component
const LoadingSkeleton = ({ width = "100%" }: { width?: string }) => (
  <div
    className="animate-pulse bg-gray-200 h-4 rounded"
    style={{
      width,
      animationDuration: "2s", // Slow down the pulse animation
    }}
  />
);

// Loading header component
const LoadingHeader = ({ columnsCount }: { columnsCount: number }) => (
  <TableRow className="hover:bg-transparent text-sm">
    {Array.from({ length: columnsCount }).map((_, index) => (
      <TableHead
        key={index}
        className="sticky top-0 left-0 z-20 bg-white border-b px-4 py-2 font-semibold whitespace-normal break-words">
        {index === 0 ? (
          <LoadingSkeleton width="16px" />
        ) : (
          <LoadingSkeleton width={`${Math.random() * 60 + 40}%`} />
        )}
      </TableHead>
    ))}
  </TableRow>
);

// Loading row component
const LoadingRow = ({ columnsCount }: { columnsCount: number }) => (
  <TableRow className="bg-white">
    {Array.from({ length: columnsCount }).map((_, index) => (
      <TableCell key={index} className="py-4">
        {index === 0 ? (
          <LoadingSkeleton width="16px" />
        ) : (
          <LoadingSkeleton width={`${Math.random() * 40 + 60}%`} />
        )}
      </TableCell>
    ))}
  </TableRow>
);

export function DataTable<TData, TValue>({
  columns,
  data,
  showPagination = true,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
  columnFilters = [],
  onSelectedRowsChange,
  setSelectedIds,
  manualPagination = false,
  pageCount,
  isLoading = false,
  loadingRowsCount = DEFAULT_LOADING_ROWS_COUNT,
  loadingColumnsCount = DEFAULT_COLUMN_HEADER,
  resetSelectionTrigger,
  pagination,
  setPagination,
  onRowClick
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [rowSelection, setRowSelection] = React.useState({});
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  // const [pagination, setPagination] = React.useState({
  //   pageIndex: 0,
  //   pageSize: defaultPageSize,
  // });

  const { shouldShowLoading } = useSmartLoading({
    isLoading,
    minimumLoadingTime: 2000, // 2 seconds
  });

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination
      ? (updaterOrValue) => {
        if (typeof updaterOrValue === "function") {
          // updaterOrValue is an updater function
          setPagination(updaterOrValue(table.getState().pagination));
        } else {
          // updaterOrValue is a value
          setPagination(updaterOrValue);
        }
      }
      : undefined,
    ...(manualPagination && {
      manualPagination: true,
      pageCount: pageCount ?? -1,
    }),
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      pagination,
    },
  });

  // Reset row selection when trigger changes
  React.useEffect(() => {
    if (resetSelectionTrigger !== undefined) {
      setRowSelection({});
    }
  }, [resetSelectionTrigger]);

  const selectedRowsCount = table.getFilteredSelectedRowModel().rows.length;
  const totalRowsCount = table.getFilteredRowModel().rows.length;

  React.useEffect(() => {
    const selectedCount = table.getFilteredSelectedRowModel().rows.length;
    onSelectedRowsChange?.(selectedCount);
  }, [rowSelection, onSelectedRowsChange, table]);

  React.useEffect(() => {
    const selected = table
      .getFilteredSelectedRowModel()
      .rows.map((row) => (row.original as HasId).id);
    setSelectedIds?.(selected);
  }, [rowSelection, setSelectedIds, table]);
  const skeletonColumnsCount = columns.length || loadingColumnsCount;

  return (
    <div className="space-y-4">
      {/* Table Section */}
      <div className="rounded-md border bg-white shadow-sm overflow-x-auto max-w-full">
        <Table className="border-collapse border-spacing-0 w-full table-fixed">
          <TableHeader>
            {shouldShowLoading ? (
              // Loading header
              <LoadingHeader columnsCount={skeletonColumnsCount} />
            ) : (
              // Real header
              table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id} className="hover:bg-transparent text-sm sticky top-0 z-10 left-0" >
                  {hg.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      colSpan={header.colSpan}
                      className="bg-white border-b px-4 py-2 font-semibold whitespace-normal break-words"
                      style={{
                        width: header.getSize(),
                        minWidth: header.column.columnDef.minSize,
                        maxWidth: header.column.columnDef.maxSize,
                      }}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                    </TableHead>
                  ))}
                </TableRow>
              ))
            )}
          </TableHeader>
          <TableBody>
            {shouldShowLoading ? (
              // Loading body
              Array.from({ length: loadingRowsCount }).map((_, index) => (
                <LoadingRow
                  key={`loading-${index}`}
                  columnsCount={skeletonColumnsCount}
                />
              ))
            ) : table.getRowModel().rows?.length ? (
              // Data rows
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  onClick={
                    onRowClick
                      ? (e) => {
                        if (
                          (e.target as HTMLElement).closest('[data-cell="select"]') ||
                          (e.target as HTMLElement).closest('[data-cell="configure"]')
                        ) {
                          return
                        }
                        onRowClick(row)
                      }
                      : undefined
                  }
                  className={`hover:bg-gray-50/50 transition-colors bg-white ${onRowClick && "hover:bg-gray-100 data-[state=selected]:bg-gray-100 cursor-pointer"}`}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} style={{
                      width: cell.column.getSize(),
                      minWidth: cell.column.columnDef.minSize,
                      maxWidth: cell.column.columnDef.maxSize,
                    }}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              // Empty state
              <TableRow className="bg-white text-sm">
                <TableCell
                  colSpan={skeletonColumnsCount}
                  className="text-center text-muted-foreground">
                  No results found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Section */}
      {showPagination && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                Rows per page:
              </span>
              <select
                value={table.getState().pagination.pageSize}
                onChange={(e) => {
                  table.setPageSize(Number(e.target.value));
                }}
                disabled={isLoading}
                className="h-8 w-14 pr-6 pl-2 rounded border border-gray-300 text-sm bg-white appearance-none hover:border-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                  backgroundPosition: "right 4px center",
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "16px",
                }}>
                {pageSizeOptions.map((pageSize) => (
                  <option key={pageSize} value={pageSize}>
                    {pageSize}
                  </option>
                ))}
              </select>
            </div>
            <div className="text-sm text-muted-foreground">
              {shouldShowLoading ? (
                <LoadingSkeleton width="120px" />
              ) : (
                <>
                  {selectedRowsCount > 0 && (
                    <span className="font-medium text-foreground">
                      {selectedRowsCount}
                    </span>
                  )}
                  {selectedRowsCount > 0 && " of "}
                  <span className="font-medium text-foreground">
                    {totalRowsCount}
                  </span>
                  {" row(s)"}
                  {selectedRowsCount > 0 && " selected"}
                </>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage() || isLoading}
              className="cursor-pointer flex items-center px-2 py-1 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </button>

            <span className="text-sm text-muted-foreground px-2">
              {shouldShowLoading ? (
                <LoadingSkeleton width="80px" />
              ) : (
                <>
                  Page{" "}
                  <span className="font-medium">
                    {table.getState().pagination.pageIndex + 1}
                  </span>{" "}
                  of{" "}
                  <span className="font-medium">
                    {table.getPageCount().toLocaleString()}
                  </span>
                </>
              )}
            </span>

            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage() || isLoading}
              className="cursor-pointer flex items-center px-2 py-1 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
