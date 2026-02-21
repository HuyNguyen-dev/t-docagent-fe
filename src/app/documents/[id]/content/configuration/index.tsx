"use client";

import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Check,
  ChevronDown,
  Sparkles,
  CirclePlus,
  ArrowRight,
  CircleMinus,
} from "lucide-react";
import { useForm, useFieldArray, Controller, Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Label } from "@/components/ui/label";
import LoadingContent from "@/components/custom/loading-content";
import {
  BaseField,
  ITable,
  DtConfigExtractRequest,
  DtConfigExtractResponse,
  IFormValues,
} from "@/types/dt-content-configuration";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  useActiveConfiguration,
  useDefaultValues,
  useDocumentTypeById,
  useSaveConfiguration,
} from "./hooks/use-configuration";
import { useParams } from "next/navigation";
import TableColumns from "./components/table_columns";
import { DOCUMENT_CONTENT_TAB } from "@/constants";
import { useTabStore } from "@/lib/store/document-content-tab";
// Define the schema for field items
const fieldSchema = z.object({
  name: z.string().min(1, "Field name is required"),
  required: z.boolean(),
});

// Define the schema for table columns
const columnSchema = z.object({
  name: z.string().min(1, "Column name is required"),
  required: z.boolean(),
});

// Define the schema for tables
const tableSchema = z.object({
  name: z.string().min(1, "Table name is required"),
  description: z.string(),
  columns: z.array(columnSchema),
});

// Define the schema for the entire form
const formSchema = z.object({
  fields: z.array(fieldSchema),
  tables: z.array(tableSchema),
  agentValidation: z.boolean().default(true),
  documentFormat: z.boolean().default(false),
  isActivate: z.boolean().default(false),
});

// Define the type for our form values
type FormValues = z.infer<typeof formSchema>;

/**
 * ConfigurationContent Component
 *
 * This component handles the configuration of document type fields and tables.
 * It allows users to:
 * - Define fields to extract from documents
 * - Define tables to extract from documents
 * - Configure validation and document format settings
 */
