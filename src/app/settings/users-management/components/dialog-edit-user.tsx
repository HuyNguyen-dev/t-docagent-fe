"use client";

import { useEffect } from "react";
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
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import LoadingContent from "@/components/custom/loading-content";
import { ItemUserResponse } from "@/types/user-management";
import { useListRoleNames } from "../../roles-management/hooks/use-roles";
import { useUpdateUser } from "../hooks/use-users";

const formSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email address"),
  fullName: z
    .string()
    .min(2, "Full name is required")
    .max(50, "Full name cannot exceed 50 characters"),
  assignRole: z.string().min(1, "Role is required"),
  status: z.string().min(1, "Status is required"),
});

type FormData = z.infer<typeof formSchema>;

interface DialogEditUserProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: ItemUserResponse | null;
}

export default function DialogEditUser({
  open,
  onOpenChange,
  user,
}: DialogEditUserProps) {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      fullName: "",
      assignRole: "",
      status: "",
    },
    mode: "onChange",
  });
  const { control, handleSubmit, reset, setValue } = form;

  const { roleNames, isFetchingRoleNames } = useListRoleNames();
  const { updateUserMutate, isPendingUpdateUser } = useUpdateUser();

  useEffect(() => {
    if (user && open) {
      setValue("email", user.email ?? "");
      setValue("fullName", user.name ?? "");
      setValue("assignRole", user.role ?? "");
      setValue("status", user.status ?? "");
    }
  }, [user, open, setValue]);

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  const onSubmit = async (data: FormData) => {
    if (!user) return;
    await updateUserMutate({
      userId: user.id,
      payload: {
        name: data.fullName,
        role: data.assignRole,
        status: data.status,
      },
    }).then(() => {
      handleClose();
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="sm:max-w-2xl max-h-[90vh] overflow-y-auto overflow-x-hidden flex flex-col"
        onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Edit User</DialogTitle>
        </DialogHeader>
        <form
          id="edit-user-form"
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 py-2">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <Input id="email" type="email" {...field} readOnly />
                )}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Controller
                name="fullName"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <Input
                      id="fullName"
                      {...field}
                      aria-invalid={!!fieldState.error}
                    />
                    {fieldState.error && (
                      <span className="text-sm text-red-500">
                        {fieldState.error.message}
                      </span>
                    )}
                  </>
                )}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label>Assign Role</Label>
              <Controller
                name="assignRole"
                control={control}
                render={({ field, fieldState }) => (
                  <div>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger
                        aria-invalid={!!fieldState.error}
                        className="w-full">
                        <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                      <SelectContent className="overflow-visible">
                        {isFetchingRoleNames ? (
                          <div className="p-4 text-center text-gray-500">
                            <LoadingContent />
                          </div>
                        ) : (
                          Object.entries(roleNames || {}).map(
                            ([key, value]) => (
                              <SelectItem key={key} value={key}>
                                {value}
                              </SelectItem>
                            )
                          )
                        )}
                      </SelectContent>
                    </Select>
                    {fieldState.error && (
                      <span className="text-sm text-red-500">
                        {fieldState.error.message}
                      </span>
                    )}
                  </div>
                )}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Status</Label>
              <Controller
                name="status"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger
                        aria-invalid={!!fieldState.error}
                        className="w-full">
                        <SelectValue placeholder="Select a status" />
                      </SelectTrigger>
                      <SelectContent className="overflow-visible">
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="suspended">Suspended</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                      </SelectContent>
                    </Select>
                    {fieldState.error && (
                      <span className="text-sm text-red-500">
                        {fieldState.error.message}
                      </span>
                    )}
                  </>
                )}
              />
            </div>
          </div>
        </form>
        <DialogFooter className="flex justify-end">
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="edit-user-form"
            disabled={isPendingUpdateUser}
            loading={isPendingUpdateUser}>
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
