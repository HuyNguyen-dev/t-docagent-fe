"use client";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FC, useEffect, useMemo, useState, useCallback, JSX } from "react";
import { TrainingDetail } from "@/types/document-type";
import { Button } from "@/components/ui/button";
import { Columns3, Download, FileText } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@radix-ui/react-dropdown-menu";
import LoadingContent from "./loading-content";
import { useDocumentWorkItem, useDownloadFileWI } from "@/app/documents/[id]/content/training/hooks/use-training";
import { formatDate } from "@/utils/format-date";
import { DATE_TIME_FORMAT, DOWNLOAD_TYPE } from "@/constants";
import FilePreview from "./file-preview";

export const BASIC_KEYS = ["format_name", "format_state", "last_run", "first_added"] as const;

export const Item = ({ label, value }: { label: string; value: string }) => (
  <div className="grid grid-cols-2 gap-4 text-base/7">
    <div className="font-semibold text-gray-900 break-words">{label}</div>
    <div className="text-gray-800 dark:text-gray-300 break-words">{value}</div>
  </div>
);

const DocumentDetailDialog: FC<TrainingDetail> = ({ open, onOpenChange, id }) => {
  const [fileUrl, setFileUrl] = useState<string | null>("");
  const [openDropdown, setOpenDropdown] = useState<boolean>(false);
  const [openTable, setOpenTable] = useState<boolean>(false);
  const { data, isLoadingWIById } = useDocumentWorkItem(id, open);
  const { downloadFile, isLoadingFile } = useDownloadFileWI();

  useEffect(() => {
    if (data?.item?.doc_uri) {
      setFileUrl(String(data.item.doc_uri));
    }
  }, [data]);

  const handleDownload = useCallback(
    (type: string) => {
      if (!id) return;
      try {
        downloadFile({ type, dwi_ids: [id] });
        setOpenDropdown(false);
      } catch (error) {
        console.error(`Download ${type} failed:`, error);
      }
    },
    [id, downloadFile]
  );

  const handleDownloadFile = () => handleDownload(DOWNLOAD_TYPE.SOURCE);
  const handleDownloadContent = () => handleDownload(DOWNLOAD_TYPE.CONTENT);
  const handleDownloadLogs = () => handleDownload(DOWNLOAD_TYPE.LOGS);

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

  const documentFields = useMemo(() => {
    if (!data?.data_keys || !data?.item) return null;

    const basicItems = BASIC_KEYS.map((key) => (
      <Item
        key={key}
        label={data.data_keys[key] ?? key}
        value={
          key.includes("last") || key.includes("first")
            ? formatDate(data.item[key] as string, DATE_TIME_FORMAT)
            : String(data.item[key] ?? "--")
        }
      />
    ));

    const extraItems = Object.entries(data.data_keys)
      .filter(
        ([key]) =>
          !BASIC_KEYS.includes(key as (typeof BASIC_KEYS)[number]) &&
          key !== "name" &&
          key !== "doc_uri"
      )
      .map(([key, label]) => {
        const rawValue = data.item[key as keyof typeof data.item];
        return (
          <Item
            key={key}
            label={label}
            value={rawValue && rawValue !== "" ? String(rawValue) : "--/--"}
          />
        );
      });

    return (
      <>
        <div className="flex flex-col gap-y-1">{basicItems}</div>
        <div className="pt-3">
          <h2 className="font-semibold mb-2">Document Type Fields</h2>
          <div className="flex flex-col gap-y-1">{extraItems}</div>
        </div>
      </>
    );
  }, [data]);
  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[95vw] h-[95vh] p-0 overflow-y-scroll scrollbar-gutter-stable" onInteractOutside={e => e.preventDefault()}>
          <DialogHeader className="px-4 md:px-6 py-4">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-lg font-semibold flex items-center gap-5">
                Detailed Document View
                <div className="flex items-center gap-2">
                  <DropdownMenu open={openDropdown} onOpenChange={setOpenDropdown}>
                    <DropdownMenuTrigger asChild>
                      <Button
                        loading={isLoadingFile}
                        disabled={isLoadingFile}
                      >
                        Download <Download />
                      </Button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                      className="w-72 p-2 z-50 bg-white border rounded-xl mt-2 overflow-visible"
                      align="start"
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
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Button onClick={() => setOpenTable(true)}>Extracted Tables</Button>
                </div>
              </DialogTitle>
            </div>
          </DialogHeader>

          {isLoadingWIById ? (
            <div className="flex h-[calc(95vh-165px)] items-center justify-center">
              <LoadingContent />
            </div>
          ) : (
            <div className="flex flex-col md:flex-row h-full gap-2">
              {/* LEFT PANEL */}
              <div className="w-full md:w-1/2 px-4 md:px-6 overflow-y-scroll max-h-[calc(95vh-165px)] space-y-3 scrollbar-gutter-stable">
                <div className="grid grid-cols-2 gap-4 text-base/7">
                  <h2 className="font-semibold text-gray-900">{data?.data_keys.name}</h2>
                  <p className="break-words whitespace-normal max-w-[400px]">
                    {data?.item.name}
                  </p>
                </div>


                <div>{documentFields}</div>
                {/* Logs */}
                <div className="pt-5">
                  <div className="grid grid-cols-2 gap-4 text-base/7">
                    <h2 className="font-semibold text-gray-900">Logs</h2>
                    <Button
                      variant="secondary"
                      onClick={handleDownloadLogs}
                      disabled={isLoadingFile}
                      loading={isLoadingFile}
                      className="w-40"
                    >
                      Download Logs <Download />
                    </Button>
                  </div>
                </div>
              </div>

              {/* RIGHT PANEL */}
              <div className="w-full md:w-1/2 px-4 md:px-6 bg-gray-55 max-h-[calc(95vh-165px)] overflow-auto">
                {fileUrl ? <FilePreview fileUrl={fileUrl} /> : <div className="text-gray-400 text-center p-4">No valid PDF selected</div>}
              </div>
            </div>
          )}

          <DialogFooter className="px-6 pb-4 pt-2">
            <DialogClose asChild>
              <Button variant="outline">Close</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={openTable}
        onOpenChange={setOpenTable}>
        <DialogContent className="sm:max-w-[95vw] max-h-[95vh] p-0 overflow-y-scroll scrollbar-gutter-stable">
          <DialogHeader className="px-4 md:px-6 py-4">
            <DialogTitle>Extracted Tables</DialogTitle>
          </DialogHeader>
          <div className="mx-6 space-y-8">
            {data?.tables && data.tables.length > 0 ? (
              data.tables.map((table, index) => (
                <div key={index}>
                  <div className="text-[16px] font-medium mb-2 mx-2">{table.name}</div>
                  <div className="border rounded-xl overflow-x-auto">
                    <table className="min-w-full border-collapse table-fixed w-full">
                      <thead>
                        <tr className="bg-white text-left">
                          {Object.values(table.column_keys).map((col, idx) => (
                            <th key={idx} className="border-b p-3 font-semibold text-gray-900">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {table.items.length > 0 ? (
                          table.items.map((row, rIdx) => (
                            <tr key={rIdx} className="bg-white">
                              {Object.keys(table.column_keys).map((colKey, cIdx) => (
                                <td
                                  key={cIdx}
                                  className="border-b p-3 text-gray-800 dark:text-gray-200 break-words"
                                >
                                  {row[colKey] && row[colKey].toString().trim() !== ""
                                    ? row[colKey]
                                    : "--"}
                                </td>
                              ))}
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan={Object.keys(table.column_keys).length}
                              className="p-4 text-center text-gray-500 italic"
                            >
                              No data available
                            </td>
                          </tr>
                        )}
                      </tbody>

                    </table>
                  </div>
                </div>
              ))
            ) : (
              <div className="border rounded-xl text-center text-gray-500 py-10">No table data available.</div>
            )}
          </div>

          <DialogFooter className="mx-6 mb-4">
            <DialogClose asChild>
              <Button variant="outline">Close</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default DocumentDetailDialog;
