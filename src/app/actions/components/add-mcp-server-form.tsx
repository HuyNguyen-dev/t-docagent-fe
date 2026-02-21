"use client";

import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Plus, X, Server } from "lucide-react";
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
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  MCPServerConfigRequest,
  MCPServerAdvancedConfigsHttp,
} from "@/types/actions";
import { useCallback, useEffect, useState } from "react";

// Form validation schema for StreamableHttp
const addActionSchema = z.object({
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
  transport: z.literal("streamable_http"),
  version: z.string(),
  advanced_configs: z.object({
    url: z.string().min(1, "URL is required").url("Please enter a valid URL"),
    headers: z.array(
      z.object({
        key: z.string().min(1, "Header key is required"),
        value: z.string().min(1, "Header value is required"),
      })
    ),
    timeout: z.number().min(0, "Timeout must be positive"),
    sse_read_timeout: z.number().min(0, "SSE read timeout must be positive"),
  }),
});

type AddActionFormData = z.infer<typeof addActionSchema>;

// Default values
const defaultFormValues: AddActionFormData = {
  name: "",
  description: "",
  transport: "streamable_http",
  version: "",
  advanced_configs: {
    url: "",
    headers: [],
    timeout: 30,
    sse_read_timeout: 30,
  },
};

interface AddMCPServerFormProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: MCPServerConfigRequest) => void;
  isPending: boolean;
  isUpdatePending: boolean;
  editData?: {
    id: string;
    name: string;
    description: string;
    transport: "streamable_http";
    version: string;
    advanced_configs: MCPServerAdvancedConfigsHttp;
  };
}

