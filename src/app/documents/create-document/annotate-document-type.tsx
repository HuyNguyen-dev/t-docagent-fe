import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import PdfViewer from "@/components/custom/pdf-viewer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Pencil,
  CircleCheck,
  Plus,
  Ellipsis,
  Undo2,
  ArrowRight,
  ArrowLeft,
  Check,
  Trash2,
  ChevronRight,
} from "lucide-react";

import { useState, useEffect, FC, useMemo, useCallback } from "react";
import LoadingContent from "@/components/custom/loading-content";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import {
  AnnotateDocumentTypeProps,
  FieldAnnotationStepProps,
  Rectangle,
  StepIndicatorProps,
  Table,
  TableAnnotationStepProps,
  TableItemProps,
} from "@/types/document-annotation";
import {
  DOCUMENT_CONTENT_TAB,
  RED_COLOR_DEFAULT,
  TABLE_COLORS,
} from "@/constants";
import { useTabStore } from "@/lib/store/document-content-tab";
import { useDtAnnotate } from "../hooks/use-document-type";
import { compressImagesToZip } from "@/utils/compress-images-to-zip";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@radix-ui/react-popover";
import { cn } from "@/lib/utils";
import { DialogOverlay } from "@radix-ui/react-dialog";

const StepIndicator: FC<StepIndicatorProps> = ({ steps, currentStep }) => (
  <div className="flex space-x-8 items-center ml-6 pointer-events-none ">
    {steps.map((step, index) => (
      <div key={index} className="flex items-center space-x-2 cursor-pointer">
        <div
          className={`w-4 h-4 rounded-full border flex items-center justify-center transition ${
            index < currentStep
              ? "border-gray-500 bg-gray-500"
              : "border-black border-2 rounded-full"
          }`}>
          {index < currentStep ? (
            <svg
              className="w-4 h-4 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth={3}
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          ) : currentStep === index ? (
            <div className="w-2 h-2 rounded-full bg-white border-black" />
          ) : null}
        </div>
        <span
          className={`text-sm transition ${
            currentStep === index || index < currentStep
              ? "text-gray-800 dark:text-gray-300 font-medium"
              : "text-gray-500"
          }`}>
          {step.title}
        </span>
      </div>
    ))}
  </div>
);

const TableItem: FC<TableItemProps> = ({
  table,
  onDelete,
  isCollapsed,
  handleCollapse,
}) => (
  <div className="flex justify-between mb-2 rounded" key={table.id}>
    <div className="flex justify-start">
      <div
        className="w-6 h-6 rounded-full border-2 flex items-center justify-center mr-2"
        style={{
          background: table.color,
          borderColor: table.color,
        }}
      />
      <div>
        <div className="font-semibold">Table {table.id}</div>
        <div
          className={`transition-all duration-300 overflow-hidden ${
            isCollapsed ? "max-h-0 opacity-0" : "max-h-20 opacity-100"
          }`}>
          <div>{table.name}</div>
        </div>
      </div>
    </div>

    <div className="flex items-start gap-2 h-full">
      <CircleCheck size={16} color="green" />
      <Popover>
        <PopoverTrigger asChild>
          <Ellipsis size={16} className="cursor-pointer" />
        </PopoverTrigger>
        <PopoverContent
          align="end"
          className="w-30 bg-white border border-gray-200 shadow-md">
          <button
            className="cursor-pointer flex items-start gap-2 px-4 py-2 text-xs text-red-600 hover:bg-gray-100 w-full"
            onClick={() => onDelete(table.id)}>
            <Trash2 size={14} />
            Delete table
          </button>
        </PopoverContent>
      </Popover>

      <button
        className="cursor-pointer"
        onClick={() => handleCollapse(table.id)}>
        <ChevronRight
          size={16}
          className={`transition-transform duration-300 ${
            !isCollapsed ? "rotate-90" : "rotate-0"
          }`}
        />
      </button>
    </div>
  </div>
);

