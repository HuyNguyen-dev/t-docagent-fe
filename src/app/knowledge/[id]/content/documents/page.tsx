"use client";

import { useState } from "react";
import { DataTable } from "@/components/custom/tables/data-table";
import { Input } from "@/components/ui/input";
import {
  Archive,
  ArrowUpDown,
  Cog,
  Ellipsis,
  FilePenLine,
  Plus,
  Search,
  Settings2,
  Trash2,
} from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { TruncatedText } from "@/components/custom/truncated_text";
import { useParams, useRouter } from "next/navigation";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  useDeleteDocumentKbId,
  useKbDocumentList,
} from "../hooks/use-kb-document";
import { formatDate } from "@/utils/format-date";
import { DATE_TIME_LABEL_FORMAT } from "@/constants";
import { formatNumber } from "@/utils/format-text";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import DialogConfirm from "@/components/custom/dialog-confirm";
import StateStatus, { State } from "@/components/custom/state-status";
import { useKnowledgeStream } from "@/app/knowledge/knowledge-stream";

export default function DocumentsPage() {
  const params = useParams();
  const id = params.id as string;
  const {
    data,
    isLoading,
    setSearchParams,
    isDebouncing,
    searchParams,
    pagination,
    setPagination,
  } = useKbDocumentList(id);
  const router = useRouter();
  const [deleteDialogStates, setDeleteDialogStates] = useState<
    Record<string, boolean>
  >({});
  const [openPopoverId, setOpenPopoverId] = useState<string | null>(null);
  const [idDelete, setIdDelete] = useState<string | null>(null);
  const { deleteDocumentKbMutate, isPending } = useDeleteDocumentKbId();
  const stateUpdates = useKnowledgeStream(id);
  const handleDeleteAgent = async (doc_id: string) => {
    try {
      await deleteDocumentKbMutate({ kb_id: String(id), doc_id }).then(() => {
        setOpenPopoverId(null);
        setDialogOpen(setDeleteDialogStates, doc_id, false);
      });
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };
  const setDialogOpen = (
    setDialog: React.Dispatch<React.SetStateAction<Record<string, boolean>>>,
    doc_id: string,
    open: boolean
  ) => {
    setIdDelete(doc_id);
    setDialog((prev) => ({
      ...prev,
      [doc_id]: open,
    }));
  };

  const isDialogOpen = (
    dialogStates: Record<string, boolean>,
    doc_id: string
  ) => {
    return dialogStates[doc_id] || false;
  };
  const columns: ColumnDef<Record<string, unknown>>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <div data-cell="select">
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
          />
        </div>
      ),
      size: 40,
      enableSorting: false,
      enableHiding: false,
    },
    {
      id: "name",
      accessorKey: "name",
      header: ({ column }) => (
        <div
          className="flex items-center"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          <span> Name</span>
          <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
        </div>
      ),
      cell: ({ row }) => (
        <TruncatedText
          text={(row.getValue("name") as string) || "--"}
          tooltipSide="top"
        />
      ),
      size: 270,
    },
    {
      id: "chunking_mode",
      accessorKey: "chunking_mode",
      header: ({ column }) => (
        <div
          className="flex items-center"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          <span>Chunking Mode</span>
          <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-1 border px-2 py-1 rounded w-max">
          <Cog className="w-4 h-4" />
          {String(row.getValue("chunking_mode"))
            .split("_")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ")}
        </div>
      ),
      size: 150,
    },
    {
      id: "words_count",
      accessorKey: "words_count",
      header: ({ column }) => (
        <div
          className="flex items-center"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          <span>Words</span>
          <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
        </div>
      ),
      cell: ({ row }) => {
        const { state, words_count } = row.original;
        return (
          <div>
            {state === "Success"
              ? formatNumber(Number(words_count))
              : "--/--"}
          </div>
        );
      },
      size: 150,
    },
    {
      id: "state",
      accessorKey: "state",
      header: ({ column }) => {
        return (
          <div
            className="flex items-center"
            onClick={() =>
              column.toggleSorting(column.getIsSorted() === "asc")
            }>
            <span>State</span>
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
      size: 150,
    },
    {
      id: "upload_time",
      accessorKey: "upload_time",
      header: ({ column }) => (
        <div
          className="flex items-center"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          <span>Upload Time</span>
          <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
        </div>
      ),
      cell: ({ row }) =>
        formatDate(
          row.getValue("upload_time") as string,
          DATE_TIME_LABEL_FORMAT
        ),
      size: 150,
    },
    {
      id: "configure",
      header: "Configure",
      cell: ({ row }) => (
        <div className="flex items-center gap-3" data-cell="configure">
          <Tooltip>
            <TooltipTrigger asChild>
              <span
                className="cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700 p-1 rounded mr-2"
                onClick={() =>
                  router.push(
                    `/knowledge/${id}/content/documents/${row.original.id}/chunk-setting`
                  )
                }>
                <Settings2 className="w-4 h-4" />
              </span>
            </TooltipTrigger>
            <TooltipContent>
              <p>Chunk settings</p>
            </TooltipContent>
          </Tooltip>

          <Popover
            open={openPopoverId === row.id}
            onOpenChange={(open) => {
              setOpenPopoverId(open ? row.id : null);
            }}>
            <PopoverTrigger asChild>
              <span className="cursor-pointer hover:bg-gray-200 p-1 rounded mr-2">
                <Ellipsis className="w-4 h-4" />
              </span>
            </PopoverTrigger>

            <PopoverContent
              align="end"
              sideOffset={4}
              className="w-36 p-2 bg-white border border-gray-200 shadow-md rounded-md"
              onInteractOutside={(e) => e.preventDefault()}
              onOpenAutoFocus={(e) => e.preventDefault()}
              onCloseAutoFocus={(e) => e.preventDefault()}>
              <div
                className="space-y-1 text-sm"
                data-cell="configure"
                onClick={(e) => e.stopPropagation()}>

                <button disabled
                 className="gap-2 items-center flex w-full text-left px-2 py-1 rounded hover:bg-[#eaecf0] hover:dark:bg-[#666] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                  <Archive size={14} />
                  Archive
                </button>
                <button
                  onClick={() => {
                    setOpenPopoverId(null);
                    setDialogOpen(
                      setDeleteDialogStates,
                      String(row.original?.id),
                      true
                    );
                  }}
                  className="flex items-center w-full gap-2 hover:bg-red-50 dark:hover:bg-red-900/30 px-2 py-1 rounded cursor-pointer"
                  data-cell="configure">
                  <Trash2 className="w-4 h-4 text-red-600" />
                  <div className="text-sm font-semibold text-red-600">
                    Delete
                  </div>
                </button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      ),
      enableSorting: false,
      enableHiding: false,
      size: 120,
    },
  ];
  return (
    <div className="mx-auto">
      <h1 className="text-xl font-bold">Documents</h1>
      <p className="text-sm text-gray-500 mt-1">
        All files of the Knowledge are shown here, and the entire Knowledge can
        be linked to DocAgent citations or indexed via the Chat plugin.
        <span className="text-primary cursor-pointer"> Learn more</span>
      </p>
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
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <FilePenLine className="w-5 h-5" />
            Metadata
          </Button>
          <Button onClick={() => router.push(`/knowledge/${id}/add-file`)}>
            <Plus className="w-5 h-5" />
            Add File
          </Button>
        </div>
        {isDebouncing && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
            <div className="animate-spin h-4 w-4 border-2 border-gray-400 border-t-transparent rounded-full"></div>
          </div>
        )}
      </div>

      {/* Professional Data Table with Server-Side Pagination */}
      <DataTable
        columns={columns}
        data={(data?.items || []).map(item => ({
          ...item,
          state: stateUpdates[item.id]?.status ?? item.state,
        }))}
        onRowClick={(row) => {
          router.push(
            `/knowledge/${id}/content/documents/${row.original.id}/chunk-details`
          );
        }}
        isLoading={isLoading}
        showPagination={true}
        loadingRowsCount={pagination.pageSize}
        pagination={pagination}
        setPagination={setPagination}
        manualPagination={true}
        pageCount={data?.metadata?.total_pages || 1}
      />
      <DialogConfirm
        type="delete"
        open={isDialogOpen(deleteDialogStates, String(idDelete))}
        onOpenChange={(open) =>
          setDialogOpen(setDeleteDialogStates, String(idDelete), open)
        }
        isLoading={isPending}
        title="Are you sure Delete?"
        description="If you need to resume processing later, you will continue from where you left off"
        confirmText="OK"
        cancelText="Cancel"
        onCancel={() => {
          setDialogOpen(setDeleteDialogStates, String(idDelete), isPending);
        }}
        onConfirm={() => handleDeleteAgent(String(idDelete))}
      />
    </div>
  );
}
