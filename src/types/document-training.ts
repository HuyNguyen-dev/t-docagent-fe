import { ColumnNameListResponse, MetadataResponse } from "./document-format";

export interface ListDocumentTrainingData {
  dt_name: string;
  items: ItemListResponse[];
  metadata: MetadataResponse;
  column_names: ColumnNameListResponse;
}
export type ItemListResponse = {
  [key: string]: unknown;
};

export interface UpdateDtTrainingStateRequest {
  state: string
  df_ids: string[]
}