"use client";

import React, { FC, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Search, MessageSquare, ChevronDown, Download, ClipboardList } from "lucide-react";

import { Progress } from "@/components/ui/progress";
import { MainConversation } from "@/types/agent-payment-remittance";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@radix-ui/react-accordion";
import ChatInterface from "./chat-interface";
import { useConversationHistory } from "./hooks/use-worker-agent";
import { ACCORDION_WIDTH, AGENT, DATE_TIME_FORMAT, DOWNLOAD_TYPE, META_DATA } from "@/constants";
import { useDocumentWorkItem, useDownloadFileWI } from "@/app/documents/[id]/content/training/hooks/use-training";
import { formatDate } from "@/utils/format-date";
import { BASIC_KEYS, Item } from "@/components/custom/dialog-detail-document-view";
import { cn } from "@/lib/utils";

const MainContent: FC<MainConversation> = ({ nameAssistant, isLoadingConfig, conversationId, setTypingByConversationId, typingByConversationId }) => {
  const [openItem, setOpenItem] = useState<string>("");
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [searchText, setSearchText] = useState<string>('');
  const [searchResults, setSearchResults] = useState<{ total: number; current: number }>({ total: 0, current: 0 });
  const [eventSourceReady, setEventSourceReady] = useState<boolean>(false);
  const accordionRef = useRef<HTMLDivElement>(null);
  const [accordionWidth, setAccordionWidth] = useState(0);
  const [isLoadingEvent, setIsLoadingEvent] = useState<boolean>(false);
  const [loadingType, setLoadingType] = useState<string | null>(null);
  const [isDownload, setIsDownload] = useState({
    content: false,
    source: false,
  });
  const currentWidthRef = useRef(0);
  const {
    data: dataHistory,
    id,
    userCollaboration,
    hasNextPage,
    setUserCollaboration,
    fetchNextPage,
    isFetchingNextPage,
  } = useConversationHistory({
    limit: META_DATA.DEFAULT_LIMIT_SIZE,
    conv_id: conversationId || '',
    enabledData: eventSourceReady,
  });
  const { data } = useDocumentWorkItem(id);
  const { downloadFile, isLoadingFile } = useDownloadFileWI();
  useEffect(() => {
  if (!loadingType) return;

  setIsDownload({
    source: loadingType === DOWNLOAD_TYPE.SOURCE ? isLoadingFile : false,
    content: loadingType === DOWNLOAD_TYPE.CONTENT ? isLoadingFile : false,
  });

  if (!isLoadingFile) setLoadingType(null);
}, [isLoadingFile, loadingType]);
  useEffect(() => {
    const el = accordionRef.current;
    if (!el) return;
    const resizeObserver = new ResizeObserver(([entry]) => {
      const newWidth = entry.contentRect.width;
      if (newWidth > 0 && newWidth !== currentWidthRef.current) {
        currentWidthRef.current = newWidth;
        setAccordionWidth(newWidth);
      }
    });

    resizeObserver.observe(el);
    const initialWidth = el.getBoundingClientRect().width;
    if (initialWidth > 0) {
      currentWidthRef.current = initialWidth;
      setAccordionWidth(initialWidth);
    }

    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    let resizeTimeout: NodeJS.Timeout;

    const handleWindowResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        const el = accordionRef.current;
        if (el) {
          const newWidth = el.getBoundingClientRect().width;
          if (newWidth > 0 && newWidth !== currentWidthRef.current) {
            currentWidthRef.current = newWidth;
            setAccordionWidth(newWidth);
          }
        }
      }, 100);
    };

    window.addEventListener('resize', handleWindowResize);
    return () => {
      window.removeEventListener('resize', handleWindowResize);
      clearTimeout(resizeTimeout);
    };
  }, []);

  useEffect(() => {
    if (conversationId && id) {
      setOpenItem("");
    }
  }, [conversationId, id]);
  const handleDownload = useCallback(
    async (type: string) => {
      setLoadingType(type);
      if (!id) return;
      try {
        downloadFile({ type, dwi_ids: [id] });
      } catch (error) {
        console.error(`Download ${type} failed:`, error);
      }
    },
    [id, downloadFile]
  );

  const handleDownloadFile = () => handleDownload(DOWNLOAD_TYPE.SOURCE);
  const handleDownloadContent = () => handleDownload(DOWNLOAD_TYPE.CONTENT);

  const documentFields = useMemo(() => {
    if (!data?.data_keys || !data?.item) return null;

    const basicItems = BASIC_KEYS.map((key) => (
      <Item
        key={key}
        label={data.data_keys[key] ?? key}
        value={
          key.includes("last") || key.includes("first")
            ? formatDate(data.item[key] as string, DATE_TIME_FORMAT)
            : String(data.item[key] ?? "--")
        }
      />
    ));

    const extraItems = Object.entries(data.data_keys)
      .filter(
        ([key]) =>
          !BASIC_KEYS.includes(key as (typeof BASIC_KEYS)[number]) &&
          key !== "name" &&
          key !== "doc_uri"
      )
      .map(([key, label]) => {
        const rawValue = data.item[key as keyof typeof data.item];
        return (
          <Item
            key={key}
            label={label}
            value={rawValue && rawValue !== "" ? String(rawValue) : "--/--"}
          />
        );
      });

    const allItems = [...basicItems, ...extraItems];

    const isNarrow = accordionWidth <= ACCORDION_WIDTH;

    return (
      <div
        className={cn("max-h-[350px]",
          isNarrow ? "max-h-[350px] overflow-y-auto pr-1 scrollbar-gutter-stable" : "overflow-y-auto scrollbar-gutter-stable"
        )}
      >
        <div
          className={cn(
            "grid gap-y-3",
            isNarrow ? "grid-cols-1" : "grid-cols-2 gap-x-6"
          )}
        >
          {allItems.map((item, idx) => (
            <div key={idx}>{item}</div>
          ))}
        </div>
      </div>
    );
  }, [data, accordionWidth]);

  return (
    <div className="flex flex-col justify-between flex-1 h-full relative">
      <div
        className="
          absolute inset-0 
          bg-[radial-gradient(circle_at_75%_30%,_#d8d8d8_0%,_#fff_70%)] 
          dark:bg-[radial-gradient(circle_at_75%_30%,_#444_0%,_#000_0%)] 
          pointer-events-none z-0
        "
        aria-hidden="true"
      />
      <div className="relative z-10">
        {isLoadingEvent && (
          <Progress value={70} className="w-full h-1 animate-pulse absolute top-0 " />
        )}
        <div ref={accordionRef}>
          <Accordion type="single" collapsible className="w-full" value={openItem}
            onValueChange={(value) => setOpenItem(value)}>
            <AccordionItem value="work-item">
              <div className="flex justify-between items-center px-4 py-2 bg-white">
                <div className="flex items-center gap-2 text-base font-semibold text-gray-900">
                  <ClipboardList size={15} />
                  Work Item
                </div>

                <AccordionTrigger className="p-2 data-[state=open]:rotate-180 transition-transform duration-300 cursor-pointer">
                  <ChevronDown className="w-5 h-5" />
                </AccordionTrigger>
              </div>
              <AccordionContent className="bg-white px-5 pb-5 overflow-hidden transition-all duration-300 ease-in-out data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                <div
                  className={cn("max-h-[350px]",
                    accordionWidth <= ACCORDION_WIDTH
                    && "max-h-[350px] overflow-y-scroll grid grid-cols-1 gap-y-3 pr-1 scrollbar-gutter-stable"
                  )}
                >
                  {documentFields}
                </div>

                <div className="flex flex-col lg:flex-row gap-2 mt-6">
                  <Button variant="outline"
                    className="flex items-center gap-2"
                    onClick={handleDownloadFile}
                    disabled={isDownload.source || loadingType === DOWNLOAD_TYPE.SOURCE}
                    loading={isDownload.source || loadingType === DOWNLOAD_TYPE.SOURCE}
                  >
                    Download Source PDF
                    <Download size={15} />
                  </Button>
                  <Button variant="outline" className="flex items-center gap-2"
                    onClick={handleDownloadContent}
                    disabled={loadingType === DOWNLOAD_TYPE.CONTENT || isDownload.content }
                    loading={loadingType === DOWNLOAD_TYPE.CONTENT || isDownload.content }
                  >
                    Download Extract
                    <Download size={15} />
                  </Button>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
        {/* Chat input area */}
        <div className="my-2 px-3 flex items-start justify-between">
          <span className="text-sm flex items-center gap-1.5">
            <MessageSquare size={15} /> Chat
            {searchText.trim() && searchResults.total > 0 && (
              <span className="text-xs text-gray-500 ml-2">
                ({searchResults.current} of {searchResults.total} results)
              </span>
            )}
          </span>
          <div className="flex items-center gap-1 max-h-7">
            {isSearchOpen ? (
              <>
                <input
                  type="text"
                  value={searchText}
                  onChange={e => setSearchText(e.target.value)}
                  placeholder="Search messages..."
                  className="text-sm border rounded-md border-gray-300 px-2 py-1 w-50 focus:outline-none focus:ring-2 focus:ring-blue-300"
                />
                <Button
                  size="icon"
                  variant="ghost"
                  className="w-7 h-7"
                  onClick={() => {
                    setIsSearchOpen(false);
                    setSearchText('');
                    setSearchResults({ total: 0, current: 0 });
                  }}
                >
                  ✕
                </Button>
              </>
            ) : (
              <Button
                variant="outline"
                className="rounded-full w-7 h-7"
                onClick={() => setIsSearchOpen(true)}
              >
                <Search size={15} />
              </Button>
            )}
          </div>
        </div>
      </div>
      <ChatInterface
        dataHistory={dataHistory}
        hasNextPage={hasNextPage}
        searchText={searchText}
        setIsLoadingEvent={setIsLoadingEvent}
        userCollaboration={userCollaboration}
        isLoadingEvent={isLoadingEvent}
        setUserCollaboration={setUserCollaboration}
        fetchNextPage={fetchNextPage}
        isFetchingNextPage={isFetchingNextPage}
        isLoadingConfig={isLoadingConfig}
        setEventSourceReady={setEventSourceReady}
        conversationId={conversationId}
        agent={AGENT.WORK_AGENT}
        eventSourceReady={eventSourceReady}
        nameAssistant={nameAssistant}
        onSearchResultsChange={setSearchResults}
        setTypingByConversationId={setTypingByConversationId}
        typingByConversationId={typingByConversationId}
      />

    </div>
  );
}
export default MainContent;