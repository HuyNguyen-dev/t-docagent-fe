"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit3, UserCog, Trash2 } from "lucide-react";
import React, { useState } from "react";
import DialogEditScopes from "./components/dialog-edit-scopes";
import DialogCreateRole from "./components/dialog-create-role";
import { useDeleteRole, useListRoles } from "./hooks/use-roles";
import { ItemRoleResponse } from "@/types/role-management";
import DialogConfirm from "@/components/custom/dialog-confirm";

export default function RolesManagementPage() {
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [selectedRole, setSelectedRole] = useState<{
    id: string;
    scopes: string[];
  } | null>(null);
  const { rolesSystem, rolesCustom } = useListRoles();
  const { deleteRoleMutate, isPendingDeleteRole } = useDeleteRole();
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

  const handleEditScopes = (roleId: string, scopes: string[]) => {
    setSelectedRole({ id: roleId, scopes });
    setOpenEditDialog(true);
  };

  return (
    <div className="container mx-auto w-full p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-center">
        <div className="flex flex-col items-center gap-2 w-full">
          <div className="flex items-center gap-2">
            <UserCog size={40} strokeWidth={2} color="#1a5c78" />
            <div className="text-4xl font-bold text-gray-800 dark:text-gray-300">
              Role Management
            </div>
          </div>
          <div className="text-gray-600 dark:text-gray-500">
            Manage system roles and their assigned permissions (scopes).
          </div>
        </div>
      </div>
      {/* Role Cards */}
      <div className="grid gap-4">
        <div className="text-lg font-semibold text-gray-800 dark:text-gray-300">
          System Roles
        </div>
        {rolesSystem.map((role: ItemRoleResponse, index: number) => (
          <RoleCard
            key={role.id}
            {...role}
            protectedRole={index === 0}
            onEditScopes={() => handleEditScopes(role.id, role.scopes)}
          />
        ))}
      </div>
      {/* Role Cards */}

      <div className="grid gap-4">
        <div className="flex justify-between items-center text-lg font-semibold text-gray-800 dark:text-gray-300">
          <div> Custom Roles</div>
          <Button
            variant="default"
            size="default"
            onClick={() => setOpenCreateDialog(true)}>
            <Plus className="h-4 w-4" />
            Create Custom Role
          </Button>
        </div>
        {rolesCustom.length > 0 ? (
          rolesCustom.map((role) => (
            <RoleCard
              key={role.id}
              {...role}
              onEditScopes={() => handleEditScopes(role.id, role.scopes)}
              onDelete={() => {
                setDeleteTarget({ id: role.id, name: role.name });
                setOpenDeleteDialog(true);
              }}
            />
          ))
        ) : (
          <Card className="p-8 text-center">
            <CardContent className="p-0">
              <div className="flex flex-col items-center gap-4">
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-300">
                    No Custom Roles
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 max-w-md">
                    You haven&apos;t created any custom roles yet. Create your
                    first custom role to get started with role-based access
                    control.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Edit Scopes Dialog */}
      {selectedRole && (
        <DialogEditScopes
          open={openEditDialog}
          onOpenChange={setOpenEditDialog}
          roleId={selectedRole.id}
          currentScopes={selectedRole.scopes}
          setSelectedRole={setSelectedRole}
        />
      )}

      {/* Create Role Dialog */}
      <DialogCreateRole
        open={openCreateDialog}
        onOpenChange={setOpenCreateDialog}
      />

      {/* Confirm Delete Dialog */}
      <DialogConfirm
        open={openDeleteDialog}
        onOpenChange={setOpenDeleteDialog}
        type="delete"
        title="Delete Role"
        isLoading={isPendingDeleteRole}
        description={`Are you sure you want to delete role "${
          deleteTarget?.name ?? ""
        }"? This action cannot be undone.`}
        onConfirm={() => {
          if (deleteTarget) {
            deleteRoleMutate(deleteTarget.id).then(() => {
              setOpenDeleteDialog(false);
              setDeleteTarget(null);
            });
          }
        }}
        onCancel={() => {
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

// RoleCard Component
function RoleCard({
  icon,
  name,
  description,
  scopes,
  protectedRole = false,
  onEditScopes,
  onDelete,
}: {
  icon: string;
  name: string;
  description: string;
  scopes: string[];
  iconColor?: string;
  protectedRole?: boolean;
  onEditScopes?: () => void;
  onDelete?: () => void;
}) {
  return (
    <Card
      onClick={onEditScopes}
      className="transition-all duration-200 hover:shadow-md hover:border-primary/50 gap-0 p-4">
      <CardHeader className="p-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="text-2xl">{icon}</div>
            <h3 className="font-semibold text-lg">{name}</h3>
          </div>
          <div className="flex items-center gap-2">
            {protectedRole ? (
              <Badge variant="outline" className="bg-gray-100 text-gray-800">
                Protected
              </Badge>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditScopes?.();
                  }}>
                  <Edit3 className="h-4 w-4 mr-1" />
                  Edit Scopes
                </Button>
                {onDelete && (
                  <Button
                    variant="destructive"
                    size="sm"
                    className="h-8"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete?.();
                    }}>
                    <Trash2 className="h-4 w-4 mr-1" />
                    Delete
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0 gap-2 flex flex-col">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {description}
        </p>
        <div className="flex flex-wrap gap-2">
          {scopes.map((scope) => (
            <Badge
              key={scope}
              variant="outline"
              className="bg-gray-100 text-gray-800">
              {scope}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
