"use client";

import React, { useState } from "react";
import CreateDocumentTypeDialog from "./create-document/create-document-type";
import CreateNewDocumentTypeDialog from "./create-document/create-new-document-type";
import dynamic from "next/dynamic";
import { Input } from "@/components/ui/input";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import DocumentCard from "./card";
import { Search, Plus, File } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import { DocumentTypeApiItem, FileObject } from "@/types/document-type";
import { useDocumentTypes } from "./hooks/use-document-type";
import LoadingContent from "@/components/custom/loading-content";
import InfiniteScroll from "react-infinite-scroll-component";
import ImportDocumentTypeDialog from "./create-document/import-document-type";

// Lazy load heavy annotate dialog (PDF viewer etc.)
const AnnotateDocumentType = dynamic(
  () => import("./create-document/annotate-document-type"),
  {
    ssr: false,
  }
);

const DocumentsPage: React.FC = () => {
  const [showCreDocTyDialog, setShowCreDocTyDialog] = useState<boolean>(false);
  const [showCreNeDocTyDialog, setShowCreNeDocTyDialog] =
    useState<boolean>(false);
  const [showImportDialog, setImportDialog] = useState<boolean>(false);

  // State for AnnotateDocumentType
  const [annotationId, setAnnotationId] = useState("");
  const [annotationName, setAnnotationName] = useState("");
  const [annotationFileObj, setAnnotationFileObj] = useState<FileObject>({
    pdf: null,
    image: null,
  });
  const [showAnnotationDialog, setShowAnnotationDialog] = useState(false);

  const {
    data,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    searchParams,
    setSearchParams,
    debouncedSearchParams,
  } = useDocumentTypes();

  const handleSearchChange = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchParams(e.target.value);
    },
    [setSearchParams]
  );

  const isDebouncing = searchParams !== debouncedSearchParams;

  const loadMore = React.useCallback(() => {
    // Only call fetchNextPage if we have more pages and not currently fetching
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage().catch((error) => {
        console.error("Error fetching next page:", error);
      });
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Handle annotation dialog close
  const handleAnnotationDialogClose = React.useCallback(() => {
    setShowAnnotationDialog(false);
    setAnnotationId("");
    setAnnotationName("");
    setAnnotationFileObj({ pdf: null, image: null });
  }, []);

  // Handle successful document type creation
  const handleDocumentTypeCreated = React.useCallback(
    (id: string, name: string, fileObj: FileObject) => {
      setAnnotationId(id);
      setAnnotationName(name);
      setAnnotationFileObj(fileObj);
      // Open annotate and close creation dialogs
      setShowAnnotationDialog(true);
      setShowCreNeDocTyDialog(false);
      setShowCreDocTyDialog(false);
    },
    []
  );

  return (
    <div className="p-10 flex items-center flex-col">
      <div className="flex items-center flex-col gap-4">
        <div>
          <div className="flex items-center justify-center mb-2">
            <File size={40} strokeWidth={2} color="#1a5c78" />
            <h1 className="text-4xl ml-2 font-bold text-gray-800 dark:text-gray-300">
              Documents
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-500 text-center">
            Browse, view and train Working Agents with your uploaded documents.
          </p>
        </div>
        <div className="relative">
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
      </div>
      <div className="w-full max-w-7xl pt-10">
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
          className={`grid gap-4 ${
            data.length == 0
              ? "place-items-center"
              : "lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 sm:grid-cols-1 md:grid-cols-1"
          }`}>
          {isFetching && data.length === 0 ? (
            <div className="h-[60vh]">
              <LoadingContent />
            </div>
          ) : (
            <>
              <Dialog
                open={showCreDocTyDialog}
                onOpenChange={setShowCreDocTyDialog}>
                <DialogTrigger asChild>
                  <div className="bg-muted min-w-[280px] h-[220px] rounded-lg shadow-sm p-6 flex items-center justify-center cursor-pointer hover:shadow-lg transition-shadow">
                    <div className="flex flex-col items-center">
                      <div className="bg-card rounded-full p-4 mb-4 shadow">
                        <Icon icon={Plus} className="size-8 text-gray-500" />
                      </div>
                      <p className="text-gray-500 font-medium">
                        Create Document Type
                      </p>
                    </div>
                  </div>
                </DialogTrigger>
                <CreateDocumentTypeDialog
                  onOpenNewDocumentTypeDialog={() => {
                    setShowCreNeDocTyDialog(true);
                  }}
                  onImportFromFile={() => {
                    setImportDialog(true);
                  }}
                />
              </Dialog>

              {data.map((item: DocumentTypeApiItem) => (
                <DocumentCard key={item.dt_id} {...item} />
              ))}
            </>
          )}
        </InfiniteScroll>
      </div>
      <ImportDocumentTypeDialog
        open={showImportDialog}
        onOpenChange={setImportDialog}
        setShowCreDocTyDialog={setShowCreDocTyDialog}
        onClose={() => {
          setImportDialog(false);
        }}
      />
      <CreateNewDocumentTypeDialog
        open={showCreNeDocTyDialog}
        onOpenChange={setShowCreNeDocTyDialog}
        onClose={() => {
          setShowCreNeDocTyDialog(false); // Close second modal
        }}
        onDocumentTypeCreated={handleDocumentTypeCreated}
      />

      <AnnotateDocumentType
        id={annotationId}
        name={annotationName}
        loading={false}
        open={showAnnotationDialog}
        setOpen={setShowAnnotationDialog}
        fileObj={annotationFileObj}
        handleDialogClose={handleAnnotationDialogClose}
      />
    </div>
  );
};

export default DocumentsPage;