const FieldAnnotationStep: FC<FieldAnnotationStepProps> = ({
  rects,
  setRects,
  handleNext,
}) => {
  const handleUndo = useCallback(() => {
    const lastUndefinedTableIdRectIndex = [...rects]
      .reverse()
      .findIndex((rect) => rect.tableId === undefined);

    if (lastUndefinedTableIdRectIndex !== -1) {
      const newRects = [...rects];
      newRects.splice(rects.length - 1 - lastUndefinedTableIdRectIndex, 1);
      setRects(newRects);
    }
  }, [rects, setRects]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        handleUndo();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleUndo]);

  return (
    <>
      <div>
        <div className="flex items-center mb-7">
          <Pencil className="w-4 h-4" />
          <div className="font-bold text-xl ml-2">Annotation</div>
        </div>
        <div className="mb-2">
          <div className="text-base font-bold mb-2">Instructions:</div>
          <ol className="list-decimal ml-4 text-sm flex flex-col gap-2">
            <li>
              Click anywhere on PDF and drag a box around each Field and its
              values that you want to extract...
            </li>
            <li>When done, click &#34;Next&#34;</li>
          </ol>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="bg-red-500 w-4 h-4 rounded-full flex items-center justify-center transition border-black border-2 mr-2" />
            <h4>Fields</h4>
          </div>
          <div className="relative w-8 h-8 flex items-center justify-center">
            {rects.length === 0 ||
            !rects.some((rect) => rect.tableId === undefined) ? (
              <div className="w-4 h-4 rounded-full flex items-center justify-center transition-colors duration-500 relative">
                <span
                  className="absolute w-4 h-4 rounded-full border-2 border-solid border-red-500"
                  style={{
                    background:
                      "conic-gradient(#ef4444 90deg 160deg, transparent 180deg 180deg)",
                  }}
                />
              </div>
            ) : (
              <div className="w-4 h-4 rounded-full bg-green-700 flex items-center justify-center">
                <Check size={10} className="text-white" />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button
          className="px-4 py-2 rounded-2xl flex items-center gap-2"
          onClick={handleUndo}>
          <Undo2 />
          Undo
        </Button>
        <Button
          className="px-4 py-2 rounded-2xl flex items-center gap-2"
          onClick={handleNext}>
          <span>Next</span>
          <ArrowRight />
        </Button>
      </div>
    </>
  );
};

const TableAnnotationStep: FC<TableAnnotationStepProps> = ({
  tables,
  inputValue,
  activeTableId,
  tableColors,
  addError,
  collapsedTables,
  handleCollapse,
  onInputChange,
  handleAddTable,
  handleDeleteTable,
  handleUndo,
  handlePrev,
  handleNext,
  countRectsByTable,
  totalSavedRects,
  inputError,
}) => (
  <>
    <div className="flex items-center mb-7">
      <Pencil className="w-4 h-4" />
      <div className="font-bold text-xl ml-2">Annotation</div>
    </div>
    <div className="mb-4">
      <div className="text-base font-bold mb-2">Instructions:</div>
      <ol className="list-decimal ml-4 text-sm flex flex-col gap-2">
        <li>Name the table you&apos;d like to extract.</li>
        <li>
          Click anywhere on PDF and drag a box around each Table and 5 of its
          columns (as reference data examples) that you want to extract.
        </li>
        <li>
          When done with your first table, click &#34;Add Table&#34; or click
          &#34;Next&#34; if no other tables need to be added.
        </li>
      </ol>
    </div>
    <div className="relative flex flex-col gap-2 flex-1">
      {tables.length > 0 &&
        tables.map((table) => (
          <TableItem
            key={table.id}
            table={table}
            isCollapsed={collapsedTables[table.id] ?? false}
            handleCollapse={handleCollapse}
            onDelete={handleDeleteTable}
            rectCount={countRectsByTable(table.id)}
          />
        ))}
      <div className="flex">
        <div className="flex justify-between w-full">
          <div className="flex">
            <div
              className="w-6 h-6 rounded-full border-2 flex items-center justify-center mr-2"
              style={{
                background: tableColors[tables.length % tableColors.length],
                borderColor: tableColors[tables.length % tableColors.length],
              }}
            />
            <span className="font-semibold">Table {tables.length + 1}</span>
          </div>
          {totalSavedRects() === 0 ? (
            <div className="w-4 h-4 rounded-full flex items-center justify-center transition-colors duration-500">
              <span
                className="w-4 h-4 rounded-full border-2 border-solid border-red-500"
                style={{
                  background:
                    "conic-gradient(#ef4444 90deg 160deg, transparent 180deg 180deg)",
                }}
              />
            </div>
          ) : (
            <div className="w-4 h-4 rounded-full bg-green-700 flex items-center justify-center">
              <Check size={10} className="text-white" />
            </div>
          )}
        </div>
      </div>
      <Input
        className={`w-full border rounded-sm text-sm mt-2 ${
          inputError ? "border-red-500" : "border-gray-300"
        }`}
        placeholder="Name"
        value={inputValue}
        onChange={onInputChange}
        onKeyDown={(e) => {
          if (
            e.key === "Enter" &&
            inputValue.trim().length > 0 &&
            totalSavedRects() > 0 &&
            !inputError
          )
            handleAddTable();
        }}
      />
      {inputError && <div className="text-xs text-red-500">{inputError}</div>}
      <div className="text-xs text-gray-500 mb-2">
        Unique name used by agents to access this table&apos;s data
      </div>
      <div>
        <Button
          className={cn(
            "rounded-2xl border transition-colors",
            addError
              ? "bg-red-100 border-red-500 text-red-700 hover:bg-red-100"
              : ""
          )}
          onClick={handleAddTable}
          disabled={inputValue.trim().length === 0 || totalSavedRects() === 0}>
          <Plus className="w-4 h-4 mr-1" /> Add Table
        </Button>
        {addError && (
          <div className="text-xs text-red-500 mt-1">{addError}</div>
        )}
      </div>
    </div>
    <div className="flex justify-end gap-2 mt-4">
      <Button
        className="rounded-2xl"
        onClick={handleUndo}
        disabled={!activeTableId || countRectsByTable(activeTableId) === 0}>
        <Undo2 />
        Undo
      </Button>
      <Button
        size="icon"
        onClick={handlePrev}
        className="px-6 py-2 rounded-2xl">
        <ArrowLeft />
      </Button>
      <Button className="rounded-2xl" onClick={handleNext}>
        Next
        <ArrowRight />
      </Button>
    </div>
  </>
);

export default function AnnotateDocumentType({
  id,
  open,
  loading,
  fileObj,
  handleDialogClose,
}: AnnotateDocumentTypeProps) {
  const { setDefaultTab } = useTabStore();
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [rects, setRects] = useState<Rectangle[]>([]);
  const [tables, setTables] = useState<Table[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [loadingAnnotate, setLoadingAnnotate] = useState<boolean>(false);
  const [activeTableId, setActiveTableId] = useState<number | undefined>(
    undefined
  );
  const [inputError, setInputError] = useState<string>("");
  const [addError, setAddError] = useState<string>("");

  const steps = [
    { title: "Annotate Fields to Extract" },
    { title: "Annotate Tables to Extract" },
    { title: "Confirm & Activate" },
  ];

  // List of possible background colors (hex)
  const { createDtDAMutate } = useDtAnnotate(id);

  // Upload zip file to server (via FormData)
  const handleDownloadAndUpload = async (zipBlob: Blob, filename: string) => {
    setLoadingAnnotate(true);
    const blobCopy = new Blob([zipBlob], { type: "application/zip" });
    const zipFile = new File([blobCopy], filename, { type: "application/zip" });

    const annotationConfig = {
      field: {
        color_name: "red",
        hex_code: "#E63C32",
      },
      tables:
        tables.length > 0
          ? tables.map((t) => ({
              table_name: t.name,
              color_name: t.color_name,
              hex_code: t.color,
            }))
          : [],
    };

    const formData = new FormData();
    formData.append("zip_file", zipFile);
    formData.append("annotation_config", JSON.stringify(annotationConfig));

    await createDtDAMutate({
      zip_file: zipFile,
      annotation_config: formData.get("annotation_config") as string,
      dt_id: id,
    }).then(() => {
      setDefaultTab(DOCUMENT_CONTENT_TAB.CONFIGURATION);
      setCurrentStep(0);
    }).finally(() => {
      setLoadingAnnotate(false);
    });
  };
  const handleNext = async () => {
    if (currentStep === 0) {
      setRects((prev) =>
        prev.map((rect) => ({
          ...rect,
          tableId: rect.tableId,
          color: rect.color || RED_COLOR_DEFAULT,
        }))
      );
    }

    if (currentStep === 1) {
      const trimmedInput = inputValue.trim();
      const hasRects = totalSavedRects() > 0;

      if (hasRects && !trimmedInput) {
        setInputError("Table name is required.");
        setAddError("");
        return;
      }

      const tableAlreadyAdded = tables.some(
        (table) => table.name.toLowerCase() === trimmedInput.toLowerCase()
      );

      if (hasRects && trimmedInput && !tableAlreadyAdded) {
        setAddError("Add table is required.");
        setInputError("");
        return;
      }

      setInputError("");
      setAddError("");

      try {
        let zipBlob: Blob;
        const node = document.getElementById("capture-area");
        if (node) {
          if (fileObj?.pdf) {
            zipBlob = await compressImagesToZip("pdf", {
              pdfUrl: fileObj.pdf,
              rectanglesByPage: rects,
            });
            await handleDownloadAndUpload(
              zipBlob,
              `annotated-${Date.now()}.zip`
            );
          } else {
            zipBlob = await compressImagesToZip("dom", { domNode: node });
            await handleDownloadAndUpload(zipBlob, "annotated-image.zip");
          }
        } else {
          console.error("Don't capture-area.");
        }
      } catch (error) {
        console.error("Error during annotation and upload:", error);
      }

      return;
    }

    setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    setInputError("");
    setAddError("");
  };
  const [availableColors, setAvailableColors] = useState(TABLE_COLORS);
  const handleAddTable = () => {
    if (inputError || !inputValue.trim()) return;
    setAddError("");
    const newTableId = tables.length + 1;
    setTables((prev) => [
      ...prev,
      {
        id: newTableId,
        name: inputValue,
        color_name:
          availableColors[tables.length % availableColors.length].color_name,
        color: availableColors[tables.length % availableColors.length].hex_code,
      },
    ]);
    setActiveTableId(newTableId + 1);
    setInputValue("");
  };

  const handleDeleteTable = (tableId: number) => {
    const deletedTable = tables.find((table) => table.id === tableId);
    const newTables = tables.filter((table) => table.id !== tableId);
    const newRects = rects.filter((rect) => rect.tableId !== tableId);

    if (deletedTable) {
      const deletedColor = TABLE_COLORS.find(
        (c) => c.hex_code === deletedTable.color
      );

      if (deletedColor) {
        setAvailableColors((prevColors) => {
          const filtered = prevColors.filter(
            (c) => c.hex_code !== deletedColor.hex_code
          );
          return [...filtered, deletedColor];
        });
      }
    }
    setActiveTableId(tables.length);
    setTables(newTables);
    setRects(newRects);
  };

  const totalSavedRects = useCallback(() => {
    return rects.filter((rest) => rest.tableId === activeTableId).length;
  }, [activeTableId, rects]);

  const handleUndo = useCallback(() => {
    setRects((prev) => {
      const lastIndex = [...prev]
        .reverse()
        .findIndex((rect) => rect.tableId === activeTableId);
      if (lastIndex === -1) return prev;

      const newRects = [...prev];
      newRects.splice(prev.length - 1 - lastIndex, 1);
      return newRects;
    });
    if (!inputValue.trim() && totalSavedRects() === 1) {
      setInputError("");
    }
  }, [activeTableId, inputValue, totalSavedRects]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        handleUndo();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleUndo]);
  // Set first table as active by default when tables are created
  useEffect(() => {
    if (activeTableId === undefined) {
      if (currentStep === 0) {
        setActiveTableId(undefined);
      } else {
        setActiveTableId(tables.length + 1);
      }
    } else {
      if (currentStep === 0) {
        setActiveTableId(undefined);
      }
    }
  }, [activeTableId, currentStep, tables.length]);

  // Get active table color or default color
  const getActiveColor = useMemo(() => {
    if (activeTableId !== undefined) {
      return availableColors[tables.length % availableColors.length];
    }
    return availableColors[0];
  }, [activeTableId, tables, availableColors]);
  // Count rectangles for each table
  const countRectsByTable = (tableId: number) => {
    return rects.filter((rect) => rect.tableId === tableId).length;
  };
  // Count total rectangles saved in tables
  const [collapsedTables, setCollapsedTables] = useState<
    Record<number, boolean>
  >({});

  const handleCollapse = (id: number) => {
    setCollapsedTables((prev) => ({ ...prev, [id]: !prev[id] }));
  };
  const handleDialog = () => {
    handleDialogClose();
    setCurrentStep(0);
    setRects([]);
    setTables([]);
    setInputValue("");
    setActiveTableId(undefined);
    setInputError("");
    setCollapsedTables({});
    setLoadingAnnotate(false);
  };
  return (
    <Dialog open={open} onOpenChange={handleDialog}>
      <DialogOverlay
        className={cn("fixed inset-0 z-50 bg-black/50 pointer-events-none")}
      />
      <DialogContent
        className="sm:max-w-[85vw] sm:max-h-[90vh]"
        onInteractOutside={(e) => e.preventDefault()}>
        {loading || loadingAnnotate ? (
          <>
            <DialogTitle>
              <VisuallyHidden>
                {loading ? "Loading Document Type" : "Translating Annotations"}
              </VisuallyHidden>
            </DialogTitle>
            <div className="h-[calc(90vh-60px)]">
              <LoadingContent
                title={
                  loading
                    ? "Importing Documents..."
                    : "Translating Annotations..."
                }
                subtitle={
                  loading
                    ? "Document Type definition options will be available momentarily"
                    : "Extracting key information from the document for training..."
                }
              />
            </div>
          </>
        ) : (
          <>
            <DialogTitle>
              <div className="flex">
                <h4>New Document Type</h4>
                <StepIndicator steps={steps} currentStep={currentStep} />
              </div>
            </DialogTitle>
            <div className="h-[calc(90vh-80px)]">
              <div className="grid grid-cols-12 gap-2 h-full">
                <div className="p-4 lg:col-span-4 xl:col-span-3 col-span-4 border-solid border-1 h-full w-full rounded-3xl flex flex-col justify-between overflow-auto">
                  {currentStep === 0 ? (
                    <FieldAnnotationStep
                      rects={rects}
                      setRects={setRects}
                      handleNext={handleNext}
                    />
                  ) : (
                    <TableAnnotationStep
                      tables={tables}
                      inputValue={inputValue}
                      activeTableId={activeTableId}
                      tableColors={availableColors.map((c) => c.hex_code)}
                      onInputChange={handleNameChange}
                      handleAddTable={handleAddTable}
                      handleCollapse={handleCollapse}
                      collapsedTables={collapsedTables}
                      handleDeleteTable={handleDeleteTable}
                      handleUndo={handleUndo}
                      handlePrev={handlePrev}
                      handleNext={handleNext}
                      countRectsByTable={countRectsByTable}
                      totalSavedRects={totalSavedRects}
                      inputError={inputError}
                      addError={addError}
                    />
                  )}
                </div>
                <div className="lg:col-span-8 xl:col-span-9 col-span-8 border-solid border-1 h-full w-full rounded-3xl">
                  <PdfViewer
                    fileObj={fileObj}
                    color={
                      currentStep === 0
                        ? RED_COLOR_DEFAULT
                        : getActiveColor.hex_code
                    }
                    rects={[...rects]}
                    setRects={setRects}
                    tables={tables}
                    activeTableId={activeTableId}
                  />
                </div>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
