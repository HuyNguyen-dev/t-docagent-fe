"use client";
import Economical from "@/app/knowledge/economical";
import HighQuality from "@/app/knowledge/hight-quality";
import { useGetKbDetail } from "@/app/knowledge/hooks/use-knowledge-type";
import LoadingContent from "@/components/custom/loading-content";
import { Button } from "@/components/ui/button";
import { INDEX_METHOD, MAX_LENGTH_FILE, MAX_SOURCE_TEXT } from "@/constants";
import { ArrowUpRight, Grip, Radius, X } from "lucide-react";
import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useQueryExpandingContext, useUpdateKbSetting } from "../hooks/use-kb-document";
import { KbSettingRequest, RetrievalMode } from "@/types/knowledge";
import Link from "next/link";
import { cleanedText } from "@/utils/format-text";

export default function RetrievalTesting() {
  const [chooseMethod, setChooseMethod] = useState<string>(INDEX_METHOD.CHROMA);
  const [openChunk, setOpenChunk] = useState<boolean>(false);
  const [openTesting, setOpenTesting] = useState<boolean>(false);
  const [sourceText, setSourceText] = useState<string>("");
  const [retrieval, setRetrieval] = useState<RetrievalMode>();
  const [contentFull, setContentFull] = useState({
    ct: "", nameFile: "", index: 0
  })
  const { saveSettingByIdMutate, isSaveSettingById } = useUpdateKbSetting()
  const { id } = useParams();
  const { data, isLoading } = useGetKbDetail(String(id));
  const { queryExpandingMutate, isQueryExpanding, contentExpanding } = useQueryExpandingContext()
  useEffect(() => {
    if (data) {
      setChooseMethod(data.engine);
    }
  }, [data]);
  const handleTest = async () => {
    setOpenTesting(true);
    try {
      await queryExpandingMutate({
        kb_id: String(id),
        query: sourceText,
        content: retrieval || undefined
      })
    } catch (error) {
      console.error(error)
    }
  }
  const handleSave = async () => {
    const response: KbSettingRequest = {
      config: {
        retrieval_mode: retrieval!
      },
      is_active: true
    }
    try {
      if (id) {
        await saveSettingByIdMutate({ id: String(id), request: response })
      }
    } catch (error) {
      console.error('error', error);
    }
  }
  const nameFile = (s: string) => {
    const match = s.match(/\/dev\/(.+)$/);
    return match ? match[1] : null;
  }
  const truncateFileName = (s: string, maxLength: number) => {
    if (s.length <= maxLength) return s;
    const start = s.slice(0, Math.floor(maxLength / 2) - 3);
    const end = s.slice(-Math.floor(maxLength / 2));
    return `${start} ... ${end}`;
  };
  return (
    <>
      {isLoading ? (
        <div className="col-span-full flex justify-center items-center h-[calc(100vh-125px)]">
          <LoadingContent />
        </div>
      ) : (
        <div className="grid grid-cols-2 px-2 gap-6 max-h-[calc(100vh-121px)] h-full">
          {/* Left: Retrieval */}
          <div className="flex flex-col gap-6 overflow-auto h-full pr-3">
            {/* Retrieval Test */}
            <div className="border-b-1 pb-5">
              <h2 className="font-semibold text-lg">Retrieval Test</h2>
              <span className="text-sm text-muted-foreground">Test the hitting effect of the Knowledge based on the given query text</span>
              <div className="border rounded-xl border-primary mt-2">
                <div className="gap-3 py-3 rounded-t-xl bg-[#fbf9fa] dark:bg-[#222]">
                  <span className="font-medium text-sm px-2">SOURCE TEXT</span>
                </div>
                <textarea
                  value={sourceText}
                  onChange={(e) => setSourceText(e.target.value)}
                  placeholder="Add content here..."
                  maxLength={MAX_SOURCE_TEXT}
                  className="w-full min-h-[150px] p-3 pt-2 border-0 focus:ring-0 outline-none resize-none"
                />
                <div className="flex justify-between items-center p-2">
                  <div>{sourceText.length}/{MAX_SOURCE_TEXT}</div>
                  <Button className="min-w-20" loading={isQueryExpanding} disabled={isQueryExpanding || sourceText.length === 0} onClick={handleTest}>Test</Button>
                </div>
              </div>
            </div>
            {/* Retrieval Setting */}
            <div>
              <h2 className="font-semibold text-lg mb-2">Retrieval Setting</h2>
              <div className="flex-1">
                {chooseMethod === INDEX_METHOD.POSTGRESQL ? (
                  <HighQuality
                    id={data?.id}
                    setRetrieval={setRetrieval}
                    retrieval_mode={data?.config.retrieval_mode}
                    engine={data?.engine}
                  />
                ) : (
                  <Economical
                    id={data?.id}
                    setRetrieval={setRetrieval}
                    retrieval_mode={data?.config.retrieval_mode}
                    engine={data?.engine}
                  />
                )}
              </div>
            </div>
            <div className="flex justify-start gap-3 mt-auto mb-2">
              <Button className="!px-5" onClick={handleSave} disabled={isSaveSettingById} loading={isSaveSettingById}>Save</Button>
              <Button variant="outline" className="!px-5" onClick={() => window.history.back()}>Cancel</Button>
            </div>
          </div>
          {/* Right: Preview */}
          <div className="flex-1 h-full border rounded-xl py-2 flex flex-col">
            {openTesting ? (
              <>
                <div className="border-b-1 pb-3 flex-shrink-0">
                  <div className="font-semibold pl-3 text-sm">EXTRACTED TEXT FRAGMENTS</div>
                </div>

                {isQueryExpanding ? (
                  <div className="flex-1 flex items-center justify-center">
                    <LoadingContent />
                  </div>
                ) : (contentExpanding && contentExpanding.content.length > 0) ? (
                  <div className="flex-1 max-h-[82vh] overflow-y-auto">
                    {contentExpanding.content.map((content, index) => (
                      <div className="p-2" key={content.index + index}>
                        <div className="border rounded-xl">
                          <label
                            htmlFor={`chunk-checkbox`}
                            className="text-muted-foreground font-medium cursor-pointer p-2 flex items-center gap-1"
                          >
                            <Grip size={16} /> Chunk-{content.index + 1} • {cleanedText(content.content).length} characters
                          </label>
                          <p className="text-sm mt-1 p-2 pt-0">
                            {content.content.slice(0, 200)}...
                          </p>
                          <div className="border-t-1"></div>
                          <div className="px-2 py-1 flex items-center justify-between gap-2">
                            {Object.entries(content.citation).map(([key, url]) => {
                              const fullName = nameFile(key);
                              const shortName = truncateFileName(String(fullName), MAX_LENGTH_FILE);
                              return (
                                <Link
                                  key={key}
                                  href={url}
                                  target="_blank"
                                  className="hover:text-primary cursor-pointer"
                                  rel="noopener noreferrer"
                                >
                                  {shortName}
                                </Link>
                              );
                            })}
                            <Button
                              className="flex items-center gap-2"
                              onClick={() => {
                                const [[key]] = Object.entries(content.citation);
                                setOpenChunk(true);
                                setContentFull({
                                  ct: content.content,
                                  nameFile: String(nameFile(key)),
                                  index: content.index
                                });
                              }}
                            >
                              OPEN <ArrowUpRight size={20} />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center flex-col gap-2">
                    <Radius className="text-muted-foreground" size={30} />
                    <div className="text-sm text-muted-foreground">No results found.</div>
                  </div>
                )}
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center flex-col gap-2">
                <Radius className="text-muted-foreground" size={30} />
                <div className="text-sm text-muted-foreground">Retrieval Testing results will show here</div>
              </div>
            )}
          </div>
        </div>
      )}
      {openChunk && (
        <div
          className={`fixed top-[80px] right-[10px] bottom-[20px] max-w-[550px] rounded-xl bg-white dark:bg-black shadow-xl border border-gray-300 z-50 transform transition-transform duration-300 ${openChunk ? "translate-x-0" : "translate-x-full"
            }`}
        >
          {/* Header */}
          <div className="flex justify-between items-center px-4 pt-4 border-gray-700">
            <h2 className="text-lg font-semibold">Detail Chunk</h2>
            <button
              onClick={() => setOpenChunk(false)}
              className="cursor-pointer hover:text-gray-500"
            >
              <X size={16} />
            </button>
          </div>
          <div className="flex items-center gap-2 px-4">
            <label className="shrink-0 text-sm text-muted-foreground font-medium cursor-pointer flex items-center gap-1">
              <Grip size={16} />Chunk-{contentFull.index + 1}
            </label>
            <span>• </span>
            <span className="text-xs text-muted-foreground">{contentFull.nameFile}</span>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 pr-2.5 space-y-4 h-[calc(100%-133px)]">
            {cleanedText(contentFull.ct)}
          </div>
        </div>
      )}
    </>

  );
}
