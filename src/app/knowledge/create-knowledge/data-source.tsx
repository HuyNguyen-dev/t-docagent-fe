"use client";
import React, { useState, useRef } from "react";
import { Input } from "@/components/ui/input";
import { RadioGroup } from "@/components/ui/radio-group";
import {
  ArrowRight,
  CloudUpload,
  Dot,
  Earth,
  FileText,
  FolderClosed,
  SquareActivity,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getFileIcon } from "@/utils/helper-file";
import { Button } from "@/components/ui/button";
import { DataSourceProps } from "@/types/knowledge";
import { useCreateKbEmpty, useGetKnowledgeBase } from "../hooks/use-knowledge-type";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useParams, useRouter } from "next/navigation";
import z from "zod";
import { MAX_FILE_SIZE_MB } from "@/constants";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Textarea } from "@/components/ui/textarea";

const options = [
  {
    id: "file",
    label: "Import from file",
    icon: <FileText size={22} className="text-primary" />,
  },
  {
    id: "notion",
    label: "Sync from Notion",
    icon: <SquareActivity size={22} className="text-primary" />,
  },
  {
    id: "website",
    label: "Sync from website",
    icon: <Earth size={22} className="text-primary" />,
  },
];
const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
  "application/msword", // .doc
  "text/plain", // .txt
  "text/html", // .html
  "text/csv", // .csv
  "application/vnd.ms-excel", // .xls
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
];


const createKbSchema = (listName: string[], hasId?: boolean) =>
  z.object({
    name: hasId
      ? z.string().optional()
      : z.string()
        .min(1, "Knowledge name is required")
        .max(100, "Knowledge name cannot exceed 100 characters")
        .regex(/^[a-zA-Z0-9_]+$/, "Knowledge name must contain only letters, numbers and underscores (_)")
        .refine((val) => !/__/.test(val), {
          message: "The Knowledge name cannot contain multiple consecutive underscores.",
        })
        .refine((val) => !/^_|_$/.test(val), {
          message: "Knowledge name cannot begin or end with an underscore.",
        })
        .refine((val) => /[A-Za-z]/.test(val), {
          message: "Knowledge name must contain at least one letter.",
        })
        .refine((val) => !listName.includes(val), {
          message: "This Knowledge name is already taken. Please choose another one.",
        }),
    description: hasId
      ? z.string().optional()
      : z.string()
        .min(1, "Knowledge description is required")
        .max(500, "Knowledge description cannot exceed 500 characters"),
    file: z
      .custom<File | undefined>((file) => file === undefined || file instanceof File)
      .refine((file) => file !== undefined, "A file is required")
      .refine(
        (file) => !file || ALLOWED_FILE_TYPES.includes(file.type),
        "Only PDF, Word, Excel, Text, HTML, and CSV files are allowed."
      )
      .refine(
        (file) => !file || file.size <= MAX_FILE_SIZE_MB * 1024 * 1024,
        `File size must not exceed ${MAX_FILE_SIZE_MB}MB.`
      ),
  });
const createEmptyKbSchema = (listName: string[]) =>
  z.object({
    name: z.string()
      .min(1, "Knowledge name is required")
      .max(100, "Knowledge name cannot exceed 100 characters")
      .regex(/^[a-zA-Z0-9_]+$/, "Knowledge name must contain only letters, numbers and underscores (_)")
      .refine((val) => !/__/.test(val), {
        message: "The Knowledge name cannot contain multiple consecutive underscores.",
      })
      .refine((val) => !/^_|_$/.test(val), {
        message: "Knowledge name cannot begin or end with an underscore.",
      })
      .refine((val) => /[A-Za-z]/.test(val), {
        message: "Knowledge name must contain at least one letter.",
      })
      .refine((val) => !listName.includes(val), {
        message: "This Knowledge name is already taken. Please choose another one.",
      }),
    description:
      z.string()
        .min(1, "Knowledge description is required")
        .max(500, "Knowledge description cannot exceed 500 characters"),
  });

