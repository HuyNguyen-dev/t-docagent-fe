import { FileObject } from "./document-type";

export interface Table {
  id: number;
  name: string;
  color: string;
  color_name: string;
}

export interface Rectangle {
  x: number;
  y: number;
  w: number;
  h: number;
  page: number;
  tableId?: number;
  color?: string;
}

export type AnnotateDocumentTypeProps = {
  readonly id: string;
  readonly name: string;
  readonly open: boolean;
  readonly handleDialogClose: () => void;
  readonly fileObj: FileObject | null;
  readonly setOpen: (value: boolean) => void;
  readonly loading: boolean;
};

export interface StepIndicatorProps {
  steps: { title: string }[];
  currentStep: number;
}
export interface TableItemProps {
  table: Table;
  onDelete: (id: number) => void;
  rectCount: number;
  isCollapsed?: boolean;
  handleCollapse: (id: number) => void;
}
export interface FieldAnnotationStepProps {
  rects: Rectangle[];
  setRects: (rects: Rectangle[]) => void;
  handleNext: () => void;
}
export interface TableAnnotationStepProps {
  tables: Table[];
  inputError?: string;
  collapsedTables: Record<number, boolean>;
  inputValue: string;
  activeTableId?: number;
  addError?: string;
  tableColors: string[];
  handleCollapse: (id: number) => void;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleAddTable: () => void;
  handleDeleteTable: (id: number) => void;
  handleUndo: () => void;
  handlePrev: () => void;
  handleNext: () => void;
  countRectsByTable: (tableId: number) => number;
  totalSavedRects: () => number;
}

export interface DtDiscoverAnnotateRequest {
  dt_id: string;
  annotation_config: string;
  zip_file: Blob;
}

export interface TablesToExtract {
  table_name: string;
  columns: string[];
  description?: string;
}

export interface DtDiscoverAnnotateResponse {
  fields: string[];
  tables: TablesToExtract[];
}
