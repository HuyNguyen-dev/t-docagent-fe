"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogOverlay,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HelpCircle, Edit, Sparkles, Save, ArrowRight } from "lucide-react";
import { useState, FC, useEffect, useMemo, useCallback } from "react";
import { useForm, useFieldArray, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import LoadingContent from "@/components/custom/loading-content";
import {
  MappingField,
  ConfigureDocumentFormatDialogProps,
  Table,
} from "@/types/document-format";
import {
  useDocumentFormats,
  useDtDiscoverMapping,
  useTrainConfigureDTFormat,
} from "../hooks/use-formats";
import { useDocumentTypeById } from "../../configuration/hooks/use-configuration";
import { cn } from "@/lib/utils";
import { useParams } from "next/navigation";
import { FileObject } from "@/types/document-type";
import { OutputProperty, OutputTable } from "@/types/dt-content-configuration";
import { UpdateDocumentFormatRequest } from "@/types/document-format";
import { DOCUMENT_CONTENT_TAB } from "@/constants";
import { useTabStore } from "@/lib/store/document-content-tab";
import dynamic from "next/dynamic";
import { TruncatedText } from "@/components/custom/truncated_text";
// Lazy load heavy annotate dialog (PDF viewer etc.)
const AnnotationFormat = dynamic(() => import("./annotation-format"), {
  ssr: false,
});

// Validation Schema
const tableColumnSchema = z.object({
  id: z.string(),
  display_name: z.string(),
  mapped_to: z.string(),
  mapped_to_default: z.string(),
});

const tableSchema = z.object({
  id: z.string(),
  table_name: z.string(),
  columns: z.array(tableColumnSchema),
});

const fieldSchema = z.object({
  id: z.string(),
  display_name: z.string(),
  mapped_to: z.string(),
  mapped_to_default: z.string(),
  static_value: z.string(),
  additional_prompt: z.string(),
});

const formSchema = z.object({
  fields: z.array(fieldSchema),
  tables: z.array(tableSchema),
  extraction_prompt: z.string(),
  sample_table_rows: z.string(),
});

type FormValues = z.infer<typeof formSchema>;

const FormatsDetailDialog: FC<ConfigureDocumentFormatDialogProps> = ({
  open,
  onOpenChange,
  loadingContent,
  documentFormatId,
  isAdd,
}) => {
  // API hooks - Move these first to get configuration data
  const { dfDetail, isLoading: isLoadingDetail } =
    useDocumentFormats(documentFormatId);
  const { setDefaultTab } = useTabStore();
  const { isPending: isCreatingMapping } = useDtDiscoverMapping();
  const params = useParams();
  const id = params.id as string;

  const { configuration, isLoadingDtTypeById } = useDocumentTypeById(id);
  const {
    trainConfigureDTFormatMutate,
    saveTrainConfigureDFByIdMutate,
    isLoadingTraining,
    isPendingSaveTrainConfigureDFById,
  } = useTrainConfigureDTFormat();
  // Form setup
  const {
    control,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    getValues,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fields: [],
      tables: [],
      extraction_prompt: "",
      sample_table_rows: "",
    },
  });

  const { fields: formFields } = useFieldArray({
    control,
    name: "fields",
  });

  const { fields: formTables } = useFieldArray({
    control,
    name: "tables",
  });

  // Watch field values to determine when to disable static_value and additional_prompt inputs
  const watchedFields = useWatch({
    control,
    name: "fields",
  });

  // State management
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [shouldUpdateData, setShouldUpdateData] = useState(false);
  const [isAnnotateScreenOpen, setIsAnnotateScreenOpen] = useState(false);
  const [fileObj, setFileObj] = useState<FileObject | null>({
    pdf: null,
    image: null,
  });

  // Memoized handlers
  const handleDataFieldMapping = useCallback(
    (
      documentConfig: OutputProperty[],
      documentFormat: MappingField[],
    ): {
      id: string;
      display_name: string;
      mapped_to: string;
      mapped_to_default: string;
      static_value: string;
      additional_prompt: string;
    }[] => {
      return documentConfig
        .filter((a) => a.id !== undefined)
        .map((a) => {
          const matched = documentFormat.find((b) => b.mapped_to === a.id);
          return {
            id: a.id!,
            display_name: a.display_name,
            mapped_to: matched?.display_name ?? "",
            mapped_to_default: matched?.mapped_to ?? a.id!,
            static_value: matched?.static_value ?? "",
            additional_prompt: matched?.additional_prompt ?? "",
          };
        });
    },
    [],
  );

  const handleTableFieldMapping = useCallback(
    (
      tableFormats: Table[],
      tableConfigs: OutputTable[],
    ): {
      id: string;
      table_name: string;
      columns: {
        id: string;
        display_name: string;
        mapped_to: string;
        mapped_to_default: string;
      }[];
    }[] => {
      return tableConfigs
        .filter((tableConfig) => tableConfig.id !== undefined)
        .map((tableConfig) => {
          const matchedTable = tableFormats.find(
            (t) => t.id === tableConfig.id,
          );
          const columns = tableConfig.columns.properties
            .filter((prop) => prop.id !== undefined)
            .map((prop) => {
              const matchedCol = matchedTable?.columns.find(
                (col) => col.mapped_to === prop.id,
              );
              return {
                id: prop.id!,
                display_name: prop.display_name,
                mapped_to: matchedCol?.display_name ?? "",
                mapped_to_default: matchedCol?.mapped_to ?? prop.id!,
              };
            });

          return {
            id: tableConfig.id!,
            table_name: tableConfig.display_name || "",
            columns,
          };
        });
    },
    [],
  );

  // Memoized loading state
  const isLoading = useMemo(
    () =>
      loadingContent ||
      isLoadingDetail ||
      isLoadingDtTypeById ||
      isCreatingMapping ||
      isRefreshing,
    [
      loadingContent,
      isLoadingDetail,
      isLoadingDtTypeById,
      isCreatingMapping,
      isRefreshing,
    ],
  );

  const handleCompleteSuccess = useCallback(() => {
    setIsRefreshing(true);
    setShouldUpdateData(true);
    setIsAnnotateScreenOpen(false);
  }, []);

  // Effect to handle data updates
  useEffect(() => {
    if (configuration && dfDetail) {
      const mappedFields = handleDataFieldMapping(
        configuration.fields.properties,
        dfDetail.fields,
      );

      const mappedTables = handleTableFieldMapping(
        dfDetail.tables,
        configuration.tables,
      );

      reset((prev) => ({
        ...prev,
        fields: mappedFields,
        tables: mappedTables,
        extraction_prompt: dfDetail.extraction_prompt,
        sample_table_rows: dfDetail.sample_table_rows,
      }));

      if (dfDetail?.doc_uri) {
        setFileObj({
          pdf: dfDetail.doc_uri.includes(".pdf") ? dfDetail.doc_uri : null,
          image: dfDetail.doc_uri.includes(".pdf") ? null : dfDetail.doc_uri,
        });
      }

      if (shouldUpdateData) {
        setShouldUpdateData(false);
        setIsRefreshing(false);
      }
    }
  }, [
    configuration,
    dfDetail,
    isAdd,
    shouldUpdateData,
    handleDataFieldMapping,
    handleTableFieldMapping,
    reset,
  ]);

  const onSubmit = (data: FormValues) => {
    const payload = updateDTFormatRequestPayload(data);
    saveTrainConfigureDFByIdMutate({
      id: documentFormatId!,
      request: payload,
    }).then(() => {
      onOpenChange(false);
    });
  };

  const handleTraining = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    const currentFormData = getValues();
    const payload = updateDTFormatRequestPayload(currentFormData);

    trainConfigureDTFormatMutate({ id: documentFormatId!, request: payload })
      .then(() => {
        setDefaultTab(DOCUMENT_CONTENT_TAB.TRAINING);
        onOpenChange(false);
      })
      .catch((error) => {
        console.error("Training update failed:", error);
      });
  };

  // Shared function to build payload from form data
  const updateDTFormatRequestPayload = useCallback(
    (data: FormValues): UpdateDocumentFormatRequest => {
      // Clear previous validation errors
      clearErrors();

      // Custom validation for required fields
      let hasValidationErrors = false;
      const requiredFieldIds = configuration?.fields?.required || [];

      // Check required fields
      data.fields.forEach((field, index) => {
        if (requiredFieldIds.includes(field.id) && !field.mapped_to.trim()) {
          setError(`fields.${index}.mapped_to`, {
            type: "required",
            message: "Mapped To is required",
          });
          hasValidationErrors = true;
        }
      });

      // Check required table columns
      data.tables.forEach((table, tableIndex) => {
        const tableConfig = configuration?.tables?.find(
          (t) => t.id === table.id,
        );
        const requiredColumns = tableConfig?.columns?.required || [];

        table.columns.forEach((column, columnIndex) => {
          if (requiredColumns.includes(column.id) && !column.mapped_to.trim()) {
            setError(`tables.${tableIndex}.columns.${columnIndex}.mapped_to`, {
              type: "required",
              message: "Mapped To is required",
            });
            hasValidationErrors = true;
          }
        });
      });

      // If validation fails, throw error
      if (hasValidationErrors) {
        throw new Error("Validation failed");
      }

      return {
        fields: data.fields
          .map((field) => ({
            display_name: field.mapped_to,
            mapped_to: field.mapped_to_default,
            static_value: field.static_value,
            additional_prompt: field.additional_prompt,
          }))
          .filter((field) => field.display_name !== ""),
        tables: data.tables.map((table) => ({
          id: table.id,
          columns: table.columns
            .map((column) => ({
              display_name: column.mapped_to,
              mapped_to: column.mapped_to_default,
            }))
            .filter((column) => column.display_name !== ""),
        })),
        extraction_prompt: data.extraction_prompt,
        sample_table_rows: data.sample_table_rows,
      };
    },
    [configuration, clearErrors, setError],
  );
  const handleOpenChange = (isOpen: boolean) => {
    onOpenChange(isOpen);
    // Reset annotate screen state after dialog close animation completes
    if (!isOpen) {
      setTimeout(() => {
        setIsAnnotateScreenOpen(false);
      }, 300);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogOverlay
        className={cn("fixed inset-0 z-50 bg-black/50 pointer-events-none")}
      />
      <DialogContent
        onCloseAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
        className="sm:max-w-[95vw] sm:max-h-[95vh] p-0">
        <DialogHeader className="px-6 py-4 border-b">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-semibold">
              Configure Document Format
            </DialogTitle>
          </div>
        </DialogHeader>
        {isLoading ? (
          <div className="flex h-[calc(95vh-120px)]">
            <LoadingContent
              title="Document Format Configuration..."
              subtitle="Your Document Format definition will be available momentarily"
            />
          </div>
        ) : (
          <>
            {isAnnotateScreenOpen ? (
              <div className="h-[calc(95vh-110px)] px-6 pb-6">
                <AnnotationFormat
                  documentTypeId={id || ""}
                  documentFormatId={documentFormatId || ""}
                  fileObj={fileObj || undefined}
                  onClose={() => setIsAnnotateScreenOpen(false)}
                  onCompleteSuccess={handleCompleteSuccess}
                />
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="flex h-[calc(95vh-120px)]">
                {/* Left Panel - Configuration */}
                <div className="w-1/2 px-6 pb-6 border-r overflow-auto">
                  {/* Document Format Name */}
                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-2">
                      <label className="text-sm font-medium">
                        Document Format Name
                      </label>
                      <HelpCircle className="h-4 w-4 text-gray-400" />
                    </div>
                    <div className="bg-gray-100 px-3 py-2 rounded text-sm w-full">
                      {dfDetail?.name}
                    </div>
                  </div>

                  {/* Field Mapping Section */}
                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-4">
                      <h3 className="text-sm font-medium">Field Mapping</h3>
                      <HelpCircle className="h-4 w-4 text-gray-400" />
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-500 mb-4">
                      Map fields in this document format to the corresponding
                      fields defined in the document type or provide a static
                      value.
                    </p>

                    {/* Field Mapping Table Header */}
                    <div className="grid grid-cols-4 gap-3 mb-2 text-xs font-medium text-gray-700 border-b pb-2">
                      <div>Document Type Field</div>
                      <div>Mapped To</div>
                      <div>Static Value</div>
                      <div>Additional Prompt</div>
                    </div>

                    {/* Field Mapping Rows */}
                    <div className="space-y-2">
                      {formFields.map((field, index) => (
                        <div key={field.id} className="grid grid-cols-4 gap-3">
                          <Controller
                            name={`fields.${index}.display_name`}
                            control={control}
                            render={({ field: { value } }) => (
                              <div className="h-9 flex items-center px-3 border rounded-md bg-gray-50">
                                <TruncatedText
                                  text={value}
                                  className="text-sm font-medium opacity-50"
                                  maxLines={1}
                                />
                              </div>
                            )}
                          />
                          <div className="flex flex-col">
                            <Controller
                              name={`fields.${index}.mapped_to`}
                              control={control}
                              render={({ field: { value, onChange } }) => (
                                <Input
                                  value={value}
                                  onChange={onChange}
                                  className={cn(
                                    errors.fields?.[index]?.mapped_to
                                      ? "border-red-500"
                                      : "",
                                  )}
                                  placeholder="Field name"
                                />
                              )}
                            />
                            {errors.fields?.[index]?.mapped_to && (
                              <p className="text-xs text-red-500 mt-1">
                                {errors.fields[index]?.mapped_to?.message}
                              </p>
                            )}
                          </div>
                          <Controller
                            name={`fields.${index}.static_value`}
                            control={control}
                            render={({ field: { value, onChange } }) => {
                              const isDisabled =
                                !watchedFields?.[index]?.mapped_to?.trim();
                              return (
                                <Input
                                  value={value}
                                  onChange={onChange}
                                  placeholder="Static value"
                                  disabled={isDisabled}
                                />
                              );
                            }}
                          />
                          <Controller
                            name={`fields.${index}.additional_prompt`}
                            control={control}
                            render={({ field: { value, onChange } }) => {
                              const isDisabled =
                                !watchedFields?.[index]?.mapped_to?.trim();
                              return (
                                <Input
                                  value={value}
                                  onChange={onChange}
                                  placeholder="Additional prompt"
                                  disabled={isDisabled}
                                />
                              );
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Table Mappings Section */}
                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-4">
                      <h3 className="text-sm font-medium">Table Mappings</h3>
                    </div>

                    <div className="space-y-2">
                      {formTables.map((table, tableIndex) => (
                        <div key={table.id}>
                          <div className="text-sm font-medium mb-2">
                            {table.table_name}
                          </div>
                          <div className="grid grid-cols-2 gap-3 mb-2 text-xs font-medium text-gray-700 border-b pb-2">
                            <div>Document Type Column</div>
                            <div>Mapped To</div>
                          </div>
                          {table.columns?.map((column, columnIndex) => (
                            <div
                              key={column.id}
                              className="grid grid-cols-2 gap-3 mb-2">
                              <Controller
                                name={`tables.${tableIndex}.columns.${columnIndex}.display_name`}
                                control={control}
                                render={({ field: { value } }) => (
                                  <Input
                                    className="text-sm font-medium"
                                    value={value}
                                    disabled
                                  />
                                )}
                              />
                              <div className="flex flex-col">
                                <Controller
                                  name={`tables.${tableIndex}.columns.${columnIndex}.mapped_to`}
                                  control={control}
                                  render={({ field: { value, onChange } }) => (
                                    <Input
                                      value={value}
                                      onChange={onChange}
                                      className={cn(
                                        errors.tables?.[tableIndex]?.columns?.[
                                          columnIndex
                                        ]?.mapped_to
                                          ? "border-red-500"
                                          : "",
                                      )}
                                      placeholder="Mapped field name"
                                    />
                                  )}
                                />
                                {errors.tables?.[tableIndex]?.columns?.[
                                  columnIndex
                                ]?.mapped_to && (
                                  <p className="text-xs text-red-500 mt-1">
                                    {
                                      errors.tables[tableIndex]?.columns?.[
                                        columnIndex
                                      ]?.mapped_to?.message
                                    }
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Extraction Prompt Section */}
                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-sm font-medium">Extraction Prompt</h3>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-500 mb-2">
                      Provide additional context or instructions to guide the AI
                      in accurately extracting and mapping data from this
                      document format.
                    </p>
                    <Controller
                      name="extraction_prompt"
                      control={control}
                      render={({ field: { value, onChange } }) => (
                        <textarea
                          className="w-full min-h-[80px] border rounded-md p-2 text-sm"
                          placeholder="Enter extraction prompt..."
                          value={value}
                          onChange={onChange}
                        />
                      )}
                    />
                  </div>

                  {/* Sample Table Row Section */}
                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-sm font-medium">Sample Table Row</h3>
                      <HelpCircle className="h-4 w-4 text-gray-400" />
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-500 mb-2">
                      Provide example rows from the table to improve extraction
                      accuracy, especially for complex tables.
                    </p>
                    <Controller
                      name="sample_table_rows"
                      control={control}
                      render={({ field: { value, onChange } }) => (
                        <textarea
                          className="w-full min-h-[120px] max-h-[200px] border rounded-md p-2 text-sm font-mono overflow-auto"
                          placeholder="Enter sample table rows..."
                          value={value}
                          onChange={onChange}
                        />
                      )}
                    />
                  </div>
                </div>

                {/* Right Panel - Document Preview */}
                <div className="w-1/2 p-6 bg-gray-50 flex flex-col justify-between">
                  <div className="flex flex-col justify-between gap-4 flex-1">
                    <div className="flex justify-between items-center text-sm">
                      <div className="flex items-center gap-2">
                        <Sparkles size={16} />
                        <span>
                          Click
                          <span className="text-sm font-medium">
                            {" "}
                            Annotate{" "}
                          </span>
                          to specify fields for extraction.
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsAnnotateScreenOpen(true)}>
                        Annotate
                        <Edit className="size-4" />
                      </Button>
                    </div>

                    <div className="flex-1 flex items-center justify-center">
                      {fileObj?.image || fileObj?.pdf ? (
                        <div className="w-full h-full">
                          <iframe
                            src={
                              (fileObj?.image || fileObj?.pdf) + "#toolbar=0"
                            }
                            title="PDF Preview"
                            className="border w-full h-full rounded"
                          />
                        </div>
                      ) : (
                        <div className="text-gray-400">
                          No file selected or received.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Document Preview */}

                  <div className="flex items-center gap-2 justify-end mt-4">
                    <Button
                      type="submit"
                      className="text-sm"
                      loading={isPendingSaveTrainConfigureDFById}
                      disabled={isPendingSaveTrainConfigureDFById}>
                      Save
                      <Save className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      loading={isLoadingTraining}
                      disabled={isLoadingTraining}
                      onClick={handleTraining}
                      variant="outline"
                      className="text-sm">
                      Train
                      <ArrowRight className="size-4" />
                    </Button>
                  </div>
                </div>
              </form>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default FormatsDetailDialog;
