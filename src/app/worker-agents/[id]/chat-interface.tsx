'use client';

import { useState, useRef, useEffect, FC, useCallback, useMemo, useReducer } from 'react';
import {
  BaseEvent,
  EventType,
} from "@ag-ui/client";
import { Bot, ChevronDown, CircleAlert, CircleCheck, CircleX, Lightbulb, Loader2Icon, SendHorizontal, TriangleAlert, User, Zap, Paperclip, X, Download } from 'lucide-react';
import { ChatMessage, MainContentPR, RoleChat, ToolCall } from '@/types/agent-payment-remittance';
import { AGENT, CHAT_ROLE, EVENT_TYPE, GOOGLE_SEARCH_TOOL, HIGHT_BOTTOM_STREAM, STATUS_CHAT } from '@/constants';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight'
import { useSendMessage } from './hooks/use-worker-agent';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@radix-ui/react-accordion';
import { Attachments, ConversationChatRequest, HistoricalMessage, UploadFile } from '@/types/agent';
import { API_URL } from '@/constants/api-url';
import { cn } from '@/lib/utils';
import InfiniteScroll from 'react-infinite-scroll-component';
import LoadingContent from '@/components/custom/loading-content';
import { Separator } from '@/components/ui/separator';
import { replaceText } from '@/utils/format-text';
import { v4 as uuid } from 'uuid';
import { useAddFileConversation, useDeleteFileConversation, useDownloadFileConversation, useSendMessageConversation } from '@/app/conversational-agents/[id]/hooks/use-convesation-agent';
import MarkdownRenderer from '@/components/custom/markdown-chat';
import { getFileIcon } from '@/utils/helper-file';
import { fetchEventSource } from "@microsoft/fetch-event-source";
import { getInfoUser, getToken } from "@/services/auth";
import { TruncatedText } from '@/components/custom/truncated_text';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/layout/header';
// Simple chat interface with SSE
const ChatInterface: FC<MainContentPR> = ({ dataHistory,
  hasNextPage,
  fetchNextPage,
  userCollaboration,
  isFetchingNextPage,
  searchText,
  setEventSourceReady,
  conversationId,
  isLoadingConfig,
  isLoadingEvent,
  agent,
  nameAssistant,
  setIsLoadingEvent,
  onSearchResultsChange,
  setUserCollaboration,
  typingByConversationId,
  setTypingByConversationId }) => {
  const user = useMemo(() => getInfoUser(), []);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMap, setInputMap] = useState<{ [id: string]: string }>({});
  const input = inputMap[conversationId || ''] || '';
  const [thinkingRunId, setThinkingRunId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [reconnectionFailed, setReconnectionFailed] = useState<boolean>(false);
  const [connectionError, setConnectionError] = useState<boolean>(false);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [isReconnecting, setIsReconnecting] = useState<boolean>(false);
  const [showExamples, setShowExamples] = useState<boolean>(false);
  const [isCloseHitl, setIsCloseHitl] = useState<boolean>(false);
  const [openHitl, setOpenHitl] = useState<boolean>(false);
  const [isPendingChat, setIsPendingChat] = useState<boolean>(false);
  const [customHint, setCustomHint] = useState<string | null>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const [bottomHeight, setBottomHeight] = useState<number>(HIGHT_BOTTOM_STREAM);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { sendMessage } = useSendMessage(conversationId || '');
  const { sendMessageConversation } = useSendMessageConversation(conversationId || '');
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isSendMessage, setIsSendMessage] = useState<boolean>(false);
  const currentAssistantMessageRef = useRef<string>('');
  const currentRunIdRef = useRef<string | null>('');
  const currentMessageIdRef = useRef<string | null>('');
  const currentToolCallsRef = useRef<Record<string, ToolCall>>({});
  const lastCallTimeRef = useRef<number>(0);
  const currentThinkingRef = useRef<string>('');
  const [previewImage, setPreviewImage] = useState({
    uri: "", file: "", open: false
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<UploadFile[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const pendingUserMessageRef = useRef<{ text: string; timestamp: number } | null>(null);
  const [updateCounter, forceUpdate] = useReducer(x => x + 1, 0);
  const [isDragging, setIsDragging] = useState(false);
  const { addFileMutate } = useAddFileConversation()
  const { deleteFileMutate } = useDeleteFileConversation()
  const { downloadFileMutate } = useDownloadFileConversation()
  const currentMessageDataRef = useRef<Record<
    string,
    {
      thinking?: string;
      text?: string;
      payload?: ToolCall[];
      metadata?: {
        attachments: Attachments[];
      }
    }
  >>({});
  const realtimeAssistantMessage = useMemo((): ChatMessage | null => {
    const msgId = currentMessageIdRef.current;
    if (!msgId) return null;
    const current = currentMessageDataRef.current[msgId];
    if (!current) return null;

    const text = current.text?.trim();
    const thinking = current.thinking?.trim();
    const payload = current.payload || [];
    const metadata = current.metadata ?? { attachments: [] };

    if (!text && !thinking && payload.length === 0) return null;
    return {
      role: CHAT_ROLE.ASSISTANT,
      messageId: msgId,
      runId: currentRunIdRef.current || '',
      timestamp: Date.now(),
      text,
      thinking,
      payload,
      metadata
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updateCounter]);
  useEffect(() => {
    if (!conversationId) {
      setEventSourceReady(false);
      return;
    }
    setIsLoadingEvent(true);
    setMessages([]);
    setEventSourceReady(false);
    lastCallTimeRef.current = 0;

    const token = getToken();
    const controller = new AbortController();
    let reconnectAttempts = 0;
    const maxReconnectAttempts = 30;
    const isComponentMounted = true;
    let shouldReconnect = true;

    const streamUrl = agent === AGENT.WORK_AGENT ?
      `${process.env.NEXT_PUBLIC_API_BASE_URL}${API_URL.AGENT.WORKER_AGENTS}/${conversationId}/${API_URL.AGENT.STREAM}` :
      `${process.env.NEXT_PUBLIC_API_BASE_URL}${API_URL.AGENT.CONVERSATIONAL_AGENT}/${conversationId}/${API_URL.AGENT.STREAM}`;

    fetchEventSource(streamUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "text/event-stream",
      },
      openWhenHidden: true,
      signal: controller.signal,

      onopen: async () => {
        if (!isComponentMounted || !shouldReconnect) return;
        setIsLoadingEvent(false);
        setIsConnected(true);
        setIsReconnecting(false);
        reconnectAttempts = 0;
        setConnectionError(false);
        setReconnectionFailed(false);
        setTimeout(() => {
          setEventSourceReady(true);
        }, 200);
      },

      onerror: (err) => {
        if (!isComponentMounted || !shouldReconnect) {
          throw err;
        }
        setIsConnected(false);
        setIsLoadingEvent(false);
        reconnectAttempts++;
        setConnectionError(true);
        if (reconnectAttempts >= maxReconnectAttempts) {
          setIsReconnecting(false);
          setReconnectionFailed(true);
          setConnectionError(false);
          shouldReconnect = false;
          setEventSourceReady(false);
          throw err;
        }
        setReconnectionFailed(false);
        setIsReconnecting(true);
      },

      onmessage: (event) => {
        try {
          if (!event.data || event.data.trim() === "") return;
          const data: BaseEvent = JSON.parse(event.data);
          if (data.type === EVENT_TYPE.USER_MESSAGE) {
            const msgText = ('text' in data && typeof data.text === 'string') ? data.text : '';
            const msgTimestamp = typeof data.timestamp === 'number'
              ? data.timestamp
              : (typeof data.timestamp === 'string' ? parseInt(data.timestamp, 10) : Date.now());
            const attachments: Attachments[] =
              (data as { metadata?: { attachments?: Attachments[] } }).metadata?.attachments ?? [];
            setMessages(prev => {
              if (pendingUserMessageRef.current &&
                pendingUserMessageRef.current.text === msgText &&
                Math.abs(msgTimestamp - pendingUserMessageRef.current.timestamp) < 2000) {
                pendingUserMessageRef.current = null;
                return prev;
              }
              if (msgText && prev.some(m => m.role === CHAT_ROLE.USER && m.text === msgText)) {
                return prev;
              }

              const newMessage: ChatMessage = {
                role: CHAT_ROLE.USER,
                text: msgText,
                metadata: { attachments },
                timestamp: data.timestamp,
                payload: []
              };

              return [...prev, newMessage];
            });

            setIsCloseHitl(true);

          } else {
            setIsCloseHitl(false)
          }

          switch (data.type) {
            case EventType.RUN_STARTED:
              setIsLoading(true);
              currentAssistantMessageRef.current = '';
              currentMessageDataRef.current = {};
              currentThinkingRef.current = '';
              if ('runId' in data && typeof data.runId === 'string') {
                currentRunIdRef.current = data.runId;
              }
              currentToolCallsRef.current = {};
              break;
            case EventType.CUSTOM:
              if ('value' in data && typeof data.value === 'string') {
                setCustomHint(data.value);
              }
              break;
            case EventType.TEXT_MESSAGE_START:
              setIsPendingChat(false);
              currentAssistantMessageRef.current = '';
              currentMessageDataRef.current = {};
              currentThinkingRef.current = '';
              if ('messageId' in data && typeof data.messageId === 'string') {
                currentMessageIdRef.current = data.messageId;
              }
              break;
            case EventType.THINKING_TEXT_MESSAGE_START: {
              if ('messageId' in data && typeof data.messageId === 'string') {
                setThinkingRunId(data.messageId);
              }
              break;
            }
            case EventType.THINKING_TEXT_MESSAGE_CONTENT: {
              if ('messageId' in data && typeof data.messageId === 'string' && 'delta' in data && typeof data.delta === 'string') {
                const msgId = data.messageId;
                if (!msgId || typeof data.delta !== 'string') break;

                if (!currentMessageDataRef.current[msgId]) {
                  currentMessageDataRef.current[msgId] = {};
                }

                const current = currentMessageDataRef.current[msgId];
                current.thinking = (current.thinking || '') + data.delta;
                forceUpdate();
              }
              break;
            }
            case EventType.THINKING_END: {
              setThinkingRunId(null); break;
            }
            case EventType.TOOL_CALL_START: {

              const toolCallId = ('toolCallId' in data && data.toolCallId) as string;
              const msgId = currentMessageIdRef.current;
              const toolCallName = 'toolCallName' in data && typeof data.toolCallName === 'string' ? data.toolCallName : '';

              if (toolCallId && msgId) {
                const toolCall: ToolCall = {
                  id: toolCallId,
                  name: toolCallName,
                  status: STATUS_CHAT.PENDING,
                };
                currentToolCallsRef.current[toolCallId] = toolCall;

                if (!currentMessageDataRef.current[msgId]) {
                  currentMessageDataRef.current[msgId] = { payload: [] };
                }

                const currentData = currentMessageDataRef.current[msgId];
                const exists = currentData.payload?.some(t => t.id === toolCall.id);
                if (!exists) {
                  currentData.payload = [...(currentData.payload || []), toolCall];
                  currentMessageDataRef.current[msgId] = currentData;

                  forceUpdate();
                }
              } else {
                console.error('Missing required data for TOOL_CALL_START:', { toolCallId, msgId });
              }
              break;
            }

            case EventType.TOOL_CALL_END: {
              const toolCallId = ('toolCallId' in data && data.toolCallId) as string;
              const msgId = currentMessageIdRef.current;

              if (toolCallId && currentToolCallsRef.current[toolCallId] && msgId) {
                const toolCall = currentToolCallsRef.current[toolCallId];
                toolCall.status =
                  'status' in data && typeof data.status === 'string' &&
                    (data.status === STATUS_CHAT.SUCCESS || data.status === STATUS_CHAT.ERROR)
                    ? data.status
                    : STATUS_CHAT.ERROR;

                toolCall.text = 'text' in data && typeof data.text === 'string' ? data.text : '';
                const prevData = currentMessageDataRef.current[msgId] ?? { payload: [], metadata: { attachments: [] } };
                const currentData = { ...prevData };

                if ('metadata' in data && data.metadata && typeof data.metadata === 'object') {
                  currentData.metadata = {
                    ...currentData.metadata,
                    ...(data.metadata as { attachments: Attachments[] })
                  };
                }

                const toolIndex = (currentData.payload ?? []).findIndex(t => t.id === toolCall.id);

                if (toolIndex !== -1) {
                  currentData.payload![toolIndex] = { ...toolCall };
                } else {
                  currentData.payload = [...(currentData.payload ?? []), toolCall];
                }

                if (toolCall.text?.trim()) {
                  currentData.text = toolCall.text.trim();
                }

                currentMessageDataRef.current[msgId] = currentData;
                forceUpdate();
              }
              break;
            }

            case EventType.TEXT_MESSAGE_CONTENT: {
              if ('messageId' in data && typeof data.messageId === 'string' && 'delta' in data && typeof data.delta === 'string') {
                const msgId = data.messageId;
                if (!msgId || typeof data.delta !== 'string') break;

                if (!currentMessageDataRef.current[msgId]) {
                  currentMessageDataRef.current[msgId] = {};
                }
                const current = currentMessageDataRef.current[msgId];
                if (!current.text) current.text = '';
                if (!current.text.endsWith(data.delta)) {
                  current.text += data.delta;
                  forceUpdate();
                }
              }
              break;
            }

            case EventType.TEXT_MESSAGE_END: {
              if ('messageId' in data && typeof data.messageId === 'string' && 'text' in data && typeof data.text === 'string') {
                const msgId = data.messageId;
                if (!msgId) break;

                const current = currentMessageDataRef.current[msgId] || {};
                const finalTextFromEnd = data.text?.trim() || '';

                // If the text is only tool input/output echo and there is tool payload, skip adding to UI
                // const hasToolPayload = Array.isArray(current.payload) && current.payload.length > 0;
                // if (hasToolPayload && isToolOnlyContent(finalTextFromEnd)) {
                //   // delete currentMessageDataRef.current[msgId];
                //   current.text = finalTextFromEnd;
                //   break;
                // }

                setMessages(prev => {
                  const existing = prev.find(m => m.messageId === msgId && m.role === CHAT_ROLE.ASSISTANT);

                  const newMessage = {
                    role: CHAT_ROLE.ASSISTANT,
                    messageId: msgId,
                    runId: currentRunIdRef.current || '',
                    text: finalTextFromEnd,
                    thinking: current.thinking || '',
                    payload: current.payload || [],
                    metadata: current.metadata as { attachments: Attachments[] },
                    timestamp: Date.now(),
                  };

                  if (existing) {
                    return prev.map(m =>
                      m.messageId === msgId && m.role === CHAT_ROLE.ASSISTANT
                        ? { ...m, ...newMessage }
                        : m
                    );
                  }

                  return [...prev, newMessage];
                });

                delete currentMessageDataRef.current[msgId];
              }
              break;
            }
            case EventType.RUN_FINISHED:
              setIsLoading(false);
              setThinkingRunId(null);
              break;

            case EventType.RUN_ERROR:
              setIsLoading(false);
              setThinkingRunId(null);
              setConnectionError(true);
              setMessages(prev => [
                ...prev,
                {
                  role: CHAT_ROLE.ASSISTANT,
                  timestamp: Date.now(),
                  error:
                    'message' in data && typeof data.message === 'string'
                      ? data.message
                      : 'An error occurred during processing',
                },
              ]);
              break;

            default:
              break;
          }
        } catch (error) {
          console.error('Error parsing event data:', event.data, error);
        }
      },
    });

    return () => {
      controller.abort();
      setIsConnected(false);
      setEventSourceReady(false);
    };
    /* eslint-disable react-hooks/exhaustive-deps */
  }, [conversationId, agent]);
  const allMessages = useMemo(() => {
    if (realtimeAssistantMessage && realtimeAssistantMessage.runId === currentRunIdRef.current) {
      if (
        messages.length > 0 &&
        messages.at(-1)?.messageId === realtimeAssistantMessage.messageId
      ) {
        return [
          ...messages.slice(0, -1),
          realtimeAssistantMessage
        ];
      }
      if (
        !messages.some(m => m.messageId === realtimeAssistantMessage.messageId)
      ) {
        return [
          ...messages,
          realtimeAssistantMessage
        ];
      }
    }
    return messages;
  }, [messages, realtimeAssistantMessage]);


  useEffect(() => {
    if (customHint && isCloseHitl) {
      setCustomHint('')
    }
  }, [customHint, isCloseHitl])

  const transformedMessage = (rawMessages: HistoricalMessage[]): ChatMessage[] => {
    return rawMessages.map((msg) => {
      const action = msg.payload?.action;
      const toolCall: ToolCall | undefined = action?.name
        ? {
          id: uuid(),
          name: action.name,
          status:
            action.status === STATUS_CHAT.SUCCESS
              ? STATUS_CHAT.SUCCESS
              : STATUS_CHAT.ERROR,
        }
        : undefined;

      return {
        role: msg.role as RoleChat,
        text: msg.payload?.text ?? "",
        thinking: msg.payload?.thinking ?? "",
        timestamp: new Date(msg.created_at).getTime(),
        payload: toolCall ? [toolCall] : [],
        metadata: msg.metadata
      };
    });
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSendMessage(true);
    setConnectionError(false);
    if (!input.trim() || isLoading || !conversationId) return;
    const userMessageContent = input.trim();
    const tempId = uuid();
    const timestamp = Date.now();
    const newUserMessage: ChatMessage = {
      role: CHAT_ROLE.USER,
      messageId: tempId,
      text: userMessageContent,
      timestamp,
      payload: [],
      metadata: { attachments: selectedFiles },
    };
    setMessages(prev => [...prev, newUserMessage]);
    pendingUserMessageRef.current = {
      text: userMessageContent,
      timestamp
    };
    setTypingByConversationId(prev => ({
      ...prev,
      [conversationId]: true
    }));

    setInputMap(prev => ({
      ...prev,
      [conversationId || '']: ''
    }));
    setIsLoading(true);
    const uris = selectedFiles.map(file => String(file.download_uri));
    setSelectedFiles([]);
    setIsPendingChat(true)
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    try {
      const agentInput: ConversationChatRequest = {
        conversation_id: conversationId || '',
        question: userMessageContent,
        assets: uris
      };
      if (agent === AGENT.WORK_AGENT) {
        await sendMessage(agentInput);
      } else {
        await sendMessageConversation(agentInput)
      }
    } catch (error) {
      console.error(error);
      setConnectionError(true);
    } finally {
      setIsLoading(false);
      setIsSendMessage(false);
      setTypingByConversationId(prev => ({
        ...prev,
        [conversationId]: false
      }));
    }
  };

  useEffect(() => {
    setMessages([]);
    setCustomHint(null);
    setUserCollaboration({ hitl: false, reason: '' });

    currentMessageIdRef.current = null;
    currentMessageDataRef.current = {};
    currentRunIdRef.current = null;
    currentToolCallsRef.current = {};
    forceUpdate();
  }, [conversationId]);
  useEffect(() => {
    setMessages(dataHistory && dataHistory.length > 0
      ? transformedMessage(dataHistory)
      : []
    );
  }, [conversationId, dataHistory]);
  useEffect(() => {
    if (userCollaboration?.hitl) {
      setCustomHint(userCollaboration.reason)
    } else {
      setCustomHint('')
    }
  }, [conversationId, userCollaboration])
  useEffect(() => {
    setUserCollaboration({ hitl: false, reason: '' });
    setCustomHint(null);
  }, [conversationId, setUserCollaboration]);

  const insertExample = (example: string) => {
    setInputMap(prev => ({
      ...prev,
      [conversationId || '']: example
    }));
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
    setShowExamples(false);
  };

  useEffect(() => {
    if (!isLoading && input === '') {
      inputRef.current?.focus();
    }
  }, [isLoading, input]);

  useEffect(() => {
    const textarea = inputRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, [input]);

  const loadMore = useCallback(async () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage().catch((error) => {
        console.error("Error fetching next page:", error);
      });
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);
  const scrollToBottomImmediate = () => {
    const container = scrollContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  };
  useEffect(() => {
    if (!isSendMessage) return;
    scrollToBottomImmediate();
  }, [messages, isSendMessage]);
  const filteredMessages = useMemo(() => {
    return allMessages.map(msg => ({
      ...msg,
      hasSearchMatch: searchText.trim() ? (
        msg.text?.toLowerCase().includes(searchText.toLowerCase()) ||
        msg.thinking?.toLowerCase().includes(searchText.toLowerCase())
      ) : false
    }));
  }, [allMessages, searchText]);

  const [currentSearchIndex, setCurrentSearchIndex] = useState<number>(-1);
  const [searchResults, setSearchResults] = useState<number[]>([]);
  useMemo(() => {
    if (!searchText.trim()) {
      setSearchResults([]);
      setCurrentSearchIndex(-1);
      return;
    }

    const results: number[] = [];
    filteredMessages.forEach((msg, index) => {
      if (msg.hasSearchMatch) {
        results.push(index);
      }
    });

    setSearchResults(results);
    if (results.length > 0 && currentSearchIndex === -1) {
      setCurrentSearchIndex(0);
    }

    // Notify parent component about search results
    if (onSearchResultsChange) {
      onSearchResultsChange({
        total: results.length,
        current: currentSearchIndex >= 0 ? currentSearchIndex + 1 : 0
      });
    }
  }, [filteredMessages, searchText, currentSearchIndex, onSearchResultsChange]);

  // Navigate between search results
  const navigateSearchResults = useCallback((direction: 'next' | 'prev') => {
    if (searchResults.length === 0) return;

    setCurrentSearchIndex(prev => {
      if (direction === 'next') {
        return prev === searchResults.length - 1 ? 0 : prev + 1;
      } else {
        return prev === 0 ? searchResults.length - 1 : prev - 1;
      }
    });
  }, [searchResults]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (searchText.trim() && searchResults.length > 0) {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          navigateSearchResults('next');
        } else if (e.key === 'Enter' && e.shiftKey) {
          e.preventDefault();
          navigateSearchResults('prev');
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [searchText, searchResults, navigateSearchResults]);

  // Scroll to current search result
  useEffect(() => {
    if (currentSearchIndex >= 0 && searchResults[currentSearchIndex] !== undefined) {
      const messageIndex = searchResults[currentSearchIndex];
      const messageElement = document.querySelector(`[data-message-index="${messageIndex}"]`);
      if (messageElement) {
        messageElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [currentSearchIndex, searchResults]);

  // Utility function to highlight search text
  const highlightSearchText = (text: string, searchTerm: string) => {
    if (!searchTerm.trim() || !text) return text;

    // Split search term into individual words for more precise highlighting
    const searchWords = searchTerm.toLowerCase().split(/\s+/).filter(word => word.length > 0);

    let highlightedText = text;

    searchWords.forEach(word => {
      const regex = new RegExp(`(${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
      highlightedText = highlightedText.replace(regex, '<mark class="px-0.5 rounded">$1</mark>');
    });

    return highlightedText;
  };

  // Custom ReactMarkdown component with search highlighting
  const HighlightedMarkdown = ({ children, searchTerm }: { children: string, searchTerm: string }) => {
    const highlightedText = highlightSearchText(children, searchTerm);

    return (
      <div
        className="prose prose-sm dark:prose-invert w-full [&_table_strong]:font-semibold"
        dangerouslySetInnerHTML={{
          __html: highlightedText
        }}
      />
    );
  };
  const hasErrorMessage = filteredMessages.some(
    (m) => m.role === CHAT_ROLE.ASSISTANT && m.error
  );
  const updateHeight = useCallback(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (footerRef.current && (customHint || hasErrorMessage)) {
          const height = footerRef.current.getBoundingClientRect().height;
          setBottomHeight(height);
        } else if (footerRef.current) {
          setBottomHeight(footerRef.current.getBoundingClientRect().height);
        } else {
          setBottomHeight(70);
        }
      });
    });
  }, [customHint, hasErrorMessage]);
  useEffect(() => {
    updateHeight();
    window.addEventListener("resize", updateHeight);
    return () => {
      window.removeEventListener("resize", updateHeight);
    };
  }, [updateHeight, openHitl, isLoadingEvent, connectionError, reconnectionFailed, fileError]);

  const processFiles = async (files: File[]) => {
    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      // "application/vnd.ms-excel",
      // "application/msword",
      // "application/json",
      "text/plain",
    ];
    const maxSize = 10 * 1024 * 1024; // 10MB

    const validFiles = files.filter((file) => {
      const isImage = file.type.startsWith("image/");
      const isAllowed = allowedTypes.includes(file.type) || isImage;
      if (!isAllowed) {
        setFileError("Only PDF, TXT or image files are allowed.");
        return false;
      }
      if (file.size > maxSize) {
        setFileError("Maximum file size is 10MB.");
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    const tempFiles: UploadFile[] = validFiles.map((f) => ({
      name: f.name,
      mime_type: f.type,
      tempId: `${Date.now()}-${f.name}`,
      isUploading: true,
    }));

    setSelectedFiles((prev) => [...prev, ...tempFiles]);
    setFileError(null);

    try {
      const res = await addFileMutate({ id: String(conversationId), files: validFiles });
      updateHeight();
      if (res && res.data) {
        setSelectedFiles((prev) =>
          prev.map((f) => {
            const uploaded = (res.data as Attachments[]).find(
              (serverFile) => serverFile.name === f.name
            );
            if (uploaded) {
              return {
                ...f,
                uri: uploaded.uri,
                download_uri: uploaded.download_uri,
                isUploading: false,
              };
            }
            return f;
          })
        );
      }
    } catch (error) {
      console.error(error);
      setSelectedFiles((prev) => prev.filter((f) => !tempFiles.some((t) => t.tempId === f.tempId)));
      setFileError("Upload failed. Please try again.");
      updateHeight();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) await processFiles(files);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files || []);
    if (files.length > 0) {
      await processFiles(files);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDownloadFile = async (uri: string) => {
    try {
      const res = await downloadFileMutate({
        conv_id: String(conversationId),
        asset_uri: [uri],
      });
      const urls = res.data;
      if (urls && urls.length > 0) {
        const downloadUrl = urls[0];

        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = "";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error(error);
    }
  };
  const isError = connectionError || reconnectionFailed || fileError
  return (
    <div className="relative flex flex-col h-full w-full mx-auto overflow-auto">
      {isError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mx-4 flex items-center gap-2">
          <CircleAlert className="text-red-500 flex-shrink-0" />
          <p>
            {
              fileError ? fileError : reconnectionFailed
                ? 'Reconnection attempt failed. Please reload the page to try again.'
                : 'Connection lost. Please wait a moment for reconnection or refresh the page.'
            }
          </p>
        </div>
      )}
      <div id="scrollableDiv" ref={scrollContainerRef}
        className={`absolute inset-0 overflow-y-auto flex-col-reverse px-4 pt-3 flex gap-3 top-0 scrollbar-gutter-stable`}
        style={{ bottom: bottomHeight, top: isError ? 60 : 0 }}>
        <InfiniteScroll
          dataLength={messages.length}
          inverse={true}
          next={loadMore}
          hasMore={hasNextPage}
          loader={
            isFetchingNextPage ? (
              <div className="col-span-full flex justify-center py-4">
                <LoadingContent />
              </div>
            ) : null
          }
          scrollThreshold={1}
          scrollableTarget="scrollableDiv"
          endMessage={null}
        >
          {(filteredMessages.length > 0 && !isLoadingEvent) && filteredMessages.map((message, index) => {
            return (
              <div
                key={index}
                className='animate-fadeIn w-full'
                data-message-index={index}
              >
                {message.role === CHAT_ROLE.USER ? (
                  <div className='flex items-center gap-3'>
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-300 rounded-full flex items-center justify-center shadow">
                      <UserAvatar name={user?.name} role={user?.role} />
                    </div>
                    <div className="font-semibold text-gray-900">{user?.name}</div>
                  </div>
                ) : (
                  <>{!message.error ? (
                    <div className='flex items-center gap-3'>
                      <div className="flex-shrink-0 w-8 h-8 bg-primary dark:bg-blue-800 rounded-full flex items-center justify-center shadow">
                        <Bot className="text-white" aria-label="Assistant avatar" />
                      </div>
                      <div className="font-semibold text-gray-900">{nameAssistant}</div>
                    </div>
                  ) : null
                  }</>
                )}

                <div
                  className={`max-w-full ml-8 relative mb-2`}
                  tabIndex={0}
                  aria-label={message.role === CHAT_ROLE.USER ? 'Your message' : 'Assistant message'}
                  data-message-index={index}
                >
                  {!message.error && (
                    <div className={cn(
                      "!w-fit max-w-full group transition-all duration-200 px-4 text-gray-800 dark:text-gray-100 border-gray-200 dark:border-gray-700"
                    )}
                    >
                      {message.text && message.role === CHAT_ROLE.USER && (
                        <div className="max-w-full">
                          {message.metadata?.attachments.map((file, idx) => {

                            return (
                              <div key={idx}>
                                {file.mime_type.includes("image") ? (
                                  <div className="max-w-[375px] h-full flex items-center justify-center overflow-hidden rounded cursor-pointer">
                                    <img
                                      src={file.uri}
                                      alt={`img-${idx}`}
                                      className="max-w-full max-h-full object-contain"
                                      onClick={() => setPreviewImage({ uri: String(file.uri), file: String(file.download_uri), open: true })}
                                    />
                                  </div>
                                ) : (
                                  <div className="relative flex items-center justify-between mb-2 max-w-[375px] 
                                  bg-[#d8d8d8] dark:bg-[#2d2d2d] p-3 rounded-sm">
                                    <div className="flex items-center gap-2 min-w-[250px]">
                                      {getFileIcon(file.mime_type)}
                                      <TruncatedText
                                        text={file.name}
                                        className="truncate max-w-[200px]"
                                        tooltipSide="top"
                                      />
                                    </div>
                                    <Button
                                      variant="secondary"
                                      size="icon"
                                      onClick={() => {
                                        handleDownloadFile(String(file.download_uri ?? file.uri))
                                      }}
                                      className={`size-6 rounded transition-opacity
                                    ${file.mime_type === "image/png"
                                          ? "opacity-0 group-hover:opacity-100"
                                          : "opacity-100"}`}
                                    >
                                      <Download />
                                    </Button>
                                  </div>
                                )}
                              </div>
                            )
                          })}
                          {searchText.trim() ? (
                            <HighlightedMarkdown searchTerm={searchText}>
                              {replaceText(message.text)}
                            </HighlightedMarkdown>
                          ) : (
                            <div className="prose prose-sm dark:prose-invert w-full [&_table_strong]:font-semibold">
                              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw, rehypeHighlight]}>
                                {replaceText(message.text)}
                              </ReactMarkdown>
                            </div>
                          )}
                        </div>
                      )}
                      {message.thinking && (
                        <div className='w-fit max-w-full'>
                          <Accordion
                            type="single"
                            collapsible
                            className='mb-2 w-full'
                          >
                            <AccordionItem value="thought">
                              <AccordionTrigger className="group px-2 py-1 flex items-center justify-between font-medium text-gray-800 dark:text-gray-300 border rounded-3xl">
                                <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 mr-2">
                                  {thinkingRunId && message.messageId === thinkingRunId ? (
                                    <div className='flex items-center gap-1'>
                                      <span className="ml-1">Thinking</span>
                                      <Loader2Icon size={15} className="animate-spin block mx-auto"
                                        style={{ transformOrigin: "50% 50%" }} />
                                    </div>
                                  ) : (
                                    <div className='flex items-center'>
                                      <Lightbulb className="text-sm" size={16} />
                                      <span className="ml-1">Thought</span>
                                    </div>
                                  )}
                                </div>
                                <ChevronDown className="w-5 h-5 transition-transform duration-300 group-data-[state=open]:rotate-180 cursor-pointer" />
                              </AccordionTrigger>
                              <AccordionContent className="px-4 py-1 text-sm text-gray-800 ">
                                <div className="prose-sm dark:prose-invert !w-fit [&_table_strong]:font-semibold text-sm">
                                  <Separator orientation="vertical" className='mr-2' style={{ height: '-webkit-fill-available' }} />
                                  {searchText.trim() ? (

                                    <HighlightedMarkdown searchTerm={searchText}>
                                      {replaceText(message.thinking)}
                                    </HighlightedMarkdown>
                                  ) : (
                                    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw, rehypeHighlight]}>
                                      {replaceText(message.thinking)}
                                    </ReactMarkdown>
                                  )}
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          </Accordion>
                        </div>
                      )}
                      {(message.role !== CHAT_ROLE.USER && (message.text || (message.payload && message.payload.length > 0))) && (
                        <>
                          {message.payload && message.payload.length > 0 ? (
                            <div className="mt-2 space-y-3 w-full">
                              {message.payload.map((toolCall, tcIndex) => {
                                const inputMatch = message.text?.match(/Inputs:\s*([\s\S]*?)Output:/);
                                const outputMatch = message.text?.match(/Output:\s*([\s\S]*)$/);
                                const inputContent = inputMatch?.[1]?.trim();
                                const outputContent = outputMatch?.[1]?.trim();
                                return (
                                  <div key={tcIndex} className="w-full">
                                    <Accordion type="single" collapsible>
                                      <AccordionItem value={`item-${toolCall.id}`} key={toolCall.id}>
                                        <AccordionTrigger className="group gap-5 px-2 py-1 flex items-center justify-between font-medium text-gray-800 border rounded-3xl">
                                          <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                                            <Zap size={15} />
                                            <span>{toolCall.name}</span>
                                          </div>
                                          <div className='flex items-center gap-1 relative'>
                                            {toolCall.status === STATUS_CHAT.SUCCESS ? (
                                              <CircleCheck size={15} color="green" />
                                            ) : toolCall.status === STATUS_CHAT.ERROR ? (
                                              <CircleX size={15} color="red" />
                                            ) : (
                                              <Loader2Icon
                                                size={15}
                                                className="animate-spin block mx-auto"
                                                style={{ transformOrigin: "50% 50%" }}
                                              />
                                            )}
                                            <ChevronDown className="w-5 h-5 transition-transform duration-300 group-data-[state=open]:rotate-180 cursor-pointer" />
                                          </div>
                                        </AccordionTrigger>
                                        <AccordionContent className="px-4 py-1 text-sm text-gray-800 overflow-hidden transition-all duration-300 ease-in-out">
                                          <div className="prose-sm dark:prose-invert max-w-none flex items-start flex-col justify-start">
                                            <Separator orientation="vertical" className='mr-2' style={{ height: '-webkit-fill-available' }} />
                                            <div className='flex gap-2'>
                                              <span className='font-bold'>Input:</span>
                                              <HighlightedMarkdown searchTerm={searchText}>
                                                {replaceText(String(inputContent))}
                                              </HighlightedMarkdown>
                                            </div>
                                            <div className='flex gap-2'>
                                              <span className='font-bold'>Output:</span>
                                              <HighlightedMarkdown searchTerm={searchText}>
                                                {replaceText(String(outputContent))}
                                              </HighlightedMarkdown>
                                            </div>
                                          </div>
                                        </AccordionContent>
                                      </AccordionItem>
                                    </Accordion>
                                  </div>
                                )
                              })}
                              <div>
                                {message.metadata && message.metadata?.attachments.map((file, idx) => {
                                  return (
                                    <div key={idx}>
                                      {file.mime_type.includes("image") ? (
                                        <div className="max-w-[375px] h-full flex items-center justify-center overflow-hidden rounded cursor-pointer">
                                          <img
                                            src={file.uri}
                                            alt={`img-${idx}`}
                                            className="max-w-full max-h-full object-contain"
                                            onClick={() => setPreviewImage({ uri: String(file.uri), file: String(file.download_uri), open: true })}
                                          />
                                        </div>
                                      ) : (
                                        <div className="relative flex items-center justify-between mb-2 max-w-[375px] 
                                        bg-[#d8d8d8] dark:bg-[#2d2d2d] p-3 rounded-sm">
                                          <div className="flex items-center gap-2 min-w-[250px]">
                                            {getFileIcon(file.mime_type)}
                                            <TruncatedText
                                              text={file.name}
                                              className="truncate max-w-[200px]"
                                              tooltipSide="top"
                                            />
                                          </div>
                                          <Button
                                            variant="secondary"
                                            size="icon"
                                            onClick={() => handleDownloadFile(String(file.download_uri))}
                                            className={`size-6 rounded transition-opacity
                                                  ${file.mime_type === "image/png"
                                                ? "opacity-0 group-hover:opacity-100"
                                                : "opacity-100"}`}
                                          >
                                            <Download />
                                          </Button>
                                        </div>
                                      )}
                                    </div>)
                                })}
                              </div>
                            </div>
                          ) : (
                            <div className="mt-2 max-w-full w-fit">
                              {searchText.trim() ? (
                                <HighlightedMarkdown searchTerm={searchText}>
                                  {replaceText(String(message.text))}
                                </HighlightedMarkdown>
                              ) : (
                                <div className="prose-sm dark:prose-invert w-full [&_table_strong]:font-semibold">
                                  <MarkdownRenderer text={message.text as string} />
                                </div>
                              )}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
          {typingByConversationId[conversationId || ''] || isPendingChat && (
            <div className="flex h-10 pl-10 justify-start items-start">
              <div className="flex gap-1">
                <span className="w-2.5 h-2.5 rounded-full animate-bounce bg-red-tma delay-0"></span>
                <span className="w-2.5 h-2.5 rounded-full animate-bounce bg-blue-tma delay-200"></span>
                <span className="w-2.5 h-2.5 rounded-full animate-bounce bg-green-tma delay-400"></span>
              </div>
            </div>
          )}
        </InfiniteScroll>
      </div>
      <div ref={footerRef} className="absolute bottom-0 left-0 right-0 px-1 py-2">
        {(customHint && !isLoadingEvent) && (
          <Accordion
            type="single"
            collapsible
            className="mb-2 mx-[15px]"
            defaultValue=""
            onValueChange={(value) => setOpenHitl(value === "hint")}
          >
            <AccordionItem value="hint">
              <div className="rounded-sm bg-gray-200 border overflow-hidden">
                <AccordionTrigger className="w-full group px-3 gap-2 py-2 flex items-center justify-between font-medium text-gray-800">
                  <TriangleAlert className="min-w-[20px] min-h-[20px] w-[20px] h-[20px] text-[#f2bd2c]" />
                  <span className="flex-1 text-left text-sm">Human-in-the-Loop Verification</span>
                  <ChevronDown
                    className="w-5 h-5 transition-transform duration-300 rotate-180 group-data-[state=open]:rotate-0 cursor-pointer"
                  />
                </AccordionTrigger>

                <AccordionContent className="px-4 pb-2 text-sm text-gray-800 bg-gray-200 pl-[40px]">
                  <span className="text-sm text-gray-600 dark:text-gray-300">{customHint}</span>
                </AccordionContent>
              </div>
            </AccordionItem>
          </Accordion>
        )}
        {(filteredMessages.length > 0 && !isLoadingEvent && isError) && (
          Array.from(new Set(
            filteredMessages
              .filter(m => m.role === CHAT_ROLE.ASSISTANT && m.error)
              .map(m => m.error)
          )).map((errorMsg, index) => (
            <div key={index} className="w-full">
              <Accordion
                type="single"
                collapsible
                className="mb-2 mx-[15px]"
                defaultValue=""
                onValueChange={(value) => {
                  setOpenHitl(value === "error");
                  updateHeight();
                }}
              >
                <AccordionItem value="hint">
                  <div className="rounded-sm bg-gray-200 border overflow-hidden">
                    <AccordionTrigger className="w-full group px-3 gap-2 py-2 flex items-center justify-between font-medium text-gray-800">
                      <TriangleAlert className="min-w-[20px] min-h-[20px] w-[20px] h-[20px] text-[#f82e3f]" />
                      <span className="flex-1 text-left text-sm">Error</span>
                      <ChevronDown
                        className="w-5 h-5 transition-transform duration-300 rotate-180 group-data-[state=open]:rotate-0 cursor-pointer"
                      />
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-2 text-sm text-gray-800 bg-gray-200 pl-[40px]">
                      <span className="text-sm text-gray-600 dark:text-gray-300">{errorMsg}</span>
                    </AccordionContent>
                  </div>
                </AccordionItem>
              </Accordion>
            </div>
          ))
        )}
        <form
          onSubmit={handleSend}
          className="flex items-end gap-2 px-3 py-2"
          aria-label="Send a message"
        >
          <div className="rounded-full bg-blue-300 w-8 h-8 flex items-center justify-center mb-1.5">
            <User className="text-white w-5 h-5" />
          </div>
          <div onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className="relative flex flex-col w-full border rounded-2xl bg-white dark:bg-gray-800 shadow-sm px-3 py-2">
            {selectedFiles.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2">
                {selectedFiles.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 bg-neutral-100 dark:bg-neutral-700 border border-neutral-300 dark:border-neutral-600 rounded-lg px-2 py-1 text-xs shadow"
                  >
                    {getFileIcon(file.mime_type)}
                    <span
                      className="font-medium text-gray-800 dark:text-gray-100 truncate w-[220px]"
                      title={file.name}
                    >
                      {file.name}
                    </span>
                    <button
                      type="button"
                      className="ml-auto text-neutral-500 hover:text-neutral-800 cursor-pointer"
                      onClick={async () => {
                        try {
                          await deleteFileMutate({ conv_id: String(conversationId), asset_uri: String(file.uri) })
                          updateHeight();
                          setSelectedFiles((prev) => prev.filter((_, i) => i !== idx))
                          if (fileInputRef.current) fileInputRef.current.value = ""
                        } catch (err) { console.error(err) }
                      }}
                    >
                      {file.isUploading ? <Loader2Icon size={14} className="animate-spin block mx-auto"
                        style={{ transformOrigin: "50% 50%" }} /> : <X size={14} />}

                    </button>
                  </div>
                ))}
              </div>
            )}
            {/* Textarea */}
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => {
                const value = e.target.value
                setInputMap((prev: { [id: string]: string }) => ({
                  ...prev,
                  [conversationId || ""]: value,
                }))
                updateHeight();
              }}
              onInput={updateHeight}
              disabled={
                !isConnected || isLoading || isReconnecting || isLoadingConfig
              }
              placeholder="Send a message"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  handleSend(e)
                  setBottomHeight(HIGHT_BOTTOM_STREAM)
                }
              }}
              rows={1}
              aria-label="Message input"
              className="w-full resize-none pr-16 bg-transparent text-gray-900 dark:text-gray-100 focus:outline-none max-h-40 overflow-auto scrollbar-hide"
            />

            {/* Upload button */}
            <button
              type="button"
              tabIndex={-1}
              className="absolute right-12 bottom-2.5 flex items-center justify-center cursor-pointer"
              aria-label="file"
              onClick={() => fileInputRef.current?.click()}
            >
              <Paperclip size={20} className="text-[#64686e]" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.txt,image/*"
              className="hidden"
              multiple
              onChange={handleFileChange}
            />
            {/* Send button */}
            <button
              type="submit"
              disabled={
                isLoading ||
                !input.trim() ||
                !isConnected ||
                isReconnecting ||
                isLoadingConfig
              }
              className="absolute right-2 bottom-1 flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
              aria-label="Send message"
            >
              <div
                className={cn(
                  "border w-8 h-8 rounded-full bg-primary flex items-center justify-center",
                  (isLoading ||
                    !input.trim() ||
                    !isConnected ||
                    isReconnecting ||
                    isLoadingConfig) && "bg-[#93ceea]"
                )}
              >
                <SendHorizontal size={20} color="white" />
              </div>
            </button>
          </div>
        </form>
        {showExamples && (
          <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900 rounded-lg border border-blue-200 dark:border-blue-700">
            <h4 className="text-sm font-medium mb-2">Quick Search Examples:</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 text-xs">
              {GOOGLE_SEARCH_TOOL.examples.slice(0, 4).map((example, index) => (
                <button
                  key={index}
                  onClick={() => insertExample(example)}
                  className="text-left hover:bg-blue-100 dark:hover:bg-blue-800 p-1 rounded transition-colors"
                >
                  &quot;{example}&quot;
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      {previewImage.open && (
        <div className='flex flex-col items-center bg-black/90 p-5 fixed inset-0 z-100 w-screen h-screen max-w-none'>
          <div className="w-full flex justify-end gap-5">
            <div className='cursor-pointer'
              onClick={() => handleDownloadFile(String(previewImage.file))}
            >
              <Download size={24} className="text-white hover:text-gray-300" />
            </div>
            <div onClick={() => setPreviewImage({ uri: '', file: '', open: false })} className='cursor-pointer'>
              <X size={24} className="text-white hover:text-gray-300" />
            </div>
          </div>
          <div className='flex items-center justify-between h-full'>
            <img
              src={previewImage.uri}
              alt="Preview"
              className="w-full h-full object-contain rounded p-5 pb-10"
              onClick={e => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default ChatInterface