"use client";
import { Button } from "@/components/ui/button";
import { RadioGroup } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { ContentChunk, NextPrevProps, RetrievalMode } from "@/types/knowledge";
import { getFileIcon } from "@/utils/helper-file";
import { CircleStop, SearchSlash, ArrowLeft } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import HighQuality from "../hight-quality";
import Economical from "../economical";
import { DEFAULT_MAX_CHUNK, DEFAULT_OVERLAP, INDEX_METHOD } from "@/constants";
import { useGetKbDetail } from "../hooks/use-knowledge-type";
import LoadingContent from "@/components/custom/loading-content";
import { Skeleton } from "@/components/ui/skeleton";
import ChunkSetting from "../chunk-setting";
import { cleanedText } from "@/utils/format-text";

export default function DocumentProcessing({ handleNext, handlePrev, isLoading, file, knowledgeName, kbDescription, idKb }: NextPrevProps) {
	const [chooseMethod, setChooseMethod] = useState<string>("postgresql");
	const [retrieval, setRetrieval] = useState<RetrievalMode>();
	const [dataChunk, setDataChunk] = useState<ContentChunk[]>([]);
	const [totalChuck, setTotalChuck] = useState<number>(0);
	const [chunkMode, setChunkMode] = useState<string>('sentence');
	const [maxChunk, setMaxChunk] = useState<string>(`${DEFAULT_MAX_CHUNK}`);
	const [chunkOverlap, setChunkOverlap] = useState<string>(`${DEFAULT_OVERLAP}`)
	const [loadingChunk, setLoadingChunk] = useState<boolean>(false);
	const [isPreviewDisabled, setIsPreviewDisabled] = useState<boolean>(false);
	const { data } = useGetKbDetail(idKb);

	useEffect(() => {
		if (data && idKb) {
			setChooseMethod(data.engine);
		}
	}, [data, idKb])

	const handleSave = () => {
		let dataInput;
		if (idKb) {
			dataInput = {
				chunk_length: maxChunk,
				chunk_overlap: chunkOverlap,
				chunking_mode: chunkMode,
			}
		} else {
			dataInput = {
				kb_name: knowledgeName || '',
				description: kbDescription || '',
				tags: [],
				engine: chooseMethod,
				parser_type: "file",
				chunking_mode: chunkMode,
				chunk_length: maxChunk,
				chunk_overlap: chunkOverlap,
				config: {
					retrieval_mode: retrieval
				}
			}
		}
		const jsonString = JSON.stringify(dataInput)
		handleNext?.(jsonString);
	}

	return (
		<div className="grid grid-cols-2 px-2 gap-6 h-full">
			{/* Left: Settings */}
			<div className="flex flex-col gap-6 overflow-auto pr-3">
				{/* Chunk Settings */}
				<div className="">
					<h2 className="font-semibold text-lg mb-2">Chunk Settings</h2>
					<ChunkSetting
						setMaxChunk={setMaxChunk}
						setChunkOverlap={setChunkOverlap}
						setDataChunk={setDataChunk}
						setTotalChuck={setTotalChuck}
						setChunkMode={setChunkMode}
						file={file || null}
						chunkLength={maxChunk}
						chunkOverlap={chunkOverlap}
						chunkMode={chunkMode}
						isLoading={isLoading}
						setLoadingChunk={setLoadingChunk}
						setIsPreviewDisabled={setIsPreviewDisabled}
					/>
				</div>
				{/* Index Method */}
				<div className="">
					<h2 className="font-semibold text-lg mb-2">Index Method</h2>
					<RadioGroup
						value={chooseMethod}
						onValueChange={(value) => setChooseMethod(value)}
						className="flex items-center justify-between w-full gap-5"
					>
						<div
							onClick={() => setChooseMethod(INDEX_METHOD.POSTGRESQL)}
							className={cn(
								"w-full border rounded-xl flex items-start p-3 bg-white transition min-h-28 ml-0.5 cursor-pointer",
								chooseMethod === INDEX_METHOD.POSTGRESQL
									? "border-primary"
									: "border-gray-300",
								idKb && 'pointer-events-none select-none opacity-60 cursor-default'
							)}
						>
							<div className="p-1.5 flex justify-center items-center rounded-sm bg-[#ebe6e7] dark:bg-[#333]">
								<CircleStop size={16} />
							</div>
							<div className="ml-3">
								<span className="font-medium text-sm pr-2">PGVector</span>
								<span className="p-0.5 text-xs text-primary border border-primary rounded">RECOMMEND</span>
								<h3 className="text-xs text-gray-500">A vector-based indexing method designed for advanced semantic search and improved relevance in large-scale document retrieval.</h3>
							</div>
						</div>
						<div
							onClick={() => setChooseMethod(INDEX_METHOD.CHROMA)}
							className={cn(
								"w-full border rounded-xl flex items-start bg-white p-3 transition min-h-28 cursor-pointer",
								chooseMethod === INDEX_METHOD.CHROMA
									? "border-primary"
									: "border-gray-300",
								idKb && 'pointer-events-none select-none opacity-60 cursor-default'
							)}
						>
							<div className="p-1.5 flex justify-center items-center rounded-sm bg-[#ebe6e7] dark:bg-[#333]">
								<CircleStop size={16} />
							</div>
							<div className="ml-3">
								<span className="font-medium">Chroma</span>
								<h3 className="text-xs text-gray-500">A lightweight keyword-based indexing method that offers fast setup and efficiency, suitable for simpler retrieval needs.</h3>
							</div>
						</div>
					</RadioGroup>
				</div>
				{/* Retrieval Setting */}
				<div>
					<h2 className="font-semibold text-lg">Retrieval Setting</h2>
					<p className="text-sm mb-2"><Link href="" className="text-primary cursor-pointer">Learn more</Link> about retrieval method, you can change this at any time in the Knowledge settings.</p>
					<div className={`flex-1 ${idKb && 'pointer-events-none select-none opacity-60'}`}>
						{chooseMethod === INDEX_METHOD.POSTGRESQL ? (
							<HighQuality
								setRetrieval={setRetrieval}
								id={data?.id}
								retrieval_mode={data?.config.retrieval_mode}
								engine={data?.engine}
							/>
						) : (
							<Economical
								setRetrieval={setRetrieval}
								id={data?.id}
								retrieval_mode={data?.config.retrieval_mode}
								engine={data?.engine}
							/>
						)}
					</div>
				</div>
				<div className="flex justify-between">
					<Button onClick={handlePrev} variant="outline" className="flex items-center gap-2 !px-5"><ArrowLeft size={16} />Previous step</Button>
					<Button
						onClick={handleSave}
						className="!px-5"
						loading={isLoading}
						disabled={isPreviewDisabled}
					>Save</Button>
				</div>
			</div>
			{/* Right: Preview */}
			<div className="flex-1 flex flex-col overflow-auto border rounded-xl py-2">
				<div className="border-b-1 pb-3">
					<div className="font-semibold pl-3 text-primary text-sm">PREVIEW</div>
					<div className="flex items-center gap-4 px-3 justify-between">
						<span className="flex items-center gap-2 min-w-0 flex-1">
							{getFileIcon(file?.type || "")}
							<span className="break-words max-w-full text-sm">
								{file?.name}
							</span>
						</span>
						<div className="flex-shrink-0 flex items-center gap-1 ml-5 text-xs text-gray-500 border rounded-lg px-1.5 py-0.5">
							{loadingChunk ? <Skeleton className="h-2 w-[20px]" /> : <span>{totalChuck}</span>} ESTIMATED CHUNKS
						</div>
					</div>
				</div>
				<div
					className="flex flex-col gap-4 overflow-y-auto py-2"
					style={{ maxHeight: "calc(100vh - 80px)" }}
				>
					{loadingChunk ? (
						<div className="flex flex-col justify-center items-center h-[calc(100vh-200px)]">
							<LoadingContent />
						</div>
					) : dataChunk.length === 0 ? (
						<div className="flex flex-col items-center justify-center text-gray-500 gap-3 h-[calc(100vh-200px)] px-5">
							<SearchSlash size={30} />
							Click the &apos;Preview Chunk&apos; button to the left to load the preview
						</div>
					) : (
						dataChunk.map((chunk, index) => (
							<div key={index} className="px-4">
								<div className="text-xs text-gray-400 mb-2">
									#Chunk{index + 1} · {cleanedText(chunk.content).length} characters
								</div>
								<div className="text-sm text-gray-800">{chunk.content}</div>
							</div>
						))
					)}
				</div>
			</div>
		</div>
	);
}
