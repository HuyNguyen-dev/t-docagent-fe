"use client";

import React from "react";
import {
	DialogContent,
	DialogHeader,
	DialogDescription,
	DialogTitle,
	DialogFooter,
	Dialog,
	DialogOverlay,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X, FileText, ArrowRight, Plus } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import {
	CreateNewDocumentTypeDialogProps
} from "@/types/document-type";
import { MAX_FILE_SIZE_MB } from "@/constants";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNameValidation } from "../documents/hooks/use-document-type";
import { useImportAgent } from "./hooks/use-agent";

// Form validation schema
const createDocumentTypeSchema = z.object({
	name: z
		.string()
		.min(1, "Document name is required")
		.max(100, "Document name cannot exceed 100 characters")
		.trim(),
	file: z
		.custom<File | undefined>(
			(file) => file === undefined || file instanceof File
		)
		.refine((file) => file !== undefined, "A file document is required")
		.refine((file) => {
			if (!file) return true;
			const isJson = file.type === "application/json" || file.name.endsWith(".json");
			return isJson;
		}, "Invalid file type. Only JSON files are allowed.")
		.refine((file) => {
			if (!file) return true;
			return file.size <= MAX_FILE_SIZE_MB * 1024 * 1024;
		}, `File size must not exceed ${MAX_FILE_SIZE_MB}MB.`),
});

// Separate type for form to handle optional file
type FormValues = {
	name: string;
	file?: File;
};

const ImportAgentDialog: React.FC<
	CreateNewDocumentTypeDialogProps
