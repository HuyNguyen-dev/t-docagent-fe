import { useState, FC, useMemo, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  ChevronDown,
  Edit,
  Trash2,
  Square,
  Pointer,
  Tally1,
  Undo2,
  Redo2,
  ArrowRight,
} from "lucide-react";
import * as pdfjsLib from "pdfjs-dist";
import clsx from "clsx";
import PdfViewer from "@/components/custom/pdf-viewer";
import LoadingContent from "@/components/custom/loading-content";
import { FileObject } from "@/types/document-type";
import { useDtDiscoverMapping } from "../hooks/use-formats";
import {
  AnnotationFormProps,
  AnnotationItemProps,
  AnnotationType,
  Rectangle,
} from "@/types/document-format";
import { compressImagesToZip } from "@/utils/compress-images-to-zip";
import { RED_COLOR_DEFAULT } from "@/constants";

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

const AnnotationItem: FC<AnnotationItemProps> = ({
  annotation,
  onEdit,
  onDelete,
  rectCount,
}) => {
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const maxLength = 60;
  const shouldToggle =
    annotation.description && annotation.description.length > maxLength;
  const displayDescription =
    shouldToggle && !isDescriptionExpanded
      ? (annotation.description?.substring(0, maxLength) || "") + "..."
      : annotation.description;

  return (
    <div
      className="flex flex-col gap-2 mb-3 p-3 rounded-lg border bg-gray-50"
      key={annotation.id}>
      <div className="flex justify-between">
        <div className="flex justify-start flex-1 min-w-0">
          <div
            className="w-6 h-6 rounded-full border-2 flex items-center justify-center mr-3 flex-shrink-0"
            style={{
              background: annotation.color,
              borderColor: annotation.color,
            }}
          />
          <div className="flex-1 min-w-0">
            <div className="font-semibold">{annotation.name}</div>
            <div className="text-xs text-gray-400">{rectCount} annotations</div>
          </div>
        </div>
        <div className="flex items-start gap-2 h-full flex-shrink-0">
          <Button
            size="icon"
            onClick={() => onEdit(annotation.id)}
            variant="ghost">
            <Edit />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={() => onDelete(annotation.id)}>
            <Trash2 />
          </Button>
          <Button
            onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
            variant="ghost"
            size="icon">
            <ChevronDown />
          </Button>
        </div>
      </div>
      <div className="flex-1 min-w-0 ml-5">
        {annotation.description && (
          <div className="text-xs text-gray-500 mt-1">
            <div
              className={clsx(
                "break-words",
                isDescriptionExpanded ? "whitespace-pre-wrap" : "truncate"
              )}>
              {displayDescription}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const AnnotationForm: FC<AnnotationFormProps> = ({
  selectedColor,
  setSelectedColor,
  annotationColors,
  usedColors,
  handleRedo,
  handleUndo,
  annotationName,
  annotationDescription,
  handleChangeAnnotationName,
  handleChangeDescription,
  handleAnnotation,
  handleMousePointer,
  showAnnotations,
  annotations,
  activeTool,
  rects,
  onEditAnnotation,
  onDeleteAnnotation,
  countRectsByColor,
  handleComplete,
  handleAddAnnotation,
  hasPendingDrawings,
  isEditMode,
  isAddAnnotationAvailable,
  currentPageRects,
}) => (
  <div className="flex flex-col justify-between h-full">
    {!showAnnotations ? (
      <div className="flex flex-col gap-2">
        <div className="text-base font-bold">
          {isEditMode ? "Edit Annotation" : "Add Annotation"}
        </div>

        <div className="text-sm">Annotation Name</div>
        <div className="relative">
          <Input
            className="mt-2"
            value={annotationName}
            maxLength={50}
            onChange={(e) => handleChangeAnnotationName(e.target.value)}
            placeholder="Enter annotation name..."
          />
          <div className={"text-xs mt-1 flex justify-end"}>
            <span>{annotationName.length}/50</span>
          </div>
        </div>

        <div className="text-sm">Description</div>
        <Textarea
          className="mt-2 max-h-70"
          value={annotationDescription}
          onChange={(e) => handleChangeDescription(e.target.value)}
        />

        <div className="text-sm">Color</div>
        {isEditMode && (
          <div className="text-xs text-gray-600 dark:text-gray-500 mb-2">
            Color cannot be changed when editing an annotation
          </div>
        )}
        {hasPendingDrawings && !isEditMode && !isAddAnnotationAvailable && (
          <div className="text-xs text-orange-600 mb-2">
            Please add your current annotation before selecting a new color
          </div>
        )}

        <div className="">
          <div className="flex flex-wrap gap-2">
            {annotationColors.map((color) => {
              const isUsed =
                usedColors.includes(color) &&
                (!isEditMode || color !== selectedColor);
              const isDisabled =
                isEditMode ||
                isUsed ||
                (hasPendingDrawings && selectedColor !== color);

              return (
                <Button
                  key={color}
                  onClick={() => !isDisabled && setSelectedColor(color)}
                  disabled={isDisabled}
                  variant="ghost"
                  size="sm"
                  className={clsx(
                    "w-8 h-8 p-0 rounded border-2 relative",
                    selectedColor === color
                      ? "border-black scale-110"
                      : "border-transparent",
                    isDisabled
                      ? "opacity-50 cursor-not-allowed"
                      : "hover:scale-105"
                  )}
                  style={{ backgroundColor: color }}>
                  {isUsed && !isEditMode && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-px h-6 bg-red-600 rotate-45 shadow-sm"></div>
                      <div className="w-px h-6 bg-red-600 -rotate-45 absolute shadow-sm"></div>
                    </div>
                  )}
                </Button>
              );
            })}
          </div>
        </div>

        <div className="mt-4">
          <Button
            onClick={handleAddAnnotation}
            disabled={
              !annotationName ||
              !selectedColor ||
              (currentPageRects.length === 0 && !isEditMode)
            }
            className="w-full">
            {isEditMode ? "Update Annotation" : "Add Annotation"}
          </Button>
        </div>
      </div>
    ) : (
      <div className="flex flex-col gap-2 flex-1 overflow-auto">
        <div className="flex justify-between items-center">
          <div className="text-base font-bold">Annotations</div>
          <Button onClick={handleComplete}>
            Complete
            <ArrowRight size={16} />
          </Button>
        </div>
        <div className="space-y-2 flex-1 overflow-auto">
          {annotations.map((annotation) => {
            const rectCount = countRectsByColor(annotation.color);
            return (
              <AnnotationItem
                key={annotation.id}
                annotation={annotation}
                onEdit={onEditAnnotation}
                onDelete={onDeleteAnnotation}
                rectCount={rectCount}
                isCompleted={rectCount > 0}
              />
            );
          })}
        </div>
        <div className="text-sm text-center mb-2 text-gray-600 dark:text-gray-500 mt-2">
          Total annotations in document: {rects.length}
        </div>
      </div>
    )}

    <div className="flex justify-center items-center gap-2">
      <Button
        variant="outline"
        onClick={handleMousePointer}
        className={`${activeTool === "hand" ? "bg-primary text-white" : ""}`}>
        <Pointer size={16} />
      </Button>
      <Button
        variant="outline"
        onClick={handleAnnotation}
        className={`${showAnnotations ? "bg-primary text-white" : ""}`}>
        <Square size={16} />
      </Button>
      <Tally1 className="ml-3" size={16} />
      <Button variant="outline" onClick={handleUndo}>
        <Undo2 size={16} />
      </Button>
      <Button variant="outline" onClick={handleRedo}>
        <Redo2 size={16} />
      </Button>
    </div>
  </div>
);

export default function AnnotationFormat({
  onClose,
  fileObj,
  documentTypeId,
  documentFormatId,
  onCompleteSuccess,
}: {
  onClose: () => void;
  fileObj?: FileObject;
  documentTypeId: string;
  documentFormatId: string;
  onCompleteSuccess?: () => void;
}) {
  const [selectedColor, setSelectedColor] = useState<string | null>(
    RED_COLOR_DEFAULT
  );
  const [rects, setRects] = useState<Rectangle[]>([]);
  const [currentPageRects, setCurrentPageRects] = useState<Rectangle[]>([]);
  const [annotations, setAnnotations] = useState<AnnotationType[]>([]);
  const [activeAnnotationId, setActiveAnnotationId] = useState<
    number | undefined
  >(1);
  const [annotationName, setAnnotationName] = useState<string>("");
  const [annotationDescription, setAnnotationDescription] =
    useState<string>("");
  const [showAnnotations, setShowAnnotations] = useState<boolean>(false);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [undoHistory, setUndoHistory] = useState<Rectangle[][]>([]);
  const [redoHistory, setRedoHistory] = useState<Rectangle[][]>([]);
  const [prevIsPending, setPrevIsPending] = useState<boolean>(false);
  const [activeTool, setActiveTool] = useState<"draw" | "hand">("draw");
  const [isGrabbing, setIsGrabbing] = useState<boolean>(false);

  const { createDtMappingMutate, isPending } = useDtDiscoverMapping();

  // Close annotation screen when API call completes
  useEffect(() => {
    if (prevIsPending && !isPending) {
      if (onCompleteSuccess) {
        onCompleteSuccess();
      } else {
        onClose();
      }
    }
    setPrevIsPending(isPending);
  }, [isPending, prevIsPending, onClose, onCompleteSuccess]);

  const saveToUndoHistory = useCallback(() => {
    setUndoHistory((prev) => [...prev, [...currentPageRects]]);
    setRedoHistory([]);
  }, [currentPageRects]);

  const handleUndo = useCallback(() => {
    if (undoHistory.length === 0) return;
    setRedoHistory((prev) => [...prev, [...currentPageRects]]);
    const previousState = undoHistory[undoHistory.length - 1];
    setCurrentPageRects(previousState);
    setUndoHistory((prev) => prev.slice(0, -1));
  }, [undoHistory, currentPageRects]);

  const handleRedo = useCallback(() => {
    if (redoHistory.length === 0) return;
    setUndoHistory((prev) => [...prev, [...currentPageRects]]);
    const redoState = redoHistory[redoHistory.length - 1];
    setCurrentPageRects(redoState);
    setRedoHistory((prev) => prev.slice(0, -1));
  }, [redoHistory, currentPageRects]);

  const handleHandTool = useCallback(() => {
    setActiveTool((prev) => (prev === "hand" ? "draw" : "hand"));
  }, []);
  // Keyboard shortcuts for undo/redo
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key === "z") {
        event.preventDefault();
        handleUndo();
      }
      if (event.ctrlKey && event.key === "y") {
        event.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleUndo, handleRedo]);

  const annotationColors = useMemo(
    () => [
      "#ef4444",
      "#22c55e",
      "#3b82f6",
      "#eab308",
      "#7c3aed",
      "#ec4899",
      "#f97316",
      "#14b8a6",
      "#06b6d4",
      "#6366f1",
      "#818cf8",
      "#a855f7",
      "#10b981",
      "#0ea5e9",
      "#8b5cf6",
      "#facc15",
      "#db2777",
      "#e11d48",
      "#059669",
      "#4ade80",
      "#f87171",
      "#60a5fa",
      "#fcd34d",
      "#a3e635",
      "#38bdf8",
      "#c084fc",
      "#fb7185",
    ],
    []
  );

  const usedColors = useMemo(
    () =>
      annotations
        .filter((ann) => !isEditMode || ann.id !== activeAnnotationId)
        .map((ann) => ann.color),
    [annotations, isEditMode, activeAnnotationId]
  );

  const hasPendingDrawings = useMemo(
    () =>
      currentPageRects.some(
        (rect) =>
          !rect.annotationId ||
          !annotations.find((ann) => ann.id === rect.annotationId)
      ),
    [currentPageRects, annotations]
  );

  const isAddAnnotationAvailable = useMemo(
    () => !!(annotationName && selectedColor && currentPageRects.length > 0),
    [annotationName, selectedColor, currentPageRects]
  );

  const generateZipBlob = async (): Promise<Blob> => {
    const createAnnotationData = () => ({
      annotations: annotations.map((annotation) => ({
        id: annotation.id,
        color: annotation.color,
        rectangles: rects.filter((rect) => rect.annotationId === annotation.id),
      })),
      totalRectangles: rects.length,
      documentId: documentTypeId,
      timestamp: new Date().toISOString(),
    });

    try {
      const node = document.getElementById("capture-area");

      if (fileObj?.pdf && node) {
        return await compressImagesToZip("pdf", {
          pdfUrl: fileObj.pdf,
          rectanglesByPage: [...rects, ...currentPageRects],
        });
      }

      if (fileObj?.image && node) {
        return await compressImagesToZip("dom", { domNode: node });
      }

      const jsonData = JSON.stringify(createAnnotationData(), null, 2);
      return new Blob([jsonData], { type: "application/json" });
    } catch (error) {
      console.error("Error generating zip blob:", error);
      const jsonData = JSON.stringify(createAnnotationData(), null, 2);
      return new Blob([jsonData], { type: "application/json" });
    }
  };

  const getNextAvailableColor = (
    currentlyUsedColor?: string
  ): string | null => {
    const allUsedColors = [
      ...usedColors,
      ...(currentlyUsedColor ? [currentlyUsedColor] : []),
    ];
    const availableColors = annotationColors.filter(
      (color) => !allUsedColors.includes(color)
    );
    return availableColors.length > 0 ? availableColors[0] : null;
  };

  const setCurrentPageRectsDispatch: React.Dispatch<
    React.SetStateAction<Rectangle[]>
  > = (action) => {
    if (typeof action === "function") {
      const newRects = action(currentPageRects);
      if (newRects.length > currentPageRects.length) {
        saveToUndoHistory();
      }
      const rectsWithColor = newRects.map((rect) => ({
        ...rect,
        color: selectedColor || RED_COLOR_DEFAULT,
      }));
      setCurrentPageRects(rectsWithColor);
    }
  };

  const resetAnnotationForm = () => {
    setAnnotationName("");
    setAnnotationDescription("");
    setIsEditMode(false);
    setActiveAnnotationId(undefined);
  };

  const handleEditAnnotation = (id: number) => {
    const annotation = annotations.find((a) => a.id === id);
    if (annotation) {
      setAnnotationName(annotation.name);
      setAnnotationDescription(annotation.description || "");
      setSelectedColor(annotation.color);
      setActiveAnnotationId(id);
      setIsEditMode(true);
      setShowAnnotations(false);
    }
  };

  const handleDeleteAnnotation = (id: number) => {
    setAnnotations((prev) => prev.filter((a) => a.id !== id));
    setRects((prev) => prev.filter((rect) => rect.annotationId !== id));
    setCurrentPageRects((prev) =>
      prev.filter((rect) => rect.annotationId !== id)
    );
  };

  const countRectsByColor = (color: string) =>
    rects.filter((rect) => rect.color === color).length;

  const getActiveColor = useMemo(
    () => selectedColor || RED_COLOR_DEFAULT,
    [selectedColor]
  );
  const getActiveTableId = useMemo(
    () => (selectedColor ? undefined : activeAnnotationId),
    [selectedColor, activeAnnotationId]
  );

  const handleComplete = async () => {
    const apiData = annotations.map((annotation) => ({
      name: annotation.name,
      description: annotation.description || "",
      hex_code: annotation.color,
    }));

    const formattedApiData = { annotations: apiData };
    const zipBlob = await generateZipBlob();

    if (createDtMappingMutate && apiData.length > 0) {
      try {
        await createDtMappingMutate({
          annotation_config: JSON.stringify(formattedApiData),
          dt_id: documentTypeId,
          df_id: documentFormatId,
          zip_file: zipBlob,
        });
        onCompleteSuccess?.();
      } catch (error) {
        console.error("Failed to create mapping:", error);
      }
    }
  };

  const handleAddAnnotation = () => {
    if (!annotationName || !selectedColor) return;

    if (isEditMode && activeAnnotationId) {
      // Update annotation details
      setAnnotations((prev) =>
        prev.map((ann) => {
          if (ann.id === activeAnnotationId) {
            return {
              ...ann,
              name: annotationName,
              description: annotationDescription,
            };
          }
          return ann;
        })
      );

      // Save new rectangles drawn during edit mode
      if (currentPageRects.length > 0) {
        const rectsWithAnnotationId = currentPageRects.map((rect) => ({
          ...rect,
          annotationId: activeAnnotationId,
          color: selectedColor,
        }));

        setRects((prev) => [...prev, ...rectsWithAnnotationId]);
        setCurrentPageRects([]);
      }
      // Reset form first
      resetAnnotationForm();

      // Calculate next available color manually (since usedColors memo hasn't updated yet)
      const currentUsedColors = annotations.map((ann) => ann.color);
      const availableColors = annotationColors.filter(
        (color) => !currentUsedColors.includes(color)
      );
      const nextColor = availableColors.length > 0 ? availableColors[0] : null;

      if (nextColor) {
        setSelectedColor(nextColor);
      }
    } else {
      const newId = Math.max(...annotations.map((a) => a.id), 0) + 1;
      const newAnnotation: AnnotationType = {
        id: newId,
        name: annotationName,
        color: selectedColor,
        description: annotationDescription,
      };

      setAnnotations((prev) => [...prev, newAnnotation]);
      setActiveAnnotationId(newId);

      const rectsWithAnnotationId = currentPageRects.map((rect) => ({
        ...rect,
        annotationId: newId,
        color: selectedColor,
      }));

      setRects((prev) => [...prev, ...rectsWithAnnotationId]);
      setCurrentPageRects([]);

      const nextColor = getNextAvailableColor(selectedColor);
      if (nextColor) {
        setSelectedColor(nextColor);
      }

      resetAnnotationForm();
    }
  };

  const handleColorChange = (color: string) => {
    if (isEditMode || (hasPendingDrawings && selectedColor !== color)) return;
    setSelectedColor(color);
  };
  if (isPending) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <LoadingContent
          title="Translating Annotations..."
          subtitle="Extracting key information from the document for training..."
        />
      </div>
    );
  }
  return (
    <div className="h-full w-full">
      <div className="grid grid-cols-12 gap-4 h-full">
        <div className="col-span-8 2xl:col-span-9 border-1 border-gray-200 rounded-3xl">
          <PdfViewer
            fileObj={fileObj || null}
            color={getActiveColor}
            rects={[...rects, ...currentPageRects]}
            setRects={setCurrentPageRectsDispatch}
            tables={annotations.map((ann) => ({
              id: ann.id,
              name: ann.name,
              color: ann.color,
            }))}
            activeTableId={getActiveTableId}
            setIsGrabbing={setIsGrabbing}
            isGrabbing={isGrabbing}
            activeTool={activeTool}
          />
        </div>

        <div className="col-span-4 2xl:col-span-3 border-2 border-gray-200 rounded-3xl p-4 flex flex-col overflow-auto">
          <AnnotationForm
            annotationColors={annotationColors}
            usedColors={usedColors}
            selectedColor={selectedColor}
            setSelectedColor={handleColorChange}
            handleRedo={handleRedo}
            handleUndo={handleUndo}
            handleChangeAnnotationName={setAnnotationName}
            handleChangeDescription={setAnnotationDescription}
            annotationName={annotationName}
            annotationDescription={annotationDescription}
            onClose={onClose}
            handleMousePointer={handleHandTool}
            activeTool={activeTool}
            handleAnnotation={() => {
              setShowAnnotations(!showAnnotations);
              setAnnotationName("");
              setAnnotationDescription("");
              setIsEditMode(false);
            }}
            showAnnotations={showAnnotations}
            annotations={annotations}
            rects={rects}
            onEditAnnotation={handleEditAnnotation}
            onDeleteAnnotation={handleDeleteAnnotation}
            countRectsByColor={countRectsByColor}
            handleComplete={handleComplete}
            handleAddAnnotation={handleAddAnnotation}
            hasPendingDrawings={hasPendingDrawings}
            isEditMode={isEditMode}
            isAddAnnotationAvailable={isAddAnnotationAvailable}
            currentPageRects={currentPageRects}
          />
        </div>
      </div>
    </div>
  );
}
