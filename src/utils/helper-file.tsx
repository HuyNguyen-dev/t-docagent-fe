import Image from "next/image";
import { File } from 'lucide-react';
export const getFileIcon = (file: string) => {
  if (!file) return <File size={20} />;

  if (file === "application/pdf")
    return (
      <Image src="/images/pdf.svg" alt="pdf" height={20} width={20} priority />
    );

  if (
    file === "application/msword" ||
    file === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  )
    return (
      <Image src="/images/word.svg" alt="word" height={20} width={20} priority />
    );

  if (
    file === "application/vnd.ms-excel" || // .xls
    file === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" // .xlsx
  )
    return (
      <Image src="/images/excel.svg" alt="excel" height={20} width={20} priority />
    );

  if (file === "application/json")
    return (
      <Image src="/images/json.svg" alt="json" height={20} width={20} priority />
    );

  if (file === "text/plain")
    return (
      <Image src="/images/txt.svg" alt="txt" height={20} width={20} className="dark:invert" priority />
    );
  if (file === "text/markdown")
    return (
      <Image
        src="/images/markdown.svg"
        alt="markdown"
        height={20}
        width={20}
        className="dark:invert"
        priority
      />
    );
  if (file.startsWith("image/"))
    return (
      <Image src="/images/image-icon.svg" alt="image" height={20} width={20} className="dark:invert" priority />
    );

  return <File size={20} />;
};
export const getFileExtension = (filename?: string) => {
  if (!filename) return ""
  return filename.split(".").pop()?.toLowerCase() || ""
}

export const getMimeTypeFromExtension = (ext: string) => {
  switch (ext) {
    case "doc":
    case "docx":
      return "application/msword"
    case "pdf":
      return "application/pdf"
    case "xls":
    case "xlsx":
      return "application/vnd.ms-excel"
    case "ppt":
    case "pptx":
      return "application/vnd.ms-powerpoint"
    case "txt":
      return "text/plain"
    case "png":
    case "jpg":
    case "jpeg":
    case "gif":
      return "image/*"
    default:
      return "application/octet-stream"
  }
}
