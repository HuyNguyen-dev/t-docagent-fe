import { CHAT_ROLE, STATUS_CHAT } from "@/constants";
import { Attachments, CreateConversationRequest, HistoricalMessage, Metadata, UserCollaboration } from "./agent";

export type RoleChat = typeof CHAT_ROLE[keyof typeof CHAT_ROLE];
export type StatusChar = typeof STATUS_CHAT[keyof typeof STATUS_CHAT];
export type PRDocumentTable = {
  id: number;
  documentName: string;
  format: string;
  documentFormatState: string;
  state: string;
  dateAdded: string;
  lastRun: string;
  customerId: string;
  paymentDate: string;
  customerName: string;
  paymentMethod: string;
  totalInvoices: number;
};
export interface PaymentRemittanceDetail {
  readonly open: boolean;
  readonly id_agt: string;
  readonly dt_id?: string;
  readonly onOpenChange: (open: boolean) => void;
  readonly onCreateWorkItem: (data: CreateConversationRequest) => void;
}
export interface MainContentPR {
  readonly conversationId?: string | null;
  readonly userCollaboration?: UserCollaboration;
  readonly dataHistory: HistoricalMessage[];
  readonly hasNextPage: boolean;
  readonly isLoadingConfig?: boolean;
  readonly fetchNextPage: () => Promise<unknown>;
  readonly isFetchingNextPage: boolean;
  readonly setEventSourceReady: (ready: boolean) => void;
  readonly agent: string;
  readonly searchText: string;
  readonly onSearchResultsChange?: (results: { total: number; current: number }) => void;
  readonly setTypingByConversationId: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  readonly typingByConversationId: Record<string, boolean>;
  readonly setUserCollaboration: React.Dispatch<React.SetStateAction<UserCollaboration>>;
  readonly nameAssistant: string;
  readonly setIsLoadingEvent: (ready: boolean) => void;
  readonly isLoadingEvent: boolean;
  readonly eventSourceReady: boolean;
}
export interface MainConversation {
  readonly isLoadingConfig?: boolean;
  readonly conversationId?: string;
  readonly setTypingByConversationId: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  readonly typingByConversationId: Record<string, boolean>;
  readonly isLoadingConversation?: boolean;
  readonly nameAssistant: string;
}
export type ChatMessage = {
  role: RoleChat;
  text?: string;
  thinking?: string;
  timestamp?: number;
  runId?: string;
  messageId?: string;
  payload?: ToolCall[];
  error?: string;
  toolCallId?: string;
  hasSearchMatch?: boolean;
  metadata?: {
    attachments: Attachments[]
  }
};

export type ToolCall = {
  id: string;
  name: string;
  text?: string;
  thinking?: string;
  status: StatusChar;
  metadata?: Metadata;
};