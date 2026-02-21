import { MetadataResponse } from "./document-format";

export interface NextPrevProps {
  handleNext: (text: string) => void
  knowledgeName?: string
  kbDescription?: string;
  handlePrev?: () => void
  isLoading?: boolean
  file?: File | null
  idKb?: string
}
export interface ApiResponseListKb<T> {
  items: T;
  metadata: MetadataResponse
}
export interface DataSourceProps extends NextPrevProps {
  setKnowledgeName?: (name: string) => void;
  setFiles: (files: UploadedFile) => void;
  files: UploadedFile | null;
  setKbDescription?: React.Dispatch<React.SetStateAction<string>>;
}
export interface UploadedFile {
  file: File | undefined;
  extension: string;
}
export interface KnowledgeBase {
  knowledge_bases: string[];
}
export interface KnowledgeBaseItem {
  name: string;
  id: string;
  description: string;
  created_at: string;
  tags: string[];
  document_count: number;
  chunk_count: number;
  is_active: boolean;
  last_updated: string;
  engine: string;
}
export interface KnowledgeListResponse {
  total_knowledge_bases: number;
  active_knowledge_base: string;
  knowledge_bases: KnowledgeBaseItem[];
  summary_stats: Record<string, unknown>
  data_sources: Record<string, unknown>
}
export interface CreateKnowledgeRequest {
  kb_input: string;
  file: File;
}
export interface AddFileKbRequest {
  kb_id: string;
  parser_type: string;
  config: string;
  file: File;
}
export interface RetrievalMode {
  search_method: string;
  rerank_enabled?: boolean;
  top_k: number;
  relevance_enabled?: boolean;
  relevance_threshold?: number;
  hybrid_weight?: number;
  hybrid_alpha_search_enabled?: boolean;
  keyword_weight?: number
}
export interface ConfigKbResponse {
  chunk_length?: number;
  chunk_overlap?: number;
  embedding_model?: string;
  retrieval_mode: RetrievalMode
}
export interface CreateKnowledgeResponse {
  id: string;
  name: string;
  document_name: string;
  document_id: string;
  tags: string[];
  description: string;
  engine: string;
  chunking_mode: string;
  chunking_length: number;
  chunking_overlap: number;
  settings: ConfigKbResponse;
  created_at: string;
  create_by: string;
  is_active: boolean;
}
export interface ContentChunk {
  content: string;
  chunk_length: number;
}
export interface PreviewChunkParams {
  file: File
  chunk_length: number
  chunk_overlap: number,
  chunking_mode: string,
}
export interface PreviewChunkResponse {
  total_chunks: number;
  document_name: string;
  chunks: ContentChunk[];
}
export interface KbDocumentResponse {
  id: string;
  name: string;
  chunking_mode: string;
  words_count: number;
  upload_time: string;
  state: string;
  metadata: {
    source: string;
  }
}

export interface ChunkDocumentResponse {
  index: number,
  chunk_id: string;
  content: string;
  chunk_length: number;
  retrieval_count: number;
  enabled: boolean
}
export interface ListKbTag {
  id: string
  name: string
  created_at: string
  created_by: string
  is_active: boolean
  usage_count: number
}
export interface TagList {
  searchTag: string;
  fetchNextPageTag?: () => void;
  hasNextPageTag?: boolean;
  isFetchingNextPageTag?: boolean;
  setSearchTag?: React.Dispatch<React.SetStateAction<string>>;
  debouncedSearchTag?: string;
  listTags: ListKbTag[];
  isLoadingList: boolean;
}
export interface KnowledgeListTags extends TagList {
  id?: string;
  value?: string[];
  selected?: string[];
  setSelected?: React.Dispatch<React.SetStateAction<string[]>>;

}
export interface KbTypeApiItem extends TagList {
  data: KnowledgeBaseItem
}
export interface IndexMethod {
  setRetrieval?: (retrieval: RetrievalMode) => void;
  retrieval_mode?: RetrievalMode;
  id?: string;
  engine?: string;
}
export interface KbSettingRequest {
  tags?: string[];
  description?: string;
  engine?: string;
  config?: ConfigKbResponse;
  is_active?: boolean
}
export interface ExecuteFinishId {
  id: string;
  docId: string
}
export interface DetailKnowledgeResponse {
  id: string;
  name: string;
  documents: string[]
  tags: string[];
  description: string;
  engine: string;
  config: ConfigKbResponse;
  update_at: string;
  data_source_type: string;
  created_at: string;
  create_by: string;
  is_active: boolean;
}
export interface DeleteDocumentResponse {
  deleted_document_id: string
}
export interface UpdateDocumentRequest {
  name?: string;
  chunking_mode?: string;
  chunking_config?: {
    chunk_length: number;
    chunk_overlap: number;
  }
}
export interface ChunkingSetting {
  setMaxChunk: React.Dispatch<React.SetStateAction<string>>
  setChunkOverlap: React.Dispatch<React.SetStateAction<string>>
  setDataChunk: React.Dispatch<React.SetStateAction<ContentChunk[]>>
  setTotalChuck: React.Dispatch<React.SetStateAction<number>>
  setChunkMode: React.Dispatch<React.SetStateAction<string>>
  file?: File | null
  chunkLength: string
  chunkOverlap: string
  chunkMode: string
  isLoading: boolean | undefined
  setLoadingChunk: React.Dispatch<React.SetStateAction<boolean>>
  setIsPreviewDisabled: React.Dispatch<React.SetStateAction<boolean>>
}

export interface TagUpdateRequest {
  id?: string;
  name: string;
  is_active: boolean
}

export interface ChunkManagement {
  setOpenChunk: React.Dispatch<React.SetStateAction<boolean>>
  setContent: React.Dispatch<React.SetStateAction<string>>
  content: string
  openChunk: boolean
  idChunk?: string
}
export interface ExpandingContext {
  index: number,
  chunk_id: string;
  content: string;
  chunk_length: number;
  citation: { [key: string]: string };
}
export interface ExpandingContextResponse {
  citations: { [key: string]: string }
  content: ExpandingContext[]

}