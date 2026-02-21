/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Undo,
  Redo,
  Underline as UnderlineIcon,
  Strikethrough,
  List,
  ListOrdered,
  Download,
  Upload,
  Save,
  MoreHorizontal,
  Code2,
  Bold as BoldIcon,
  Italic as ItalicIcon,
  Link as LinkIcon,
  ImageIcon,
  FolderOpen,
  Trash2,
  Check,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogOverlay,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Image from "next/image";
import {
  CreateAgentRunBookProps,
  CursorPosition,
  DialogStateShowNotification,
  SidebarItemRunBook,
} from "@/types/agent";
import {
  FILE_EXTENSION_MD,
  MAX_FILE_SIZE_RUNBOOK,
  MIME_TYPES,
  SCROLL_OFFSET_RUNBOOK,
  SCROLL_TIMEOUT_RUNBOOK,
  STATUS_CHAT,
  TAB_RUN_BOOK,
} from "@/constants";
import LinkDialog from "./components/dialog-upload-link";
import ImageUploadModal from "./components/dialog-upload-img";
import UploadNotification from "./components/upload-notification";
import "./styles.css";
import { handleMarkdownPaste, htmlToMarkdown, markdownToHtml } from "@/utils/format-mark-down";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  useCreateVersionRB,
  useDefaultVersionRB,
  useDeleteDtByVersion,
  useEditVersionRB,
  useListTemplateRunbook,
  useListVersionRunbook,
  useVersionRunbookDetail,
} from "./hooks/use-run-book";
import { formatDateToReadable, isoInVietnamTZ } from "@/utils/format-date";
import {
  createVersionRBRequest,
  DefaultVersionRequest,
  DeleteVersionRBRequest,
  EditVersionRBRequest,
  ListVersionRBResponse,
} from "@/types/run-book";
import DialogConfirm from "@/components/custom/dialog-confirm";
import {
  extractHeadings,
  generateFilename,
  isContentReallyEmpty,
  isNodeWrapped,
  updateHeadingIdsInDOM,
} from "@/utils/format-run-book";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { BulletList, ListItem, OrderedList } from "@tiptap/extension-list";
import { TableKit } from "@tiptap/extension-table";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Image as TipTapImage } from "@tiptap/extension-image";
import Heading from "@tiptap/extension-heading";
import { Placeholder } from "@tiptap/extensions";
import Bold from "@tiptap/extension-bold";
import Underline from "@tiptap/extension-underline";
import Strike from "@tiptap/extension-strike";
import Italic from "@tiptap/extension-italic";
import Code from "@tiptap/extension-code";
import Link from '@tiptap/extension-link';
import Typography from '@tiptap/extension-typography';
import Highlight from '@tiptap/extension-highlight';