> = ({ onClose, open, onOpenChange, onCloseNewAgent }) => {
	const { importAgentMutate, cancelMutation, isPending } = useImportAgent();
	// React Hook Form setup
	const {
		control,
		handleSubmit,
		watch,
		setValue,
		clearErrors,
		reset,
		setError,
		formState: { errors },
	} = useForm<FormValues>({
		resolver: zodResolver(createDocumentTypeSchema),
		defaultValues: { name: "" },
		mode: "onChange",
	});

	const watchedName = watch("name");
	const watchedFile = watch("file");

	// Name validation
	const {
		error: nameError,
		isDebouncing,
		isPending: isNameValidationPending,
		resetValidation,
	} = useNameValidation(watchedName);

	// Sync name validation error with form
	React.useEffect(() => {
		if (nameError) {
			setError("name", { type: "custom", message: nameError });
		} else if (!isDebouncing && watchedName.trim()) {
			if (errors.name?.type === "custom") {
				clearErrors("name");
			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [nameError, isDebouncing, watchedName, setError, clearErrors]);

	const validateFile = (file: File): string | null => {
		const isJson = file.type === "application/json" || file.name.endsWith(".json");

		if (!isJson) {
			return "Invalid file type. Only JSON files are allowed.";
		}

		if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
			return `File size must not exceed ${MAX_FILE_SIZE_MB}MB.`;
		}

		return null;
	};

	const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];

		if (!file) {
			clearErrors("file");
			return;
		}

		// Validate file immediately
		const fileError = validateFile(file);
		if (fileError) {
			setError("file", { type: "validation", message: fileError });
			// Clear the file input
			const fileInput = event.target;
			if (fileInput) fileInput.value = "";
			return;
		}

		setValue("file", file);
		clearErrors("file");
	};

	const handleRemoveFile = () => {

		// Clear file input and React Hook Form value
		const fileInput = document.querySelector(
			'input[type="file"]'
		) as HTMLInputElement;
		if (fileInput) fileInput.value = "";

		// Reset the file field in React Hook Form
		setValue("file", undefined);
		clearErrors("file");
	};

	const resetForm = () => {
		reset();
		resetValidation();
		cancelMutation();
	};

	const onSubmit = async (data: FormValues) => {
		// Check if file exists
		if (!data.file) {
			setError("file", {
				type: "required",
				message: "A file document is required.",
			});
			return;
		}

		await importAgentMutate({
			file: data.file,
			agent_name: data.name,
		}).then(() => {
			onClose();
			onCloseNewAgent?.(false);
		});
	};
	const handleClose = () => {
		resetForm();
		onClose();
	};

	return (
		<Dialog
			open={open}
			onOpenChange={(isOpen) => {
				onOpenChange(isOpen);
				if (!isOpen) handleClose();
			}}>
			<DialogOverlay className="fixed inset-0 z-50 bg-black/50 pointer-events-none" />
			<DialogContent
				className="sm:max-w-3xl"
				aria-describedby="form-modal-description">
				<DialogHeader className="mb-6 text-center">
					<DialogTitle className="text-center text-2xl font-semibold text-gray-800 dark:text-gray-300">
						Import Agent Type
					</DialogTitle>
					<DialogDescription id="form-modal-description" className="sr-only">
						Complete the form to create a new agent by providing a
						name and uploading a relevant document.
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit(onSubmit)} noValidate>
					{/* Name Field */}
					<div className="mb-6">
						<label
							htmlFor="documentName"
							className="block text-sm font-medium text-gray-700 mb-1">
							Name
						</label>
						<div className="relative">
							<Controller
								name="name"
								control={control}
								render={({ field }) => (
									<Input
										{...field}
										id="documentName"
										type="text"
										placeholder="Enter a unique, descriptive name for this document type. This cannot be changed later."
										aria-invalid={!!errors.name}
										aria-describedby={errors.name ? "name-error" : undefined}
										className="text-foreground"
									/>
								)}
							/>
							{isDebouncing && (
								<div className="absolute inset-y-0 right-0 pr-3 flex items-center">
									<div className="animate-spin h-4 w-4 border-2 border-gray-400 border-t-transparent rounded-full" />
								</div>
							)}
						</div>
						{errors.name && (
							<span id="name-error" className="mt-2 text-sm text-red-600">
								{errors.name.message}
							</span>
						)}
						<p className="mt-1 text-xs text-gray-500">
							Note: This field will be permanent for the agent you
							create.
						</p>
					</div>
					{/* File Field */}
					<div className="mb-6">
						<label className="block text-sm font-medium text-gray-700 mb-1">
							Documents
						</label>
						{!watchedFile ? (
							<div>
								<p className="text-xs text-gray-500 mb-2">
									Upload a document relevant to Agent Type
								</p>
								<label
									className={`mt-1 flex flex-col items-center justify-center px-6 pt-5 pb-6 border-2 ${errors.file ? "border-red-500" : "border-gray-300"
										} border-dashed rounded-md cursor-pointer hover:border-primary group`}>
									<Icon icon={Plus} className="text-gray-400" />
									<span className="text-sm font-medium text-primary group-hover:primary">
										Add Files
									</span>
									<span className="text-xs text-gray-500 mt-1">
										Upload a document relevant to the agent type
									</span>
									<input
										type="file"
										accept=".json,application/json"
										onChange={handleFileChange}
										className="hidden"
									/>

								</label>
								{errors.file && (
									<span className="mt-2 text-sm text-red-600">
										{errors.file.message}
									</span>
								)}
							</div>
						) : (
							<div className="mt-3">
								<ul className="divide-y divide-gray-200 border border-gray-200 rounded-md">
									<li className="px-3 py-3 flex items-center justify-between text-sm gap-2">
										<div className="flex items-center min-w-0 flex-1">
											<FileText className="h-5 w-5 text-gray-500 mr-2 flex-shrink-0 mt-1" />
											<div className="flex-1 min-w-0 w-0">
												<span
													className="text-gray-700 font-medium whitespace-pre-wrap break-all break-words inline-block w-full"
													title={watchedFile.name}>
													{watchedFile.name}
												</span>
											</div>
										</div>
										<Button
											variant="ghost"
											size="icon"
											onClick={handleRemoveFile}
											type="button"
											className="text-gray-500 hover:text-red-600 flex-shrink-0">
											<X className="h-5 w-5" />
										</Button>
									</li>
								</ul>
							</div>
						)}
					</div>
					<DialogFooter className="pt-4">
						<Button type="button" variant="outline" onClick={handleClose}>
							Close
						</Button>
						<Button
							type="submit"
							className="text-white flex items-center"
							loading={isPending}
							disabled={isPending || isNameValidationPending}>
							Next <ArrowRight className="ml-2 h-4 w-4" />
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
};

export default ImportAgentDialog;
