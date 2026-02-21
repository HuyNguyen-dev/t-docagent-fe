import { Control, UseFormStateReturn } from "react-hook-form";

export interface BaseField {
  id?: string;
  name: string;
  required: boolean;
}

export interface BaseTable {
  id?: string;
  name: string;
  description: string;
}

export interface ITable extends BaseTable {
  columns: BaseField[];
}

export interface IFormValues {
  fields: BaseField[];
  tables: ITable[];
  agentValidation: boolean;
  documentFormat: boolean;
  isActivate: boolean;
}

export interface ITableColumnsProps {
  tableIndex: number;
  control: Control<IFormValues>;
  formState: UseFormStateReturn<IFormValues>;
}

export interface InputTable extends BaseTable {
  columns: BaseField[];
}

export interface InputData {
  fields: BaseField[];
  tables: InputTable[];
}

export interface OutputProperty {
  id?: string;
  display_name: string;
}

export interface OutputColumns {
  id?: string;
  properties: OutputProperty[];
  required: string[];
}

export interface OutputTable {
  id?: string;
  name?: string;
  display_name: string;
  description: string;
  columns: OutputColumns;
}

export interface DtConfigExtractRequest {
  agent_validation: boolean;
  auto_mapping: boolean;
  fields: OutputColumns;
  tables: OutputTable[];
}

export interface DtConfigExtractResponse {
  id: string;
  name: string;
  doc_uri: string;
  agent_validation: boolean;
  auto_mapping: boolean;
  created_at: string;
  fields: OutputColumns;
  tables: OutputTable[];
  is_activate: boolean;
}