export default function AddMCPServerForm({
  isOpen,
  onOpenChange,
  onSubmit,
  isPending,
  isUpdatePending,
  editData,
}: AddMCPServerFormProps) {
  const [frozenEditData, setFrozenEditData] = useState(editData);
  
  const form = useForm<AddActionFormData>({
    resolver: zodResolver(addActionSchema),
    defaultValues: defaultFormValues,
    mode: "onChange", // Enable real-time validation
  });

  const {
    fields: headerFields,
    append: appendHeader,
    remove: removeHeader,
  } = useFieldArray({
    control: form.control,
    name: "advanced_configs.headers",
  });

  // Sync frozenEditData with editData when opening modal
  useEffect(() => {
    if (isOpen  && editData) {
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
          form.reset(defaultFormValues);
          setFrozenEditData(undefined);
        }, 200); // Increased timeout slightly
      }
      onOpenChange(open);
    },
    [form, onOpenChange]
  );

  // Update form when frozenEditData changes
  useEffect(() => {
    if (frozenEditData) {
      // Helper function to transform object to array
      const objectToArray = (obj: Record<string, string>) =>
        Object.entries(obj || {}).map(([key, value]) => ({ key, value }));

      const transformedData: AddActionFormData = {
        name: frozenEditData.name,
        description: frozenEditData.description,
        transport: frozenEditData.transport,
        version: frozenEditData.version,
        advanced_configs: {
          url: frozenEditData.advanced_configs.url,
          headers: objectToArray(frozenEditData.advanced_configs.headers),
          timeout: frozenEditData.advanced_configs.timeout,
          sse_read_timeout: frozenEditData.advanced_configs.sse_read_timeout,
        },
      };
      form.reset(transformedData);
    }
  }, [frozenEditData, form]);

  const handleSubmit = useCallback(
    (data: AddActionFormData) => {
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
          url: data.advanced_configs.url,
          headers: arrayToObject(data.advanced_configs.headers),
          timeout: data.advanced_configs.timeout,
          sse_read_timeout: data.advanced_configs.sse_read_timeout,
        } as MCPServerAdvancedConfigsHttp,
      };

      onSubmit(transformedData);
    },
    [onSubmit]
  );

  const handleAppendHeader = useCallback(() => {
    appendHeader({ key: "", value: "" });
  }, [appendHeader]);

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          onClick={() => {
            if (!editData) {
              form.reset(defaultFormValues);
            }
            onOpenChange(true);
          }}>
          <Server />
          Add MCP Server
        </Button>
      </DialogTrigger>
      <DialogContent
        onCloseAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
        className="sm:max-w-xl flex flex-col max-h-[70vh] overflow-x-hidden overflow-y-auto scrollbar-gutter-stable">
        <DialogHeader>
          <DialogTitle>
            {frozenEditData ? "Edit MCP Server" : "Add MCP Server"}
          </DialogTitle>
          <DialogDescription>
            Provide MCP Server configuration. DocAgent supports hosted MCP servers.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex flex-col flex-1">
          <div className="flex flex-col gap-4 flex-1">
            <div className="flex flex-col gap-2">
              <Label htmlFor="server-name" className="flex items-center gap-1">
                MCP Server Name
                <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="name"
                control={form.control}
                render={({ field, fieldState }) => (
                  <>
                    <Input
                      id="server-name"
                      placeholder="MCP Server Name"
                      {...field}
                      aria-invalid={!!fieldState.error}
                      aria-describedby={
                        fieldState.error ? "server-name-error" : undefined
                      }
                    />
                    {fieldState.error && (
                      <span
                        id="server-name-error"
                        className="text-sm text-red-500">
                        {fieldState.error.message}
                      </span>
                    )}
                  </>
                )}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="description" className="flex items-center gap-1">
                Description
                <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="description"
                control={form.control}
                render={({ field, fieldState }) => (
                  <>
                    <Textarea
                      id="description"
                      placeholder="Describe the MCP Server you want to add."
                      {...field}
                      aria-invalid={!!fieldState.error}
                      aria-describedby={
                        fieldState.error ? "description-error" : undefined
                      }
                    />
                    {fieldState.error && (
                      <span
                        id="description-error"
                        className="text-sm text-red-500">
                        {fieldState.error.message}
                      </span>
                    )}
                  </>
                )}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="version">Version</Label>
              <Controller
                name="version"
                control={form.control}
                render={({ field, fieldState }) => (
                  <>
                    <Input
                      id="version"
                      placeholder="Version of the MCP Server"
                      {...field}
                      aria-invalid={!!fieldState.error}
                      aria-describedby={
                        fieldState.error ? "version-error" : undefined
                      }
                    />
                    {fieldState.error && (
                      <span id="version-error" className="text-sm text-red-500">
                        {fieldState.error.message}
                      </span>
                    )}
                  </>
                )}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="url" className="flex items-center gap-1">
                URL
                <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="advanced_configs.url"
                control={form.control}
                render={({ field, fieldState }) => (
                  <>
                    <Input
                      id="url"
                      placeholder="URL of the MCP Server"
                      {...field}
                      aria-invalid={!!fieldState.error}
                      aria-describedby={
                        fieldState.error ? "url-error" : undefined
                      }
                    />
                    {fieldState.error && (
                      <span id="url-error" className="text-sm text-red-500">
                        {fieldState.error.message}
                      </span>
                    )}
                  </>
                )}
              />
            </div>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="advanced-settings">
                <AccordionTrigger className="cursor-pointer">
                  Advanced Settings
                </AccordionTrigger>
                <AccordionContent className="space-y-4">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="headers">Headers</Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={handleAppendHeader}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    {headerFields.map((header, index) => (
                      <div key={header.id} className="flex items-center gap-2">
                        <Controller
                          name={`advanced_configs.headers.${index}.key`}
                          control={form.control}
                          render={({ field, fieldState }) => (
                            <Input
                              placeholder="Key"
                              {...field}
                              aria-invalid={!!fieldState.error}
                              aria-describedby={
                                fieldState.error
                                  ? `header-key-${index}-error`
                                  : undefined
                              }
                            />
                          )}
                        />
                        <Controller
                          name={`advanced_configs.headers.${index}.value`}
                          control={form.control}
                          render={({ field, fieldState }) => (
                            <Input
                              placeholder="Value"
                              {...field}
                              aria-invalid={!!fieldState.error}
                              aria-describedby={
                                fieldState.error
                                  ? `header-value-${index}-error`
                                  : undefined
                              }
                            />
                          )}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            removeHeader(index);
                          }}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="timeout">Timeout</Label>
                    <Controller
                      name="advanced_configs.timeout"
                      control={form.control}
                      render={({ field, fieldState }) => (
                        <>
                          <Input
                            id="timeout"
                            placeholder="Timeout in seconds"
                            type="number"
                            step="0.001"
                            {...field}
                            onChange={(e) =>
                              field.onChange(parseFloat(e.target.value) || 0)
                            }
                            aria-invalid={!!fieldState.error}
                            aria-describedby={
                              fieldState.error ? "timeout-error" : undefined
                            }
                          />
                          {fieldState.error && (
                            <span
                              id="timeout-error"
                              className="text-sm text-red-500">
                              {fieldState.error.message}
                            </span>
                          )}
                        </>
                      )}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="sse_read_timeout">SSE Read Timeout</Label>
                    <Controller
                      name="advanced_configs.sse_read_timeout"
                      control={form.control}
                      render={({ field, fieldState }) => (
                        <>
                          <Input
                            id="sse_read_timeout"
                            placeholder="SSE Read Timeout in seconds"
                            type="number"
                            step="1"
                            {...field}
                            onChange={(e) =>
                              field.onChange(parseInt(e.target.value) || 0)
                            }
                            aria-invalid={!!fieldState.error}
                            aria-describedby={
                              fieldState.error ? "sse-timeout-error" : undefined
                            }
                          />
                          {fieldState.error && (
                            <span
                              id="sse-timeout-error"
                              className="text-sm text-red-500">
                              {fieldState.error.message}
                            </span>
                          )}
                        </>
                      )}
                    />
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
              disabled={isPending || isUpdatePending}
              loading={isPending || isUpdatePending}>
              {frozenEditData ? "Update" : "Add"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
