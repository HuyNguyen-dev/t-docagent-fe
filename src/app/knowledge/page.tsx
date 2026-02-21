"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { ArrowRight, BookText, Plus, Search } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import TagSelector from "./tag-selector";
import KnowledgeCard from "./card";
import { useGetKbTags, useListKnowledge } from "./hooks/use-knowledge-type";
import { META_DATA } from "@/constants";
import Link from "next/link";
import LoadingContent from "@/components/custom/loading-content";
import InfiniteScroll from "react-infinite-scroll-component";
import { KnowledgeBaseItem } from "@/types/knowledge";

const DocumentsPage: React.FC = () => {
	const [selected, setSelected] = React.useState<string[]>([]);
	const {
		data,
		isFetching,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
		searchParams,
		setSearchParams,
		debouncedSearchParams,
	} = useListKnowledge("", META_DATA.DEFAULT_LIMIT_SIZE, selected);

	const {
		dataListTag,
		fetchNextPageTag,
		hasNextPageTag,
		isFetchingNextPageTag,
		isLoadingTag,
		setSearchTag,
		searchTag,
		debouncedSearchTag
	} = useGetKbTags(META_DATA.DEFAULT_PAGE_SIZE, false);
	const isDebouncing = searchParams !== debouncedSearchParams;
	const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setSearchParams(e.target.value);
	};
	const loadMore = () => {
		if (hasNextPage && !isFetchingNextPage) {
			fetchNextPage().catch((error) => {
				console.error("Error fetching next page:", error);
			});
		}
	};
	return (
		<div className="p-10 flex items-center flex-col">
			<div className="flex items-center flex-col gap-4">
				<div>
					<div className="flex items-center justify-center mb-2">
						<BookText size={40} strokeWidth={2} color="#1a5c78" />
						<h1 className="text-4xl ml-2 font-bold text-gray-800 dark:text-gray-300">
							Knowledge
						</h1>
					</div>
					<p className="text-gray-600 dark:text-gray-500 text-center">
						Create and manage knowledge bases to give your AI Agents access to data.
					</p>
				</div>
				<div className="flex gap-2">
					<div className="relative ">
						<div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
							<Icon icon={Search} className="h-5 w-5 text-gray-400" />
						</div>
						<Input
							type="text"
							name="search"
							id="search"
							value={searchParams}
							onChange={handleSearchChange}
							className="w-[400px] pl-10 pr-3 py-3 rounded-md"
							placeholder="Search"
						/>
						{isDebouncing && (
							<div className="absolute inset-y-0 right-0 pr-3 flex items-center">
								<div className="animate-spin h-4 w-4 border-2 border-gray-400 border-t-transparent rounded-full"></div>
							</div>
						)}
					</div>
					<TagSelector
						listTags={dataListTag || []}
						isLoadingList={isLoadingTag}
						setSelected={setSelected}
						selected={selected}
						fetchNextPageTag={fetchNextPageTag}
						hasNextPageTag={hasNextPageTag}
						isFetchingNextPageTag={isFetchingNextPageTag}
						setSearchTag={setSearchTag}
						debouncedSearchTag={debouncedSearchTag}
						searchTag={searchTag}
					/>
				</div>
			</div>
			<div className="w-full max-w-7xl mt-10">
				<InfiniteScroll
					dataLength={data.length}
					next={loadMore}
					hasMore={!!hasNextPage}
					loader={
						isFetchingNextPage ? (
							<div className="col-span-full flex justify-center py-4">
								<LoadingContent />
							</div>
						) : null
					}
					scrollThreshold={0.8}
					scrollableTarget="main-scroll-container"
					endMessage={null}
				>
					{isFetching ? (
						<div className="h-[60vh]">
							<LoadingContent />
						</div>
					) : (
						<div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 sm:grid-cols-1 md:grid-cols-1">
							<div
							className="min-h-[220px] border rounded-xl py-4 shadow-sm bg-white flex flex-col justify-between"
							>
								<div className="flex flex-col gap-1 px-4">
									<Link href="/knowledge/create-knowledge" className="flex items-center gap-3 cursor-pointer hover:text-primary">
										<div className=" bg-gray-100 border border-dashed border-black dark:border-gray-700 p-2.5 rounded-sm">
											<Plus size={20} className="text-gray-600 dark:text-gray-500" />
										</div>
										<span className="text-lg font-semibold">
											Create knowledge
										</span>
									</Link>
									<div className="text-sm text-gray-600 dark:text-gray-500 mt-5">
										Import your own text data or write data in real-time via Webhook for LLM context enhancement
									</div>
								</div>
								<div>
									<div className="border-b pb-2"></div>
									<div className="flex items-center gap-2 justify-between text-sm px-4 pt-2 text-gray-600 dark:text-gray-500 font-normal">
										Connect to an External Knowledge Base
										<ArrowRight size={15} />
									</div>
								</div>
							</div>

							{data.map((a: KnowledgeBaseItem, index) => (
								<div key={index}>
									<KnowledgeCard key={index} data={a}
										listTags={dataListTag || []}
										isLoadingList={isLoadingTag}
										fetchNextPageTag={fetchNextPageTag}
										hasNextPageTag={hasNextPageTag}
										isFetchingNextPageTag={isFetchingNextPageTag}
										setSearchTag={setSearchTag}
										debouncedSearchTag={debouncedSearchTag}
										searchTag={searchTag} />
								</div>
							))}
						</div>
					)}
				</InfiniteScroll>
			</div>
		</div>
	);
};

export default DocumentsPage;
