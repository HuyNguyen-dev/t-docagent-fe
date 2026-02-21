export interface TestExtractionRequest {
  token: string;
  dt_id: string;
  df_id: string;
  file: File;
}

export interface MyFlexibleType {
  [key: string]: string;
}