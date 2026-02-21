"use client";

import React, { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { CircleHelp, Cog } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { IndexMethod } from "@/types/knowledge";
import { INDEX_METHOD } from "@/constants";

export default function HighQuality({ setRetrieval, id, retrieval_mode, engine }: IndexMethod) {
  const [chooseRetrieval, setChooseRetrieval] = useState<string>("vectorSearch");
  const [topK, setTopK] = useState({
    vector: 3, fullText: 3, hybrid: 3
  });
  const [rerank, setRerank] = useState({
    vector: false, fullText: false, hybrid: false
  });
  const [scoreEnabled, setScoreEnabled] = useState({
    vector: false, hybrid: false
  });
  const [score, setScore] = useState({
    vector: 0.5, hybrid: 0.5
  });
  const [chooseModel, setChooseModel] = useState<string>("weighted");
  const [hybridAlpha, setHybridAlpha] = useState<boolean>(false);
  const [semantic, setSemantic] = React.useState(0.7)
  const [keyword, setKeyword] = React.useState(0.3)
  useEffect(() => {
    if (id && retrieval_mode && engine === INDEX_METHOD.POSTGRESQL) {
      if (retrieval_mode.search_method === "semantic") {
        setChooseRetrieval("vectorSearch");
        setTopK((prev) => ({ ...prev, vector: retrieval_mode.top_k }));
        setRerank((prev) => ({ ...prev, vector: retrieval_mode.rerank_enabled || false }));
        setScoreEnabled((prev) => ({ ...prev, vector: retrieval_mode.relevance_enabled || false }));
        setScore((prev) => ({ ...prev, vector: retrieval_mode.relevance_threshold ?? 0.5 }));
      } else if (retrieval_mode.search_method === "full_text") {
        setChooseRetrieval("fullTextSearch");
        setTopK((prev) => ({ ...prev, fullText: retrieval_mode.top_k }));
        setRerank((prev) => ({ ...prev, fullText: retrieval_mode.rerank_enabled || false }));
      } else if (retrieval_mode.search_method === "hybrid") {
        setChooseRetrieval("hybridSearch");
        setTopK((prev) => ({ ...prev, hybrid: retrieval_mode.top_k }));
        setScoreEnabled((prev) => ({ ...prev, hybrid: retrieval_mode.relevance_enabled || false }));
        setScore((prev) => ({ ...prev, hybrid: retrieval_mode.relevance_threshold ?? 0.5 }));
        setRerank((prev) => ({ ...prev, hybrid: retrieval_mode.rerank_enabled || false }));
        if (!retrieval_mode.rerank_enabled) {
          setChooseModel("weighted");
          setSemantic(Number(retrieval_mode.hybrid_weight));
          setKeyword(1 - Number(retrieval_mode.hybrid_weight));
          setHybridAlpha(retrieval_mode?.hybrid_alpha_search_enabled || false)
        } else {
          setChooseModel("rerank");
        }
      }
    }
  }, [id, retrieval_mode, engine]);
  useEffect(() => {
    if (chooseRetrieval === 'vectorSearch') {
      setRetrieval?.({
        search_method: 'semantic',
        top_k: topK.vector,
        rerank_enabled: rerank.vector,
        relevance_enabled: scoreEnabled.vector,
        relevance_threshold: score.vector
      })
    } else if (chooseRetrieval === 'fullTextSearch') {
      setRetrieval?.({ search_method: 'full_text', top_k: topK.fullText, rerank_enabled: rerank.fullText })
    } else if (chooseRetrieval === 'hybridSearch') {
      if (chooseModel === 'weighted') {
        setRetrieval?.({
          search_method: 'hybrid',
          top_k: topK.hybrid,
          rerank_enabled: false,
          relevance_enabled: scoreEnabled.hybrid,
          relevance_threshold: score.hybrid,
          hybrid_alpha_search_enabled: hybridAlpha,
          hybrid_weight: semantic,
        })
      } else if (chooseModel === 'rerank') {
        setRetrieval?.({
          search_method: 'hybrid',
          top_k: topK.hybrid,
          rerank_enabled: true,
          relevance_enabled: scoreEnabled.hybrid,
          relevance_threshold: score.hybrid
        })
      }
    }
  }, [hybridAlpha, chooseRetrieval, topK, rerank, scoreEnabled, score, chooseModel, semantic, keyword, setRetrieval]);
  return (
    <RadioGroup
      value={chooseRetrieval}
      onValueChange={(value) => setChooseRetrieval(value)}
      className="w-full gap-5"
    >
      <div onClick={() => setChooseRetrieval("vectorSearch")}
        className={`border rounded-xl
          ${chooseRetrieval === "vectorSearch" ? "border-primary" : ""}`}>
        <div className={`flex items-start gap-3 py-3 rounded-t-xl cursor-pointer ${chooseRetrieval === "vectorSearch" ? "bg-[#fbf9fa] dark:bg-[#222]" : ""}`}>
          <div className="p-1.5 flex justify-center items-center bg-[#ebe6e7] dark:bg-[#333] rounded-sm ml-3"><Cog size={16} className="text-primary" /></div>
          <div className="flex flex-col pr-3">
            <span className="font-medium text-sm">Vector Search</span>
            <span className="text-xs text-gray-500">Generate query embeddings and search for the text chunk most similar to its vector representation.</span>
          </div>
        </div>
        {chooseRetrieval === "vectorSearch" && (
          <div className="my-3">
            <div className="flex items-center space-x-2 ml-3 mb-3">
              <Switch id="rerank-model" className="cursor-pointer" checked={rerank.vector}
                onCheckedChange={(value) => setRerank({ vector: value, fullText: rerank.fullText, hybrid: rerank.hybrid })} />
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
                    value={topK.vector}
                    onChange={(e) => {
                      let val = Number(e.target.value)
                      if (val < 1) val = 1
                      if (val > 10) val = 10
                      setTopK({ vector: val, fullText: topK.fullText, hybrid: topK.hybrid })
                    }}
                    className="border rounded px-2 py-1 w-18 mr-2"
                    placeholder="3"
                    title="Top K"
                  />
                  <Slider
                    value={[topK.vector]}
                    onValueChange={(val) => setTopK({ vector: val[0], fullText: topK.fullText, hybrid: topK.hybrid })}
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
                    checked={scoreEnabled.vector}
                    onCheckedChange={(value) => setScoreEnabled({ vector: value, hybrid: scoreEnabled.hybrid })}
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
                    value={score.vector}
                    disabled={!scoreEnabled.vector}
                    onChange={(e) => {
                      let val = Number(e.target.value)
                      if (val < 0) val = 0
                      if (val > 1) val = 1
                      setScore({ vector: val, hybrid: score.hybrid })
                    }}
                    className="border rounded px-2 py-1 w-18 mr-2 disabled:opacity-50"
                    placeholder="0.5"
                    title="score"
                  />
                  <Slider
                    value={[score.vector]}
                    onValueChange={(val) => setScore({ vector: val[0], hybrid: score.hybrid })}
                    max={1}
                    step={0.01}
                    disabled={!scoreEnabled.vector}
                    className={`max-w-full sliderSetting ${!scoreEnabled.vector ? "cursor-not-allowed" : "cursor-pointer"}`}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <div onClick={() => setChooseRetrieval("fullTextSearch")}
      className={`border rounded-xl ${chooseRetrieval === "fullTextSearch" ? "border-primary" : ""}`}>
        <div className={`flex items-start gap-3 py-3 rounded-t-xl cursor-pointer ${chooseRetrieval === "fullTextSearch" ? "bg-[#fbf9fa] dark:bg-[#222]" : ""}`}>
          <div className="p-1.5 flex justify-center items-center bg-[#ebe6e7] dark:bg-[#333] rounded-sm ml-3"><Cog size={16} className="text-primary" /></div>
          <div className="flex flex-col pr-3">
            <span className="font-medium text-sm">Full-Text Search</span>
            <span className="text-xs text-gray-500">Index all terms in the document, allowing users to search any term and retrieve relevant text chunk containing those terms.</span>
          </div>
        </div>
        {chooseRetrieval === "fullTextSearch" && (
          <div className="my-3">
            <div className="flex items-center space-x-2 ml-3 mb-3">
              <Switch id="rerank-model" className="cursor-pointer" checked={rerank.fullText}
                onCheckedChange={(value) => setRerank({ vector: rerank.vector, fullText: value, hybrid: rerank.hybrid })} />
              <Label htmlFor="rerank-mode" className="flex items-center gap-2">Rerank Mode <CircleHelp size={14} /></Label>
            </div>
            <div className="w-full">
              <div className="ml-2 mr-3 ">
                <label className="ml-2 text-xs flex items-center gap-2" htmlFor="top-k">Top K <CircleHelp size={14} /></label>
                <div className="flex items-center mt-2 ml-2">
                  <input
                    id="top-k"
                    type="number"
                    min={1}
                    max={10}
                    value={topK.fullText}
                    onChange={(e) => {
                      let val = Number(e.target.value)
                      if (val < 1) val = 1
                      if (val > 10) val = 10
                      setTopK({ vector: topK.vector, fullText: val, hybrid: topK.hybrid })
                    }}
                    className="border rounded px-2 py-1 w-18 mr-2"
                    placeholder="3"
                    title="Top K"
                  />
                  <Slider
                    value={[topK.fullText]}
                    onValueChange={(val) => setTopK({ vector: topK.vector, fullText: val[0], hybrid: topK.hybrid })}
                    max={10}
                    min={1}
                    step={1}
                    className="max-w-full cursor-pointer sliderSetting"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <div onClick={() => setChooseRetrieval("hybridSearch")}
        className={`border rounded-xl mb-2 ${chooseRetrieval === "hybridSearch" ? "border-primary" : ""}`}>
        <div className={`flex items-start gap-3 py-3 rounded-t-xl cursor-pointer ${chooseRetrieval === "hybridSearch" ? "bg-[#fbf9fa] dark:bg-[#222]" : ""}`}>
          <div className="p-1.5 flex justify-center items-center bg-[#ebe6e7] dark:bg-[#333] rounded-sm ml-3"><Cog size={16} className="text-primary" /></div>
          <div className="pr-3">
            <span className="font-medium text-sm pr-2">Hybrid Search</span>
            <span className="px-1 text-xs text-primary border border-primary rounded">RECOMMEND</span>
            <h3 className="text-xs text-gray-500">Execute full-text search anf vector searches simultaneously, re-rank to select the best match dor the user&apos;s query.
              Users can choose to set weights or configure to a Rerank model.
            </h3>
          </div>
        </div>
        {chooseRetrieval === "hybridSearch" && (
          <div className="my-3">
            <RadioGroup
              value={chooseModel}
              onValueChange={(value) => { setChooseModel(value); setRerank({ vector: rerank.vector, fullText: rerank.fullText, hybrid: value === "weighted" ? false : true }) }}
              className="grid grid-cols-2 gap-3 mb-4 mx-3"
            >
              <label
                htmlFor="weighted"
                className={`p-3 border rounded-md cursor-pointer ${chooseModel === "weighted" ? "border-primary bg-primary/5" : "hover:bg-gray-50 dark:hover:bg-gray-800"
                  }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <RadioGroupItem value="weighted" id="weighted" />
                  <span className="font-medium text-sm">Weighted Score</span>
                </div>
                <p className="text-xs text-gray-500">
                  By adjusting the weights assigned, this rerank strategy determines whether to prioritize semantic or keyword matching.
                </p>
              </label>

              <label
                htmlFor="rerank"
                className={`p-3 border rounded-md cursor-pointer ${chooseModel === "rerank" ? "border-primary bg-primary/5" : "hover:bg-gray-50 dark:hover:bg-gray-800"
                  }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <RadioGroupItem value="rerank" id="rerank" />
                  <span className="font-medium text-sm">Rerank Model</span>
                </div>
                <p className="text-xs text-gray-500">
                  Rerank model will reorder the candidate document list based on semantic match with user query, improving results.
                </p>
              </label>
            </RadioGroup>
            {!rerank.hybrid && (
              <div>
                <div className="flex items-center space-x-2 ml-3 mb-3">
                  <Switch id="rerank-model" className="cursor-pointer" checked={hybridAlpha}
                    onCheckedChange={(value) => setHybridAlpha(value)} />
                  <Label htmlFor="rerank-mode" className="flex items-center gap-2">Hybrid alpha <CircleHelp size={12} /></Label>
                </div>
                <div className="mb-5 mx-3 border px-3 py-4 rounded">
                  <Slider
                    value={[semantic]}
                    onValueChange={(val) => {
                      setSemantic(val[0])
                      setKeyword(1 - val[0])
                    }}
                    step={0.1}
                    disabled={!hybridAlpha}
                    min={0}
                    max={1}
                    className= {`w-full h-2 sliderSetting rounded bg-gradient-to-r from-primary to-chart-2 ${!hybridAlpha ? "cursor-not-allowed" : "cursor-pointer"}`}
                  />
                  <div className="flex justify-between text-xs mt-1">
                    <span className="text-primary">SEMANTIC {semantic.toFixed(1)}</span>
                    <span className="text-chart-2">{keyword.toFixed(1)} KEYWORD</span>
                  </div>
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-0">
              <div className="mx-3">
                <label className="text-xs flex items-center gap-2" htmlFor="top-k">Top K <CircleHelp size={14} /></label>
                <div className="flex items-center mt-2.5">
                  <input
                    id="top-k"
                    type="number"
                    min={1}
                    max={10}
                    value={topK.hybrid}
                    onChange={(e) => {
                      let val = Number(e.target.value)
                      if (val < 1) val = 1
                      if (val > 10) val = 10
                      setTopK({ vector: topK.vector, fullText: topK.fullText, hybrid: val })
                    }}
                    className="border rounded px-2 py-1 w-18 mr-2"
                    placeholder="3"
                    title="Top K"
                  />
                  <Slider
                    value={[topK.hybrid]}
                    onValueChange={(val) => setTopK({ vector: topK.vector, fullText: topK.fullText, hybrid: val[0] })}
                    min={1}
                    max={10}
                    step={1}
                    className="max-w-full cursor-pointer sliderSetting"
                  />
                </div>
              </div>
              <div className="mx-3">
                <div className="flex items-center space-x-2 ml-3">
                  <Switch
                    id="score-threshold"
                    checked={scoreEnabled.hybrid}
                    onCheckedChange={(value) => setScoreEnabled({ vector: scoreEnabled.vector, hybrid: value })}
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
                    value={score.hybrid}
                    disabled={!scoreEnabled.hybrid}
                    onChange={(e) => {
                      let val = Number(e.target.value)
                      if (val < 0) val = 0
                      if (val > 1) val = 1
                      setScore({ vector: score.vector, hybrid: val })
                    }}
                    className="border rounded px-2 py-1 w-18 mr-2 disabled:opacity-50"
                    placeholder="0.5"
                    title="score"
                  />
                  <Slider
                    value={[score.hybrid]}
                    onValueChange={(val) => setScore({ vector: score.vector, hybrid: val[0] })}
                    max={1}
                    step={0.01}
                    disabled={!scoreEnabled.hybrid}
                    className={`max-w-full sliderSetting ${!scoreEnabled.hybrid ? "cursor-not-allowed" : "cursor-pointer"}`}
                  />
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
    </RadioGroup>
  )
}