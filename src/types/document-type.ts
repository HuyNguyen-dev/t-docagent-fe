import { ColumnDef } from "@tanstack/react-table";
import {
  ColumnNameListResponse,
  MetadataResponse,
} from "./document-format";

export interface ApiResponseList<T> {
  items: T;
  column_names: ColumnNameListResponse;
  metadata: MetadataResponse;
}
export interface DocumentTypeApiItem {
  dt_id: string;
  dt_name: string;
  total: number;
  total_failed: number;
  total_need_training: number;
}

export interface CreateDocumentRequest {
  name: string;
  file: File;
}

export interface CreateDocumentResponse {
  dt_id: string;
  dt_name: string;
  doc_uri: string;
}

export interface CreateDocumentTypeDialogProps {
  onOpenNewDocumentTypeDialog: () => void;
  onImportFromFile: () => void
}

export interface CreateNewDocumentTypeDialogProps {
  onClose: () => void;
  open: boolean;
  onCloseNewAgent?: (value: boolean) => void;
  onOpenChange: (value: boolean) => void;
  onDocumentTypeCreated?: (id: string, name: string, fileObj: FileObject) => void;
  setShowCreDocTyDialog?: React.Dispatch<React.SetStateAction<boolean>>;
}

export interface FileObject {
  pdf: string | null;
  image: string | null;
}

export type DashboardTable = {
  id: string | number;
  unknown: unknown;
};

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  searchPlaceholder?: string;
  searchColumn?: string;
}

export type FormatsTable = {
  id: string;
  formatName: string;
  status: string;
  lastUpdated: string;
};

export interface HasId {
  id: number;
}

export type TrainingListResponse = {
  id: number;
  doc_name: string;
  df_name: string;
  training_status: string;
  stage: string;
  state: string;
  created_at: string;
  lastRun: string;
};

export interface TrainingDetail {
  readonly open: boolean;
  readonly id?: string;
  readonly onOpenChange: (open: boolean) => void;
}

export interface FieldMapping {
  documentTypeField: string;
  mappedTo: string;
  staticValue: string;
  additionalPrompt: string;
}

export interface FormatsDetailDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly documentFormatName?: string;
  readonly onSave?: (data: {
    name: string;
    fieldMappings: FieldMapping[];
  }) => void;
  readonly loadingContent: boolean;
}

export interface CreateNewDocumentFormatProps {
  onSubmit: (name: string, file: File) => void;
  openModal: boolean;
  onOpenChange: (value: boolean) => void;
  documentFormatId: string;
}

export interface ObjectColor {
  color_name: string;
  hex_code: string;
}

export interface ListDocumentDashboardData<T> {
  items: T[];
  dt_name: string;
  column_names: ColumnNames;
  metadata: MetadataResponse;
}

export interface ColumnNames {
  [key: string]: unknown | string;
}

export type DateKeyResponse = {
  [key: string]: string;
};
export type ItemWIResponse = {
  name: string;
  format_name: string;
  format_state: string;
  last_run: string;
  first_added: string;
  doc_uri: string;
  [key: string]: string | undefined;
}
export interface ItemTable {
  name: string;
  items: { [key: string]: string }[];
  column_keys: { [key: string]: string };
}
export interface ListDocumentWorkItem {
  item: ItemWIResponse;
  data_keys: DateKeyResponse;
  tables: ItemTable[];
}