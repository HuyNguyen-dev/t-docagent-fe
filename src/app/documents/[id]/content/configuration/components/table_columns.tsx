"use client";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CirclePlus, CircleMinus } from "lucide-react";
import { useFieldArray, Controller } from "react-hook-form";
import { ITableColumnsProps } from "@/types/dt-content-configuration";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const TableColumns = ({
  tableIndex,
  control,
  formState,
}: ITableColumnsProps) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `tables.${tableIndex}.columns` as const,
  });

  return (
    <>
      <div className="flex justify-between items-center mb-2 mx-12">
        <div className="grid grid-cols-11 flex-1">
          <div className="col-span-5 text-sm font-medium text-gray-700">
            Column
          </div>
          <div className="col-span-5 text-sm font-medium text-gray-700 xl:ml-8 ml-4">
            Required
          </div>
          <div className="col-span-1 text-sm font-medium text-gray-700 text-center">
            Remove
          </div>
        </div>
      </div>

      <div
        className={`transition-all duration-300 ease-in-out overflow-hidden`}>
        {fields.length === 0 ? (
          <div className="py-4 flex items-center">
            <CirclePlus
              className="size-6 text-primary cursor-pointer"
              onClick={() => append({ name: "", required: false })}
            />
            <div className="flex-1 text-center text-gray-500">
              {" "}
              No columns added yet. Click the + button to add a column.
            </div>
          </div>
        ) : (
          fields.map((column, index) => (
            <div
              key={column.id}
              className={`grid grid-cols-11 border-t border-border/30 hover:bg-muted/50 py-2 xl:mx-12 mx-4 ${
                fields.length === index + 1 && "border-b border-border/30"
              }`}>
              <div className="col-span-5 relative">
                {fields.length - 1 === index && (
                  <div className="absolute left-[-45px] top-1.5">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <CirclePlus
                          size={24}
                          className="size-6 text-primary cursor-pointer"
                          onClick={() => append({ name: "", required: false })}
                          onMouseEnter={(e) => {
                            e.stopPropagation();
                            e.currentTarget.closest('.grid')?.classList.remove('hover:bg-muted/50');
                          }}
                          onMouseLeave={(e) => {
                            e.stopPropagation();
                            e.currentTarget.closest('.grid')?.classList.add('hover:bg-muted/50');
                          }}
                        />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Add Column</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                )}
                <Controller
                  control={control}
                  name={`tables.${tableIndex}.columns.${index}.name` as const}
                  render={({ field }) => (
                    <Input
                      {...field}
                      className="w-full"
                      aria-invalid={
                        !!formState.errors.tables?.[tableIndex]?.columns?.[
                          index
                        ]?.name
                      }
                    />
                  )}
                />
                {formState.errors.tables?.[tableIndex]?.columns?.[index]
                  ?.name && (
                  <p className="text-xs text-red-500 mt-1">
                    {
                      formState.errors.tables[tableIndex]?.columns?.[index]
                        ?.name?.message
                    }
                  </p>
                )}
              </div>
              <div className="col-span-5 xl:ml-8 ml-4">
                <Controller
                  control={control}
                  name={
                    `tables.${tableIndex}.columns.${index}.required` as const
                  }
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
              <div className="flex col-span-1 items-center justify-center">
                <CircleMinus
                  size={24}
                  className="size-6 text-red-500 cursor-pointer"
                  onClick={() => remove(index)}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
};

export default TableColumns;
