export interface CreateNewDocumentFormatProps {
  onSubmit: (name: string, file: File) => void;
  openModal: boolean;
  onOpenChange: (value: boolean) => void;
}
export interface ConfigureDocumentFormatDialogProps {
  readonly documentFormatId?: string;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly documentFormatName?: string;
  readonly onSave?: (data: {
    name: string;
    fieldMappings: MappingField[];
  }) => void;
  readonly loadingContent: boolean;
  readonly isAdd: boolean;
}

export type DocumentFormatResult = {
  df_id: string;
  df_name: string;
  doc_uri: string;
};

export type CreateDocumentFormatRequest = {
  dfFile: File;
  dtId: string;
  dfName: string;
};

export type DocumentFormatDetailResponse = {
  id: string;
  name: string;
  dt_id: string;
  doc_uri: string;
  created_at: string;
  created_by: string;
  last_updated: string;
  state: string;
  fields: MappingField[];
  tables: Table[];
  extraction_prompt: string;
  sample_table_rows: string;
};
export type MappingField = {
  id: string;
  display_name: string;
  mapped_to: string;
  static_value: string;
  additional_prompt: string;
  mapped_to_default?: string;
};

export type MappingFieldForSubmission = Omit<MappingField, "id">;

export type TableColumn = {
  id: string;
  display_name: string;
  mapped_to: string;
  mapped_to_default?: string;
};

export type TableColumnForSubmission = Omit<TableColumn, "id">;

export type Table = {
  id: string;
  table_name: string;
  columns: TableColumn[];
};

export type TableForSubmission = {
  id: string;
  columns: TableColumnForSubmission[];
};

export type UpdateDocumentFormatRequest = {
  fields: MappingFieldForSubmission[];
  tables: TableForSubmission[];
  extraction_prompt: string;
  sample_table_rows: string;
};

export interface ListDocumentFormatItem {
  id: string;
  name: string;
  created_at: string;
  last_updated: string;
  state: "Need Configuration" | string; // Extend as needed for other states
}

export interface ListDocumentFormatData {
  dt_name: string;
  items: ListDocumentFormatItem[];
  metadata: MetadataResponse;
  column_names: ColumnNameListResponse;
}
export interface DocumentField {
  display_name?: string;
  name?: string;
  mapped_to?: string;
  static_value?: string;
  additional_prompt?: string;
}
export interface DocumentTypeField {
  properties: TableColumn[];
  required: [];
}

export interface DocumentTable {
  id?: string | number;
  table_name?: string;
  name?: string;
  display_name?: string;
  description?: string;
  columns?: DocumentTypeField | TableColumn[];
}

export interface ExtendedDocumentResponse {
  id: string;
  name: string;
  doc_uri: string;
  fields?: DocumentTypeField;
  tables?: DocumentTable;
}

export interface TableMapping {
  table_name: string;
  id: string;
  columns: TableColumn[];
  mapped_to_default: string;
}
export interface UseFormatListParams {
  id: string | number;
  page?: number;
  pageSize?: number;
  q?: string | undefined;
  states?: string[];
  time_range?: string;
}

export type ColumnNameListResponse = {
  [key: string]: string;
};
export interface MetadataResponse {
  page: number;
  page_size: number;
  total_pages: number;
  total_items: number;
}
export interface AnnotationType {
  id: number;
  name: string;
  color: string;
  description?: string;
}

export interface AnnotationItemProps {
  annotation: AnnotationType;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  rectCount: number;
  isCompleted: boolean;
}

export interface Rectangle {
  x: number;
  y: number;
  w: number;
  h: number;
  page: number;
  annotationId?: number;
  color?: string;
}

export interface DtDiscoverMappingRequest {
  dt_id: string;
  df_id: string;
  annotation_config: string;
  zip_file: Blob;
}

export interface AnnotationFormProps {
  selectedColor: string | null;
  setSelectedColor: (color: string) => void;
  annotationColors: string[];
  usedColors: string[];
  onClose: () => void;
  handleRedo: () => void;
  handleUndo: () => void;
  handleAnnotation: () => void;
  handleMousePointer: () => void;
  activeTool?: "draw" | "hand";
  handleChangeAnnotationName: (name: string) => void;
  handleChangeDescription: (description: string) => void;
  annotationName: string;
  annotationDescription: string;
  showAnnotations: boolean;
  annotations: AnnotationType[];
  rects: Rectangle[];
  onEditAnnotation: (id: number) => void;
  onDeleteAnnotation: (id: number) => void;
  countRectsByColor: (color: string) => number;
  handleComplete: () => void;
  handleAddAnnotation: () => void;
  hasPendingDrawings: boolean;
  isEditMode: boolean;
  isAddAnnotationAvailable: boolean;
  currentPageRects: Rectangle[];
}

export type UpdateTrainingDocumentFormatRequest = {
  df_id: string;
};

export type ListDFAllResponse = {
  id: string;
  name: string;
};
