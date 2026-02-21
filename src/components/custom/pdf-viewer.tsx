/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import {
  ArrowRight,
  ArrowLeft,
  ArrowLeftFromLine,
  ArrowRightFromLine,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "../ui/input";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { FileObject } from "@/types/document-type";
import axios from "axios";
import LoadingContent from "./loading-content";
import { RED_COLOR_DEFAULT } from "@/constants";

// Define Rectangle and Table types
interface Rectangle {
  x: number;
  y: number;
  w: number;
  h: number;
  page: number;
  tableId?: number; // Associate rectangle with table ID
  color?: string; // Make color optional
}

interface Props {
  readonly fileObj: FileObject | null; // File object containing PDF or image
  readonly color: string;
  readonly rects: Rectangle[];
  readonly activeTool?: "draw" | "hand"; // Active tool for drawing
  readonly isGrabbing?: boolean;
  readonly setIsGrabbing?: React.Dispatch<React.SetStateAction<boolean>>;
  readonly setRects: React.Dispatch<React.SetStateAction<Rectangle[]>>;
  readonly activeTableId?: number; // Currently selected table ID
  readonly tables?: { id: number; name: string; color: string }[]; // Available tables
}

export default function PDFViewer({
  fileObj,
  color,
  rects,
  setRects,
  activeTableId,
  activeTool,
  isGrabbing,
  setIsGrabbing,
  tables = [],
}: Props) {
  // State for PDF and image
  const [scale, setScale] = useState<number>(1.0);
  const [actualScale, setActualScale] = useState<number>(1);
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNum, setPageNum] = useState<number>(1);
  const [inputPage, setInputPage] = useState<number>(1);
  const [baseWidth, setBaseWidth] = useState<number>(800);
  const startRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lastPanRef = useRef({ x: 0, y: 0 });
  const [baseHeight, setBaseHeight] = useState<number>(1120);
  const [drawing, setDrawing] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [start, setStart] = useState<{ x: number; y: number } | null>(null);
  const [currentRect, setCurrentRect] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(600);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const imageContainerRef = useRef<HTMLDivElement | null>(null);
  const [pdfData, setPdfData] = useState<Uint8Array | null>(null);
  const fetchedUrlRef = useRef<string | null>(null);

  useEffect(() => {
    const fetchPdfOnce = async () => {
      if (!fileObj?.pdf || fetchedUrlRef.current === fileObj.pdf) return;

      fetchedUrlRef.current = fileObj.pdf;

      try {
        const response = await axios.get<ArrayBuffer>(fileObj.pdf, {
          responseType: "arraybuffer",
        });

        const buffer = new Uint8Array(response.data);
        setPdfData(buffer);
      } catch (error) {
        console.error("Failed to load PDF:", error);
      }
    };

    fetchPdfOnce();
  }, [fileObj?.pdf]);
  const memoizedFile = useMemo(() => {
    return pdfData ? { data: pdfData } : null;
  }, [pdfData]);
  useEffect(() => {
    if (typeof window !== 'undefined') {
      pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;
    } else {
      pdfjs.GlobalWorkerOptions.workerSrc = '/javascript/pdf.worker.min.mjs';
    }
    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth);
      }
    };
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  // When PDF loads, set number of pages
  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setPageNum(1);
    setInputPage(1);
  };

  // When PDF page renders, get its size for overlay
  const onPageRenderSuccess = (page: any) => {
    const viewport = page.getViewport({ scale: 1 });
    setBaseWidth(viewport.width);
    setBaseHeight(viewport.height);
    // Calculate actual scale based on container width
    const actualScale = (containerWidth - 24) / viewport.width;
    setActualScale(actualScale);
  };

  // When image loads, get its size for overlay
  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    setBaseWidth(e.currentTarget.naturalWidth);
    setBaseHeight(e.currentTarget.naturalHeight);
  };

  // Navigation functions
  const goToFirstPage = () => pageNum > 1 && setPageNum(1);
  const goToEndPage = () => pageNum < numPages && setPageNum(numPages);
  const goToPrevPage = () => pageNum > 1 && setPageNum((p) => p - 1);
  const goToNextPage = () => pageNum < numPages && setPageNum((p) => p + 1);

  // Zoom functions
  const zoomIn = () => {
    setScale((s) => Math.min(s + 0.1, 5));
  };
  const zoomOut = () => {
    setScale((s) => Math.max(s - 0.1, 0.2));
  };

  // Sync inputPage with pageNum
  useEffect(() => {
    setInputPage(pageNum);
  }, [pageNum]);

  // Rectangle drawing handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (!fileObj?.pdf && !fileObj?.image) return;
    const overlay = overlayRef.current?.getBoundingClientRect();
    if (!overlay) return;
    const x = (e.clientX - overlay.left) / (actualScale * scale);
    const y = (e.clientY - overlay.top) / (actualScale * scale);
    startRef.current = { x, y };
    setCurrentRect({ x, y, w: 0, h: 0 });
    setStart({ x, y });
    setDrawing(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (!drawing || !start) return;
    const overlay = overlayRef.current?.getBoundingClientRect();
    if (!overlay) return;
    const x = (e.clientX - overlay.left) / (actualScale * scale);
    const y = (e.clientY - overlay.top) / (actualScale * scale);
    const startX = startRef.current.x;
    const startY = startRef.current.y;
    setCurrentRect({
      x: Math.min(startX, x),
      y: Math.min(startY, y),
      w: Math.abs(x - startX),
      h: Math.abs(y - startY),
    });
  };

  const handleMouseUp = () => {
    if (drawing && currentRect && (fileObj?.image || fileObj?.pdf)) {
      setRects((prev) => [
        ...prev,
        {
          ...currentRect,
          page: fileObj.pdf ? pageNum : 1,
          tableId: activeTableId,
          color: activeTableId
            ? tables.find((t) => t.id === activeTableId)?.color || color
            : RED_COLOR_DEFAULT, // Red color for fields
        },
      ]);
    }
    setDrawing(false);
    setStart(null);
    setCurrentRect(null);
  };

  if (typeof window !== "undefined") {
    const origWarn = window.console.warn;
    window.console.warn = function (...args) {
      if (
        typeof args[0] === "string" &&
        args[0].includes("AbortException: TextLayer task cancelled")
      ) {
        return;
      }
      origWarn.apply(window.console, args);
    };
  }
  return (
    <div className="rounded-3xl pb-2 bg-[#f3f4f6] dark:bg-[#27272a]">
      <div className="pdf-viewer bg-white dark:bg-gray-900 rounded-3xl">
        {(fileObj?.image || fileObj?.pdf) && (
          <div className="controls-container bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <div className="page-controls">
              <Button
                variant="ghost"
                onClick={goToFirstPage}
                size="icon"
                disabled={pageNum <= 1}
                className="text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                <ArrowLeftFromLine />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={goToPrevPage}
                disabled={pageNum <= 1}
                className="text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                <ArrowLeft />
              </Button>
              <Input
                type="number"
                min={1}
                max={fileObj.pdf ? numPages : 1}
                value={inputPage}
                onChange={(e) => {
                  let value = Number(e.target.value);
                  if (value > (fileObj.pdf ? numPages : 1))
                    value = fileObj.pdf ? numPages : 1;
                  if (value < 1) value = 1;
                  setInputPage(value);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const page = Math.max(
                      1,
                      Math.min(Number(inputPage), fileObj.pdf ? numPages : 1)
                    );
                    if (!isNaN(page)) setPageNum(page);
                  }
                }}
                onBlur={() => {
                  const page = Math.max(
                    1,
                    Math.min(Number(inputPage), fileObj.pdf ? numPages : 1)
                  );
                  if (!isNaN(page)) setPageNum(page);
                }}
                className="no-spinner w-[46px] bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100"
              />
              <span className="text-gray-700 dark:text-gray-300">/ {fileObj.pdf ? numPages : 1}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={goToNextPage}
                disabled={pageNum >= (fileObj.pdf ? numPages : 1)}
                className="text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                <ArrowRight />
              </Button>
              <Button
                variant="ghost"
                onClick={goToEndPage}
                size="icon"
                disabled={pageNum >= (fileObj.pdf ? numPages : 1)}
                className="text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                <ArrowRightFromLine />
              </Button>
            </div>

            <div className="zoom-controls">
              <Button
                variant="ghost"
                size="icon"
                onClick={zoomOut}
                className="text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                <ZoomOut />
              </Button>
              <span className="text-gray-700 dark:text-gray-300">{Math.round(scale * 100)}%</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={zoomIn}
                className="text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                <ZoomIn />
              </Button>
            </div>
          </div>
        )}
        <div
          className={`pdf-container select-none rounded-bl-3xl rounded-br-3xl overflow-auto h-[calc(90vh-145px)] bg-gray-100 dark:bg-gray-900 ${activeTool === 'hand'
              ? isGrabbing
                ? 'pdf-cursor-grabbing'
                : 'pdf-cursor-hand'
              : activeTool === 'draw'
                ? 'pdf-cursor-default'
                : 'pdf-cursor-default'
            }`}
          ref={containerRef}
        >
          {/* PDF Viewer */}
          {memoizedFile && (
            <div id="capture-area" className="relative mx-auto">
              <Document
                key={fileObj?.pdf}
                file={memoizedFile}
                onLoadSuccess={onDocumentLoadSuccess}
                loading={
                  <div className="h-[74vh] bg-white dark:bg-gray-800">
                    <LoadingContent />
                  </div>
                }
                error={
                  <div className="text-gray-900 dark:text-gray-100 p-4 h-[74vh] flex justify-center items-center">
                    Failed to load PDF.
                  </div>
                }>
                <div
                  ref={overlayRef}
                  className={`pdf-inner-wrapper select-none ${activeTool === 'hand'
                      ? isGrabbing
                        ? 'pdf-cursor-grabbing'
                        : 'pdf-cursor-hand'
                      : activeTool === 'draw'
                        ? 'pdf-cursor-default'
                        : 'pdf-cursor-default'
                    }`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (activeTool === 'hand') {
                      setIsGrabbing?.(true);
                      lastPanRef.current = { x: e.clientX, y: e.clientY };
                      return;
                    }
                    setIsDrawing(true);
                    handleMouseDown(e);
                  }}
                  onMouseUp={() => {
                    if (activeTool === 'hand') {
                      setIsGrabbing?.(false);
                      return;
                    }
                    handleMouseUp();
                    setIsDrawing(false);
                  }}
                  onMouseMove={(e) => {
                    if (activeTool === 'hand' && isGrabbing && containerRef.current) {
                      const dx = e.clientX - lastPanRef.current.x;
                      const dy = e.clientY - lastPanRef.current.y;
                      containerRef.current.scrollLeft -= dx;
                      containerRef.current.scrollTop -= dy;
                      lastPanRef.current = { x: e.clientX, y: e.clientY };
                      return;
                    }
                    if (isDrawing) handleMouseMove(e);
                  }}
                  onMouseLeave={() => {
                    if (activeTool === 'hand') {
                      setIsGrabbing?.(false);
                    }
                    if (isDrawing) {
                      setIsDrawing(false);
                      setDrawing(false);
                      setCurrentRect(null);
                      setStart(null);
                    }
                  }}
                >
                  <Page
                    pageNumber={pageNum}
                    width={(containerWidth - 24) * scale}
                    onRenderSuccess={onPageRenderSuccess}
                    renderAnnotationLayer={false}
                    renderTextLayer={true}
                  />
                  {rects
                    .filter((r) => r.page === pageNum)
                    .map((r, idx) => (
                      <div
                        key={idx}
                        className="absolute pointer-events-none"
                        style={{
                          left: `${r.x * actualScale * scale}px`,
                          top: `${r.y * actualScale * scale}px`,
                          width: `${r.w * actualScale * scale}px`,
                          height: `${r.h * actualScale * scale}px`,
                          border: `2px solid ${r.color || RED_COLOR_DEFAULT}`,
                        }}
                      />
                    ))}
                  {drawing && currentRect && (
                    <div
                      className="absolute pointer-events-none"
                      style={{
                        left: `${currentRect.x * actualScale * scale}px`,
                        top: `${currentRect.y * actualScale * scale}px`,
                        width: `${currentRect.w * actualScale * scale}px`,
                        height: `${currentRect.h * actualScale * scale}px`,
                        border: `2px dashed ${color}`,
                      }}
                    />
                  )}
                </div>
              </Document>

            </div>
          )}

          {/* Image Viewer */}
          {fileObj?.image && (
            <div className="w-full h-full overflow-auto relative" ref={imageContainerRef}>
              <div
                className="relative mx-auto shadow-lg"
                id="capture-area"
                style={{
                  width: `${baseWidth * scale}px`,
                  height: `${baseHeight * scale}px`,
                }}
              >
                <img
                  src={fileObj.image}
                  alt="Uploaded"
                  onLoad={handleImageLoad}
                  width={baseWidth * scale}
                  height={baseHeight * scale}
                  className="block pt-5"
                />
                <div
                  ref={overlayRef}
                  className={`absolute top-0 left-0 ${activeTool === 'hand'
                      ? isGrabbing
                        ? 'pdf-cursor-grabbing'
                        : 'pdf-cursor-hand'
                      : activeTool === 'draw'
                        ? 'pdf-cursor-draw'
                        : 'pdf-cursor-default'
                    }`}
                  style={{
                    width: `${baseWidth * scale}px`,
                    height: `${baseHeight * scale}px`,
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (activeTool === 'hand') {
                      setIsGrabbing?.(true);
                      lastPanRef.current = { x: e.clientX, y: e.clientY };
                      return;
                    }
                    setIsDrawing(true);
                    handleMouseDown(e);
                  }}
                  onMouseUp={() => {
                    if (activeTool === 'hand') {
                      setIsGrabbing?.(false);
                      return;
                    }
                    handleMouseUp();
                    setIsDrawing(false);
                  }}
                  onMouseMove={(e) => {
                    if (activeTool === 'hand' && isGrabbing && imageContainerRef.current) {
                      const dx = e.clientX - lastPanRef.current.x;
                      const dy = e.clientY - lastPanRef.current.y;
                      imageContainerRef.current.scrollLeft -= dx;
                      imageContainerRef.current.scrollTop -= dy;
                      lastPanRef.current = { x: e.clientX, y: e.clientY };
                      return;
                    }
                    if (isDrawing) handleMouseMove(e);
                  }}
                  onMouseLeave={() => {
                    if (activeTool === 'hand') {
                      setIsGrabbing?.(false);
                    }
                    if (isDrawing) {
                      setIsDrawing(false);
                      setDrawing(false);
                      setCurrentRect(null);
                      setStart(null);
                    }
                  }}
                >
                  {/* Rectangles */}
                  {rects
                    .filter((r) => r.page === pageNum)
                    .map((r, idx) => (
                      <div
                        key={idx}
                        className="absolute pointer-events-none"
                        style={{
                          left: `${r.x * scale}px`,
                          top: `${r.y * scale}px`,
                          width: `${r.w * scale}px`,
                          height: `${r.h * scale}px`,
                          border: `2px solid ${r.color || RED_COLOR_DEFAULT}`,
                        }}
                      />
                    ))}

                  {/* Drawing rectangle */}
                  {drawing && currentRect && (
                    <div
                      className="absolute pointer-events-none"
                      style={{
                        left: `${currentRect.x * scale}px`,
                        top: `${currentRect.y * scale}px`,
                        width: `${currentRect.w * scale}px`,
                        height: `${currentRect.h * scale}px`,
                        border: `2px dashed ${color}`,
                      }}
                    />
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
