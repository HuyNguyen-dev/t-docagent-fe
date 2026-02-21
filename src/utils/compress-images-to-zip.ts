import JSZip from "jszip";
import { getDocument } from "pdfjs-dist";
import * as pdfjsLib from "pdfjs-dist";
import { Rectangle } from "@/types/document-annotation";
import domtoimage from "dom-to-image-more";
import axios from "axios";
import { RED_COLOR_DEFAULT } from "@/constants";

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

export const compressImagesToZip = async (
  sourceType: "pdf" | "dom",
  options: {
    pdfUrl?: string;
    rectanglesByPage?: Rectangle[];
    domNode?: HTMLElement;
    pdfBlobRef?: Blob | null;
  }
): Promise<Blob> => {
  const zip = new JSZip();
  const folder = zip.folder(sourceType === "pdf" ? "annotated_pages" : "annotated_dom")!;
  if (sourceType === "pdf" && options.pdfUrl && options.rectanglesByPage) {
    const response = await axios.get(options.pdfUrl, { responseType: "blob" });
    const pdfBlob = response.data;
    const arrayBuffer = await pdfBlob.arrayBuffer();
    const pdf = await getDocument({ data: arrayBuffer }).promise;

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 2 });

      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d")!;
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      await page.render({ canvasContext: context, viewport }).promise;

      const [, , pageWidth, pageHeight] = page.view;
      const scaleX = viewport.width / pageWidth;
      const scaleY = viewport.height / pageHeight;
      const rects = options.rectanglesByPage.filter((r) => r.page === i);
      rects.forEach(({ x, y, w, h, color }) => {
        context.strokeStyle = color || RED_COLOR_DEFAULT;
        context.lineWidth = 2;
        context.strokeRect(x * scaleX, y * scaleY, w * scaleX, h * scaleY);
      });

      // 👉 Convert canvas to PNG blob
      const blob = await new Promise<Blob>((resolve) =>
        canvas.toBlob((b) => resolve(b!), "image/png")
      );
      folder.file(`page-${i}.png`, blob);
    }
  }

  if (sourceType === "dom" && options.domNode) {
    const dataUrl = await domtoimage.toPng(options.domNode);
    const imageBlob = await fetch(dataUrl).then((res) => res.blob());
    folder.file("annotated-image.png", imageBlob);
  }

  return zip.generateAsync({ type: "blob" });
};