const CreateRunBookModal: React.FC<CreateAgentRunBookProps> = ({
  openModal,
  onOpenChange,
  initialContent = "",
  onSave,
  idAgent,
}) => {
  const { dataListVersion, isFetchingListVersion } = useListVersionRunbook(
    idAgent!
  );
  const { dataListTemplate } = useListTemplateRunbook();
  const { createVersionRB, isPendingCreateVersionRB, isSuccessCreateRB } =
    useCreateVersionRB();
  const { deleteRBByVersion, isPending, isSuccessDeleteVersion } =
    useDeleteDtByVersion();
  const { editVersionRB } = useEditVersionRB();
  const { setDefaultVersion, isPendingSetDefault } = useDefaultVersionRB();
  const [selectedVersionDetail, setSelectedVersionDetail] =
    useState<DefaultVersionRequest>();
  const { dataVersionDetail, isFetchingVersionDetail } =
    useVersionRunbookDetail(
      selectedVersionDetail?.name || "",
      selectedVersionDetail?.version || ""
    );

  const [selectedSection, setSelectedSection] = useState<string>("");
  const [hasChanges, setHasChanges] = useState<boolean>(false);
  const [sidebarItems, setSidebarItems] = useState<SidebarItemRunBook[]>([]);
  const [isContentLoaded, setIsContentLoaded] = useState<boolean>(false);
  const [isDialogOpenLink, setIsDialogOpenLink] = useState<boolean>(false);
  const [isModalOpenUploadImage, setIsModalOpenUploadImage] =
    useState<boolean>(false);
  const [dialogUploadFileState, setDialogUploadFileState] =
    useState<DialogStateShowNotification>(null);
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(
    null
  );
  const [originalContent, setOriginalContent] = useState<string>("");
  const [showUnsavedCloseDialog, setShowUnsavedCloseDialog] =
    useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>(TAB_RUN_BOOK.VERSION);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null
  );
  const [pendingVersionChange, setPendingVersionChange] = useState<{
    versionId: string;
    name: string;
  } | null>(null);
  const [showUnsavedVersionDialog, setShowUnsavedVersionDialog] =
    useState<boolean>(false);
  const [currentLinkUrl, setCurrentLinkUrl] = useState<string>("");
  const [localContent, setLocalContent] = useState<string>("");
  const [previousSelectedVersionId, setPreviousSelectedVersionId] = useState<
    string | null
  >(null);
  // Refs
  const contentRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const resetToOriginalContent = () => {
    if (editor) {
      if (isContentReallyEmpty(originalContent)) {
        editor.commands.clearContent();
        setSidebarItems([]);
      } else {
        editor.commands.setContent(originalContent);
      }
      setHasChanges(false);
    }
  };

  const createAndDownloadFile = (
    content: string,
    filename: string,
    type: string
  ): void => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const scrollToSection = (
    sectionId: string,
    cursorPosition: CursorPosition = "end"
  ): void => {
    if (!contentRef.current || !editor) return;

    const editorContainer = contentRef.current.querySelector(".ProseMirror");
    if (!editorContainer) return;

    // Find target element
    let targetElement = editorContainer.querySelector(
      `[data-heading-id="${sectionId}"]`
    ) as HTMLElement | null;

    if (!targetElement) {
      targetElement = editorContainer.querySelector(
        `#${sectionId}`
      ) as HTMLElement | null;
    }

    // Fallback search by matching sidebar item
    if (!targetElement) {
      const sidebarItem = sidebarItems.find((item) => item.id === sectionId);
      if (sidebarItem) {
        const potentialElements = editorContainer.querySelectorAll(
          `h${sidebarItem.level}`
        );

        for (const element of Array.from(potentialElements)) {
          if (
            (element as HTMLElement).innerText.trim() ===
            sidebarItem.label.trim()
          ) {
            targetElement = element as HTMLElement;
            break;
          }
        }
      }
    }

    if (!targetElement) {
      return;
    }

    // Perform scroll
    const scrollContainer =
      contentRef.current.querySelector(".h-\\[calc\\(100vh-260px\\)\\]") ||
      contentRef.current.querySelector(".overflow-auto");

    if (scrollContainer) {
      const containerRect = scrollContainer.getBoundingClientRect();
      const elementRect = targetElement.getBoundingClientRect();

      const scrollTop =
        scrollContainer.scrollTop +
        (elementRect.top - containerRect.top) -
        SCROLL_OFFSET_RUNBOOK;

      scrollContainer.scrollTo({
        top: Math.max(0, scrollTop),
        behavior: "smooth",
      });

      // Set cursor position after scroll
      setTimeout(() => {
        if (editor.isDestroyed) return;

        const doc = editor.state.doc;
        let targetNodePos: number | null = null;
        let targetNodeSize = 0;

        // Find corresponding Tiptap node
        doc.descendants((node: any, pos: number) => {
          const domNodeAtPos = editor.view.nodeDOM(pos);
          if (domNodeAtPos === targetElement) {
            targetNodePos = pos;
            targetNodeSize = node.nodeSize;
            return false;
          }
        });

        if (targetNodePos !== null) {
          const selectionStart = targetNodePos + 1;
          const selectionEnd =
            targetNodePos +
            targetNodeSize -
            (isNodeWrapped(editor.state.doc.nodeAt(targetNodePos)) ? 1 : 1);

          switch (cursorPosition) {
            case "start":
              editor.commands.setTextSelection(selectionStart);
              break;
            case "end":
              editor.commands.setTextSelection(selectionEnd);
              break;
            case "select":
              editor.commands.setTextSelection({
                from: selectionStart,
                to: selectionEnd,
              });
              break;
          }

          editor.commands.focus();
        }
      }, SCROLL_TIMEOUT_RUNBOOK);

      setSelectedSection(sectionId);
    }
  };

  // File Handling
  const validateImageFile = (file: File): boolean => {
    if (!file.type.startsWith("image/")) {
      setDialogUploadFileState({
        type: STATUS_CHAT.ERROR,
        message: "Please select a valid image file!",
        fileName: file.name,
      });
      return false;
    }

    if (file.size > MAX_FILE_SIZE_RUNBOOK) {
      setDialogUploadFileState({
        type: STATUS_CHAT.ERROR,
        message:
          "Image file is too large! Please select a file smaller than 5MB.",
        fileName: file.name,
      });
      return false;
    }

    return true;
  };

  const handleImageUpload = (
    event: React.ChangeEvent<HTMLInputElement>
  ): void => {
    const file = event.target.files?.[0];
    if (!file || !editor) return;

    if (!validateImageFile(file)) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result;
      if (base64 && editor && typeof base64 === "string") {
        editor.chain().focus().setImage({ src: base64 }).run();
      }
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleCloseDialog = () => {
    setDialogUploadFileState(null);
  };

  const handleImport = async (
    event: React.ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const file = event.target.files?.[0];
    if (!file || !editor) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const importedContent = e.target?.result as string;
        let success = false;

        if (file.type === MIME_TYPES.JSON) {
          const data = JSON.parse(importedContent);
          if (data.json && typeof data.json === MIME_TYPES.OBJECT) {
            editor.commands.setContent(data.json);
            success = true;
          } else if (data.html && typeof data.html === MIME_TYPES.STRING) {
            editor.commands.setContent(data.html);
            success = true;
          }
        } else if (file.type === MIME_TYPES.HTML) {
          editor.commands.setContent(importedContent);
          success = true;
        } else if (file.type === MIME_TYPES.PLAIN) {
          const htmlContent = `<p>${importedContent
            .replace(/\n\s*\n/g, "</p><p>")
            .replace(/\n/g, "<br>")}</p>`;
          editor.commands.setContent(htmlContent);
          success = true;
        } else if (file.name.endsWith(FILE_EXTENSION_MD)) {
          try {
            const result = await markdownToHtml(importedContent);
            const htmlContent =
              typeof result === "string" ? result : await result;
            editor.commands.setContent(htmlContent);
            success = true;
          } catch (markdownError) {
            console.error("Markdown parsing error:", markdownError);
            setDialogUploadFileState({
              type: STATUS_CHAT.ERROR,
              message:
                "Error parsing markdown file. Please check the file format.",
              fileName: file.name,
            });
            return;
          }
        }

        if (success) {
        } else {
          setDialogUploadFileState({
            type: STATUS_CHAT.ERROR,
            message: "Unsupported file format or corrupted file.",
            fileName: file.name,
          });
        }
      } catch (error) {
        console.error("Import error:", error);
        setDialogUploadFileState({
          type: STATUS_CHAT.ERROR,
          message: "Error importing file. Please check the file format.",
          fileName: file.name,
        });
      }
    };

    reader.readAsText(file);
    event.target.value = "";
  };

  // Save Functions
  const saveAsMarkdown = async (): Promise<void> => {
    if (!editor) return;
    const htmlContent = editor.getHTML();
    const markdownContent = await htmlToMarkdown(htmlContent);

    createAndDownloadFile(
      markdownContent,
      generateFilename(MIME_TYPES.MD),
      MIME_TYPES.MARKDOWN
    );
  };

  const handleDownload = async (): Promise<void> => {
    await saveAsMarkdown();
  };

  const handleSave = async (): Promise<void> => {
    if (!editor) return;

    let content = editor.getHTML();
    if (isContentReallyEmpty(content)) {
      content = "";
    }
    setOriginalContent(content);

    if (!idAgent) {
      setLocalContent(content);
    }

    if (onSave) {
      onSave(content);
      if (idAgent) {
        const markdownContent = await htmlToMarkdown(content);
        const dataUpdate = {
          name: selectedVersionDetail?.name as string,
          data: {
            version: selectedVersionDetail?.version,
            content: markdownContent,
          } as EditVersionRBRequest,
        };
        editVersionRB(dataUpdate);
      }
    } else {
      await saveAsMarkdown();
    }

    setHasChanges(false);
  };

  // Editor Configuration
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Strike,
      Code,
      Highlight,
      Typography,
      TipTapImage.configure({
        inline: true,
        allowBase64: true,
        HTMLAttributes: {
          class: "max-w-full h-auto rounded-lg shadow-sm",
        },
      }),
      Link.configure({
        openOnClick: false,
      }),
      Heading.configure({
        levels: [1, 2, 3, 4, 5, 6],
      }),
      Bold,
      Italic,
      BulletList.configure({
        HTMLAttributes: {
          class: "bullet-list",
        },
      }),
      OrderedList.configure({
        HTMLAttributes: {
          class: "ordered-list",
        },
      }),
      ListItem,
      Placeholder.configure({
        // placeholder,
      }),
              TableKit.configure({
          table: { resizable: true },
        }),
      ],
    content: initialContent,
    immediatelyRender: false,
    onUpdate: ({ editor: currentEditor }) => {
      setHasChanges(true);
      const headings = extractHeadings(currentEditor);
      setSidebarItems(headings);
      updateHeadingIdsInDOM(currentEditor);
    },
    onCreate: ({ editor: currentEditor }) => {
      if (isContentReallyEmpty(initialContent)) {
        currentEditor.commands.clearContent();
      }

      const headings = extractHeadings(currentEditor);
      setSidebarItems(headings);
      updateHeadingIdsInDOM(currentEditor);
      setIsContentLoaded(true);
    },
  });

  const handleSelectVersion = async (versionId: string, name: string) => {
    if (selectedVersionId === versionId) {
      return;
    }
    if (hasChanges && selectedVersionId) {
      setPendingVersionChange({ versionId, name });
      setShowUnsavedVersionDialog(true);
      return;
    }

    setIsContentLoaded(false);
    setSelectedVersionId(versionId);
    setSelectedVersionDetail({ version: versionId, name });
  };

  useEffect(() => {
    if (
      openModal &&
      dataListVersion &&
      dataListVersion.length > 0 &&
      activeTab === TAB_RUN_BOOK.VERSION &&
      !selectedVersionId
    ) {
      const defaultVersion = dataListVersion.find(
        (version) => version.agent_default === true
      );
      if (defaultVersion && !selectedVersionId) {
        handleSelectVersion(defaultVersion.version, defaultVersion.name);
      }
    }
  }, [
    dataListVersion,
    selectedVersionId,
    handleSelectVersion,
    openModal,
    activeTab,
  ]);

  useEffect(() => {
    if (!openModal) {
      // Reset all state when modal closes
      setSelectedVersionId(null);
      setSelectedVersionDetail(undefined);
      setPreviousSelectedVersionId(null);
      setHasChanges(false);
      setActiveTab(TAB_RUN_BOOK.VERSION);
      setSelectedTemplateId(null);
      setPendingVersionChange(null);
      setShowUnsavedVersionDialog(false);
      setIsContentLoaded(false);
      setCurrentLinkUrl("");

      // Clear editor content
      if (editor && !editor.isDestroyed) {
        editor.commands.clearContent();
      }

      // Reset content states
      if (!idAgent) {
        setOriginalContent("");
        setLocalContent("");
      }

      // Reset sidebar items
      setSidebarItems([]);
    }
  }, [openModal, editor, idAgent]);

  useEffect(() => {
    const loadContent = async () => {
      if (editor && dataVersionDetail && selectedVersionDetail) {
        try {
          const content = dataVersionDetail?.prompt?.trim() || "";
          const htmlContent = await markdownToHtml(content);
          if (!editor.isDestroyed) {
            setOriginalContent(htmlContent);

            if (content === "") {
              editor.commands.clearContent();
            } else {
              editor.commands.setContent(htmlContent);
            }
            setHasChanges(false);
            setIsContentLoaded(true);
          }
        } catch (error) {
          console.error("Error loading content:", error);
          setIsContentLoaded(true); // Still set loaded to prevent infinite loading
        }
      }
    };

    loadContent();
  }, [editor, dataVersionDetail, selectedVersionDetail]);

  useEffect(() => {
    if (
      activeTab === TAB_RUN_BOOK.TEMPLATE &&
      selectedTemplateId &&
      dataListTemplate &&
      editor
    ) {
      const selectedTemplate = dataListTemplate.find(
        (template) => template.id === selectedTemplateId
      );
      const templateContent = selectedTemplate?.prompt?.trim() || "";
      if (templateContent === "") {
        editor.commands.clearContent();
      } else {
        editor.commands.setContent(templateContent);
      }
      setHasChanges(false);
    }
  }, [activeTab, selectedTemplateId, dataListTemplate, editor]);

  useEffect(() => {
    if (
      activeTab === TAB_RUN_BOOK.VERSION &&
      editor &&
      idAgent &&
      isContentLoaded
    ) {
      if (selectedVersionDetail && originalContent !== undefined) {
        if (originalContent === "") {
          editor.commands.clearContent();
        } else {
          editor.commands.setContent(originalContent);
        }
        setHasChanges(false);
      }
    }
  }, [
    activeTab,
    selectedVersionDetail,
    originalContent,
    initialContent,
    idAgent,
    editor,
    isContentLoaded,
  ]);

  useEffect(() => {
    if (activeTab === TAB_RUN_BOOK.VERSION && editor && !idAgent) {
      const contentToUse = localContent || originalContent || initialContent;

      if (contentToUse === "") {
        editor.commands.clearContent();
      } else {
        editor.commands.setContent(contentToUse);
      }
      setHasChanges(false);
    }
  }, [
    activeTab,
    localContent,
    originalContent,
    initialContent,
    idAgent,
    editor,
  ]);

  useEffect(() => {
    if (
      activeTab === TAB_RUN_BOOK.TEMPLATE &&
      dataListTemplate &&
      dataListTemplate.length > 0 &&
      !selectedTemplateId
    ) {
      setSelectedTemplateId(dataListTemplate[0].id);
    }
  }, [activeTab, dataListTemplate, selectedTemplateId]);

  useEffect(() => {
    if (activeTab === TAB_RUN_BOOK.TEMPLATE && selectedVersionId) {
      setPreviousSelectedVersionId(selectedVersionId);
    }
  }, [activeTab, selectedVersionId]);

  useEffect(() => {
    if (editor && initialContent !== undefined && !isContentLoaded) {
      setOriginalContent(initialContent);
      if (isContentReallyEmpty(initialContent)) {
        editor.commands.clearContent();
      } else {
        editor.commands.setContent(initialContent);
      }
      setIsContentLoaded(true);
    }
  }, [editor, initialContent, isContentLoaded]);

  useEffect(() => {
    if (
      isSuccessCreateRB &&
      !isFetchingListVersion &&
      dataListVersion?.length &&
      activeTab === TAB_RUN_BOOK.TEMPLATE
    ) {
      const firstVersion = dataListVersion[0];
      setSelectedVersionId(firstVersion.version);
      setSelectedVersionDetail({
        version: firstVersion.version,
        name: firstVersion.name,
      });
      setActiveTab(TAB_RUN_BOOK.VERSION);
    }
  }, [isSuccessCreateRB, dataListVersion, isFetchingListVersion]);

  useEffect(() => {
    if (
      isSuccessDeleteVersion &&
      !isFetchingListVersion &&
      dataListVersion?.length
    ) {
      const isStillSelected = dataListVersion.some(
        (item) => item.version === selectedVersionId
      );

      if (!isStillSelected) {
        const firstVersion = dataListVersion[0];
        setSelectedVersionId(firstVersion.version);
        setSelectedVersionDetail({
          version: firstVersion.version,
          name: firstVersion.name,
        });
      }
    }
  }, [
    isSuccessDeleteVersion,
    dataListVersion,
    isFetchingListVersion,
    selectedVersionId,
  ]);
  useEffect(() => {
    if (openModal && !isContentLoaded && !idAgent) {
      setHasChanges(false);

      if (editor) {
        setOriginalContent(initialContent);
        if (isContentReallyEmpty(initialContent)) {
          editor.commands.clearContent();
        } else {
          editor.commands.setContent(initialContent);
        }
        setIsContentLoaded(true);
      }
    }
  }, [openModal, idAgent, editor, initialContent, isContentLoaded]);

  useEffect(() => {
    if (!editor) return;

    const handleClick = (event: MouseEvent) => {
      if (event.ctrlKey || event.metaKey) {
        const target = event.target as HTMLElement;

        const linkElement = target.closest("a");
        if (linkElement) {
          const href = linkElement.getAttribute("href");
          if (href) {
            event.preventDefault();
            window.open(href, "_blank");
          }
        }
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey) {
        const style = document.createElement("style");
        style.id = "ctrl-link-cursor";
        style.textContent = `
        .ProseMirror a {
          cursor: pointer !important;
        }
      `;
        if (!document.getElementById("ctrl-link-cursor")) {
          document.head.appendChild(style);
        }
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (!event.ctrlKey && !event.metaKey) {
        const style = document.getElementById("ctrl-link-cursor");
        if (style) {
          style.remove();
        }
      }
    };

    const editorElement = editor.view.dom;

    editorElement.addEventListener("click", handleClick);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("keyup", handleKeyUp);

    return () => {
      editorElement.removeEventListener("click", handleClick);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("keyup", handleKeyUp);
      const style = document.getElementById("ctrl-link-cursor");
      if (style) {
        style.remove();
      }
    };
  }, [editor]);

  if (!editor) {
    return <div>Loading editor...</div>;
  }

  const handleAddLink = (url: any) => {
    editor.chain().focus().setLink({ href: url }).run();
  };

  const handleAddImage = (url: any) => {
    if (url && editor) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  };

  const handleCreateNewVersion = () => {
    const data = {
      name: idAgent,
      prompt: "",
      created_at: isoInVietnamTZ,
    };
    createVersionRB(data as createVersionRBRequest);
  };

  const handleSetDefaultVersionRB = (
    e: React.MouseEvent<HTMLElement>,
    data: ListVersionRBResponse
  ) => {
    e.stopPropagation();
    handleSelectVersion(data.version, data.name);
    setDefaultVersion({
      id: idAgent as string,
      data: {
        name: data.name,
        version: data.version,
      } as DefaultVersionRequest,
    });
  };

  const handleDeleteVersionRB = (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
    data: ListVersionRBResponse
  ) => {
    e.stopPropagation();
    deleteRBByVersion({
      name: data.name,
      version: data.version,
    } as DeleteVersionRBRequest);
  };

  const handleModalClose = (open: boolean) => {
    if (!open && hasChanges) {
      setShowUnsavedCloseDialog(true);
    } else {
      onOpenChange(open);
    }
  };

  const handleUnsavedCloseSave = async () => {
    await handleSave();
    setShowUnsavedCloseDialog(false);
    onOpenChange(false);
  };

  const handleUnsavedCloseDiscard = () => {
    resetToOriginalContent();
    setShowUnsavedCloseDialog(false);
    onOpenChange(false);
  };

  const handleSelectTemplate = (templateId: string) => {
    setSelectedTemplateId(templateId);
  };

  const handleUseTemplate = (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
    value: string
  ) => {
    if (idAgent) {
      e.stopPropagation();
      const data = {
        name: idAgent,
        prompt: value,
        created_at: isoInVietnamTZ,
      };
      createVersionRB(data as createVersionRBRequest);
    } else {
      e.stopPropagation();
      setActiveTab(TAB_RUN_BOOK.VERSION);
      const templateContent = value?.trim() || "";
      setOriginalContent(templateContent);
      setLocalContent(templateContent);
      setHasChanges(false);
      setTimeout(() => {
        if (templateContent === "") {
          editor.commands.clearContent();
        } else {
          editor.commands.setContent(templateContent);
        }
      }, 0);
    }
  };

  const handleUnsavedVersionSave = async () => {
    if (editor && selectedVersionDetail) {
      let content = editor.getHTML();
      if (isContentReallyEmpty(content)) {
        content = "";
      }

      const markdownContent = await htmlToMarkdown(content);
      const dataUpdate = {
        name: selectedVersionDetail.name,
        data: {
          version: selectedVersionDetail.version,
          content: markdownContent,
        } as EditVersionRBRequest,
      };
      editVersionRB(dataUpdate);
      setOriginalContent(content);
      setHasChanges(false);
    }

    if (pendingVersionChange) {
      setSelectedVersionId(pendingVersionChange.versionId);
      setSelectedVersionDetail({
        version: pendingVersionChange.versionId,
        name: pendingVersionChange.name,
      });
    }

    setShowUnsavedVersionDialog(false);
    setPendingVersionChange(null);
  };

  const handleUnsavedVersionDiscard = () => {
    resetToOriginalContent();
    if (pendingVersionChange) {
      setSelectedVersionId(pendingVersionChange.versionId);
      setSelectedVersionDetail({
        version: pendingVersionChange.versionId,
        name: pendingVersionChange.name,
      });
    }

    setShowUnsavedVersionDialog(false);
    setPendingVersionChange(null);
  };

  const handleTabTriggerClick = (tabValue: string, event: React.MouseEvent) => {
    if (
      activeTab === TAB_RUN_BOOK.VERSION &&
      tabValue === TAB_RUN_BOOK.TEMPLATE &&
      hasChanges
    ) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    if (
      activeTab === TAB_RUN_BOOK.TEMPLATE &&
      tabValue === TAB_RUN_BOOK.VERSION &&
      previousSelectedVersionId &&
      dataListVersion
    ) {
      const versionExists = dataListVersion.find(
        (v) => v.version === previousSelectedVersionId
      );
      if (versionExists) {
        setSelectedVersionId(previousSelectedVersionId);
        setSelectedVersionDetail({
          version: previousSelectedVersionId,
          name: versionExists.name,
        });
      }
    }

    setActiveTab(tabValue);
  };

  return (
    <Dialog open={openModal} onOpenChange={handleModalClose}>
      <DialogOverlay
        className={"fixed inset-0 z-50 bg-black/50 pointer-events-none"}
      />
      <DialogContent
        onInteractOutside={(e) => e.preventDefault()}
        className="sm:max-w-[85vw] px-0 py-8 sm:max-h-[90vh] overflow-y-hidden gap-0 flex flex-col">
        <DialogTitle className=" flex justify-between pl-2">
          <div className="flex ml-4">
            <Image
              src="/images/logo.png"
              alt="Agent logo"
              height={40}
              width={40}
              priority
            />
            <h2 className="pl-3">Runbook Editor</h2>
          </div>
        </DialogTitle>
        <div className="flex  w-full overflow-y-auto scrollbar-gutter-stable">
          {/* Main Content */}

          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Toolbar */}
            <div className="border-b bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 mb-2 mt-4 px-3 flex items-center justify-between">
              <div className=" flex items-center gap-1">
                {/* Undo/Redo Group */}
                <button
                  onClick={() => editor.chain().focus().undo().run()}
                  disabled={!editor.can().undo()}
                  className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-800 hover:cursor-pointer rounded disabled:opacity-50 transition-colors"
                  title="Undo">
                  <Undo className="w-4 h-4 text-gray-700" />
                </button>
                <button
                  onClick={() => editor.chain().focus().redo().run()}
                  disabled={!editor.can().redo()}
                  className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-800 hover:cursor-pointer rounded disabled:opacity-50 transition-colors"
                  title="Redo">
                  <Redo className="w-4 h-4 text-gray-700" />
                </button>

                <div className="w-px h-4 bg-gray-300 dark:bg-gray-800 mx-2" />

                {/* Heading Buttons */}
                {[1, 2, 3, 4, 5, 6].map((level) => (
                  <button
                    key={level}
                    onClick={() =>
                      editor
                        .chain()
                        .focus()
                        .toggleHeading({
                          level: level as 1 | 2 | 3 | 4 | 5 | 6,
                        })
                        .run()
                    }
                    className={`px-2 py-1 text-sm hover:bg-gray-200 dark:hover:bg-gray-800 rounded transition-colors ${
                      editor.isActive("heading", { level })
                        ? "bg-gray-300 dark:bg-gray-800"
                        : ""
                    }`}
                    title={`Heading ${level}`}>
                    H{level}
                  </button>
                ))}

                <button
                  onClick={() => editor.chain().focus().setParagraph().run()}
                  className={`px-2 py-1 hover:cursor-pointer text-sm hover:bg-gray-200 dark:hover:bg-gray-800 rounded transition-colors ${
                    editor.isActive("paragraph")
                      ? "bg-gray-300 dark:bg-gray-800"
                      : ""
                  }`}
                  title="Normal Text">
                  T
                </button>

                <div className="w-px h-4 bg-gray-300 dark:bg-gray-800 mx-2" />

                {/* Text Formatting Group */}
                <button
                  onClick={() => editor.chain().focus().toggleBold().run()}
                  className={`p-1.5 hover:bg-gray-200 dark:hover:bg-gray-800 hover:cursor-pointer rounded transition-colors ${
                    editor.isActive("bold")
                      ? "bg-gray-300 dark:bg-gray-800"
                      : ""
                  }`}
                  title="Bold">
                  <BoldIcon className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                </button>
                <button
                  onClick={() => editor.chain().focus().toggleItalic().run()}
                  className={`p-1.5 hover:bg-gray-200 dark:hover:bg-gray-800 hover:cursor-pointer rounded transition-colors ${
                    editor.isActive("italic")
                      ? "bg-gray-300 dark:bg-gray-800"
                      : ""
                  }`}
                  title="Italic">
                  <ItalicIcon className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                </button>
                <button
                  onClick={() => editor.chain().focus().toggleUnderline().run()}
                  className={`p-1.5 hover:bg-gray-200 dark:hover:bg-gray-800 hover:cursor-pointer rounded transition-colors ${
                    editor.isActive("underline")
                      ? "bg-gray-300 dark:bg-gray-800"
                      : ""
                  }`}
                  title="Underline">
                  <UnderlineIcon className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                </button>
                <button
                  onClick={() => editor.chain().focus().toggleStrike().run()}
                  className={`p-1.5 hover:bg-gray-200 dark:hover:bg-gray-800 hover:cursor-pointer rounded transition-colors ${
                    editor.isActive("strike")
                      ? "bg-gray-300 dark:bg-gray-800"
                      : ""
                  }`}
                  title="Strikethrough">
                  <Strikethrough className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                </button>

                <div className="w-px h-4 bg-gray-300 dark:bg-gray-800 mx-2" />

                {/* Code and Link Group */}
                <button
                  onClick={() => editor.chain().focus().toggleCode().run()}
                  className={`p-1.5 hover:bg-gray-200 dark:hover:bg-gray-800 hover:cursor-pointer rounded transition-colors ${
                    editor.isActive("code")
                      ? "bg-gray-300 dark:bg-gray-800"
                      : ""
                  }`}
                  title="Code">
                  <Code2 className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                </button>
                <button
                  onClick={() => {
                    const { href } = editor.getAttributes("link");
                    setCurrentLinkUrl(href || "");
                    setIsDialogOpenLink(true);
                  }}
                  className={`p-1.5 hover:bg-gray-200 dark:hover:bg-gray-800 hover:cursor-pointer rounded transition-colors ${
                    editor.isActive("link")
                      ? "bg-gray-300 dark:bg-gray-800"
                      : ""
                  }`}
                  title="Link">
                  <LinkIcon className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                </button>
                <LinkDialog
                  isOpen={isDialogOpenLink}
                  onOpenChange={setIsDialogOpenLink}
                  onClose={() => {
                    setIsDialogOpenLink(false);
                    setCurrentLinkUrl("");
                  }}
                  onConfirm={handleAddLink}
                  initialUrl={currentLinkUrl}
                />
                {/* Image buttons */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 hover:bg-gray-100 hover:cursor-pointer rounded transition-colors text-gray-600 dark:text-gray-500 flex items-center gap-1"
                  title="Upload image from device">
                  <Upload size={18} />
                </button>

                <button
                  // onClick={addImageFromUrl}
                  onClick={() => setIsModalOpenUploadImage(true)}
                  className="p-2 hover:bg-gray-100 hover:cursor-pointer rounded transition-colors text-gray-600 dark:text-gray-500 flex items-center gap-1"
                  title="Insert image via URL">
                  <ImageIcon size={18} />
                </button>
                <ImageUploadModal
                  isOpen={isModalOpenUploadImage}
                  onClose={() => setIsModalOpenUploadImage(false)}
                  onOpenChange={setIsModalOpenUploadImage}
                  onConfirm={handleAddImage}
                />

                <div className="w-px h-4 bg-gray-300 dark:bg-gray-800 mx-2" />

                {/* List Group */}
                <button
                  onClick={() =>
                    editor.chain().focus().toggleBulletList().run()
                  }
                  className={`p-1.5 hover:bg-gray-200 dark:hover:bg-gray-800 hover:cursor-pointer rounded transition-colors ${
                    editor.isActive("bulletList")
                      ? "bg-gray-300 dark:bg-gray-800"
                      : ""
                  }`}
                  title="Bullet List">
                  <List className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                </button>
                <button
                  onClick={() =>
                    editor.chain().focus().toggleOrderedList().run()
                  }
                  className={`p-1.5 hover:bg-gray-200 dark:hover:bg-gray-800 hover:cursor-pointer rounded transition-colors ${
                    editor.isActive("orderedList")
                      ? "bg-gray-300 dark:bg-gray-800"
                      : ""
                  }`}
                  title="Numbered List">
                  <ListOrdered className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                </button>
              </div>

              {/* Right Side Actions */}
              <div className="flex items-center gap-2">
                {/* Download */}
                <button
                  onClick={handleDownload}
                  className={`p-2 rounded transition-colors ${
                    editor?.isEmpty ?? true
                      ? "opacity-50 cursor-not-allowed text-gray-400"
                      : "hover:bg-gray-100 hover:cursor-pointer text-gray-600 dark:text-gray-500"
                  }`}
                  title={
                    editor?.isEmpty ?? true
                      ? "No content to download"
                      : "Download file"
                  }>
                  <Download size={18} />
                </button>

                {/* Import */}
                <button
                  onClick={() => importInputRef.current?.click()}
                  className="p-2 hover:bg-gray-100 hover:cursor-pointer rounded transition-colors text-gray-600 dark:text-gray-500"
                  title="Import file">
                  <FolderOpen size={18} />
                </button>
                {dialogUploadFileState && (
                  <UploadNotification
                    dialog={dialogUploadFileState}
                    onClose={handleCloseDialog}
                  />
                )}
                <div className="flex items-center gap-3">
                  {/* Changes status */}
                  <div className="flex items-center gap-2 text-sm">
                    {hasChanges ? (
                      <>
                        <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                        <span className="text-orange-600">Unsaved changes</span>
                      </>
                    ) : (
                      <>
                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                        <span className="text-green-600">Changes saved</span>
                      </>
                    )}
                  </div>
                  {/* Save button */}
                  <Button
                    onClick={handleSave}
                    disabled={!hasChanges}
                    className={`px-4 py-2 hover:cursor-pointer rounded font-medium transition-colors flex items-center gap-2 ${
                      hasChanges
                        ? "bg-blue-600 text-white hover:bg-blue-700"
                        : "bg-gray-200 text-gray-500 cursor-not-allowed"
                    }`}
                    title="Save file">
                    <Save size={16} />
                    Save
                  </Button>
                </div>
              </div>
            </div>

            {/* Content Area */}
            <div className="flex bg-gray-50 dark:bg-gray-900">
              {/* Left Sidebar for Outline */}
              <div className="w-1/4 h-full overflow-hidden max-w-[340px] border-r border-gray-200 dark:border-gray-700 p-4">
                <h3 className="text-lg font-semibold mb-2">Outline</h3>
                <div className="h-[calc(76vh-80px)] py-2 overflow-auto">
                  <nav className="space-y-1">
                    {editor?.isEmpty || sidebarItems.length === 0 ? (
                      <div className="text-sm text-gray-500 dark:text-gray-400 italic">
                        Add headings to create an outline
                      </div>
                    ) : (
                      sidebarItems.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => scrollToSection(item.id, "end")}
                          className={`cursor-pointer py-2 px-3 rounded-md text-sm transition-colors ${
                            selectedSection === item.id
                              ? "bg-blue-50 dark:bg-blue-900/20"
                              : "hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                          }  ${item.level === 1 ? "font-bold" : ""}`}
                          style={{
                            marginLeft: `${(item.level - 1) * 16}px`,
                            borderLeft:
                              item.level > 1 ? "2px solid #e5e7eb" : "none",
                            paddingLeft: item.level > 1 ? "12px" : "12px",
                          }}>
                          <div className="flex items-center gap-2">
                            <span className="truncate">{item.label}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </nav>
                </div>
              </div>

              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <input
                ref={importInputRef}
                type="file"
                accept=".html,.txt,.md,.json,text/html,text/plain,application/json"
                onChange={handleImport}
                className="hidden"
              />

              {/* Main Editor */}
              <div
                ref={contentRef}
                className="flex-1 bg-white dark:bg-gray-800">
                <div className="w-full overflow-hidden">
                  <div className="pl-8 pt-6 h-full overflow-hidden">
                    <div className="h-[calc(100vh-260px)] overflow-auto">
                      {/* Added prose and max-w for better readability, can be adjusted */}
                      <EditorContent
                        editor={editor}
                        className={`prose max-w-[700px] ${
                          activeTab === TAB_RUN_BOOK.TEMPLATE
                            ? "pointer-events-none opacity-50"
                            : ""
                        }`}
                        onPaste={(event) => {
                          if (editor) {
                            handleMarkdownPaste(event.nativeEvent as ClipboardEvent, editor);
                          }
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Sidebar - Versions */}
              <div className="w-1/4 bg-gray-50 dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700">
                <div className="px-4 flex items-center justify-between">
                  <Tabs
                    value={activeTab}
                    className="w-full"
                    onValueChange={() => {}} // Disable default behavior
                  >
                    <TabsList className="p-0">
                      <TabsTrigger
                        className="cursor-pointer"
                        value={TAB_RUN_BOOK.VERSION}
                        onClick={(e) =>
                          handleTabTriggerClick(TAB_RUN_BOOK.VERSION, e)
                        }>
                        Versions
                      </TabsTrigger>

                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div
                              className={`inline-flex cursor-pointer p-0 h-full ${
                                hasChanges && activeTab === TAB_RUN_BOOK.VERSION
                                  ? "cursor-not-allowed"
                                  : ""
                              }`}>
                              <TabsTrigger
                                className="cursor-pointer"
                                value={TAB_RUN_BOOK.TEMPLATE}
                                onClick={(e) =>
                                  handleTabTriggerClick(
                                    TAB_RUN_BOOK.TEMPLATE,
                                    e
                                  )
                                }
                                disabled={
                                  hasChanges &&
                                  activeTab === TAB_RUN_BOOK.VERSION
                                }>
                                Templates
                              </TabsTrigger>
                            </div>
                          </TooltipTrigger>
                          {hasChanges && activeTab === TAB_RUN_BOOK.VERSION && (
                            <TooltipContent>
                              <p>
                                Please save your changes before switching to
                                Templates
                              </p>
                            </TooltipContent>
                          )}
                        </Tooltip>
                      </TooltipProvider>
                    </TabsList>
                    <TabsContent value={TAB_RUN_BOOK.VERSION}>
                      {idAgent && (
                        <div className="h-full overflow-hidden">
                          <div className="text-xs border-gray-300 border-b font-medium text-gray-500 pb-2">
                            <Button
                              onClick={handleCreateNewVersion}
                              loading={isPendingCreateVersionRB}
                              size="sm">
                              Add New Version
                            </Button>
                          </div>
                          <div className="h-[calc(70vh-60px)] overflow-auto">
                            {dataListVersion &&
                              dataListVersion.map((i) => (
                                <div
                                  key={i.version}
                                  onClick={() => {
                                    if (isFetchingVersionDetail) return;
                                    handleSelectVersion(i.version, i.name);
                                  }}
                                  className={`flex items-center justify-between py-2 rounded px-2 transition-colors cursor-pointer ${
                                    isFetchingVersionDetail
                                      ? "cursor-not-allowed opacity-50"
                                      : selectedVersionId === i.version
                                      ? "bg-blue-50 dark:bg-blue-900/30 border-l-4 border-primary"
                                      : "hover:bg-gray-100 dark:hover:bg-gray-700"
                                  }`}>
                                  <div>
                                    <div
                                      className={`text-sm font-medium ${
                                        selectedVersionId === i.version
                                          ? "text-primary"
                                          : "text-gray-800 dark:text-gray-300"
                                      }`}>
                                      {i.created_at
                                        ? formatDateToReadable(i.created_at)
                                        : ""}
                                    </div>
                                    <i
                                      className={`text-xs ${
                                        selectedVersionId === i.version
                                          ? "text-primary"
                                          : "text-gray-500 dark:text-gray-400"
                                      }`}>
                                      Version {i.version}
                                    </i>
                                  </div>
                                  {i.agent_default ? (
                                    <div className="">
                                      <Check className="w-6 h-6 text-green-600 mr-4" />
                                    </div>
                                  ) : (
                                    <Popover>
                                      <PopoverTrigger asChild>
                                        <Button
                                          variant="outline"
                                          className="mr-2 rounded-full"
                                          size="icon"
                                          onClick={(e) => e.stopPropagation()}>
                                          <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                      </PopoverTrigger>
                                      <PopoverContent
                                        align="end"
                                        className="p-2">
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          loading={isPendingSetDefault}
                                          className="flex items-center w-full shadow-none hover:bg-gray-100 m-0 p-1 border-none rounded-md cursor-pointer"
                                          onClick={(e) =>
                                            handleSetDefaultVersionRB(e, i)
                                          }>
                                          <Check className="w-4 h-4 text-green-600" />
                                          <div className="text-sm">Default</div>
                                        </Button>
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          loading={isPending}
                                          onClick={(e) =>
                                            handleDeleteVersionRB(e, i)
                                          }
                                          className="flex items-center w-full shadow-none hover:bg-red-50 p-1 border-none rounded-md cursor-pointer">
                                          <Trash2 className="w-4 h-4 text-red-600" />
                                          <div className="text-sm font-semibold text-red-600">
                                            Delete
                                          </div>
                                        </Button>
                                      </PopoverContent>
                                    </Popover>
                                  )}
                                </div>
                              ))}
                          </div>
                        </div>
                      )}
                    </TabsContent>
                    <TabsContent value="template">
                      <div className="h-full overflow-hidden">
                        <div className="h-[calc(68vh-50px)] overflow-auto">
                          {dataListTemplate &&
                            dataListTemplate.map((i) => (
                              <div
                                key={i.id}
                                onClick={() => handleSelectTemplate(i.id)}
                                className={`flex items-center justify-between py-2 rounded px-2 transition-colors cursor-pointer ${
                                  selectedTemplateId === i.id
                                    ? "bg-blue-50 dark:bg-blue-900/30 border-l-4 border-primary"
                                    : "hover:bg-gray-100 dark:hover:bg-gray-700"
                                }`}>
                                <div>
                                  <div
                                    className={`text-sm font-medium ${
                                      selectedTemplateId === i.id
                                        ? "text-primary"
                                        : "text-gray-800 dark:text-gray-300"
                                    }`}>
                                    {i.name}
                                  </div>
                                  <i
                                    className={`text-xs ${
                                      selectedTemplateId === i.id
                                        ? "text-primary"
                                        : "text-gray-500 dark:text-gray-400"
                                    }`}>
                                    {i.created_at
                                      ? formatDateToReadable(i.created_at)
                                      : ""}
                                  </i>
                                </div>
                                <Button
                                  className="mr-2 rounded-full"
                                  size="sm"
                                  onClick={(e) =>
                                    handleUseTemplate(e, i.prompt)
                                  }>
                                  Use Template
                                </Button>
                              </div>
                            ))}
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>
              </div>
            </div>
          </div>
        </div>
        <DialogConfirm
          open={showUnsavedCloseDialog}
          onOpenChange={setShowUnsavedCloseDialog}
          title="Unsaved Changes"
          description="You have unsaved changes. Do you want to save them before closing?"
          confirmText="Save & Close"
          cancelText="Don't Save"
          onCancel={handleUnsavedCloseDiscard}
          onConfirm={handleUnsavedCloseSave}
        />
        <DialogConfirm
          open={showUnsavedVersionDialog}
          onOpenChange={setShowUnsavedVersionDialog}
          title="Unsaved Changes"
          description="You have unsaved changes in the current version. Do you want to save them before switching?"
          confirmText="Save & Switch"
          cancelText="Don't Save"
          onCancel={handleUnsavedVersionDiscard}
          onConfirm={handleUnsavedVersionSave}
        />
      </DialogContent>
    </Dialog>
  );
};

export default CreateRunBookModal;