type CreateKbForm = {
  name?: string;
  description?: string;
  file?: File;
};
type CreateEmptyKbForm = {
  name: string;
  description: string;
};
export default function DataSource({
  handleNext,
  knowledgeName,
  setKnowledgeName,
  files,
  setFiles,
  kbDescription,
  setKbDescription
}: DataSourceProps) {
  const router = useRouter();
  const { id } = useParams();
  const [chooseDS, setChooseDS] = useState<string>("file");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isKbEmpty, setIsKbEmpty] = useState<boolean>(false);
  const { data: listName } = useGetKnowledgeBase();
  const { createKbEmptyMutate, isPending: isPendingEmpty } = useCreateKbEmpty();
  const {
    register: registerMain,
    handleSubmit: handleSubmitMain,
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { errors: errorsMain },
  } = useForm<CreateKbForm>({
    resolver: zodResolver(createKbSchema(listName?.knowledge_bases ?? [], !!id)),
    mode: "onChange",
    shouldUnregister: false,
    defaultValues: { name: knowledgeName, description: kbDescription, file: files?.file },
  });
  const {
    register: registerDialog,
    handleSubmit: handleSubmitDialog,
    reset: resetDialog,
    formState: { errors: errDialog },
  } = useForm<CreateEmptyKbForm>({
    resolver: zodResolver(createEmptyKbSchema(listName?.knowledge_bases ?? [])),
    mode: "onChange",
    shouldUnregister: false,
    defaultValues: { name: "", description: "" },
  });
  const file = watch("file");
  const name = watch("name");
  const description = watch("description");

  const validateFile = React.useCallback((file: File): string | null => {
    const isValidType = ALLOWED_FILE_TYPES.includes(file.type);

    if (!isValidType) {
      return "Invalid file type. Only PDF, Word, Excel, Text, HTML, and CSV files are allowed.";
    }

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      return `File size must not exceed ${MAX_FILE_SIZE_MB}MB.`;
    }

    return null;
  }, []);
  const handleFileChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];

      if (!file) {
        clearErrors("file");
        return;
      }
      const fileError = validateFile(file);
      if (fileError) {
        setError("file", { type: "validation", message: fileError });
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }

      setValue("file", file);
      clearErrors("file");
    },
    [validateFile, setValue, clearErrors, setError]
  );
  const onSubmit = (values: CreateKbForm) => {
    if (!id) {
      setKnowledgeName?.(values.name?.toLowerCase() || '');
      setKbDescription?.(values.description || '');
    }
    setFiles({
      file: values.file,
      extension: values.file?.name.split(".").pop()?.toUpperCase() || "",
    });
    handleNext("");
  };
  const onSubmitDialog = async (value: CreateEmptyKbForm) => {
    try {
      const res = await createKbEmptyMutate({
        kb_name: value.name.toLowerCase() || "",
        description: value.description || ""
      });
      if (res?.data) {
        router.push(`/knowledge/${res.data}/content/documents`);
      }
    } catch (e) {
      console.error("createKbEmptyMutate error", e);
    } finally {
      resetDialog()
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmitMain(onSubmit)} className="w-[800px] px-10">
        {!id && (
          <>
            {/* Knowledge Name */}
            <div>
              <h3 className="font-semibold text-gray-900 text-sm mb-2">
                Knowledge Name
              </h3>
              <Input
                type="text"
                placeholder="Enter knowledge name"
                className={`w-full pr-3 py-3 ${errorsMain.name ? "border-red-500" : ""}`}
                {...registerMain("name", {
                  onChange: (e) => {
                    e.target.value = e.target.value.replace(/\s+/g, "_");
                  },
                })}
              />
              {errorsMain.name && (
                <p className="text-red-500 text-sm mt-1">
                  {errorsMain.name.message}
                </p>
              )}
            </div>
            <div className="w-full my-7">
              <h3 className="font-semibold text-gray-900 text-sm mb-2">
                Knowledge Description
              </h3>
              <Textarea
                className={`w-full pr-3 py-3 ${errorsMain.description ? "border-red-500" : ""}`}
                placeholder="Input Knowledge Description."
                {...registerMain("description")}
              />
              {errorsMain.description && (
                <p className="text-red-500 text-sm mt-1">
                  {errorsMain.description.message}
                </p>
              )}
            </div>
            <div className="w-full my-7">
              <h3 className="font-semibold text-gray-900 text-sm mb-2">
                Data Source
              </h3>
              <RadioGroup
                value={chooseDS}
                onValueChange={(value) => setChooseDS(value)}
                className="flex items-center gap-5 cursor-pointer"
              >
                {options.map((opt) => (
                  <div
                    key={opt.id}
                    onClick={() => setChooseDS("file")}
                    className={cn(
                      "max-w-[250px] w-full border rounded-sm flex items-center bg-white p-3 transition",
                      chooseDS === opt.id
                        ? "border-primary"
                        : "border-gray-300",
                      opt.id !== "file" && "cursor-not-allowed opacity-50"
                    )}
                  >
                    <div className="p-1.5 flex justify-center items-center dark:bg-white rounded-sm">
                      {opt.icon}
                    </div>
                    <div className="ml-2">
                      <h3 className="font-semibold text-gray-900 text-sm">
                        {opt.label}
                      </h3>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </div>
          </>
        )}
        {/* Upload file */}
        <div>
          <h3 className="font-semibold text-gray-900 text-sm mb-2">Upload file</h3>

          {file ? (
            <div className="mt-4 w-full">
              <div className="flex justify-between items-center gap-5 px-3 py-2 bg-[#eaecf0] dark:bg-[#666] rounded-md text-sm">
                <div className="flex items-center gap-3">
                  {getFileIcon(file?.type || "")}
                  <div className="flex flex-col">
                    <span className="break-words max-w-[700px]">{file?.name || ""}</span>
                    <div className="flex items-center">
                      <span className="text-[12px] text-gray-500">{file?.name.split(".").pop()?.toUpperCase()}</span>
                      <Dot size={10} />
                      <span className="text-[12px] text-gray-500">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </span>
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  onClick={() => setValue("file", undefined)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <div
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files[0];
                  if (f) setValue("file", f, { shouldValidate: true });
                }}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => fileInputRef.current?.click()}
                className={`w-full border-2 border-dashed rounded-lg p-6 bg-gray-50 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-gray-100 transition ${errorsMain.file ? "border-red-500" : "border-gray-300"
                  }`}
              >
                <CloudUpload size={24} className="text-gray-500 mb-2" />
                <p className="text-gray-700 text-sm">
                  Drag and drop PDF, Word, Excel, Text, HTML, and CSV files, or{" "}
                  <span className="text-blue-600 font-medium">Browse</span>
                </p>
                <p className="text-gray-500 text-xs mt-2 max-w-[500px]">
                  Supported file types: PDF, Word, Excel, Text, HTML, and CSV. Maximum file size: {MAX_FILE_SIZE_MB}MB each.
                </p>
                <input
                  type="file"
                  accept={ALLOWED_FILE_TYPES.join(",")}
                  ref={fileInputRef}
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>
              {errorsMain.file && (
                <p className="text-red-500 text-sm mt-2">{errorsMain.file.message}</p>
              )}
            </div>
          )}
        </div>

        {/* Next button */}
        <div className="flex justify-end gap-2 mt-6">
          <Button
            type="submit"
            disabled={
              id
                ? !file || !!errorsMain.file
                : !file || !name || !description || !!errorsMain.name || !!errorsMain.file || !!errorsMain.description
            }
            className="flex items-center gap-2 !px-[20px]"
          >
            Next <ArrowRight size={16} />
          </Button>
        </div>
      </form >
      {/* Empty knowledge dialog */}
      {!id && (
        <Dialog
          open={isKbEmpty}
          onOpenChange={(open) => {
            setIsKbEmpty(open);
          }}
        >
          <DialogTrigger asChild>
            <div className="border-t-1 max-w-[800px] pt-5 mt-5 text-sm text-primary flex items-center gap-1 cursor-pointer">
              <FolderClosed size={16} /> I want to create an empty Knowledge
            </div>
          </DialogTrigger>

          <DialogContent
            className="sm:max-w-[500px]"
            onOpenAutoFocus={(e) => e.preventDefault()}
          >
            <form onSubmit={(e) => { e.preventDefault(); handleSubmitDialog(onSubmitDialog)(e); }}>
              <DialogHeader>
                <DialogTitle>Create an empty Knowledge</DialogTitle>
                <DialogDescription>
                  An empty Knowledge will contain no document, and you can upload
                  documents any time.
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 my-3">
                <div className="w-full">
                  <h3 className="font-semibold text-gray-900 text-sm mb-2">
                    Knowledge name
                  </h3>
                  <Input
                    id="empty-name"
                    placeholder="Input Knowledge name"
                    {...registerDialog("name", {
                      onChange: (e) => {
                        e.target.value = e.target.value.replace(/\s+/g, "_");
                      },
                    })}
                    className={`w-full pr-3 py-2 ${errDialog.name ? "border-red-500" : ""
                      }`}
                  />
                  {errDialog.name && (
                    <p className="text-red-500 text-sm">
                      {errDialog.name.message}
                    </p>
                  )}
                </div>
                <div className="w-full my-2">
                  <h3 className="font-semibold text-gray-900 text-sm mb-2">
                    Knowledge Description
                  </h3>
                  <Textarea
                    className={`w-full pr-3 py-3 ${errDialog.description ? "border-red-500" : ""}`}
                    placeholder="Input Knowledge Description."
                    {...registerDialog("description")}
                  />
                  {errDialog.description && (
                    <p className="text-red-500 text-sm mt-1">
                      {errDialog.description.message}
                    </p>
                  )}
                </div>
              </div>

              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline" onClick={() => { resetDialog() }}>Cancel</Button>
                </DialogClose>
                <Button
                  type="submit"
                  loading={isPendingEmpty}
                  disabled={isPendingEmpty}
                >
                  Create
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
