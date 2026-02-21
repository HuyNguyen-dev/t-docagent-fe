"use client";

import { useState, useCallback, useEffect } from "react";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Plus, X, FileText, Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  MCPServerConfigRequest,
  MCPServerAdvancedConfigsStdio,
} from "@/types/actions";

// Form validation schema for Stdio
const importActionSchema = z
  .object({
    name: z
      .string()
      .min(1, "MCP Server Name is required")
      .max(100, "MCP Server Name cannot exceed 100 characters")
      .regex(
        /^[a-zA-Z0-9\s_-]+$/,
        "Name can only contain letters, numbers, spaces, underscores, and hyphens"
      ),
    description: z
      .string()
      .min(1, "Description is required")
      .max(500, "Description cannot exceed 500 characters"),
    transport: z.literal("stdio"),
    version: z.string(),
    python_file: z.object({
      name: z.string(),
      uploaded: z.boolean(),
    }),
    advanced_configs: z.object({
      command: z.string().min(1, "Command is required"),
      args: z.array(z.string()),
      env: z.array(
        z.object({
          key: z.string().min(1, "Env key is required"),
          value: z.string().min(1, "Env value is required"),
        })
      ),
      encoding: z.string(),
    }),
  })
  .refine(
    (data) => {
      if (data.advanced_configs.command === "python") {
        return data.python_file.uploaded;
      }
      return true;
    },
    {
      message: "Python file is required",
      path: ["python_file"],
    }
  );

type ImportActionFormData = z.infer<typeof importActionSchema>;

// Command options for MCP Server
const COMMAND_OPTIONS = [
  { value: "python", label: "Python" },
  { value: "docker", label: "Docker" },
];

// Encoding options for text processing
const ENCODING_OPTIONS = [{ value: "utf-8", label: "UTF-8" }];

const defaultImportFormValues: ImportActionFormData = {
  name: "",
  description: "",
  transport: "stdio",
  version: "",
  python_file: { name: "", uploaded: false },
  advanced_configs: {
    command: COMMAND_OPTIONS[0].value,
    args: [],
    env: [],
    encoding: "utf-8",
  },
};

interface ImportMCPServerFormProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: { data: MCPServerConfigRequest; file: File }) => void;
  isImportPending: boolean;
  isUpdateStdioPending: boolean;
  editData?: {
    id: string;
    name: string;
    description: string;
    transport: "stdio";
    version: string;
    advanced_configs: MCPServerAdvancedConfigsStdio;
  };
}

