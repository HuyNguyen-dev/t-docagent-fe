"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import ScopeSelection from "../../components/scope-selection";
import { useUpdateRole } from "../hooks/use-roles";

interface DialogEditScopesProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentScopes: string[];
  roleId: string;
  setSelectedRole: (role: { id: string; scopes: string[] } | null) => void;
}

export default function DialogEditScopes({
  open,
  onOpenChange,
  currentScopes,
  roleId,
  setSelectedRole,
}: DialogEditScopesProps) {
  const [selectedScopes, setSelectedScopes] = useState<string[]>([]);

  const { updateRoleMutate, isPendingUpdateRole } = useUpdateRole();

  // Initialize selected scopes when dialog opens
  React.useEffect(() => {
    if (open) {
      setSelectedScopes(currentScopes ?? []);
    }
  }, [open, currentScopes]);

  const handleSave = () => {
    updateRoleMutate({
      roleId: roleId,
      request: {
        scopes: selectedScopes,
      },
    }).then(() => {
      onOpenChange(false);
      setSelectedRole(null);
    });
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-4xl max-h-[90vh] overflow-y-auto"
        onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Edit Role Scopes
          </DialogTitle>
        </DialogHeader>

        {/* Content */}
        <div className="space-y-6">
          <ScopeSelection
            selectedScopes={selectedScopes}
            onScopeChange={setSelectedScopes}
          />

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-6 border-t">
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isPendingUpdateRole}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isPendingUpdateRole}
              loading={isPendingUpdateRole}>
              Save Changes
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
