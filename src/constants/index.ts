import { ObjectColor } from "@/types/document-type";

export const DATE_TIME_FORMAT = "DD/MM/YYYY HH:mm:ss";
export const DATE_FORMAT = "DD/MM/YYYY";
export const DATE_LABEL_FORMAT = "MMM DD, YYYY";
export const DATE_TIME_LABEL_FORMAT = "DD/MM/YYYY HH:mm:ss";
export const FULL_DATE = "MMMM DD, YYYY hh:mm A";
export enum SortByEnum {
  Asc = "ASC",
  Desc = "DESC",
}
export const TIME_VALUE = {
  DAY: "day",
  MONTH: "month",
  YEAR: "year",
  LAST_7_DAYS: "Last 7 days",
  LAST_30_DAYS: "Last 30 days",
  LAST_3_MONTHS: "Last 3 months",
  LAST_6_MONTHS: "Last 6 months",
  LAST_YEAR: "Last year",
};
export const TIME_FILTER_OPTIONS = [
  "All Time",
  "Last 24 hours",
  "Last 3 days",
  "Last 7 days",
  "Last 30 days",
  "Last 3 months",
  "Last 6 months",
  "Last year",
] as const;

export const STATE_FILTER_OPTIONS = [
  "All States",
  "New",
  "Queued",
  "Needs Training",
  "In Process",
  "Completed",
  "Failed",
  "Success",
  "User Collaboration Needed",
  "Completed with Manual Intervention",
  "Requires Further Review",
] as const;
export const CHUCK_FILTER_OPTIONS = [
  "All",
  "Scores",
  "Queued",
] as const;

export const DOCUMENT_CONTENT_TAB = {
  DASHBOARD: "dashboard",
  CONFIGURATION: "configuration",
  FORMATS: "formats",
  TRAINING: "training",
  NOTIFICATIONS: "notifications",
} as const;

export const KNOWLEDGE_CONTENT_TAB = {
  DATA_SOURCE: "data_source",
  DOCUMENT_PROCESSING: "document_processing",
  EXECUTE_FINISH: "execute_finish",
} as const;

export const META_DATA = {
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 10,
  DEFAULT_LIMIT_SIZE: 20,
  DEFAULT_VIEW_MORE_SIZE: 100,
} as const;

export const PAGE_SIZE_OPTIONS = [5, 10, 25, 50];

export const TABLE_COLORS: ObjectColor[] = [
  { color_name: "green", hex_code: "#22c55e" }, // green-600
  { color_name: "blue", hex_code: "#2563eb" }, // blue-600
  { color_name: "yellow", hex_code: "#eab308" }, // yellow-500
  { color_name: "purple", hex_code: "#7c3aed" }, // purple-600
  { color_name: "pink", hex_code: "#ec4899" }, // pink-600
  { color_name: "indigo", hex_code: "#4f46e5" }, // indigo-600
  { color_name: "orange", hex_code: "#f97316" }, // orange-500
  { color_name: "teal", hex_code: "#14b8a6" }, // teal-600
  { color_name: "cyan", hex_code: "#06b6d4" }, // cyan-600
  { color_name: "red", hex_code: "#ef4444" }, // red-500
];

// Color constants
export const RED_COLOR_DEFAULT = "#ef4444";

// Agent
export const SCROLL_OFFSET_RUNBOOK = 20;
export const SCROLL_TIMEOUT_RUNBOOK = 350;
export const UPDATE_TIMEOUT_RUNBOOK = 150;
export const MAX_SOURCE_TEXT = 200;
export const MAX_LENGTH_FILE = 50;
export const MAX_FILE_SIZE_RUNBOOK = 5 * 1024 * 1024; // 5MB
export const SCROLL_MARGIN_TOP_RUNBOOK = "70px";
export const RESPONSE_XL = '1280px'

export const STATUS_LABEL = {
  IN_TRAINING: "In Training",
  IGNORE: "Ignore",
  ACTIVATE: "Activate",
  RETRAIN: "Retrain",
  INVALID: "Invalid",
  VALID: "Valid",
};
export const DEFAULT_FIELDS_DOC_DASHBOARD = [
  "id",
  "doc_name",
  "df_name",
  "stage",
  "state",
  "created_at",
  "last_run",
];

export const TIME_FILTER_MAPPING: Record<string, string> = {
  "All Time": "",
  "Last 24 hours": "last_24_hours",
  "Last 3 days": "last_3_days",
  "Last 7 days": "last_7_days",
  "Last 30 days": "last_30_days",
  "Last 3 months": "last_3_months",
  "Last 6 months": "last_6_months",
  "Last year": "last_year",
};
export const GOOGLE_SEARCH_TOOL = {
  name: "google_search",
  description: "Search Google for current information",
  examples: [
    "What are the latest developments in AI?",
    "Current news about climate change",
    "Best practices for React development 2024",
    "How to setup OpenAI API?",
    "Recent technology trends",
  ],
};

export const VERSION_DEFAULT = "0.0.1";
export const PAGE_SIZE_VIEW_MORE = 5;
export const DATA_HEADING_ID = "data-heading-id";
export const MIME_TYPES = {
  JSON: "application/json",
  MARKDOWN: "text/markdown",
  HTML: "text/html",
  XML: "application/xml",
  CSV: "text/csv",
  PLAIN: "text/plain",
  OBJECT: "object",
  STRING: "string",
  MD: "md",
};
export const FILE_EXTENSION_MD = ".md";
export const MIN_WIDTH_SCREEN = 1024;
export const DEFAULT_COLUMN_HEADER = 6;
export const DEFAULT_LOADING_ROWS_COUNT = 5;
export const HIGHT_BOTTOM_STREAM = 70;
export const MAX_FILE_SIZE_MB = 100;
export const ACCORDION_WIDTH = 770;
export const MAX_FILE_SIZE_KB = 10;
export const CHAT_ROLE = {
  USER: "user",
  ASSISTANT: "assistant",
  TOOL: "tool",
};
export const STATUS_CHAT = {
  SUCCESS: "success",
  ERROR: "error",
  CONNECTED: "connected",
  PENDING: 'pending',
} as const;
export const TIMEZONE_FORMAT_ADDRESS = "Asia/Ho_Chi_Minh";
export const DATE_TIME_TIMEZONE_FORMAT = "YYYY-MM-DDTHH:mm:ss.SSSZ";

export const EVENT_TYPE = {
  USER_MESSAGE: 'USER_MESSAGE'
}

export const AGENT = {
  WORK_AGENT: 'worker_agent',
  CONVERSATION_AGENT: 'conversation_agent'
}

export const TAB_RUN_BOOK = {
  VERSION: "version",
  TEMPLATE: "template",
};

export const LABEL_AGENT = {
  WORKER: "Worker",
  CONVERSATION: "Conversation",
  TYPE_WORKER: "worker",
  TYPE_CONVERSATION: "conversational",
};
export const DEFAULT_MAX_CHUNK = 500
export const DEFAULT_OVERLAP = 50
export const SECRET_KEY = "uQ7lj5+s/u/dOScMbj51hvy5xfGAhF0gyvdUtklFqxs="

export const steps = [
  { title: "DATA SOURCE" },
  { title: "DOCUMENT PROCESSING" },
  { title: "EXECUTE & FINISH" },
];
export const INDEX_METHOD = {
  POSTGRESQL: "postgresql",
  CHROMA: "chroma"
}
export const DOWNLOAD_TYPE = {
  SOURCE: "source",
  CONTENT: "content",
  LOGS: "logs",
  ALL: "all"
}