"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ScopeSelection from "../../components/scope-selection";
import { useCreateRole } from "../hooks/use-roles";

// Form validation schema
const formSchema = z.object({
  roleName: z
    .string()
    .min(1, "Role name is required")
    .max(50, "Role name cannot exceed 50 characters"),
  description: z
    .string()
    .max(200, "Description cannot exceed 200 characters")
    .optional(),
  selectedScopes: z.array(z.string()),
});

type FormData = z.infer<typeof formSchema>;

interface DialogCreateTokenProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function DialogCreateRole({
  open,
  onOpenChange,
}: DialogCreateTokenProps) {
  const { createRoleMutate, isPendingCreateRole } = useCreateRole();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      roleName: "",
      description: "",
      selectedScopes: [],
    },
    mode: "onChange",
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = form;

  const onSubmit = async (data: FormData) => {
    createRoleMutate({
      name: data.roleName,
      description: data.description ?? "",
      scopes: data.selectedScopes,
    }).then(() => {
      handleClose();
    });
  };

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className={`sm:max-w-4xl max-h-[90vh] overflow-y-auto overflow-x-hidden flex flex-col scrollbar-gutter-stable `}
        onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Create New Role</DialogTitle>
        </DialogHeader>
        <form
          id="token-form"
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 py-2">
          <div className="grid gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="token-name">Role Name</Label>
              <Controller
                name="roleName"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <Input
                      id="role-name"
                      {...field}
                      placeholder="e.g., Document Specialist"
                      aria-invalid={!!fieldState.error}
                      aria-describedby={
                        fieldState.error ? "role-name-error" : undefined
                      }
                    />
                    {fieldState.error && (
                      <span
                        id="role-name-error"
                        className="text-sm text-red-500">
                        {fieldState.error.message}
                      </span>
                    )}
                  </>
                )}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="description">Description</Label>
            <Controller
              name="description"
              control={control}
              render={({ field, fieldState }) => (
                <>
                  <Textarea
                    {...field}
                    id="description"
                    placeholder="Describe what this role is for and what users can do..."
                    aria-invalid={!!fieldState.error}
                    aria-describedby={
                      fieldState.error ? "description-error" : undefined
                    }
                  />
                  {fieldState.error && (
                    <span
                      id="description-error"
                      className="text-sm text-red-500">
                      {fieldState.error.message}
                    </span>
                  )}
                </>
              )}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="selectedScopes">Scope Selection</Label>
            <Controller
              name="selectedScopes"
              control={control}
              render={({ field }) => (
                <ScopeSelection
                  selectedScopes={field.value}
                  onScopeChange={field.onChange}
                />
              )}
            />
            {errors.selectedScopes && (
              <p className="text-sm text-red-500">
                {errors.selectedScopes.message}
              </p>
            )}
          </div>
        </form>
        <DialogFooter className="flex justify-end">
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="token-form"
            disabled={isPendingCreateRole}
            loading={isPendingCreateRole}>
            Create Role
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