export default function ConfigurationContent({
  setDtTypeName,
}: Readonly<{
  setDtTypeName: React.Dispatch<React.SetStateAction<string>>;
}>) {
  // State for UI expansion/collapse
  const [isFieldsExpanded, setIsFieldsExpanded] = useState<boolean>(true);
  const [isTablesExpanded, setIsTablesExpanded] = useState<boolean>(true);
  const [isConfigSaved, setIsConfigSaved] = useState<boolean>(true);
  const [isMounted, setIsMounted] = useState<boolean>(false);

  // Get document ID from URL params
  const params = useParams();
  const documentId = useMemo(() => params?.id as string, [params]);

  // State for form initial values
  const [initialFormValues, setInitialFormValues] =
    useState<IFormValues>(useDefaultValues);

  const { setDefaultTab } = useTabStore();

  // Custom hooks for configuration management
  const { isPending, saveDtConfigExtractMutate } = useSaveConfiguration();
  const { isPending: isActivePending, activeDtConfigExtractMutate } =
    useActiveConfiguration();
  // Fetch document type configuration and discovery data
  const { configuration, isLoadingDtTypeById } =
    useDocumentTypeById(documentId);

  /**
   * Transforms configuration data into form values
   * @param configData - Configuration data from API
   * @returns Formatted form values
   */
  const mapConfigToForm = (configData: DtConfigExtractResponse) => {
    const fields = (configData.fields?.properties ?? []).map((field) => ({
      name: field.display_name ?? "",
      required: configData.fields?.required?.includes(field.id ?? "") ?? false,
    }));
    const tables = (configData.tables ?? []).map((table) => ({
      name: table.display_name ?? "",
      description: table.description ?? "",
      columns: (table.columns?.properties ?? []).map((col) => ({
        name: col.display_name ?? "",
        required: table.columns?.required?.includes(col.id ?? "") ?? false,
      })),
    }));
    return {
      fields,
      tables,
      agentValidation: configData.agent_validation,
      documentFormat: configData.auto_mapping,
      isActivate: configData.is_activate,
    };
  };

  // Initialize form with validation
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema) as unknown as Resolver<FormValues>,
    defaultValues: useDefaultValues,
    mode: "onSubmit",
  });

  // Update form when configuration changes
  useEffect(() => {
    if (configuration) {
      const formValues = mapConfigToForm(configuration);
      setInitialFormValues(formValues);
      setDtTypeName(configuration.name);
    }
  }, [configuration, setDtTypeName]);

  // Reset form when initial values change
  useEffect(() => {
    form.reset(initialFormValues);
  }, [initialFormValues, form]);

  // Handle hydration issues
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Toggle functions for UI sections
  const toggleFields = () => setIsFieldsExpanded(!isFieldsExpanded);
  const toggleTables = () => setIsTablesExpanded(!isTablesExpanded);

  // Field array for dynamic fields
  const {
    fields,
    append: appendField,
    remove: removeField,
  } = useFieldArray({
    control: form.control,
    name: "fields",
  });

  // Field array for dynamic tables
  const {
    fields: tables,
    append: appendTable,
    remove: removeTable,
  } = useFieldArray({
    control: form.control,
    name: "tables",
  });

  /**
   * Transforms form values into configuration payload
   * @param formValues - Current form values
   * @returns Configuration payload for API
   */
  const payload = (formValues: FormValues): DtConfigExtractRequest => {
    const fields = {
      properties: formValues.fields.map((f) => ({ display_name: f.name })),
      required: formValues.fields.filter((f) => f.required).map((f) => f.name),
    };
    const tables = formValues.tables.map((table) => ({
      display_name: table.name,
      description: table.description,
      columns: {
        properties: table.columns.map((col) => ({ display_name: col.name })),
        required: table.columns
          .filter((col) => col.required)
          .map((col) => col.name),
      },
    }));

    return {
      fields,
      tables,
      agent_validation: formValues.agentValidation,
      auto_mapping: formValues.documentFormat,
    };
  };
  /**
   * Action strategies
   */
  const actionsSubmit = useMemo(
    () => ({
      save: (data: DtConfigExtractRequest) => {
        saveDtConfigExtractMutate({ data, id: documentId });
      },
      activate: (data: DtConfigExtractRequest) => {
        activeDtConfigExtractMutate({ data, id: documentId }).then(() => {
          setDefaultTab(DOCUMENT_CONTENT_TAB.TRAINING);
        });
      },
    }),
    [
      saveDtConfigExtractMutate,
      documentId,
      activeDtConfigExtractMutate,
      setDefaultTab,
    ]
  );

  /**
   * Generic submit handler
   */
  const handleSubmitWithAction = (actionType: keyof typeof actionsSubmit) => {
    return () => {
      form.handleSubmit((formValues: FormValues) => {
        const data = payload(formValues);
        actionsSubmit[actionType](data);
      })();
    };
  };

  /**
   * Adds a new field to the form
   */
  const addNewField = () => {
    appendField({ name: "", required: false });
  };

  /**
   * Adds a new table to the form with default structure
   */
  const addNewTable = () => {
    const newTable = {
      name: "",
      description: "",
      columns: [{ name: "", required: false }],
    };
    appendTable(newTable);
  };

  /**
   * Resets the form to initial values
   */
  const handleReset = () => {
    setIsConfigSaved(true);
    setDefaultTab(DOCUMENT_CONTENT_TAB.DASHBOARD);
  };

  // Show loading state while mounting or loading data
  if (!isMounted || isLoadingDtTypeById) {
    return (
      <div className="h-[72vh]">
        <LoadingContent />
      </div>
    );
  }

  return (
    <div className="mt-4">
      <form>
        {/* Progress Steps Section */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex flex-col">
            <div className="flex items-center gap-5 mb-4">
              {/* Step 1: Fields Annotation */}
              <div className="flex items-center gap-2">
                <div className="size-4 rounded-full bg-gray-600 flex items-center justify-center">
                  <Check className="size-3 text-white" />
                </div>
                <span className="text-sm font-medium">
                  Annotate Fields to Extract
                </span>
              </div>
              {/* Step 2: Tables Annotation */}
              <div className="flex items-center gap-2">
                <div className="size-4 rounded-full  bg-gray-600 flex items-center justify-center">
                  <Check className="size-3 text-white" />
                </div>
                <span className="text-sm font-medium">
                  Annotate Tables to Extract
                </span>
              </div>
              {/* Step 3: Confirmation */}
              <div className="flex items-center gap-2">
                {form.getValues("isActivate") ? (
                  <div className="size-4 rounded-full bg-gray-600 flex items-center justify-center">
                    <Check className="size-3 text-white" />
                  </div>
                ) : (
                  <div className="size-4 rounded-full border-2 border-black flex items-center justify-center text-gray-500"></div>
                )}
                <span className={`text-sm transition ${
                  form.getValues("isActivate") ? "text-gray-800 dark:text-gray-300 font-medium" : "text-gray-500 font-semibold"}`}>
                  Confirm & Activate
                </span>
              </div>
            </div>
            {/* Success Message */}
            {isConfigSaved && (
              <div className="flex items-center text-sm text-gray-600 dark:text-gray-500">
                <Sparkles className="size-4 mr-2" />
                <span>
                  Configuration details inferred successfully. Review below to
                  confirm accuracy and/or refine annotations.
                </span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={handleReset}>
              Cancel
            </Button>
            <Button
              type="button"
              className="px-6"
              onClick={handleSubmitWithAction("activate")}
              loading={isActivePending}
              disabled={isActivePending || !form.watch("documentFormat")}>
              Activate
              <ArrowRight />
            </Button>
          </div>
        </div>

        {/* Configuration Form */}
                 <div className="border border-border/50 rounded-lg p-4">
          {/* Fields Section */}
          <div>
            <div>
              <div className="flex justify-between items-center">
                <div className="flex items-center">
                  <h3 className="font-bold text-lg mr-2">Fields to Extract</h3>
                  {isFieldsExpanded && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <CirclePlus
                          className="text-primary size-6 cursor-pointer"
                          onClick={addNewField}
                        />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Add Field</p>
                      </TooltipContent>
                    </Tooltip>
                  )}
                </div>
                <div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={toggleFields}
                    title={isFieldsExpanded ? "Collapse" : "Expand"}>
                    <ChevronDown
                      className={`size-5 cursor-pointer transform transition-transform duration-300 ${
                        isFieldsExpanded ? "rotate-180" : "rotate-0"
                      }`}
                    />
                  </Button>
                </div>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-500">
                Specify the unique fields to extract from each document.
              </div>
              <hr className="mt-1" />
            </div>

            {/* Fields List */}
            <div
              className={`transition-all mt-4 duration-300 ease-in-out overflow-hidden ${
                !isFieldsExpanded
                  ? "max-h-0 opacity-0"
                  : "max-h-[2000px] opacity-100"
              }`}>
              <div className="px-5">
                {/* Field Headers */}
                <div className="grid grid-cols-11 mb-4">
                  <div className="col-span-5 text-sm font-medium text-gray-700">
                    Name
                  </div>
                  <div className="col-span-5 text-sm font-medium text-gray-700 xl:ml-8 ml-4">
                    Required
                  </div>
                  <div className="col-span-1 text-sm font-medium text-gray-700 text-center">
                    Remove
                  </div>
                </div>

                {/* Field Items */}
                {fields.length === 0 ? (
                  <div className="py-4 text-center text-gray-500 border border-dashed border-gray-200 rounded-md mb-2">
                    No fields added yet. Click the + button to add a field.
                  </div>
                ) : (
                  fields.map((field: BaseField, index: number) => (
                    <div
                      key={field.id ?? index}
                                             className={`grid grid-cols-11 hover:bg-muted/50 border-t border-border/30 py-2 ${
                         fields.length === index + 1 && "border-b border-border/30"
                       }`}>
                      {/* Field Name Input */}
                      <div className="col-span-5">
                        <Controller
                          control={form.control}
                          name={`fields.${index}.name`}
                          render={({ field }) => (
                            <Input
                              {...field}
                              className="w-full"
                              aria-invalid={
                                !!form.formState.errors.fields?.[index]?.name
                              }
                            />
                          )}
                        />
                        {form.formState.errors.fields?.[index]?.name && (
                          <p className="text-xs text-red-500 mt-1">
                            {form.formState.errors.fields[index]?.name?.message}
                          </p>
                        )}
                      </div>
                      {/* Required Field Select */}
                      <div className="col-span-5 xl:ml-8 ml-4">
                        <Controller
                          control={form.control}
                          name={`fields.${index}.required`}
                          render={({ field }) => (
                            <Select
                              value={field.value ? "yes" : "no"}
                              onValueChange={(value) =>
                                field.onChange(value === "yes")
                              }>
                              <SelectTrigger className="w-full">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="overflow-visible">
                                <SelectItem value="yes">Yes</SelectItem>
                                <SelectItem value="no">No</SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                        />
                      </div>
                      {/* Remove Field Button */}
                      <div className="col-span-1 flex items-center justify-center">
                        <CircleMinus
                          size={20}
                          className="size-6 text-red-500 cursor-pointer"
                          onClick={() => removeField(index)}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Tables Section */}
          <div className="">
            <div className="mt-2">
              <div className="flex justify-between items-center">
                <div className="flex items-center">
                  <h3 className="font-bold text-lg mr-2">Tables to Extract</h3>
                  {isTablesExpanded && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <CirclePlus
                          className="text-primary size-6 cursor-pointer"
                          onClick={addNewTable}
                        />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Add Table</p>
                      </TooltipContent>
                    </Tooltip>
                  )}
                </div>
                <div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={toggleTables}
                    title={isTablesExpanded ? "Collapse" : "Expand"}>
                    <ChevronDown
                      className={`size-5 cursor-pointer transform transition-transform duration-300 ${
                        isTablesExpanded ? "rotate-180" : "rotate-0"
                      }`}
                    />
                  </Button>
                </div>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-500 mb-4">
                Define the tables to extract from each document.
              </div>
            </div>

            {/* Tables List */}
            <div
              className={`transition-all duration-300 ease-in-out overflow-hidden ${
                !isTablesExpanded
                  ? "max-h-0 opacity-0"
                  : "opacity-100"
              }`}>
              {tables.length > 0 ? (
                <div>
                  {tables.map((table: ITable, tableIndex: number) => (
                    <div
                      key={table.id ?? tableIndex}
                                             className="mb-8 border border-border/50 p-4 rounded-md">
                      <div className="grid grid-cols-12 gap-4 mb-4">
                        {/* Table Name */}
                        <div className="col-span-3">
                          <span className="text-sm font-bold text-gray-700">
                            Name
                          </span>
                        </div>
                        <div className="col-span-9">
                          <Controller
                            control={form.control}
                            name={`tables.${tableIndex}.name`}
                            render={({ field }) => (
                              <Input
                                {...field}
                                className="w-full"
                                aria-invalid={
                                  !!form.formState.errors.tables?.[tableIndex]
                                    ?.name
                                }
                              />
                            )}
                          />
                          {form.formState.errors.tables?.[tableIndex]?.name && (
                            <p className="text-xs text-red-500 mt-1">
                              {
                                form.formState.errors.tables[tableIndex]?.name
                                  ?.message
                              }
                            </p>
                          )}
                        </div>
                        {/* Table Description */}
                        <div className="col-span-3">
                          <span className="text-sm font-bold text-gray-700">
                            Description
                          </span>
                        </div>
                        <div className="col-span-9">
                          <Controller
                            control={form.control}
                            name={`tables.${tableIndex}.description`}
                            render={({ field }) => (
                              <Input
                                {...field}
                                className="w-full"
                                aria-invalid={
                                  !!form.formState.errors.tables?.[tableIndex]
                                    ?.description
                                }
                              />
                            )}
                          />
                          {form.formState.errors.tables?.[tableIndex]
                            ?.description && (
                            <p className="text-xs text-red-500 mt-1">
                              {
                                form.formState.errors.tables[tableIndex]
                                  ?.description?.message
                              }
                            </p>
                          )}
                        </div>
                        {/* Table Columns */}
                        <div className="col-span-3">
                          <div className="flex flex-col">
                            <div className="text-sm font-bold text-gray-700">
                              Columns
                            </div>
                            <div className="text-xs text-gray-500">
                              Define the columns to extract and specify if each
                              is required.
                            </div>
                          </div>
                        </div>
                        <div className="col-span-9">
                          <TableColumns
                            tableIndex={tableIndex}
                            control={form.control}
                            formState={form.formState}
                          />
                        </div>
                      </div>

                      {/* Remove Table Button */}
                      <div className="flex justify-end mt-2">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <CircleMinus
                              className="size-6 text-red-500 cursor-pointer mr-4"
                              onClick={() => removeTable(tableIndex)}
                            />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Remove Table</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-4 text-center text-gray-500 border border-dashed border-gray-200 rounded-md mb-2">
                  No tables added yet. Click the + button to add a table.
                </div>
              )}
            </div>
          </div>

          {/* Additional Settings */}
                     <div className="border-t border-border/50 pt-4 flex flex-col gap-4">
            {/* Agent-Based Validation Setting */}
            <div className="flex gap-4 mb-4">
              <Controller
                control={form.control}
                name="agentValidation"
                render={({ field }) => (
                  <div className="flex">
                    <Switch
                      id="agentValidation"
                      className="cursor-pointer"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                    <Label htmlFor="agentValidation">
                      <div className="flex flex-col ml-4">
                        <h4 className="font-medium mb-1">
                          Agent-Based Validation
                        </h4>
                        <p className="text-xs text-gray-500">
                          Use an AI agent to validate documents before Worker
                          Agent processing. Recommended for improved output
                          accuracy.
                        </p>
                      </div>
                    </Label>
                  </div>
                )}
              />
            </div>
            <hr />
            {/* Document Format Setting */}
            <div className="flex gap-4">
              <Controller
                control={form.control}
                name="documentFormat"
                render={({ field }) => (
                  <div className="flex">
                    <Switch
                      id="documentFormat"
                      className="cursor-pointer"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                    <Label htmlFor="documentFormat">
                      <div className="flex flex-col ml-4">
                        <h4 className="font-medium mb-1">Document Format</h4>
                        <p className="text-xs text-gray-500">
                          Apply this Document Type definition to its own
                          Document Format.
                        </p>
                      </div>
                    </Label>
                  </div>
                )}
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end mt-4">
          <Button
            type="button"
            onClick={handleSubmitWithAction("save")}
            disabled={isPending}
            loading={isPending}>
            Save Configuration
          </Button>
        </div>
      </form>
    </div>
  );
}
