"use client"

import * as React from "react"
import { ChevronDown, Loader2, LoaderCircle, Pencil, Plus, Tag, Tags, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from "@/components/ui/command"
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { KbSettingRequest, KnowledgeListTags } from "@/types/knowledge"
import { useCreateTagKnowledge, useDeleteTagId, useUpdateTagId } from "./hooks/use-knowledge-type"
import { useEffect, useState } from "react"
import { useUpdateKbSetting } from "./[id]/content/hooks/use-kb-document"

const MultiSelectCombobox: React.FC<KnowledgeListTags> = ({
	id,
	listTags,
	value,
	selected,
	setSelected,
	fetchNextPageTag,
	hasNextPageTag,
	isFetchingNextPageTag,
	setSearchTag,
	searchTag,
	debouncedSearchTag,
}) => {
	const [open, setOpen] = useState(false);
	const [openDialog, setOpenDialog] = useState(false)
	const [tags, setTags] = useState<{ id: string; name: string, usage_count: number }[]>([]);
	const [deletingId, setDeletingId] = useState<string>("");
	const [newTag, setNewTag] = useState<string>("")
	const [editingId, setEditingId] = useState<string>("");
	const [editingValue, setEditingValue] = useState<string>("");
	const { createTagMutate } = useCreateTagKnowledge();
	const { deleteTagMutate, isLoadingDelete } = useDeleteTagId();
	const { saveSettingByIdMutate } = useUpdateKbSetting()
	const { updateTagMutate, isLoadingUpdate } = useUpdateTagId();
	const isDebouncing = searchTag !== debouncedSearchTag;

	useEffect(() => {
		if (listTags) {
			setTags(listTags);
		}
	}, [listTags]);
	const handleAddTag = async () => {
		const newValue = newTag.trim();

		if (!newValue || newValue.length > 15) return;
		try {
			await createTagMutate(newTag).then(() => {
				setNewTag("");
			})
		} catch (error) {
			console.error(error)
		} finally {
			if (tags.length === 1) {
				setOpenDialog(false);
			}
		}
	}
	const toggleTag = (tagName: string) => {
		if (!setSelected) return;
		setSelected?.((prev) => {
			if (prev.includes(tagName)) {
				return prev.filter((t) => t !== tagName);
			}
			return [...prev, tagName];
		});
	};
	useEffect(() => {
		if (value && value.length > 0) {
			setSelected?.(value);
		}
		/* eslint-disable react-hooks/exhaustive-deps */
	}, [value]);
	const handleAddValue = async () => {
		const isSame =
			Array.isArray(value) &&
			Array.isArray(selected) &&
			value.length === selected.length &&
			value.every((v) => selected.includes(v));

		if (isSame) return
		const response: KbSettingRequest = {
			tags: selected || [],
		};

		try {
			if (id) {
				await saveSettingByIdMutate({ id, request: response });
			}
		} catch (error) {
			console.error("error", error);
		}
	};
	const visibleTags = (selected ?? []).slice(0, 1);
	const hiddenCount = (selected?.length ?? 0) - visibleTags.length;
	const handleDeleteTag = async (id: string) => {
		setDeletingId(id)
		try {
			await deleteTagMutate({ id })
		} catch (err) { console.error(err) } finally {
			setDeletingId("");
		}
	}
	const handleSave = async (tag: { id: string; name: string }) => {
		const newValue = editingValue.trim();

		if (!newValue || newValue === tag.name || newValue.length > 15) {
			setEditingId('');
			return;
		}
		try {
			const res = {
				name: editingValue,
				is_active: false
			}
			await updateTagMutate({ id: tag.id, res })
			setEditingId('');
		} catch (err) {
			console.error(err);
		}
	};
	const isChecked = (tagName: string) => {
		return selected?.includes(tagName) ?? false;
	};
	return (
		<div className="min-w-[120px]">
			<Popover open={open} onOpenChange={(isOpen) => {
				setOpen(isOpen);
				if (!isOpen) {
					handleAddValue();
				}
			}}>
				<PopoverTrigger asChild>
					{!!id ? (
						<div className="text-sm text-gray-600 cursor-pointer hover:!text-[#333] p-1 rounded dark:text-gray-500 flex items-center gap-1 font-medium w-full">
							<Tag size={15} />
							<div className="w-full">
								{(value && value.length === 0) ? "All Tag" : value?.join(', ')}
							</div>
						</div>
					) : (
						<div
							role="combobox"
							aria-controls="tags-popover"
							aria-expanded={open}
							className="min-w-[100px] h-9 justify-between border-1 flex items-center py-1 rounded-sm px-1 bg-white cursor-pointer"
						>
							{(selected && selected.length > 0) ? (
								<div className="flex items-center gap-1 flex-wrap">
									{visibleTags?.map((tag) => (
										<span key={tag}>
											{tag}
										</span>
									))}
									{hiddenCount > 0 && (
										<span className="text-xs">
											+{hiddenCount}
										</span>
									)}
								</div>
							) : (
								<div className="flex items-center gap-1 text-sm">
									<Tag className="h-4 w-4 opacity-100 text-gray-400" />All Tags
								</div>
							)}
							<ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
						</div>
					)}
				</PopoverTrigger>
				<PopoverContent className="w-[200px] p-0">
					<Command shouldFilter={false}>
						<CommandInput
							placeholder="Search tags..."
							value={searchTag}
							onValueChange={setSearchTag}
						/>
						{isDebouncing ? (
							<div className="py-5 flex items-center justify-center">
								<div className="animate-spin h-4 w-4 border-2 border-gray-400 border-t-transparent rounded-full"></div>
							</div>
						) : (
							<CommandList
								onScroll={(e) => {
									const target = e.currentTarget;
									const { scrollTop, scrollHeight, clientHeight } = target;

									if (scrollHeight - scrollTop - clientHeight < 50) {
										if (hasNextPageTag && !isFetchingNextPageTag) {
											fetchNextPageTag?.()
										}
									}
								}}
							>
								<CommandEmpty>No tags found.</CommandEmpty>
								<CommandGroup>
									{listTags.length > 0 ? (
										listTags.map((tag) => (
											<CommandItem key={tag.id}>
												<Checkbox
													checked={isChecked(tag.name)}
													onCheckedChange={() => toggleTag(tag.name)}
												/>
												<div>{tag.name}</div>
											</CommandItem>
										))
									) : (
										<div className="text-sm flex justify-center">No tags found.</div>
									)}
								</CommandGroup>
								{isFetchingNextPageTag && (
									<div className="flex justify-center items-center py-2 text-sm text-gray-500">
										Loading more...
									</div>
								)}
							</CommandList>
						)}
						<div className="h-px bg-border mt-1" />
						<CommandItem
							onSelect={() => {
								setOpen(false)
								setOpenDialog(true)
							}}
							className="text-gray-700 dark:text-gray-300 cursor-pointer mx-1 my-2"
						>
							<Tags className="mr-1 h-4 w-4" /> Manage Tags
						</CommandItem>
					</Command>
				</PopoverContent>
			</Popover>

			<Dialog open={openDialog} onOpenChange={setOpenDialog}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>
							{tags.length === 0 ? "Add New Tag" : "Manage Tags"}
						</DialogTitle>
					</DialogHeader>

					{tags.length === 0 ? (
						// UI 1: Add New Tag
						<div className="flex gap-2">
							<input
								type="text"
								placeholder="Tag name"
								value={newTag}
								maxLength={15}
								autoFocus
								onChange={(e) => setNewTag(e.target.value)}
								className="flex-1 border rounded-md px-2 py-1"
							/>
							<Button onClick={handleAddTag} className="rounded-full">
								<Plus className="h-4 w-4" />
							</Button>
						</div>
					) : (
						// UI 2: Manage Tags
						<div className="flex flex-wrap gap-2">
							<input
								type="text"
								placeholder="Add new tag"
								value={newTag}
								maxLength={15}
								autoFocus
								onChange={(e) => setNewTag(e.target.value)}
								onBlur={() => {
									if (newTag.trim()) {
										handleAddTag();
									}
								}}
								onKeyDown={(e) => {
									if (e.key === "Enter" && newTag.trim()) {
										e.preventDefault();
										handleAddTag();
									}
									if (e.key === "Escape") setNewTag('');
								}}
								className="border rounded-md px-2 py-1 text-sm bg-transparent placeholder-gray-400"
							/>
							{tags.map((tag) => (
								<div
									key={tag.id}
									className="flex items-center gap-2 border rounded-md px-2 py-1 dark:bg-[#222] text-[#4c4c4e] dark:text-white "
								>
									{editingId === tag.id ? (
										<>
											<input
												type="text"
												value={editingValue}
												maxLength={15}
												autoFocus
												onChange={(e) => setEditingValue(e.target.value)}
												onBlur={() => handleSave(tag)}
												onKeyDown={(e) => {
													if (e.key === "Enter") handleSave(tag);
													if (e.key === "Escape") setEditingId('');
												}}
												className="rounded px-1 py-0.5 flex-1"
											/>
											{isLoadingUpdate && editingId === tag.id && (
												<Loader2 size={16} className="animate-spin text-gray-500" />
											)}
										</>
									) : (
										<span className="pr-2">{tag.name || ""}</span>
									)}
									{editingId !== tag.id && (
										<>
											<span>{tag.usage_count}</span>
											<button className="cursor-pointer hover:text-gray-400"
												onClick={() => {
													setEditingId(tag.id);
													setEditingValue(tag.name);
												}}>
												<Pencil className="w-3 h-3" />
											</button>
											<button
												onClick={() => handleDeleteTag(tag.id)}
												className="text-red-400 hover:text-red-600 cursor-pointer"
											>
												{(isLoadingDelete && deletingId === tag.id) ? <LoaderCircle className="w-3 h-3" /> : <Trash2 className="w-3 h-3" />}
											</button>
										</>
									)}
								</div>
							))}
						</div>
					)}
				</DialogContent>
			</Dialog>
		</div >
	)
}
export default MultiSelectCombobox