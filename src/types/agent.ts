import { LucideIcon } from "lucide-react";
import { MetadataResponse } from "./document-format";
import { ActionServiceListResponse } from "./actions";
import { ToolCall } from "./agent-payment-remittance";

export type AgentType = 'worker' | 'conversational';
export interface CreateAgentProps {
  type?: string | null;
  onClose: () => void;
  openDialogAgent: boolean;
  onOpenChangeAgent: (value: boolean) => void;
  setIsLoadingCreate: (value: boolean) => void;
}

export interface CreateAgentOptionTemplateProps {
  name?: string;
  type?: string;
  onClose: () => void;
  openDialog: boolean;
  onOpenChange: (value: boolean) => void;
  setIsLoadingCreate: (value: boolean) => void;
  onCloseNewAgent: (value: boolean) => void;
  id?: string;
}

export type ProviderLangueModel = {
  id: string;
  name: string;
  icon: string;
  status: "setup" | "connected";
  isCheck: boolean;
  color: string;
  model?: DetailLanguageModel | null;
  selectedModel?: string;
};

export type FormAgentProps = {
  dataAgent: AgentInfo;
  type?: string;
  onSaveAgent: (data: CreateAgentRequest) => void;
  btnLabel: string;
  id?: string | undefined;
  isLoading?: boolean;
};

export interface AgentInfo {
  type: string | undefined;
  name: string;
  description: string;
  documentType: string;
  selectedLLM: string;
  contentHTML: string;
  lastTime: string;
  detailLLM: string;
  dataAction?: ActionPackagesAgentItem[] | [];
  model?: DetailLanguageModel | null;
  advanced_options?: AdvancedOption | null;
  versionRunBook?: string;
  version?: string;
}

export interface CreateAgentRunBookProps {
  onClose: () => void;
  openModal: boolean;
  onOpenChange: (value: boolean) => void;
  initialContent: string;
  // onContentChange: () => void;
  onSave: (value: string) => void;
  idAgent?: string;
  runBook?: string;
}

export type LevelHeading = 1 | 2 | 3;
export type CursorPosition = "start" | "end" | "select";

export type SubActionAgent = {
  name: string;
  description?: string;
  checked?: boolean;
};

export type ActionAgent = {
  id?: string;
  isChoose?: boolean;
  name?: string;
  description?: string;
  version?: string;
  status?: boolean;
  total_tools?: number;
  icon?: LucideIcon;
  color?: string;
  tools?: SubActionAgent[];
  action_selected?: string[];
};

export interface SidebarItemRunBook {
  id: string;
  label: string;
  level: LevelHeading;
  position: number;
}

export interface VersionRunBook {
  date: string;
  version: string;
  id: number;
}

export interface TemplateAgentOb {
  name: string;
  description: string;
  packages: number;
}

// Define the interface for a single agent object
export interface AgentDataOb {
  id: number;
  name: string;
  nameTitle: string;
  description: string;
  packages: number;
}
export interface ErrorAzureLLM {
  apiKey: string;
  deploymentName: string;
  baseURL: string;
}
export interface SetupLanguageDialogProps {
  dataLanguages: ProviderLangueModel[];
  onChangeProviders: React.Dispatch<React.SetStateAction<ProviderLangueModel[]>>;
  isCustom: boolean;
  setIsCustom: React.Dispatch<React.SetStateAction<boolean>>;
  errorAzure: ErrorAzureLLM;
  setErrorAzure: React.Dispatch<React.SetStateAction<ErrorAzureLLM>>;
}

export interface DeployAgentActionProps {
  setIsValidateAction: React.Dispatch<React.SetStateAction<boolean>>;
  setDataActions: React.Dispatch<React.SetStateAction<ActionAgent[]>>;
  dataActionDetail: ActionPackagesAgentItem[];
}

export type DialogStateShowNotification = {
  type: "success" | "error";
  message: string;
  fileName: string;
} | null;

export type LinkImageDialogPropsNotification = {
  dialog: { type: string; message: string; fileName: string };
  onClose: () => void;
};

export type LinkImageDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (url: string) => void;
  onOpenChange: (value: boolean) => void;
  initialUrl?: string;
};

