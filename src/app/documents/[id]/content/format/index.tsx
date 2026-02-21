"use client";

import { useState, useEffect } from "react";
import { DataTable } from "@/components/custom/tables/data-table";
import { Input } from "@/components/ui/input";
import {
  // ArrowDown,
  ArrowRight,
  // ArrowUp,
  ArrowUpDown,
  Calendar,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import FormatsDetailDialog from "./components/configure-document-format";
import CreateNewDocumentFormat from "./components/add-document-format";
import { useParams } from "next/navigation";
import { ListDocumentFormatItem } from "@/types/document-format";
import { DATE_TIME_LABEL_FORMAT } from "@/constants";
import {
  useCreateDocumentFormat,
  useDeleteDtFormatById,
  useFormatList,
} from "./hooks/use-formats";
import { formatDate } from "@/utils/format-date";
import { Checkbox } from "@/components/ui/checkbox";
import DialogConfirm from "@/components/custom/dialog-confirm";
import { TruncatedText } from "@/components/custom/truncated_text";
import StateStatus from "@/components/custom/state-status";

export default function FormatContentPageAuto({
  setDtTypeName,
}: Readonly<{
  setDtTypeName: React.Dispatch<React.SetStateAction<string>>;
}>) {
  const params = useParams();
  const id = params.id as string;
  const [showConfigureDialog, setShowConfigureDialog] =
    useState<boolean>(false);
  const [selectedFormat, setSelectedFormat] =
    useState<ListDocumentFormatItem | null>(null);
  const [showCreateNewFormModal, setShowCreateNewFormModal] =
    useState<boolean>(false);
  const [isAdd, setIsAdd] = useState<boolean>(false);
  const [resetSelectionTrigger, setResetSelectionTrigger] = useState<number>(0); // To trigger selection reset
  // Use React Query to fetch data with pagination
  const {
    data,
    isLoading,
    setSearchParams,
    isDebouncing,
    searchParams,
    pagination,
    setPagination,
  } = useFormatList(id);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [isShowDialogDelete, setIsShowDialogDelete] = useState<boolean>(false);
  useEffect(() => {
    if (data) {
      setDtTypeName(data.dt_name || "");
    }
  }, [data, setDtTypeName]);

  // Delete document format by ID
  const { deleteDtFormatByIdMutate, isPending: isDeletePending } =
    useDeleteDtFormatById();

  const handleUpdate = (row: Record<string, unknown>) => {
    setIsAdd(false);
    setShowConfigureDialog(true);
    setSelectedFormat(row as unknown as ListDocumentFormatItem);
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

  // Handle select all rows
  const handleSelectAllRows = (isSelected: boolean) => {
    if (isSelected && data?.items && data.items.length > 0) {
      const allRowIds = data.items.map((row) => String(row.id));
      setSelectedRows(new Set(allRowIds));
    } else {
      setSelectedRows(new Set());
    }
  };
  // Handle delete selected rows
  const handleDeleteSelected = async () => {
    if (selectedRows.size === 0) return;

    try {
      await deleteDtFormatByIdMutate(Array.from(selectedRows));
      setSelectedRows(new Set());
      setIsShowDialogDelete(false);
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  const handleRemoveDtFormatById = async (id: string) => {
    try {
      await deleteDtFormatByIdMutate([id]);
      setSelectedRows((prev) => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });

      setResetSelectionTrigger((prev) => prev + 1);
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  const handleAddFormat = () => {
    setShowCreateNewFormModal(true);
  };

  const {
    createDTFormatMutate,
    isPending,
    documentFormatId,
  } = useCreateDocumentFormat();

  const handleSubmit = (documentName: string, uploadedFile: File) => {
    setIsAdd(true);
    createDTFormatMutate({
      dfFile: uploadedFile,
      dtId: id,
      dfName: documentName,
    }).then(() => {
      setShowConfigureDialog(true);
    });
  };
  // Generate columns dynamically based on column_names from API
  const generateDynamicColumns = (): ColumnDef<Record<string, unknown>>[] => {
    const dataColumns: ColumnDef<Record<string, unknown>>[] = [];

    if (data?.column_names) {
      // Generate columns for data fields (excluding 'id')
      Object.entries(data?.column_names).forEach(([key, displayName]) => {
        if (key !== "id") {
          if (key === "state") {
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
                    <TruncatedText text={displayName} tooltipSide="top" />
                    <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
                  </div>
                );
              },
              cell: ({ row }) => {
                const value = row.original[key];
                return <StateStatus state={value as string} noIcon={true} />;
              },
              size: 150,
            });
          } else if (key === "created_at" || key === "last_updated") {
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
                return formatDate(value as string, DATE_TIME_LABEL_FORMAT);
              },
              size: 150,
            });
          } else {
            // Exclude id column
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
              size: 300,
            });
          }
        }
      });
    }

    // Add action select columns
    const actionSelectColumns: ColumnDef<Record<string, unknown>>[] = [
      {
        id: "select",
        header: () => (
          <Checkbox
            checked={
              data?.items &&
              data.items.length > 0 &&
              selectedRows.size > 0 &&
              data.items.every((row) => selectedRows.has(String(row.id)))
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
        size: 40,
      },
    ];

    // Add action columns
    const actionColumns: ColumnDef<Record<string, unknown>>[] = [
      {
        id: "configure",
        header: "Configure",
        cell: ({ row }) => (
          <Button
            type="button"
            variant="outline"
            onClick={() => handleUpdate(row.original)}>
            Update
            <ArrowRight className="h-4 w-4" />
          </Button>
        ),
        enableSorting: false,
        enableHiding: false,
        size: 120,
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          return (
            <DialogConfirm
              type="delete"
              isLoading={isDeletePending}
              title="Delete Format"
              description="Are you sure you want to delete this format in this document?"
              confirmText="Delete"
              cancelText="Cancel"
              onConfirm={() =>
                handleRemoveDtFormatById(row.original.id as string)
              }
              triggerElement={
                <Button variant="outline">
                  <Trash2 className="h-4 w-4" />
                </Button>
              }
            />
          );
        },
        size: 80,
      },
    ];

    return [...actionSelectColumns, ...dataColumns, ...actionColumns];
  };

  return (
    <div className="mx-auto">
      {/* Search Section */}
      <div className="flex justify-between items-center py-4">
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
        <div className="flex gap-2">
          {selectedRows.size !== 0 && (
            <DialogConfirm
              type="delete"
              open={isShowDialogDelete}
              onOpenChange={(open) => setIsShowDialogDelete(open)}
              isLoading={isDeletePending}
              title="Delete Format"
              description="Are you sure you want to delete document format?"
              confirmText="Delete"
              cancelText="Cancel"
              onCancel={() => setIsShowDialogDelete(false)}
              onConfirm={handleDeleteSelected}
              triggerElement={
                <Button
                  variant="outline"
                  disabled={isDeletePending}
                  className="flex items-center gap-2">
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              }
            />
          )}
          <Button onClick={handleAddFormat}>
            <Plus />
            Add Format
          </Button>
        </div>
      </div>

      {/* Professional Data Table with Server-Side Pagination */}
      <DataTable
        columns={data?.column_names ? generateDynamicColumns() : []}
        data={(data?.items || []).map((item) => ({ ...item }))}
        showPagination={true}
        isLoading={isLoading}
        loadingRowsCount={pagination.pageSize}
        pagination={pagination}
        setPagination={setPagination}
        manualPagination={true}
        pageCount={data?.metadata?.total_pages || 1}
        resetSelectionTrigger={resetSelectionTrigger} // Add reset selection trigger
      />

      <FormatsDetailDialog
        open={showConfigureDialog}
        onOpenChange={setShowConfigureDialog}
        loadingContent={isPending}
        documentFormatName={selectedFormat?.name}
        documentFormatId={isAdd ? documentFormatId : selectedFormat?.id}
        isAdd={isAdd}
      />

      <CreateNewDocumentFormat
        onSubmit={handleSubmit}
        openModal={showCreateNewFormModal}
        onOpenChange={setShowCreateNewFormModal}
        documentFormatId={id}
      />
    </div>
  );
}
