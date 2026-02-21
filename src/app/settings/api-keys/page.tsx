"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Eye, Trash2, Plus, Ban, Key } from "lucide-react";
import DialogCreateToken from "./components/dialog-create-token";
import DialogViewToken from "./components/dialog-view-token";
import DialogConfirm from "@/components/custom/dialog-confirm";
import {
  useDeleteToken,
  useRevokeToken,
  useGetListTokens,
} from "./hooks/use-api-keys";
import { CreateTokenResponse } from "@/types/api-keys";
import { formatDate } from "@/utils/format-date";
import LoadingContent from "@/components/custom/loading-content";
import InfiniteScroll from "react-infinite-scroll-component";
import { StatusBadge } from "@/utils/status-badge";

export default function TokenManagementPage() {
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [openRevokeDialog, setOpenRevokeDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedToken, setSelectedToken] = useState<string | null>(null);
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useGetListTokens();
  const { deleteTokenMutate, isPendingDeleteToken } = useDeleteToken();
  const { revokeTokenMutate, isPendingRevokeToken } = useRevokeToken();
  const handleView = (tokenId: string) => {
    setSelectedToken(tokenId);
    setOpenViewDialog(true);
  };

  const handleRevoke = (tokenId: string) => {
    setSelectedToken(tokenId);
    setOpenRevokeDialog(true);
  };

  const handleDelete = (tokenId: string) => {
    setSelectedToken(tokenId);
    setOpenDeleteDialog(true);
  };

  const loadMore = useCallback(() => {
    // Only call fetchNextPage if we have more pages and not currently fetching
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage().catch((error) => {
        console.error("Error fetching next page:", error);
      });
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <div className="container mx-auto w-full p-6 flex flex-col gap-6">
      <div className="flex items-center justify-center">
        <div className="flex flex-col items-center gap-2 w-full">
          <div className="flex items-center gap-2">
            <Key size={40} strokeWidth={2} color="#1a5c78" />
            <div className="text-4xl font-bold text-gray-800 dark:text-gray-300">
              API Key Management
            </div>
          </div>
          <div className="text-gray-600 dark:text-gray-500">
            API key management with role-based permissions and scope control
          </div>
        </div>
      </div>
      <div className="flex justify-end items-center">
        <Button
          variant="default"
          size="default"
          onClick={() => setOpenCreateDialog(true)}>
          <Plus className="h-4 w-4" />
          Create New API Key
        </Button>
      </div>
      {isLoading ? (
        <div className="min-h-screen flex items-center justify-center">
          <LoadingContent />
        </div>
      ) : (
        <div className="w-full">
          <InfiniteScroll
            dataLength={data.length}
            next={loadMore}
            hasMore={!!hasNextPage}
            loader={<LoadingContent />}
            scrollThreshold={0.8}
            scrollableTarget="main-scroll-container"
            endMessage={null}
            className="space-y-4">
            {data.map((token: CreateTokenResponse) => (
              <Card
                key={token.id}
                className="p-4 border transition-all duration-200 hover:border-primary/50 hover:shadow-md hover:bg-gray-50/50 dark:hover:bg-gray-900/50 cursor-pointer"
                onClick={() => handleView(token.id)}>
                <div className="flex justify-between items-start">
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-medium">{token.name}</h3>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-500">
                            Created:{" "}
                            {formatDate(token.created_at, "MMM D, YYYY")}
                            {token.last_used_at
                              ? ` • Last used: ${formatDate(
                                  token.last_used_at,
                                  "MMM D, YYYY"
                                )}`
                              : " • Last used: Never"}
                            {token.is_active &&
                              (token.expires_at
                                ? ` • Expired: ${formatDate(
                                    token.expires_at,
                                    "MMM D, YYYY"
                                  )}`
                                : " • Expired: Never")}
                            {` • `}
                          </span>
                          {token.is_active
                            ? StatusBadge({ status: "active" })
                            : StatusBadge({ status: "expired" })}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {token.scopes.map((permission) => (
                        <Badge
                          key={permission}
                          className="bg-gray-100 text-gray-800"
                          variant="outline">
                          {permission}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleView(token.id);
                      }}>
                      <Eye className="h-4 w-4" />
                      View
                    </Button>

                    {token.is_active ? (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRevoke(token.id);
                        }}>
                        <Ban className="h-4 w-4" />
                        Revoke
                      </Button>
                    ) : (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(token.id);
                        }}>
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </InfiniteScroll>
        </div>
      )}

      {/* Dialog for creating a new token */}
      <DialogCreateToken
        open={openCreateDialog}
        onOpenChange={setOpenCreateDialog}
      />

      {/* Dialog for viewing token details */}
      {selectedToken && (
        <DialogViewToken
          open={openViewDialog}
          onOpenChange={setOpenViewDialog}
          tokenId={selectedToken}
        />
      )}

      {/* Dialog for revoking a token */}
      <DialogConfirm
        open={openRevokeDialog}
        onOpenChange={setOpenRevokeDialog}
        type="warning"
        title="Revoke API Key"
        description="Are you sure you want to revoke this api key? Any applications using this api key will no longer be able to access the API."
        confirmText="Revoke"
        confirmVariant="destructive"
        isLoading={isPendingRevokeToken}
        onConfirm={() => {
          revokeTokenMutate(selectedToken as string).then(() => {
            setOpenRevokeDialog(false);
            setSelectedToken(null);
          });
        }}
        onCancel={() => {
          setOpenRevokeDialog(false);
          setSelectedToken(null);
        }}
      />

      {/* Dialog for deleting a token */}
      <DialogConfirm
        open={openDeleteDialog}
        onOpenChange={setOpenDeleteDialog}
        type="delete"
        title="Delete API Key"
        description="Are you sure you want to delete this api key? This action cannot be undone."
        isLoading={isPendingDeleteToken}
        onConfirm={() => {
          deleteTokenMutate(selectedToken as string).then(() => {
            setOpenDeleteDialog(false);
            setSelectedToken(null);
          });
        }}
        onCancel={() => {
          setOpenDeleteDialog(false);
          setSelectedToken(null);
        }}
      />
    </div>
  );
}
