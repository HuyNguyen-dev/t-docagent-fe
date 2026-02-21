"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  ArrowUpDown,
  Pencil,
  Plus,
  RotateCcwKey,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { useState } from "react";
import DialogCreateUser from "./components/dialog-create-user";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DataTable } from "@/components/custom/tables/data-table";
import { FilterDropdownMenu } from "@/components/custom/filter-dropdown-menu";
import { ColumnDef } from "@tanstack/react-table";
import DialogConfirm from "@/components/custom/dialog-confirm";
import {
  useDeleteUser,
  useListUser,
  useResetPassword,
} from "./hooks/use-users";
import DialogEditUser from "./components/dialog-edit-user";
import { ItemUserResponse } from "@/types/user-management";
import { Input } from "@/components/ui/input";
import { formatDateWithTimeZone } from "@/utils/format-date";
import { TruncatedText } from "@/components/custom/truncated_text";
import { useListRoleNames } from "../roles-management/hooks/use-roles";
import { Status, StatusBadge } from "@/utils/status-badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
type User = {
  id: number;
  email: string;
  fullName: string;
  role: string;
  status: string;
  createdAt: string;
};

export default function RolesManagementPage() {
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [openEditUserDialog, setOpenEditUserDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<ItemUserResponse | null>(
    null
  );

  const [viewUser, setViewUser] = useState<User | null>(null);
  const { roleNames } = useListRoleNames(true);
  const { deleteUserMutate, isPendingDeleteUser } = useDeleteUser();
  const { resetPasswordMutate, isPendingResetPassword } = useResetPassword();
  const {
    data,
    isLoading,
    setPagination,
    pagination,
    setSearchParams,
    searchParams,
    setRoleFilter,
    setStatusFilter,
    isDebouncing,
  } = useListUser();

  const columns: ColumnDef<ItemUserResponse>[] = [
    {
      accessorKey: "id",
      header: ({ column }) => {
        return (
          <div
            className="flex items-center"
            onClick={() =>
              column.toggleSorting(column.getIsSorted() === "asc")
            }>
            User ID
            <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
          </div>
        );
      },
      cell: ({ row }) => (
        <div>
          <TruncatedText text={row.original.id} tooltipSide="top" />
        </div>
      ),
      size: 250,
    },
    {
      accessorKey: "email",
      header: ({ column }) => {
        return (
          <div
            className="flex items-center"
            onClick={() =>
              column.toggleSorting(column.getIsSorted() === "asc")
            }>
            Email
            <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
          </div>
        );
      },
      cell: ({ row }) => (
        <div>
          <TruncatedText text={row.original.email} tooltipSide="top" />
        </div>
      ),
      size: 250,
    },
    {
      accessorKey: "name",
      header: ({ column }) => {
        return (
          <div
            className="flex items-center"
            onClick={() =>
              column.toggleSorting(column.getIsSorted() === "asc")
            }>
            Full Name
            <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
          </div>
        );
      },
      cell: ({ row }) => (
        <div>
          <TruncatedText text={row.original.name} tooltipSide="top" />
        </div>
      ),
      size: 200,
    },
    {
      accessorKey: "role",
      header: ({ column }) => {
        return (
          <div
            className="flex items-center"
            onClick={() =>
              column.toggleSorting(column.getIsSorted() === "asc")
            }>
            Role Name
            <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
          </div>
        );
      },
      cell: ({ row }) => (
        <div>
          <TruncatedText text={row.original.role} tooltipSide="top" />
        </div>
      ),
      size: 120,
    },
    {
      accessorKey: "status",
      header: ({ column }) => {
        return (
          <div
            className="flex items-center"
            onClick={() =>
              column.toggleSorting(column.getIsSorted() === "asc")
            }>
            Status
            <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
          </div>
        );
      },
      cell: ({ row }) => (
        <StatusBadge status={row.original.status.toLowerCase() as Status} />
      ),
      size: 100,
    },
    {
      accessorKey: "created_at",
      header: ({ column }) => {
        return (
          <div
            className="flex items-center"
            onClick={() =>
              column.toggleSorting(column.getIsSorted() === "asc")
            }>
            Created At
            <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
          </div>
        );
      },
      cell: ({ row }) => (
        <div>
          {row.original.created_at
            ? formatDateWithTimeZone(
                row.original.created_at,
               "DD/MM/YYYY hh:mm A"
              )
            : "Never"}
        </div>
      ),
      size: 150,
    },
    {
      accessorKey: "last_seen_at",
      header: ({ column }) => {
        return (
          <div
            className="flex items-center"
            onClick={() =>
              column.toggleSorting(column.getIsSorted() === "asc")
            }>
            Last Seen
            <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer" />
          </div>
        );
      },
      cell: ({ row }) => (
        <div>
          {row.original.last_seen_at
            ? formatDateWithTimeZone(
                row.original.last_seen_at,
                "DD/MM/YYYY hh:mm A"
              )
            : "Never"}
        </div>
      ),
      size: 150,
    },

    {
      id: "actions",
      header: () => <div className="text-center">Actions</div>,
      cell: ({ row }) => {
        return (
          !row.original.is_owner && (
            <div className="flex items-center gap-2 justify-center">
              <Tooltip>
                <TooltipTrigger asChild>
                  <span>
                    <DialogConfirm
                      type="confirm"
                      title="Reset Password"
                      description={
                        <span>
                          After successful password change, the new password
                          will be sent to your email (
                          <span className="font-semibold text-blue-600 dark:text-blue-400">
                            {row.original.email}
                          </span>
                          ).
                        </span>
                      }
                      isLoading={isPendingResetPassword}
                      confirmText="Reset"
                      cancelText="Cancel"
                      onConfirm={() => {
                        resetPasswordMutate(row.original.id);
                      }}
                      triggerElement={
                        <Button variant="outline" size="icon">
                          <RotateCcwKey className="h-4 w-4" />
                        </Button>
                      }
                    />
                  </span>
                </TooltipTrigger>
                <TooltipContent side="top">Reset Password</TooltipContent>
              </Tooltip>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={async () => {
                  await setSelectedUser(row.original);
                  setOpenEditUserDialog(true);
                }}>
                <Pencil className="h-4 w-4" />
              </Button>
              <DialogConfirm
                type="delete"
                title="Delete User"
                description="Are you sure you want to delete this user?"
                isLoading={isPendingDeleteUser}
                confirmText="Delete"
                cancelText="Cancel"
                onConfirm={() => {
                  deleteUserMutate(row.original.id);
                }}
                triggerElement={
                  <Button variant="outline" size="icon">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                }
              />
            </div>
          )
        );
      },
      size: 150,
    },
  ];

  const handleStateFilterChange = (newStateFilter: string[]) => {
    setRoleFilter(newStateFilter);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleStateStatusChange = (newStateFilter: string[]) => {
    setStatusFilter(newStateFilter);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  return (
    <div className="container mx-auto w-full p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-center">
        <div className="flex flex-col items-center gap-2 w-full">
          <div className="flex items-center gap-2">
            <Users size={40} strokeWidth={2} color="#1a5c78" />
            <div className="text-4xl font-bold text-gray-800 dark:text-gray-300">
              User Management
            </div>
          </div>
          <div className="text-gray-600 dark:text-gray-500">
            Manage, invite, and control access for all system users.
          </div>
        </div>
      </div>

      {/* Title + Action */}
      <div className="flex justify-between items-center">
        <div className="flex flex-wrap gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 size-4" />
            <Input
              placeholder="Search by User ID, Email, Full Name, Role Name"
              value={searchParams}
              onChange={(e) => {
                setSearchParams(e.target.value);
                setPagination((prev) => ({ ...prev, pageIndex: 0 }));
              }}
              className="pl-10 w-100"
            />
            {isDebouncing && (
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                <div className="animate-spin h-4 w-4 border-2 border-gray-400 border-t-transparent rounded-full"></div>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <FilterDropdownMenu
              label="Role"
              options={[
                "All Roles",
                ...Object.entries(roleNames || {}).map(([key]) => key),
              ]}
              onFilterChange={handleStateFilterChange}
            />
            <FilterDropdownMenu
              label="Status"
              options={["All Status", "Active", "Pending", "Suspended"]}
              onFilterChange={handleStateStatusChange}
            />
          </div>
        </div>
        <Button
          variant="default"
          size="default"
          onClick={() => setOpenCreateDialog(true)}>
          <Plus className="h-4 w-4" />
          Invite User
        </Button>
      </div>

      {/* Search and Filters */}
      <DataTable
        data={data?.items || []}
        columns={columns}
        showPagination={true}
        isLoading={isLoading}
        loadingRowsCount={pagination.pageSize}
        pagination={pagination}
        setPagination={setPagination}
        manualPagination={true}
        pageCount={data?.metadata?.total_pages || 1}
      />

      {/* Create User Dialog */}
      <DialogCreateUser
        open={openCreateDialog}
        onOpenChange={setOpenCreateDialog}
      />

      {/* Edit User Dialog */}
      <DialogEditUser
        open={openEditUserDialog}
        onOpenChange={setOpenEditUserDialog}
        user={selectedUser}
      />

      {/* View User Dialog */}
      <Dialog open={!!viewUser} onOpenChange={(o) => !o && setViewUser(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>
          {viewUser && (
            <div className="space-y-3">
              <div>
                <Label className="text-xs text-gray-500">Full Name</Label>
                <div className="font-medium">{viewUser.fullName}</div>
              </div>
              <div>
                <Label className="text-xs text-gray-500">Email</Label>
                <div>{viewUser.email}</div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-gray-500">Role</Label>
                  <div>{viewUser.role}</div>
                </div>
                <div>
                  <Label className="text-xs text-gray-500">Status</Label>
                  <div>{viewUser.status}</div>
                </div>
              </div>
              <div>
                <Label className="text-xs text-gray-500">Created</Label>
                <div>{viewUser.createdAt}</div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
