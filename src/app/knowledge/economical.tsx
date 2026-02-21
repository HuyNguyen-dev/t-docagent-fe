"use client";

import React, { useEffect, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { CircleHelp, Cog } from "lucide-react";
import { IndexMethod } from "@/types/knowledge";
import { INDEX_METHOD } from "@/constants";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function Economical({ setRetrieval, id, retrieval_mode, engine }: IndexMethod) {
  const [topK, setTopK] = useState<number>(3);
  const [scoreEnabled, setScoreEnabled] = useState<boolean>(false);
  const [rerank, setRerank] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0.5);
  useEffect(() => {
    if (id && retrieval_mode && engine === INDEX_METHOD.CHROMA) {
      setTopK(retrieval_mode.top_k)
      setRerank(retrieval_mode?.rerank_enabled || false);
      setScore(retrieval_mode.relevance_threshold ?? 0.5);
      setScoreEnabled(retrieval_mode.relevance_enabled || false);
    }
  }, [id, retrieval_mode, engine])
  useEffect(() => {
    setRetrieval?.({
      search_method: 'semantic',
      top_k: topK,
      rerank_enabled: rerank,
      relevance_enabled: scoreEnabled,
      relevance_threshold: score
    })
    /* eslint-disable react-hooks/exhaustive-deps */
  }, [topK, score, scoreEnabled, rerank])
  return (
    <div className="border-primary border rounded-xl mb-2 pb-2 w-full">
      <div className="flex items-start gap-3 py-3 bg-[#fbf9fa] dark:bg-[#222] rounded-t-xl">
        <div className="p-1.5 flex justify-center items-center bg-[#ebe6e7] dark:bg-[#333] rounded-sm ml-3"><Cog size={16} className="text-primary" /></div>
        <div className="flex flex-col pr-3">
          <span className="font-medium text-sm">Vector Search</span>
          <span className="text-xs text-gray-500">Generate query embeddings and search for the text chunk most similar to its vector representation.</span>
        </div>
      </div>
      <div className="my-3">
        <div className="flex items-center space-x-2 ml-3 mb-3">
          <Switch id="rerank-model" className="cursor-pointer" checked={rerank}
            onCheckedChange={(value) => setRerank(value)} />
          <Label htmlFor="rerank-mode" className="flex items-center gap-2">Rerank Mode <CircleHelp size={12} /></Label>
        </div>
        <div className="grid grid-cols-2 gap-0">
          <div className="ml-2 mr-3 ">
            <label className="ml-2 text-xs flex items-center gap-2" htmlFor="top-k">Top K <CircleHelp size={14} /></label>
            <div className="flex items-center mt-2.5 ml-2">
              <input
                id="top-k"
                type="number"
                min={1}
                max={10}
                value={topK}
                onChange={(e) => {
                  let val = Number(e.target.value)
                  if (val < 1) val = 1
                  if (val > 10) val = 10
                  setTopK(val)
                }}
                className="border rounded px-2 py-1 w-18 mr-2"
                placeholder="3"
                title="Top K"
              />
              <Slider
                value={[topK]}
                onValueChange={(val) => setTopK(val[0])}
                max={10}
                min={1}
                step={1}
                className="max-w-full cursor-pointer sliderSetting"
              />
            </div>
          </div>
          <div className="ml-2 mr-3 ">
            <div className="flex items-center space-x-2 ml-3">
              <Switch
                id="score-threshold"
                checked={scoreEnabled}
                onCheckedChange={(value) => setScoreEnabled(value)}
                className="cursor-pointer"
              />
              <Label htmlFor="score-threshold" className="flex items-center gap-2">Score Threshold<CircleHelp size={14} /></Label>
            </div>
            <div className="flex items-center mt-2 ml-2">
              <input
                id="top-score"
                type="number"
                step={0.01}
                min={0}
                max={1}
                value={score}
                disabled={!scoreEnabled}
                onChange={(e) => {
                  let val = Number(e.target.value)
                  if (val < 0) val = 0
                  if (val > 1) val = 1
                  setScore(val)
                }}
                className="border rounded px-2 py-1 w-18 mr-2 disabled:opacity-50"
                placeholder="0.5"
                title="score"
              />
              <Slider
                value={[score]}
                onValueChange={(val) => setScore(val[0])}
                max={1}
                step={0.01}
                disabled={!scoreEnabled}
                className={`max-w-full sliderSetting ${!scoreEnabled ? "cursor-not-allowed" : "cursor-pointer"}`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}