export interface AgentTypeApiItem {
  id: string;
  name: string;
  description: string;
  type: string;
  created_at: string;
  n_action_packages: number;
  version: string;
  is_template: boolean;
}

export interface CreateAgentRequest {
  name: string;
  description: string;
  dt_id: string;
  type: string;
  run_book?: {
    prompt: string;
    version: string;
    created_at: string;
  };
  action_packages?: ActionAgentToolItem[];
  model: DetailLanguageModel;
  advanced_options: AdvancedOption;
}

export interface ActionAgentToolItem {
  id: string;
  version: string;
  action_selected: string[];
}
export interface AgentDetailResponse {
  id?: string;
  name: string;
  description: string;
  dt_id: string;
  version: string;
  type: string;
  created_at?: string;
  run_book: DetailRunBook;
  action_packages: ActionServiceListResponse[];
  model: DetailLanguageModel;
  ds_index_path?: string;
}
export interface DetailRunBook {
  name: string;
  version: string;
}
export interface DetailLanguageModel {
  provider: string;
  name: string;
  api_key?: string;
  deployment_name?: string;
  base_url?: string;
  api_version?: string;
}

export interface UseActionListParams {
  agent_id?: string;
  agent_type?: string;
  page?: number;
  pageSize?: number;
  q?: string | undefined;
  filter_no_tools?: boolean;
}
export interface AdvancedOption {
  reasoning: string,
  architecture: string,
  kb_names: string[]
}
export interface ActionPackages {
  action_selected: string[];
  name?: string;
  id: string;
  version: string;
}

export interface AgentConfigExtractResponse {
  id: string;
  name: string;
  description: string;
  dt_id: string;
  version: string;
  type: string;
  created_at: string;
  run_book: RunBookDetail;
  action_packages: ActionServiceListResponse[];
  model: DetailLanguageModel;
  advanced_options?: AdvancedOption;
  ds_index_path: string;
}

export interface ActionPackagesAgentItem {
  tools?: SubActionAgent[];
  id: string;
  version: string;
  action_selected: string[];
}
export interface RunBookDetail {
  name: string;
  version: string;
}
export interface EditAgentRequest {
  id: string;
  request: CreateAgentRequest;
}
export interface UseListAgentConversation {
  metadata: MetadataResponse;
  items: AgentWorkItem[];
}

export interface AgentWorkItem {
  id: string;
  name: string;
}
export interface CreateConversationRequest {
  agent_id: string;
  dwi_ids?: number[] | string[];
}
export interface AgentSectionProps {
  agentType: AgentType;
}

export interface SidebarItem {
  title: string;
  url: string;
  icon?: LucideIcon;
  id?: string;
}

export interface SidebarContentItem extends SidebarItem {
  isActive?: boolean;
  items: SidebarItem[];
}

export interface SidebarData {
  main: SidebarItem[];
  content: SidebarContentItem[];
}
export interface ConversationChatRequest {
  conversation_id: string;
  question: string;
  assets: string[];
}

export interface ConversationHistoryRequest {
  conv_id: string;
  limit: number;
  offset?: number;
  enabledData: boolean
}
export interface PayloadHistory {
  text: string
  thinking: string
  action: ActionHistory
}

export interface ActionHistory {
  name?: string
  status?: string
  metadata?: ToolCall[]
}

export interface Metadata {
  dwi_id: string;
  user_collaboration: UserCollaboration
};
export interface Attachments {
  name: string
  uri?: string
  mime_type: string
  download_uri?: string
  created_at?: string
}
export interface UploadFile extends Attachments {
  tempId: string;
  isUploading: boolean;
}

export interface HistoricalMessage {
  role: string
  created_at: string
  payload: PayloadHistory
  metadata: {
    attachments: Attachments[]
  }
}
export interface ConversationHistoryResponse {
  conv_id: string
  user_id: string
  total: number
  historical_messages: HistoricalMessage[]
  metadata: Metadata
}
export interface UserCollaboration {
  hitl: boolean
  reason: string
}
export interface AgentImportResponse {
  agent_id: string;
  agent_type: string;
}
export interface CreateAgentImportRequest {
  agent_name: string;
  file: File;
}
export interface KbDatasetResponse {
  total_items: number,
  knowledge_bases: string[]
}