"use client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import LoadingContent from "@/components/custom/loading-content";
import { useGetToken } from "../hooks/use-api-keys";
import { RecentUsageResponse } from "@/types/api-keys";
import { formatDate } from "@/utils/format-date";
import dayjs from "dayjs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Status, StatusBadge } from "@/utils/status-badge";

interface DialogViewTokenProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tokenId: string;
}

export default function DialogViewToken({
  open,
  onOpenChange,
  tokenId,
}: DialogViewTokenProps) {
  const { data: tokenDetails, isLoadingGetToken } = useGetToken(tokenId);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl flex flex-col max-h-[70vh] overflow-x-hidden overflow-y-auto scrollbar-gutter-stable">
        <DialogHeader>
          <DialogTitle>Key Details</DialogTitle>
        </DialogHeader>

        {isLoadingGetToken ? (
          <div className="py-8 flex justify-center">
            <LoadingContent />
          </div>
        ) : tokenDetails ? (
          <div className="space-y-6">
            {/* Key Information Card */}
            <Card className="p-6">
              <CardContent className="p-0">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left Column */}
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <div className="text-sm font-medium text-muted-foreground">
                        Name
                      </div>
                      <div className="text-base font-semibold text-foreground">
                        {tokenDetails.name}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm font-medium text-muted-foreground">
                        Created
                      </div>
                      <div className="text-base font-semibold text-foreground">
                        {tokenDetails.created_at
                          ? formatDate(
                              tokenDetails.created_at,
                              "MMM D, YYYY h:mm A"
                            )
                          : "Never"}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm font-medium text-muted-foreground">
                        Last Used
                      </div>
                      <div className="text-base font-semibold text-foreground">
                        {tokenDetails.last_used_at
                          ? dayjs(tokenDetails.last_used_at).fromNow()
                          : "Never"}
                      </div>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <div className="text-sm font-medium text-muted-foreground">
                        Status
                      </div>
                      <div className="flex items-center">
                      {tokenDetails.is_active ? StatusBadge({ status: "active" }) : StatusBadge({ status: "expired" })}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm font-medium text-muted-foreground">
                        Expires
                      </div>
                      <div className="text-base font-semibold text-foreground">
                        {tokenDetails.expires_at
                          ? formatDate(tokenDetails.expires_at, "MMM D, YYYY")
                          : "Never"}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Granted Scopes Card */}
            <Card className="p-6">
              <CardContent className="p-0">
                <div className="space-y-3">
                  <div className="text-sm font-medium text-muted-foreground">
                    Granted Scopes
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {tokenDetails?.scopes.map((permission) => (
                      <Badge
                        key={permission}
                        variant="outline"
                        className="bg-gray-100 text-gray-800">
                        {permission}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Usage Card */}
            <Card className="p-6">
              <CardContent className="p-0">
                <div className="space-y-4">
                  <div className="text-sm font-medium text-muted-foreground">
                    Recent Usage
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Endpoint</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tokenDetails &&
                      tokenDetails.recent_usage &&
                      tokenDetails.recent_usage.length > 0 ? (
                        tokenDetails.recent_usage.map(
                          (usage: RecentUsageResponse, index) => (
                            <TableRow key={index}>
                              <TableCell className="font-mono max-w-[280px]">
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div className="truncate w-full">
                                      {usage.endpoint}
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent
                                    side="top"
                                    className="max-w-[280px] break-words">
                                    {usage.endpoint}
                                  </TooltipContent>
                                </Tooltip>
                              </TableCell>
                              <TableCell>{usage.method}</TableCell>
                              <TableCell>{usage.timestamp}</TableCell>
                              <TableCell>
                                {usage.status_code
                                  ? StatusBadge({
                                      status: usage.status_code.toString() as Status,
                                    })
                                  : "-"}
                              </TableCell>
                            </TableRow>
                          )
                        )
                      ) : (
                        <TableRow className="text-sm text-center text-gray-500 dark:text-gray-400 border rounded-md p-4">
                          <TableCell colSpan={4}>No recent activity.</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