export default function ImportMCPServerForm({
  isOpen,
  onOpenChange,
  onSubmit,
  isImportPending,
  isUpdateStdioPending,
  editData,
}: ImportMCPServerFormProps) {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [frozenEditData, setFrozenEditData] = useState(editData);
  const [visibleValues, setVisibleValues] = useState<boolean[]>([]);

  const importForm = useForm<ImportActionFormData>({
    resolver: zodResolver(importActionSchema),
    defaultValues: defaultImportFormValues,
    mode: "onChange", // Enable real-time validation
  });

  const {
    fields: importEnvFields,
    append: appendImportEnv,
    remove: removeImportEnv,
  } = useFieldArray({
    control: importForm.control,
    name: "advanced_configs.env",
  });

  // Function to fetch file from URL and convert to File object
  const fetchFileFromUrl = useCallback(
    async (fileUri: string, fileName: string): Promise<File | null> => {
      try {
        const response = await fetch(fileUri);
        if (!response.ok) {
          throw new Error(`Failed to fetch file: ${response.statusText}`);
        }

        const blob = await response.blob();

        // Create a File object from the blob
        const file = new File([blob], fileName, {
          type: blob.type || "text/x-python",
          lastModified: Date.now(),
        });

        return file;
      } catch (error) {
        console.error("Error fetching file from URL:", error);
        return null;
      }
    },
    []
  );

  const getFileNameFromUrl = (url: string): string => {
    const urlWithoutQuery = url.split("?")[0];
    return (
      urlWithoutQuery.substring(urlWithoutQuery.lastIndexOf("/") + 1) ?? ""
    );
  };

  // Sync frozenEditData with editData when opening modal
  useEffect(() => {
    if (isOpen && editData) {
      setFrozenEditData(editData);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Reset form when dialog closes
  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (!open) {
        // Delay form reset to avoid visual flash
        setTimeout(() => {
          importForm.reset(defaultImportFormValues);
          setUploadedFile(null);
          setFrozenEditData(undefined);
        }, 200); // Increased timeout slightly
      }
      onOpenChange(open);
    },
    [importForm, onOpenChange]
  );

  // Update form when frozenEditData changes
  useEffect(() => {
    if (frozenEditData) {
      // Helper function to transform object to array
      const objectToArray = (obj: Record<string, string>) =>
        Object.entries(obj || {}).map(([key, value]) => ({ key, value }));

      const transformedData: ImportActionFormData = {
        name: frozenEditData.name,
        description: frozenEditData.description,
        transport: frozenEditData.transport,
        version: frozenEditData.version,
        python_file: {
          name: frozenEditData.advanced_configs.command,
          uploaded: true,
        },
        advanced_configs: {
          command: frozenEditData.advanced_configs.command,
          args: frozenEditData.advanced_configs.args || [],
          env: objectToArray(frozenEditData.advanced_configs.env),
          encoding: frozenEditData.advanced_configs.encoding,
        },
      };
      importForm.reset(transformedData);

      // Fetch file from URL if file_uri is available
      if (frozenEditData.advanced_configs.file_uri) {
        fetchFileFromUrl(
          frozenEditData.advanced_configs.file_uri,
          getFileNameFromUrl(frozenEditData.advanced_configs.file_uri)
        )
          .then((file) => {
            if (file) {
              setUploadedFile(file);
              // Update form to show file is uploaded
              importForm.setValue("python_file", {
                name: file.name,
                uploaded: true,
              });
            }
          })
          .catch((error) => {
            console.error("Failed to load Python file:", error);
            // Set uploaded to false if file fetch fails
            importForm.setValue("python_file", {
              name:
                getFileNameFromUrl(frozenEditData.advanced_configs.file_uri || "") ||
                "",
              uploaded: false,
            });
          });
      }
    }
  }, [frozenEditData, importForm, fetchFileFromUrl]);

  const handleSubmit = useCallback(
    (data: ImportActionFormData) => {
      // Helper function to transform array to object
      const arrayToObject = (arr: { key: string; value: string }[]) =>
        arr.reduce((acc, item) => {
          acc[item.key] = item.value;
          return acc;
        }, {} as Record<string, string>);

      const transformedData: MCPServerConfigRequest = {
        name: data.name,
        description: data.description,
        transport: data.transport,
        version: data.version,
        advanced_configs: {
          command: data.advanced_configs.command,
          args: data.advanced_configs.args,
          env: arrayToObject(data.advanced_configs.env),
          encoding: data.advanced_configs.encoding,
        } as MCPServerAdvancedConfigsStdio,
      };

      onSubmit({
        data: transformedData,
        file: uploadedFile as File,
      });
    },
    [onSubmit, uploadedFile]
  );

  const handleAppendImportEnv = useCallback(() => {
    appendImportEnv({ key: "", value: "" });
    setVisibleValues((prev: boolean[]) => [...prev, false]);
  }, [appendImportEnv]);

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          onClick={() => {
            if (!editData) {
              importForm.reset(defaultImportFormValues);
              setUploadedFile(null);
            }
            onOpenChange(true);
          }}>
          <Plus />
          Import MCP Server
        </Button>
      </DialogTrigger>
      <DialogContent
        onCloseAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
        className="sm:max-w-xl flex flex-col max-h-[80vh] overflow-x-hidden overflow-y-auto scrollbar-gutter-stable">
        <DialogHeader>
          <DialogTitle>
            {frozenEditData ? "Edit MCP Server" : "Import MCP Server"}
          </DialogTitle>
          <DialogDescription>
            Provide MCP Server configuration. DocAgent supports Stdio transport for
            local MCP servers.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={importForm.handleSubmit(handleSubmit)}
          className="flex flex-col flex-1">
          <div className="flex flex-col gap-4 flex-1">
            <div className="flex flex-col gap-2">
              <Label
                htmlFor="import-server-name"
                className="flex items-center gap-1">
                MCP Server Name
                <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="name"
                control={importForm.control}
                render={({ field, fieldState }) => (
                  <>
                    <Input
                      id="import-server-name"
                      placeholder="MCP Server Name"
                      {...field}
                      aria-invalid={!!fieldState.error}
                      aria-describedby={
                        fieldState.error
                          ? "import-server-name-error"
                          : undefined
                      }
                    />
                    {fieldState.error && (
                      <span
                        id="import-server-name-error"
                        className="text-sm text-red-500">
                        {fieldState.error.message}
                      </span>
                    )}
                  </>
                )}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label
                htmlFor="import-description"
                className="flex items-center gap-1">
                Description
                <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="description"
                control={importForm.control}
                render={({ field, fieldState }) => (
                  <>
                    <Textarea
                      id="import-description"
                      placeholder="Describe the MCP Server you want to import."
                      {...field}
                      aria-invalid={!!fieldState.error}
                      aria-describedby={
                        fieldState.error
                          ? "import-description-error"
                          : undefined
                      }
                    />
                    {fieldState.error && (
                      <span
                        id="import-description-error"
                        className="text-sm text-red-500">
                        {fieldState.error.message}
                      </span>
                    )}
                  </>
                )}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="import-version">Version</Label>
              <Controller
                name="version"
                control={importForm.control}
                render={({ field, fieldState }) => (
                  <>
                    <Input
                      id="import-version"
                      placeholder="Version of the MCP Server"
                      {...field}
                      aria-invalid={!!fieldState.error}
                      aria-describedby={
                        fieldState.error ? "import-version-error" : undefined
                      }
                    />
                    {fieldState.error && (
                      <span
                        id="import-version-error"
                        className="text-sm text-red-500">
                        {fieldState.error.message}
                      </span>
                    )}
                  </>
                )}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="import-command">Command</Label>
              <Controller
                name="advanced_configs.command"
                control={importForm.control}
                render={({ field, fieldState }) => (
                  <>
                    <Select
                      onValueChange={(value) => {
                        field.onChange(value);
                        if (value !== "python") {
                          setUploadedFile(null);
                          importForm.setValue("python_file", {
                            name: "",
                            uploaded: false,
                          });
                        }
                      }}
                      defaultValue={COMMAND_OPTIONS[0].value}
                      value={field.value || COMMAND_OPTIONS[0].value}>
                      <SelectTrigger className="w-full ">
                        <SelectValue defaultValue={COMMAND_OPTIONS[0].value} />
                      </SelectTrigger>
                      <SelectContent className="overflow-visible">
                        {COMMAND_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldState.error && (
                      <span
                        id="import-command-error"
                        className="text-sm text-red-500">
                        {fieldState.error.message}
                      </span>
                    )}
                  </>
                )}
              />
            </div>
            {importForm.watch("advanced_configs.command") === "python" && (
              <div className="flex flex-col gap-2">
                <Label
                  htmlFor="python-file"
                  className="flex items-center gap-1">
                  Python File
                  <span className="text-red-500">*</span>
                </Label>
                <Controller
                  name="python_file"
                  control={importForm.control}
                  render={({ fieldState }) => (
                    <div className="space-y-2">
                      {uploadedFile ? (
                        <div className="flex items-center justify-between gap-2 p-3 rounded-lg border border-gray-200">
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <FileText className="h-5 w-5 text-gray-500 shrink-0 mt-0.5" />
                            <div className="flex-1 min-w-0 w-0">
                              <span
                                title={uploadedFile.name}
                                className="text-gray-700 font-medium whitespace-pre-wrap break-all break-words inline-block w-full">
                                {uploadedFile.name}
                              </span>
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="text-gray-500 hover:text-red-600 shrink-0 pointer-events-auto"
                            style={{ zIndex: 20 }}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();

                              setUploadedFile(null);

                              // Reset form python_file field
                              importForm.setValue(
                                "python_file",
                                {
                                  name: "",
                                  uploaded: false,
                                },
                                { shouldValidate: true }
                              );

                              // Reset file input
                              const fileInput = document.getElementById(
                                "python-file"
                              ) as HTMLInputElement;
                              if (fileInput) {
                                fileInput.value = "";
                              }

                              // Trigger validation to show error again
                              importForm.trigger("python_file");
                            }}>
                            <X className="size-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="relative group cursor-pointer">
                          <div
                            className={`border-2 border-dashed border-muted-foreground/25 rounded-lg p-3 text-center transition-colors group-hover:border-primary ${
                              fieldState.error ? "border-red-500" : ""
                            }`}>
                            <div className="flex flex-col items-center justify-center space-y-2">
                              <Plus className="h-6 w-6 text-gray-400 group-hover:text-primary transition-colors" />
                              <div>
                                <p className="text-sm font-medium text-primary">
                                  Add Files
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  Upload a Python file relevant to the MCP
                                  server
                                </p>
                              </div>
                            </div>
                          </div>
                          <input
                            id="python-file"
                            type="file"
                            accept=".py"
                            className="absolute inset-0 opacity-0 cursor-pointer z-10"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                // Validate file extension
                                if (!file.name.endsWith(".py")) {
                                  // Set form error instead of using alert
                                  importForm.setError("python_file", {
                                    type: "manual",
                                    message:
                                      "Please select a Python (.py) file",
                                  });
                                  e.target.value = "";
                                  return;
                                }

                                setUploadedFile(file);

                                // Update form python_file field
                                importForm.setValue(
                                  "python_file",
                                  {
                                    name: file.name,
                                    uploaded: true,
                                  },
                                  { shouldValidate: true }
                                );

                                // Clear any existing errors
                                importForm.clearErrors("python_file");
                                importForm.trigger("python_file");
                              }
                            }}
                          />
                        </div>
                      )}
                      {fieldState.error && (
                        <span className="text-sm text-red-500">
                          {fieldState.error.message}
                        </span>
                      )}
                    </div>
                  )}
                />
              </div>
            )}
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="advanced-settings">
                <AccordionTrigger className="cursor-pointer">
                  Advanced Settings
                </AccordionTrigger>
                <AccordionContent className="space-y-4">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="import-args">Arguments</Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => {
                          const currentArgs =
                            importForm.getValues("advanced_configs.args") || [];
                          importForm.setValue("advanced_configs.args", [
                            ...currentArgs,
                            "",
                          ]);
                        }}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    {(importForm.watch("advanced_configs.args") || []).map(
                      (_, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-2">
                          <Controller
                            name={`advanced_configs.args.${index}`}
                            control={importForm.control}
                            render={({ field, fieldState }) => (
                              <Input
                                placeholder="Enter argument"
                                {...field}
                                aria-invalid={!!fieldState.error}
                              />
                            )}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => {
                              const currentArgs =
                                importForm.getValues("advanced_configs.args") ||
                                [];
                              importForm.setValue(
                                "advanced_configs.args",
                                currentArgs.filter((_, i) => i !== index)
                              );
                            }}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      )
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="import-encoding">Encoding</Label>
                    <Controller
                      name="advanced_configs.encoding"
                      control={importForm.control}
                      render={({ field, fieldState }) => (
                        <>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select an encoding" />
                            </SelectTrigger>
                            <SelectContent className="overflow-visible">
                              {ENCODING_OPTIONS.map((option) => (
                                <SelectItem
                                  key={option.value}
                                  value={option.value}>
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {fieldState.error && (
                            <span
                              id="import-encoding-error"
                              className="text-sm text-red-500">
                              {fieldState.error.message}
                            </span>
                          )}
                        </>
                      )}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="import-env">Environment Variables</Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={handleAppendImportEnv}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    {importEnvFields.map((env, index) => (
                      <div key={env.id} className="flex items-center gap-2">
                        <div className="w-[calc(50%-1rem)]">
                          <Controller
                            name={`advanced_configs.env.${index}.key`}
                            control={importForm.control}
                            render={({ field, fieldState }) => (
                              <Input
                                placeholder="Key"
                                {...field}
                                className="w-full"
                                aria-invalid={!!fieldState.error}
                                aria-describedby={
                                  fieldState.error
                                    ? `import-env-key-${index}-error`
                                    : undefined
                                }
                              />
                            )}
                          />
                        </div>
                        <div className="w-[calc(50%-1rem)] relative">
                          <Controller
                            name={`advanced_configs.env.${index}.value`}
                            control={importForm.control}
                            render={({ field, fieldState }) => (
                              <Input
                                placeholder="Value"
                                type={visibleValues[index] ? "text" : "password"}
                                {...field}
                                className="w-full pr-8"
                                aria-invalid={!!fieldState.error}
                                aria-describedby={
                                  fieldState.error
                                    ? `import-env-value-${index}-error`
                                    : undefined
                                }
                              />
                            )}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-1 top-1/2 -translate-y-1/2 hover:bg-transparent"
                            onClick={() => {
                              setVisibleValues((prev: boolean[]) => {
                                const newState = [...prev];
                                newState[index] = !newState[index];
                                return newState;
                              });
                            }}
                          >
                            {visibleValues[index] ? (
                              <EyeOff className="h-6 w-6" />
                            ) : (
                              <Eye className="h-6 w-6" />
                            )}
                          </Button>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            removeImportEnv(index);
                            setVisibleValues((prev: boolean[]) => prev.filter((_, i) => i !== index));
                          }}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
          <DialogFooter className="flex-shrink-0 border-t pt-4">
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={isImportPending || isUpdateStdioPending}
              loading={isImportPending || isUpdateStdioPending}>
              {frozenEditData ? "Update" : "Import"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
