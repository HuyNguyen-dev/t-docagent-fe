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
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { useCreateUser } from "../hooks/use-users";
import { useListRoleNames } from "../../roles-management/hooks/use-roles";
import { useEffect } from "react";
import LoadingContent from "@/components/custom/loading-content";

// Form validation schema
const formSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email address"),
  fullName: z
    .string()
    .min(2, "Full name is required")
    .max(50, "Full name cannot exceed 50 characters"),
  assignRole: z.string().min(1, "Role is required"),
  message: z
    .string()
    .max(200, "Message cannot exceed 200 characters")
    .optional()
    .or(z.literal("")),
});

type FormData = z.infer<typeof formSchema>;

interface DialogCreateUserProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function DialogCreateUser({
  open,
  onOpenChange,
}: DialogCreateUserProps) {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      fullName: "",
      assignRole: "",
      message: "",
    },
    mode: "onChange",
  });

  const { createUserMutate, isPendingCreateUser } = useCreateUser();
  const { roleNames, isFetchingRoleNames } = useListRoleNames();

  const { control, handleSubmit, reset, setValue } = form;

  useEffect(() => {
    if (roleNames && Object.keys(roleNames).length > 0) {
      setValue("assignRole", Object.keys(roleNames)[0]);
    }
  }, [roleNames, setValue]);

  const onSubmit = async (data: FormData) => {
    createUserMutate({
      email: data.email,
      name: data.fullName,
      role: data.assignRole,
      message: data.message ?? "",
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
        className={`sm:max-w-2xl max-h-[90vh] overflow-y-auto overflow-x-hidden flex flex-col scrollbar-gutter-stable `}
        onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Invite New User</DialogTitle>
        </DialogHeader>
        <form
          id="create-user-form"
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 py-2">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Controller
                name="email"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <Input
                      id="email"
                      type="email"
                      {...field}
                      placeholder="user@example.com"
                      aria-invalid={!!fieldState.error}
                      aria-describedby={
                        fieldState.error ? "email-error" : undefined
                      }
                    />
                    {fieldState.error && (
                      <span id="email-error" className="text-sm text-red-500">
                        {fieldState.error.message}
                      </span>
                    )}
                    <span className="text-xs text-gray-500">
                      The user will receive an invitation email
                    </span>
                  </>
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
                      placeholder="e.g., Nguyen Van A"
                      aria-invalid={!!fieldState.error}
                      aria-describedby={
                        fieldState.error ? "fullName-error" : undefined
                      }
                    />
                    {fieldState.error && (
                      <span
                        id="fullName-error"
                        className="text-sm text-red-500">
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
              <Label htmlFor="message">Welcome Message (Optional)</Label>
              <Controller
                name="message"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    {" "}
                    <Textarea
                      {...field}
                      id="message"
                      placeholder="Welcome to our team! Please join us on the DocAgent-AI platform."
                      aria-invalid={!!fieldState.error}
                      aria-describedby={
                        fieldState.error ? "message-error" : undefined
                      }
                    />
                    {fieldState.error && (
                      <span id="message-error" className="text-sm text-red-500">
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
            form="create-user-form"
            disabled={isPendingCreateUser}
            loading={isPendingCreateUser}>
            Send Invitation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
