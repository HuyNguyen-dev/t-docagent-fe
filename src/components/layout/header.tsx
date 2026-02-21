/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { useCallback, useMemo, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/ui/icon";
import { getInfoUser, logout } from "@/services/auth";
import { LogOut, RotateCcwKey, AlertTriangle, X } from "lucide-react";
import DialogChangePassword from "@/components/custom/dialog-change-password";
import { useRouter } from "next/navigation";
import { useAboutUs } from "@/app/about-us/hooks/use-about-us";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Header() {
  const user = useMemo(() => getInfoUser(), []);
  const router = useRouter();
  const { realTimeDaysRemaining } = useAboutUs();
  const [isChangePasswordDialogOpen, setIsChangePasswordDialogOpen] =
    useState(false);
  const [isWarningDismissed, setIsWarningDismissed] = useState(false);

  // Warning notification logic
  const shouldShowWarning = useMemo(() => {
    return (
      realTimeDaysRemaining >= 0 &&
      realTimeDaysRemaining < 30 &&
      !isWarningDismissed
    );
  }, [realTimeDaysRemaining, isWarningDismissed]);

  const warningColor = useMemo(() => {
    if (realTimeDaysRemaining <= 7)
      return "bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-700/50";
    if (realTimeDaysRemaining <= 14)
      return "bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-700/50";
    return "bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-700/50";
  }, [realTimeDaysRemaining]);

  const handleNavigateAboutUs = useCallback(() => {
    router.push("/about-us");
  }, []);

  const handleLogout = useCallback(() => {
    logout();
  }, []);

  const handleNavigateHome = useCallback(() => {
    router.push("/");
  }, []);

  return (
    <div className="py-6 px-6 h-[81px] border-b justify-between flex fixed top-0 left-0 right-0 z-50 shadow-sm bg-sidebar">
      <div className="flex items-center gap-4">
        <div
          className="flex justify-center cursor-pointer items-center"
          onClick={handleNavigateHome}>
          <img src="/images/logo.png" alt="TMA logo" width={65} />
        </div>
      </div>
      <div className="flex items-center gap-2">
        {/* Warning Notification */}
        {shouldShowWarning && (
          <div
            className={`w-[250px] relative flex items-center gap-2 p-2 rounded-sm ${warningColor} shadow-lg dark:shadow-xl dark:shadow-black/20 hover:opacity-90 transition-all duration-200`}
            title="License Expiring Soon - Click to view details">
            <AlertTriangle size={20} />
            <div
              className="flex items-center flex-1"
              onClick={handleNavigateAboutUs}>
              <div className="flex flex-col">
                <div className="text-sm font-bold">License Expiring Soon</div>
                <div className="text-xs font-medium">
                  {realTimeDaysRemaining} days left
                </div>
              </div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsWarningDismissed(true);
              }}
              className="absolute right-1 top-1 rounded-full hover:bg-black/10 transition-colors cursor-pointer"
              title="Dismiss notification">
              <X size={12} />
            </button>
          </div>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger className="outline-none">
            <div className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg py-1 px-2 transition-colors">
              <UserAvatar name={user?.name} role={user?.role} />
              <div className="flex flex-col items-start">
                <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {user?.name || "Owner"}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {user?.role || "Owner"}
                </div>
              </div>

              <div className="ml-1">
                <svg
                  width="12"
                  height="8"
                  viewBox="0 0 12 8"
                  fill="none"
                  className="text-gray-400">
                  <path
                    d="M1 1.5L6 6.5L11 1.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-50 mr-2 overflow-visible">
            <DropdownMenuLabel>
              <div className="flex items-center gap-3">
                <UserAvatar name={user?.name} role={user?.role} />
                <div className="flex flex-col">
                  <span className="text-sm font-semibold">{user?.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {user?.email}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => setIsChangePasswordDialogOpen(true)}
              className="cursor-pointer">
              <Icon icon={RotateCcwKey} />
              Change Password
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={handleLogout}
              variant="default"
              className="cursor-pointer">
              <Icon icon={LogOut} />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <DialogChangePassword
        open={isChangePasswordDialogOpen}
        onOpenChange={setIsChangePasswordDialogOpen}
      />
    </div>
  );
}

interface UserAvatarProps {
  name?: string;
  role?: string;
}
export function UserAvatar({ name, role }: UserAvatarProps) {
  const src =
    role === "owner"
      ? "https://github.com/shadcn.png"
      : "https://bundui-images.netlify.app/avatars/01.png";

  return (
    <Avatar className="size-8">
      <AvatarImage src={src} alt={name || "User"} />
      <AvatarFallback className="bg-destructive dark:bg-destructive/60 text-white font-bold text-sm">
        {name?.charAt(0)?.toUpperCase() || "T"}
      </AvatarFallback>
    </Avatar>
  );
}
