import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';
import { useMemo, useRef, useState, useEffect } from 'react';
import LoadingContent from './loading-content';

interface FilePreviewProps {
  fileUrl: string | null;
}

const FilePreview: React.FC<FilePreviewProps> = ({ fileUrl }) => {
  const [numPages, setNumPages] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(800);

  // Auto update container width for responsiveness
  useEffect(() => {
    if (typeof window !== 'undefined') {
      pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;
    } else {
      pdfjs.GlobalWorkerOptions.workerSrc = '/javascript/pdf.worker.min.mjs';
    }
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });

    resizeObserver.observe(containerRef.current);

    return () => resizeObserver.disconnect();
  }, []);

  const extension = useMemo(() => {
    if (!fileUrl) return '';
    const match = fileUrl.match(/\.(\w+)(\?|$)/);
    return match?.[1]?.toLowerCase() ?? '';
  }, [fileUrl]);

  const isPdf = extension === 'pdf';
  const isImage = ['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(extension);

  const handleLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
  };

  if (!fileUrl) {
    return <div className="text-gray-400 text-center p-4">No file selected</div>;
  }

  if (isPdf) {
    return (
      <div
        ref={containerRef}
        className="w-full h-full overflow-auto bg-black/90 px-2 py-4 rounded border border-gray-600"
      >
        <Document
          file={fileUrl}
          key={fileUrl}
          onLoadSuccess={handleLoadSuccess}
          loading={
            <div className="h-[72vh] flex items-center justify-center">
              <LoadingContent />
            </div>
          }
          error={<div className="text-red-500 text-center">Failed to load PDF.</div>}
        >
          {Array.from({ length: numPages }, (_, i) => (
            <Page
              key={`page_${i + 1}`}
              pageNumber={i + 1}
              renderAnnotationLayer={false}
              renderTextLayer={true}
              width={Math.min(containerWidth - 16, 900)}
              className="flex justify-center mx-auto my-4 shadow-md border border-gray-300 rounded bg-white"
            />
          ))}
        </Document>
      </div>
    );
  }

  if (isImage) {
    return (
      <div className="flex items-center justify-center w-full h-full p-4 bg-white rounded border">
        <img
          src={fileUrl}
          alt="Preview"
          className="max-w-full max-h-full object-contain"
        />
      </div>
    );
  }

  return (
    <div className="text-red-500 text-center p-4">
      Unsupported file type: <strong>{extension}</strong>
    </div>
  );
};

export default FilePreview;
