"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash2, MoreHorizontal, Package, Folder, Dot } from "lucide-react";
import DialogConfirm from "@/components/custom/dialog-confirm";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { KbTypeApiItem } from "@/types/knowledge";
import { useDeleteKbId } from "./hooks/use-knowledge-type";
import { TruncatedText } from "@/components/custom/truncated_text";
import { useRouter } from "next/navigation";
import TagSelector from "./tag-selector";
import { formatNumber } from "@/utils/format-text";


const KnowledgeCard: React.FC<KbTypeApiItem> = ({
	data,
	listTags,
	isLoadingList,
	fetchNextPageTag,
	hasNextPageTag,
	isFetchingNextPageTag,
	setSearchTag,
	searchTag,
	debouncedSearchTag,
}) => {
	const [deleteDialogStates, setDeleteDialogStates] = useState<
		Record<string, boolean>
	>({});
	const router = useRouter();
	const [open, setOpen] = useState<boolean>(false);
	const [selected, setSelected] = React.useState<string[]>([]);
	const { deleteKbIdMutate, isPending: isDeletePending } = useDeleteKbId();

	const handleDeleteAgent = async (id: string) => {
		try {
			await deleteKbIdMutate(id).then(() => setOpen(false));
		} catch (error) {
			console.error("Delete failed:", error);
		}
	};

	const setDeleteDialogOpen = (id: string, open: boolean) => {
		setDeleteDialogStates((prev) => ({
			...prev,
			[id]: open,
		}));
	};

	const isDeleteDialogOpen = (id: string) => {
		return deleteDialogStates[id] || false;
	};
	return (
		<div className="min-h-[220px] border rounded-xl p-4 shadow-sm bg-white flex flex-col justify-between">
			<div className="flex flex-col gap-1 cursor-pointer" onClick={() => router.push(`/knowledge/${data.id}/content/documents`)}>
				<div className="flex items-center gap-3">
					<div className="bg-[#ebe6e7] dark:bg-white border dark:border-black p-2.5 rounded-sm">
						<Folder size={20} className="text-primary" />
					</div>
					<div>
						<TruncatedText
							text={data.name}
							className="text-lg font-semibold text-gray-800 dark:text-gray-300 max-w-[200px]"
							tooltipSide="top"
						/>
						<div className="text-sm text-gray-600 dark:text-gray-500 flex items-center">{data.document_count} docs<Dot size={10} /> {formatNumber(Number(data.chunk_count))} words </div>
					</div>
				</div>
				<div
					className="text-sm text-gray-600 dark:text-gray-500 mt-4 break-words"
					style={{
						display: '-webkit-box',
						WebkitLineClamp: 3,
						WebkitBoxOrient: 'vertical',
						overflow: 'hidden',
					}}
				>
					{data.description}
				</div>
			</div>

			<div className="flex justify-between items-center gap-1 mt-4">
				<TagSelector
					id={data.id}
					listTags={listTags || []}
					value={data.tags}
					isLoadingList={isLoadingList}
					setSelected={setSelected}
					selected={selected}
					fetchNextPageTag={fetchNextPageTag}
					hasNextPageTag={hasNextPageTag}
					isFetchingNextPageTag={isFetchingNextPageTag}
					setSearchTag={setSearchTag}
					debouncedSearchTag={debouncedSearchTag}
					searchTag={searchTag}
				/>
				<Popover open={open} onOpenChange={(val) => {
					setOpen(val);
				}}>
					<PopoverTrigger asChild>
						<Button
							variant="outline"
							className="mr-2 rounded-full"
							size="icon"
						>
							<MoreHorizontal className="h-4 w-4" />
						</Button>
					</PopoverTrigger>
					<PopoverContent className="w-80 p-4">
						{/* Export */}
						<div
							className="flex items-center justify-between hover:bg-gray-100 p-3 rounded-md cursor-pointer"
							onClick={() => router.push(`/knowledge/${data.id}/content/settings`)}
						>
							<div className="flex items-center space-x-2">
								<Package className="w-4 h-4 text-gray-700" />
								<div className="text-sm font-semibold text-gray-900 cursor-pointer">
									Setting
								</div>
							</div>
						</div>
						{/* Divider Line */}
						<div className="border-t my-1" />
						<DialogConfirm
							type="delete"
							open={isDeleteDialogOpen(data.id)}
							onOpenChange={(open) => setDeleteDialogOpen(data.id, open)}
							isLoading={isDeletePending}
							title="Are you sure Delete?"
							description="If you need to resume processing later, you will continue from where you left off"
							confirmText="I'm sure"
							cancelText="Cancel"
							onCancel={() => { setDeleteDialogOpen(data.id, isDeletePending); }}
							onConfirm={() => handleDeleteAgent(data.id)}
							triggerElement={
								<div className="flex items-start space-x-2 hover:bg-red-50 dark:hover:bg-red-900/30 p-3 rounded-md cursor-pointer">
									<Trash2 className="w-4 h-4 text-red-600 mt-1" />
									<div>
										<div className="text-sm font-semibold text-red-600">
											Delete
										</div>
										<div className="text-xs text-red-400">
											Permanently remove this knowledge
										</div>
									</div>
								</div>
							}
						/>
					</PopoverContent>
				</Popover>
			</div>

		</div >
	);
};

export default KnowledgeCard;
